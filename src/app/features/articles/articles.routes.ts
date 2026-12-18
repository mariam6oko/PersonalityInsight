import { Routes } from '@angular/router';
import { pageMeta } from '../../core/seo/pages';
import {
  articleListResolver,
  articleListSeoResolver,
  articleListTitleResolver,
  articleResolver,
  articleSeoResolver,
  articleTitleResolver,
} from './articles.resolvers';

const listMeta = pageMeta('articles');

/** Routes de la rubrique Articles (chargées à la demande depuis app.routes.ts). */
export const ARTICLES_ROUTES: Routes = [
  {
    path: '',
    title: articleListTitleResolver,
    loadComponent: () => import('./pages/article-list/article-list').then((m) => m.ArticleList),
    data: { description: listMeta.description, schemaType: listMeta.schemaType },
    resolve: { listPage: articleListResolver, seo: articleListSeoResolver },
  },
  {
    path: 'page/:page',
    title: articleListTitleResolver,
    loadComponent: () => import('./pages/article-list/article-list').then((m) => m.ArticleList),
    data: { description: listMeta.description, schemaType: listMeta.schemaType },
    resolve: { listPage: articleListResolver, seo: articleListSeoResolver },
  },
  {
    path: ':slug',
    title: articleTitleResolver,
    loadComponent: () =>
      import('./pages/article-detail/article-detail').then((m) => m.ArticleDetail),
    resolve: { article: articleResolver, seo: articleSeoResolver },
  },
];
