# CLAUDE.md — Personality Lens (dossier PersonalityInsight)

Ce fichier complète `Projets-IA\CLAUDE.md`. Les règles Python du fichier parent (ruff, pytest, venv)
ne s'appliquent pas ici : ce projet est un front Angular / TypeScript.

## Le projet

Le site s'appelle **Personality Lens** (nom affiché, titres, balises SEO via `SITE_NAME`).
Le dossier et le paquet npm gardent le nom technique `PersonalityInsight` / `personality-insight`.

Site de publication des articles MBTI / Objective Personality rédigés avec la skill
`article-mbti-ops`. Les articles sont en anglais, le site aussi.

- **Pages** : Home, Articles (liste + page article), About me, How it's made, Behind the types (`/behind-the-types`), Sources,
  et un espace `/admin` (non listé dans le menu) pour écrire, importer et publier les articles.
  Plus tard : comptes lecteurs et commentaires.
- **Données : Supabase** (Postgres, authentification, stockage des illustrations, règles d'accès
  RLS). Pas de serveur à écrire. Les articles publiés sont lus **au build** par
  `scripts/content/build-content.mjs` et figés dans le site (aucune requête vers Supabase
  pendant la visite) ; seul l'espace admin (`src/app/features/admin/`) parle directement à
  Supabase, avec un client chargé à la demande (`src/app/core/supabase/`).
  Les visiteurs lisent les articles publiés ; seule l'admin écrit. La sécurité repose sur les
  règles RLS côté Supabase, le guard Angular n'est qu'un confort d'interface.
- **Référencement (SEO) indispensable** : les pages publiques sont prérendues au build (Angular,
  `outputMode: 'static'`), avec `<title>`, `meta description` et Open Graph. À chaque
  publication, l'admin déclenche (via une fonction serveur) le « deploy hook » Vercel qui
  régénère le site.
- **Hébergement** : Vercel, formule Hobby, **site statique** (pas de serveur Node) :
  `vercel.json` (réécriture de `/admin` vers `index.csr.html`, en-têtes), `404.html` produit
  par `scripts/build/finalize-static.mjs`. Prévisualisation par branche, production sur `main`.
- **Fonctions serveur** : Supabase Edge Functions (Deno) dans `supabase/functions/` —
  `publish-site` (deploy hook Vercel) et `suggest-topics` (thèmes proposés par Claude). Elles
  vérifient que l'appelante est admin ; leurs secrets (`VERCEL_DEPLOY_HOOK_URL`,
  `ANTHROPIC_API_KEY`) ne vivent que dans Supabase. Hors build Angular et hors ESLint.
- **Dépôt** : GitHub, CI avec GitHub Actions.
- **Documentation** : `docs/documentation-fonctionnelle.docx` et `docs/documentation-technique.docx`,
  à mettre à jour à chaque développement (règle du `CLAUDE.md` global).

## Structure cible

```
PersonalityInsight/
  .claude/              configuration Claude (hooks, skills, agents)
  .github/workflows/    CI GitHub Actions
  docs/                 documentation Word fonctionnelle et technique
  supabase/migrations/  schéma SQL et règles RLS, versionnés
  src/
    app/
      core/             services singletons, intercepteurs, configuration
      shared/           composants, pipes, directives réutilisables (présentation pure)
      features/         un dossier par fonctionnalité (articles, home, about…)
        <feature>/
          pages/        composants routés (« smart » : récupèrent les données)
          components/   composants de présentation propres à la fonctionnalité
          <feature>.routes.ts
      app.config.ts     providers de l'application
      app.routes.ts     routes racines (chargement différé des features)
    styles/             variables (design tokens), mixins, styles globaux
  e2e/                  tests de bout en bout (Playwright)
  public/               fichiers statiques (favicon, images)
```

Les tests unitaires restent à côté du code testé (`*.spec.ts`), c'est la convention Angular.
Le dossier `e2e/` contient les tests de bout en bout.

