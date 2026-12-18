import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';
import { PageSeo } from '../../core/seo/page-seo.model';
import { absoluteUrl, canonicalUrl } from '../../core/seo/seo-title-strategy';
import { SITE_NAME, SITE_URL } from '../../core/seo/site.config';
import { Article, ArticleListPage } from './article.model';
import { ArticleService } from './data/article.service';

/**
 * Affiche la page 404 en gardant dans la barre d'adresse l'adresse demandée (`browserUrl`).
 * Le Router est passé en paramètre : inject() n'est plus permis après un `await`.
 */
function notFound(router: Router, requestedUrl: string): RedirectCommand {
  return new RedirectCommand(router.parseUrl('/page-not-found'), { browserUrl: requestedUrl });
}

// ---------------------------------------------------------------------------
// Page article : /articles/:slug
// ---------------------------------------------------------------------------

export const articleResolver: ResolveFn<Article> = async (route, state) => {
  const router = inject(Router);
  const article = await inject(ArticleService).bySlug(route.paramMap.get('slug') ?? '');
  return article ?? notFound(router, state.url);
};

export const articleTitleResolver: ResolveFn<string> = async (route) =>
  (await inject(ArticleService).bySlug(route.paramMap.get('slug') ?? ''))?.title ?? '';

export const articleSeoResolver: ResolveFn<PageSeo> = async (route) => {
  const article = await inject(ArticleService).bySlug(route.paramMap.get('slug') ?? '');
  return article ? articleSeo(article) : {};
};

/** Balises SEO d'un article : Open Graph « article » et JSON-LD BlogPosting. */
export function articleSeo(article: Article): PageSeo {
  const image = article.cover?.shareSrc || undefined;
  return {
    description: article.description,
    schemaType: 'BlogPosting',
    ogType: 'article',
    image,
    imageAlt: article.cover?.alt || undefined,
    publishedTime: article.publishedAt,
    modifiedTime: article.updatedAt,
    structuredData: {
      headline: article.title,
      datePublished: article.publishedAt,
      dateModified: article.updatedAt,
      mainEntityOfPage: canonicalUrl(`/articles/${article.slug}`),
      ...(image ? { image: absoluteUrl(image) } : {}),
      ...(article.tags.length ? { keywords: article.tags.map((tag) => tag.name).join(', ') } : {}),
      // TODO : remplacer par la rédactrice en chef (Person) quand son nom public est choisi.
      author: { '@type': 'Organization', name: SITE_NAME, url: `${SITE_URL}/` },
    },
  };
}

// ---------------------------------------------------------------------------
// Liste : /articles (page 1) et /articles/page/:page (pages suivantes)
// ---------------------------------------------------------------------------

/** Numéro de page lu dans l'adresse ; absent = page 1. Null si le paramètre est invalide. */
function pageNumber(raw: string | null): number | null {
  if (raw === null) return 1;
  return /^[1-9]\d*$/.test(raw) ? Number(raw) : null;
}

export const articleListResolver: ResolveFn<ArticleListPage> = (route, state) => {
  const router = inject(Router);
  const raw = route.paramMap.get('page');
  const number = pageNumber(raw);
  // /articles/page/1 est un doublon de /articles : redirection vers l'adresse unique.
  if (raw === '1') return new RedirectCommand(router.parseUrl('/articles'));
  const page = number === null ? null : inject(ArticleService).page(number);
  return page ?? notFound(router, state.url);
};

export const articleListTitleResolver: ResolveFn<string> = (route) => {
  const number = pageNumber(route.paramMap.get('page')) ?? 1;
  return number > 1 ? `Articles, page ${number}` : 'Articles';
};

export const articleListSeoResolver: ResolveFn<PageSeo> = (route) => {
  const number = pageNumber(route.paramMap.get('page')) ?? 1;
  if (number === 1) return {};
  const total = inject(ArticleService).pageCount();
  return {
    description: `Page ${number} of ${total} of the Personality Lens articles: everyday problems at work, at home and between friends, explained through MBTI and Objective Personality.`,
  };
};
