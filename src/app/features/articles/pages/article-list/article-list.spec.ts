import { Location } from '@angular/common';
import { provideLocationMocks } from '@angular/common/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Article, ArticleListPage } from '../../article.model';
import { makeArticle, makeArticleData, makeArticles } from '../../article.testing';
import { ARTICLE_DATA } from '../../data/article-data';
import { ArticleList } from './article-list';

const work = { slug: 'work', name: 'Work' };
const family = { slug: 'family', name: 'Family' };
const ALL: Article[] = [
  makeArticle({ slug: 'a', title: 'Why your manager keeps changing the plan', tags: [work] }),
  makeArticle({ slug: 'b', title: 'The friend who always cancels', tags: [family] }),
  makeArticle({ slug: 'c', title: 'Planning a family holiday', tags: [family, work] }),
];

describe('ArticleList', () => {
  async function setup(
    listPage: ArticleListPage,
    all: readonly Article[] = ALL,
    url = '/articles',
  ) {
    await TestBed.configureTestingModule({
      imports: [ArticleList],
      providers: [
        provideRouter([]),
        provideLocationMocks(),
        { provide: ARTICLE_DATA, useValue: makeArticleData(all) },
      ],
    }).compileComponents();
    const location = TestBed.inject(Location);
    location.go(url);
    const replaceState = vi.spyOn(location, 'replaceState');
    const fixture = TestBed.createComponent(ArticleList);
    fixture.componentRef.setInput('listPage', listPage);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const titles = () => [...el.querySelectorAll('h2 a')].map((a) => a.textContent);
    const type = async (value: string) => {
      const input = el.querySelector('#article-filter-value') as HTMLInputElement;
      input.value = value;
      input.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    };
    const choose = async (field: 'title' | 'topic') => {
      const select = el.querySelector('#article-filter-by') as HTMLSelectElement;
      select.value = field;
      select.dispatchEvent(new Event('change'));
      await fixture.whenStable();
    };
    return { el, titles, type, choose, replaceState };
  }

  const firstPage = { page: 1, totalPages: 1, articles: ALL };

  it('should list the articles of the page in order', async () => {
    const { el, titles } = await setup(firstPage);

    expect(el.querySelector('h1')?.textContent).toBe('Articles');
    expect(titles()).toEqual([
      'Why your manager keeps changing the plan',
      'The friend who always cancels',
      'Planning a family holiday',
    ]);
  });

  it('should filter by title as the reader types, and keep it in the address', async () => {
    const { el, titles, type, replaceState } = await setup(firstPage);

    await type('plan');

    expect(titles()).toEqual([
      'Why your manager keeps changing the plan',
      'Planning a family holiday',
    ]);
    expect(el.querySelector('.results')?.textContent?.trim()).toBe('2 articles found');
    expect(replaceState).toHaveBeenLastCalledWith('/articles', 'q=plan');
  });

  it('should filter by topic once Topic is chosen', async () => {
    const { titles, type, choose, replaceState } = await setup(firstPage);

    await choose('topic');
    await type('family');

    expect(titles()).toEqual(['The friend who always cancels', 'Planning a family holiday']);
    expect(replaceState).toHaveBeenLastCalledWith('/articles', 'by=topic&q=family');
  });

  it('should search all articles and hide the pagination while filtering', async () => {
    const many = makeArticles(12);
    const { el, titles, type } = await setup(
      { page: 2, totalPages: 2, articles: many.slice(10) },
      many,
      '/articles/page/2',
    );

    await type('Article 1');

    expect(titles()).toContain('Article 1');
    expect(el.querySelector('nav[aria-label="Article pages"]')).toBeNull();
  });

  it('should apply the filter found in the address', async () => {
    const { titles } = await setup(firstPage, ALL, '/articles?by=topic&q=work');

    expect(titles()).toEqual([
      'Why your manager keeps changing the plan',
      'Planning a family holiday',
    ]);
  });

  it('should say when nothing matches', async () => {
    const { el, type } = await setup(firstPage);

    await type('zebra');

    expect(el.querySelector('.results')?.textContent?.trim()).toBe('0 articles found');
    expect(el.textContent).toContain('No article matches your search');
  });

  it('should show the page number and pagination after the first page', async () => {
    const many = makeArticles(12);
    const { el } = await setup({ page: 2, totalPages: 2, articles: many.slice(10) }, many);

    expect(el.querySelector('.lead')?.textContent).toContain('Page 2 of 2');
    expect(el.querySelector('nav[aria-label="Article pages"]')).not.toBeNull();
  });

  it('should show an empty state without filter when nothing is published yet', async () => {
    const { el } = await setup({ page: 1, totalPages: 1, articles: [] }, []);

    expect(el.querySelector('article')).toBeNull();
    expect(el.querySelector('form[role="search"]')).toBeNull();
    expect(el.textContent).toContain('The first articles are being edited');
  });
});
