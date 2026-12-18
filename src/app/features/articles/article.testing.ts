// Données d'articles pour les tests unitaires (indépendantes des fichiers générés au build).
import { Article, ArticleSummary } from './article.model';
import { ArticleData } from './data/article-data';

export function makeArticle(overrides: Partial<Article> = {}): Article {
  return {
    slug: 'first-article',
    title: 'First article',
    description: 'What the first article is about.',
    publishedAt: '2026-12-10T09:30:00.000Z',
    updatedAt: '2026-12-10T09:30:00.000Z',
    readingMinutes: 4,
    tags: [{ slug: 'work', name: 'Work' }],
    cover: null,
    bodyHtml: '<h2>Why?</h2><p>Because.</p>',
    ...overrides,
  };
}

/** Source d'articles en mémoire, au format du token ARTICLE_DATA. */
export function makeArticleData(articles: readonly Article[]): ArticleData {
  return {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    summaries: articles.map(({ bodyHtml, ...summary }): ArticleSummary => summary),
    loaders: Object.fromEntries(
      articles.map((article) => [article.slug, () => Promise.resolve({ ARTICLE: article })]),
    ),
  };
}

/** `count` articles, du plus récent au plus ancien (article-1 est le plus récent). */
export function makeArticles(count: number): Article[] {
  return Array.from({ length: count }, (_, i) =>
    makeArticle({
      slug: `article-${i + 1}`,
      title: `Article ${i + 1}`,
      publishedAt: new Date(Date.UTC(2026, 11, 30 - i)).toISOString(),
      updatedAt: new Date(Date.UTC(2026, 11, 30 - i)).toISOString(),
    }),
  );
}
