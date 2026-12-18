/** Longueur maximale d'un slug (même limite que la contrainte SQL). */
export const MAX_SLUG_LENGTH = 80;

/**
 * Adresse en kebab-case à partir d'un texte, comme la fonction SQL public.slugify :
 * « Why Your Manager Keeps Changing the Plan! » → why-your-manager-keeps-changing-the-plan.
 * Coupée entre deux mots si elle dépasse MAX_SLUG_LENGTH.
 */
export function slugify(text: string): string {
  const slug = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (slug.length <= MAX_SLUG_LENGTH) return slug;
  const cut = slug.slice(0, MAX_SLUG_LENGTH + 1);
  return cut.slice(0, cut.lastIndexOf('-') > 0 ? cut.lastIndexOf('-') : MAX_SLUG_LENGTH);
}

/** Vrai si le slug respecte la règle de la base. */
export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) && slug.length <= MAX_SLUG_LENGTH;
}
