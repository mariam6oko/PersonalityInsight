import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { makeArticle } from '../../article.testing';
import { topicClass } from '../../topic-color';
import { ArticleListItem } from './article-list-item';

describe('ArticleListItem', () => {
  async function setup(headingLevel?: 2 | 3) {
    await TestBed.configureTestingModule({
      imports: [ArticleListItem],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(ArticleListItem);
    fixture.componentRef.setInput(
      'article',
      makeArticle({
        tags: [
          { slug: 'work', name: 'Work' },
          { slug: 'family', name: 'Family' },
        ],
      }),
    );
    if (headingLevel) fixture.componentRef.setInput('headingLevel', headingLevel);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('should link the title to the article page', async () => {
    const el = await setup();

    const link = el.querySelector('h2 a');

    expect(link?.textContent).toBe('First article');
    expect(link?.getAttribute('href')).toBe('/articles/first-article');
  });

  it('should show the description, reading time and topics', async () => {
    const el = await setup();

    expect(el.textContent).toContain('What the first article is about.');
    expect(el.textContent).toContain('4 min read');
    expect(
      [...el.querySelectorAll('[aria-label="Topics"] li')].map((li) => li.textContent?.trim()),
    ).toEqual(['Work', 'Family']);
  });

  it('should edge the item with the pastel of its main topic', async () => {
    const el = await setup();

    expect(el.querySelector('article')?.classList).toContain(
      topicClass({ slug: 'work', name: 'Work' }),
    );
  });

  it('should use a level 3 heading when asked', async () => {
    const el = await setup(3);

    expect(el.querySelector('h3 a')).not.toBeNull();
    expect(el.querySelector('h2')).toBeNull();
  });
});
