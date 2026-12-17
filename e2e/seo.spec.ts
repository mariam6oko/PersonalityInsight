import { test, expect } from '@playwright/test';

// Fichiers et balises lus par les moteurs de recherche et les moteurs de réponse IA.
test.describe('SEO and GEO', () => {
  test('robots.txt welcomes AI search crawlers and points to the sitemap', async ({ request }) => {
    const response = await request.get('/robots.txt');
    const body = await response.text();

    expect(response.ok()).toBe(true);
    expect(body).toContain('User-agent: OAI-SearchBot');
    expect(body).toContain('User-agent: Claude-SearchBot');
    expect(body).toContain('User-agent: PerplexityBot');
    expect(body).toMatch(/Sitemap: https:\/\/.+\/sitemap\.xml/);
  });

  test('sitemap.xml lists the public pages', async ({ request }) => {
    const body = await (await request.get('/sitemap.xml')).text();

    expect(body).toContain('/behind-the-types</loc>');
    expect(body).not.toContain('/admin');
  });

  test('llms.txt summarises the site for language models', async ({ request }) => {
    const body = await (await request.get('/llms.txt')).text();

    expect(body).toMatch(/^# Personality Lens/);
    expect(body).toContain('## Pages');
  });

  test('each page declares a canonical URL and structured data', async ({ page }) => {
    await page.goto('/behind-the-types');

    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      /\/behind-the-types$/,
    );
    const jsonLd = await page.locator('script[type="application/ld+json"]').textContent();
    expect(JSON.parse(jsonLd ?? '{}')['@graph'][0]['@type']).toBe('WebSite');
  });
});
