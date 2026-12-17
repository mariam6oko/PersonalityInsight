// Hook Stop : lance les tests unitaires en fin de tour si du code source a changé.
// - ne fait rien si aucun fichier de src/ n'a été modifié (marqueur posé par format.mjs)
// - ne fait rien tant que le script npm « test:ci » n'existe pas
// - en cas d'échec, exit 2 : Claude reçoit la sortie et reprend la main pour corriger
//   (une seule relance : si stop_hook_active est vrai, on laisse Claude s'arrêter)
import { existsSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const input = JSON.parse(readFileSync(0, 'utf8') || '{}');
const projectDir = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
const marker = join(projectDir, '.claude', '.cache', 'tests-pending');
const pkgPath = join(projectDir, 'package.json');

if (!existsSync(marker) || !existsSync(pkgPath) || !existsSync(join(projectDir, 'node_modules')))
  process.exit(0);

const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
if (!pkg.scripts?.['test:ci']) process.exit(0);

const res = spawnSync('npm', ['run', 'test:ci', '--silent'], {
  cwd: projectDir,
  shell: true,
  encoding: 'utf8',
});

if (res.status === 0) {
  rmSync(marker, { force: true });
  process.exit(0);
}

if (input.stop_hook_active) {
  // Déjà relancé une fois : on n'insiste pas, le marqueur reste pour le prochain tour.
  process.exit(0);
}

const output = `${res.stdout ?? ''}${res.stderr ?? ''}`.split('\n').slice(-60).join('\n');
process.stderr.write(
  `Les tests unitaires échouent (npm run test:ci). Corrige-les avant de terminer :\n${output}\n`,
);
process.exit(2);
