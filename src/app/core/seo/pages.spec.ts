import { PAGES, pageMeta } from './pages';
import { SITE_NAME } from './site.config';

// Règles des skills seo (globale) et site-seo (projet), vérifiées automatiquement.
describe('PAGES (SEO metadata)', () => {
  it.each(PAGES.map((page) => [page.path || '/', page] as const))(
    '%s should follow the title, description and URL rules',
    (_, page) => {
      const fullTitle = page.title ? `${page.title} | ${SITE_NAME}` : SITE_NAME;

      expect(fullTitle.length).toBeLessThanOrEqual(60);
      expect(page.description.length).toBeGreaterThanOrEqual(120);
      expect(page.description.length).toBeLessThanOrEqual(160);
      expect(page.path).toMatch(/^([a-z0-9]+(-[a-z0-9]+)*)?$/);
    },
  );

  it('should have unique descriptions', () => {
    const descriptions = PAGES.map((page) => page.description);

    expect(new Set(descriptions).size).toBe(descriptions.length);
  });

  it('should fail loudly for an unknown page', () => {
    expect(() => pageMeta('nope')).toThrow(/nope/);
  });
});
