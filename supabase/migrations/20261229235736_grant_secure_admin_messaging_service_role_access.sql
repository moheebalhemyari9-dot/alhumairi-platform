-- Allow the server-side secure-admin-messaging Edge Function to read,
-- insert, and mark candidate/admin messages as read.
-- The function validates the caller's JWT and active admin/candidate role.
-- Do not grant DELETE; keep the existing RLS policy unchanged.
GRANT SELECT, INSERT, UPDATE ON TABLE public.candidate_admin_messages TO service_role;
