import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageBand } from '../../shared/components/page-band/page-band';
import { ArticleListItem } from '../articles/components/article-list-item/article-list-item';
import { ArticleService } from '../articles/data/article.service';
import { HomeCard } from './home-card.model';

/** Nombre d'articles récents affichés sur l'accueil. */
const LATEST_COUNT = 3;

/** Page d'accueil : accroche, accès aux rubriques, derniers articles. */
@Component({
  selector: 'app-home',
  imports: [RouterLink, PageBand, ArticleListItem],
  templateUrl: './home.html',
  styleUrl: './home.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  protected readonly latest = inject(ArticleService).latest(LATEST_COUNT);

  protected readonly cards: readonly HomeCard[] = [
    {
      title: 'About me',
      text: 'A full-stack developer with a background in bioinformatics, and why AI and personality types caught my attention.',
      path: '/about',
    },
    {
      title: "How it's made",
      text: 'I act as editor-in-chief. Claude writes the first draft, ChatGPT reviews it, and I decide what gets published.',
      path: '/how-its-made',
    },
    {
      title: 'Behind the types',
      text: "From Carl Jung's psychological types to what researchers say about personality typology today.",
      path: '/behind-the-types',
    },
  ];
}
