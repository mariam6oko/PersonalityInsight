import { test, expect, type Page } from '@playwright/test';
import { SAMPLE_ARTICLE, sampleDocx } from './support/sample-docx';

// Espace admin, avec un Supabase simulé : l'adresse fictive des articles d'exemple
// (https://fixtures.supabase.test) est interceptée, aucune donnée réelle n'est touchée.
const SUPABASE = 'https://fixtures.supabase.test';

/** Session Supabase enregistrée dans le navigateur, comme après une vraie connexion. */
async function signedIn(page: Page): Promise<void> {
  const payload = Buffer.from(JSON.stringify({ sub: 'admin-id', exp: 4102444800 })).toString(
    'base64url',
  );
  const session = {
    access_token: `e30.${payload}.signature`,
    refresh_token: 'refresh',
    token_type: 'bearer',
    expires_in: 3600,
    expires_at: 4102444800,
    user: {
      id: 'admin-id',
      email: 'editor@example.com',
      aud: 'authenticated',
      role: 'authenticated',
    },
  };
  await page.addInitScript((value) => {
    localStorage.setItem('sb-fixtures-auth-token', value);
  }, JSON.stringify(session));
}

/** Réponses simulées de Supabase ; renvoie les requêtes reçues pour les vérifier. */
async function fakeSupabase(page: Page) {
  const calls: { path: string; body: unknown }[] = [];
  await page.route(`${SUPABASE}/**`, async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    const body = parseJson(request.postData());
    if (request.method() !== 'OPTIONS') calls.push({ path, body });
    const reply = (json: unknown) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' },
        body: JSON.stringify(json),
      });
    if (path.endsWith('/rpc/is_admin')) return reply(true);
    if (path.endsWith('/rpc/save_article')) return reply('article-id');
    if (path.startsWith('/rest/v1/')) return reply([]);
    if (path.startsWith('/storage/v1/object/')) return reply({ Key: path });
    if (path.endsWith('/functions/v1/publish-site')) return reply({ ok: true });
    if (path.endsWith('/functions/v1/suggest-topics')) return reply({ topics: ['Family'] });
    return reply({});
  });
  return calls;
}

/** Corps JSON d'une requête ; null pour un envoi binaire (image). */
function parseJson(text: string | null): unknown {
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    return null;
  }
}

test.describe('admin', () => {
  test('asks visitors to sign in', async ({ page }) => {
    await page.goto('/admin');

    await expect(page).toHaveURL(/\/admin\/login$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sign in');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  });

  test('editor drops a Word article, checks the preview and publishes it', async ({ page }) => {
    await signedIn(page);
    const calls = await fakeSupabase(page);
    await page.goto('/admin');
    await expect(page.getByRole('heading', { name: 'Your articles' })).toBeVisible();

    await page.getByLabel('Choose a file').setInputFiles({
      name: 'article.docx',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      buffer: Buffer.from(await sampleDocx()),
    });

    await expect(page).toHaveURL(/\/admin\/review$/);
    await expect(page.getByLabel('Title')).toHaveValue(SAMPLE_ARTICLE.title);
    await expect(page.getByLabel('Summary')).toHaveValue(SAMPLE_ARTICLE.subtitle);
    const topics = page.getByRole('list', { name: 'Topics' }).first();
    await expect(topics).toContainText('Family');
    await expect(topics).toContainText('Decisions');
    const preview = page.locator('app-article-preview');
    await expect(preview.getByRole('heading', { level: 1 })).toHaveText(SAMPLE_ARTICLE.title);
    await expect(preview.getByRole('heading', { name: 'Key takeaways' })).toBeVisible();

    await page.getByRole('button', { name: 'Publish' }).click();

    await expect(
      page.getByText('Published. Your article will be live in about 2 minutes.'),
    ).toBeVisible();
    const save = calls.find((call) => call.path.endsWith('/rpc/save_article'));
    expect(save?.body).toMatchObject({
      p_article: { slug: 'why-your-sister-always-plans-the-holidays', status: 'published' },
      p_topics: ['Family', 'Decisions'],
    });
    expect(calls.some((call) => call.path.startsWith('/storage/v1/object/illustrations/'))).toBe(
      true,
    );
    expect(calls.some((call) => call.path.endsWith('/functions/v1/publish-site'))).toBe(true);
  });

  test('refuses a file that is neither Word nor PDF', async ({ page }) => {
    await signedIn(page);
    await fakeSupabase(page);
    await page.goto('/admin');

    await page.getByLabel('Choose a file').setInputFiles({
      name: 'notes.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('hello'),
    });

    await expect(page.getByRole('alert')).toHaveText('Drop a Word (.docx) or PDF file.');
  });
});
