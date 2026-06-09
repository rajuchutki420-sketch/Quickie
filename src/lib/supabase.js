const { createClient } = require('@supabase/supabase-js');

let supabase = null;

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_KEY;

if (url && key && url.startsWith('https://')) {
  try {
    supabase = createClient(url, key);
  } catch {
    console.warn('⚠️  Supabase not configured — falling back to local-only mode');
  }
}

module.exports = supabase;
