// Modèles de l'espace admin : brouillon d'article issu d'un import, avant publication.

/** Image extraite d'un document, pas encore envoyée dans le bucket. */
export interface DraftImage {
  /** Référence utilisée dans le Markdown du brouillon : draft-image:<id>. */
  readonly id: string;
  readonly blob: Blob;
  /** Extension du fichier (png, jpg…). */
  readonly extension: string;
}

/** Couverture : une image du brouillon (id) ou un fichier déjà dans le bucket (path). */
export type DraftCover =
  | { readonly kind: 'draft'; readonly imageId: string; readonly alt: string }
  | { readonly kind: 'stored'; readonly path: string; readonly alt: string };

/** Article en cours d'import ou de modification dans l'admin. */
export interface ArticleDraft {
  readonly slug: string;
  readonly title: string;
  readonly description: string;
  /** Corps en Markdown ; images : draft-image:<id> ou chemin du bucket (2026/slug/1.png). */
  readonly bodyMd: string;
  /** Thèmes dans l'ordre (le premier est le thème principal). */
  readonly topics: readonly string[];
  readonly cover: DraftCover | null;
  readonly images: readonly DraftImage[];
  /** Slug de l'article existant que l'on modifie, sinon null. */
  readonly previousSlug: string | null;
  /** Vrai si l'article a déjà été publié (son adresse ne peut plus changer). */
  readonly alreadyPublished: boolean;
  /** Remarques de l'import à montrer à l'admin. */
  readonly notes: readonly string[];
}

/** Résultat brut d'un import, avant analyse : titre et sous-titre si le document les marque. */
export interface ImportedDocument {
  readonly markdown: string;
  readonly title: string | null;
  readonly subtitle: string | null;
  readonly images: readonly DraftImage[];
  readonly notes: readonly string[];
}

/** Ligne de la liste des articles du tableau de bord. */
export interface AdminArticleRow {
  readonly slug: string;
  readonly title: string;
  readonly status: 'draft' | 'published';
  readonly publishedAt: string | null;
  readonly updatedAt: string;
}

/** Résultat d'une publication. */
export interface PublishResult {
  /** Vrai si la reconstruction du site a été lancée sur Vercel. */
  readonly rebuildStarted: boolean;
  /** Message à montrer si la reconstruction n'a pas pu être lancée. */
  readonly rebuildError: string | null;
}

/** Article tel que lu dans Supabase par l'admin. */
export interface ArticleRecord {
  slug: string;
  title: string;
  description: string;
  body_md: string;
  cover_image_path: string | null;
  cover_image_alt: string | null;
  status: 'draft' | 'published';
  published_at: string | null;
  updated_at: string;
  article_tags: { position: number; tags: { name: string } | null }[];
}

/** Champ du formulaire d'aperçu (form : erreur générale, sans champ). */
export type DraftField = 'title' | 'description' | 'slug' | 'cover-alt' | 'body' | 'form';

/** Problème à corriger avant d'enregistrer. */
export interface FieldError {
  readonly field: DraftField;
  readonly message: string;
}
