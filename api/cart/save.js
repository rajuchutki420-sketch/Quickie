const { sendCheckoutEmail } = require('../_lib/mailer');
const getSupabase = require('../_lib/supabase');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();

  const { email = '', name = '', items = [], total = 0 } = req.body || {};

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Cart is empty.' });
  }

  const cleanEmail = String(email).toLowerCase().trim();
  const cleanName  = String(name).trim().slice(0, 120);
  console.log(`🛒 [cart] ${cleanEmail || 'anonymous'} · ${items.length} items · $${total}`);

  /* Backup capture: the dedicated /api/emails call from Checkout can silently
     fail on flaky connections. Upsert here too so a signup is never lost even
     if that first call never reached us. Duplicate emails are ignored. */
  if (cleanEmail) {
    try {
      const supabase = getSupabase();
      if (supabase) {
        const { error } = await supabase
          .from('emails')
          .insert({ name: cleanName || null, email: cleanEmail, points: 50 });
        if (error && error.code !== '23505') {
          console.error('[cart/save emails backup insert]', error.message, error.code);
        }
      } else {
        console.error('[cart/save] Supabase not configured');
      }
    } catch (err) {
      console.error('[cart/save emails backup catch]', err.message);
    }
  }

  if (cleanEmail) await sendCheckoutEmail(cleanEmail, items, total);

  return res.json({ success: true });
};
