import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
// The grader runs with a foreign cwd (code mounted at /bot), so bare
// cwd-relative paths like 'game' never resolve. Root the sources at the
// script's own directory, with MAKEFUN_BOT_DIR as an explicit override.
const botDir = process.env.MAKEFUN_BOT_DIR ?? dirname(fileURLToPath(import.meta.url));

// Hand-in program: stage game/ and screenshots/, then build the dossier.
function main(): void {
  mkdirSync(outputDir, { recursive: true });

  const gameSource = join(botDir, 'game');
  const gameDestination = join(outputDir, 'game');
  if (existsSync(gameSource)) {
    cpSync(gameSource, gameDestination, { recursive: true });
  }

  const screenshotsSource = join(botDir, 'screenshots');
  const screenshotsDestination = join(outputDir, 'screenshots');
  if (existsSync(screenshotsSource)) {
    cpSync(screenshotsSource, screenshotsDestination, { recursive: true });
  }

  try {
    const bytes = buildDossier(outputDir, {
      text_max_bytes: 163840,
      screenshots: { max: 4, max_bytes: 262144 },
      game_max_files: 993,
      game_max_bytes: 50331648,
      game_path_max_bytes: 1000,
    });
    writeFileSync(join(outputDir, 'dossier.json'), bytes);
  } catch (error) {
    if (error instanceof DossierError) {
      console.log(`main.ts: no dossier.json written: ${error.message}`);
      process.exitCode = 1;
      return;
    }
    throw error;
  }
}

main();
