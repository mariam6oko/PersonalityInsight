-- Couleur pastel des thèmes, attribuée automatiquement à la création.
--
-- Chaque nouveau thème reçoit la couleur la moins utilisée de la palette (à égalité, l'ordre de
-- la palette) : les 8 premiers thèmes ont tous une couleur différente, et un thème garde la
-- sienne pour toujours. Personne n'a à choisir. La palette doit rester identique à
-- TOPIC_COLORS (src/app/features/articles/topic-color.ts) et à src/styles/_topics.scss.
--
-- À exécuter une fois dans Supabase : SQL Editor → coller ce fichier → Run.

alter table public.tags
  add column color text
  check (color in ('sage', 'peach', 'sky', 'lavender', 'rose', 'sand', 'mint', 'lilac'));

-- Couleur la moins utilisée parmi les thèmes existants.
create function public.next_tag_color()
returns text
language sql
stable
set search_path = ''
as $$
  select palette.color
  from unnest(array['sage', 'peach', 'sky', 'lavender', 'rose', 'sand', 'mint', 'lilac'])
    with ordinality as palette (color, position)
  left join public.tags t on t.color = palette.color
  group by palette.color, palette.position
  order by count(t.id), palette.position
  limit 1;
$$;

create function public.assign_tag_color()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.color is null then
    new.color := public.next_tag_color();
  end if;
  return new;
end;
$$;

create trigger tags_assign_color
  before insert on public.tags
  for each row execute function public.assign_tag_color();

-- Thèmes déjà créés : une couleur chacun, par ordre alphabétique.
do $$
declare
  tag record;
begin
  for tag in select id from public.tags where color is null order by name loop
    update public.tags set color = public.next_tag_color() where id = tag.id;
  end loop;
end;
$$;

alter table public.tags alter column color set not null;
