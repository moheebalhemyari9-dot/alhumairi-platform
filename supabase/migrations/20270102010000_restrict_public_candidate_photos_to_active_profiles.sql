create or replace function public.is_public_candidate_photo(p_object_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from public.profiles p
    where p.profile_photo_path = p_object_name
      and p.role = 'candidate'
      and p.account_status = 'active'
      and nullif(btrim(p.full_name), '') is not null
      and (
        nullif(btrim(p.professional_category), '') is not null
        or nullif(btrim(p.specialty), '') is not null
        or nullif(btrim(p.qualification), '') is not null
      )
      and p_object_name ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/profile-[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}[.](jpg|png|webp)$'
  );
$function$;

revoke all on function public.is_public_candidate_photo(text) from public;
grant execute on function public.is_public_candidate_photo(text) to anon, authenticated;

drop policy if exists candidate_photo_public_profile_read on storage.objects;

create policy candidate_photo_public_profile_read
on storage.objects
for select
to anon, authenticated
using (
  bucket_id = 'candidate-photos'
  and public.is_public_candidate_photo(name)
);
