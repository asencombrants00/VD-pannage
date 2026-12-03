-- Autoriser l'adresse administrateur effectivement utilisée par V Dépannage.
-- À exécuter une seule fois dans Supabase > SQL Editor.
create or replace function public.vd_is_admin_verified()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    lower(coalesce(auth.jwt() ->> 'email', '')) = 'v.depannage@protonmail.com'
    and exists (
      select 1
      from public.vd_admin_verified_sessions s
      where s.user_id = auth.uid()
        and s.auth_session_id = coalesce(auth.jwt() ->> 'session_id', '')
        and s.expires_at > now()
        and s.revoked_at is null
    );
$$;
