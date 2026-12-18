/**
 * Données SEO calculées pour une page dynamique (article, page de liste…), fournies par un
 * resolver sous la clé `data.seo` de la route. Elles complètent ou remplacent `data.description`
 * et `data.schemaType` des pages fixes.
 */
export interface PageSeo {
  readonly description?: string;
  /** Type schema.org de la page (ex. BlogPosting). */
  readonly schemaType?: string;
  /** Type Open Graph : « website » par défaut, « article » pour un article. */
  readonly ogType?: 'website' | 'article';
  /** Image de partage (chemin du site ou URL absolue), idéalement 1200 × 630 px. */
  readonly image?: string;
  /** Texte alternatif de l'image de partage (og:image:alt). */
  readonly imageAlt?: string;
  /** Dates ISO 8601 (Open Graph article:published_time / modified_time). */
  readonly publishedTime?: string;
  readonly modifiedTime?: string;
  /** Propriétés schema.org ajoutées au nœud de la page dans le JSON-LD. */
  readonly structuredData?: Readonly<Record<string, unknown>>;
}
