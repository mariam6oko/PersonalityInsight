import { Location } from '@angular/common';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { Router, TitleStrategy, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { SeoTitleStrategy } from '../../core/seo/seo-title-strategy';
import { SITE_NAME, SITE_URL } from '../../core/seo/site.config';
import { makeArticle, makeArticleData, makeArticles } from './article.testing';
import { ARTICLES_ROUTES } from './articles.routes';
import { ARTICLE_DATA } from './data/article-data';
import { ARTICLES_PER_PAGE } from './data/article.service';

@Component({ template: 'not found' })
class NotFoundStub {}

describe('Articles routes', () => {
  async function setup(articles = makeArticles(ARTICLES_PER_PAGE + 1)) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [
            { path: 'articles', children: ARTICLES_ROUTES },
            { path: '**', component: NotFoundStub },
          ],
          withComponentInputBinding(),
        ),
        { provide: TitleStrategy, useClass: SeoTitleStrategy },
        { provide: ARTICLE_DATA, useValue: makeArticleData(articles) },
      ],
    });
    const harness = await RouterTestingHarness.create();
    const go = async (url: string) => {
      await harness.navigateByUrl(url);
      return harness.routeNativeElement as HTMLElement;
    };
    return { go, router: TestBed.inject(Router) };
  }

  const meta = (selector: string) => TestBed.inject(Meta).getTag(selector)?.getAttribute('content');

  it('should show an article with its title and article Open Graph tags', async () => {
    const article = makeArticle({
      cover: {
        src: '/content/illustrations/a.webp',
        alt: 'A drawing',
        width: 800,
        height: 400,
        shareSrc: '/content/illustrations/a-share.jpg',
      },
    });
    const { go } = await setup([article]);

    const el = await go('/articles/first-article');

    expect(el.querySelector('h1')?.textContent).toBe('First article');
    expect(TestBed.inject(Title).getTitle()).toBe(`First article | ${SITE_NAME}`);
    expect(meta('name="description"')).toBe(article.description);
    expect(meta('property="og:type"')).toBe('article');
    expect(meta('property="og:image"')).toBe(`${SITE_URL}/content/illustrations/a-share.jpg`);
    expect(meta('property="article:published_time"')).toBe(article.publishedAt);
  });

  it('should show the not-found page for an unknown article, keeping the address', async () => {
    const { go } = await setup();

    const el = await go('/articles/does-not-exist');

    // L'adresse affichée reste celle demandée (skipLocationChange)
    expect(el.textContent).toContain('not found');
    expect(TestBed.inject(Location).path()).toBe('/articles/does-not-exist');
  });

  it('should list the first page under /articles', async () => {
    const { go } = await setup();

    const el = await go('/articles');

    expect(el.querySelectorAll('article')).toHaveLength(ARTICLES_PER_PAGE);
    expect(TestBed.inject(Title).getTitle()).toBe(`Articles | ${SITE_NAME}`);
  });

  it('should give the following pages their own title and description', async () => {
    const { go } = await setup();

    const el = await go('/articles/page/2');

    expect(el.querySelectorAll('article')).toHaveLength(1);
    expect(TestBed.inject(Title).getTitle()).toBe(`Articles, page 2 | ${SITE_NAME}`);
    expect(meta('name="description"')).toMatch(/^Page 2 of 2/);
  });

  it('should redirect /articles/page/1 to /articles', async () => {
    const { go, router } = await setup();

    await go('/articles/page/1');

    expect(router.url).toBe('/articles');
  });

  it.each(['/articles/page/3', '/articles/page/abc', '/articles/page/01'])(
    'should show the not-found page for %s',
    async (url) => {
      const { go } = await setup();

      const el = await go(url);

      expect(el.textContent).toContain('not found');
    },
  );
});
