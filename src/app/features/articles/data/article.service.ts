import { Injectable, inject } from '@angular/core';
import { Article, ArticleListPage, ArticleSummary } from '../article.model';
import { ARTICLE_DATA } from './article-data';

/** Nombre d'articles par page de la liste. */
export const ARTICLES_PER_PAGE = 10;

/**
 * Accès aux articles publiés. Les données ont été figées au build : aucune requête vers
 * Supabase pendant la visite, seul le corps de l'article est chargé à la demande.
 */
@Injectable({ providedIn: 'root' })
export class ArticleService {
  private readonly data = inject(ARTICLE_DATA);
  private readonly cache = new Map<string, Promise<Article | null>>();

  /** Tous les articles publiés, du plus récent au plus ancien. */
  all(): readonly ArticleSummary[] {
    return this.data.summaries;
  }

  /** Les `count` articles les plus récents. */
  latest(count: number): readonly ArticleSummary[] {
    return this.data.summaries.slice(0, count);
  }

  /** Nombre de pages de la liste (au moins 1, même sans article). */
  pageCount(): number {
    return Math.max(1, Math.ceil(this.data.summaries.length / ARTICLES_PER_PAGE));
  }

  /** Une page de la liste (numérotée à partir de 1), ou null si elle n'existe pas. */
  page(page: number): ArticleListPage | null {
    const total = this.pageCount();
    if (!Number.isInteger(page) || page < 1 || page > total) return null;
    const start = (page - 1) * ARTICLES_PER_PAGE;
    return {
      page,
      totalPages: total,
      articles: this.data.summaries.slice(start, start + ARTICLES_PER_PAGE),
    };
  }

  /** Article complet, ou null si le slug est inconnu. Chargé une seule fois. */
  bySlug(slug: string): Promise<Article | null> {
    let article = this.cache.get(slug);
    if (!article) {
      const loader = Object.hasOwn(this.data.loaders, slug) ? this.data.loaders[slug] : undefined;
      article = loader ? loader().then((module) => module.ARTICLE) : Promise.resolve(null);
      this.cache.set(slug, article);
    }
    return article;
  }
}
