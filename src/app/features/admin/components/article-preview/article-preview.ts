import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { PageBand } from '../../../../shared/components/page-band/page-band';
import { ArticleTag } from '../../../articles/article.model';
import { ArticleDates } from '../../../articles/components/article-dates/article-dates';
import { TopicList } from '../../../articles/components/topic-list/topic-list';
import { slugify } from '../../import/slugify';

/**
 * Aperçu d'un article tel qu'il apparaîtra sur le site : mêmes composants (bandeau, dates,
 * thèmes) et mêmes styles de corps que la page article publique.
 */
@Component({
  selector: 'app-article-preview',
  imports: [PageBand, ArticleDates, TopicList],
  templateUrl: './article-preview.html',
  styleUrl: './article-preview.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArticlePreview {
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  readonly topics = input.required<readonly string[]>();
  readonly bodyHtml = input.required<string>();
  readonly coverUrl = input<string | null>(null);
  readonly coverAlt = input('');
  /** Date ISO affichée comme date de publication (maintenant pour un nouvel article). */
  readonly publishedAt = input.required<string>();

  protected readonly tags = computed<readonly ArticleTag[]>(() =>
    this.topics().map((name) => ({ slug: slugify(name), name })),
  );
}
