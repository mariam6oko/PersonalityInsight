import { inject } from '@angular/core';
import { PrerenderFallback, RenderMode, ServerRoute } from '@angular/ssr';
import { ArticleService } from './features/articles/data/article.service';

/**
 * Site statique (`outputMode: 'static'`, hébergé sur Vercel) : toutes les pages publiques sont
 * prérendues au build, y compris chaque article et chaque page de la liste. L'admin est rendu
 * dans le navigateur (index.csr.html). Une adresse inconnue reçoit 404.html avec un vrai statut
 * 404 (copie de la page /404, voir scripts/build/finalize-static.mjs).
 */
export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'articles', renderMode: RenderMode.Prerender },
  {
    path: 'articles/page/:page',
    renderMode: RenderMode.Prerender,
    fallback: PrerenderFallback.None,
    async getPrerenderParams() {
      const pages = inject(ArticleService).pageCount();
      return Array.from({ length: pages - 1 }, (_, i) => ({ page: String(i + 2) }));
    },
  },
  {
    path: 'articles/:slug',
    renderMode: RenderMode.Prerender,
    fallback: PrerenderFallback.None,
    async getPrerenderParams() {
      return inject(ArticleService)
        .all()
        .map((article) => ({ slug: article.slug }));
    },
  },
  { path: 'about', renderMode: RenderMode.Prerender },
  { path: 'how-its-made', renderMode: RenderMode.Prerender },
  { path: 'behind-the-types', renderMode: RenderMode.Prerender },
  { path: 'sources', renderMode: RenderMode.Prerender },
  { path: '404', renderMode: RenderMode.Prerender },
  { path: 'admin/**', renderMode: RenderMode.Client },
  { path: 'admin', renderMode: RenderMode.Client },
  // Adresse inconnue : 404.html côté Vercel ; dans le navigateur, la route « ** » affiche NotFound
  { path: '**', renderMode: RenderMode.Client },
];
