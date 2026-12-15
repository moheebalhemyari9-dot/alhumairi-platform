create table if not exists public.subscription_payment_methods (
  id uuid primary key default gen_random_uuid(),
  method_type text not null check (method_type in ('bank','wallet')),
  display_name text not null,
  currency text not null check (currency in ('YER','USD','SAR')),
  beneficiary_name text not null,
  bank_name text,
  account_number text,
  primary_account text,
  branch_name text,
  mobile_number text,
  instructions text,
  is_enabled boolean not null default false,
  sort_order integer not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.subscription_payment_methods enable row level security;
drop policy if exists subscription_payment_methods_public_read on public.subscription_payment_methods;
create policy subscription_payment_methods_public_read on public.subscription_payment_methods
for select to anon, authenticated using (is_enabled = true);
drop policy if exists subscription_payment_methods_admin_manage on public.subscription_payment_methods;
create policy subscription_payment_methods_admin_manage on public.subscription_payment_methods
for all to authenticated using (public.is_platform_admin()) with check (public.is_platform_admin());

insert into public.subscription_payment_methods
(method_type,display_name,currency,beneficiary_name,bank_name,account_number,primary_account,branch_name,mobile_number,instructions,is_enabled,sort_order)
values
('bank','الكريمي - عدن / خور مكسر','YER','مهيب عبدالله قائد سلطان سفيان','Aden Zone MicroFinance','3008294266','121144615','عدن - فرع خور مكسر',null,'حساب بالريال اليمني.',false,10),
('bank','الكريمي - إب / شرعب - سوق الأحد','YER','مهيب عبدالله قائد سلطان سفيان','Ibb Zone Micro','3067253034',null,'إب - شرعب - سوق الأحد',null,'حساب بالريال اليمني.',false,20),
('bank','الكريمي - إب / الفرع الرئيسي','USD','مهيب عبدالله قائد سلطان سفيان','Ibb Zone Micro','3130541298',null,'إب - الفرع الرئيسي',null,'حساب بالدولار الأمريكي.',false,30),
('bank','الكريمي - إب / شرعب - سوق الأحد (ريال سعودي)','SAR','مهيب عبدالله قائد سلطان سفيان','Ibb Zone Micro','3067180932',null,'إب - شرعب - سوق الأحد',null,'حساب بالريال السعودي؛ غير متاح لاشتراكات المنصة حتى إضافة دعم SAR.',false,40),
('wallet','فلوسك','YER','مهيب عبدالله قائد سلطان سفيان',null,null,null,null,'777958521','محفظة إلكترونية. تأكد من اختيار المحفظة الصحيحة قبل التحويل.',false,50),
('wallet','جيب','YER','مهيب عبدالله قائد سلطان سفيان',null,null,null,null,'777958521','محفظة إلكترونية. تأكد من اختيار المحفظة الصحيحة قبل التحويل.',false,60),
('wallet','ون كاش','YER','مهيب عبدالله قائد سلطان سفيان',null,null,null,null,'777958521','محفظة إلكترونية. تأكد من اختيار المحفظة الصحيحة قبل التحويل.',false,70),
('wallet','كاش','YER','مهيب عبدالله قائد سلطان سفيان',null,null,null,null,'777958521','محفظة إلكترونية. تأكد من اختيار المحفظة الصحيحة قبل التحويل.',false,80),
('wallet','جوالي','YER','مهيب عبدالله قائد سلطان سفيان',null,null,null,null,'777958521','محفظة إلكترونية. تأكد من اختيار المحفظة الصحيحة قبل التحويل.',false,90);
