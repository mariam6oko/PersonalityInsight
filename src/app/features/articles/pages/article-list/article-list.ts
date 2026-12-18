import { Location } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageBand } from '../../../../shared/components/page-band/page-band';
import {
  EMPTY_FILTER,
  filterArticles,
  filterFromParams,
  filterToQueryString,
  isFilterActive,
  topicNames,
} from '../../article-filter';
import { ArticleFilter, ArticleListPage } from '../../article.model';
import { ArticleFilters } from '../../components/article-filters/article-filters';
import { ArticleListItem } from '../../components/article-list-item/article-list-item';
import { ArticlePagination } from '../../components/article-pagination/article-pagination';
import { ArticleService } from '../../data/article.service';

/**
 * Liste des articles publiés, du plus récent au plus ancien, paginée.
 * La page demandée est fournie par articleListResolver (clé `listPage` de la route).
 * Le filtre (critère titre ou thème + valeur saisie) cherche dans tous les articles et est gardé
 * dans l'adresse (?by=topic&q=…), sans navigation : pas de rechargement ni de perte du focus
 * pendant la frappe.
 */
@Component({
  selector: 'app-article-list',
  imports: [RouterLink, PageBand, ArticleFilters, ArticleListItem, ArticlePagination],
  templateUrl: './article-list.html',
  styleUrl: './article-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArticleList {
  private readonly articles = inject(ArticleService).all();
  private readonly location = inject(Location);

  readonly listPage = input.required<ArticleListPage>();

  protected readonly filter = signal<ArticleFilter>(EMPTY_FILTER);
  protected readonly hasArticles = this.articles.length > 0;
  protected readonly isFirstPage = computed(() => this.listPage().page === 1);
  protected readonly filtering = computed(() => isFilterActive(this.filter()));
  protected readonly results = computed(() => filterArticles(this.articles, this.filter()));
  protected readonly topicNames = topicNames(this.articles);
  protected readonly resultLabel = computed(() => {
    const count = this.results().length;
    return count === 1 ? '1 article found' : `${count} articles found`;
  });

  constructor() {
    // Filtres de l'adresse appliqués après le premier rendu : la page prérendue (sans filtre)
    // et la page hydratée restent identiques, puis la liste se met à jour.
    afterNextRender(() => {
      const query = this.location.path().split('?')[1] ?? '';
      this.filter.set(filterFromParams(new URLSearchParams(query)));
    });
  }

  protected update(filter: ArticleFilter): void {
    this.filter.set(filter);
    const path = this.location.path().split('?')[0];
    this.location.replaceState(path, filterToQueryString(filter).slice(1));
  }
}
