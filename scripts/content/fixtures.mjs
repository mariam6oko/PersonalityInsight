// Articles d'exemple, au format des lignes Supabase. Utilisés quand Supabase n'est pas configuré
// (CI, tests de bout en bout, premier lancement) : jamais publiés en production (voir build-content.mjs).
import sharp from 'sharp';

let position = 0;
const tag = (slug, name, color) => ({ position: position++, tags: { slug, name, color } });

export const FIXTURE_ARTICLES = [
  {
    slug: 'why-your-manager-keeps-changing-the-plan',
    title: 'Why your manager keeps changing the plan',
    description:
      'A plan that changes every week feels like chaos to some people and like progress to others. Personality types explain why both sides are right.',
    cover_image_path: 'examples/changing-plans.png',
    cover_image_alt: 'A notebook page where a straight line is crossed out and redrawn as a curve',
    published_at: '2026-12-10T09:30:00Z',
    updated_at: '2026-12-14T16:05:00Z',
    article_tags: [tag('work', 'Work', 'sage'), tag('decisions', 'Decisions', 'sky')],
    body_md: `## Key takeaways

- People who decide from their gut want a plan to stay put; people who decide from new information want it to move.
- Neither is wrong: each protects the team from a different risk.
- Naming the difference turns a recurring argument into a conversation about trade-offs.

## Why does the plan keep changing?

On Monday the roadmap is clear. By Thursday, three priorities have swapped places. For some colleagues this is exhausting; for the manager, it is simply what paying attention looks like.

![A simple diagram: a fixed plan on one side, an adaptive plan on the other](examples/two-plans.png)

## What does Objective Personality say about it?

In the Objective Personality system, some types lead with a need to **gather** new information, others with a need to **organise** what they already know. The first group updates the plan as soon as the facts change. The second group sees each update as a cost.

## How can both sides work together?

Agree on *when* the plan is allowed to change: a weekly checkpoint gives the explorer room to adapt and the organiser a stable week.
`,
  },
  {
    slug: 'the-friend-who-always-cancels',
    title: 'The friend who always cancels at the last minute',
    description:
      'Last-minute cancellations rarely mean a friend does not care. A look at energy, introversion and how different types recharge.',
    cover_image_path: null,
    cover_image_alt: null,
    published_at: '2026-11-28T18:00:00Z',
    updated_at: '2026-11-28T18:00:00Z',
    article_tags: [tag('friendship', 'Friendship', 'peach')],
    body_md: `## Key takeaways

- Cancelling often says more about energy than about affection.
- Introverted types plan social time when rested and pay for it when they are not.

## Is it really about you?

Usually not. The decision to meet was made by a rested person; the decision to cancel by a tired one.

## What helps?

Smaller plans, easy exits and the freedom to say "not tonight" without a long explanation.
`,
  },
];

// Illustrations d'exemple, dessinées à la volée aux couleurs du site.
const SVG_IMAGES = {
  'examples/changing-plans.png': `
    <svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000">
      <rect width="1600" height="1000" fill="#FBFAF7"/>
      <path d="M200 700 L1400 700" stroke="#17202A" stroke-width="10" stroke-dasharray="40 30"/>
      <path d="M200 700 C600 200 1000 900 1400 300" stroke="#0F6E6A" stroke-width="14" fill="none"/>
      <circle cx="1400" cy="300" r="30" fill="#0F6E6A"/>
    </svg>`,
  'examples/two-plans.png': `
    <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="500">
      <rect width="1200" height="500" fill="#FFFFFF"/>
      <rect x="100" y="150" width="400" height="200" fill="none" stroke="#17202A" stroke-width="6"/>
      <path d="M700 350 Q850 100 1100 250" stroke="#0F6E6A" stroke-width="8" fill="none"/>
    </svg>`,
};

/** Contenu PNG d'une illustration d'exemple. */
export async function fixtureImage(path) {
  const svg = SVG_IMAGES[path];
  if (!svg) throw new Error(`Illustration d'exemple inconnue : ${path}`);
  return sharp(Buffer.from(svg)).png().toBuffer();
}
