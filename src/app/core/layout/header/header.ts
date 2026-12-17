import { ChangeDetectionStrategy, Component, ElementRef, signal, viewChild } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NAV_LINKS } from '../nav-links';

/** En-tête du site : nom, menu principal et bouton de menu sur mobile. */
@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'closeOnEscape()' },
})
export class Header {
  protected readonly links = NAV_LINKS;
  protected readonly menuOpen = signal(false);
  private readonly toggleButton = viewChild.required<ElementRef<HTMLButtonElement>>('toggle');

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }

  /** Échap ferme le menu ouvert et rend le focus au bouton qui l'a ouvert. */
  protected closeOnEscape(): void {
    if (!this.menuOpen()) return;
    this.closeMenu();
    this.toggleButton().nativeElement.focus();
  }
}
