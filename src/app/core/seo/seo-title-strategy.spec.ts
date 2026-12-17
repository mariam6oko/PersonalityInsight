import { Component, DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { TitleStrategy, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { SeoTitleStrategy, canonicalUrl } from './seo-title-strategy';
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

describe('canonicalUrl', () => {
  it('should keep the trailing slash only for the home page', () => {
    expect(canonicalUrl('/')).toBe(`${SITE_URL}/`);
    expect(canonicalUrl('')).toBe(`${SITE_URL}/`);
    expect(canonicalUrl('/sources/')).toBe(`${SITE_URL}/sources`);
  });
});
