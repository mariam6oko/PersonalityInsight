import { Route, Routes } from '@angular/router';
import { pageMeta } from './core/seo/pages';

/** Titre et données SEO d'une page fixe, lus dans core/seo/pages.ts (source unique). */
function seo(path: string): Pick<Route, 'title' | 'data'> {
  const meta = pageMeta(path);
  return {
    ...(meta.title ? { title: meta.title } : {}),
    data: { description: meta.description, schemaType: meta.schemaType },
  };
}

/**
 * Routes du site, toutes en chargement différé. `title` et `data` alimentent les balises SEO
 * (voir core/seo/seo-title-strategy.ts).
 */
export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home').then((m) => m.Home),
    ...seo(''),
  },
  {
    // Liste paginée et pages article : titres et balises SEO fournis par des resolvers
    path: 'articles',
    loadChildren: () =>
      import('./features/articles/articles.routes').then((m) => m.ARTICLES_ROUTES),
  },
  {
    path: 'about',
    loadComponent: () => import('./features/about/about').then((m) => m.About),
    ...seo('about'),
  },
  {
    path: 'how-its-made',
    loadComponent: () => import('./features/how-its-made/how-its-made').then((m) => m.HowItsMade),
    ...seo('how-its-made'),
  },
  {
    path: 'behind-the-types',
    loadComponent: () =>
      import('./features/behind-the-types/behind-the-types').then((m) => m.BehindTheTypes),
    ...seo('behind-the-types'),
  },
  {
    path: 'sources',
    loadComponent: () => import('./features/sources/sources').then((m) => m.Sources),
    ...seo('sources'),
  },
  {
    path: '**',
    title: 'Page not found',
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
    data: { description: 'This page does not exist.', robots: 'noindex' },
  },
];
