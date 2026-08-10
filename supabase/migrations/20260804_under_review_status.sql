-- New "under_review" stage (2026-08-04). Run in the Supabase SQL Editor.
-- Flow: pending (student can still review + update) → council "İncelemeye Al"
-- → under_review (student locked; the existing RLS policy only allows student
-- updates while status is pending/revision, so the lock is DB-enforced).
alter table public.scholarship_applications
  drop constraint if exists scholarship_applications_status_check;
alter table public.scholarship_applications
  add constraint scholarship_applications_status_check
  check (status in ('pending', 'under_review', 'revision', 'admin_review', 'approved', 'rejected'));
