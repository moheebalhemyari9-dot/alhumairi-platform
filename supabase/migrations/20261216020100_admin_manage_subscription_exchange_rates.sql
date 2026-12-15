
create or replace function public.admin_set_subscription_exchange_rates(
 p_rate_sanaa numeric,p_rate_aden numeric,p_rate_date date,p_rate_source text default null
) returns boolean
language plpgsql security definer set search_path=''
as $function$
begin
 if auth.uid() is null or not public.is_platform_admin() then
  raise exception 'غير مصرح: تحديث أسعار الصرف متاح للإدارة المركزية فقط' using errcode='42501';
 end if;
 if p_rate_sanaa is null or p_rate_sanaa<=0 or p_rate_sanaa>100000 then raise exception 'سعر صرف صنعاء غير صحيح' using errcode='22023'; end if;
 if p_rate_aden is null or p_rate_aden<=0 or p_rate_aden>100000 then raise exception 'سعر صرف عدن غير صحيح' using errcode='22023'; end if;
 if p_rate_date is null or p_rate_date>current_date then raise exception 'تاريخ سعر الصرف غير صحيح' using errcode='22023'; end if;
 insert into public.subscription_exchange_rates(id,rate_sanaa,rate_aden,rate_date,rate_source,updated_at,updated_by)
 values(true,p_rate_sanaa,p_rate_aden,p_rate_date,nullif(left(coalesce(p_rate_source,''),300),''),now(),auth.uid())
 on conflict(id) do update set rate_sanaa=excluded.rate_sanaa,rate_aden=excluded.rate_aden,rate_date=excluded.rate_date,rate_source=excluded.rate_source,updated_at=now(),updated_by=auth.uid();
 update public.subscription_plans p set monthly_price_yer_sanaa=round(p.monthly_price_usd*p_rate_sanaa,0),
 monthly_price_yer_aden=round(p.monthly_price_usd*p_rate_aden,0),updated_at=now()
 where p.tier in ('silver','gold','platinum') and p.monthly_price_usd is not null;
 return true;
end;
$function$;
revoke all on function public.admin_set_subscription_exchange_rates(numeric,numeric,date,text) from public,anon;
grant execute on function public.admin_set_subscription_exchange_rates(numeric,numeric,date,text) to authenticated;
