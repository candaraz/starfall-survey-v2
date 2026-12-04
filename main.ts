import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// Hand-in program: stage game/ and screenshots/, then build the dossier.
function main(): void {
  mkdirSync(outputDir, { recursive: true });

  const gameSource = 'game';
  const gameDestination = join(outputDir, 'game');
  if (existsSync(gameSource)) {
    cpSync(gameSource, gameDestination, { recursive: true });
  }

  const screenshotsSource = 'screenshots';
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
