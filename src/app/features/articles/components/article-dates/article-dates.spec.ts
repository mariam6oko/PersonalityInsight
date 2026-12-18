import { TestBed } from '@angular/core/testing';
import { ArticleDates } from './article-dates';

describe('ArticleDates', () => {
  async function setup(inputs: Record<string, unknown>) {
    await TestBed.configureTestingModule({ imports: [ArticleDates] }).compileComponents();
    const fixture = TestBed.createComponent(ArticleDates);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  const published = '2026-12-10T09:30:00.000Z';

  it('should show the publication day in a machine-readable time element', async () => {
    const el = await setup({ publishedAt: published, updatedAt: published });

    const time = el.querySelector('time');

    expect(time?.textContent).toBe('10 December 2026');
    expect(time?.getAttribute('datetime')).toBe(published);
    expect(el.textContent).not.toContain('Updated');
  });

  it('should show the time in UTC when asked', async () => {
    const el = await setup({ publishedAt: published, updatedAt: published, withTime: true });

    expect(el.querySelector('time')?.textContent).toBe('10 December 2026 at 09:30 UTC');
  });

  it('should mention the last update when it is more than an hour after publication', async () => {
    const el = await setup({ publishedAt: published, updatedAt: '2026-12-14T16:05:00.000Z' });

    expect(el.textContent).toContain('Updated 14 December 2026');
  });

  it('should ignore an update made right after publication', async () => {
    const el = await setup({ publishedAt: published, updatedAt: '2026-12-10T09:50:00.000Z' });

    expect(el.textContent).not.toContain('Updated');
  });

  it('should show the reading time when given', async () => {
    const el = await setup({ publishedAt: published, updatedAt: published, readingMinutes: 6 });

    expect(el.textContent).toContain('6 min read');
  });
});
