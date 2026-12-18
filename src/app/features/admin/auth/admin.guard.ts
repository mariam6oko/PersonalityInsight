import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AdminAuth } from './admin-auth';

/** Accès aux pages admin : sinon, page de connexion. Confort d'interface (la base protège). */
export const adminGuard: CanActivateFn = async () => {
  const auth = inject(AdminAuth);
  const router = inject(Router);
  try {
    await auth.init();
  } catch {
    return router.parseUrl('/admin/login');
  }
  return auth.isAdmin() ? true : router.parseUrl('/admin/login');
};
