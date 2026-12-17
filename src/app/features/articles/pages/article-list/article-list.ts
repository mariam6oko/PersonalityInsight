import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Liste des articles. Provisoire : affiche un état vide jusqu'au branchement de Supabase (étape 3). */
@Component({
  selector: 'app-article-list',
  imports: [RouterLink],
  templateUrl: './article-list.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArticleList {}
