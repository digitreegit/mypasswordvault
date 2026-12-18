-- Allow an authenticated user to cancel their own pending email change
-- (e.g. if they mistyped a non-existent address and cannot open the confirmation link).
create or replace function public.cancel_pending_email_change()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;

  update auth.users
  set
    email_change = '',
    email_change_token_new = '',
    email_change_token_current = '',
    email_change_sent_at = null,
    email_change_confirm_status = 0,
    updated_at = now()
  where id = v_uid;
end;
$$;

revoke all on function public.cancel_pending_email_change() from public;
grant execute on function public.cancel_pending_email_change() to authenticated;
