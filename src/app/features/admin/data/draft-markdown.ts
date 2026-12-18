import { ArticleDraft } from '../admin.model';

const DRAFT_IMAGE = /draft-image:([A-Za-z0-9-]+)/g;

/** Identifiants des images du brouillon réellement utilisées (corps + couverture). */
export function usedImageIds(draft: ArticleDraft): string[] {
  const ids = new Set([...draft.bodyMd.matchAll(DRAFT_IMAGE)].map((match) => match[1]));
  if (draft.cover?.kind === 'draft') ids.add(draft.cover.imageId);
  return [...ids];
}

/** Remplace chaque draft-image:<id> du Markdown par l'adresse donnée (ou le laisse tel quel). */
export function replaceDraftImages(
  markdown: string,
  resolve: (id: string) => string | null,
): string {
  return markdown.replace(DRAFT_IMAGE, (whole, id: string) => resolve(id) ?? whole);
}

/** Chemin d'une image dans le bucket : <année>/<slug>/<id>.<extension>. */
export function storagePath(year: number, slug: string, id: string, extension: string): string {
  return `${year}/${slug}/${id}.${extension}`;
}

/** Texte brut d'un Markdown (pour la suggestion de thèmes) : sans images ni balisage. */
export function plainText(markdown: string): string {
  return markdown
    .replace(/!\[[^\]]*]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)]\([^)]*\)/g, '$1')
    .replace(/[#>*_`~|-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
