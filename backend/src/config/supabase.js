const { createClient } = require('@supabase/supabase-js');

const create = () =>
  createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

module.exports = create();
// Signing in stores the user's token on a client, so sign-ins never use the shared database client.
module.exports.create = create;
