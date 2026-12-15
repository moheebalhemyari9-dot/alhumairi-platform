
create table if not exists public.subscription_exchange_rates (
  id boolean primary key default true check (id = true),
  rate_sanaa numeric(12,4) not null check (rate_sanaa > 0),
  rate_aden numeric(12,4) not null check (rate_aden > 0),
  rate_date date not null default current_date,
  rate_source text not null default 'Manual administrator update',
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);
alter table public.subscription_exchange_rates enable row level security;
grant select on public.subscription_exchange_rates to anon, authenticated;
drop policy if exists subscription_exchange_rates_public_read on public.subscription_exchange_rates;
create policy subscription_exchange_rates_public_read
  on public.subscription_exchange_rates for select to anon, authenticated using (true);
drop policy if exists subscription_exchange_rates_admin_manage on public.subscription_exchange_rates;
create policy subscription_exchange_rates_admin_manage
  on public.subscription_exchange_rates for all to authenticated
  using ((select public.is_platform_admin()))
  with check ((select public.is_platform_admin()));
insert into public.subscription_exchange_rates(id,rate_sanaa,rate_aden,rate_date,rate_source)
values(true,533,1630,date '2026-12-15','سعر البيع المنشور بتاريخ 15 ديسمبر 2026؛ قابل للتحديث اليدوي من الإدارة')
on conflict(id) do nothing;

alter table public.subscription_plans drop constraint if exists subscription_plans_tier_check;
alter table public.subscription_plans add constraint subscription_plans_tier_check
  check (tier = any (array['free','silver','gold','platinum']::text[]));

insert into public.subscription_plans
(code,name_ar,name_en,target_role,tier,description,features,monthly_price_usd,
 monthly_price_yer_sanaa,monthly_price_yer_aden,is_active,sort_order,marketplace_listing_limit)
select
  'platinum-'||r.role,'الباقة البلاتينية','Platinum',r.role,'platinum',
  case r.role
    when 'candidate' then 'مزايا موسعة للكوادر مع أولوية ظهور ومتابعة مميزة'
    when 'facility' then 'مزايا موسعة للمنشآت مع أدوات وتقارير متابعة متقدمة'
    else 'مزايا موسعة لمكاتب التوظيف مع أدوات تعاون وتقارير متقدمة'
  end,
  case r.role
    when 'candidate' then '["جميع مزايا الذهبية","أولوية إبراز الملف المهني","متابعة مميزة عبر الإدارة المركزية","مزايا احترافية موسعة"]'::jsonb
    when 'facility' then '["جميع مزايا الذهبية","إعلانات سوق غير محدودة وفق الاستخدام العادل","تقارير وأدوات متابعة متقدمة","دعم إداري مميز","الوساطة المركزية"]'::jsonb
    else '["جميع مزايا الذهبية","إعلانات سوق غير محدودة وفق الاستخدام العادل","تقارير موسعة","أدوات تعاون متقدمة","الوساطة المركزية"]'::jsonb
  end,
  199,round(199*533),round(199*1630),false,4,
  case when r.role='candidate' then 1 else -1 end
from (values ('candidate'),('facility'),('agency')) as r(role)
where not exists (select 1 from public.subscription_plans p where p.code='platinum-'||r.role);

update public.subscription_plans
set features='["إنشاء الملف المهني","تصفح الوظائف","استعراض تفاصيل الوظائف","الوساطة المركزية"]'::jsonb,
    description='الاطلاع على الوظائف وبناء الملف المهني؛ التقديم يتطلب باقة مدفوعة نشطة',
    updated_at=now()
where code='free-candidate';

update public.subscription_plans p
set monthly_price_yer_sanaa=round(p.monthly_price_usd*r.rate_sanaa,0),
    monthly_price_yer_aden=round(p.monthly_price_usd*r.rate_aden,0),
    updated_at=now()
from public.subscription_exchange_rates r
where r.id=true and p.tier in ('silver','gold','platinum')
  and p.monthly_price_usd is not null;

create or replace function public.request_paid_subscription(
 p_plan_id uuid,p_billing_cycle text,p_currency text,p_transfer_reference text,
 p_proof_object_path text,p_yer_market text
) returns uuid
language plpgsql security definer set search_path=''
as $function$
declare
 v_uid uuid:=auth.uid(); v_role text; v_plan public.subscription_plans%rowtype;
 v_amount numeric(12,2); v_subscription uuid;
