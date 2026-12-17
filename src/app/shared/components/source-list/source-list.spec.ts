import { TestBed } from '@angular/core/testing';
import { Source } from '../../models/source.model';
import { SourceList } from './source-list';

describe('SourceList', () => {
  async function setup(sources: readonly Source[]) {
    await TestBed.configureTestingModule({ imports: [SourceList] }).compileComponents();
    const fixture = TestBed.createComponent(SourceList);
    fixture.componentRef.setInput('sources', sources);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('should render each source as a safe external link', async () => {
    const el = await setup([
      { title: 'Psychological Types', url: 'https://example.org/jung', by: 'C. G. Jung' },
    ]);

    const link = el.querySelector<HTMLAnchorElement>('a')!;

    expect(link.href).toBe('https://example.org/jung');
    expect(link.target).toBe('_blank');
    expect(link.rel).toBe('noopener noreferrer');
    expect(link.textContent).toContain('Psychological Types');
    expect(el.querySelector('.source__by')?.textContent).toBe('C. G. Jung');
  });

  it('should omit the author and note when they are missing', async () => {
    const el = await setup([{ title: 'Only a title', url: 'https://example.org' }]);

    expect(el.querySelector('.source__by')).toBeNull();
    expect(el.querySelector('.source__note')).toBeNull();
  });
});
