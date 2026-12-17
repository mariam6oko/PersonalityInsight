import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  PLATFORM_ID,
  inject,
  viewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, skip } from 'rxjs';
import { Footer } from './core/layout/footer/footer';
import { Header } from './core/layout/header/header';

/** Coquille de l'application : lien d'évitement, en-tête, contenu routé, pied de page. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');

  constructor() {
    // Après chaque changement de page (hors premier chargement), le focus va au contenu :
    // les lecteurs d'écran annoncent la nouvelle page et le clavier repart du bon endroit.
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      inject(Router)
        .events.pipe(
          filter((event) => event instanceof NavigationEnd),
          skip(1),
          takeUntilDestroyed(),
        )
        .subscribe(() => this.focusMain());
    }
  }

  /** Lien d'évitement : focus sur le contenu sans passer par une URL à ancre (cf. `<base href>`). */
  protected skipToContent(event: Event): void {
    event.preventDefault();
    this.focusMain();
  }

  private focusMain(): void {
    this.main().nativeElement.focus();
  }
}
