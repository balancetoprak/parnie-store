import { createClient } from '@supabase/supabase-js';

const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
const username = process.env.ROOT_ADMIN_USERNAME;
const password = process.env.ROOT_ADMIN_PASSWORD;

if (!url || !serviceKey) throw new Error('Set SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local first.');
if (!username || !/^[a-zA-Z0-9_]{3,24}$/.test(username)) throw new Error('ROOT_ADMIN_USERNAME must be 3–24 letters, numbers or underscores.');
if (!password || password.length < 14) throw new Error('Set ROOT_ADMIN_PASSWORD to a strong password of at least 14 characters.');

const supabase = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
const email = `${username.toLowerCase()}@accounts.parniestore.invalid`;
const { data: listed, error: listError } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 });
if (listError) throw listError;
const existing = listed.users.find((user) => user.email?.toLowerCase() === email);
let user;
if (existing) {
  const { data, error } = await supabase.auth.admin.updateUserById(existing.id, {
    password,
    email_confirm: true,
    user_metadata: { ...existing.user_metadata, username },
    app_metadata: { ...existing.app_metadata, role: 'admin', admin_level: 'owner' },
  });
  if (error) throw error;
  user = data.user;
} else {
  const { data, error } = await supabase.auth.admin.createUser({
    email, password, email_confirm: true,
    user_metadata: { username },
    app_metadata: { role: 'admin', admin_level: 'owner' },
  });
  if (error) throw error;
  user = data.user;
}

const { error: profileError } = await supabase.from('profiles').upsert({
  id: user.id, username, role: 'admin', approval_status: 'approved', updated_at: new Date().toISOString(),
}, { onConflict: 'id' });
if (profileError) throw profileError;
console.log(`Root administrator is ready. Username: ${username}`);
console.log('Sign in at /admin/login. Remove ROOT_ADMIN_PASSWORD from .env.local after setup and keep the password in a password manager.');
