import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { makeArticleData, makeArticles } from '../articles/article.testing';
import { ARTICLE_DATA } from '../articles/data/article-data';
import { Home } from './home';

describe('Home', () => {
  async function setup(articleCount: number) {
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [
        provideRouter([]),
        { provide: ARTICLE_DATA, useValue: makeArticleData(makeArticles(articleCount)) },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('should invite readers to the articles and to each section of the site', async () => {
    const el = await setup(0);

    const cardLinks = [...el.querySelectorAll('.sections__item a')].map((a) =>
      a.getAttribute('href'),
    );

    expect(el.querySelector('h1')).not.toBeNull();
    expect(el.querySelector('.button')?.getAttribute('href')).toBe('/articles');
    expect(cardLinks).toEqual(['/about', '/how-its-made', '/behind-the-types']);
  });

  it('should show the three latest articles', async () => {
    const el = await setup(5);

    const titles = [...el.querySelectorAll('.latest h3 a')].map((a) => a.textContent);

    expect(titles).toEqual(['Article 1', 'Article 2', 'Article 3']);
  });

  it('should say articles are on their way when none is published', async () => {
    const el = await setup(0);

    expect(el.textContent).toContain('The first articles are on their way');
  });
});
