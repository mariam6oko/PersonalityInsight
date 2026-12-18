import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ArticleTag } from '../../article.model';
import { topicClass } from '../../topic-color';

/** Thèmes d'un article, en étiquettes pastel (couleur de chaque thème : topic-color.ts). */
@Component({
  selector: 'app-topic-list',
  templateUrl: './topic-list.html',
  styleUrl: './topic-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TopicList {
  readonly tags = input.required<readonly ArticleTag[]>();

  protected readonly topics = computed(() =>
    this.tags().map((tag) => ({ ...tag, cssClass: topicClass(tag) })),
  );
}
