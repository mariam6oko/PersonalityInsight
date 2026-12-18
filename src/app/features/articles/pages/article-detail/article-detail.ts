import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Article } from '../../article.model';
import { PageBand } from '../../../../shared/components/page-band/page-band';
import { ArticleDates } from '../../components/article-dates/article-dates';
import { TopicList } from '../../components/topic-list/topic-list';

/**
 * Page d'un article. L'article est fourni par articleResolver (clé `article` de la route) ;
 * son corps a été converti en HTML au build et passe par l'assainisseur d'Angular.
 */
@Component({
  selector: 'app-article-detail',
  imports: [NgOptimizedImage, RouterLink, PageBand, ArticleDates, TopicList],
  templateUrl: './article-detail.html',
  styleUrl: './article-detail.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArticleDetail {
  readonly article = input.required<Article>();
}
