// Modèles des articles tels que le site les affiche.
// Les données sont produites au build par scripts/content/build-content.mjs (lecture de Supabase),
// puis figées dans src/app/features/articles/data/generated/.
import { TopicColor } from './topic-color';

/** Thème d'un article (work, family…). */
export interface ArticleTag {
  readonly slug: string;
  readonly name: string;
  /** Pastel attribué par la base à la création du thème (migration tag_colors). */
  readonly color?: TopicColor;
}

/** Image copiée dans le site au build, avec ses dimensions réelles. */
export interface ArticleImage {
  /** Chemin servi par le site, ex. /content/illustrations/2026/cover.webp. */
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  /** Variante 1200 × 630 px pour le partage (Open Graph). */
  readonly shareSrc: string;
}

/** Ce qu'il faut pour lister un article (liste, accueil, sitemap). */
export interface ArticleSummary {
  readonly slug: string;
  readonly title: string;
  readonly description: string;
  /** Dates ISO 8601. */
  readonly publishedAt: string;
  readonly updatedAt: string;
  readonly readingMinutes: number;
  readonly tags: readonly ArticleTag[];
  readonly cover: ArticleImage | null;
}

/** Article complet : résumé + corps déjà converti en HTML au build. */
export interface Article extends ArticleSummary {
  readonly bodyHtml: string;
}

/** Charge à la demande le module généré d'un article (un fichier JS par article). */
export type ArticleLoader = () => Promise<{ readonly ARTICLE: Article }>;

/** Une page de la liste des articles. */
export interface ArticleListPage {
  /** Numéro de la page, à partir de 1. */
  readonly page: number;
  readonly totalPages: number;
  readonly articles: readonly ArticleSummary[];
}

/** Critère de recherche choisi dans la liste déroulante. */
export type ArticleFilterField = 'title' | 'topic';

/** Filtre de la liste : un critère (titre ou thème) et la valeur saisie. */
export interface ArticleFilter {
  readonly field: ArticleFilterField;
  readonly value: string;
}
