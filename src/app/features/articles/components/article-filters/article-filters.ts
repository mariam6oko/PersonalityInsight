import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { ArticleFilter, ArticleFilterField } from '../../article.model';

/**
 * Filtre de la liste : une liste déroulante pour le critère (titre ou thème) et une zone de
 * saisie pour la valeur. En mode thème, les noms de thèmes existants sont proposés.
 * Composant de présentation : il affiche l'état reçu et signale chaque changement.
 */
@Component({
  selector: 'app-article-filters',
  templateUrl: './article-filters.html',
  styleUrl: './article-filters.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArticleFilters {
  readonly filter = input.required<ArticleFilter>();
  /** Noms des thèmes existants, proposés pendant la saisie en mode thème. */
  readonly topicNames = input<readonly string[]>([]);

  readonly filterChange = output<ArticleFilter>();

  protected readonly placeholder = computed(() =>
    this.filter().field === 'topic' ? 'e.g. Work' : 'e.g. manager',
  );
  protected readonly suggestions = computed(() =>
    this.filter().field === 'topic' ? 'article-topic-names' : null,
  );
  protected readonly active = computed(() => this.filter().value.trim() !== '');

  protected setField(field: string): void {
    const chosen: ArticleFilterField = field === 'topic' ? 'topic' : 'title';
    this.filterChange.emit({ ...this.filter(), field: chosen });
  }

  protected setValue(value: string): void {
    this.filterChange.emit({ ...this.filter(), value });
  }

  protected clear(): void {
    this.filterChange.emit({ ...this.filter(), value: '' });
  }
}
