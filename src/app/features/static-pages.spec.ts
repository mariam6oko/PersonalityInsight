import { RESPONSE_INIT, Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { About } from './about/about';
import { HowItsMade } from './how-its-made/how-its-made';
import { NotFound } from './not-found/not-found';
import { BehindTheTypes } from './behind-the-types/behind-the-types';
import { Sources } from './sources/sources';

// Pages de contenu fixe : un titre principal et le contenu clé attendu.
describe('Static pages', () => {
  async function render(component: Type<unknown>) {
    await TestBed.configureTestingModule({
      imports: [component],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(component);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  const externalLinks = (el: HTMLElement) =>
    [...el.querySelectorAll<HTMLAnchorElement>('a[target="_blank"]')].map((a) => a.href);

  it('About should present the bioinformatics background', async () => {
    const el = await render(About);

    expect(el.querySelector('h1')?.textContent).toBe('About me');
    expect(el.textContent).toContain('bioinformatics');
    expect(el.textContent).toContain('ChatGPT');
  });

  it("How it's made should describe the five editorial steps and cite sources", async () => {
    const el = await render(HowItsMade);

    expect(el.querySelectorAll('.step')).toHaveLength(5);
    expect(el.textContent).toContain('editor-in-chief');
    expect(externalLinks(el).length).toBeGreaterThan(0);
  });

  it('Behind the types should cover Jung and cite peer-reviewed research', async () => {
    const el = await render(BehindTheTypes);

    expect(el.textContent).toContain('Psychological Types');
    expect(externalLinks(el)).toContain('https://pubmed.ncbi.nlm.nih.gov/2709300/');
  });

  it('Sources should link to Objective Personality and its YouTube channel', async () => {
    const el = await render(Sources);

    const links = externalLinks(el);

    expect(links).toContain('https://www.objectivepersonality.com/');
    expect(links.some((url) => url.startsWith('https://www.youtube.com/'))).toBe(true);
  });

  it('Not found should link back home', async () => {
    const el = await render(NotFound);

    expect(el.querySelector('a')?.getAttribute('href')).toBe('/');
  });
});

describe('NotFound', () => {
  it('should set the 404 status when rendered on the server', async () => {
    const response: ResponseInit = { status: 200 };
    await TestBed.configureTestingModule({
      imports: [NotFound],
      providers: [provideRouter([]), { provide: RESPONSE_INIT, useValue: response }],
    }).compileComponents();

    TestBed.createComponent(NotFound);

    expect(response.status).toBe(404);
  });
});
