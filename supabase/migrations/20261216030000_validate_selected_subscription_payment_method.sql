-- Persist the exact payment method selected by a subscriber and validate it server-side.
alter table public.subscription_payments
  add column if not exists payment_method_id uuid references public.subscription_payment_methods(id) on delete restrict;

create or replace function public.request_paid_subscription(
  p_plan_id uuid, p_billing_cycle text, p_currency text,
  p_transfer_reference text, p_proof_object_path text,
  p_yer_market text, p_payment_method_id uuid
) returns uuid
language plpgsql security definer set search_path = ''
as $function$
declare
  v_uid uuid := auth.uid();
  v_role text;
  v_plan public.subscription_plans%rowtype;
  v_method public.subscription_payment_methods%rowtype;
  v_amount numeric(12,2);
  v_subscription uuid;
begin
  if v_uid is null then raise exception 'يجب تسجيل الدخول أولاً'; end if;
  if p_billing_cycle is null or p_billing_cycle not in ('monthly','yearly') then raise exception 'دورة الاشتراك غير صحيحة'; end if;
  if p_currency is null or p_currency not in ('YER','USD') then raise exception 'العملة غير مدعومة'; end if;
  if p_yer_market is null or p_yer_market not in ('sanaa','aden') then raise exception 'سوق العملة المحلية غير صحيح'; end if;
  if p_payment_method_id is null then raise exception 'اختر وسيلة التحويل أولاً'; end if;
  select * into v_method from public.subscription_payment_methods m
   where m.id=p_payment_method_id and m.is_enabled=true and m.currency=p_currency;
  if not found then raise exception 'وسيلة الدفع المختارة غير مفعّلة أو لا تطابق العملة'; end if;
  if v_method.method_type='wallet' and coalesce(v_method.mobile_number,'')='' then raise exception 'بيانات المحفظة غير مكتملة'; end if;
  if v_method.method_type<>'wallet' and coalesce(v_method.account_number,'')='' then raise exception 'بيانات الحساب البنكي غير مكتملة'; end if;
  if p_proof_object_path is null or (storage.foldername(p_proof_object_path))[1] <> v_uid::text then raise exception 'مسار إيصال التحويل غير صالح'; end if;
  if not exists(select 1 from storage.objects o where o.bucket_id='subscription-proofs' and o.name=p_proof_object_path) then raise exception 'لم يتم العثور على إيصال التحويل المرفوع'; end if;
  select p.role into v_role from public.profiles p where p.id=v_uid and p.account_status='active';
  if v_role is null then raise exception 'الحساب غير نشط'; end if;
  select * into v_plan from public.subscription_plans p where p.id=p_plan_id and p.is_active=true and p.tier in ('silver','gold','platinum');
  if not found or v_plan.target_role <> v_role then raise exception 'الباقة غير متاحة لنوع حسابك'; end if;
  if p_currency='YER' then
    if p_billing_cycle='yearly' then v_amount := v_plan.yearly_price_yer;
    elsif p_yer_market='sanaa' then v_amount := v_plan.monthly_price_yer_sanaa;
    else v_amount := v_plan.monthly_price_yer_aden; end if;
  else
    v_amount := case when p_billing_cycle='yearly' then v_plan.yearly_price_usd else v_plan.monthly_price_usd end;
  end if;
  if v_amount is null or v_amount <= 0 then raise exception 'سعر هذه الباقة غير مضبوط بعد'; end if;
  if exists(select 1 from public.member_subscriptions s where s.user_id=v_uid and s.status='pending') then raise exception 'لديك طلب اشتراك قيد المراجعة بالفعل'; end if;
  insert into public.member_subscriptions(user_id,plan_id,status,billing_cycle,currency,amount)
  values(v_uid,p_plan_id,'pending',p_billing_cycle,p_currency,v_amount) returning id into v_subscription;
  insert into public.subscription_payments(subscription_id,user_id,amount,currency,payment_method,payment_method_id,transfer_reference,proof_object_path)
  values(v_subscription,v_uid,v_amount,p_currency,v_method.display_name,v_method.id,nullif(left(coalesce(p_transfer_reference,''),120),''),p_proof_object_path);
  return v_subscription;
end;
$function$;

revoke execute on function public.request_paid_subscription(uuid,text,text,text,text) from public, anon, authenticated;
revoke execute on function public.request_paid_subscription(uuid,text,text,text,text,text) from public, anon, authenticated;
revoke execute on function public.request_paid_subscription(uuid,text,text,text,text,text,uuid) from public, anon;
grant execute on function public.request_paid_subscription(uuid,text,text,text,text,text,uuid) to authenticated;
