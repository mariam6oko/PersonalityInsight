import { SAMPLE_ARTICLE, sampleDocx } from '../../../../../e2e/support/sample-docx';
import { importDocx } from './docx-import';
import { parseArticle } from './parse-article';

describe('importDocx + parseArticle', () => {
  async function importSample() {
    const bytes = await sampleDocx();
    // Le Blob de jsdom ne donne pas ses octets à mammoth : on fournit directement le buffer.
    const file = { arrayBuffer: () => Promise.resolve(bytes.buffer) } as unknown as Blob;
    return parseArticle(await importDocx(file));
  }

  it('should take the title and summary from the Word styles', async () => {
    const draft = await importSample();

    expect(draft.title).toBe(SAMPLE_ARTICLE.title);
    expect(draft.description).toBe(SAMPLE_ARTICLE.subtitle);
    expect(draft.slug).toBe('why-your-sister-always-plans-the-holidays');
  });

  it('should keep headings, lists and bold text, and drop the tags line', async () => {
    const draft = await importSample();

    expect(draft.bodyMd).toContain('## Key takeaways');
    expect(draft.bodyMd).toContain('- Planning is a way to feel safe.');
    expect(draft.bodyMd).toContain('**settled**');
    expect(draft.bodyMd).not.toContain('Tags:');
  });

  it('should keep the site topics from the tags and the image as cover', async () => {
    const draft = await importSample();

    expect(draft.topics).toEqual(['Family', 'Decisions']);
    expect(draft.cover).toEqual(expect.objectContaining({ kind: 'draft', imageId: '1' }));
    expect(draft.images[0].extension).toBe('png');
  });
});
