-- Optional reference person on the application form (2026-08-04).
-- Run in the Supabase SQL Editor (project zvjutdflvaorbgfmkvwk) BEFORE deploying
-- this version — inserts include the column and will fail without it.
alter table public.scholarship_applications
  add column if not exists reference_person text;

-- "Henüz Türkiye adresim yok" checkbox on the form (2026-08-04).
alter table public.scholarship_applications
  add column if not exists no_tr_address boolean not null default false;
