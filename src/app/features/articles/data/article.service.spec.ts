import { TestBed } from '@angular/core/testing';
import { makeArticleData, makeArticles } from '../article.testing';
import { ARTICLE_DATA } from './article-data';
import { ARTICLES_PER_PAGE, ArticleService } from './article.service';

describe('ArticleService', () => {
  function setup(count: number) {
    TestBed.configureTestingModule({
      providers: [{ provide: ARTICLE_DATA, useValue: makeArticleData(makeArticles(count)) }],
    });
    return TestBed.inject(ArticleService);
  }

  it('should return the latest articles first', () => {
    const service = setup(5);

    expect(service.latest(2).map((a) => a.slug)).toEqual(['article-1', 'article-2']);
  });

  it('should split the list into pages of ARTICLES_PER_PAGE', () => {
    const service = setup(ARTICLES_PER_PAGE + 3);

    const second = service.page(2);

    expect(service.pageCount()).toBe(2);
    expect(service.page(1)?.articles).toHaveLength(ARTICLES_PER_PAGE);
    expect(second?.articles.map((a) => a.slug)).toEqual([
      `article-${ARTICLES_PER_PAGE + 1}`,
      `article-${ARTICLES_PER_PAGE + 2}`,
      `article-${ARTICLES_PER_PAGE + 3}`,
    ]);
    expect(second?.totalPages).toBe(2);
  });

  it('should keep one empty page when there is no article', () => {
    const service = setup(0);

    expect(service.pageCount()).toBe(1);
    expect(service.page(1)?.articles).toEqual([]);
  });

  it.each([0, 3, 1.5, -1])('should return null for page %s out of range', (page) => {
    const service = setup(4);

    expect(service.page(page)).toBeNull();
  });

  it('should load an article by its slug', async () => {
    const service = setup(2);

    const article = await service.bySlug('article-2');

    expect(article?.title).toBe('Article 2');
  });

  it('should return null for an unknown slug, including inherited object keys', async () => {
    const service = setup(2);

    expect(await service.bySlug('missing')).toBeNull();
    expect(await service.bySlug('constructor')).toBeNull();
  });
});
