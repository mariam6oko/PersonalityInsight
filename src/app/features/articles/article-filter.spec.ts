import {
  EMPTY_FILTER,
  filterArticles,
  filterFromParams,
  filterToQueryString,
  isFilterActive,
  normalizeText,
  topicNames,
} from './article-filter';
import { makeArticle } from './article.testing';

const work = { slug: 'work', name: 'Work' };
const family = { slug: 'family', name: 'Family' };
const articles = [
  makeArticle({ slug: 'a', title: 'Why your manager keeps changing the plan', tags: [work] }),
  makeArticle({ slug: 'b', title: 'The friend who always cancels', tags: [] }),
  makeArticle({ slug: 'c', title: 'Planning a family holiday', tags: [family, work] }),
];
const slugs = (list: readonly { slug: string }[]) => list.map((a) => a.slug);

describe('article filter', () => {
  it('should ignore case, accents and extra spaces', () => {
    expect(normalizeText('  Café   CRÈME ')).toBe('cafe creme');
  });

  it('should find articles whose title contains every word typed', () => {
    expect(slugs(filterArticles(articles, { field: 'title', value: 'PLAN manager' }))).toEqual([
      'a',
    ]);
    expect(slugs(filterArticles(articles, { field: 'title', value: 'plan' }))).toEqual(['a', 'c']);
  });

  it('should find articles by the name of one of their topics', () => {
    expect(slugs(filterArticles(articles, { field: 'topic', value: 'fam' }))).toEqual(['c']);
    expect(slugs(filterArticles(articles, { field: 'topic', value: 'WORK' }))).toEqual(['a', 'c']);
  });

  it('should not search titles in topic mode', () => {
    expect(filterArticles(articles, { field: 'topic', value: 'friend' })).toEqual([]);
  });

  it('should return everything when nothing is typed', () => {
    const filter = { field: 'topic' as const, value: '  ' };

    expect(isFilterActive(filter)).toBe(false);
    expect(filterArticles(articles, filter)).toHaveLength(3);
  });

  it('should list topic names once, alphabetically', () => {
    expect(topicNames(articles)).toEqual(['Family', 'Work']);
  });

  it('should read and write the filter in the address', () => {
    const filter = filterFromParams(new URLSearchParams('by=topic&q=work'));

    expect(filter).toEqual({ field: 'topic', value: 'work' });
    expect(filterToQueryString(filter)).toBe('?by=topic&q=work');
    expect(filterToQueryString({ field: 'title', value: 'plan' })).toBe('?q=plan');
    expect(filterToQueryString({ field: 'topic', value: ' ' })).toBe('');
    expect(filterFromParams(new URLSearchParams('by=nope'))).toEqual(EMPTY_FILTER);
  });
});
