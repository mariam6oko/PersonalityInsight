import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Page 404. */
@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <section class="page prose">
      <h1>Page not found</h1>
      <p class="lead">This page doesn't exist, or it has moved.</p>
      <p><a routerLink="/">Back to the home page</a></p>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFound {}
