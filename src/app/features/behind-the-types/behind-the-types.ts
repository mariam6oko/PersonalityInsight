import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PageBand } from '../../shared/components/page-band/page-band';
import { SourceList } from '../../shared/components/source-list/source-list';
import { Source } from '../../shared/models/source.model';

/** Page « Behind the types » : Jung, le MBTI, OPS et l'état de la recherche sur la typologie. */
@Component({
  selector: 'app-behind-the-types',
  imports: [PageBand, SourceList],
  templateUrl: './behind-the-types.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BehindTheTypes {
  protected readonly sources: readonly Source[] = [
    {
      title: 'Psychological Types (Collected Works of C. G. Jung, Volume 6)',
      by: 'Carl Gustav Jung — Princeton University Press (German original, 1921)',
      note: 'The book where Jung introduces the two attitudes and the four functions.',
      url: 'https://press.princeton.edu/books/paperback/9780691018133/collected-works-of-cg-jung-volume-6',
    },
    {
      title:
        'Reinterpreting the Myers-Briggs Type Indicator from the perspective of the five-factor model of personality',
      by: 'Robert R. McCrae & Paul T. Costa Jr. — Journal of Personality, 1989',
      note: 'Finds no evidence of distinct types, but links the four MBTI scales to four of the Big Five traits.',
      url: 'https://pubmed.ncbi.nlm.nih.gov/2709300/',
    },
    {
      title:
        'Evaluating the validity of Myers-Briggs Type Indicator theory: a teaching tool and window into intuitive psychology',
      by: 'Randy Stein & Alexander B. Swan — Social and Personality Psychology Compass, 2019',
      note: 'Assesses the "true type" theory behind the MBTI against the criteria of a scientific theory.',
      url: 'https://doi.org/10.1111/spc3.12434',
    },
    {
      title: 'MBTI validity and reliability',
      by: 'The Myers & Briggs Foundation',
      note: "The publisher's side of the debate, with its own reliability figures.",
      url: 'https://www.myersbriggs.org/research-and-library/validity-reliability/',
    },
  ];
}
