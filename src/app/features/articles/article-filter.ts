import { ArticleFilter, ArticleFilterField, ArticleSummary } from './article.model';

/** Filtre vide : critère « Title », rien de saisi. */
export const EMPTY_FILTER: ArticleFilter = { field: 'title', value: '' };

/** Texte comparable : minuscules, sans accents, espaces réduits (« Café  » → « cafe »). */
export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/** Vrai si une valeur est saisie. */
export function isFilterActive(filter: ArticleFilter): boolean {
  return normalizeText(filter.value) !== '';
}

/**
 * Articles qui correspondent au filtre, dans l'ordre reçu (du plus récent au plus ancien).
 * - « Title » : chaque mot saisi doit figurer dans le titre.
 * - « Topic » : le texte saisi doit figurer dans le nom d'au moins un thème de l'article.
 * Majuscules et accents sont ignorés.
 */
export function filterArticles(
  articles: readonly ArticleSummary[],
  filter: ArticleFilter,
): readonly ArticleSummary[] {
  const value = normalizeText(filter.value);
  if (!value) return articles;

  if (filter.field === 'topic') {
    return articles.filter((article) =>
      article.tags.some((tag) => normalizeText(tag.name).includes(value)),
    );
  }
  const words = value.split(' ');
  return articles.filter((article) => {
    const title = normalizeText(article.title);
    return words.every((word) => title.includes(word));
  });
}

/** Noms des thèmes présents dans les articles, sans doublon, par ordre alphabétique. */
export function topicNames(articles: readonly ArticleSummary[]): readonly string[] {
  const names = new Set(articles.flatMap((article) => article.tags.map((tag) => tag.name)));
  return [...names].sort((a, b) => a.localeCompare(b));
}

/** Filtre lu dans l'adresse : ?by=topic&q=work (by absent ou inconnu = titre). */
export function filterFromParams(params: URLSearchParams): ArticleFilter {
  const field: ArticleFilterField = params.get('by') === 'topic' ? 'topic' : 'title';
  return { field, value: params.get('q') ?? '' };
}

/** Partie « ?… » de l'adresse pour un filtre ; vide si rien n'est saisi. */
export function filterToQueryString(filter: ArticleFilter): string {
  const value = filter.value.trim();
  if (!value) return '';
  const params = new URLSearchParams();
  if (filter.field === 'topic') params.set('by', 'topic');
  params.set('q', value);
  return `?${params.toString()}`;
}
