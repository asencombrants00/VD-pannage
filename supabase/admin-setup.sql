-- V DÉPANNAGE — Admin privé, CMS léger et galerie
-- À exécuter UNE FOIS dans Supabase > SQL Editor.
-- Adresse admin autorisée par défaut : vicenzo.mtln@gmail.com
-- Si cette adresse change, modifier aussi l'adresse dans cette fonction et le secret ADMIN_EMAIL.

create extension if not exists pgcrypto;

create table if not exists public.vd_site_content (
  id text primary key check (id = 'main'),
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.vd_site_content (id, content)
values (
  'main',
  jsonb_build_object(
    'home', jsonb_build_object(
      'welcomeSummary', 'Réparation de gros électroménager à domicile et prise en charge du petit électroménager en atelier.',
      'heroEyebrow', 'Dépannage électroménager · Isère (38)',
      'heroTitle', 'Un appareil en panne ?',
      'heroEmphasis', 'On s’en occupe.',
      'heroLead', 'Gros électroménager réparé à domicile, petit électroménager pris en charge en atelier. Un diagnostic clair, puis un devis séparé avant toute réparation.',
      'heroButton', 'Demander un diagnostic',
      'pricingIntro', 'Le diagnostic est une prestation distincte. Après avoir identifié la panne, nous vous remettons un devis de réparation gratuit, sans obligation d’accepter.'
    ),
    'services', jsonb_build_object(
      'intro', 'Une prise en charge adaptée à votre appareil : à domicile pour le gros électroménager, en atelier pour le petit électroménager.',
      'homeTitle', 'Gros électroménager',
      'homeDescription', 'Nous nous déplaçons à votre domicile pour rechercher l’origine de la panne et vous présenter les solutions envisageables.',
      'workshopTitle', 'Petit électroménager',
      'workshopDescription', 'Les appareils transportables peuvent être déposés à l’atelier pour un diagnostic et, si cela est pertinent, une réparation.'
    ),
    'engagement', jsonb_build_object(
      'intro', 'Lorsqu’une réparation est possible et pertinente, prolonger la vie d’un appareil permet d’éviter un remplacement prématuré.',
      'titlePrefix', 'Donner une seconde chance',
      'titleEmphasis', 'à vos appareils.',
      'mainText', 'Chez V Dépannage, nous cherchons d’abord à comprendre la panne. Après diagnostic, nous vous expliquons les solutions possibles et vous présentons un devis distinct. Vous restez libre de votre décision.'
    ),
    'settings', jsonb_build_object('motion', 'soft', 'galleryEnabled', false)
  )
)
on conflict (id) do nothing;

create table if not exists public.vd_gallery_items (
  id uuid primary key default gen_random_uuid(),
  image_path text not null unique,
  image_url text not null,
  caption text,
  alt_text text not null,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

-- Les données internes de vérification ne sont jamais accessibles depuis le navigateur.
create table if not exists public.vd_admin_email_challenges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  auth_session_id text not null,
  code_hash text not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  attempts integer not null default 0,
  consumed_at timestamptz
);
create index if not exists vd_admin_email_challenges_lookup
on public.vd_admin_email_challenges (user_id, auth_session_id, created_at desc);

create table if not exists public.vd_admin_verified_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  auth_session_id text not null unique,
  verified_at timestamptz not null default now(),
  expires_at timestamptz not null,
  revoked_at timestamptz
);
create index if not exists vd_admin_verified_sessions_lookup
on public.vd_admin_verified_sessions (user_id, auth_session_id, expires_at);

alter table public.vd_admin_email_challenges enable row level security;
alter table public.vd_admin_verified_sessions enable row level security;
revoke all on public.vd_admin_email_challenges from public, anon, authenticated;
revoke all on public.vd_admin_verified_sessions from public, anon, authenticated;
grant all on public.vd_admin_email_challenges to service_role;
grant all on public.vd_admin_verified_sessions to service_role;

