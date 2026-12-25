-- DIAR menu category upgrade. Run once in Supabase SQL Editor for an existing project.
-- Keeps the existing authentication, credentials, tables and product records intact.
alter table public.menu_items drop constraint if exists menu_items_category_check;
alter table public.menu_items add constraint menu_items_category_check
  check (category in ('hot','cold','other','food','restaurant','fastfood'));
