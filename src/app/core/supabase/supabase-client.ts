import { Injectable } from '@angular/core';
import type { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CONFIG } from './supabase-config.generated';

/**
 * Client Supabase du navigateur, utilisé uniquement par l'espace admin. La bibliothèque est
 * chargée à la première utilisation : les pages publiques n'en téléchargent pas une ligne.
 * La sécurité repose sur les règles RLS côté Supabase, pas sur ce client.
 */
@Injectable({ providedIn: 'root' })
export class SupabaseClientProvider {
  private client?: Promise<SupabaseClient>;

  /** URL publique d'un fichier du bucket des illustrations. */
  readonly illustrationsUrl = `${SUPABASE_CONFIG.url}/storage/v1/object/public/illustrations/`;

  get(): Promise<SupabaseClient> {
    this.client ??= import('@supabase/supabase-js').then(({ createClient }) =>
      createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.publishableKey, {
        auth: { persistSession: true, autoRefreshToken: true },
      }),
    );
    return this.client;
  }
}
