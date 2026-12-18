// Propose 2 à 4 thèmes pour un article quand le document n'en indique pas d'exploitables.
// Appelle Claude (API Anthropic) avec une sortie structurée ; la clé ANTHROPIC_API_KEY ne vit que
// dans les secrets de cette fonction. Seule une admin peut l'appeler.
// Versions figées dans le deno.json de chaque fonction.
import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import { z } from 'zod';
import { CORS_HEADERS, json, requireAdmin } from '../_shared/admin.ts';

/** Longueur maximale du texte envoyé (caractères) : un article fait environ 8 000 caractères. */
const MAX_TEXT_LENGTH = 30_000;

const RequestSchema = z.object({
  title: z.string().min(1).max(200),
  text: z.string().min(1),
  existingTopics: z.array(z.string().max(40)).max(200).default([]),
});

const TopicsSchema = z.object({
  topics: z.array(z.string()),
});

const SYSTEM_PROMPT = `You choose topics for articles on Personality Lens, a blog that explains everyday
problems (at work, at home, between friends) through MBTI and Objective Personality.

Return 2 to 4 topics describing the everyday situation the article is about, for example
"Work", "Family", "Friendship", "Decisions", "Communication", "Relationships".
Rules:
- One or two words each, in English, sentence case.
- Never use generic topics that fit every article on this blog: MBTI, Personality, Psychology,
  Objective Personality, Personality types, Typology.
- Reuse a name from the existing topics list when one fits, spelled exactly as listed.
- Put the most important topic first.`;

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: CORS_HEADERS });
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);

  const denied = await requireAdmin(request);
  if (denied) return denied;

  const parsed = RequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return json({ error: 'Send a title and the article text.' }, 400);
  const { title, text, existingTopics } = parsed.data;

  // Lit ANTHROPIC_API_KEY dans les secrets de la fonction.
  const client = new Anthropic();
  try {
    const response = await client.messages.parse({
      model: 'claude-opus-5-5',
      max_tokens: 4096,
      output_config: { effort: 'low', format: zodOutputFormat(TopicsSchema) },
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content:
            `Existing topics: ${existingTopics.join(', ') || '(none yet)'}\n\n` +
            `Title: ${title}\n\n<article>\n${text.slice(0, MAX_TEXT_LENGTH)}\n</article>`,
        },
      ],
    });

    // Refus ou réponse illisible : pas de thème proposé, l'admin les ajoute à la main.
    if (response.stop_reason === 'refusal' || !response.parsed_output) {
      return json({ topics: [] });
    }
    const topics = response.parsed_output.topics
      .map((topic) => topic.trim())
      .filter((topic) => topic.length > 0 && topic.length <= 40)
      .slice(0, 4);
    return json({ topics });
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) {
      return json({ error: 'The Anthropic API key is missing or invalid.' }, 500);
    }
    if (error instanceof Anthropic.RateLimitError) {
      return json({ error: 'Too many requests. Try again in a minute.' }, 429);
    }
    if (error instanceof Anthropic.APIError) {
      return json({ error: `Claude could not suggest topics (${error.status}).` }, 502);
    }
    // Erreur imprévue : réponse JSON avec les en-têtes CORS, lisible par le navigateur.
    console.error(error);
    return json({ error: 'Claude could not suggest topics.' }, 500);
  }
});
