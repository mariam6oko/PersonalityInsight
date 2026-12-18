import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PageBand } from './page-band';

@Component({
  imports: [PageBand],
  template: `<app-page-band
    ><h1>Title</h1>
    <p class="lead">Lead</p></app-page-band
  >`,
})
class Host {}

describe('PageBand', () => {
  it('should show the projected title and lead in the band', async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const band = (fixture.nativeElement as HTMLElement).querySelector('app-page-band');

    expect(band?.classList).toContain('band');
    expect(band?.querySelector('h1')?.textContent).toBe('Title');
    expect(band?.querySelector('.band__inner--prose .lead')?.textContent).toBe('Lead');
  });
});
