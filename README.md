# Personality Lens

Site de publication d'articles MBTI / Objective Personality, en anglais.
Angular 22 (SSR + prérendu), Supabase (formule gratuite), hébergé sur Vercel.

Conventions et règles de développement : voir [CLAUDE.md](CLAUDE.md).
Documentation détaillée : `docs/documentation-fonctionnelle.docx` et `docs/documentation-technique.docx`.

## Prérequis

- Node.js 24 et npm 11
- Navigateur Playwright pour les tests e2e : `npx playwright install chromium`

## Installation

```powershell
npm install
```

### Configuration Supabase

1. Créer le fichier `.env` à la racine (jamais commité) :

   ```
   SUPABASE_URL=https://xxxxxxxx.supabase.co
   SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxxxxxxxxxx
   ```

   Valeurs dans Supabase → Project Settings → API Keys. Prendre la **publishable key**,
   jamais la secret key. Sans `.env`, le site utilise des articles d'exemple.

2. Créer le schéma : Supabase → SQL Editor → coller puis Run, **un fichier à la fois, dans
   l'ordre**, chaque fichier de `supabase/migrations/` (`20261218120000_articles.sql`, puis
   `20261218130000_tag_colors.sql`…).
3. Dans Authentication : désactiver les inscriptions publiques, créer son compte, puis
   l'autoriser à écrire :
   `insert into public.admins (user_id) values ('<uuid du compte>');`
4. Mêmes variables dans Vercel (Environment Variables) et dans les secrets GitHub Actions
   (workflow `supabase-keepalive.yml`, qui évite la mise en pause du projet gratuit).

Le workflow planifié est désactivé par GitHub après 60 jours sans activité sur le dépôt :
le réactiver alors dans l'onglet Actions.

Les articles publiés sont lus **au build** (`npm run content`, lancé automatiquement par
`npm start`, `npm run build` et les tests) puis figés dans le site : les visiteurs
n'interrogent jamais Supabase. `npm test` et `npm run test:ci` figent au contraire les
articles d'exemple : relancer `npm run content` (ou `npm start`) pour revenir aux vrais articles.

### Fonctions serveur (Supabase Edge Functions)

Deux fonctions, dans `supabase/functions/`, appelées par l'espace admin :

- `publish-site` : relance la construction du site sur Vercel (deploy hook) ;
- `suggest-topics` : propose des thèmes avec Claude quand un article n'en indique pas.

1. Secrets (Supabase → Edge Functions → Secrets) : `VERCEL_DEPLOY_HOOK_URL` (Vercel → Settings →
   Git → Deploy Hooks, branche `main`) et `ANTHROPIC_API_KEY` (Console Anthropic, API Keys).
2. Déploiement :

   ```powershell
   npx supabase login
   npx supabase functions deploy publish-site --project-ref <ref> --use-api
   npx supabase functions deploy suggest-topics --project-ref <ref> --use-api
   ```

   `<ref>` : l'identifiant du projet, au début de `SUPABASE_URL` (`https://<ref>.supabase.co`).

### Hébergement (Vercel)

Site **statique** (`outputMode: 'static'`) : Vercel sert `dist/personality-insight/browser`
(réglages dans `vercel.json`). Importer le dépôt GitHub dans Vercel, ajouter `SUPABASE_URL` et
`SUPABASE_PUBLISHABLE_KEY` dans Environment Variables, puis créer le deploy hook ci-dessus.

## Espace admin

`/admin` (absent du menu, non indexé) : se connecter, **déposer un fichier Word ou PDF**, vérifier
l'aperçu, cliquer sur **Publish**. Le site est reconstruit et l'article en ligne environ deux
minutes plus tard.

- Word (`.docx`, conseillé) : titre et sous-titre (styles Word ou lignes « Title: » /
  « Subtitle: »), intertitres, listes, gras et images sont repris ; la première image devient la
  couverture. La ligne « Tags: … » donne les thèmes (tags trop généraux comme MBTI ou Psychology
  ignorés) ; sans thème exploitable, Claude en propose.
- PDF : seul le texte est repris.

## Commandes

| Commande                                  | Rôle                                        |
| ----------------------------------------- | ------------------------------------------- |
| `npm start`                               | serveur de dev sur http://localhost:4200    |
| `npm run content`                         | fige les articles publiés (Supabase)        |
| `npm run content:fixtures`                | fige les articles d'exemple                 |
| `npm run lint`                            | ESLint                                      |
| `npm run format` / `npm run format:check` | Prettier                                    |
| `npm test`                                | tests unitaires (Vitest) en mode watch      |
| `npm run test:ci`                         | tests unitaires une fois, avec couverture   |
| `npm run e2e`                             | tests de bout en bout (Playwright)          |
| `npm run build`                           | build de production avec prérendu (`dist/`) |

## Git

- Hooks Git (husky) : `lint-staged` avant chaque commit, `commitlint` sur le message
  (format Conventional Commits).
- CI GitHub Actions : `.github/workflows/ci.yml` (format, lint, tests, build, e2e) ;
  `.github/workflows/supabase-keepalive.yml` (garde le projet Supabase actif).
