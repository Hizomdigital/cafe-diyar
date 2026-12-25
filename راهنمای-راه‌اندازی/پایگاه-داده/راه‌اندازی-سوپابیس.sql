-- DIAR menu_items table and access rules for Supabase
-- Replace mehdi.kiani8001@gmail.com with the exact email you will use to sign into مدیریت.html.
create table if not exists public.menu_items (
  id text primary key,
  name text not null,
  description text not null default '',
  price numeric not null default 0 check (price >= 0),
  category text not null default 'other' check (category in ('hot','cold','other','food','restaurant','fastfood')),
  type text not null default 'نوشیدنی',
  label text not null default '',
  size text not null default '',
  image_url text not null default '',
  active boolean not null default true,
  sort_order integer not null default 100,
  created_at timestamptz not null default now()
);

alter table public.menu_items enable row level security;
drop policy if exists "Public can read active menu items" on public.menu_items;
drop policy if exists "Owner can read all menu items" on public.menu_items;
drop policy if exists "Owner can insert menu items" on public.menu_items;
drop policy if exists "Owner can update menu items" on public.menu_items;
drop policy if exists "Owner can delete menu items" on public.menu_items;

create policy "Public can read active menu items" on public.menu_items
  for select to anon using (active = true);
create policy "Owner can read all menu items" on public.menu_items
  for select to authenticated using ((auth.jwt() ->> 'email') = 'mehdi.kiani8001@gmail.com');
create policy "Owner can insert menu items" on public.menu_items
  for insert to authenticated with check ((auth.jwt() ->> 'email') = 'mehdi.kiani8001@gmail.com');
create policy "Owner can update menu items" on public.menu_items
  for update to authenticated using ((auth.jwt() ->> 'email') = 'mehdi.kiani8001@gmail.com') with check ((auth.jwt() ->> 'email') = 'mehdi.kiani8001@gmail.com');
create policy "Owner can delete menu items" on public.menu_items
  for delete to authenticated using ((auth.jwt() ->> 'email') = 'mehdi.kiani8001@gmail.com');

-- Public image bucket for menu product photos (upload from مدیریت.html).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('menu-images', 'menu-images', true, 5242880, array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set public = true, file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg','image/png','image/webp','image/gif'];

drop policy if exists "Anyone can view menu images" on storage.objects;
drop policy if exists "Owner can upload menu images" on storage.objects;
drop policy if exists "Owner can update menu images" on storage.objects;
drop policy if exists "Owner can delete menu images" on storage.objects;
create policy "Anyone can view menu images" on storage.objects
  for select to anon, authenticated using (bucket_id = 'menu-images');
create policy "Owner can upload menu images" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'menu-images' and (auth.jwt() ->> 'email') = 'mehdi.kiani8001@gmail.com'
  );
create policy "Owner can update menu images" on storage.objects
  for update to authenticated using (
    bucket_id = 'menu-images' and (auth.jwt() ->> 'email') = 'mehdi.kiani8001@gmail.com'
  ) with check (
    bucket_id = 'menu-images' and (auth.jwt() ->> 'email') = 'mehdi.kiani8001@gmail.com'
  );
create policy "Owner can delete menu images" on storage.objects
  for delete to authenticated using (
    bucket_id = 'menu-images' and (auth.jwt() ->> 'email') = 'mehdi.kiani8001@gmail.com'
  );


