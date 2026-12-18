import { ChangeDetectionStrategy, Component, RESPONSE_INIT, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageBand } from '../../shared/components/page-band/page-band';

/**
 * Page 404. Au rendu serveur, fixe aussi le statut HTTP 404 : utile quand elle remplace
 * une page dont l'adresse existe mais pas le contenu (ex. /articles/slug-inconnu).
 */
@Component({
  selector: 'app-not-found',
  imports: [PageBand, RouterLink],
  template: `
    <app-page-band>
      <h1>Page not found</h1>
      <p class="lead">This page doesn't exist, or it has moved.</p>
    </app-page-band>
    <section class="page prose">
      <p><a routerLink="/">Back to the home page</a></p>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFound {
  constructor() {
    const response = inject(RESPONSE_INIT, { optional: true });
    if (response) response.status = 404;
  }
}