## Conventions Angular

Utiliser la dernière version stable d'Angular et ses API modernes :

- **Composants standalone uniquement** : aucun `NgModule`.
- **Signals** pour l'état : `signal()`, `computed()`, `effect()` avec parcimonie ;
  `input()`, `output()`, `model()` plutôt que `@Input()` / `@Output()`.
- **Application zoneless** et `ChangeDetectionStrategy.OnPush` sur chaque composant.
- **Injection avec `inject()`**, pas par le constructeur.
- **Nouveau control flow** dans les templates : `@if`, `@for` (avec `track`), `@switch`, `@defer`.
- **Routes en chargement différé** : `loadComponent` / `loadChildren` par feature.
- **Séparation stricte** : composants « page » (données, routing) / composants de présentation
  (entrées → affichage → sorties, sans service injecté). Un composant = une responsabilité.
- Un composant par dossier : `article-card.ts` (classe `ArticleCard`, sans suffixe `Component` : convention Angular 20+), `.html`, `.scss`, `.spec.ts`. Pas de template ni
  de style inline, sauf composant de quelques lignes.
- Pas de logique dans les templates : passer par `computed()` ou des pipes purs.
- Services : `providedIn: 'root'` sauf besoin de portée locale.
- Images avec `NgOptimizedImage`. Accessibilité : niveau WCAG AA, HTML sémantique,
  navigation au clavier.

## TypeScript / ECMAScript

- `strict: true` et options strictes d'Angular (`strictTemplates`, etc.) activées.
- Syntaxe ES2022+ : modules ES, `const` / `let`, fonctions fléchées, `?.`, `??`, déstructuration.
- Interdits : `any` (utiliser `unknown` puis affiner), `var`, `// @ts-ignore`, export par défaut.
- `readonly` dès que possible ; types et interfaces dans des fichiers `*.model.ts`.
- Nommage : fichiers en kebab-case, classes et types en PascalCase, variables et fonctions en
  camelCase, constantes globales en UPPER_SNAKE_CASE.
- Code en anglais ; commentaires et documentation en français.

## Styles

