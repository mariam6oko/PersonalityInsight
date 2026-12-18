import { TestBed } from '@angular/core/testing';
import { ArticleFilter } from '../../article.model';
import { ArticleFilters } from './article-filters';

describe('ArticleFilters', () => {
  async function setup(filter: ArticleFilter) {
    await TestBed.configureTestingModule({ imports: [ArticleFilters] }).compileComponents();
    const fixture = TestBed.createComponent(ArticleFilters);
    fixture.componentRef.setInput('filter', filter);
    fixture.componentRef.setInput('topicNames', ['Family', 'Work']);
    const emitted: ArticleFilter[] = [];
    fixture.componentInstance.filterChange.subscribe((f) => emitted.push(f));
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    return {
      el,
      emitted,
      select: el.querySelector('select') as HTMLSelectElement,
      input: el.querySelector('input') as HTMLInputElement,
    };
  }

  it('should offer title and topic as criteria, each control with a label', async () => {
    const { el, select } = await setup({ field: 'title', value: '' });

    expect([...select.options].map((o) => o.textContent)).toEqual(['Title', 'Topic']);
    expect(el.querySelector('label[for="article-filter-by"]')).not.toBeNull();
    expect(el.querySelector('label[for="article-filter-value"]')).not.toBeNull();
  });

  it('should emit the value typed, keeping the criterion', async () => {
    const { input, emitted } = await setup({ field: 'topic', value: '' });

    input.value = 'wor';
    input.dispatchEvent(new Event('input'));

    expect(emitted).toEqual([{ field: 'topic', value: 'wor' }]);
  });

  it('should emit the criterion chosen, keeping the value', async () => {
    const { select, emitted } = await setup({ field: 'title', value: 'work' });

    select.value = 'topic';
    select.dispatchEvent(new Event('change'));

    expect(emitted).toEqual([{ field: 'topic', value: 'work' }]);
  });

  it('should suggest topic names only in topic mode', async () => {
    const topic = await setup({ field: 'topic', value: '' });

    expect(topic.input.getAttribute('list')).toBe('article-topic-names');
    expect(topic.el.querySelectorAll('datalist option')).toHaveLength(2);
  });

  it('should not suggest topic names in title mode', async () => {
    const { input } = await setup({ field: 'title', value: '' });

    expect(input.hasAttribute('list')).toBe(false);
  });

  it('should clear the value', async () => {
    const { el, emitted } = await setup({ field: 'title', value: 'plan' });

    (el.querySelector('.filters__clear') as HTMLButtonElement).click();

    expect(emitted).toEqual([{ field: 'title', value: '' }]);
  });
});
