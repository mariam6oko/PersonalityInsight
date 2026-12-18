import { test, expect } from '@playwright/test';

// Parcours de lecture, sur les articles d'exemple (scripts/content/fixtures.mjs).
test.describe('reading articles', () => {
  test('reader opens the latest article from the list', async ({ page }) => {
    await page.goto('/articles');

    const titles = page.getByRole('main').getByRole('heading', { level: 2 });
    await expect(titles.first()).toHaveText('Why your manager keeps changing the plan');

    await titles.first().getByRole('link').click();

    await expect(page).toHaveURL(/\/articles\/why-your-manager-keeps-changing-the-plan$/);
    await expect(page).toHaveTitle('Why your manager keeps changing the plan | Personality Lens');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Why your manager keeps changing the plan',
    );
    await expect(page.getByText('Published 10 December 2026 at 09:30 UTC')).toBeVisible();
    await expect(page.getByText('Updated 14 December 2026 at 16:05 UTC')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Key takeaways' })).toBeVisible();
  });

  test('article images are served by the site, not by Supabase', async ({ page }) => {
    await page.goto('/articles/why-your-manager-keeps-changing-the-plan');

    const cover = page.getByRole('img', { name: /notebook page/ });
    await expect(cover).toHaveAttribute('src', /^\/content\/illustrations\/.+\.webp$/);
    await expect.poll(() => cover.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(1600);
  });

  test('article page declares article metadata for search engines', async ({ page }) => {
    await page.goto('/articles/why-your-manager-keeps-changing-the-plan');

    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article');
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      /\/content\/illustrations\/examples\/changing-plans\.png-share\.jpg$/,
    );
    const jsonLd = await page.locator('script[type="application/ld+json"]').textContent();
    const article = JSON.parse(jsonLd ?? '{}')['@graph'][1];
    expect(article['@type']).toBe('BlogPosting');
    expect(article.datePublished).toBe('2026-12-10T09:30:00.000Z');
  });

  test('reader filters articles by title, then by topic', async ({ page }) => {
    await page.goto('/articles');
    const titles = page.getByRole('main').getByRole('heading', { level: 2 });
    // Le champ devient « combobox » en mode thème (suggestions) : recherche par libellé
    const search = page.getByLabel('Search', { exact: true });

    await search.fill('manager');

    await expect(titles).toHaveText(['Why your manager keeps changing the plan']);
    await expect(page.getByText('1 article found')).toBeVisible();
    await expect(page).toHaveURL(/\/articles\?q=manager$/);

    await page.getByLabel('Search by').selectOption('topic');
    await search.fill('friend');

    await expect(titles).toHaveText(['The friend who always cancels at the last minute']);
    await expect(page).toHaveURL(/\/articles\?by=topic&q=friend$/);

    await page.getByRole('button', { name: 'Clear' }).click();

    await expect(titles).toHaveCount(2);
    await expect(page).toHaveURL(/\/articles$/);
  });

  test('a filtered address opens with the filter applied', async ({ page }) => {
    await page.goto('/articles?by=topic&q=work');

    await expect(page.getByLabel('Search by')).toHaveValue('topic');
    await expect(page.getByRole('main').getByRole('heading', { level: 2 })).toHaveText([
      'Why your manager keeps changing the plan',
    ]);
  });

  test('home page shows the latest articles', async ({ page }) => {
    await page.goto('/');

    await expect(
      page.getByRole('link', { name: 'The friend who always cancels at the last minute' }),
    ).toBeVisible();
  });

  test('unknown article shows the not-found page and keeps its address', async ({ page }) => {
    await page.goto('/articles/this-article-does-not-exist');

    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
    await expect(page).toHaveURL(/\/articles\/this-article-does-not-exist$/);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  });

  test('sitemap and llms.txt list the published articles', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text();
    const llms = await (await request.get('/llms.txt')).text();

    expect(sitemap).toContain('/articles/the-friend-who-always-cancels</loc>');
    expect(llms).toContain('## Articles');
  });
});
