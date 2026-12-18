import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Article } from '../../article.model';
import { makeArticle } from '../../article.testing';
import { ArticleDetail } from './article-detail';

describe('ArticleDetail', () => {
  async function setup(article: Article) {
    await TestBed.configureTestingModule({
      imports: [ArticleDetail],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(ArticleDetail);
    fixture.componentRef.setInput('article', article);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('should show the title, description, dates and body', async () => {
    const el = await setup(makeArticle());

    expect(el.querySelector('h1')?.textContent).toBe('First article');
    expect(el.querySelector('.lead')?.textContent).toBe('What the first article is about.');
    expect(el.querySelector('time')?.textContent).toBe('10 December 2026 at 09:30 UTC');
    expect(el.querySelector('.article-body h2')?.textContent).toBe('Why?');
  });

  it('should strip dangerous markup from the body', async () => {
    const el = await setup(
      makeArticle({ bodyHtml: '<p>Safe</p><img src="x" onerror="alert(1)">' }),
    );

    expect(el.querySelector('.article-body img')?.hasAttribute('onerror')).toBe(false);
  });

  it('should show the cover image with its dimensions and description', async () => {
    const el = await setup(
      makeArticle({
        cover: {
          src: '/content/illustrations/a.webp',
          alt: 'A drawing',
          width: 800,
          height: 400,
          shareSrc: '/content/illustrations/a-share.jpg',
        },
      }),
    );

    const img = el.querySelector('img.article__cover');

    expect(img?.getAttribute('alt')).toBe('A drawing');
    expect(img?.getAttribute('width')).toBe('800');
  });

  it('should link back to all articles', async () => {
    const el = await setup(makeArticle());

    expect(el.querySelector('footer a')?.getAttribute('href')).toBe('/articles');
  });
});
