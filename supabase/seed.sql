-- Seed admin user
-- Creates an authenticated user in Supabase Auth and a default settings row.

-- 1. Create the admin user in auth.users
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  confirmation_token,
  confirmation_sent_at,
  recovery_token,
  recovery_sent_at,
  email_change_token_new,
  email_change,
  email_change_sent_at,
  last_sign_in_at,
  raw_app_meta_data,
  raw_user_meta_data,
  is_super_admin,
  created_at,
  updated_at,
  phone,
  phone_confirmed_at,
  phone_change,
  phone_change_token,
  phone_change_sent_at,
  email_change_token_current,
  email_change_confirm_status,
  banned_until,
  reauthentication_token,
  reauthentication_sent_at,
  is_sso_user,
  deleted_at
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'kapdikashyap2003@gmail.com',
  crypt('Testing@123', gen_salt('bf')),
  now(),
  '',
  now(),
  '',
  NULL,
  '',
  '',
  NULL,
  NULL,
  '{"provider": "email", "providers": ["email"]}',
  '{"sub": "", "email": "kapdikashyap2003@gmail.com", "email_verified": true, "phone_verified": false, "full_name": "Kashyap Kapdi"}',
  false,
  now(),
  now(),
  NULL,
  NULL,
  '',
  '',
  NULL,
  '',
  0,
  NULL,
  '',
  NULL,
  false,
  NULL
)
ON CONFLICT (id) DO NOTHING;

-- 2. Create identity entry for email provider
INSERT INTO auth.identities (
  id,
  user_id,
  identity_data,
  provider,
  provider_id,
  last_sign_in_at,
  created_at,
  updated_at
)
SELECT
  id,
  id,
  format('{"sub": "%s", "email": "%s", "email_verified": true}', id::text, email)::jsonb,
  'email',
  email,
  now(),
  now(),
  now()
FROM auth.users
WHERE email = 'kapdikashyap2003@gmail.com'
ON CONFLICT DO NOTHING;

-- 3. Create default settings for the admin user
INSERT INTO settings (user_id)
SELECT id FROM auth.users WHERE email = 'kapdikashyap2003@gmail.com'
ON CONFLICT (user_id) DO NOTHING;

-- 4. Create default client for demo purposes (optional)
-- Uncomment below to seed a demo client
-- INSERT INTO clients (user_id, name, company, email, phone, address)
-- SELECT id, 'Demo Client', 'Demo Corp', 'demo@example.com', '+1234567890', '123 Demo Street'
-- FROM auth.users WHERE email = 'kapdikashyap2003@gmail.com';
