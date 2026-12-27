-- Supabase grants EXECUTE on new public functions to anon and authenticated by default, so
-- `revoke ... from public` alone leaves them callable from the browser. These run with the
-- owner's rights: one moves sign-ins between accounts, one looks up accounts by email,
-- one could block another person's password reset. Triggers keep working without EXECUTE.
-- Run as supabase_admin: on the self-hosted server not every function belongs to postgres.
-- Safe to run more than once; skips functions this database does not have.
do $$
declare
  fn text;
begin
  foreach fn in array array[
    'public.admin_absorb_empty_auth_user(uuid, uuid)',
    'public.auth_user_id_for_email(text)',
    'public.admin_dashboard_stats()',
    'public.claim_password_reset(text)',
    'public.handle_new_user_entitlement()'
  ] loop
    if to_regprocedure(fn) is not null then
      execute format('revoke all on function %s from public, anon, authenticated', fn);
      execute format('grant execute on function %s to service_role', fn);
    end if;
  end loop;

  -- Signed-in users call these for their own account only.
  foreach fn in array array[
    'public.record_signup_platform(text, text)',
    'public.cancel_pending_email_change()'
  ] loop
    if to_regprocedure(fn) is not null then
      execute format('revoke all on function %s from public, anon', fn);
      execute format('grant execute on function %s to authenticated', fn);
    end if;
  end loop;
end;
$$;

-- Hashes of master-password proofs from a feature that was never released in the apps.
drop table if exists public.vault_continuity;

-- Check: every row must show anon = false. Only record_signup_platform and
-- cancel_pending_email_change may show authenticated = true.
select p.oid::regprocedure as function,
       has_function_privilege('anon', p.oid, 'execute') as anon,
       has_function_privilege('authenticated', p.oid, 'execute') as authenticated
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.prosecdef
order by 1;
