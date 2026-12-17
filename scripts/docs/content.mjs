// Contenu des deux documentations Word. À mettre à jour à chaque développement :
// 1. ajouter une entrée à `history` (version, date, changements) ;
// 2. modifier les sections concernées ;
// 3. lancer `npm run docs`.
//
// Blocs disponibles : h1, h2, p, ul (items), code (lines), table (headers, rows, widths).
// Dans le texte : **gras** et `code`.

/** Nom affiché en sous-titre et comme auteur des documents. */
export const projectName = 'Site Personality Lens';

// ---------------------------------------------------------------------------
// Documentation fonctionnelle
// ---------------------------------------------------------------------------
export const functionalDoc = {
  title: 'Documentation fonctionnelle',
  history: [
    {
      version: '0.1',
      date: '17/12/2026',
      changes:
        'Cadrage du site (pages, mode admin, import Word/PDF, commentaires à venir). Socle technique en place, aucune page encore développée.',
    },
    {
      version: '0.2',
      date: '17/12/2026',
      changes:
        'Étape 2 : menu (ordinateur et mobile), pied de page, pages Home, About me, How it’s made, Science (renommée ensuite Behind the types), Sources, page 404 ; page Articles provisoire (état vide).',
    },
    {
      version: '0.3',
      date: '17/12/2026',
      changes:
        'Le site s’appelle désormais Personality Lens. La page Science devient « Behind the types » (titre : Behind personality types, adresse /behind-the-types).',
    },
    {
      version: '0.4',
      date: '17/12/2026',
      changes:
        'Référencement : le site est prêt pour Google, Bing et les moteurs de réponse IA (ChatGPT, Claude, Perplexity) ; encadré « Key points » sur Behind the types ; descriptions des pages réécrites.',
    },
    {
      version: '0.5',
      date: '17/12/2026',
      changes:
        'Nouvelle identité visuelle « Éditorial sobre » : papier, encre, une couleur d’accent (sarcelle), titres en serif Newsreader, en-tête façon bandeau de journal, listes à filets au lieu de cartes.',
    },
  ],
  sections: [
    { type: 'h1', text: '1. Objet du site' },
    {
      type: 'p',
      text: 'Personality Lens publie des articles qui relient des problèmes du quotidien au MBTI et à la méthode Objective Personality. Le site présente aussi son autrice et explique comment les articles sont produits avec l’aide de l’intelligence artificielle.',
    },
    { type: 'p', text: 'Le site est entièrement en anglais, comme les articles.' },

    { type: 'h1', text: '2. Utilisateurs' },
    {
      type: 'table',
      headers: ['Profil', 'Accès', 'Ce qu’il peut faire'],
      widths: [1.4, 1.6, 5],
      rows: [
        [
          'Visiteur',
          'Public, sans compte',
          'Lire les articles publiés et toutes les pages du site.',
        ],
        [
          'Administratrice',
          'Connexion sur `/admin`',
          'Créer, importer, modifier, publier et dépublier les articles ; gérer les illustrations.',
        ],
        [
          'Lecteur inscrit (à venir)',
          'Compte (lien par e-mail ou Google)',
          'Commenter les articles.',
        ],
      ],
    },

    { type: 'h1', text: '3. Plan du site' },
    {
      type: 'table',
      headers: ['Page', 'Contenu'],
      widths: [1.6, 6],
      rows: [
        ['Home', 'Accroche du site et derniers articles publiés.'],
        [
          'Articles',
          'Liste des articles (filtre par thème ou type, recherche) et page de chaque article : titre, date, illustrations, texte, sources.',
        ],
        [
          'About me',
          'Présentation de l’autrice : développeuse full stack ; études de bioinformatique, où l’on tient un rôle de data scientist et où l’on étudie le machine learning et le deep learning ; intérêt pour l’IA, renforcé depuis l’arrivée de ChatGPT fin 2022.',
        ],
        ['How it’s made', 'La démarche éditoriale (voir section 4).'],
        [
          'Behind the types',
          'Carl Jung, les types psychologiques et le regard scientifique sur la typologie. Texte rédigé à partir d’une recherche documentaire, sources citées, validé par l’autrice.',
        ],
        [
          'Sources',
          'Objective Personality (site et chaîne YouTube), Carl Jung (Types psychologiques, 1921) et ouvrages ou sites de référence.',
        ],
        [
          'Admin',
          'Espace d’administration, accessible par l’adresse `/admin` et absent du menu (voir section 5).',
        ],
      ],
    },

    { type: 'h1', text: '4. Démarche éditoriale (page How it’s made)' },
    { type: 'p', text: 'L’autrice tient le rôle de **rédactrice en chef** :' },
    {
      type: 'ul',
      items: [
        'elle choisit les sujets et pose le cadre de chaque article ;',
        'Claude rédige une première version à partir de sa présentation du sujet ;',
        'ChatGPT relit le texte (skill de relecture) ;',
        'une skill d’illustration produit les visuels ;',
        'elle décide de ce qui entre ou non dans l’article, relit et valide les illustrations.',
      ],
    },
    {
      type: 'p',
      text: 'La page rappelle que le métier de journaliste évolue et que de nombreux journalistes utilisent déjà l’IA, avec des liens vers des sources sur ce sujet.',
    },

    { type: 'h1', text: '5. Mode administration' },
    { type: 'h2', text: '5.1 Connexion' },
    {
      type: 'p',
      text: 'Seule l’administratrice peut se connecter. Toute personne non connectée qui ouvre `/admin` est renvoyée vers la page de connexion.',
    },
    { type: 'h2', text: '5.2 Gestion des articles' },
    {
      type: 'ul',
      items: [
        'Liste de tous les articles, brouillons compris, avec leur statut.',
        'Création et modification dans un éditeur Markdown avec aperçu.',
        'Ajout d’illustrations (envoi d’images).',
        'Passage de **brouillon** à **publié**, et inversement.',
      ],
    },
    { type: 'h2', text: '5.3 Import par glisser-déposer' },
    {
      type: 'p',
      text: 'L’administratrice dépose un fichier Word ou PDF dans la zone d’import. Le fichier est converti dans le navigateur, puis l’éditeur s’ouvre prérempli (titre, texte, images). Elle relit et enregistre l’article en brouillon.',
    },
    {
      type: 'ul',
      items: [
        '**Word (.docx)** : titres, listes, gras et images sont repris. Format conseillé.',
        '**PDF** : seul le texte est repris ; la mise en forme est à refaire dans l’éditeur.',
      ],
    },
    { type: 'h2', text: '5.4 Publication' },
    {
      type: 'p',
      text: 'Publier un article déclenche la régénération du site : l’article est en ligne au bout de quelques minutes.',
    },

    { type: 'h1', text: '6. Règles de gestion' },
    {
      type: 'ul',
      items: [
        'Un article est soit en brouillon, soit publié. Seuls les articles publiés sont visibles des visiteurs.',
        'Chaque article a un identifiant d’adresse unique (slug), utilisé dans son URL.',
        'Seule l’administratrice peut créer, modifier ou supprimer un article ou une illustration.',
      ],
    },

    { type: 'h1', text: '7. Évolutions prévues' },
    {
      type: 'ul',
      items: [
        'Comptes lecteurs (connexion par lien e-mail ou Google).',
        'Commentaires sur les articles, avec modération par l’administratrice.',
      ],
    },

    { type: 'h1', text: '8. État d’avancement' },
    {
      type: 'table',
      headers: ['Étape', 'Contenu', 'Statut'],
      widths: [0.6, 5, 1.4],
      rows: [
        ['1', 'Configuration du projet et socle technique', 'Fait'],
        ['2', 'Mise en page, menu et pages fixes', 'Fait'],
        ['3', 'Lecture des articles (liste, page article, référencement)', 'À faire'],
        ['4', 'Administration et import Word/PDF', 'À faire'],
        ['5', 'Comptes lecteurs et commentaires', 'Plus tard'],
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// Documentation technique
// ---------------------------------------------------------------------------
export const technicalDoc = {
  title: 'Documentation technique',
  history: [
    {
      version: '0.1',
      date: '17/12/2026',
      changes:
        'Socle : Angular 22 avec SSR et prérendu, ESLint, Prettier, Vitest, Playwright, husky, commitlint, CI GitHub Actions, hooks Claude.',
    },
    {
      version: '0.2',
      date: '17/12/2026',
      changes:
        'Étape 2 : design tokens, layout (en-tête, menu mobile, pied de page), routes en chargement différé, stratégie SEO (titre, description, robots, Open Graph, Twitter), 6 routes prérendues + 404 rendue côté serveur (statut HTTP 404, noindex), composant SourceList, gestion du focus (lien d’évitement, changement de page, Échap sur le menu), tests unitaires et e2e. Corrections issues de la relecture de code.',
    },
    {
      version: '0.3',
      date: '17/12/2026',
      changes:
        'Renommage : nom du site Personality Lens (SITE_NAME, index.html, en-tête, pied de page) ; feature science → behind-the-types (composant BehindTheTypes, route /behind-the-types).',
    },
    {
      version: '0.4',
      date: '17/12/2026',
      changes:
        'SEO et GEO : site.config.ts et pages.ts (source unique), canonical, og:url, JSON-LD, robots.txt / sitemap.xml / llms.txt générés au build, skills seo et geo, tests associés.',
    },
    {
      version: '0.5',
      date: '17/12/2026',
      changes:
        'Design : skill design (direction, palette, typographie, checklist P0–P3), nouveaux tokens, polices Newsreader et Source Sans 3 auto-hébergées (@fontsource-variable), restylage de l’en-tête, de l’accueil, des étapes, des sources et du pied de page. Contrastes vérifiés (≥ 5,6:1).',
    },
    {
      version: '0.6',
      date: '17/12/2026',
      changes:
        'Skills réorganisées : versions génériques globales (angular-tests, seo, geo, design-review, documentation-word) et skills projet allégées (design, site-seo). Générateur de documentation rendu générique (projectName).',
    },
    {
      version: '0.7',
      date: '17/12/2026',
      changes:
        'CI : robots.txt, sitemap.xml et llms.txt générés aussi avant `npm start` (script prestart), car les tests e2e de la CI démarrent le serveur de dev sur un dépôt vierge ; actions GitHub checkout et setup-node en v5 ; rapport HTML Playwright conservé en cas d’échec.',
    },
  ],
  sections: [
    { type: 'h1', text: '1. Architecture' },
    {
      type: 'p',
      text: 'Application Angular rendue côté serveur au build (prérendu) et hébergée sur Vercel. Les données (articles, illustrations, comptes) seront stockées dans Supabase, auquel le front accède directement : il n’y a pas de serveur applicatif à maintenir.',
    },
    {
      type: 'code',
      lines: [
        'Visiteur ──► Vercel (pages HTML prérendues + application Angular)',
        '                       │',
        '                       ▼',
        '              Supabase : Postgres (articles) · Auth · Storage (illustrations)',
        '                       ▲',
        'Admin (/admin) ────────┘   publication ──► deploy hook Vercel ──► nouveau build',
      ],
    },
    {
      type: 'p',
      text: 'La sécurité des données repose sur les règles RLS (Row Level Security) de Supabase : lecture publique des seuls articles publiés, écriture réservée au rôle administrateur. Le guard Angular de `/admin` n’est qu’un confort d’interface.',
    },

    { type: 'h1', text: '2. Stack et versions' },
    {
      type: 'table',
      headers: ['Élément', 'Version', 'Rôle'],
      widths: [2, 1.2, 5],
      rows: [
        ['Node.js / npm', '24 / 11', 'Environnement d’exécution et gestionnaire de paquets'],
        ['Angular', '22.3', 'Framework front (composants standalone, signals, zoneless)'],
        ['@angular/ssr', '22.3', 'Rendu serveur et prérendu des routes'],
        ['TypeScript', '6.0', 'Langage, mode strict'],
        ['Vitest', '5', 'Tests unitaires (lanceur intégré à Angular)'],
        ['Playwright', '1.66', 'Tests de bout en bout'],
        ['ESLint + angular-eslint', '10 / 22.8', 'Analyse statique'],
        ['Prettier', '3.8', 'Formatage'],
        ['husky, lint-staged, commitlint', '9 / 17 / 21', 'Contrôles Git avant commit'],
        ['Supabase', '—', 'Base de données, authentification, stockage (étape 3)'],
      ],
    },

    { type: 'h1', text: '3. Structure du code' },
    {
      type: 'code',
      lines: [
        'PersonalityInsight/',
        '  .claude/              configuration Claude (hooks, skill de tests, agent de relecture)',
        '  .github/workflows/    CI GitHub Actions',
        '  .husky/               hooks Git (pre-commit, commit-msg)',
        '  docs/                 documentation Word (générée par scripts/docs)',
        '  e2e/                  tests Playwright',
        '  public/               fichiers statiques',
        '  scripts/docs/         génération de la documentation Word',
        '  src/app/core/layout/  en-tête, pied de page, liens du menu (nav-links.ts)',
        '  src/app/core/seo/     SeoTitleStrategy : titre, meta description, Open Graph',
        '  src/app/shared/       composant SourceList, modèle Source',
        '  src/app/features/     home, about, how-its-made, behind-the-types, sources, articles, not-found',
        '  src/styles/           design tokens (_tokens.scss) ; styles globaux dans styles.scss',
        '  src/main.ts           démarrage navigateur',
        '  src/main.server.ts    démarrage serveur (SSR)',
        '  src/server.ts         serveur Express pour le rendu serveur',
      ],
    },
    {
      type: 'p',
      text: 'Conventions : composants standalone, signals (`input()`, `output()`, `computed()`), `inject()`, détection de changements OnPush, control flow `@if` / `@for`, routes en chargement différé. Un composant par dossier, fichiers sans suffixe `.component` (convention Angular 20+). Détail dans `CLAUDE.md`.',
    },

    { type: 'h1', text: '4. Installation et commandes' },
    { type: 'code', lines: ['npm install', 'npx playwright install chromium', 'npm start'] },
    {
      type: 'table',
      headers: ['Commande', 'Rôle'],
      widths: [2.2, 5],
      rows: [
        ['`npm start`', 'Serveur de dev sur http://localhost:4200'],
        ['`npm run lint`', 'ESLint'],
        ['`npm run format` / `format:check`', 'Prettier (écriture / vérification)'],
        ['`npm test`', 'Tests unitaires en mode watch'],
        ['`npm run test:ci`', 'Tests unitaires une fois, avec couverture'],
        ['`npm run e2e`', 'Tests Playwright (démarre le serveur de dev)'],
        ['`npm run build`', 'Build de production avec prérendu dans `dist/`'],
        ['`npm run docs`', 'Régénère cette documentation et la documentation fonctionnelle'],
      ],
    },

    { type: 'h1', text: '5. Configuration et secrets' },
    {
      type: 'ul',
      items: [
        'Variables attendues : `SUPABASE_URL`, `SUPABASE_ANON_KEY` (clé publique, protégée par RLS), `VERCEL_DEPLOY_HOOK_URL`.',
        'Valeurs locales dans `.env`, jamais versionné. La clé `service_role` de Supabase ne va jamais dans le front.',
        'En production : variables d’environnement de Vercel et secrets de GitHub Actions.',
        'Rendu serveur : Angular refuse les noms d’hôte non autorisés (réponse 400). `localhost` est autorisé dans `angular.json` (`security.allowedHosts`) ; le domaine de production devra être ajouté, par exemple via la variable `NG_ALLOWED_HOSTS` dans Vercel.',
      ],
    },

    { type: 'h1', text: '6. Qualité du code' },
    { type: 'h2', text: '6.1 ESLint' },
    {
      type: 'p',
      text: 'Règles recommandées d’ESLint, typescript-eslint et angular-eslint (dont l’accessibilité des templates), plus les règles du projet : OnPush obligatoire, signals et `inject()` préférés, pas de `any`, pas de `@ts-ignore`, pas d’export par défaut (sauf fichiers de configuration et `main.server.ts`), control flow moderne dans les templates.',
    },
    { type: 'h2', text: '6.2 Hooks Git' },
    {
      type: 'ul',
      items: [
        '**pre-commit** : lint-staged formate (Prettier) et corrige (ESLint) les fichiers indexés.',
        '**commit-msg** : commitlint impose le format Conventional Commits (`feat(scope): …`).',
      ],
    },

    { type: 'h1', text: '7. Tests' },
    {
      type: 'ul',
      items: [
        'Unitaires : Vitest + TestBed, fichiers `*.spec.ts` à côté du code. Couverture visée : 80 %.',
        'Bout en bout : Playwright dans `e2e/`, sur Chrome de bureau et un mobile (Pixel 7).',
        'Règles d’écriture : skill globale `angular-tests`.',
        'État actuel : 28 tests unitaires (couverture 97 % des lignes) et 15 scénarios e2e sur 2 appareils (30 exécutions, 2 ignorées selon l’appareil), tous verts.',
      ],
    },

    { type: 'h1', text: '8. Routage, rendu et référencement' },
    {
      type: 'ul',
      items: [
        'Routes dans `app.routes.ts`, chacune en chargement différé (`loadComponent`). Titre, description et type schema.org de chaque page fixe viennent de `core/seo/pages.ts` (source unique, aussi lue par le générateur de sitemap). Un test vérifie les règles SEO : titre ≤ 60 caractères, description de 120 à 160 caractères, slug en kebab-case.',
        'Nom, URL, langue du site et choix sur les robots d’entraînement des IA : `core/seo/site.config.ts`. `SITE_URL` vaut provisoirement https://personality-lens.vercel.app.',
        '`SeoTitleStrategy` (`core/seo/`) remplace la stratégie de titre d’Angular : à chaque navigation elle pose `<title>` (« Page | Personality Lens »), `meta description`, `robots`, `<link rel="canonical">`, Open Graph (`og:url` compris), `twitter:card` et les données structurées JSON-LD (`WebSite` + type de la page). Les pages `noindex` n’ont ni canonical ni JSON-LD. Elle s’exécute aussi au prérendu.',
        '`app.routes.server.ts` : les 6 pages connues sont prérendues au build ; toute autre adresse est rendue à la demande avec un statut HTTP 404.',
        'Design « Éditorial sobre » (skill projet `design`, méthode dans la skill globale `design-review`) : tokens en variables CSS (`src/styles/_tokens.scss`) — papier #FBFAF7, encre #17202A, gris #5C6670, filet #D9D5CC, accent sarcelle #0F6E6A — et thème sombre à tons propres. Polices Newsreader (titres) et Source Sans 3 (texte) auto-hébergées via `@fontsource-variable`, déclarées dans `angular.json` : aucun appel externe. Contrastes mesurés de 5,6:1 à 15,8:1.',
        'Accessibilité : lien d’évitement (focus sur `main` sans changer d’URL), focus sur `main` après chaque changement de page, `aria-current` sur le menu, menu mobile avec `aria-expanded` et fermeture par Échap, focus visible, liens externes signalés aux lecteurs d’écran.',
        '`scripts/seo/generate-seo-files.mjs` (lancé avant chaque build et avant `npm start`) génère dans `public/` : `robots.txt` (robots de recherche IA et d’entraînement autorisés, `/admin` interdit), `sitemap.xml` et `llms.txt` (résumé du site pour les modèles de langage). Ces fichiers ne sont pas versionnés.',
        'GEO : pages prérendues (les robots de ChatGPT, Claude et Perplexity n’exécutent pas le JavaScript), encadré « Key points » sur Behind the types. Règles générales dans les skills globales `seo` et `geo`, implémentation décrite dans la skill projet `site-seo`.',
        'Reste à faire : image `og:image` par défaut (1200 × 630 px) ; remplacer `SITE_URL` par le vrai domaine.',
      ],
    },

    { type: 'h1', text: '9. CI/CD et déploiement' },
    {
      type: 'p',
      text: 'Le workflow `.github/workflows/ci.yml` tourne sur chaque push vers `main` et chaque pull request : vérification du format, lint, tests unitaires, build, puis tests e2e (rapport Playwright conservé 7 jours en cas d’échec).',
    },
    {
      type: 'p',
      text: 'Déploiement par l’intégration GitHub de Vercel : une prévisualisation par branche, la production à chaque fusion sur `main`. Le dépôt GitHub et le projet Vercel restent à créer.',
    },

    { type: 'h1', text: '10. Outillage Claude' },
    {
      type: 'table',
      headers: ['Élément', 'Rôle'],
      widths: [2.4, 5],
      rows: [
        [
          'Hook `guard.mjs`',
          'Avant chaque outil : bloque l’écriture dans les `.env` et les commandes Git dangereuses (push forcé, `--no-verify`, `reset --hard`, push direct sur `main`).',
        ],
        [
          'Hook `format.mjs`',
          'Après chaque modification : Prettier puis ESLint `--fix` sur le fichier ; erreurs restantes renvoyées à Claude.',
        ],
        [
          'Hook `test-on-stop.mjs`',
          'En fin de tour, si du code de `src/` a changé : `npm run test:ci` ; en cas d’échec, Claude reprend la main.',
        ],
        [
          'Skill projet `design`',
          'Direction visuelle « Éditorial sobre » : palette, polices, composants propres au site.',
        ],
        [
          'Skill projet `site-seo`',
          'Où vivent SEO et GEO dans le code (site.config.ts, pages.ts, générateur), décisions prises.',
        ],
        [
          'Skills globales',
          '`angular-tests`, `seo`, `geo`, `design-review`, `documentation-word` dans `C:\\Users\\maria\\.claude\\skills\\`, communes à tous les projets.',
        ],
        [
          'Agent `code-reviewer`',
          'Relecture du code modifié selon `CLAUDE.md`, sans modification.',
        ],
      ],
    },
  ],
};
