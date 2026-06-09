const express               = require('express');
const supabase              = require('../lib/supabase');
const { sendCheckoutEmail } = require('../lib/mailer');

const router = express.Router();

router.post('/save', async (req, res) => {
  const { email = '', items = [], total = 0 } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Cart is empty.' });
  }

  const cleanEmail = email.toLowerCase().trim();

  // ── No Supabase: log and send confirmation email ──────────────
  if (!supabase) {
    console.log(`🛒 [cart] ${cleanEmail || 'anonymous'} · ${items.length} items · $${total}`);
    if (cleanEmail) sendCheckoutEmail(cleanEmail, items, total); // fire-and-forget
    return res.json({ success: true });
  }

  // ── Supabase configured ───────────────────────────────────────
  const { error } = await supabase
    .from('cart_sessions')
    .insert({ email: cleanEmail, items, total });

  if (error) {
    console.error('[cart POST]', error.message);
    return res.status(500).json({ error: 'Failed to save cart.' });
  }

  if (cleanEmail) sendCheckoutEmail(cleanEmail, items, total); // fire-and-forget
  return res.json({ success: true });
});

module.exports = router;
