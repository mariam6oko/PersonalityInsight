import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Adresse d'une page de la liste : /articles pour la première, /articles/page/N ensuite. */
export function articleListPath(page: number): string {
  return page <= 1 ? '/articles' : `/articles/page/${page}`;
}

/** Navigation entre les pages de la liste : articles plus récents / plus anciens. */
@Component({
  selector: 'app-article-pagination',
  imports: [RouterLink],
  templateUrl: './article-pagination.html',
  styleUrl: './article-pagination.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArticlePagination {
  readonly page = input.required<number>();
  readonly totalPages = input.required<number>();

  protected readonly newer = computed(() =>
    this.page() > 1 ? articleListPath(this.page() - 1) : null,
  );
  protected readonly older = computed(() =>
    this.page() < this.totalPages() ? articleListPath(this.page() + 1) : null,
  );
}