-- Le JWT seul ne suffit pas : la session doit avoir passé le code e-mail récemment.
create or replace function public.vd_is_admin_verified()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    lower(coalesce(auth.jwt() ->> 'email', '')) = 'vicenzo.mtln@gmail.com'
    and exists (
      select 1
      from public.vd_admin_verified_sessions s
      where s.user_id = auth.uid()
        and s.auth_session_id = coalesce(auth.jwt() ->> 'session_id', '')
        and s.expires_at > now()
        and s.revoked_at is null
    );
$$;
revoke all on function public.vd_is_admin_verified() from public, anon;
grant execute on function public.vd_is_admin_verified() to authenticated;

-- Contenus du site : consultation publique, modifications par l'administrateur vérifié seulement.
alter table public.vd_site_content enable row level security;
grant select on public.vd_site_content to anon, authenticated;
grant insert, update on public.vd_site_content to authenticated;

drop policy if exists "Public can read V Dépannage site content" on public.vd_site_content;
create policy "Public can read V Dépannage site content"
on public.vd_site_content for select to anon, authenticated using (true);

drop policy if exists "Verified V Dépannage admin can insert site content" on public.vd_site_content;
create policy "Verified V Dépannage admin can insert site content"
on public.vd_site_content for insert to authenticated
with check (public.vd_is_admin_verified());

drop policy if exists "Verified V Dépannage admin can update site content" on public.vd_site_content;
create policy "Verified V Dépannage admin can update site content"
on public.vd_site_content for update to authenticated
using (public.vd_is_admin_verified()) with check (public.vd_is_admin_verified());

-- Galerie : lecture des photos publiées pour tous, gestion réservée à l'administrateur vérifié.
alter table public.vd_gallery_items enable row level security;
grant select on public.vd_gallery_items to anon, authenticated;
grant insert, update, delete on public.vd_gallery_items to authenticated;

drop policy if exists "Public can read published gallery images" on public.vd_gallery_items;
create policy "Public can read published gallery images"
on public.vd_gallery_items for select to anon, authenticated
using (is_published = true);

drop policy if exists "Admin can read all gallery images" on public.vd_gallery_items;
create policy "Admin can read all gallery images"
on public.vd_gallery_items for select to authenticated
using (public.vd_is_admin_verified());

drop policy if exists "Admin can add gallery images" on public.vd_gallery_items;
create policy "Admin can add gallery images"
on public.vd_gallery_items for insert to authenticated
with check (public.vd_is_admin_verified());

drop policy if exists "Admin can update gallery images" on public.vd_gallery_items;
create policy "Admin can update gallery images"
on public.vd_gallery_items for update to authenticated
using (public.vd_is_admin_verified()) with check (public.vd_is_admin_verified());

drop policy if exists "Admin can delete gallery images" on public.vd_gallery_items;
create policy "Admin can delete gallery images"
on public.vd_gallery_items for delete to authenticated
using (public.vd_is_admin_verified());

-- Storage public en lecture, accès en écriture réservé à la session admin vérifiée.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('vd-gallery', 'vd-gallery', true, 8388608, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 8388608, allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "Public can view V Dépannage gallery files" on storage.objects;
create policy "Public can view V Dépannage gallery files"
on storage.objects for select to anon, authenticated
using (bucket_id = 'vd-gallery');

drop policy if exists "Verified admin can upload V Dépannage gallery files" on storage.objects;
create policy "Verified admin can upload V Dépannage gallery files"
on storage.objects for insert to authenticated
with check (bucket_id = 'vd-gallery' and public.vd_is_admin_verified());

drop policy if exists "Verified admin can update V Dépannage gallery files" on storage.objects;
create policy "Verified admin can update V Dépannage gallery files"
on storage.objects for update to authenticated
using (bucket_id = 'vd-gallery' and public.vd_is_admin_verified())
with check (bucket_id = 'vd-gallery' and public.vd_is_admin_verified());

drop policy if exists "Verified admin can delete V Dépannage gallery files" on storage.objects;
create policy "Verified admin can delete V Dépannage gallery files"
on storage.objects for delete to authenticated
using (bucket_id = 'vd-gallery' and public.vd_is_admin_verified());
