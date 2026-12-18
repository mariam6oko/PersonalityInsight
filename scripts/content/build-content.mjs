// Fige les articles publiés dans le site, au build.
//
// 1. Lit les articles publiés dans Supabase (clé publique : RLS ne laisse voir que le publié).
// 2. Convertit leur Markdown en HTML.
// 3. Copie leurs illustrations dans public/content/illustrations/ (WebP redimensionné + variante
//    1200 × 630 pour le partage) : les visiteurs ne téléchargent jamais d'image depuis Supabase.
// 4. Écrit src/app/features/articles/data/generated/ : un index (résumés) + un module par article,
//    chargé à la demande par Angular.
//
// Source des données :
//   - Supabase si SUPABASE_URL et SUPABASE_PUBLISHABLE_KEY sont définies (.env ou variables Vercel) ;
//   - sinon, ou avec --fixtures / CONTENT_SOURCE=fixtures, des articles d'exemple (scripts/content/fixtures.mjs).
//   Sur Vercel, l'absence des variables Supabase est une erreur : on ne publie jamais les exemples.
//
// Lancé par les scripts npm prestart, prebuild et pretest ; à la main : npm run content.
import { createClient } from '@supabase/supabase-js';
import { Marked } from 'marked';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';
import sharp from 'sharp';
import {
  BUCKET,
  assertSafePath,
  assertSafeSlug,
  bucketPathOf,
  escapeHtml,
  outputPaths,
  readingMinutes,
  wrapKeyTakeaways,
} from './content-utils.mjs';
import { FIXTURE_ARTICLES, fixtureImage } from './fixtures.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const GENERATED_DIR = join(ROOT, 'src', 'app', 'features', 'articles', 'data', 'generated');
const IMAGES_DIR = join(ROOT, 'public', 'content', 'illustrations');
const IMAGES_URL = '/content/illustrations';
const SUPABASE_CONFIG_FILE = join(
  ROOT,
  'src',
  'app',
  'core',
  'supabase',
  'supabase-config.generated.ts',
);
/** Adresse Supabase fictive des articles d'exemple (interceptée par les tests e2e). */
const FIXTURE_SUPABASE_URL = 'https://fixtures.supabase.test';

/** Largeur maximale des illustrations servies (px). */
const MAX_IMAGE_WIDTH = 1600;
/** Format des images de partage Open Graph. */
const SHARE_SIZE = { width: 1200, height: 630 };

const HEADER =
  '// Fichier généré par scripts/content/build-content.mjs — ne pas modifier à la main.\n';

// ---------------------------------------------------------------------------
// Source des données
// ---------------------------------------------------------------------------

