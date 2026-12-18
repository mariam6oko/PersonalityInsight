import { ArticleTag } from './article.model';

/**
 * Pastels disponibles pour les thèmes. Même liste, dans le même ordre, que la migration
 * supabase/migrations/20261218130000_tag_colors.sql et que src/styles/_topics.scss.
 */
export const TOPIC_COLORS = [
  'sage',
  'peach',
  'sky',
  'lavender',
  'rose',
  'sand',
  'mint',
  'lilac',
] as const;

export type TopicColor = (typeof TOPIC_COLORS)[number];

/**
 * Couleur d'un thème. En principe, celle que la base lui a attribuée à sa création (la moins
 * utilisée de la palette, pour que les thèmes se distinguent). À défaut, une couleur calculée
 * à partir du slug, toujours la même pour un même thème.
 */
export function topicColor(tag: ArticleTag): TopicColor {
  if (tag.color && (TOPIC_COLORS as readonly string[]).includes(tag.color)) return tag.color;
  return TOPIC_COLORS[hashSlug(tag.slug) % TOPIC_COLORS.length];
}

/** Classe CSS du pastel d'un thème (voir _topics.scss). */
export function topicClass(tag: ArticleTag): string {
  return `topic--${topicColor(tag)}`;
}

/** Empreinte FNV-1a du slug, brassée (mélange final de MurmurHash3) pour répartir les bits. */
function hashSlug(slug: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < slug.length; i++) {
    hash ^= slug.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x85ebca6b);
  hash ^= hash >>> 13;
  hash = Math.imul(hash, 0xc2b2ae35);
  hash ^= hash >>> 16;
  return hash >>> 0;
}
