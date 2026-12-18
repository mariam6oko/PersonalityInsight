import { InjectionToken } from '@angular/core';
import { ArticleLoader, ArticleSummary } from '../article.model';
import { ARTICLE_LOADERS, ARTICLE_SUMMARIES } from './generated/article-index';

/** Articles disponibles : résumés (déjà triés, du plus récent au plus ancien) et corps à la demande. */
export interface ArticleData {
  readonly summaries: readonly ArticleSummary[];
  readonly loaders: Readonly<Record<string, ArticleLoader>>;
}

/**
 * Source des articles. Par défaut, les fichiers figés au build (data/generated/) ;
 * remplacée dans les tests unitaires par des données maîtrisées.
 */
export const ARTICLE_DATA = new InjectionToken<ArticleData>('ARTICLE_DATA', {
  providedIn: 'root',
  factory: () => ({ summaries: ARTICLE_SUMMARIES, loaders: ARTICLE_LOADERS }),
});
