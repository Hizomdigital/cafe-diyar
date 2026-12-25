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
