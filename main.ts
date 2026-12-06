// main.ts — the entrypoint the grader runs (Node 22, standard library
// only). It hands the game in: it copies this repository's game/ and
// screenshots/ into the output directory and writes /output/dossier.json
// with the vendored make.fun library, which summarises the game for the
// judge. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Fail fast, with a plain message, when the game itself is missing,
// instead of handing in an empty output directory.
if (!existsSync(join(repoRoot, 'game', 'index.html'))) {
  console.error('main.ts: game/index.html is missing; nothing to hand in.');
  process.exitCode = 1;
  process.exit(1);
}

// The output directory must sit outside the repository: an output inside
// game/ or screenshots/ would be copied into itself, and one at the repo
// root would overwrite the entry. The grader's /output is outside by
// construction; this guards a local run against a typo.
import { resolve } from 'node:path';
const outResolved = resolve(outDir);
const repoResolved = resolve(repoRoot);
if (outResolved === repoResolved || outResolved.startsWith(repoResolved + '/')) {
  console.error('main.ts: MAKEFUN_OUTPUT_DIR must be outside the repository.');
  process.exitCode = 1;
  process.exit(1);
}

// The output directory itself is never removed: only its game/,
// screenshots/ and dossier.json are written, so a stale file from an
// earlier run cannot survive beside them.
mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

// The caps the gate enforces: the dossier's text budget, at most 4
// screenshots of 256 KiB each, and the game tree's file and byte caps.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
  console.log('dossier.json written to ' + outDir);
} catch (err) {
  if (err instanceof DossierError) {
    console.error('main.ts: no dossier.json written: ' + err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
