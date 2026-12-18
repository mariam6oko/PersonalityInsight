import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArticleSummary } from '../../article.model';
import { topicClass } from '../../topic-color';
import { ArticleDates } from '../article-dates/article-dates';
import { TopicList } from '../topic-list/topic-list';

/**
 * Un article dans une liste : titre cliquable, chapeau, dates, temps de lecture et thèmes.
 * Le liseré à gauche prend le pastel du thème principal (le premier).
 */
@Component({
  selector: 'app-article-list-item',
  imports: [RouterLink, ArticleDates, TopicList],
  templateUrl: './article-list-item.html',
  styleUrl: './article-list-item.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArticleListItem {
  readonly article = input.required<ArticleSummary>();
  /** Niveau de l'intitulé, selon la page qui affiche la liste. */
  readonly headingLevel = input<2 | 3>(2);

  protected readonly link = computed(() => `/articles/${this.article().slug}`);
  protected readonly mainTopicClass = computed(() => {
    const [main] = this.article().tags;
    return main ? `item--topic ${topicClass(main)}` : '';
  });
}
