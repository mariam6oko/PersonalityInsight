import { DOCUMENT, Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRouteSnapshot, RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { DEFAULT_DESCRIPTION, SITE_LANGUAGE, SITE_NAME, SITE_URL } from './site.config';

const STRUCTURED_DATA_ID = 'structured-data';

/**
 * Pose, à chaque navigation, tout ce dont les moteurs de recherche et les moteurs IA ont besoin :
 * titre, meta description, robots, lien canonical, Open Graph, Twitter et données structurées
 * JSON-LD. Lit le `title` de la route et ses `data` (`description`, `robots`, `schemaType`).
 * Exécuté aussi au prérendu : les pages HTML générées contiennent donc ces balises.
 *
 * Reste à ajouter : une image `og:image` par défaut (1200 × 630 px).
 */
@Injectable({ providedIn: 'root' })
export class SeoTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const pageTitle = this.buildTitle(snapshot);
    const fullTitle = pageTitle ? `${pageTitle} | ${SITE_NAME}` : SITE_NAME;
    const description = this.deepestData(snapshot.root, 'description') ?? DEFAULT_DESCRIPTION;
    const robots = this.deepestData(snapshot.root, 'robots') ?? 'index, follow';
    const schemaType = this.deepestData(snapshot.root, 'schemaType') ?? 'WebPage';
    const indexable = !robots.includes('noindex');
    const url = canonicalUrl(snapshot.url);

    this.title.setTitle(fullTitle);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ name: 'robots', content: robots });
    this.meta.updateTag({ property: 'og:title', content: fullTitle });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({ property: 'og:site_name', content: SITE_NAME });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary' });

    // Une page non indexable n'a ni URL canonique ni données structurées.
    this.setCanonical(indexable ? url : null);
    this.setStructuredData(
      indexable ? structuredData({ url, name: fullTitle, description, schemaType }) : null,
    );
  }

  /** Valeur texte de `data[key]` sur la route active la plus profonde qui la définit. */
  private deepestData(route: ActivatedRouteSnapshot, key: string): string | undefined {
    let found: string | undefined;
    for (
      let current: ActivatedRouteSnapshot | null = route;
      current;
      current = current.firstChild
    ) {
      const value: unknown = current.data[key];
      if (typeof value === 'string') found = value;
    }
    return found;
  }

  private setCanonical(url: string | null): void {
    let link = this.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!url) {
      link?.remove();
      return;
    }
    if (!link) {
      link = this.document.createElement('link');
      link.rel = 'canonical';
      this.document.head.appendChild(link);
    }
    link.href = url;
  }

  private setStructuredData(data: object | null): void {
    let script = this.document.getElementById(STRUCTURED_DATA_ID);
    if (!data) {
      script?.remove();
      return;
    }
    if (!script) {
      script = this.document.createElement('script');
      script.id = STRUCTURED_DATA_ID;
      script.setAttribute('type', 'application/ld+json');
      this.document.head.appendChild(script);
    }
    // « < » échappé : le JSON ne peut pas fermer la balise <script> par erreur.
    script.textContent = JSON.stringify(data).replace(/</g, '\\u003c');
  }
}

/** URL absolue d'une page, sans paramètres ni ancre ; l'accueil garde son « / ». */
export function canonicalUrl(routerUrl: string): string {
  const path = routerUrl.split(/[?#]/)[0] || '/';
  return path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path.replace(/\/+$/, '')}`;
}

/** Graphe schema.org : le site (WebSite) et la page courante. */
function structuredData(page: {
  url: string;
  name: string;
  description: string;
  schemaType: string;
}): object {
  const websiteId = `${SITE_URL}/#website`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': websiteId,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        description: DEFAULT_DESCRIPTION,
        inLanguage: SITE_LANGUAGE,
      },
      {
        '@type': page.schemaType,
        '@id': `${page.url}#webpage`,
        url: page.url,
        name: page.name,
        description: page.description,
        inLanguage: SITE_LANGUAGE,
        isPartOf: { '@id': websiteId },
      },
    ],
  };
}
