import { TestBed } from '@angular/core/testing';
import { DropZone } from './drop-zone';

describe('DropZone', () => {
  async function setup(inputs: Record<string, unknown> = {}) {
    await TestBed.configureTestingModule({ imports: [DropZone] }).compileComponents();
    const fixture = TestBed.createComponent(DropZone);
    fixture.componentRef.setInput('accept', '.docx,.pdf');
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    const files: File[] = [];
    fixture.componentInstance.fileSelected.subscribe((file) => files.push(file));
    await fixture.whenStable();
    return { el: fixture.nativeElement as HTMLElement, files, fixture };
  }

  it('should offer a labelled file field limited to Word and PDF', async () => {
    const { el } = await setup();

    const input = el.querySelector('input[type="file"]');

    expect(input?.getAttribute('accept')).toBe('.docx,.pdf');
    expect(input?.closest('label')?.textContent).toContain('Choose a file');
  });

  it('should emit a dropped file', async () => {
    const { el, files } = await setup();
    const file = new File(['x'], 'article.docx');
    const drop = new Event('drop') as DragEvent;
    Object.defineProperty(drop, 'dataTransfer', { value: { files: [file] } });

    el.querySelector('.zone')!.dispatchEvent(drop);

    expect(files).toEqual([file]);
  });

  it('should announce reading and errors', async () => {
    const { el } = await setup({ busy: true, error: 'Drop a Word (.docx) or PDF file.' });

    expect(el.querySelector('[role="status"]')?.textContent).toContain('Reading your article');
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('Drop a Word');
  });
});
