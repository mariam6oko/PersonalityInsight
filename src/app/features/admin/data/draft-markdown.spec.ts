import { ArticleDraft } from '../admin.model';
import { plainText, replaceDraftImages, storagePath, usedImageIds } from './draft-markdown';

const draft = (bodyMd: string, cover: ArticleDraft['cover'] = null): ArticleDraft => ({
  slug: 's',
  title: 't',
  description: 'd',
  bodyMd,
  topics: [],
  cover,
  images: [],
  previousSlug: null,
  alreadyPublished: false,
  notes: [],
});

describe('draft markdown', () => {
  it('should list the images used in the text and as cover, once each', () => {
    const ids = usedImageIds(
      draft('![a](draft-image:2) ![b](draft-image:2)', { kind: 'draft', imageId: '1', alt: 'x' }),
    );

    expect(ids.sort()).toEqual(['1', '2']);
  });

  it('should replace draft images with their stored path', () => {
    expect(
      replaceDraftImages('![a](draft-image:1) ![b](draft-image:9)', (id) =>
        id === '1' ? '2026/s/1.png' : null,
      ),
    ).toBe('![a](2026/s/1.png) ![b](draft-image:9)');
  });

  it('should build the bucket path from year, slug and image', () => {
    expect(storagePath(2026, 'my-article', '3', 'jpg')).toBe('2026/my-article/3.jpg');
  });

  it('should strip markup for the topic suggestion', () => {
    expect(plainText('## Title\n\n**Bold** [link](http://x) ![img](a.png)')).toBe(
      'Title Bold link',
    );
  });
});
