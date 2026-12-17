import { RenderMode, ServerRoute } from '@angular/ssr';

/** Mode de rendu côté serveur : toutes les pages connues sont prérendues au build. */
export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'articles', renderMode: RenderMode.Prerender },
  { path: 'about', renderMode: RenderMode.Prerender },
  { path: 'how-its-made', renderMode: RenderMode.Prerender },
  { path: 'behind-the-types', renderMode: RenderMode.Prerender },
  { path: 'sources', renderMode: RenderMode.Prerender },
  // Adresse inconnue : rendue à la demande, avec un vrai statut 404
  { path: '**', renderMode: RenderMode.Server, status: 404 },
];
