import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PageBand } from '../../shared/components/page-band/page-band';
import { RouterLink } from '@angular/router';

/** Page « About me » : présentation de l'autrice. */
@Component({
  selector: 'app-about',
  imports: [PageBand, RouterLink],
  templateUrl: './about.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class About {}
