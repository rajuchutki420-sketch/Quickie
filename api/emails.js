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
  'getnada.com','discard.email','spamgourmet.org','trashmail.me',
  'getairmail.com','filzmail.com','trbvm.com','spambox.us',
]);

function isValidSyntax(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function isDisposable(email) {
  const domain = email.split('@')[1]?.toLowerCase();
  return !domain || DISPOSABLE.has(domain);
}

/* Returns true if the domain has at least one MX record.
   On timeout or DNS error we give benefit of the doubt (return true)
   so real emails are never wrongly blocked. */
async function domainHasMX(email) {
  const domain = email.split('@')[1];
  if (!domain) return false;
  try {
    const timeout = new Promise((resolve) => setTimeout(() => resolve(null), 3000));
    const lookup  = dns.resolveMx(domain);
    const result  = await Promise.race([lookup, timeout]);
    if (result === null) return true;        // timed out → allow
    return Array.isArray(result) && result.length > 0;
  } catch {
    return true;                             // DNS error → allow (benefit of doubt)
  }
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

    let data, error;
    ({ data, error } = await supabase
      .from('emails')
      .select('id, name, email, points, created_at')
      .order('created_at', { ascending: false }));

    if (error && (error.code === '42703' || error.message?.includes('name'))) {
      ({ data, error } = await supabase
        .from('emails')
        .select('id, email, points, created_at')
        .order('created_at', { ascending: false }));
    }

    if (error) {
      console.error('[emails GET]', error.message, error.code);
      return res.status(500).json({ error: `Supabase error (${error.code}): ${error.message}` });
    }
    return res.json(data ?? []);
  }

  /* ── POST /api/emails (signup) ── */
  if (req.method === 'POST') {
    const body  = await parseBody(req);
    const email = String(body.email || '').toLowerCase().trim();
    const name  = String(body.name  || '').trim().slice(0, 120);

    /* 1. Syntax check */
    if (!email || !isValidSyntax(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    /* 2. Disposable domain check */
    if (isDisposable(email)) {
      return res.status(422).json({ error: "Please use a real email address — we'll send your confirmation there." });
    }

    /* 3. MX record check — domain must be able to receive email */
    const hasMX = await domainHasMX(email);
    if (!hasMX) {
      return res.status(422).json({ error: "That email domain doesn't look real. Please use an address you actually check." });
    }

    const supabase = getSupabase();
    if (!supabase) return res.status(500).json({ error: 'Database not configured.' });

    /* 4. Duplicate check — one set of points per email, ever */
    const { data: existing } = await supabase
      .from('emails')
      .select('id, points')
      .eq('email', email)
      .maybeSingle();

    if (existing) {
      /* Already registered — let them through the flow but don't award points again */
      return res.status(409).json({ error: 'already_registered', points: existing.points ?? 50 });
    }

    /* 5. Insert */
    const { error } = await supabase.from('emails').insert({ name: name || null, email, points: 50 });
    if (error) {
      if (error.code === '23505') {
        return res.status(409).json({ error: 'already_registered', points: 50 });
      }
      console.error('[emails POST]', error.message, error.code);
      return res.status(500).json({ error: `Failed to save: ${error.message}` });
    }

    return res.json({ success: true, points: 50 });
  }

  return res.status(405).end();
};
