import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PageBand } from '../../shared/components/page-band/page-band';
import { RouterLink } from '@angular/router';
import { SourceList } from '../../shared/components/source-list/source-list';
import { Source } from '../../shared/models/source.model';

/** Page « Sources » : références utilisées pour écrire les articles. */
@Component({
  selector: 'app-sources',
  imports: [PageBand, RouterLink, SourceList],
  templateUrl: './sources.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Sources {
  protected readonly objectivePersonality: readonly Source[] = [
    {
      title: 'Objective Personality — official website',
      by: 'Dave & Shan',
      note: 'The model used in most articles: courses, type library and explanations.',
      url: 'https://www.objectivepersonality.com/',
    },
    {
      title: 'Objective Personality — YouTube channel',
      by: 'Dave & Shan',
      note: 'Hundreds of videos explaining the model and typing public figures.',
      url: 'https://www.youtube.com/user/DaveSuperPowers',
    },
  ];

  protected readonly jung: readonly Source[] = [
    {
      title: 'Psychological Types (Collected Works of C. G. Jung, Volume 6)',
      by: 'Carl Gustav Jung — Princeton University Press (German original, 1921)',
      note: 'The origin of the functions and attitudes used by MBTI and Objective Personality.',
      url: 'https://press.princeton.edu/books/paperback/9780691018133/collected-works-of-cg-jung-volume-6',
    },
    {
      title: 'Psychological Types',
      by: 'Wikipedia',
      note: 'A short overview of the book and its reception.',
      url: 'https://en.wikipedia.org/wiki/Psychological_Types',
    },
  ];
}
