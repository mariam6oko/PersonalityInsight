// Métadonnées SEO des pages fixes : utilisées par les routes (app.routes.ts) et par le
// générateur de sitemap.xml / llms.txt. TypeScript « simple » (exécutable par Node).

export interface PageMeta {
  /** Chemin sans « / » initial ('' pour l'accueil). */
  readonly path: string;
  /** Titre de l'onglet (sans le nom du site) ; vide pour l'accueil. */
  readonly title: string;
  /** Libellé lisible, pour llms.txt. */
  readonly label: string;
  readonly description: string;
  /** Type schema.org de la page (JSON-LD). */
  readonly schemaType: string;
}

export const PAGES: readonly PageMeta[] = [
  {
    path: '',
    title: '',
    label: 'Home',
    description:
      'Everyday problems explained through MBTI and Objective Personality, written by a human editor-in-chief with the help of AI.',
    schemaType: 'WebPage',
  },
  {
    path: 'articles',
    title: 'Articles',
    label: 'Articles',
    description:
      'All Personality Lens articles: everyday problems at work, at home and between friends, explained through MBTI and Objective Personality.',
    schemaType: 'CollectionPage',
  },
  {
    path: 'about',
    title: 'About me',
    label: 'About me',
    description:
      'Meet the editor-in-chief: a full-stack developer with a bioinformatics background, writing about personality types, AI and everyday life.',
    schemaType: 'AboutPage',
  },
  {
    path: 'how-its-made',
    title: "How it's made",
    label: "How it's made",
    description:
      'How each article is made: a human editor-in-chief sets the topic and approves every word, Claude writes the first draft, ChatGPT reviews it.',
    schemaType: 'WebPage',
  },
  {
    path: 'behind-the-types',
    title: 'Behind personality types',
    label: 'Behind personality types',
    description:
      'Where personality types come from (Carl Jung, the MBTI, Objective Personality) and what scientific research says about their validity.',
    schemaType: 'WebPage',
  },
  {
    path: 'sources',
    title: 'Sources',
    label: 'Sources',
    description:
      "The references behind every article: the Objective Personality system, its website and YouTube channel, and Carl Jung's Psychological Types.",
    schemaType: 'WebPage',
  },
];

/** Métadonnées d'une page fixe ; erreur immédiate si le chemin n'existe pas. */
export function pageMeta(path: string): PageMeta {
  const meta = PAGES.find((page) => page.path === path);
  if (!meta) throw new Error(`Page inconnue dans pages.ts : "${path}"`);
  return meta;
}
