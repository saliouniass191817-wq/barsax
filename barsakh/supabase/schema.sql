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

create table if not exists public.temoignage_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.temoignage_admins enable row level security;
revoke all on public.temoignage_admins from public, anon, authenticated;
grant all on public.temoignage_admins to service_role;

create or replace function public.is_testimonial_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.temoignage_admins where user_id = auth.uid()
  );
$$;

revoke all on function public.is_testimonial_admin() from public;
grant execute on function public.is_testimonial_admin() to anon, authenticated;

drop policy if exists "admins lisent tous les témoignages" on public.temoignages;
create policy "admins lisent tous les témoignages"
  on public.temoignages for select
  to authenticated
  using (public.is_testimonial_admin());

revoke select on public.temoignages from anon, authenticated;
grant select (id, created_at, profil, langue, contenu, audio_path, statut)
  on public.temoignages to anon, authenticated;

-- Les nouveaux témoignages passent par la fonction Edge, qui impose les contrôles.
drop policy if exists "envoyer un témoignage" on public.temoignages;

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

-- Les téléversements sont effectués par la fonction Edge, jamais directement
-- depuis les rôles anon ou authenticated.
drop policy if exists "déposer un audio" on storage.objects;

-- On ne peut lire (donc obtenir un lien signé pour) un audio que s'il
-- appartient à un témoignage PUBLIÉ. En attente ou refusé : inaccessible.
drop policy if exists "écouter un audio publié" on storage.objects;
create policy "écouter un audio publié"
  on storage.objects for select
  to anon, authenticated
  using (
    bucket_id = 'temoignages-audio'
    and (
      public.is_testimonial_admin()
      or exists (
        select 1 from public.temoignages t
        where t.audio_path = storage.objects.name
          and t.statut = 'publie'
      )
    )
  );

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to service_role;

create table if not exists private.temoignage_withdrawals (
  temoignage_id uuid primary key references public.temoignages(id) on delete cascade,
  token_hash text not null unique
);

create table if not exists private.temoignage_rate_limits (
  ip_hash text not null,
  window_start timestamptz not null,
  hits integer not null default 0,
  primary key (ip_hash, window_start)
);

alter table private.temoignage_withdrawals enable row level security;
alter table private.temoignage_rate_limits enable row level security;

revoke all on private.temoignage_withdrawals, private.temoignage_rate_limits
  from public, anon, authenticated;
grant all on private.temoignage_withdrawals, private.temoignage_rate_limits
  to service_role;

create or replace function public.consume_testimonial_submission_limit(p_ip_hash text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_hits integer;
  bucket_start timestamptz := date_trunc('hour', now());
begin
  if p_ip_hash is null or length(p_ip_hash) <> 64 then
    return false;
  end if;

  delete from private.temoignage_rate_limits
    where window_start < now() - interval '2 hours';

  insert into private.temoignage_rate_limits (ip_hash, window_start, hits)
  values (p_ip_hash, bucket_start, 1)
  on conflict (ip_hash, window_start) do update
    set hits = private.temoignage_rate_limits.hits + 1
    where private.temoignage_rate_limits.hits < 5
  returning hits into current_hits;

  return current_hits is not null;
end;
$$;

revoke all on function public.consume_testimonial_submission_limit(text)
  from public, anon, authenticated;
grant execute on function public.consume_testimonial_submission_limit(text)
  to service_role;

create or replace function public.create_testimonial_withdrawal(p_temoignage_id uuid, p_token_hash text)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into private.temoignage_withdrawals (temoignage_id, token_hash)
  values (p_temoignage_id, p_token_hash);
$$;

create or replace function public.find_testimonial_withdrawal(p_token_hash text)
returns uuid
language sql
security definer
set search_path = ''
as $$
  select temoignage_id from private.temoignage_withdrawals where token_hash = p_token_hash;
$$;

revoke all on function public.create_testimonial_withdrawal(uuid, text)
  from public, anon, authenticated;
revoke all on function public.find_testimonial_withdrawal(text)
  from public, anon, authenticated;
grant execute on function public.create_testimonial_withdrawal(uuid, text)
  to service_role;
grant execute on function public.find_testimonial_withdrawal(text)
  to service_role;

create or replace function public.admin_list_testimonials()
returns table (
  id uuid,
  created_at timestamptz,
  prenom text,
  ville text,
  profil text,
  langue text,
  contenu text,
  audio_path text,
  statut text
)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_testimonial_admin() then
    raise exception 'Not authorized' using errcode = '42501';
  end if;

  return query
    select t.id, t.created_at, t.prenom, t.ville, t.profil, t.langue,
      t.contenu, t.audio_path, t.statut
    from public.temoignages t
    order by t.created_at desc;
end;
$$;

create or replace function public.admin_set_testimonial_status(p_id uuid, p_statut text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_testimonial_admin() then
    raise exception 'Not authorized' using errcode = '42501';
  end if;
  if p_statut not in ('publie', 'refuse') then
    raise exception 'Invalid status' using errcode = '22023';
  end if;

  update public.temoignages set statut = p_statut where id = p_id;
  return found;
end;
$$;

revoke all on function public.admin_list_testimonials() from public, anon, authenticated;
revoke all on function public.admin_set_testimonial_status(uuid, text) from public, anon, authenticated;
grant execute on function public.admin_list_testimonials() to authenticated;
grant execute on function public.admin_set_testimonial_status(uuid, text) to authenticated;

-- =====================================================================
--  MODÉRATION : pour publier un témoignage
--  Supabase > Table Editor > temoignages > passer « statut » à  publie
--  ou en SQL :
--    Utiliser la page admin (les modifications SQL directes sont interdites).
-- =====================================================================
