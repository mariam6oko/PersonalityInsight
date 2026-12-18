import { test, expect } from '@playwright/test';

const pages = [
  { link: 'Articles', url: /\/articles$/, title: 'Articles | Personality Lens' },
  { link: 'About me', url: /\/about$/, title: 'About me | Personality Lens' },
  { link: "How it's made", url: /\/how-its-made$/, title: "How it's made | Personality Lens" },
  {
    link: 'Behind the types',
    url: /\/behind-the-types$/,
    title: 'Behind personality types | Personality Lens',
  },
  { link: 'Sources', url: /\/sources$/, title: 'Sources | Personality Lens' },
];

test.describe('main navigation', () => {
  for (const target of pages) {
    test(`reader reaches "${target.link}" from the menu`, async ({ page, isMobile }) => {
      await page.goto('/');
      if (isMobile) {
        await page.getByRole('button', { name: 'Open menu' }).click();
      }

      await page
        .getByRole('navigation', { name: 'Main' })
        .getByRole('link', { name: target.link })
        .click();

      await expect(page).toHaveURL(target.url);
      await expect(page).toHaveTitle(target.title);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    });
  }

  test('home page has a description for search engines', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle('Personality Lens');
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /MBTI/);
  });

  test('unknown address shows the not-found page', async ({ page }) => {
    await page.goto('/does-not-exist');

    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  });

  test('skip link moves focus to the main content and stays on the page', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Keyboard navigation is tested on desktop only');
    await page.goto('/behind-the-types');

    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL(/\/behind-the-types$/);
    await expect(page.locator('main')).toBeFocused();
  });

  test('focus moves to the main content after navigating', async ({ page, isMobile }) => {
    await page.goto('/');
    // Attendre qu'Angular ait pris la main sur la page prérendue : un clic plus tôt
    // déclenche un chargement complet, où le focus reste (à raison) en haut de page.
    await page.waitForLoadState('networkidle');
    if (isMobile) {
      await page.getByRole('button', { name: 'Open menu' }).click();
    }

    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: 'Behind the types' })
      .click();

    await expect(page.locator('main')).toBeFocused();
  });

  test('Escape closes the mobile menu and returns focus to its button', async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'The menu button only exists on small screens');
    await page.goto('/');
    const toggle = page.getByRole('button', { name: 'Open menu' });
    await toggle.click();

    await page.keyboard.press('Escape');

    await expect(page.getByRole('button', { name: 'Open menu' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    await expect(page.getByRole('button', { name: 'Open menu' })).toBeFocused();
  });

  test('not-found page asks search engines not to index it', async ({ page }) => {
    await page.goto('/does-not-exist');

    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  });
});
