import { Injectable, computed, inject, signal } from '@angular/core';
import type { Session } from '@supabase/supabase-js';
import { SupabaseClientProvider } from '../../../core/supabase/supabase-client';

/**
 * Session de l'administratrice (connexion Supabase par e-mail et mot de passe).
 * Le statut « admin » est vérifié par la base (is_admin) ; il sert ici au confort d'affichage,
 * la vraie protection reste les règles RLS.
 */
@Injectable({ providedIn: 'root' })
export class AdminAuth {
  private readonly supabase = inject(SupabaseClientProvider);
  private readonly session = signal<Session | null>(null);
  private readonly admin = signal(false);
  private ready?: Promise<void>;

  readonly email = computed(() => this.session()?.user.email ?? null);
  readonly isAdmin = this.admin.asReadonly();

  /** Lit la session enregistrée et vérifie le statut admin (une seule fois). */
  init(): Promise<void> {
    this.ready ??= this.supabase
      .get()
      .then(async (client) => {
        const { data } = await client.auth.getSession();
        await this.applySession(data.session);
        client.auth.onAuthStateChange((_event, session) => {
          void this.applySession(session).catch(() => undefined);
        });
      })
      .catch((error: unknown) => {
        // Échec (réseau, chargement) : on pourra réessayer à la prochaine navigation.
        this.ready = undefined;
        throw error;
      });
    return this.ready;
  }

  /** Connexion ; renvoie un message d'erreur lisible, ou null si tout va bien. */
  async signIn(email: string, password: string): Promise<string | null> {
    const client = await this.supabase.get();
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) return 'Wrong email or password.';
    try {
      await this.applySession(data.session);
    } catch {
      return 'Signed in, but the administrator check failed. Check your connection and try again.';
    }
    if (!this.admin()) {
      await client.auth.signOut();
      return 'This account is not an administrator.';
    }
    return null;
  }

  async signOut(): Promise<void> {
    const client = await this.supabase.get();
    await client.auth.signOut();
    await this.applySession(null);
  }

  private async applySession(session: Session | null): Promise<void> {
    this.session.set(session);
    if (!session) {
      this.admin.set(false);
      return;
    }
    const client = await this.supabase.get();
    const { data, error } = await client.rpc('is_admin');
    // Une erreur (réseau…) n'est pas un refus : on la remonte au lieu de dire « pas admin ».
    if (error) throw new Error(error.message);
    this.admin.set(data === true);
  }
}
