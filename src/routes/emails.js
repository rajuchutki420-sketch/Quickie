const express  = require('express');
const dns      = require('dns').promises;
const supabase = require('../lib/supabase');
const db       = require('../lib/db');

const router = express.Router();

/* ── prepared statements ──────────────────────────────────── */

const insertEmail = db.prepare(
  `INSERT INTO emails (email, points) VALUES (?, 50)`
);
const findEmail   = db.prepare(`SELECT id FROM emails WHERE email = ?`);
const allEmails   = db.prepare(
  `SELECT id, email, points, signed_up_at FROM emails ORDER BY id DESC`
);

/* ── validators ──────────────────────────────────────────── */

function isValidSyntax(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email).toLowerCase().trim());
}

const DISPOSABLE = new Set([
  'mailinator.com','guerrillamail.com','tempmail.com','throwaway.email',
  'sharklasers.com','grr.la','guerrillamail.info','spam4.me','trashmail.com',
  'yopmail.com','fakeinbox.com','maildrop.cc','dispostable.com',
  'getairmail.com','tempr.email','mohmal.com','throwam.com',
  'temp-mail.org','discard.email','mailnull.com','spamgourmet.com',
  'trashmail.at','trashmail.io','spamgourmet.net','10minutemail.com',
  'tempinbox.com','mailnesia.com','spamfree24.org','jetable.fr.nf',
]);

async function isDomainDeliverable(email) {
  const domain = email.split('@')[1]?.toLowerCase();
  if (!domain) return false;
  if (DISPOSABLE.has(domain)) return false;

  try {
    const records = await Promise.race([
      dns.resolveMx(domain),
      new Promise((_, rej) =>
        setTimeout(() => rej(Object.assign(new Error('timeout'), { code: 'TIMEOUT' })), 5000)
      ),
    ]);
    return Array.isArray(records) && records.length > 0;
  } catch (err) {
    if (err.code === 'ENOTFOUND' || err.code === 'ENODATA' || err.code === 'ESERVFAIL') {
      return false;
    }
    return true;
  }
}

/* ── POST /api/emails ─────────────────────────────────────── */

router.post('/', async (req, res) => {
  const email = String(req.body.email || '').toLowerCase().trim();

  if (!email || !isValidSyntax(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  const deliverable = await isDomainDeliverable(email);
  if (!deliverable) {
    return res.status(422).json({
      error: "That doesn't look like a real email. Please use an address you actually check.",
    });
  }

  /* ── Supabase (when configured) ── */
  if (supabase) {
    const { error } = await supabase.from('emails').insert({ email });
    if (error) {
      if (error.code === '23505') return res.status(409).json({ error: 'Email already registered.' });
      console.error('[emails POST]', error.message);
      return res.status(500).json({ error: 'Failed to save email. Please try again.' });
    }
    return res.json({ success: true, points: 50 });
  }

  /* ── Local SQLite ── */
  try {
    insertEmail.run(email);
    const total = db.prepare('SELECT COUNT(*) as n FROM emails').get().n;
    console.log(`📧 [signup] ${email}  (total: ${total})`);
    return res.json({ success: true, points: 50 });
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: 'Email already registered.' });
    }
    console.error('[emails POST sqlite]', err.message);
    return res.status(500).json({ error: 'Failed to save email. Please try again.' });
  }
});

/* ── GET /api/emails (admin) ──────────────────────────────── */

router.get('/', async (req, res) => {
  if (req.headers['x-admin-key'] !== process.env.ADMIN_KEY) {
    return res.status(401).json({ error: 'Unauthorized.' });
  }

  if (supabase) {
    const { data, error } = await supabase
      .from('emails')
      .select('id, email, points, created_at')
      .order('created_at', { ascending: false });
    if (error) {
      console.error('[emails GET]', error.message);
      return res.status(500).json({ error: 'Failed to fetch emails.' });
    }
    return res.json(data);
  }

  return res.json(allEmails.all());
});

module.exports = router;
