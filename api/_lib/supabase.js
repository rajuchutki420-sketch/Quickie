const { createClient } = require('@supabase/supabase-js');

let _client = null;

module.exports = function getSupabase() {
  if (_client) return _client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_KEY;
  if (!url || !key || !url.startsWith('https://')) return null;
  _client = createClient(url, key);
  return _client;
};
