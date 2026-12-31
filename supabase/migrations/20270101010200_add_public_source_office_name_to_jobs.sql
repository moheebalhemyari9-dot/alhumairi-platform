alter table public.jobs add column if not exists source_office_name text;
update public.jobs j
set source_office_name = o.name
from public.partner_job_submissions p
join public.organizations o on o.id = p.organization_id
where p.status = 'approved'
  and j.organization_id = p.organization_id
  and j.source_office_name is null;
