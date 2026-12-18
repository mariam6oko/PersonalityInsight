import { TestBed } from '@angular/core/testing';
import { TopicEditor } from './topic-editor';

describe('TopicEditor', () => {
  async function setup(topics: readonly string[]) {
    await TestBed.configureTestingModule({ imports: [TopicEditor] }).compileComponents();
    const fixture = TestBed.createComponent(TopicEditor);
    fixture.componentRef.setInput('topics', topics);
    const emitted: (readonly string[])[] = [];
    fixture.componentInstance.topicsChange.subscribe((value) => emitted.push(value));
    await fixture.whenStable();
    return { el: fixture.nativeElement as HTMLElement, emitted };
  }

  it('should mark the first topic as the main one', async () => {
    const { el } = await setup(['Work', 'Family']);

    expect(el.querySelector('li')?.textContent).toContain('(main)');
  });

  it('should remove a topic', async () => {
    const { el, emitted } = await setup(['Work', 'Family']);

    (el.querySelectorAll('button')[0] as HTMLButtonElement).click();

    expect(emitted).toEqual([['Family']]);
  });

  it('should add new topics typed with Enter, ignoring duplicates', async () => {
    const { el, emitted } = await setup(['Work']);
    const input = el.querySelector('input') as HTMLInputElement;

    input.value = 'work, Friendship';
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));

    expect(emitted).toEqual([['Work', 'Friendship']]);
    expect(input.value).toBe('');
  });
});
