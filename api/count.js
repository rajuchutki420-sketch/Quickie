const getSupabase = require('./_lib/supabase');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');

  const supabase = getSupabase();
  if (!supabase) return res.json({ count: 0 });

  const { count, error } = await supabase
    .from('emails')
    .select('*', { count: 'exact', head: true });

  if (error) return res.json({ count: 0 });
  return res.json({ count: count ?? 0 });
};
