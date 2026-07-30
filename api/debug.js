const getSupabase = require('./_lib/supabase');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,x-admin-key');

  if (req.headers['x-admin-key'] !== process.env.ADMIN_KEY) {
    return res.status(401).json({ error: 'Unauthorized.' });
  }

  const adminKey   = process.env.ADMIN_KEY;
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_KEY;

  const checks = {
    ADMIN_KEY_set:      !!adminKey,
    SUPABASE_URL_set:   !!supabaseUrl,
    SUPABASE_KEY_set:   !!supabaseKey,
    SUPABASE_URL_valid: !!(supabaseUrl && supabaseUrl.startsWith('https://')),
  };

  const supabase = getSupabase();
  if (!supabase) {
    return res.json({ checks, supabase: 'client_null — env vars missing or malformed', columns: [] });
  }

  /* Check what columns exist in emails table */
  const { data: cols, error: colErr } = await supabase
    .from('emails')
    .select('*')
    .limit(0);

  /* Try a real count */
  const { count, error: countErr } = await supabase
    .from('emails')
    .select('*', { count: 'exact', head: true });

  return res.json({
    checks,
    supabase: 'client_ok',
    count: count ?? null,
    count_error: countErr?.message ?? null,
    col_error: colErr?.message ?? null,
  });
};
