-- Secure member notifications for central administration decisions.
create or replace function public.admin_notify_member(
  target_user_id uuid,
  notification_title text,
  notification_message text,
  notification_type text default 'account_status'
)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if (select auth.uid()) is null or not (select public.is_platform_admin()) then
    raise exception 'Only the central platform administrator may notify members' using errcode = '42501';
  end if;
  if target_user_id is null
     or nullif(btrim(coalesce(notification_title, '')), '') is null
     or nullif(btrim(coalesce(notification_message, '')), '') is null
     or length(notification_title) > 180
     or length(notification_message) > 4000
     or length(coalesce(notification_type, 'account_status')) > 80 then
    raise exception 'Invalid notification input' using errcode = '22023';
  end if;
  if not exists (select 1 from auth.users u where u.id = target_user_id) then
    raise exception 'Member account not found' using errcode = 'P0002';
  end if;
  insert into public.member_notifications(user_id, notification_type, title, message)
  values (target_user_id, coalesce(nullif(btrim(notification_type), ''), 'account_status'),
          btrim(notification_title), btrim(notification_message));
end;
$function$;

revoke all on function public.admin_notify_member(uuid, text, text, text) from public;
revoke all on function public.admin_notify_member(uuid, text, text, text) from anon;
grant execute on function public.admin_notify_member(uuid, text, text, text) to authenticated;

-- Notify the member when the administrator changes account access.
create or replace function public.admin_set_profile_access(target_user_id uuid, new_role text, new_status text)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_old_status text;
  v_title text;
  v_message text;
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
  select account_status into v_old_status from public.profiles where id=target_user_id for update;
  if not found then
    raise exception 'Profile not found' using errcode='P0002';
  end if;
  update public.profiles set role=new_role,account_status=new_status,updated_at=now() where id=target_user_id;
  if v_old_status is distinct from new_status then
    if new_status='active' then
      v_title := 'تم اعتماد حسابك';
      v_message := 'اعتمدت إدارة منصة الحميري حسابك. يمكنك الآن تسجيل الدخول واستخدام الخدمات المتاحة لنوع حسابك. الاشتراك في أي باقة منفصل واختياري ولا يؤثر على اعتماد الحساب.';
    elsif new_status='suspended' then
      v_title := 'تحديث حالة حسابك';
      v_message := 'اتخذت إدارة منصة الحميري قراراً بشأن حالة حسابك. يرجى الدخول إلى حسابك ومراجعة الإشعارات أو التواصل مع الإدارة لمعرفة التفاصيل.';
    else
      v_title := 'تم تحديث حالة طلبك';
      v_message := 'أعادت إدارة منصة الحميري حسابك إلى حالة الانتظار للمراجعة. تابع إشعارات حسابك لمعرفة المستجدات.';
    end if;
    insert into public.member_notifications(user_id,notification_type,title,message)
    values(target_user_id,'account_status',v_title,v_message);
  end if;
end;
$function$;
revoke all on function public.admin_set_profile_access(uuid, text, text) from public;
revoke all on function public.admin_set_profile_access(uuid, text, text) from anon;
grant execute on function public.admin_set_profile_access(uuid, text, text) to authenticated;
