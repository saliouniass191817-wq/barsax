-- =====================================================================
--  Barça ou Barsakh : schéma Supabase
--  À coller dans Supabase > SQL Editor > New query, puis « Run ».
-- =====================================================================

-- 1. Table des témoignages ---------------------------------------------
create table if not exists public.temoignages (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  prenom        text check (char_length(prenom) <= 60),
  ville         text check (char_length(ville) <= 80),
  profil        text not null check (profil in ('rescape', 'famille', 'revenu', 'autre')),
  langue        text not null default 'fr' check (langue in ('fr', 'wo')),
  contenu       text check (char_length(contenu) <= 5000),
  audio_path    text,
  consentement  boolean not null default false,
  statut        text not null default 'en_attente' check (statut in ('en_attente', 'publie', 'refuse')),
  -- un témoignage doit contenir du texte OU un audio
  constraint contenu_ou_audio check (contenu is not null or audio_path is not null)
);

create index if not exists temoignages_publies_idx
  on public.temoignages (created_at desc) where statut = 'publie';

-- 2. Sécurité (Row Level Security) -------------------------------------
alter table public.temoignages enable row level security;

-- Tout le monde peut LIRE uniquement les témoignages publiés
drop policy if exists "lire les témoignages publiés" on public.temoignages;
create policy "lire les témoignages publiés"
  on public.temoignages for select
  to anon, authenticated
  using (statut = 'publie');

-- Tout le monde peut ENVOYER un témoignage, mais seulement « en attente »
-- et avec le consentement coché : impossible de s'auto-publier.
drop policy if exists "envoyer un témoignage" on public.temoignages;
create policy "envoyer un témoignage"
  on public.temoignages for insert
  to anon, authenticated
  with check (statut = 'en_attente' and consentement = true);

-- Aucune politique update/delete : seuls les admins (tableau de bord
-- Supabase ou clé service_role) peuvent valider ou supprimer.

-- 3. Stockage des messages vocaux --------------------------------------
-- Bucket PRIVÉ : un audio n'a pas de lien public permanent. Le site
-- demande un lien temporaire (signé), que Supabase n'accorde que si le
-- témoignage lié est publié (voir la règle « écouter un audio publié »).
-- « do update » : relancer ce script repasse aussi en privé un bucket
-- déjà créé en public par une ancienne version.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('temoignages-audio', 'temoignages-audio', false, 10485760, array['audio/*'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Les visiteurs peuvent déposer un fichier audio, pas le modifier, le
-- supprimer ni le relire. Nom imposé : <uuid>.<extension>, à la racine.
drop policy if exists "déposer un audio" on storage.objects;
create policy "déposer un audio"
  on storage.objects for insert
  to anon, authenticated
  with check (
    bucket_id = 'temoignages-audio'
    and name ~ '^[0-9a-f-]{36}\.[a-z0-9]{1,10}$'
  );

-- On ne peut lire (donc obtenir un lien signé pour) un audio que s'il
-- appartient à un témoignage PUBLIÉ. En attente ou refusé : inaccessible.
drop policy if exists "écouter un audio publié" on storage.objects;
create policy "écouter un audio publié"
  on storage.objects for select
  to anon, authenticated
  using (
    bucket_id = 'temoignages-audio'
    and exists (
      select 1 from public.temoignages t
      where t.audio_path = storage.objects.name
        and t.statut = 'publie'
    )
  );

-- =====================================================================
--  MODÉRATION : pour publier un témoignage
--  Supabase > Table Editor > temoignages > passer « statut » à  publie
--  ou en SQL :
--    update public.temoignages set statut = 'publie' where id = '...';
-- =====================================================================