-- Seed the initial sample menu. Run once; existing IDs are left unchanged.
insert into public.menu_items (id,name,description,price,category,type,label,size,image_url,active,sort_order) values
('espresso','اسپرسو','کوتاه، قوی و خوش‌عطر',95000,'hot','قهوه گرم','کلاسیک','تک‌شات','https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?auto=format&fit=crop&w=600&q=75',true,1),
('americano','آمریکانو','قهوه‌ی شفاف با پایان دلنشین',115000,'hot','قهوه گرم','روزمره','۲۵۰ میلی‌لیتر','https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=75',true,2),
('cappuccino','کاپوچینو','اسپرسو، شیر لطیف و فوم مخملی',145000,'hot','قهوه گرم','محبوب','۲۵۰ میلی‌لیتر','https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=600&q=75',true,3),
('latte','لاته','نرم، شیری و همیشه دوست‌داشتنی',155000,'hot','قهوه گرم','پیشنهاد دیار','۳۰۰ میلی‌لیتر','https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=600&q=75',true,4),
('mocha','موکا','قهوه و شکلات در یک ترکیب دلبر',175000,'hot','قهوه گرم','شکلاتی','۳۰۰ میلی‌لیتر','https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?auto=format&fit=crop&w=600&q=75',true,5),
('iced-latte','آیس لاته','خنک، خامه‌ای و مناسب روزهای گرم',175000,'cold','قهوه سرد','پرفروش','۳۵۰ میلی‌لیتر','https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=600&q=75',true,6),
('cold-brew','کلد برو','دم‌آوری آهسته با طعمی عمیق',165000,'cold','قهوه سرد','خاص‌پسند','۳۵۰ میلی‌لیتر','https://images.unsplash.com/photo-1497515114629-f71d768fd07c?auto=format&fit=crop&w=600&q=75',true,7),
('matcha','ماچا لاته','سبز، لطیف و متفاوت',185000,'other','نوشیدنی خاص','متفاوت','۳۰۰ میلی‌لیتر','https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=600&q=75',true,8),
('lemonade','لیموناد','ترش و شیرین با حس تازگی',135000,'other','نوشیدنی خاص','تازه‌نفس','۳۵۰ میلی‌لیتر','https://images.unsplash.com/photo-1513558161293-cfaf765edfd7?auto=format&fit=crop&w=600&q=75',true,9),
('cheesecake','چیزکیک','بافت لطیف برای کنار قهوه',165000,'food','کیک و خوراکی','کنار قهوه','یک برش','https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=600&q=75',true,10),
('brownie','براونی شکلاتی','شکلاتی و کمی گرم، درست همان‌طور که باید',125000,'food','کیک و خوراکی','شکلاتی','یک عدد','https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=75',true,11),
('tea','چای دارچین','گرم، آرام و خوش‌عطر',85000,'other','نوشیدنی خاص','بدون قهوه','قوری کوچک','https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=600&q=75',true,12)
on conflict (id) do nothing;

-- NOTE: Set public sign-ups to disabled in Supabase Authentication settings.
-- Create the owner account manually from Supabase Dashboard > Authentication > Users.
-- Keep the anon/public key in config.js; NEVER put service_role key in the website.


-- Optional cafe details editable from the admin panel
-- تنظیمات قابل ویرایش کافه دیار؛ این فایل را یک بار در Supabase > SQL Editor اجرا کنید.
-- از همان حساب مدیر فعلی استفاده می‌کند و رمز یا تنظیمات ورود را تغییر نمی‌دهد.
create table if not exists public.cafe_settings (
  id integer primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.cafe_settings enable row level security;

drop policy if exists "Public can read cafe settings" on public.cafe_settings;
drop policy if exists "Owner can read cafe settings" on public.cafe_settings;
drop policy if exists "Owner can insert cafe settings" on public.cafe_settings;
drop policy if exists "Owner can update cafe settings" on public.cafe_settings;

create policy "Public can read cafe settings" on public.cafe_settings
  for select to anon using (true);
create policy "Owner can read cafe settings" on public.cafe_settings
  for select to authenticated using ((auth.jwt() ->> 'email') = 'mehdi.kiani8001@gmail.com');
create policy "Owner can insert cafe settings" on public.cafe_settings
  for insert to authenticated with check ((auth.jwt() ->> 'email') = 'mehdi.kiani8001@gmail.com');
create policy "Owner can update cafe settings" on public.cafe_settings
  for update to authenticated using ((auth.jwt() ->> 'email') = 'mehdi.kiani8001@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'mehdi.kiani8001@gmail.com');

grant select on public.cafe_settings to anon, authenticated;
grant insert, update on public.cafe_settings to authenticated;

insert into public.cafe_settings (id, data)
values (1, '{"cafeName":"دیار","heroEyebrow":"یک مکث خوش‌طعم","heroTitleTop":"روزت رو با","heroTitleHighlight":"حالِ بهتر مزه کن.","heroDescription":"از قهوه‌ی جدی تا نوشیدنی‌های خنک؛ انتخابت رو از منو پیدا کن.","recommendationTitle":"پیشنهاد دیار","recommendationText":"یه حال خوبِ کوچیک"}'::jsonb)
on conflict (id) do nothing;
