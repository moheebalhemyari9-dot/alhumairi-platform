create table if not exists public.platform_releases (
  id uuid primary key default gen_random_uuid(),
  version_number text not null unique,
  published_at timestamptz,
  affected_files text[] not null default '{}',
  change_type text not null,
  test_status text not null default 'not_verified'
    check (test_status in ('not_verified','in_progress','passed','failed')),
  deployment_url text,
  rollback_deployment_id text,
  rollback_url text,
  notes text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.platform_releases enable row level security;
revoke all on table public.platform_releases from anon, authenticated;
grant select, insert, update, delete on table public.platform_releases to authenticated;

create policy "platform_releases_admin_select"
on public.platform_releases for select to authenticated
using ((select public.is_platform_admin()));

create policy "platform_releases_admin_insert"
on public.platform_releases for insert to authenticated
with check ((select public.is_platform_admin()));

create policy "platform_releases_admin_update"
on public.platform_releases for update to authenticated
using ((select public.is_platform_admin()))
with check ((select public.is_platform_admin()));

create policy "platform_releases_admin_delete"
on public.platform_releases for delete to authenticated
using ((select public.is_platform_admin()));

insert into public.platform_releases
  (version_number, affected_files, change_type, test_status, deployment_url, rollback_url, notes)
values
  ('3941dc5', array['marketplace.html'], 'تحسينات واجهة السوق', 'not_verified',
   'https://alhumairi-platform.vercel.app/',
   'https://vercel.com/dashboard',
   'خط الأساس الحالي حسب آخر التزام موثق في الفرع main بتاريخ 2026-12-18. تاريخ النشر الفعلي وبيانات نشر Vercel لم يتم التحقق منها.')
on conflict (version_number) do nothing;