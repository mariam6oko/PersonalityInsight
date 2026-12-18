// Après le build statique : copie la page 404 prérendue en 404.html, que Vercel sert
// (avec le statut HTTP 404) pour toute adresse sans fichier. Lancé par le script npm « postbuild ».
import { copyFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BROWSER_DIR = join(
  dirname(fileURLToPath(import.meta.url)),
  '..',
  '..',
  'dist',
  'personality-insight',
  'browser',
);
const source = join(BROWSER_DIR, '404', 'index.html');

if (!existsSync(source)) {
  console.error(
    '✖ Page 404 prérendue introuvable : dist/personality-insight/browser/404/index.html',
  );
  process.exit(1);
}
copyFileSync(source, join(BROWSER_DIR, '404.html'));
console.log('404.html généré');
