import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ArticlePagination, articleListPath } from './article-pagination';

describe('ArticlePagination', () => {
  async function setup(page: number, totalPages: number) {
    await TestBed.configureTestingModule({
      imports: [ArticlePagination],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(ArticlePagination);
    fixture.componentRef.setInput('page', page);
    fixture.componentRef.setInput('totalPages', totalPages);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  const href = (el: HTMLElement, rel: string) =>
    el.querySelector(`a[rel="${rel}"]`)?.getAttribute('href') ?? null;

  it('should render nothing when everything fits on one page', async () => {
    const el = await setup(1, 1);

    expect(el.querySelector('nav')).toBeNull();
  });

  it('should only offer older articles on the first page', async () => {
    const el = await setup(1, 3);

    expect(href(el, 'prev')).toBeNull();
    expect(href(el, 'next')).toBe('/articles/page/2');
    expect(el.textContent).toContain('Page 1 of 3');
  });

  it('should link back to /articles from page 2', async () => {
    const el = await setup(2, 3);

    expect(href(el, 'prev')).toBe('/articles');
    expect(href(el, 'next')).toBe('/articles/page/3');
  });

  it('should only offer newer articles on the last page', async () => {
    const el = await setup(3, 3);

    expect(href(el, 'prev')).toBe('/articles/page/2');
    expect(href(el, 'next')).toBeNull();
  });

  it('should build one address per page', () => {
    expect([1, 2, 5].map(articleListPath)).toEqual([
      '/articles',
      '/articles/page/2',
      '/articles/page/5',
    ]);
  });
});
