import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NAV_LINKS } from '../nav-links';
import { Header } from './header';

describe('Header', () => {
  async function setup() {
    await TestBed.configureTestingModule({
      imports: [Header],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(Header);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('should render one link per menu entry, without the admin', async () => {
    const { el } = await setup();

    const labels = [...el.querySelectorAll('nav a')].map((a) => a.textContent?.trim());

    expect(labels).toEqual(NAV_LINKS.map((link) => link.label));
    expect(el.querySelector('a[href="/admin"]')).toBeNull();
  });

  it('should open and close the mobile menu', async () => {
    const { fixture, el } = await setup();
    const toggle = el.querySelector<HTMLButtonElement>('.menu-toggle')!;

    toggle.click();
    await fixture.whenStable();

    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(el.querySelector('nav')?.classList).toContain('nav--open');

    el.querySelector<HTMLAnchorElement>('nav a')!.click();
    await fixture.whenStable();

    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });
});
