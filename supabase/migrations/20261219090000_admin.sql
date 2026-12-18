-- Étape 4 : espace admin (import et publication d'articles).
--
-- 1. Ordre des thèmes d'un article : le premier est le thème principal (liseré dans les listes).
-- 2. slugify() : adresse en kebab-case à partir d'un texte (« Self Improvement » → self-improvement).
-- 3. save_article() : enregistre un article et ses thèmes en une seule transaction.
--    Fonction « security invoker » : elle s'exécute avec les droits de l'appelante, donc les
--    règles RLS s'appliquent (seule une admin peut écrire).
--
-- À exécuter une fois dans Supabase : SQL Editor → coller ce fichier → Run.

alter table public.article_tags add column position integer not null default 0;

-- ---------------------------------------------------------------------------
-- slugify
-- ---------------------------------------------------------------------------

create extension if not exists unaccent with schema extensions;

create function public.slugify(value text)
returns text
language sql
immutable
set search_path = ''
as $$
  select trim(
    both '-' from regexp_replace(
      -- Dictionnaire nommé explicitement : search_path est vide dans cette fonction.
      lower(extensions.unaccent('extensions.unaccent'::regdictionary, coalesce(value, ''))),
      '[^a-z0-9]+', '-', 'g'
    )
  );
$$;

-- ---------------------------------------------------------------------------
-- save_article
-- ---------------------------------------------------------------------------

-- p_article : { slug, title, description, body_md, cover_image_path, cover_image_alt, status }
-- p_topics  : noms des thèmes, dans l'ordre (le premier est le thème principal).
-- p_previous_slug : slug actuel si l'on modifie un article existant (permet de le renommer
--   tant qu'il n'est pas publié), sinon null.
-- Renvoie l'identifiant de l'article.
create function public.save_article(
  p_article jsonb,
  p_topics text[],
  p_previous_slug text default null
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id uuid;
  v_status text := coalesce(p_article ->> 'status', 'draft');
  v_existing public.articles%rowtype;
  v_topic text;
  v_tag_id uuid;
  v_position integer := 0;
begin
  if not public.is_admin() then
    raise exception 'Only an administrator can save articles' using errcode = '42501';
  end if;

  if p_previous_slug is null then
    -- Nouvel article : son adresse ne doit pas déjà servir (sinon on écraserait l'autre).
    if exists (select 1 from public.articles where slug = p_article ->> 'slug') then
      raise exception 'Address already used: %', p_article ->> 'slug' using errcode = '23505';
    end if;
  else
    select * into v_existing from public.articles where slug = p_previous_slug;
    if v_existing.id is null then
      raise exception 'Article not found: %', p_previous_slug using errcode = 'P0002';
    end if;
  end if;

  if v_existing.id is null then
    insert into public.articles (
      slug, title, description, body_md, cover_image_path, cover_image_alt, status, published_at
    )
    values (
      p_article ->> 'slug',
      p_article ->> 'title',
      p_article ->> 'description',
      coalesce(p_article ->> 'body_md', ''),
      nullif(p_article ->> 'cover_image_path', ''),
      nullif(p_article ->> 'cover_image_alt', ''),
      v_status,
      case when v_status = 'published' then now() end
    )
    returning id into v_id;
  else
    -- Un article déjà publié garde son adresse : les liens existants ne doivent pas casser.
    if v_existing.published_at is not null and v_existing.slug <> p_article ->> 'slug' then
      raise exception 'A published article keeps its address (%).', v_existing.slug
        using errcode = '22023';
    end if;

    update public.articles set
      slug = p_article ->> 'slug',
      title = p_article ->> 'title',
      description = p_article ->> 'description',
      body_md = coalesce(p_article ->> 'body_md', ''),
      cover_image_path = nullif(p_article ->> 'cover_image_path', ''),
      cover_image_alt = nullif(p_article ->> 'cover_image_alt', ''),
      status = v_status,
      -- La date de première publication ne change plus une fois posée.
      published_at = coalesce(
        v_existing.published_at,
        case when v_status = 'published' then now() end
      )
    where id = v_existing.id
    returning id into v_id;
  end if;

  delete from public.article_tags where article_id = v_id;

  foreach v_topic in array coalesce(p_topics, '{}') loop
    v_topic := trim(v_topic);
    continue when v_topic = '' or public.slugify(v_topic) = '';

    select id into v_tag_id from public.tags where slug = public.slugify(v_topic);
    if v_tag_id is null then
      insert into public.tags (slug, name)
      values (public.slugify(v_topic), v_topic)
      returning id into v_tag_id;
    end if;

    insert into public.article_tags (article_id, tag_id, position)
    values (v_id, v_tag_id, v_position)
    on conflict (article_id, tag_id) do nothing;
    v_position := v_position + 1;
  end loop;

  return v_id;
end;
$$;

revoke execute on function public.save_article(jsonb, text[], text) from public, anon;
grant execute on function public.save_article(jsonb, text[], text) to authenticated;
