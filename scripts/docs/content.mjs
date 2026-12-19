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
    {
      version: '0.6',
      date: '18/12/2026',
      changes:
        'Étape 3 : lecture des articles. Liste paginée du plus récent au plus ancien (10 par page), page article avec dates de publication et de mise à jour, temps de lecture, thèmes et illustrations ; trois derniers articles sur l’accueil ; page 404 pour un article inconnu.',
    },
    {
      version: '0.7',
      date: '18/12/2026',
      changes:
        'Identité visuelle plus colorée : titres à l’encre sarcelle, bandeau pastel en tête de chaque page, thèmes des articles en étiquettes pastel (une couleur par thème, attribuée automatiquement) et liseré de couleur dans les listes.',
    },
    {
      version: '0.8',
      date: '18/12/2026',
      changes:
        'Recherche sur la page Articles : une liste déroulante pour choisir le critère (Title ou Topic) et une zone de saisie pour la valeur ; filtrage pendant la frappe, sur tous les articles, filtre conservé dans l’adresse.',
    },
    {
      version: '0.9',
      date: '19/12/2026',
      changes:
        'Étape 4 : espace admin. Connexion, dépôt d’un article Word ou PDF par glisser-déposer, aperçu fidèle au site avec champs modifiables, bouton Publish qui met l’article en ligne en deux minutes environ ; thèmes lus dans la ligne « Tags » du document ou proposés par l’IA ; modification et retrait d’un article publié.',
    },

    {
      version: '1.0',
      date: '19/12/2026',
      changes:
        'Mise en ligne sur Vercel (personality-lens.vercel.app) avec publication depuis l’espace admin. Le site s’affiche toujours en clair, même quand le téléphone ou l’ordinateur est en mode sombre.',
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
        ['Home', 'Accroche du site, accès aux rubriques et trois derniers articles publiés.'],
        [
          'Articles',
          'Liste paginée des articles publiés et page de chaque article (voir section 5). Filtre par thème et recherche : plus tard.',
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
          'Espace d’administration, accessible par l’adresse `/admin` et absent du menu (voir section 6).',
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

    { type: 'h1', text: '5. Lecture des articles' },
    { type: 'h2', text: '5.1 Liste des articles' },
    {
      type: 'ul',
      items: [
        'Adresse `/articles` : les articles publiés, **du plus récent au plus ancien**.',
        'Pour chaque article : titre (lien vers l’article), chapeau, date de publication, mention « Updated » si l’article a été modifié ensuite, temps de lecture estimé et thèmes en étiquettes pastel.',
        '**Pagination** : 10 articles par page. Les pages suivantes ont leur propre adresse (`/articles/page/2`, `/articles/page/3`…) et des liens « Newer articles » / « Older articles ».',
        '**Recherche** : une liste déroulante « Search by » propose deux critères, **Title** (le titre) ou **Topic** (le nom d’un thème), et une zone de saisie reçoit la valeur. Les résultats se mettent à jour pendant la frappe et portent sur **tous** les articles, pas seulement la page affichée ; la pagination est masquée pendant la recherche et le nombre d’articles trouvés s’affiche. En mode Topic, les noms des thèmes existants sont proposés pendant la saisie. Un lien « Clear » vide la recherche.',
        'Règles de recherche : majuscules et accents ignorés ; en mode Title, chaque mot saisi doit figurer dans le titre ; en mode Topic, le texte saisi doit figurer dans le nom d’au moins un thème de l’article.',
        'La recherche est gardée dans l’adresse (`/articles?q=plan`, `/articles?by=topic&q=work`) : on peut la partager ou la mettre en favori.',
        'Tant qu’aucun article n’est publié, la page affiche un message d’attente (sans zone de recherche).',
      ],
    },
    { type: 'h2', text: '5.2 Page d’un article' },
    {
      type: 'ul',
      items: [
        'Adresse `/articles/<slug>`, par exemple `/articles/why-your-manager-keeps-changing-the-plan`.',
        'Titre, chapeau, puis la ligne de dates : « Published 10 December 2026 at 09:30 UTC · Updated 14 December 2026 at 16:05 UTC · 4 min read ».',
        'Illustration principale (si elle existe), puis le texte de l’article. Une section « Key takeaways » placée en tête du texte est mise en valeur dans un encadré.',
        'Lien « All articles » en bas de page.',
        'Une adresse d’article inconnue affiche la page « Page not found », sans changer l’adresse.',
      ],
    },
    { type: 'h2', text: '5.3 Accueil' },
    {
      type: 'p',
      text: 'La section « Latest articles » de l’accueil montre les trois derniers articles publiés et un lien vers la liste complète.',
    },

    { type: 'h1', text: '6. Mode administration' },
    { type: 'h2', text: '6.1 Connexion' },
    {
      type: 'p',
      text: 'L’espace admin est à l’adresse `/admin`, absent du menu et non indexé par les moteurs de recherche. Seule l’administratrice peut se connecter (e-mail et mot de passe de son compte Supabase). Toute personne non connectée est renvoyée vers la page « Sign in » ; un compte qui n’est pas administrateur est refusé.',
    },
    { type: 'h2', text: '6.2 Publier un article en trois gestes' },
    {
      type: 'ul',
      items: [
        '**Déposer** le fichier dans la grande zone « Drop your article here » (ou « Choose a file »).',
        '**Vérifier** l’aperçu : la page s’affiche exactement comme sur le site (bandeau, dates, thèmes, image, texte). Titre, chapeau (avec compteur de caractères), adresse, thèmes, description de l’image et texte Markdown restent modifiables.',
        '**Cliquer sur « Publish »** : l’article est enregistré et le site reconstruit ; il est en ligne environ deux minutes plus tard. « Save as draft » enregistre sans publier.',
      ],
    },
    { type: 'h2', text: '6.3 Ce que l’import reprend' },
    {
      type: 'ul',
      items: [
        '**Word (.docx, conseillé)** : titre et sous-titre (styles Word « Title » / « Subtitle », ou lignes « Title: » / « Subtitle: »), intertitres, listes, gras, liens et images. La première image devient l’illustration principale.',
        '**PDF** : seul le texte est repris (intertitres reconnus à la taille de leur police) ; les images ne le sont pas.',
        'Le chapeau vient du sous-titre, sinon du premier paragraphe ; il est raccourci à 160 caractères si besoin.',
        'Les lignes de travail de la skill de rédaction (« Tags: », « Subtitle: », « Visual suggestion: ») sont lues puis retirées du texte.',
      ],
    },
    { type: 'h2', text: '6.4 Thèmes sans saisie' },
    {
      type: 'p',
      text: 'Les thèmes viennent de la ligne « Tags: » du document, dans son ordre (le premier est le thème principal). Les tags trop généraux pour ce site (MBTI, Personality, Psychology, Objective Personality…) sont ignorés. Si aucun thème exploitable ne reste, l’IA (Claude) en propose deux à quatre en quelques secondes, en réutilisant les noms de thèmes existants. Ils restent modifiables avant publication. Un nouveau thème reçoit automatiquement sa couleur.',
    },
    { type: 'h2', text: '6.5 Gérer les articles' },
    {
      type: 'ul',
      items: [
        'Le tableau de bord liste tous les articles, brouillons compris, avec leur statut et leur date de modification.',
        '« Edit » rouvre un article dans l’aperçu ; « View » ouvre la page publiée ; « Unpublish » le retire du site (il reste en brouillon), après confirmation.',
        'Une fois publié, un article garde son adresse : les liens déjà partagés continuent de fonctionner.',
      ],
    },

    { type: 'h1', text: '7. Règles de gestion' },
    {
      type: 'ul',
      items: [
        'Un article est soit en brouillon, soit publié. Seuls les articles publiés sont visibles des visiteurs.',
        'Chaque article a un identifiant d’adresse unique (slug) : minuscules, chiffres et tirets, 80 caractères au plus. Il ne doit plus changer après la publication.',
        'Un article publié a forcément une date de publication. Un article dont la date de publication est dans le futur n’apparaît pas encore.',
        'Trois dates sont conservées : création, première publication et dernière modification (mise à jour automatiquement). La mention « Updated » n’apparaît que si la modification a lieu plus d’une heure après la publication.',
        'Les heures sont affichées en temps universel (UTC), identiques pour tous les lecteurs.',
        'Chaque thème reçoit automatiquement une couleur pastel à sa création : la moins utilisée de la palette de 8 (sauge, pêche, bleu ciel, lavande, rose, sable, menthe, lilas). Les 8 premiers thèmes ont donc tous une couleur différente ; au-delà, des couleurs se répètent. Un thème garde sa couleur pour toujours. Son nom reste toujours écrit : la couleur aide à repérer, elle ne porte pas seule le sens.',
        'Dans les listes, le liseré coloré à gauche d’un article reprend la couleur de son premier thème (ordre alphabétique pour l’instant).',
        'Une illustration a forcément un texte alternatif (description pour les lecteurs d’écran).',
        'Le site n’interroge pas la base pendant la visite : les articles sont lus et figés au moment de la publication (régénération du site). Un article modifié n’apparaît donc en ligne qu’après la régénération.',
        'Seule l’administratrice peut créer, modifier ou supprimer un article ou une illustration.',
      ],
    },

    { type: 'h1', text: '8. Évolutions prévues' },
    {
      type: 'ul',
      items: [
        'Comptes lecteurs (connexion par lien e-mail ou Google).',
        'Commentaires sur les articles, avec modération par l’administratrice.',
      ],
    },

    { type: 'h1', text: '9. État d’avancement' },
    {
      type: 'table',
      headers: ['Étape', 'Contenu', 'Statut'],
      widths: [0.6, 5, 1.4],
      rows: [
        ['1', 'Configuration du projet et socle technique', 'Fait'],
        ['2', 'Mise en page, menu et pages fixes', 'Fait'],
        [
          '3',
          'Lecture des articles (liste paginée, page article, référencement)',
          'Fait (migration Supabase à exécuter)',
        ],
        ['4', 'Administration et import Word/PDF', 'Fait (mise en ligne Vercel à finaliser)'],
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
    {
      version: '0.8',
      date: '18/12/2026',
      changes:
        'Étape 3 : migration Supabase (tables articles, tags, article_tags, admins, règles RLS, bucket illustrations) ; script `build-content.mjs` qui fige les articles publiés au build (Markdown → HTML, images en WebP + image de partage) ; ArticleService, resolvers, routes paginées prérendues, SEO des articles (Open Graph article, JSON-LD BlogPosting), articles dans sitemap.xml et llms.txt, statut 404 pour un article inconnu ; workflow qui garde Supabase actif ; variable `SUPABASE_PUBLISHABLE_KEY` (nouvelle clé publique Supabase).',
    },
    {
      version: '0.9',
      date: '18/12/2026',
      changes:
        'Design plus coloré : tokens `--color-heading`, `--color-band`, `--color-band-text`, palette pastel des thèmes (`_topics.scss`), composants `PageBand` (bandeau de tête sur toutes les pages) et `TopicList` (étiquettes) ; migration `tag_colors` (colonne `tags.color` remplie par trigger avec la couleur la moins utilisée) ; repli calculé dans `topic-color.ts`. Pages de texte alignées à gauche.',
    },
    {
      version: '0.10',
      date: '18/12/2026',
      changes:
        'Filtre de la liste : fonctions pures `article-filter.ts`, composant de présentation `ArticleFilters` (select + input, suggestions de thèmes via datalist), état en signal dans `ArticleList`, adresse mise à jour par `Location.replaceState` (sans navigation : ni défilement ni perte de focus), filtre de l’adresse appliqué après hydratation (`afterNextRender`). Test e2e du focus fiabilisé (attente de l’hydratation).',
    },
    {
      version: '0.11',
      date: '19/12/2026',
      changes:
        'Étape 4 : site statique (`outputMode: static`, `vercel.json`, `404.html`), serveur Express retiré ; migration `admin` (`article_tags.position`, `slugify()`, `save_article()`) ; Edge Functions `publish-site` et `suggest-topics` (Claude Opus 5.5, sortie structurée) ; espace admin (connexion, garde, import Word avec mammoth + turndown, import PDF avec pdf.js, analyse du document, aperçu, publication) ; client Supabase chargé à la demande ; `wrapKeyTakeaways` partagé entre build et aperçu. Corrections après relecture : chargement de l’article à modifier après la liaison des paramètres de route, dictionnaire `unaccent` explicite, refus d’une adresse déjà utilisée (avant tout envoi d’image), bouton « Update » pour un article publié, erreurs par champ avec focus, versions figées des dépendances des fonctions.',
    },

    {
      version: '0.12',
      date: '19/12/2026',
      changes:
        'Mise en production : projet Vercel, Edge Functions `publish-site` et `suggest-topics` déployées (CLI Supabase, `--use-api`). Thème sombre retiré : `color-scheme: only light` dans `_tokens.scss` et `<meta name="color-scheme" content="only light">` dans `index.html` (bloque aussi l’assombrissement forcé de Chrome et Samsung Internet) ; pastels des thèmes réduits aux valeurs claires. `supabase/.temp/` ignoré par Git.',
    },
  ],
  sections: [
    { type: 'h1', text: '1. Architecture' },
    {
      type: 'p',
      text: 'Application Angular entièrement prérendue au build (`outputMode: static`) et hébergée sur Vercel comme un site statique : aucun serveur Node. Les pages publiques sont des fichiers HTML ; l’espace admin est rendu dans le navigateur (`index.csr.html`). Les données (articles, illustrations, comptes) sont dans Supabase ; deux fonctions serveur Supabase (Edge Functions) gardent les secrets.',
    },
    {
      type: 'p',
      text: '**Lecture des articles** : au build, le script `scripts/content/build-content.mjs` lit les articles publiés dans Supabase avec la clé publique, convertit leur Markdown en HTML et copie leurs illustrations dans le site. Les pages sont ensuite prérendues. Pendant la visite, aucune requête ne part vers Supabase : le site reste rapide, fonctionne même si le projet Supabase gratuit est en pause, et ne consomme pas le quota de trafic gratuit (5 Go par mois). L’administration (étape 4) écrira directement dans Supabase.',
    },
    {
      type: 'code',
      lines: [
        'Visiteur ──► Vercel (pages HTML prérendues, images copiées dans le site)',
        '                       ▲',
        '                build  │  (lecture des articles publiés, clé publique)',
        '                       │',
        '              Supabase : Postgres (articles) · Auth · Storage (illustrations)',
        '                       ▲',
        'Admin (/admin) ────────┘   publication ──► fonction serveur ──► deploy hook Vercel ──► build',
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
        ['Supabase (Postgres)', 'formule gratuite', 'Base de données, authentification, stockage'],
        [
          '@supabase/supabase-js',
          '2.120',
          'Client Supabase (script de build, puis administration)',
        ],
        ['marked', '18', 'Conversion Markdown → HTML au build'],
        ['sharp', '0.35', 'Redimensionnement et conversion des images au build'],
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
        '  public/               fichiers statiques (content/ : images des articles, générées)',
        '  scripts/content/      build-content.mjs (articles figés au build), fixtures.mjs (exemples)',
        '  scripts/docs/         génération de la documentation Word',
        '  scripts/seo/          robots.txt, sitemap.xml, llms.txt',
        '  supabase/migrations/  schéma SQL et règles RLS, versionnés',
        '  supabase/functions/   Edge Functions Deno : publish-site, suggest-topics, _shared/admin.ts',
        '  scripts/build/        finalize-static.mjs (404.html après le build)',
        '  vercel.json           hébergement statique : réécritures /admin, en-têtes',
        '  src/app/core/supabase/          client Supabase du navigateur (chargé à la demande)',
        '  src/app/features/admin/',
        '    auth/                AdminAuth (session), adminGuard',
        '    import/              docx-import, pdf-import, html-to-markdown, parse-article, slugify',
        '    data/                AdminArticles (enregistrement, publication), DraftStore, aperçu',
        '    pages/               AdminLogin, AdminDashboard, AdminReview',
        '    components/          DropZone, TopicEditor, ArticlePreview',
        '  src/app/core/layout/  en-tête, pied de page, liens du menu (nav-links.ts)',
        '  src/app/core/seo/     SeoTitleStrategy, PageSeo, site.config.ts, pages.ts',
        '  src/app/shared/       composant SourceList, modèle Source',
        '  src/app/features/     home, about, how-its-made, behind-the-types, sources, articles, not-found',
        '  src/app/features/articles/',
        '    article.model.ts      Article, ArticleSummary, ArticleImage, ArticleListPage',
        '    articles.routes.ts    /articles, /articles/page/:page, /articles/:slug',
        '    articles.resolvers.ts chargement, titre et SEO des pages (404 si inconnu)',
        '    data/                 ArticleService, token ARTICLE_DATA, generated/ (non versionné)',
        '    pages/                ArticleList, ArticleDetail',
        '    components/           ArticleListItem, ArticleDates, ArticlePagination, TopicList, ArticleFilters',
        '    article-filter.ts     recherche (titre ou thème), lecture et écriture du filtre dans l’adresse',
        '    topic-color.ts        palette des thèmes et couleur de repli calculée',
        '  src/app/shared/components/page-band/  bandeau pastel de tête de page',
        '  src/styles/           design tokens (_tokens.scss) ; styles globaux dans styles.scss',
        '  src/main.ts           démarrage navigateur',
        '  src/main.server.ts    démarrage serveur (SSR)',
      ],
    },
    {
      type: 'p',
      text: 'Conventions : composants standalone, signals (`input()`, `output()`, `computed()`), `inject()`, détection de changements OnPush, control flow `@if` / `@for`, routes en chargement différé. Un composant par dossier, fichiers sans suffixe `.component` (convention Angular 20+). Détail dans `CLAUDE.md`.',
    },

    { type: 'h1', text: '4. Modèle de données (Supabase)' },
    {
      type: 'p',
      text: 'Schéma créé par `supabase/migrations/20261218120000_articles.sql` puis `20261218130000_tag_colors.sql`, à exécuter dans cet ordre dans Supabase (SQL Editor). Toute évolution passe par un nouveau fichier de migration.',
    },
    {
      type: 'code',
      lines: [
        'auth.users (Supabase) 1 ──── 0..1 admins',
        'articles 1 ──── * article_tags * ──── 1 tags',
        'articles.cover_image_path ──► storage : bucket « illustrations »',
      ],
    },
    { type: 'h2', text: '4.1 Table articles' },
    {
      type: 'table',
      headers: ['Colonne', 'Type', 'Règle'],
      widths: [1.8, 1.4, 5],
      rows: [
        ['id', 'uuid', 'Clé primaire, générée.'],
        ['slug', 'text', 'Unique ; minuscules, chiffres et tirets ; 80 caractères au plus.'],
        ['title', 'text', '1 à 120 caractères.'],
        [
          'description',
          'text',
          'Meta description et chapeau ; 1 à 300 caractères (120 à 160 conseillés).',
        ],
        ['body_md', 'text', 'Corps en Markdown.'],
        ['cover_image_path', 'text', 'Chemin dans le bucket `illustrations` (facultatif).'],
        ['cover_image_alt', 'text', 'Obligatoire si une illustration est indiquée.'],
        ['status', 'text', '`draft` (défaut) ou `published`.'],
        ['published_at', 'timestamptz', 'Obligatoire si l’article est publié.'],
        ['created_at', 'timestamptz', 'Date de création, automatique.'],
        [
          'updated_at',
          'timestamptz',
          'Dernière modification, mise à jour par un trigger (aussi quand on ajoute ou retire un thème).',
        ],
      ],
    },
    { type: 'h2', text: '4.2 Autres tables' },
    {
      type: 'table',
      headers: ['Table', 'Colonnes', 'Rôle'],
      widths: [1.6, 2.6, 4],
      rows: [
        [
          'tags',
          'id, slug (unique), name (unique), color',
          'Thèmes des articles (Work, Family…). `color` : pastel attribué par le trigger `tags_assign_color` (couleur la moins utilisée, fonction `next_tag_color()`).',
        ],
        [
          'article_tags',
          'article_id, tag_id (clé primaire composée)',
          'Liaison plusieurs-à-plusieurs ; suppression en cascade.',
        ],
        [
          'admins',
          'user_id (→ auth.users), created_at',
          'Comptes autorisés à écrire. Lue uniquement par la fonction `is_admin()`.',
        ],
      ],
    },
    {
      type: 'p',
      text: 'Migration `20261219090000_admin.sql` : colonne `article_tags.position` (ordre des thèmes, le premier est le thème principal), fonction `slugify(text)` (adresse en kebab-case, sans accents) et fonction `save_article(p_article jsonb, p_topics text[], p_previous_slug text)` : en une transaction, crée ou met à jour l’article (date de première publication conservée, adresse figée une fois publié), crée les thèmes manquants et refait les liaisons dans l’ordre. Elle s’exécute avec les droits de l’appelante (`security invoker`) et refuse toute personne qui n’est pas admin.',
    },
    { type: 'h2', text: '4.3 Règles d’accès (RLS)' },
    {
      type: 'table',
      headers: ['Objet', 'Visiteur (anon)', 'Administratrice'],
      widths: [1.8, 3, 3],
      rows: [
        [
          'articles',
          'Lecture des articles publiés dont la date de publication est passée.',
          'Lecture et écriture de tous les articles.',
        ],
        ['tags', 'Lecture.', 'Lecture et écriture.'],
        ['article_tags', 'Lecture des liaisons des articles visibles.', 'Lecture et écriture.'],
        ['admins', 'Aucun accès.', 'Aucun accès direct (via `is_admin()`).'],
        [
          'Bucket illustrations',
          'Lecture publique des fichiers par leur URL (5 Mo maximum ; PNG, JPEG, WebP, AVIF, GIF). L’illustration d’un brouillon est donc lisible par qui connaît son URL.',
          'Listage, envoi, remplacement, suppression.',
        ],
      ],
    },
    {
      type: 'p',
      text: "`is_admin()` est une fonction `security definer` : elle vérifie que l’utilisateur connecté figure dans `admins` sans exposer cette table. Pour devenir administratrice : créer son compte dans Authentication → Users, puis `insert into public.admins (user_id) values ('<uuid du compte>');`. Désactiver les inscriptions publiques dans Authentication.",
    },

    { type: 'h1', text: '5. Installation et commandes' },
    { type: 'code', lines: ['npm install', 'npx playwright install chromium', 'npm start'] },
    {
      type: 'table',
      headers: ['Commande', 'Rôle'],
      widths: [2.2, 5],
      rows: [
        ['`npm start`', 'Serveur de dev sur http://localhost:4200 (fige d’abord les articles)'],
        [
          '`npm run content`',
          'Fige les articles publiés : Supabase si configuré, sinon articles d’exemple',
        ],
        ['`npm run content:fixtures`', 'Fige les articles d’exemple (tests)'],
        ['`npm run lint`', 'ESLint'],
        ['`npm run format` / `format:check`', 'Prettier (écriture / vérification)'],
        ['`npm test`', 'Tests unitaires en mode watch'],
        [
          '`npm run test:ci`',
          'Tests unitaires une fois, avec couverture, puis tests du script de contenu',
        ],
        ['`npm run test:scripts`', 'Tests des fonctions du script de contenu (`node:test`)'],
        ['`npm run e2e`', 'Tests Playwright (démarre le serveur de dev)'],
        ['`npm run build`', 'Build de production avec prérendu dans `dist/`'],
        ['`npm run docs`', 'Régénère cette documentation et la documentation fonctionnelle'],
      ],
    },

    { type: 'h1', text: '6. Configuration et secrets' },
    {
      type: 'table',
      headers: ['Secret / variable', 'Où', 'Rôle'],
      widths: [2.4, 2, 3.6],
      rows: [
        [
          '`SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`',
          '`.env`, Vercel, GitHub',
          'Lecture des articles au build ; client de l’admin (publics par nature).',
        ],
        [
          '`VERCEL_DEPLOY_HOOK_URL`',
          'Secrets des Edge Functions',
          'Reconstruction du site, appelée par `publish-site` uniquement.',
        ],
        [
          '`ANTHROPIC_API_KEY`',
          'Secrets des Edge Functions',
          'Suggestion de thèmes par Claude (`suggest-topics`), environ 1 centime par article.',
        ],
      ],
    },
    {
      type: 'code',
      lines: [
        'VERCEL_DEPLOY_HOOK_URL=https://api.vercel.com/v1/integrations/deploy/prj_xxxx/xxxx',
        'ANTHROPIC_API_KEY=sk-ant-xxxxxxxx',
      ],
    },
    {
      type: 'code',
      lines: [
        '# .env (exemple, valeurs fictives)',
        'SUPABASE_URL=https://xxxxxxxx.supabase.co',
        'SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxxxxxxxxxx',
      ],
    },
    {
      type: 'ul',
      items: [
        'Variables attendues : `SUPABASE_URL` et `SUPABASE_PUBLISHABLE_KEY` (clé publique « publishable », qui remplace l’ancienne clé `anon` ; protégée par RLS). À l’étape 4 : `VERCEL_DEPLOY_HOOK_URL`, côté serveur uniquement.',
        'Valeurs locales dans `.env` à la racine, jamais versionné. La clé secrète de Supabase (`sb_secret_…`, ex-`service_role`) ne va jamais dans le front.',
        'En production : variables d’environnement de Vercel (sans elles, le build s’arrête au lieu de publier les articles d’exemple) et secrets GitHub Actions `SUPABASE_URL` / `SUPABASE_PUBLISHABLE_KEY` (tâche qui garde Supabase actif).',
        '`CONTENT_SOURCE=fixtures` force les articles d’exemple (utilisé par Playwright).',
      ],
    },

    { type: 'h1', text: '7. Qualité du code' },
    { type: 'h2', text: '7.1 ESLint' },
    {
      type: 'p',
      text: 'Règles recommandées d’ESLint, typescript-eslint et angular-eslint (dont l’accessibilité des templates), plus les règles du projet : OnPush obligatoire, signals et `inject()` préférés, pas de `any`, pas de `@ts-ignore`, pas d’export par défaut (sauf fichiers de configuration et `main.server.ts`), control flow moderne dans les templates.',
    },
    { type: 'h2', text: '7.2 Hooks Git' },
    {
      type: 'ul',
      items: [
        '**pre-commit** : lint-staged formate (Prettier) et corrige (ESLint) les fichiers indexés.',
        '**commit-msg** : commitlint impose le format Conventional Commits (`feat(scope): …`).',
      ],
    },

    { type: 'h1', text: '8. Tests' },
    {
      type: 'ul',
      items: [
        'Unitaires : Vitest + TestBed, fichiers `*.spec.ts` à côté du code. Couverture visée : 80 %.',
        'Bout en bout : Playwright dans `e2e/`, sur Chrome de bureau et un mobile (Pixel 7).',
        'Règles d’écriture : skill globale `angular-tests`.',
        'Les tests unitaires des articles utilisent des données en mémoire (`article.testing.ts`, token `ARTICLE_DATA`) ; les tests e2e utilisent les articles d’exemple de `scripts/content/fixtures.mjs`.',
        'État actuel : 139 tests unitaires Angular (couverture 91,5 % des lignes), 30 tests du script de contenu (`node:test`) et 26 scénarios e2e sur 2 appareils (52 exécutions, 2 ignorées selon l’appareil), dont l’espace admin avec un Supabase simulé (dépôt d’un vrai fichier Word généré par `e2e/support/sample-docx.ts`), tous verts.',
      ],
    },

    { type: 'h1', text: '9. Routage, rendu et référencement' },
    {
      type: 'ul',
      items: [
        'Routes dans `app.routes.ts`, chacune en chargement différé (`loadComponent`). Titre, description et type schema.org de chaque page fixe viennent de `core/seo/pages.ts` (source unique, aussi lue par le générateur de sitemap). Un test vérifie les règles SEO : titre ≤ 60 caractères, description de 120 à 160 caractères, slug en kebab-case.',
        'Nom, URL, langue du site et choix sur les robots d’entraînement des IA : `core/seo/site.config.ts`. `SITE_URL` vaut provisoirement https://personality-lens.vercel.app.',
        '`SeoTitleStrategy` (`core/seo/`) remplace la stratégie de titre d’Angular : à chaque navigation elle pose `<title>` (« Page | Personality Lens »), `meta description`, `robots`, `<link rel="canonical">`, Open Graph (`og:url` compris), `twitter:card` et les données structurées JSON-LD (`WebSite` + type de la page). Les pages `noindex` n’ont ni canonical ni JSON-LD. Elle s’exécute aussi au prérendu.',
        '`app.routes.server.ts` : les pages fixes, chaque article (`getPrerenderParams`) et chaque page de la liste sont prérendus au build ; l’admin est rendu dans le navigateur (`RenderMode.Client`). La page `/404` est prérendue puis copiée en `404.html`, que Vercel sert avec un vrai statut HTTP 404 pour toute adresse sans fichier (dont `/articles/slug-inconnu`) ; dans le navigateur, la route `**` affiche la même page.',
        'Articles : route `articles` chargée à la demande (`articles.routes.ts`). Les resolvers fournissent l’article ou la page de liste, le titre et un objet `data.seo` (`PageSeo`) ; un slug inconnu affiche la 404 en gardant l’adresse (`RedirectCommand` avec `browserUrl`). `/articles/page/1` redirige vers `/articles`.',
        'SEO des articles : `og:type` article, `og:image` (variante 1200 × 630 générée au build, avec `og:image:alt`, `width`, `height`), `article:published_time` / `modified_time`, `twitter:card` summary_large_image, JSON-LD `BlogPosting` (headline, dates, image, keywords, author). Les articles figurent dans `sitemap.xml` (avec `lastmod`) et dans `llms.txt`.',
        'Recherche dans la liste : filtrage côté navigateur sur l’index complet des articles (déjà figé au build, aucune requête). Le filtre vit dans un signal de `ArticleList` et dans l’adresse (`?by=topic&q=…`) via `Location.replaceState`, sans navigation du routeur (pas de défilement en haut ni de perte du focus pendant la frappe). Le filtre de l’adresse est appliqué après l’hydratation (`afterNextRender`) pour que le HTML prérendu et la page hydratée restent identiques. Le nombre de résultats est annoncé dans une zone `aria-live`.',
        'Corps des articles : HTML produit au build, inséré par `[innerHTML]` et donc assaini par Angular (scripts et attributs d’évènement retirés). Un `# Titre` du corps devient un `<h2>` (un seul `<h1>` par page). Slugs et chemins d’images vérifiés par le script (`content-utils.mjs`). Styles globaux dans `src/styles/_article-body.scss`.',
        'Design « Éditorial sobre » (skill projet `design`, méthode dans la skill globale `design-review`) : tokens en variables CSS (`src/styles/_tokens.scss`) — papier #FBFAF7, encre #17202A, gris #5C6670, filet #D9D5CC, accent sarcelle #0F6E6A, titres #134E4A, bandeau #E3F1ED — thème clair uniquement (`color-scheme: only light`, pas de mode sombre). Pastels des thèmes dans `src/styles/_topics.scss` (texte foncé de la même famille, contraste ≥ 6,2:1). La sarcelle reste la seule couleur interactive. Polices Newsreader (titres) et Source Sans 3 (texte) auto-hébergées via `@fontsource-variable`, déclarées dans `angular.json` : aucun appel externe. Contrastes mesurés de 5,6:1 à 15,8:1.',
        'Accessibilité : lien d’évitement (focus sur `main` sans changer d’URL), focus sur `main` après chaque changement de page, `aria-current` sur le menu, menu mobile avec `aria-expanded` et fermeture par Échap, focus visible, liens externes signalés aux lecteurs d’écran.',
        '`scripts/seo/generate-seo-files.mjs` (lancé avant chaque build et avant `npm start`) génère dans `public/` : `robots.txt` (robots de recherche IA et d’entraînement autorisés, `/admin` interdit), `sitemap.xml` et `llms.txt` (résumé du site pour les modèles de langage). Ces fichiers ne sont pas versionnés.',
        'GEO : pages prérendues (les robots de ChatGPT, Claude et Perplexity n’exécutent pas le JavaScript), encadré « Key points » sur Behind the types. Règles générales dans les skills globales `seo` et `geo`, implémentation décrite dans la skill projet `site-seo`.',
        'Reste à faire : image `og:image` par défaut (1200 × 630 px) ; remplacer `SITE_URL` par le vrai domaine ; auteur des articles (JSON-LD) à préciser.',
      ],
    },

    { type: 'h1', text: '10. CI/CD et déploiement' },
    {
      type: 'p',
      text: 'Publication : l’admin enregistre l’article (`save_article`, images dans le bucket `illustrations`), puis appelle la fonction `publish-site`, qui vérifie qu’elle est admin et déclenche le deploy hook Vercel. Vercel reconstruit le site : `npm run build` lit les articles publiés dans Supabase, les fige, prérend les pages et produit `404.html`.',
    },
    {
      type: 'p',
      text: 'Fonctions serveur : déployées avec `npx supabase functions deploy <nom> --project-ref <ref> --use-api` après `npx supabase login` ; secrets dans le tableau de bord Supabase. Elles ne sont ni compilées ni vérifiées par la CI (code Deno).',
    },
    {
      type: 'p',
      text: 'Le workflow `.github/workflows/ci.yml` tourne sur chaque push vers `main` et chaque pull request : vérification du format, lint, tests unitaires, build, puis tests e2e (rapport Playwright conservé 7 jours en cas d’échec).',
    },
    {
      type: 'p',
      text: 'Déploiement par l’intégration GitHub de Vercel : une prévisualisation par branche, la production à chaque fusion sur `main`. Le projet Vercel reste à créer.',
    },
    {
      type: 'p',
      text: 'Le workflow `.github/workflows/supabase-keepalive.yml` lit un article deux fois par semaine : un projet Supabase gratuit est mis en pause après une semaine d’inactivité, ce qui ferait échouer le build suivant. GitHub désactive les workflows planifiés après 60 jours sans activité sur le dépôt : il faut alors le réactiver dans l’onglet Actions.',
    },

    { type: 'h1', text: '11. Outillage Claude' },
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
