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

function isDisposable(email) {
  const domain = email.split('@')[1]?.toLowerCase();
  return !domain || DISPOSABLE.has(domain);
}

async function parseBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => { raw += chunk; });
    req.on('end', () => {
      try { resolve(JSON.parse(raw)); } catch { resolve({}); }
    });
    req.on('error', () => resolve({}));
  });
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,x-admin-key');

  if (req.method === 'OPTIONS') return res.status(200).end();

  /* ── GET /api/emails (admin) ── */
  if (req.method === 'GET') {
    if (req.headers['x-admin-key'] !== process.env.ADMIN_KEY) {
      return res.status(401).json({ error: 'Unauthorized.' });
    }
    const supabase = getSupabase();
    if (!supabase) return res.status(500).json({ error: 'Database not configured — check SUPABASE_URL and SUPABASE_ANON_KEY in Vercel env vars.' });

    /* Try with name column first; fall back if it doesn't exist yet */
    let data, error;
    ({ data, error } = await supabase
      .from('emails')
      .select('id, name, email, points, created_at')
      .order('created_at', { ascending: false }));

    if (error && (error.code === '42703' || error.message?.includes('name'))) {
      /* name column missing — query without it */
      ({ data, error } = await supabase
        .from('emails')
        .select('id, email, points, created_at')
        .order('created_at', { ascending: false }));
    }

    if (error) {
      console.error('[emails GET supabase]', error.message, error.code);
      return res.status(500).json({ error: `Supabase error (${error.code}): ${error.message}` });
    }
    return res.json(data ?? []);
  }

  /* ── POST /api/emails (signup) ── */
  if (req.method === 'POST') {
    const body  = await parseBody(req);
    const email = String(body.email || '').toLowerCase().trim();
    const name  = String(body.name  || '').trim().slice(0, 120);

    if (!email || !isValidSyntax(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    if (isDisposable(email)) {
      return res.status(422).json({ error: "Please use a real email address — we'll send your confirmation there." });
    }

    const supabase = getSupabase();
    if (!supabase) {
      console.error('[emails POST] Supabase not configured');
      return res.status(500).json({ error: 'Database not configured.' });
    }

    const { error } = await supabase.from('emails').insert({ name: name || null, email, points: 50 });
    if (error) {
      if (error.code === '23505') return res.status(409).json({ error: 'Email already registered.' });
      console.error('[emails POST supabase]', error.message, error.code);
      return res.status(500).json({ error: `Failed to save: ${error.message}` });
    }

    return res.json({ success: true, points: 50 });
  }

  return res.status(405).end();
};
