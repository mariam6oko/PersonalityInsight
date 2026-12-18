import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { PageBand } from '../../../../shared/components/page-band/page-band';
import { AdminAuth } from '../../auth/admin-auth';

/** Connexion de l'administratrice (compte Supabase créé dans le tableau de bord Supabase). */
@Component({
  selector: 'app-admin-login',
  imports: [PageBand],
  templateUrl: './admin-login.html',
  styleUrl: './admin-login.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminLogin {
  private readonly auth = inject(AdminAuth);
  private readonly router = inject(Router);

  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);

  protected async submit(event: Event, email: string, password: string): Promise<void> {
    event.preventDefault();
    if (!email || !password) {
      this.error.set('Enter your email and password.');
      return;
    }
    this.busy.set(true);
    try {
      this.error.set(await this.auth.signIn(email, password));
    } catch {
      this.error.set('Sign-in is unavailable right now. Check your connection and try again.');
    } finally {
      this.busy.set(false);
    }
    if (!this.error()) await this.router.navigateByUrl('/admin');
  }
}
