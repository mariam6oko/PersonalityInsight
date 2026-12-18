// Configuration Playwright : tests de bout en bout dans e2e/, sur le serveur de dev Angular.
import { defineConfig, devices } from '@playwright/test';

const isCi = !!process.env['CI'];

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: isCi,
  retries: isCi ? 2 : 0,
  // En CI : annotations GitHub + rapport HTML téléchargeable (artefact) en cas d'échec
  reporter: isCi ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:4200',
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: 'npm start',
    url: 'http://localhost:4200',
    reuseExistingServer: !isCi,
    timeout: 120_000,
    // Articles d'exemple (scripts/content/fixtures.mjs) : tests indépendants du contenu réel.
    // En local, un serveur déjà lancé avec Supabase est réutilisé : l'arrêter avant npm run e2e.
    env: { CONTENT_SOURCE: 'fixtures' },
  },
});
