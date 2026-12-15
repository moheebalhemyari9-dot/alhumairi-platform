alter table public.subscription_plans
  add column if not exists monthly_price_yer_sanaa numeric,
  add column if not exists monthly_price_yer_aden numeric;

comment on column public.subscription_plans.monthly_price_yer_sanaa is
  'Monthly subscription amount in old Yemeni rial (Sanaa market); editable by platform admins.';
comment on column public.subscription_plans.monthly_price_yer_aden is
  'Monthly subscription amount in new Yemeni rial (Aden market); editable by platform admins.';

update public.subscription_plans
set monthly_price_yer_sanaa = round(monthly_price_usd * 533),
    monthly_price_yer_aden = round(monthly_price_usd * 1630),
    updated_at = now()
where tier in ('silver','gold') and monthly_price_usd is not null
  and monthly_price_yer_sanaa is null and monthly_price_yer_aden is null;
