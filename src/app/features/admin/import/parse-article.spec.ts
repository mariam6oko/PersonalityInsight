import { ImportedDocument } from '../admin.model';
import { parseArticle, parseTopics, shortenDescription } from './parse-article';

function doc(markdown: string, extra: Partial<ImportedDocument> = {}): ImportedDocument {
  return { markdown, title: null, subtitle: null, images: [], notes: [], ...extra };
}

const SUMMARY =
  'A plan that changes every week feels like chaos to some people and like progress to others. Types explain why.';

describe('parseArticle', () => {
  it('should read the title, the subtitle and the tags written by the writing skill', () => {
    const draft = parseArticle(
      doc(
        [
          '# Why your manager keeps changing the plan',
          '',
          `**Subtitle:** ${SUMMARY}`,
          '',
          '## Key takeaways',
          '',
          '- One',
          '',
          'Tags: MBTI, Personality, Work, Decisions, Psychology',
        ].join('\n'),
      ),
    );

    expect(draft.title).toBe('Why your manager keeps changing the plan');
    expect(draft.description).toBe(SUMMARY);
    expect(draft.topics).toEqual(['Work', 'Decisions']);
    expect(draft.slug).toBe('why-your-manager-keeps-changing-the-plan');
    expect(draft.bodyMd).toBe('## Key takeaways\n\n- One\n');
  });

  it('should prefer the Word title and subtitle styles', () => {
    const draft = parseArticle(
      doc(`${SUMMARY}\n\n## First section\n\nText.`, { title: 'Doc title', subtitle: SUMMARY }),
    );

    expect(draft.title).toBe('Doc title');
    expect(draft.description).toBe(SUMMARY);
    expect(draft.bodyMd.startsWith('## First section')).toBe(true);
  });

  it('should use the first paragraph as summary when there is no subtitle', () => {
    const draft = parseArticle(doc(`# Title\n\n${SUMMARY}\n\n## Section`));

    expect(draft.description).toBe(SUMMARY);
  });

  it('should take the first image as cover and remove it from the text', () => {
    const draft = parseArticle(
      doc('# Title\n\n![A notebook](draft-image:1)\n\nText.', {
        images: [{ id: '1', blob: new Blob(['x']), extension: 'png' }],
      }),
    );

    expect(draft.cover).toEqual({ kind: 'draft', imageId: '1', alt: 'A notebook' });
    expect(draft.bodyMd).not.toContain('draft-image:1');
  });

  it('should leave topics empty when the document has no usable tag', () => {
    const draft = parseArticle(doc('# Title\n\nText.\n\nTags: MBTI, Psychology'));

    expect(draft.topics).toEqual([]);
  });

  it('should drop work lines such as the visual suggestion', () => {
    const draft = parseArticle(doc('# Title\n\nText.\n\nVisual suggestion: a drawing of a plan'));

    expect(draft.bodyMd).not.toContain('Visual');
  });

  it('should warn when there is no title', () => {
    const draft = parseArticle(doc(''));

    expect(draft.notes).toContain('No title found: type one in.');
  });
});

describe('parseTopics', () => {
  it('should clean hashtags, duplicates and generic tags', () => {
    expect(parseTopics('#Work, work, #self improvement, Objective Personality; Family.')).toEqual([
      'Work',
      'Self improvement',
      'Family',
    ]);
  });
});

describe('shortenDescription', () => {
  it('should keep a short summary and cut a long one between words', () => {
    const long = 'word '.repeat(60);

    expect(shortenDescription(' A  short one ')).toBe('A short one');
    expect(shortenDescription(long).length).toBeLessThanOrEqual(160);
    expect(shortenDescription(long).endsWith('word…')).toBe(true);
  });
});
