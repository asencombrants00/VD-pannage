create table if not exists public.site_appearance (
  id text primary key,
  season text not null default 'none' check (season in ('none','spring','summer','autumn','winter','christmas')),
  updated_at timestamptz not null default now()
);
insert into public.site_appearance (id, season) values ('global','none') on conflict (id) do nothing;
alter table public.site_appearance enable row level security;
drop policy if exists "Public can read published season" on public.site_appearance;
create policy "Public can read published season" on public.site_appearance for select to anon, authenticated using (id = 'global');
drop policy if exists "Admins can update published season" on public.site_appearance;
create policy "Admins can update published season" on public.site_appearance for update to authenticated using (id = 'global' and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin') with check (id = 'global' and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
