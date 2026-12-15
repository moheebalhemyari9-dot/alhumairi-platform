
create or replace function public.get_subscription_exchange_rates()
returns jsonb language sql stable security definer set search_path=''
as $function$
 select jsonb_build_object('rate_sanaa',r.rate_sanaa,'rate_aden',r.rate_aden,
 'rate_date',r.rate_date,'rate_source',r.rate_source,'updated_at',r.updated_at)
 from public.subscription_exchange_rates r where r.id=true limit 1;
$function$;
revoke all on function public.get_subscription_exchange_rates() from public;
grant execute on function public.get_subscription_exchange_rates() to anon,authenticated;