/** Charge .env s'il existe (sans écraser les variables déjà définies, ex. sur Vercel). */
function loadEnv() {
  const file = join(ROOT, '.env');
  if (!existsSync(file)) return;
  // Retire l'éventuel BOM ajouté par certains éditeurs Windows, que Node ne gère pas.
  const values = parseEnv(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
  for (const [name, value] of Object.entries(values)) process.env[name] ??= value;
}

function chooseSource() {
  const forced = process.argv.includes('--fixtures') || process.env.CONTENT_SOURCE === 'fixtures';
  if (forced) return { kind: 'fixtures' };

  const url = process.env.SUPABASE_URL?.replace(/\/+$/, '');
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (url && key) return { kind: 'supabase', url, key };

  if (process.env.VERCEL) {
    throw new Error(
      'SUPABASE_URL et SUPABASE_PUBLISHABLE_KEY manquent dans les variables Vercel : build arrêté.',
    );
  }
  const missing = ['SUPABASE_URL', 'SUPABASE_PUBLISHABLE_KEY'].filter((name) => !process.env[name]);
  console.warn(`⚠ ${missing.join(' et ')} absente(s) : articles d’exemple utilisés (fixtures).`);
  return { kind: 'fixtures' };
}

/** Lignes d'articles publiés, au format de la base. */
async function fetchRows(source) {
  if (source.kind === 'fixtures') return FIXTURE_ARTICLES;

  const supabase = createClient(source.url, source.key, { auth: { persistSession: false } });
  const { data, error } = await supabase
    .from('articles')
    .select(
      'slug, title, description, body_md, cover_image_path, cover_image_alt, published_at, updated_at, article_tags(position, tags(slug, name, color))',
    )
    .eq('status', 'published')
    .lte('published_at', new Date().toISOString())
    .order('published_at', { ascending: false });

  if (error) throw new Error(`Lecture des articles dans Supabase impossible : ${error.message}`);
  return data;
}

/** Contenu brut d'une illustration du bucket. */
async function fetchImage(source, path) {
  if (source.kind === 'fixtures') return fixtureImage(path);

  const response = await fetch(
    `${source.url}/storage/v1/object/public/${BUCKET}/${encodeURI(path)}`,
  );
  if (!response.ok) {
    throw new Error(`Illustration introuvable dans Supabase : ${path} (${response.status})`);
  }
  return Buffer.from(await response.arrayBuffer());
}

// ---------------------------------------------------------------------------
// Illustrations
// ---------------------------------------------------------------------------

/**
 * Copie une illustration dans le site : WebP limité à MAX_IMAGE_WIDTH, et si demandé
 * une variante JPEG 1200 × 630 recadrée pour le partage. Résultat mis en cache par chemin.
 */
function createImageProcessor(source) {
  const cache = new Map();

  return (path, { share = false } = {}) => {
    assertSafePath(path);
    const key = `${path}|${share}`;
    if (!cache.has(key)) cache.set(key, processImage(source, path, share));
    return cache.get(key);
  };
}

async function processImage(source, path, share) {
  const input = await fetchImage(source, path);
  const { webp: webpPath, share: sharePath } = outputPaths(path);
  mkdirSync(join(IMAGES_DIR, dirname(path)), { recursive: true });

  const info = await sharp(input)
    .rotate()
    .resize({ width: MAX_IMAGE_WIDTH, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(join(IMAGES_DIR, webpPath));

  let shareSrc = '';
  if (share) {
    await sharp(input)
      .rotate()
      .resize({ ...SHARE_SIZE, fit: 'cover' })
      .jpeg({ quality: 82, mozjpeg: true })
      .toFile(join(IMAGES_DIR, sharePath));
    shareSrc = `${IMAGES_URL}/${sharePath}`;
  }

  return { src: `${IMAGES_URL}/${webpPath}`, width: info.width, height: info.height, shareSrc };
}

// ---------------------------------------------------------------------------
// Markdown
// ---------------------------------------------------------------------------

/** Convertit le Markdown en HTML, en remplaçant les images du bucket par leur copie locale. */
async function renderMarkdown(markdown, source, processImg) {
  const lexer = new Marked();
  const images = new Map();
  lexer.walkTokens(lexer.lexer(markdown), (token) => {
    if (token.type !== 'image') return;
    const path = bucketPathOf(token.href, source.kind === 'supabase' ? source.url : null);
    if (path) images.set(token.href, path);
  });

  const local = new Map();
  for (const [href, path] of images) local.set(href, await processImg(path));

  const marked = new Marked({
    gfm: true,
    renderer: {
      // Le titre de la page est le seul <h1> : un « # Titre » du corps devient un <h2>.
      heading({ tokens, depth }) {
        const level = Math.max(2, depth);
        return `<h${level}>${this.parser.parseInline(tokens)}</h${level}>\n`;
      },
      image({ href, title, text }) {
        const image = local.get(href);
        // Pas de loading="lazy" : l’assainisseur d’Angular le retirerait de [innerHTML].
        const attrs = [
          `src="${escapeHtml(image ? image.src : href)}"`,
          `alt="${escapeHtml(text)}"`,
          ...(image ? [`width="${image.width}"`, `height="${image.height}"`] : []),
          ...(title ? [`title="${escapeHtml(title)}"`] : []),
        ];
        return `<img ${attrs.join(' ')}>`;
      },
    },
  });
  return wrapKeyTakeaways(await marked.parse(markdown));
}

// ---------------------------------------------------------------------------
// Assemblage
// ---------------------------------------------------------------------------

async function toArticle(row, source, processImg) {
  const cover = row.cover_image_path
    ? {
        ...(await processImg(row.cover_image_path, { share: true })),
        alt: row.cover_image_alt ?? '',
      }
    : null;

  // Ordre du document (position) : le premier thème est le thème principal.
  const tags = [...(row.article_tags ?? [])]
    .filter((link) => link.tags)
    .sort((a, b) => (a.position ?? 0) - (b.position ?? 0) || a.tags.name.localeCompare(b.tags.name))
    .map(({ tags: { slug, name, color } }) => ({ slug, name, ...(color ? { color } : {}) }));

  return {
    slug: assertSafeSlug(row.slug),
    title: row.title,
    description: row.description,
    publishedAt: new Date(row.published_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
    readingMinutes: readingMinutes(row.body_md),
    tags,
    cover: cover && {
      src: cover.src,
      alt: cover.alt,
      width: cover.width,
      height: cover.height,
      shareSrc: cover.shareSrc,
    },
    bodyHtml: await renderMarkdown(row.body_md, source, processImg),
  };
}

function writeGenerated(articles) {
  rmSync(GENERATED_DIR, { recursive: true, force: true });
  mkdirSync(join(GENERATED_DIR, 'articles'), { recursive: true });

  for (const article of articles) {
    writeFileSync(
      join(GENERATED_DIR, 'articles', `${article.slug}.ts`),
      `${HEADER}import type { Article } from '../../../article.model';\n\n` +
        `export const ARTICLE: Article = ${JSON.stringify(article, null, 2)};\n`,
    );
  }

  const summaries = articles.map(({ bodyHtml, ...summary }) => summary);
  const loaders = articles
    .map((a) => `  '${a.slug}': () => import('./articles/${a.slug}'),`)
    .join('\n');
  writeFileSync(
    join(GENERATED_DIR, 'article-index.ts'),
    `${HEADER}import type { ArticleLoader, ArticleSummary } from '../../article.model';\n\n` +
      `/** Articles publiés, du plus récent au plus ancien. */\n` +
      `export const ARTICLE_SUMMARIES: readonly ArticleSummary[] = ${JSON.stringify(summaries, null, 2)};\n\n` +
      `/** Corps des articles, chargés à la demande (un fichier JS par article). */\n` +
      `export const ARTICLE_LOADERS: Readonly<Record<string, ArticleLoader>> = {\n${loaders}\n};\n`,
  );
}

/**
 * Configuration Supabase du navigateur (espace admin) : URL et clé publique, publiques par nature
 * (la protection vient des règles RLS). Avec les articles d'exemple, une adresse fictive que les
 * tests de bout en bout interceptent.
 */
function writeSupabaseConfig(source) {
  const config =
    source.kind === 'supabase'
      ? { url: source.url, publishableKey: source.key }
      : { url: FIXTURE_SUPABASE_URL, publishableKey: 'sb_publishable_fixture' };
  mkdirSync(dirname(SUPABASE_CONFIG_FILE), { recursive: true });
  writeFileSync(
    SUPABASE_CONFIG_FILE,
    `${HEADER}import type { SupabaseConfig } from './supabase-config.model';

` +
      `export const SUPABASE_CONFIG: SupabaseConfig = ${JSON.stringify(config, null, 2)};
`,
  );
}

async function main() {
  loadEnv();
  const source = chooseSource();
  writeSupabaseConfig(source);
  const rows = await fetchRows(source);

  rmSync(IMAGES_DIR, { recursive: true, force: true });
  const processImg = createImageProcessor(source);
  const articles = [];
  for (const row of rows) articles.push(await toArticle(row, source, processImg));
  articles.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  writeGenerated(articles);
  console.log(
    `${articles.length} article(s) publié(s) figé(s) depuis ${source.kind === 'supabase' ? 'Supabase' : 'les exemples'}.`,
  );
}

main().catch((error) => {
  console.error(`✖ ${error.message}`);
  process.exit(1);
});
