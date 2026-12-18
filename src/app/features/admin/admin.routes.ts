import { Routes } from '@angular/router';
import { adminGuard } from './auth/admin.guard';

/** Espace admin (non indexé, rendu dans le navigateur uniquement). */
export const ADMIN_ROUTES: Routes = [
  {
    path: 'login',
    title: 'Sign in',
    loadComponent: () => import('./pages/admin-login/admin-login').then((m) => m.AdminLogin),
  },
  {
    path: '',
    title: 'Admin',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./pages/admin-dashboard/admin-dashboard').then((m) => m.AdminDashboard),
  },
  {
    path: 'review',
    title: 'Check and publish',
    canActivate: [adminGuard],
    loadComponent: () => import('./pages/admin-review/admin-review').then((m) => m.AdminReview),
  },
  {
    path: 'articles/:slug',
    title: 'Edit the article',
    canActivate: [adminGuard],
    loadComponent: () => import('./pages/admin-review/admin-review').then((m) => m.AdminReview),
  },
];