- Direction visuelle « Éditorial sobre » : suivre la skill projet `design` (méthode et checklist :
  skill globale `design-review`) (papier, titres à l'encre sarcelle, bandeau et thèmes en
  pastel, une seule couleur d'accent interactive, Newsreader + Source Sans 3 auto-hébergées).

- SCSS. Design tokens (couleurs, espacements, typographie) en variables CSS dans `src/styles/`.
- Mobile-first. Pas de `!important`, pas de `::ng-deep`.

## Tests

- **Unitaires** : Vitest (lanceur par défaut d'Angular) avec `TestBed`. Couverture visée : 80 %.
- **Bout en bout** : Playwright, dans `e2e/`.
- Toute nouvelle fonctionnalité ou correction de bug arrive avec ses tests.
- Pour écrire un test, suivre la skill globale `angular-tests`.

## Qualité

- ESLint (`angular-eslint`) et Prettier. Les hooks Claude les lancent après chaque modification
  de fichier (voir plus bas).
- Hooks Git (husky + lint-staged + commitlint) : lint et format des fichiers indexés, contrôle du
  message de commit.

## Git et commits

- Une branche par fonctionnalité : `feat/<sujet>`, `fix/<sujet>`, `chore/<sujet>`.
  Jamais de commit direct sur `main`.
- Messages au format **Conventional Commits**, en anglais :
  `type(scope): description à l'impératif` — types : `feat`, `fix`, `docs`, `style`,
  `refactor`, `test`, `chore`, `ci`, `perf`, `build`.
- Petits commits cohérents : un commit = un changement logique.
- Claude ne commite et ne pousse que sur demande. Avant un commit : lint et tests verts.
- Jamais de `--no-verify`, jamais de `push --force` sur `main`.
- Ne jamais commiter : `.env*` (sauf `.env.example`), `node_modules/`, `dist/`, `.angular/`,
  `coverage/`, `.vercel/`, `.claude/settings.local.json`.

## Configuration et secrets

- Côté front, seules l'URL Supabase et la clé publique (`SUPABASE_PUBLISHABLE_KEY`, ex-clé `anon`)
  sont utilisées : elles sont publiques par nature, la protection vient des règles RLS.
- La clé secrète de Supabase (`sb_secret_…`, ex-`service_role`) et le jeton Vercel ne vont
  **jamais** dans le code du front : uniquement dans les variables d'environnement de Vercel ou
  de GitHub Actions.
- Le bouton « Publish » de l'admin n'appelle **pas** le deploy hook Vercel depuis le navigateur
  (son URL est secrète) : il passe par la fonction serveur `publish-site`, qui vérifie que
  l'utilisatrice est administratrice.
- Valeurs locales dans `.env` (non versionné) ; les variables attendues sont listées dans le
  README.
- Toute modification du schéma passe par un fichier SQL dans `supabase/migrations/`.
- URL, nom du site et métadonnées des pages : `src/app/core/seo/site.config.ts` et `pages.ts`
  (source unique). `SITE_URL` est provisoire tant que le domaine n'est pas choisi.
- Écritures en base depuis l'admin : fonction SQL `save_article()` (une transaction, droits de
  l'appelante, donc RLS). Les images importées vont dans le bucket `illustrations` sous
  `<année>/<slug>/<n>.<ext>`.

## CI/CD

- GitHub Actions, sur chaque branche et pull request : `install → lint → test:ci → build → e2e`.
- Déploiement par l'intégration Git de Vercel : une prévisualisation par branche,
  la production à chaque fusion sur `main`.
- Les secrets (jetons Vercel, etc.) sont dans les variables de la CI, jamais dans le dépôt.

## Commandes

À confirmer après la création du projet Angular :

| Commande          | Rôle                                                                 |
| ----------------- | -------------------------------------------------------------------- |
| `npm start`       | serveur de dev (http://localhost:4200)                               |
| `npm run lint`    | ESLint                                                               |
| `npm run format`  | Prettier                                                             |
| `npm test`        | tests unitaires en mode watch                                        |
| `npm run test:ci` | tests unitaires une fois, avec couverture (utilisé par le hook Stop) |
| `npm run e2e`     | tests Playwright                                                     |
| `npm run build`   | build statique avec prérendu (+ `404.html` via `postbuild`)          |

## Outillage Claude de ce projet

- **Hooks** (`.claude/settings.json`, scripts dans `.claude/hooks/`) :
  - `guard.mjs` (avant un outil) : bloque l'écriture dans les `.env` et les commandes Git dangereuses.
  - `format.mjs` (après Edit/Write) : Prettier puis ESLint `--fix` sur le fichier modifié ;
    renvoie les erreurs restantes à Claude.
  - `test-on-stop.mjs` (fin de tour) : lance `npm run test:ci` si du code source a changé ;
    si les tests échouent, Claude reprend la main pour corriger.
- **Skills du projet** (`.claude/skills/`) :
  - `design` : direction visuelle « Éditorial sobre » (palette, polices, composants) ;
  - `site-seo` : où vivent SEO et GEO dans le code, décisions prises.
- **Skills globales** (`C:\Users\maria\.claude\skills\`, tous projets) : `angular-tests`,
  `seo`, `geo`, `design-review` (méthode et checklist P0–P3), `documentation-word`.
- **Agent** `code-reviewer` : relecture du code modifié selon ce fichier.

## Avant de terminer une tâche

1. `npm run lint` et `npm run test:ci` passent.
2. `npm run build` passe si la configuration, les routes ou le prérendu ont changé.
3. Pour un changement non trivial, faire relire par l'agent `code-reviewer`.
4. Mettre à jour `docs/documentation-fonctionnelle.docx` et `docs/documentation-technique.docx`.
5. Mettre à jour le `README.md` si l'installation ou le comportement change.
