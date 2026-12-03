-- Table minimale pour afficher dans l'espace client les informations ajoutées par V Dépannage.
-- À exécuter dans le SQL Editor de votre projet Supabase.

create table if not exists public.client_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  record_type text not null default 'Information',
  title text not null,
  description text,
  status text,
  created_at timestamptz not null default now()
);

alter table public.client_records enable row level security;

-- Chaque client peut uniquement lire les lignes rattachées à son propre compte.
-- Aucune politique d'insertion/modification n'est accordée aux clients.
drop policy if exists "Clients can read only their own records" on public.client_records;
create policy "Clients can read only their own records"
on public.client_records
for select
to authenticated
using (auth.uid() = user_id);
