import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Bandeau pastel sarcelle en tête de page, sur toute la largeur de l'écran.
 * Reçoit le titre, le chapeau et ce qui les accompagne par projection de contenu.
 */
@Component({
  selector: 'app-page-band',
  template: `<div class="band__inner" [class.band__inner--prose]="prose()"><ng-content /></div>`,
  styleUrl: './page-band.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'band' },
})
export class PageBand {
  /** Limite la largeur du texte à la colonne de lecture (68 caractères). */
  readonly prose = input(true);
}