begin
 if v_uid is null then raise exception 'يجب تسجيل الدخول أولاً'; end if;
 if p_billing_cycle is null or p_billing_cycle not in ('monthly','yearly') then raise exception 'دورة الاشتراك غير صحيحة'; end if;
 if p_currency is null or p_currency not in ('YER','USD') then raise exception 'العملة غير مدعومة'; end if;
 if p_yer_market is null or p_yer_market not in ('sanaa','aden') then raise exception 'سوق العملة المحلية غير صحيح'; end if;
 if p_proof_object_path is null or (storage.foldername(p_proof_object_path))[1]<>v_uid::text then raise exception 'مسار إيصال التحويل غير صالح'; end if;
 if not exists(select 1 from storage.objects o where o.bucket_id='subscription-proofs' and o.name=p_proof_object_path) then raise exception 'لم يتم العثور على إيصال التحويل المرفوع'; end if;
 if not exists(select 1 from public.subscription_payment_settings s where s.currency=p_currency and s.is_enabled=true) then raise exception 'وسيلة الدفع لهذه العملة غير متاحة حالياً'; end if;
 select p.role into v_role from public.profiles p where p.id=v_uid and p.account_status='active';
 if v_role is null then raise exception 'الحساب غير نشط'; end if;
 select * into v_plan from public.subscription_plans p where p.id=p_plan_id and p.is_active=true and p.tier in ('silver','gold','platinum');
 if not found or v_plan.target_role<>v_role then raise exception 'الباقة غير متاحة لنوع حسابك'; end if;
 if p_currency='YER' then
   if p_billing_cycle='yearly' then v_amount:=v_plan.yearly_price_yer;
   elsif p_yer_market='sanaa' then v_amount:=v_plan.monthly_price_yer_sanaa;
   else v_amount:=v_plan.monthly_price_yer_aden; end if;
 else v_amount:=case when p_billing_cycle='yearly' then v_plan.yearly_price_usd else v_plan.monthly_price_usd end;
 end if;
 if v_amount is null or v_amount<=0 then raise exception 'سعر هذه الباقة غير مضبوط بعد'; end if;
 if exists(select 1 from public.member_subscriptions s where s.user_id=v_uid and s.status='pending') then raise exception 'لديك طلب اشتراك قيد المراجعة بالفعل'; end if;
 insert into public.member_subscriptions(user_id,plan_id,status,billing_cycle,currency,amount)
 values(v_uid,p_plan_id,'pending',p_billing_cycle,p_currency,v_amount) returning id into v_subscription;
 insert into public.subscription_payments(subscription_id,user_id,amount,currency,payment_method,transfer_reference,proof_object_path)
 values(v_subscription,v_uid,v_amount,p_currency,'manual',nullif(left(coalesce(p_transfer_reference,''),120),''),p_proof_object_path);
 return v_subscription;
end;
$function$;

drop policy if exists applications_candidate_create on public.applications;
create policy applications_candidate_create on public.applications for insert to authenticated
with check (
 candidate_id=(select auth.uid()) and status='submitted'
 and exists(select 1 from public.jobs j where j.id=applications.job_id and j.status='published')
 and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='candidate' and p.account_status='active')
 and exists(select 1 from public.member_subscriptions ms join public.subscription_plans sp on sp.id=ms.plan_id
  where ms.user_id=(select auth.uid()) and ms.status='active'
  and sp.tier in ('silver','gold','platinum') and sp.is_active=true
  and ms.starts_at<=now() and (ms.ends_at is null or ms.ends_at>now()))
);

drop policy if exists facility_staffing_owner_insert on public.facility_staffing_requests;
create policy facility_staffing_owner_insert on public.facility_staffing_requests for insert to authenticated
with check (
 facility_user_id=(select auth.uid()) and status='pending' and reviewed_by is null and reviewed_at is null
 and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='facility' and p.account_status='active')
 and exists(select 1 from public.facility_registration_requests f where f.user_id=(select auth.uid()) and f.status='approved')
 and (request_type is distinct from 'staff' or exists(
  select 1 from public.member_subscriptions ms join public.subscription_plans sp on sp.id=ms.plan_id
  where ms.user_id=(select auth.uid()) and ms.status='active'
  and sp.tier in ('silver','gold','platinum') and sp.is_active=true
  and ms.starts_at<=now() and (ms.ends_at is null or ms.ends_at>now())
 ))
);
