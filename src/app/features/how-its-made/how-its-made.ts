import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PageBand } from '../../shared/components/page-band/page-band';
import { SourceList } from '../../shared/components/source-list/source-list';
import { Source } from '../../shared/models/source.model';
import { EditorialStep } from './editorial-step.model';

/** Page « How it's made » : la démarche éditoriale et l'usage de l'IA. */
@Component({
  selector: 'app-how-its-made',
  imports: [PageBand, SourceList],
  templateUrl: './how-its-made.html',
  styleUrl: './how-its-made.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HowItsMade {
  protected readonly steps: readonly EditorialStep[] = [
    {
      who: 'Me — editor-in-chief',
      what: 'I choose the topic, explain the everyday problem and set the frame: the angle, the types involved, what the article must and must not say.',
    },
    {
      who: 'Claude — first draft',
      what: 'Claude turns my brief into a first draft, following a dedicated writing skill that encodes my structure and style.',
    },
    {
      who: 'ChatGPT — review',
      what: 'A second model reviews the draft with a proofreading skill: clarity, consistency, accuracy of the typology.',
    },
    {
      who: 'AI — illustrations',
      what: 'An illustration skill proposes visuals for the article.',
    },
    {
      who: 'Me — final edit',
      what: 'I decide what stays and what goes, rewrite where needed, approve the illustrations and publish. Nothing goes online without my review.',
    },
  ];

  protected readonly sources: readonly Source[] = [
    {
      title: 'AI adoption by UK journalists and their newsrooms',
      by: 'Reuters Institute for the Study of Journalism, University of Oxford (2025)',
      note: 'Survey of 1,004 UK journalists: 56% use AI at work at least once a week.',
      url: 'https://reutersinstitute.politics.ox.ac.uk/ai-adoption-uk-journalists-and-their-newsrooms-surveying-applications-approaches-and-attitudes',
    },
    {
      title: "Journalists may see AI as a threat to the industry, but they're using it anyway",
      by: 'Nieman Lab, Harvard (2025)',
      url: 'https://www.niemanlab.org/2025/12/journalists-may-see-ai-as-a-threat-to-the-industry-but-theyre-using-it-anyway/',
    },
    {
      title:
        '"Not a replacement of journalists in any way": AP clarifies standards around generative AI',
      by: 'Nieman Lab, Harvard (2023)',
      note: 'The Associated Press treats AI output as unvetted source material that needs human checking.',
      url: 'https://www.niemanlab.org/2023/08/not-a-replacement-of-journalists-in-any-way-ap-clarifies-standards-around-generative-ai/',
    },
  ];
}
