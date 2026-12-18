// Génère public/robots.txt, public/sitemap.xml et public/llms.txt à partir de la
// configuration du site (src/app/core/seo/site.config.ts et pages.ts).
// Lancé automatiquement avant chaque build (script npm « prebuild »), ou via : npm run seo
//
// Les articles publiés viennent de l'index figé par scripts/content/build-content.mjs
// (à lancer avant : npm run content).
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ALLOW_AI_TRAINING,
  DEFAULT_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
} from '../../src/app/core/seo/site.config.ts';
import { PAGES } from '../../src/app/core/seo/pages.ts';
import { ARTICLE_SUMMARIES } from '../../src/app/features/articles/data/generated/article-index.ts';

const PUBLIC_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'public');

/** URL absolue d'une page fixe (même règle que canonicalUrl côté Angular). */
const pageUrl = (path) => (path ? `${SITE_URL}/${path}` : `${SITE_URL}/`);
const articleUrl = (article) => `${SITE_URL}/articles/${article.slug}`;
/** Nombre d'articles par page de la liste (même valeur que ARTICLES_PER_PAGE côté Angular). */
const ARTICLES_PER_PAGE = 10;

const escapeXml = (text) =>
  text.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c],
  );

// Robots des moteurs de réponse IA : recherche et agents agissant pour un utilisateur.
const AI_SEARCH_BOTS = [
  'OAI-SearchBot',
  'ChatGPT-User',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
];
// Robots qui collectent des données pour entraîner les modèles.
const AI_TRAINING_BOTS = ['GPTBot', 'ClaudeBot', 'Google-Extended', 'CCBot'];

function robotsTxt() {
  const group = (agents, rule) => `${agents.map((a) => `User-agent: ${a}`).join('\n')}\n${rule}\n`;
  return [
    '# robots.txt généré par scripts/seo/generate-seo-files.mjs — ne pas modifier à la main.',
    '',
    '# Moteurs de recherche et de réponse IA : bienvenus.',
    group(AI_SEARCH_BOTS, 'Allow: /\nDisallow: /admin'),
    `# Robots d'entraînement des IA : ${ALLOW_AI_TRAINING ? 'autorisés' : 'bloqués'} (ALLOW_AI_TRAINING).`,
    group(AI_TRAINING_BOTS, ALLOW_AI_TRAINING ? 'Allow: /\nDisallow: /admin' : 'Disallow: /'),
    '# Tous les autres robots (Googlebot, Bingbot…).',
    group(['*'], 'Allow: /\nDisallow: /admin'),
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    '',
  ].join('\n');
}

function sitemapXml() {
  const entry = (loc, lastmod) =>
    `  <url>\n    <loc>${escapeXml(loc)}</loc>\n${lastmod ? `    <lastmod>${lastmod}</lastmod>\n` : ''}  </url>`;
  const listPages = Math.max(1, Math.ceil(ARTICLE_SUMMARIES.length / ARTICLES_PER_PAGE));
  const urls = [
    ...PAGES.map((page) => entry(pageUrl(page.path))),
    ...Array.from({ length: listPages - 1 }, (_, i) => entry(`${SITE_URL}/articles/page/${i + 2}`)),
    ...ARTICLE_SUMMARIES.map((article) => entry(articleUrl(article), article.updatedAt)),
  ];
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}

// Format llmstxt.org : titre, résumé en citation, puis sections de liens commentés.
function llmsTxt() {
  const link = (page) => `- [${page.label}](${pageUrl(page.path)}): ${page.description}`;
  return [
    `# ${SITE_NAME}`,
    '',
    `> ${DEFAULT_DESCRIPTION}`,
    '',
    'Personality Lens publishes English-language articles that start from an everyday problem',
    '(at work, at home, between friends) and explain it through MBTI and the Objective Personality',
    "system, which both build on Carl Jung's psychological types. Personality types are used as a",
    'lens for reflection, not as a scientific diagnosis. Articles are drafted with AI (Claude, then',
    'reviewed by ChatGPT) under a human editor-in-chief who chooses the topics, edits and approves',
    'every article.',
    '',
    '## Pages',
    '',
    ...PAGES.map(link),
    '',
    ...(ARTICLE_SUMMARIES.length
      ? [
          '## Articles',
          '',
          ...ARTICLE_SUMMARIES.map(
            (article) => `- [${article.title}](${articleUrl(article)}): ${article.description}`,
          ),
          '',
        ]
      : []),
  ].join('\n');
}

const files = {
  'robots.txt': robotsTxt(),
  'sitemap.xml': sitemapXml(),
  'llms.txt': llmsTxt(),
};
for (const [name, content] of Object.entries(files)) {
  writeFileSync(join(PUBLIC_DIR, name), content);
  console.log(`public/${name} généré`);
}
