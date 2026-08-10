-- Automatic applicant emails: fires the notify-applicant edge function via pg_net
-- on new applications and on status changes to revision/approved/rejected.
-- IMPORTANT: replace __NOTIFY_WEBHOOK_SECRET__ with the real secret when applying
-- (same value as the edge function's NOTIFY_WEBHOOK_SECRET secret). Do NOT commit
-- the real value here.

create extension if not exists pg_net with schema extensions;

create or replace function public.notify_applicant_email()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_event text;
begin
  if tg_op = 'INSERT' then
    v_event := 'received';
  elsif new.status = 'revision' then
    v_event := 'revision';
  elsif new.status = 'approved' then
    v_event := 'approved';
  elsif new.status = 'rejected' then
    v_event := 'rejected';
  else
    return new;
  end if;

  perform net.http_post(
    url := 'https://zvjutdflvaorbgfmkvwk.supabase.co/functions/v1/notify-applicant',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-notify-secret', '__NOTIFY_WEBHOOK_SECRET__'
    ),
    body := jsonb_build_object(
      'event', v_event,
      'fullName', new.full_name,
      'email', new.email,
      'feedbackNote', new.feedback_note,
      'rejectReason', new.reject_reason
    ),
    timeout_milliseconds := 5000
  );
  return new;
exception when others then
  -- a notification failure must never block the application or the review action
  return new;
end
$$;

drop trigger if exists notify_applicant_on_insert on public.scholarship_applications;
create trigger notify_applicant_on_insert
  after insert on public.scholarship_applications
  for each row execute function public.notify_applicant_email();

drop trigger if exists notify_applicant_on_status on public.scholarship_applications;
create trigger notify_applicant_on_status
  after update of status on public.scholarship_applications
  for each row
  when (old.status is distinct from new.status and new.status in ('revision','approved','rejected'))
  execute function public.notify_applicant_email();
