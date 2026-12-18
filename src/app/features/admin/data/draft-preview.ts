import { wrapKeyTakeaways } from '../../../shared/markdown/key-takeaways';
import { ArticleDraft } from '../admin.model';
import { replaceDraftImages } from './draft-markdown';

/**
 * HTML du corps d'un brouillon, rendu comme sur le site : un « # » devient un intertitre de
 * niveau 2 (un seul h1 par page), la section « Key takeaways » est encadrée.
 * Images : celles du brouillon via leur adresse locale (blob:), celles du bucket via Supabase.
 */
export async function renderDraftBody(
  draft: ArticleDraft,
  imageUrl: (id: string) => string | null,
  illustrationsUrl: string,
): Promise<string> {
  const { Marked } = await import('marked');
  const marked = new Marked({
    gfm: true,
    renderer: {
      heading({ tokens, depth }) {
        const level = Math.max(2, depth);
        return `<h${level}>${this.parser.parseInline(tokens)}</h${level}>\n`;
      },
    },
    walkTokens(token) {
      // Chemin relatif du bucket (2026/slug/1.png) → adresse publique Supabase
      if (token.type === 'image' && !/^[a-z][a-z0-9+.-]*:|^\//i.test(token.href)) {
        token.href = illustrationsUrl + token.href;
      }
    },
  });
  const markdown = replaceDraftImages(draft.bodyMd, imageUrl);
  return wrapKeyTakeaways(await marked.parse(markdown));
}
