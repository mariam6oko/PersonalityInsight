# Personality Lens

Site de publication d'articles MBTI / Objective Personality, en anglais.
Angular 22 (SSR + prérendu), Supabase (à venir), hébergé sur Vercel.

Conventions et règles de développement : voir [CLAUDE.md](CLAUDE.md).
Documentation détaillée : `docs/documentation-fonctionnelle.docx` et `docs/documentation-technique.docx`.

## Prérequis

- Node.js 24 et npm 11
- Navigateur Playwright pour les tests e2e : `npx playwright install chromium`

## Installation

```powershell
npm install
```

## Commandes

| Commande                                  | Rôle                                        |
| ----------------------------------------- | ------------------------------------------- |
| `npm start`                               | serveur de dev sur http://localhost:4200    |
| `npm run lint`                            | ESLint                                      |
| `npm run format` / `npm run format:check` | Prettier                                    |
| `npm test`                                | tests unitaires (Vitest) en mode watch      |
| `npm run test:ci`                         | tests unitaires une fois, avec couverture   |
| `npm run e2e`                             | tests de bout en bout (Playwright)          |
| `npm run build`                           | build de production avec prérendu (`dist/`) |

## Git

- Hooks Git (husky) : `lint-staged` avant chaque commit, `commitlint` sur le message
  (format Conventional Commits).
- CI GitHub Actions : `.github/workflows/ci.yml` (format, lint, tests, build, e2e).
