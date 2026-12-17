/** Référence citée sur le site (livre, article scientifique, site, vidéo…). */
export interface Source {
  readonly title: string;
  readonly url: string;
  /** Auteur(s), éditeur ou média, avec l'année si utile. */
  readonly by?: string;
  /** Une phrase sur ce que la source apporte. */
  readonly note?: string;
}
