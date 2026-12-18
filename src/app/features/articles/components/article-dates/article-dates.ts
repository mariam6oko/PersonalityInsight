import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Écart au-delà duquel une modification est signalée (« Updated ») : 1 heure. */
const UPDATE_THRESHOLD_MS = 60 * 60 * 1000;

/**
 * Dates d'un article : publication et, si l'article a été modifié ensuite, dernière mise à jour.
 * Heures affichées en UTC : le HTML prérendu et l'affichage dans le navigateur restent identiques.
 */
@Component({
  selector: 'app-article-dates',
  imports: [DatePipe],
  templateUrl: './article-dates.html',
  styleUrl: './article-dates.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArticleDates {
  /** Dates ISO 8601. */
  readonly publishedAt = input.required<string>();
  readonly updatedAt = input.required<string>();
  readonly readingMinutes = input<number | null>(null);
  /** Affiche l'heure en plus du jour (page article). */
  readonly withTime = input(false);

  protected readonly format = computed(() =>
    this.withTime() ? "d MMMM y 'at' HH:mm 'UTC'" : 'd MMMM y',
  );

  protected readonly wasUpdated = computed(
    () => Date.parse(this.updatedAt()) - Date.parse(this.publishedAt()) > UPDATE_THRESHOLD_MS,
  );
}
