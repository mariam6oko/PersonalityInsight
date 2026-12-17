import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Home } from './home';

describe('Home', () => {
  it('should invite readers to the articles and to each section of the site', async () => {
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    const cardLinks = [...el.querySelectorAll('.sections__item a')].map((a) =>
      a.getAttribute('href'),
    );

    expect(el.querySelector('h1')).not.toBeNull();
    expect(el.querySelector('.button')?.getAttribute('href')).toBe('/articles');
    expect(cardLinks).toEqual(['/about', '/how-its-made', '/behind-the-types']);
  });
});
