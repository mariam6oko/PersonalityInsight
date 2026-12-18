---
name: site-seo
description: Où et comment le SEO et le GEO sont implémentés dans Personality Lens (site.config.ts, pages.ts, SeoTitleStrategy, générateur robots.txt / sitemap.xml / llms.txt, tests). À utiliser avec les skills globales seo et geo dès qu'on ajoute ou modifie une page, une route, un article ou les balises du <head> de ce site.
---

# SEO et GEO dans Personality Lens

Les règles générales sont dans les skills globales **`seo`** et **`geo`**. Ce fichier dit où
elles vivent dans ce projet et ce qui a été décidé.

## Où ça se passe

| Élément                                                                                                  | Fichier                                                                     |
| -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Nom, URL, langue du site ; choix sur les robots d'entraînement IA                                        | `src/app/core/seo/site.config.ts`                                           |
| Titre, description, type schema.org de chaque page fixe (source unique)                                  | `src/app/core/seo/pages.ts`                                                 |
| Balises posées à chaque navigation (titre, description, robots, canonical, Open Graph, Twitter, JSON-LD) | `src/app/core/seo/seo-title-strategy.ts`                                    |
| Pages prérendues / 404 rendue côté serveur                                                               | `src/app/app.routes.server.ts`                                              |
| `robots.txt`, `sitemap.xml`, `llms.txt` (générés dans `public/`, non versionnés)                         | `scripts/seo/generate-seo-files.mjs`, lancé par `prebuild` ou `npm run seo` |

`site.config.ts` et `pages.ts` restent en TypeScript « simple » (pas d'enum ni d'import) :
Node les exécute directement depuis le générateur.

## Ajouter une page fixe

1. Ajouter son entrée dans `PAGES` (`pages.ts`) : `path`, `title`, `label`, `description`, `schemaType`.
2. Déclarer la route avec `...seo('<path>')` dans `app.routes.ts`.
3. L'ajouter en `RenderMode.Prerender` dans `app.routes.server.ts`.
4. `pages.spec.ts` vérifie automatiquement : titre complet ≤ 60 caractères, description de
   120 à 160 caractères et unique, chemin en kebab-case.

## Articles

- Données figées au build par `scripts/content/build-content.mjs` (Supabase → `features/articles/data/generated/`).
- Titre, description, Open Graph `article`, `og:image` 1200 × 630, JSON-LD `BlogPosting` :
  resolvers de `features/articles/articles.resolvers.ts` → `data.seo` (`core/seo/page-seo.model.ts`),
  lu par `SeoTitleStrategy`.
- Prérendu : `getPrerenderParams` dans `app.routes.server.ts` (articles et pages de liste
  `/articles/page/N`) ; slug inconnu → 404 (statut posé par `NotFound`).
- Sitemap (avec `lastmod`) et `llms.txt` (section « Articles ») générés à partir de l'index figé.
- Slug en kebab-case dérivé du titre, figé après publication (contrainte SQL).
- Rédaction « citable » (skill `geo`) : réponse d'abord, intertitres en questions, sources liées,
  section « Key takeaways » en tête (mise en encadré automatiquement au build).

## Décisions prises

- Robots de recherche IA autorisés ; robots d'entraînement **autorisés** (`ALLOW_AI_TRAINING = true`,
  choix de Mariam) ; `/admin` interdit à tous.
- `SITE_URL` provisoire (`https://personality-lens.vercel.app`) : à remplacer par le vrai domaine,
  et l'ajouter à `NG_ALLOWED_HOSTS` dans Vercel.
- Reste à faire : image `og:image` par défaut 1200 × 630 px ; auteur des articles dans le JSON-LD
  (Organization provisoire).

## Vérifier

- `npm run build`, puis le HTML de `dist/personality-insight/browser/<page>/index.html`.
- Tests : `seo-title-strategy.spec.ts`, `pages.spec.ts`, `e2e/seo.spec.ts`.
