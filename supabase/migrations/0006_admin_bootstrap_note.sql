-- Bootstrap/root admin helper.
-- Run in Supabase SQL Editor after replacing USER_UUID with the auth.users.id of the admin account.
-- 1) Create the user in Supabase Auth (Dashboard or admin API) with username identity: <username>@accounts.parniestore.invalid
-- 2) Run this update:

-- update auth.users
-- set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || jsonb_build_object('role','admin','admin_level','owner'),
--     raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || jsonb_build_object('username','parnie_root')
-- where id = 'USER_UUID';

-- insert into public.profiles (id, username, role, approval_status)
-- values ('USER_UUID', 'parnie_root', 'admin', 'approved')
-- on conflict (id) do update set username=excluded.username, role='admin', approval_status='approved', updated_at=now();
