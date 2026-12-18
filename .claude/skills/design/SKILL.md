---
name: design
description: Direction visuelle du site Personality Lens (« Éditorial sobre ») — palette, typographie, mise en page, composants et mouvement propres à ce site. À utiliser avec la skill globale design-review (méthode et checklist P0–P3) dès qu'on crée ou modifie un composant visuel, une page, un style (SCSS), une couleur, une police, une icône ou une animation de ce site, et pour relire l'interface avant un commit.
---

# Design — Personality Lens, direction « Éditorial sobre »

Le site se lit comme un **magazine de qualité** : du papier, de l'encre, une seule couleur
d'accent. Le contenu (les articles) est la vedette ; l'interface s'efface.
La méthode de conception et la checklist de relecture (P0 à P3) sont dans la skill globale
**`design-review`** ; ce fichier fixe ce qui est propre à ce site.

## Palette (tokens dans `src/styles/_tokens.scss`)

| Rôle                                 | Clair     | Sombre    | Usage                           |
| ------------------------------------ | --------- | --------- | ------------------------------- |
| Papier `--color-bg`                  | `#FBFAF7` | `#121619` | fond de page                    |
| Surface `--color-surface`            | `#FFFFFF` | `#181D21` | encadrés, champs                |
| Encre `--color-text`                 | `#17202A` | `#E8E6E1` | texte, titres                   |
| Gris encre `--color-text-muted`      | `#5C6670` | `#9AA3AB` | métadonnées, chapeaux           |
| Filet `--color-border`               | `#D9D5CC` | `#2A3138` | séparateurs, bordures           |
| Accent sarcelle `--color-accent`     | `#0F6E6A` | `#5FB8B1` | liens, focus, un seul bouton    |
| Encre des titres `--color-heading`   | `#134E4A` | `#A8DCD5` | h1, h2, h3, titres d'articles   |
| Bandeau `--color-band`               | `#E3F1ED` | `#16302D` | bandeau de tête, « Key points » |
| Texte du bandeau `--color-band-text` | `#2D5E59` | `#C4E3DE` | chapeau sur le bandeau          |

**Pastels des thèmes** (`src/styles/_topics.scss`) : sauge, pêche, bleu ciel, lavande, rose,
sable, menthe, lilas. Chacun a un fond pastel, un texte foncé de la même famille (≥ 6,2:1 en
clair, ≥ 9:1 en sombre) et un trait pour le liseré. La base attribue à chaque nouveau thème la
couleur la moins utilisée (migration `tag_colors`) ; repli calculé dans `topic-color.ts`.

Règles :

- **Une seule couleur d'accent pour l'interaction.** La sarcelle signale ce qui est cliquable ou
  actif. Les pastels (bandeau, thèmes) sont du décor : jamais sur un lien ni un bouton.
- Le texte posé sur un pastel est toujours la teinte foncée de la même famille, jamais du noir.
- Jamais de couleur codée en dur dans un composant : toujours `var(--color-…)`.
- Contraste texte ≥ 4,5:1 (vérifié pour chaque paire ci-dessus, en clair et en sombre).
- Le mode sombre utilise des tons propres (pas une inversion) ; le tester séparément.
- Couleur jamais seule porteuse de sens (toujours un texte ou une icône avec).

## Typographie

- **Titres** : Newsreader (serif éditoriale, variable), graisse 400 (h3 : 500), encre sarcelle
  `--color-heading`, `text-wrap: balance`.
- **Texte** : Source Sans 3 (variable), 400 ; 600 pour les libellés d'interface.
- Polices **auto-hébergées** via `@fontsource-variable/*` (aucun appel à Google Fonts).
- Échelle : 1.0625rem texte courant ; h3 1.25rem ; h2 1.6–1.9rem ; h1 2.2–3.2rem (`clamp`).
- Interlignage 1.65–1.75 pour le texte, 1.15–1.25 pour les titres.
- Longueur de ligne : 60–75 caractères (`--width-prose: 68ch`).
- Casse de phrase partout (« How it's made », pas « How It's Made ») ; pas de libellés en
  MAJUSCULES, pas de petit « eyebrow » au-dessus des titres.
- Typographie soignée : guillemets courbes ’ “ ”, tiret cadratin —, points de suspension « … ».

## Mise en page et composants

- **Filets plutôt que cartes** : listes séparées par des lignes fines (`border-top: 1px solid
var(--color-border)`), pas de grilles de cartes arrondies identiques.
- Coins : `0` pour les filets et encadrés à bordure unique ; `4px` maximum ailleurs.
- Pas d'ombres portées, pas de dégradés ; fonds colorés limités aux aplats pastel ci-dessus.
- **En-tête façon « bandeau de journal »** : nom du site en serif, filet en dessous.
- **Bandeau pastel de page** (composant `PageBand`) : titre et chapeau de chaque page, sur toute
  la largeur, fond `--color-band`, filet en bas.
- **Champs de formulaire** (recherche des articles, `ArticleFilters`) : libellé visible au-dessus,
  44 px de haut, filet `--color-border`, fond surface, focus sarcelle ; « Clear » en lien souligné.
- **Thèmes en étiquettes pastel** (`TopicList`) ; dans les listes, liseré à gauche aux couleurs
  du thème principal.
- Numérotation (01, 02…) uniquement pour une vraie séquence (ex. les étapes de How it's made).
- **Un seul bouton plein par écran** (encre sur papier) ; les autres actions sont des liens
  soulignés avec une flèche « → ».
- Liens dans le texte : couleur d'accent, soulignés (`text-underline-offset: 0.2em`).
- Espacements : multiples de 4 px via `--space-*`.
- Encadré « Key points » : filet vertical d'accent à gauche, fond surface, sans arrondi.

## Mouvement

- Presque rien : transitions de couleur au survol (150 ms) et ouverture du menu mobile.
- Animer uniquement `opacity` et `transform` ; jamais `transition: all`.
- Respecter `prefers-reduced-motion` (déjà géré globalement).

## Images (articles, étape 3)

- Illustrations validées par la rédactrice en chef ; `NgOptimizedImage`, dimensions fixées,
  `alt` descriptif. Une image de partage 1200 × 630 px par article.
- Pas d'emoji comme icônes ; si des icônes sont nécessaires, un seul jeu SVG au trait.

## Relecture

Passer la checklist de la skill `design-review`, plus deux points propres à ce site :

- [ ] Sarcelle seule couleur interactive, pastels en décor uniquement, un seul bouton plein (P1)
- [ ] Listes à filets, pas de cartes arrondies ; ni ombre ni dégradé (P2)

Contrastes mesurés (formule WCAG) : de 5,6:1 à 15,8:1 en clair, de 6,6:1 à 14,6:1 en sombre.
