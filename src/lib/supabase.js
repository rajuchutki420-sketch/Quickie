const { createClient } = require('@supabase/supabase-js');

let supabase = null;

try {
  supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_KEY
  );
} catch {
  console.warn('⚠️  Supabase not configured — /api/emails and /api/cart are disabled until you add credentials to .env');
}

module.exports = supabase;
