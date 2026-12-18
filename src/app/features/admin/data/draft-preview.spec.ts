import { ArticleDraft } from '../admin.model';
import { renderDraftBody } from './draft-preview';

const draft = (bodyMd: string): ArticleDraft => ({
  slug: 's',
  title: 't',
  description: 'd',
  bodyMd,
  topics: [],
  cover: null,
  images: [],
  previousSlug: null,
  alreadyPublished: false,
  notes: [],
});

describe('renderDraftBody', () => {
  it('should render like the site: no second h1 and a key takeaways box', async () => {
    const html = await renderDraftBody(
      draft('# Heading\n\n## Key takeaways\n\n- One\n'),
      () => null,
      'https://x.supabase.co/storage/v1/object/public/illustrations/',
    );

    expect(html).toContain('<h2>Heading</h2>');
    expect(html).toContain('<aside class="key-points">');
  });

  it('should show draft images locally and stored images from Supabase', async () => {
    const html = await renderDraftBody(
      draft('![a](draft-image:1)\n\n![b](2026/s/2.png)'),
      (id) => `blob:local-${id}`,
      'https://x.supabase.co/illustrations/',
    );

    expect(html).toContain('src="blob:local-1"');
    expect(html).toContain('src="https://x.supabase.co/illustrations/2026/s/2.png"');
  });
});
