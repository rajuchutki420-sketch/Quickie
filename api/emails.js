const dns        = require('dns').promises;
const getSupabase = require('./_lib/supabase');

const DISPOSABLE = new Set([
  'mailinator.com','guerrillamail.com','tempmail.com','throwaway.email',
  'sharklasers.com','grr.la','guerrillamail.info','spam4.me','trashmail.com',
  'yopmail.com','fakeinbox.com','maildrop.cc','dispostable.com',
  'getairmail.com','tempr.email','mohmal.com','throwam.com',
  'temp-mail.org','discard.email','mailnull.com','spamgourmet.com',
  'trashmail.at','trashmail.io','spamgourmet.net','10minutemail.com',
  'tempinbox.com','mailnesia.com','spamfree24.org','jetable.fr.nf',
]);

function isValidSyntax(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

async function isDomainDeliverable(email) {
  const domain = email.split('@')[1]?.toLowerCase();
  if (!domain || DISPOSABLE.has(domain)) return false;
  try {
    const records = await Promise.race([
      dns.resolveMx(domain),
      new Promise((_, rej) => setTimeout(() => rej(Object.assign(new Error('timeout'), { code: 'TIMEOUT' })), 5000)),
    ]);
    return Array.isArray(records) && records.length > 0;
  } catch (err) {
    if (err.code === 'ENOTFOUND' || err.code === 'ENODATA' || err.code === 'ESERVFAIL') return false;
    return true;
  }
}

module.exports = async (req, res) => {
  /* ── GET /api/emails (admin) ── */
  if (req.method === 'GET') {
    if (req.headers['x-admin-key'] !== process.env.ADMIN_KEY) {
      return res.status(401).json({ error: 'Unauthorized.' });
    }
    const supabase = getSupabase();
    if (!supabase) return res.status(500).json({ error: 'Database not configured.' });

    const { data, error } = await supabase
      .from('emails')
      .select('id, email, points, created_at')
      .order('created_at', { ascending: false });
    if (error) return res.status(500).json({ error: 'Failed to fetch emails.' });
    return res.json(data);
  }

  /* ── POST /api/emails (signup) ── */
  if (req.method === 'POST') {
    const email = String(req.body?.email || '').toLowerCase().trim();

    if (!email || !isValidSyntax(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const deliverable = await isDomainDeliverable(email);
    if (!deliverable) {
      return res.status(422).json({ error: "That doesn't look like a real email. Please use an address you actually check." });
    }

    const supabase = getSupabase();
    if (!supabase) return res.status(500).json({ error: 'Database not configured.' });

    const { error } = await supabase.from('emails').insert({ email, points: 50 });
    if (error) {
      if (error.code === '23505') return res.status(409).json({ error: 'Email already registered.' });
      console.error('[emails POST]', error.message);
      return res.status(500).json({ error: 'Failed to save email. Please try again.' });
    }

    return res.json({ success: true, points: 50 });
  }

  return res.status(405).end();
};
