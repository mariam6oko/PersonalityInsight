// Relance la construction du site sur Vercel après une publication.
// L'adresse du « deploy hook » Vercel est secrète : elle ne vit que dans les secrets de cette
// fonction (VERCEL_DEPLOY_HOOK_URL), jamais dans le navigateur. Seule une admin peut l'appeler.
import { CORS_HEADERS, json, requireAdmin } from '../_shared/admin.ts';

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: CORS_HEADERS });
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);

  const denied = await requireAdmin(request);
  if (denied) return denied;

  const hook = Deno.env.get('VERCEL_DEPLOY_HOOK_URL');
  if (!hook) return json({ error: 'The Vercel deploy hook is not configured.' }, 500);

  const response = await fetch(hook, { method: 'POST' });
  if (!response.ok) {
    return json({ error: `Vercel refused the rebuild (${response.status}).` }, 502);
  }
  return json({ ok: true });
});
