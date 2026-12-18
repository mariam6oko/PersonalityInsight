// Fonctions pures du script build-content.mjs, isolées pour être testées
// (content-utils.test.mjs, lancé par npm run test:scripts).

export const BUCKET = 'illustrations';
/** Vitesse de lecture retenue pour le temps de lecture (mots par minute). */
const WORDS_PER_MINUTE = 230;

/** Même règle que la contrainte SQL sur articles.slug et tags.slug. */
const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/**
 * Vérifie un slug avant de s'en servir comme nom de fichier et dans le code généré
 * (défense en profondeur : la base l'impose déjà).
 */
export function assertSafeSlug(slug) {
  if (typeof slug !== 'string' || !SLUG_PATTERN.test(slug) || slug.length > 80) {
    throw new Error(`Slug refusé : ${slug}`);
  }
  return slug;
}

/** Chemin de bucket sûr : relatif, sans « .. », caractères simples uniquement. */
export function assertSafePath(path) {
  if (
    typeof path !== 'string' ||
    !/^[A-Za-z0-9_-][A-Za-z0-9_./-]*$/.test(path) ||
    path.split('/').some((part) => part === '..' || part === '.' || part === '')
  ) {
    throw new Error(`Chemin d'illustration refusé : ${path}`);
  }
  return path;
}

/**
 * Chemin de bucket d'une image du Markdown, ou null si l'image est externe.
 * Acceptés : URL publique Supabase du bucket, ou chemin relatif (ex. 2026/schema.png).
 * @param {string} href
 * @param {string | null} supabaseUrl URL du projet, null pour les articles d'exemple
 */
export function bucketPathOf(href, supabaseUrl) {
  if (supabaseUrl) {
    const prefix = `${supabaseUrl}/storage/v1/object/public/${BUCKET}/`;
    if (href.startsWith(prefix)) return decodeURIComponent(href.slice(prefix.length));
  }
  return /^[a-z][a-z0-9+.-]*:|^\/\//i.test(href) || href.startsWith('/') ? null : href;
}

/**
 * Chemins des copies d'une illustration dans le site. L'extension d'origine est gardée dans le
 * nom (a.png → a.png.webp) : a.png et a.jpg ne s'écrasent pas l'un l'autre.
 */
export function outputPaths(path) {
  return { webp: `${path}.webp`, share: `${path}-share.jpg` };
}

export const escapeHtml = (text) =>
  String(text).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );

// Partagé avec l'aperçu de l'admin (Angular) : une seule implémentation.
export { wrapKeyTakeaways } from '../../src/app/shared/markdown/key-takeaways.ts';

/** Minutes de lecture estimées (au moins 1). */
export function readingMinutes(markdown) {
  const words = markdown
    .replace(/!\[[^\]]*]\([^)]*\)/g, ' ')
    .replace(/[#>*_`~[\]()|-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}
