-- Étape 3 : articles, tags et illustrations.
--
-- Principe de sécurité : tout passe par les règles RLS.
--   - Les visiteurs (rôle « anon ») lisent uniquement les articles publiés et leurs tags.
--   - Seule une administratrice (listée dans public.admins) peut écrire.
-- La clé publique (publishable key) du front ne donne donc accès qu'à ce qui est publié.
--
-- À exécuter une fois dans Supabase : SQL Editor → coller ce fichier → Run.

-- ---------------------------------------------------------------------------
-- Administratrices
-- ---------------------------------------------------------------------------

-- Liste des comptes autorisés à écrire. On y ajoute son propre compte à la main,
-- après l'avoir créé dans Authentication → Users (voir README).
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;
-- Aucune règle : personne ne lit ni n'écrit cette table via l'API.
-- Elle n'est lue que par la fonction is_admin() ci-dessous.

-- Vrai si l'utilisateur connecté est administratrice.
-- « security definer » : la fonction lit public.admins avec les droits de son propriétaire,
-- sans exposer la table elle-même.
create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

revoke execute on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Articles
-- ---------------------------------------------------------------------------

create table public.articles (
  id uuid primary key default gen_random_uuid(),
  -- Adresse de l'article (/articles/<slug>) : minuscules, chiffres et tirets.
  slug text not null unique
    check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  title text not null check (char_length(title) between 1 and 120),
  -- Meta description et chapeau de l'article (SEO : 120 à 160 caractères conseillés).
  description text not null check (char_length(description) between 1 and 300),
  -- Corps de l'article en Markdown.
  body_md text not null default '',
  -- Illustration principale : chemin dans le bucket « illustrations » (ex. 2026/mon-image.png).
  cover_image_path text,
  cover_image_alt text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Un article publié a forcément une date de publication.
  constraint articles_published_has_date check (status = 'draft' or published_at is not null),
  -- Une illustration a forcément un texte alternatif.
  constraint articles_cover_has_alt check (cover_image_path is null or cover_image_alt is not null)
);

create index articles_published_idx on public.articles (published_at desc)
  where status = 'published';

-- Met à jour updated_at à chaque modification.
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger articles_set_updated_at
  before update on public.articles
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Tags (thèmes : work, family, friendship…)
-- ---------------------------------------------------------------------------

create table public.tags (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique
    check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 40),
  name text not null unique check (char_length(name) between 1 and 40)
);

-- Liaison plusieurs-à-plusieurs entre articles et tags.
create table public.article_tags (
  article_id uuid not null references public.articles (id) on delete cascade,
  tag_id uuid not null references public.tags (id) on delete cascade,
  primary key (article_id, tag_id)
);

create index article_tags_tag_idx on public.article_tags (tag_id);

-- Ajouter ou retirer un thème compte comme une modification de l'article
-- (date « Updated », dateModified, lastmod du sitemap).
create function public.touch_article_from_tags()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  update public.articles
    set updated_at = now()
    where id = coalesce(new.article_id, old.article_id);
  return null;
end;
$$;

create trigger article_tags_touch_article
  after insert or delete on public.article_tags
  for each row execute function public.touch_article_from_tags();

-- ---------------------------------------------------------------------------
-- Règles d'accès (RLS)
-- ---------------------------------------------------------------------------

alter table public.articles enable row level security;
alter table public.tags enable row level security;
alter table public.article_tags enable row level security;

-- Droits de base sur les tables ; les règles RLS ci-dessous filtrent ensuite les lignes.
grant select on public.articles, public.tags, public.article_tags to anon, authenticated;
grant insert, update, delete on public.articles, public.tags, public.article_tags to authenticated;

-- Articles : tout le monde lit les articles publiés ; l'admin lit et écrit tout.
create policy "Published articles are readable by everyone"
  on public.articles for select
  to anon, authenticated
  using (status = 'published' and published_at <= now());

create policy "Admins read all articles"
  on public.articles for select
  to authenticated
  using ((select public.is_admin()));

create policy "Admins insert articles"
  on public.articles for insert
  to authenticated
  with check ((select public.is_admin()));

create policy "Admins update articles"
  on public.articles for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Admins delete articles"
  on public.articles for delete
  to authenticated
  using ((select public.is_admin()));

-- Tags : liste publique (un thème créé pour un brouillon est donc visible via l'API ;
-- choix assumé, les noms de thèmes n'ont rien de confidentiel) ; écriture réservée à l'admin.
create policy "Tags are readable by everyone"
  on public.tags for select
  to anon, authenticated
  using (true);

create policy "Admins manage tags"
  on public.tags for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- Liaisons : visibles seulement si l'article est visible pour le lecteur.
create policy "Tags of visible articles are readable"
  on public.article_tags for select
  to anon, authenticated
  using (exists (select 1 from public.articles a where a.id = article_id));

create policy "Admins manage article tags"
  on public.article_tags for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- ---------------------------------------------------------------------------
-- Stockage des illustrations
-- ---------------------------------------------------------------------------

-- Bucket public en lecture : les images sont copiées dans le site au build,
-- mais doivent rester lisibles par le script de build avec la clé publique.
-- Conséquence assumée : l'illustration d'un brouillon est lisible par qui connaît son URL.
-- Ne pas mettre d'information sensible dans les images ni dans leurs noms de fichiers.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'illustrations',
  'illustrations',
  true,
  5242880, -- 5 Mo
  array['image/png', 'image/jpeg', 'image/webp', 'image/avif', 'image/gif']
);

-- L'admin doit pouvoir lister et lire les fichiers (Storage l'exige aussi pour remplacer
-- un fichier existant, option upsert).
create policy "Admins read illustrations"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'illustrations' and (select public.is_admin()));

create policy "Admins upload illustrations"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'illustrations' and (select public.is_admin()));

create policy "Admins update illustrations"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'illustrations' and (select public.is_admin()))
  with check (bucket_id = 'illustrations' and (select public.is_admin()));

create policy "Admins delete illustrations"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'illustrations' and (select public.is_admin()));
