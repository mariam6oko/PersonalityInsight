import { inject } from '@angular/core';
import { PrerenderFallback, RenderMode, ServerRoute } from '@angular/ssr';
import { ArticleService } from './features/articles/data/article.service';

/**
 * Mode de rendu côté serveur : toutes les pages connues sont prérendues au build, y compris
 * chaque article et chaque page de la liste. Une adresse inconnue est rendue à la demande
 * et reçoit un vrai statut 404 (voir NotFound).
 */
export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'articles', renderMode: RenderMode.Prerender },
  {
    path: 'articles/page/:page',
    renderMode: RenderMode.Prerender,
    fallback: PrerenderFallback.Server,
    async getPrerenderParams() {
      const pages = inject(ArticleService).pageCount();
      return Array.from({ length: pages - 1 }, (_, i) => ({ page: String(i + 2) }));
    },
  },
  {
    path: 'articles/:slug',
    renderMode: RenderMode.Prerender,
    fallback: PrerenderFallback.Server,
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
  // Adresse inconnue : rendue à la demande, avec un vrai statut 404
  { path: '**', renderMode: RenderMode.Server, status: 404 },
];
