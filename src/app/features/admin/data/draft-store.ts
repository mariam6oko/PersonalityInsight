import { Injectable, signal } from '@angular/core';
import { ArticleDraft } from '../admin.model';

/** Brouillon en cours, transmis du tableau de bord (import) à la page d'aperçu. */
@Injectable({ providedIn: 'root' })
export class DraftStore {
  readonly draft = signal<ArticleDraft | null>(null);
}
