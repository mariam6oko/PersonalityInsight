// Outils communs aux fonctions serveur de l'admin (Supabase Edge Functions, Deno).
// Versions figées dans le deno.json de chaque fonction.
import { createClient } from '@supabase/supabase-js';

/** En-têtes CORS : le site (navigateur) appelle ces fonctions depuis son propre domaine. */
export const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

/** Réponse JSON avec les en-têtes CORS. */
export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });
}

/**
 * Vérifie que l'appel vient d'une administratrice connectée : son jeton est transmis à
 * Supabase, et is_admin() répond selon la table public.admins. Renvoie une réponse d'erreur
 * (401 / 403) si ce n'est pas le cas, sinon null.
 */
export async function requireAdmin(request: Request): Promise<Response | null> {
  const authorization = request.headers.get('Authorization');
  if (!authorization?.startsWith('Bearer ')) return json({ error: 'Sign in first.' }, 401);

  const url = Deno.env.get('SUPABASE_URL');
  const key = Deno.env.get('SUPABASE_ANON_KEY') ?? Deno.env.get('SUPABASE_PUBLISHABLE_KEY');
  if (!url || !key) return json({ error: 'Supabase is not configured.' }, 500);

  const supabase = createClient(url, key, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false },
  });
  const { data: user } = await supabase.auth.getUser(authorization.slice('Bearer '.length));
  if (!user.user) return json({ error: 'Sign in first.' }, 401);

  const { data: isAdmin, error } = await supabase.rpc('is_admin');
  if (error || isAdmin !== true) return json({ error: 'Administrators only.' }, 403);
  return null;
}
