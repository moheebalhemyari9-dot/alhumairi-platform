-- Avoid duplicate member notifications when partner requests move to needs_info.
-- The admin UI sends the exact administrator-written instructions through admin_notify_member.
create or replace function public.admin_set_profile_access(target_user_id uuid, new_role text, new_status text)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if not public.is_platform_admin() then
    raise exception 'Only the central platform administrator may change account access' using errcode='42501';
  end if;
  if new_role not in ('candidate','employer','agency','facility','admin') then
    raise exception 'Invalid account role' using errcode='22023';
  end if;
  if new_status not in ('pending','active','suspended') then
    raise exception 'Invalid account status' using errcode='22023';
  end if;
  update public.profiles set role=new_role,account_status=new_status,updated_at=now() where id=target_user_id;
  if not found then
    raise exception 'Profile not found' using errcode='P0002';
  end if;
end;
$function$;
revoke all on function public.admin_set_profile_access(uuid, text, text) from public;
revoke all on function public.admin_set_profile_access(uuid, text, text) from anon;
grant execute on function public.admin_set_profile_access(uuid, text, text) to authenticated;

create or replace function public.notify_member_partner_request()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if new.status is distinct from old.status and new.status <> 'needs_info' then
    insert into public.member_notifications(user_id, notification_type, title, message)
    values (
      new.user_id,
      'agency_request',
      case when new.status = 'approved' then 'تمت الموافقة على طلب مكتبك'
           when new.status = 'rejected' then 'تم رفض طلب مكتبك'
           else 'تحديث طلب المكتب' end,
      case when new.status = 'approved' then 'تمت الموافقة على طلب تسجيل المكتب مبدئياً. قد يتطلب تفعيل بعض الخدمات استكمال التحقق من الترخيص. اختيار الباقة منفصل عن اعتماد الحساب.'
           when new.status = 'rejected' then 'نعتذر، تم رفض طلب تسجيل المكتب. يرجى مراجعة إدارة المنصة لمعرفة التفاصيل.'
           else 'تم تحديث حالة طلب المكتب إلى: ' || new.status end
    );
  end if;
  return new;
end;
$function$;
