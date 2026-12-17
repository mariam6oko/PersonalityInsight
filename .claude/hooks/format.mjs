// Hook PostToolUse (Edit/Write) : formate et lint le fichier modifié.
// - Prettier --write sur les fichiers pris en charge
// - ESLint --fix sur .ts/.html ; les erreurs restantes sont renvoyées à Claude (exit 2)
// - marque le code comme modifié pour que test-on-stop.mjs lance les tests en fin de tour
// Sans node_modules (projet pas encore installé), le hook ne fait rien.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { extname, join, relative } from 'node:path';
import { spawnSync } from 'node:child_process';

const input = JSON.parse(readFileSync(0, 'utf8') || '{}');
const projectDir = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
const file = input.tool_input?.file_path ?? input.tool_response?.filePath;
if (!file || !existsSync(file)) process.exit(0);

const rel = relative(projectDir, file).replaceAll('\\', '/');
if (rel.startsWith('..') || rel.startsWith('node_modules/') || rel.startsWith('.claude/'))
  process.exit(0);

const ext = extname(file).toLowerCase();
const bin = (name) =>
  join(projectDir, 'node_modules', '.bin', process.platform === 'win32' ? `${name}.cmd` : name);
const run = (name, args) =>
  spawnSync(
    `"${bin(name)}"`,
    args.map((a) => `"${a}"`),
    { cwd: projectDir, shell: true, encoding: 'utf8' },
  );

// Code source ou tests modifiés : les tests unitaires seront lancés en fin de tour.
if (rel.startsWith('src/') && ['.ts', '.html', '.scss'].includes(ext)) {
  const cacheDir = join(projectDir, '.claude', '.cache');
  mkdirSync(cacheDir, { recursive: true });
  writeFileSync(join(cacheDir, 'tests-pending'), new Date().toISOString());
}

if (
  ['.ts', '.js', '.mjs', '.html', '.scss', '.css', '.json', '.md'].includes(ext) &&
  existsSync(bin('prettier'))
) {
  run('prettier', ['--write', '--log-level', 'warn', file]);
}

if (['.ts', '.html'].includes(ext) && existsSync(bin('eslint'))) {
  const res = run('eslint', ['--fix', file]);
  if (res.status !== 0) {
    process.stderr.write(`ESLint signale des erreurs dans ${rel} :\n${res.stdout}${res.stderr}`);
    process.exit(2);
  }
}

process.exit(0);
