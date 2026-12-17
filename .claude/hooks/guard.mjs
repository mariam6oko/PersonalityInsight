// Hook PreToolUse : bloque les actions dangereuses avant leur exécution.
// - écriture dans un fichier .env (sauf .env.example)
// - commandes Git risquées (push forcé, --no-verify, ajout de .env, reset --hard)
// Code de sortie 2 = action refusée, le message stderr est renvoyé à Claude.
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';

const input = JSON.parse(readFileSync(0, 'utf8') || '{}');
const tool = input.tool_name ?? '';
const toolInput = input.tool_input ?? {};

function deny(reason) {
  process.stderr.write(`Bloqué par .claude/hooks/guard.mjs : ${reason}\n`);
  process.exit(2);
}

if (['Edit', 'Write', 'NotebookEdit'].includes(tool)) {
  const name = basename(String(toolInput.file_path ?? ''));
  if (/^\.env(\..+)?$/.test(name) && name !== '.env.example') {
    deny(`les secrets (${name}) se modifient à la main, pas par Claude.`);
  }
}

if (tool === 'Bash' || tool === 'PowerShell') {
  const cmd = String(toolInput.command ?? '');
  const rules = [
    [/git\s+push\b.*(--force\b|\s-f\b|--force-with-lease)/, 'push forcé interdit.'],
    [
      /git\s+(commit|push|merge)\b.*--no-verify/,
      '--no-verify interdit : corriger plutôt les hooks Git en échec.',
    ],
    [/git\s+add\b.*\.env(?!\.example)(\s|$)/, 'ne jamais indexer un fichier .env.'],
    [/git\s+reset\s+--hard/, 'reset --hard interdit sans demande explicite de l’utilisatrice.'],
    [
      /git\s+push\b.*\bmain\b/,
      'pas de push direct sur main : passer par une branche et une PR/MR.',
    ],
  ];
  for (const [pattern, reason] of rules) {
    if (pattern.test(cmd)) deny(reason);
  }
}

process.exit(0);
