import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

describe('App', () => {
  async function setup() {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('should render the header, the main area and the footer', async () => {
    const el = await setup();

    expect(el.querySelector('app-header header')).not.toBeNull();
    expect(el.querySelector('main#main-content')).not.toBeNull();
    expect(el.querySelector('app-footer footer')).not.toBeNull();
  });

  it('should offer a skip link to the main content', async () => {
    const el = await setup();

    const skip = el.querySelector<HTMLAnchorElement>('a.skip-link');

    expect(skip?.getAttribute('href')).toBe('#main-content');
  });
});
