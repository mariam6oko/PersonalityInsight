import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Source } from '../../models/source.model';

/** Liste de références externes (composant de présentation pur). */
@Component({
  selector: 'app-source-list',
  templateUrl: './source-list.html',
  styleUrl: './source-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SourceList {
  readonly sources = input.required<readonly Source[]>();
}
