import { Component, DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { TitleStrategy, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { SeoTitleStrategy, absoluteUrl, canonicalUrl } from './seo-title-strategy';
import { DEFAULT_DESCRIPTION, SITE_NAME, SITE_URL } from './site.config';

@Component({ template: '' })
class Dummy {}

describe('SeoTitleStrategy', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          {
            path: 'jung',
            title: 'Jung',
            component: Dummy,
            data: { description: 'About Jung.', schemaType: 'AboutPage' },
          },
          { path: 'plain', component: Dummy },
          { path: 'gone', component: Dummy, data: { robots: 'noindex' } },
        ]),
        { provide: TitleStrategy, useClass: SeoTitleStrategy },
      ],
    });
  });

  const meta = (selector: string) => TestBed.inject(Meta).getTag(selector)?.getAttribute('content');
  const head = () => TestBed.inject(DOCUMENT).head;
  const canonical = () =>
    head().querySelector<HTMLLinkElement>('link[rel="canonical"]')?.getAttribute('href');
  const jsonLd = () => {
    const script = head().querySelector('script[type="application/ld+json"]');
    return script
      ? (JSON.parse(script.textContent ?? '') as { '@graph': { '@type': string }[] })
      : null;
  };

  // Un seul harnais par test (contrainte d'Angular), réutilisé pour enchaîner les navigations.
  let harness: RouterTestingHarness | undefined;
  beforeEach(() => (harness = undefined));

  async function navigate(url: string) {
    harness ??= await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
  }

  it('should set the page title, description and Open Graph tags from the route', async () => {
    await navigate('/jung');

    expect(TestBed.inject(Title).getTitle()).toBe(`Jung | ${SITE_NAME}`);
    expect(meta('name="description"')).toBe('About Jung.');
    expect(meta('property="og:title"')).toBe(`Jung | ${SITE_NAME}`);
    expect(meta('property="og:url"')).toBe(`${SITE_URL}/jung`);
  });

  it('should declare the canonical URL without query string or fragment', async () => {
    await navigate('/jung?ref=newsletter#top');

    expect(canonical()).toBe(`${SITE_URL}/jung`);
  });

  it('should describe the site and the page as structured data', async () => {
    await navigate('/jung');

    const types = jsonLd()?.['@graph'].map((node) => node['@type']);

    expect(types).toEqual(['WebSite', 'AboutPage']);
  });

  it('should fall back to the site name and default description', async () => {
    await navigate('/plain');

    expect(TestBed.inject(Title).getTitle()).toBe(SITE_NAME);
    expect(meta('name="description"')).toBe(DEFAULT_DESCRIPTION);
    expect(meta('name="robots"')).toBe('index, follow');
  });

  it('should drop the canonical link and structured data on noindex pages', async () => {
    await navigate('/jung');

    await navigate('/gone');

    expect(meta('name="robots"')).toBe('noindex');
    expect(canonical()).toBeUndefined();
    expect(jsonLd()).toBeNull();
  });
});

describe('SeoTitleStrategy with page SEO data', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          {
            path: 'post',
            title: 'Post',
            component: Dummy,
            data: {
              description: 'Fallback.',
              seo: {
                description: 'A post.',
                schemaType: 'BlogPosting',
                ogType: 'article',
                image: '/content/share.jpg',
                imageAlt: 'A share image',
                publishedTime: '2026-12-10T09:30:00.000Z',
                structuredData: { headline: 'Post' },
              },
            },
          },
          { path: 'plain', component: Dummy },
        ]),
        { provide: TitleStrategy, useClass: SeoTitleStrategy },
      ],
    });
  });

  const meta = (selector: string) => TestBed.inject(Meta).getTag(selector)?.getAttribute('content');

  it('should use the article description, type, image and dates', async () => {
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/post');

    const script = TestBed.inject(DOCUMENT).head.querySelector(
      'script[type="application/ld+json"]',
    );
    const page = (
      JSON.parse(script?.textContent ?? '{}') as { '@graph': Record<string, unknown>[] }
    )['@graph'][1];
    expect(meta('name="description"')).toBe('A post.');
    expect(meta('property="og:type"')).toBe('article');
    expect(meta('property="og:image"')).toBe(`${SITE_URL}/content/share.jpg`);
    expect(meta('name="twitter:card"')).toBe('summary_large_image');
    expect(meta('property="og:image:alt"')).toBe('A share image');
    expect(meta('property="og:image:width"')).toBe('1200');
    expect(meta('property="article:published_time"')).toBe('2026-12-10T09:30:00.000Z');
    expect(page['@type']).toBe('BlogPosting');
    expect(page['headline']).toBe('Post');
  });

  it('should remove the article tags when leaving the article', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/post');

    await harness.navigateByUrl('/plain');

    expect(meta('property="og:image"')).toBeUndefined();
    expect(meta('property="og:image:alt"')).toBeUndefined();
    expect(meta('property="article:published_time"')).toBeUndefined();
    expect(meta('property="og:type"')).toBe('website');
    expect(meta('name="twitter:card"')).toBe('summary');
  });
});

describe('absoluteUrl', () => {
  it('should prefix site paths and keep full URLs', () => {
    expect(absoluteUrl('/content/a.jpg')).toBe(`${SITE_URL}/content/a.jpg`);
    expect(absoluteUrl('https://example.org/a.jpg')).toBe('https://example.org/a.jpg');
  });
});

describe('canonicalUrl', () => {
  it('should keep the trailing slash only for the home page', () => {
    expect(canonicalUrl('/')).toBe(`${SITE_URL}/`);
    expect(canonicalUrl('')).toBe(`${SITE_URL}/`);
    expect(canonicalUrl('/sources/')).toBe(`${SITE_URL}/sources`);
  });
});
