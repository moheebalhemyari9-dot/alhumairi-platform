-- Blind mediation: redact direct contact details from public candidate cards
-- and public job listings. This migration mirrors the SQL applied to production.

create or replace function public.redact_public_contact(input_text text)
returns text
language sql
immutable
parallel safe
set search_path = ''
as $function$
  select nullif(btrim(
    regexp_replace(
      regexp_replace(
        regexp_replace(
          regexp_replace(coalesce(input_text, ''),
            '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}',
            '[بريد محجوب]', 'gi'),
          '(https?://|www\.)[^[:space:]]+',
          '[رابط محجوب]', 'gi'),
        '(\+?[0-9]{1,3}[[:space:]-]?)?([0-9]{2,4}[[:space:]-]){2,4}[0-9]{2,4}',
        '[رقم محجوب]', 'g'),
      '\+?[0-9]{7,15}',
      '[رقم محجوب]', 'g')
  ), '')
$function$;

revoke all on function public.redact_public_contact(text) from public, anon, authenticated;

create or replace function public.list_public_candidates()
returns table(
  profile_id uuid,
  full_name text,
  professional_category text,
  specialty text,
  sub_specialty text,
  qualification text,
  professional_rank text,
  professional_certification text,
  experience_years numeric,
  country text,
  city text,
  availability_status text,
  views_count bigint,
  admin_rating smallint,
  profile_photo_path text,
  university text,
  graduation_year integer,
  languages text[],
  professional_bio text,
  license_country text,
  license_expiry date,
  skills text[],
  work_history jsonb
)
language sql stable security definer set search_path = ''
as $function$
  select
    p.id,
    public.redact_public_contact(p.full_name),
    public.redact_public_contact(p.professional_category),
    public.redact_public_contact(p.specialty),
    public.redact_public_contact(p.sub_specialty),
    public.redact_public_contact(p.qualification),
    public.redact_public_contact(p.professional_rank),
    public.redact_public_contact(p.professional_certification),
    p.experience_years,
    public.redact_public_contact(p.country),
    public.redact_public_contact(p.city),
    p.availability_status,
    coalesce(v.views_count, 0)::bigint,
    case when a.is_published then a.rating else null end,
    p.profile_photo_path,
    public.redact_public_contact(p.university),
    p.graduation_year,
    case when p.languages is null then null else
      array(select public.redact_public_contact(x) from unnest(p.languages) as x)
    end,
    public.redact_public_contact(p.professional_bio),
    public.redact_public_contact(p.license_country),
    p.license_expiry,
    case when p.skills is null then null else
      array(select public.redact_public_contact(x) from unnest(p.skills) as x)
    end,
    case when jsonb_typeof(p.work_history) = 'array' then
      coalesce((
        select jsonb_agg(jsonb_build_object(
          'employer', public.redact_public_contact(item->>'employer'),
          'position', public.redact_public_contact(item->>'position'),
          'period', public.redact_public_contact(item->>'period')
        ))
        from jsonb_array_elements(p.work_history) as item
      ), '[]'::jsonb)
    else '[]'::jsonb end
  from public.profiles p
  left join (
    select cv.profile_id, count(*)::bigint as views_count
    from public.candidate_card_views cv group by cv.profile_id
  ) v on v.profile_id = p.id
  left join public.member_admin_assessments a on a.profile_id = p.id
  where p.role = 'candidate'
    and p.account_status = 'active'
    and nullif(btrim(p.full_name), '') is not null
    and (
      nullif(btrim(p.professional_category), '') is not null
      or nullif(btrim(p.specialty), '') is not null
      or nullif(btrim(p.qualification), '') is not null
    )
  order by p.created_at desc;
$function$;

revoke execute on function public.list_public_candidates() from public;
grant execute on function public.list_public_candidates() to anon, authenticated;

-- Defense in depth: sanitize all public-facing text before a job is stored.
create or replace function public.sanitize_job_public_text()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  new.title := public.redact_public_contact(new.title);
  new.specialty := public.redact_public_contact(new.specialty);
  new.description := public.redact_public_contact(new.description);
  new.requirements := public.redact_public_contact(new.requirements);
  new.country := public.redact_public_contact(new.country);
  new.city := public.redact_public_contact(new.city);
  new.employment_type := public.redact_public_contact(new.employment_type);
  new.housing_details := public.redact_public_contact(new.housing_details);
  new.food_details := public.redact_public_contact(new.food_details);
  new.commission_details := public.redact_public_contact(new.commission_details);
  new.working_hours := public.redact_public_contact(new.working_hours);
  new.other_benefits := public.redact_public_contact(new.other_benefits);
  new.professional_category := public.redact_public_contact(new.professional_category);
  new.required_professional_rank := public.redact_public_contact(new.required_professional_rank);
  new.required_certification := public.redact_public_contact(new.required_certification);
  return new;
end;
$function$;

revoke all on function public.sanitize_job_public_text() from public, anon, authenticated;

drop trigger if exists sanitize_job_public_text_before_write on public.jobs;
create trigger sanitize_job_public_text_before_write
before insert or update on public.jobs
for each row execute function public.sanitize_job_public_text();


-- Apply the same contact redaction to public medical-equipment listings.
create or replace function public.sanitize_marketplace_listing_public_text()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  new.title := public.redact_public_contact(new.title);
  new.category := public.redact_public_contact(new.category);
  new.item_condition := public.redact_public_contact(new.item_condition);
  new.description := public.redact_public_contact(new.description);
  new.country := public.redact_public_contact(new.country);
  new.city := public.redact_public_contact(new.city);
  return new;
end;
$function$;

revoke all on function public.sanitize_marketplace_listing_public_text() from public, anon, authenticated;

drop trigger if exists sanitize_marketplace_listing_public_text_before_write on public.marketplace_listings;
create trigger sanitize_marketplace_listing_public_text_before_write
before insert or update on public.marketplace_listings
for each row execute function public.sanitize_marketplace_listing_public_text();
