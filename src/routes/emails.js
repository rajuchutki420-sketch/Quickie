const express  = require('express');
const dns      = require('dns').promises;
const db       = require('../lib/db');
const { sendWaitlistEmail } = require('../lib/mailer');

const router = express.Router();

/* ── prepared statements ──────────────────────────────────── */

const insertEmail = db.prepare(
  `INSERT INTO emails (email, name, points) VALUES (?, ?, 50)`
);
const findEmail   = db.prepare(`SELECT id FROM emails WHERE email = ?`);
const allEmails   = db.prepare(
  `SELECT id, email, points, name, signed_up_at AS created_at FROM emails ORDER BY id DESC`
);
const countEmails = db.prepare(`SELECT COUNT(*) as n FROM emails`);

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
  const name  = String(req.body.name || '').trim().slice(0, 120) || null;

  if (!email || !isValidSyntax(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  const deliverable = await isDomainDeliverable(email);
  if (!deliverable) {
    return res.status(422).json({
      error: "That doesn't look like a real email. Please use an address you actually check.",
    });
  }

  try {
    insertEmail.run(email, name);
    const total = db.prepare('SELECT COUNT(*) as n FROM emails').get().n;
    console.log(`📧 [signup] ${email}  (total: ${total})`);
    sendWaitlistEmail(email); // fire-and-forget
    return res.json({ success: true, points: 50 });
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: 'Email already registered.' });
    }
    console.error('[emails POST sqlite]', err.message);
    return res.status(500).json({ error: 'Failed to save email. Please try again.' });
  }
});

/* ── GET /api/emails/count (public) ───────────────────────── */

router.get('/count', (req, res) => {
  res.json({ count: countEmails.get().n });
});

/* ── GET /api/emails (admin) ──────────────────────────────── */

router.get('/', async (req, res) => {
  if (req.headers['x-admin-key'] !== process.env.ADMIN_KEY) {
    return res.status(401).json({ error: 'Unauthorized.' });
  }

  return res.json(allEmails.all());
});

module.exports = router;
