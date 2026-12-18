import { TestBed } from '@angular/core/testing';
import { ArticleTag } from '../../article.model';
import { topicClass } from '../../topic-color';
import { TopicList } from './topic-list';

describe('TopicList', () => {
  async function setup(tags: readonly ArticleTag[]) {
    await TestBed.configureTestingModule({ imports: [TopicList] }).compileComponents();
    const fixture = TestBed.createComponent(TopicList);
    fixture.componentRef.setInput('tags', tags);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('should write each topic name with its computed pastel', async () => {
    const el = await setup([
      { slug: 'work', name: 'Work', color: 'sage' },
      { slug: 'family', name: 'Family' },
    ]);

    const items = [...el.querySelectorAll('li')];

    expect(el.querySelector('ul')?.getAttribute('aria-label')).toBe('Topics');
    expect(items.map((li) => li.textContent?.trim())).toEqual(['Work', 'Family']);
    expect(items[0].classList).toContain('topic--sage');
    expect(items[1].classList).toContain(topicClass({ slug: 'family', name: 'Family' }));
  });

  it('should render nothing without topics', async () => {
    const el = await setup([]);

    expect(el.querySelector('ul')).toBeNull();
  });
});
