const nodemailer = require('nodemailer');
const getSupabase = require('./_lib/supabase');

function csvEscape(value) {
  const s = String(value ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function buildCSV(rows) {
  const header = ['#', 'Name', 'Email', 'Points', 'Signed Up'];
  const lines = [header.join(',')];
  rows.forEach((r, i) => {
    lines.push([
      i + 1,
      csvEscape(r.name || ''),
      csvEscape(r.email),
      r.points ?? 50,
      new Date(r.created_at).toISOString(),
    ].join(','));
  });
  return lines.join('\n');
}

function createTransport() {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  if (!user || !pass) return null;
  return nodemailer.createTransport({ service: 'gmail', auth: { user, pass } });
}

module.exports = async (req, res) => {
  const authHeader = req.headers['authorization'];
  const isCron = process.env.CRON_SECRET && authHeader === `Bearer ${process.env.CRON_SECRET}`;
  const isAdmin = req.headers['x-admin-key'] === process.env.ADMIN_KEY;

  if (!isCron && !isAdmin) {
    return res.status(401).json({ error: 'Unauthorized.' });
  }

  const supabase = getSupabase();
  if (!supabase) {
    return res.status(500).json({ error: 'Supabase not configured.' });
  }

  const { data, error } = await supabase
    .from('emails')
    .select('id, name, email, points, created_at')
    .order('created_at', { ascending: true });

  if (error) {
    console.error('[backup]', error.message);
    return res.status(500).json({ error: `Failed to fetch signups: ${error.message}` });
  }

  const transport = createTransport();
  if (!transport) {
    return res.status(500).json({ error: 'Email not configured — check EMAIL_USER/EMAIL_PASS.' });
  }

  const recipient = process.env.BACKUP_EMAIL || process.env.EMAIL_USER;
  const csv = buildCSV(data);
  const today = new Date().toISOString().slice(0, 10);

  try {
    await transport.sendMail({
      from: `"Quickie Backups" <${process.env.EMAIL_USER}>`,
      to: recipient,
      subject: `Quickie signup backup — ${today} (${data.length} rows)`,
      text: `Attached: a full export of the emails table as of ${new Date().toISOString()}.\n\nTotal signups: ${data.length}`,
      attachments: [
        { filename: `quickie-signups-${today}.csv`, content: csv },
      ],
    });
  } catch (err) {
    console.error('[backup] email failed', err.message);
    return res.status(500).json({ error: `Backup email failed: ${err.message}` });
  }

  return res.json({ success: true, count: data.length, sentTo: recipient });
};
