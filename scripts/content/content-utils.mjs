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

/**
 * Encadre la section « Key takeaways » (intertitre + liste) comme l'encadré « Key points »
 * du site : résumé autonome, facile à citer pour les moteurs de réponse IA.
 * La fin de la liste est trouvée en comptant les <ul> imbriqués (sous-listes).
 */
export function wrapKeyTakeaways(html) {
  const heading = /<h2>(Key (?:takeaways|points))<\/h2>\s*<ul>/i.exec(html);
  if (!heading) return html;

  const listStart = heading.index + heading[0].length - '<ul>'.length;
  const tags = /<(\/?)ul>/gi;
  tags.lastIndex = listStart;
  let depth = 0;
  for (let match = tags.exec(html); match; match = tags.exec(html)) {
    depth += match[1] ? -1 : 1;
    if (depth === 0) {
      const listEnd = match.index + match[0].length;
      return (
        html.slice(0, heading.index) +
        `<aside class="key-points"><h2>${heading[1]}</h2>` +
        html.slice(listStart, listEnd) +
        '</aside>' +
        html.slice(listEnd)
      );
    }
  }
  return html;
}

/** Minutes de lecture estimées (au moins 1). */
export function readingMinutes(markdown) {
  const words = markdown
    .replace(/!\[[^\]]*]\([^)]*\)/g, ' ')
    .replace(/[#>*_`~[\]()|-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}
