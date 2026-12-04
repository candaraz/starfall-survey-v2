import { createRng } from './rng.js';

export const WORLD_WIDTH = 4200;
export const WORLD_HEIGHT = 3000;

export function buildStarSystem(seed = 7) {
  const rng = createRng(seed);
  const cx = WORLD_WIDTH / 2;
  const cy = WORLD_HEIGHT / 2;

  const star = { x: cx, y: cy, radius: 62, color: '#ffd27a' };
  const starbase = { x: cx + 230, y: cy - 170, radius: 22, color: '#7fd3ff' };
  const belt = { cx, cy, inner: 860, outer: 1080 };

  const planetSpecs = [
    { name: 'EMBERIS', type: 'Lava World', atmosphere: 'Thin CO2', discovery: 'Ancient Ruins', color: '#ff5a3c', radius: 54 },
    { name: 'FROSTVEIL', type: 'Ice World', atmosphere: 'Nitrogen', discovery: 'Ice Geysers', color: '#9fdcff', radius: 50 },
    { name: 'AZURE DEEP', type: 'Ocean World', atmosphere: 'Oxygen', discovery: 'Living Reef', color: '#2f7bff', radius: 60 },
    { name: 'DUNESPAN', type: 'Desert World', atmosphere: 'Dry Air', discovery: 'Buried Ark', color: '#d9a05b', radius: 52 },
    { name: 'PRISMERE', type: 'Crystal World', atmosphere: 'Crystal Mist', discovery: 'Singing Crystals', color: '#c77dff', radius: 48 },
    { name: 'VERDANTA', type: 'Jungle World', atmosphere: 'Humid', discovery: 'Storm Cellar fuel cache', color: '#3ecf6a', radius: 57, refillsFuel: true },
    { name: 'GALEHOLD', type: 'Gas Giant', atmosphere: 'Hydrogen', discovery: 'Signal Beacon', color: '#e6c36a', radius: 96, revealsMap: true },
  ];

  const positions = [
    [cx + 1500, cy - 220],
    [cx - 1600, cy + 420],
    [cx + 420, cy - 1380],
    [cx + 620, cy - 420],
    [cx + 1280, cy + 1080],
    [cx - 1720, cy + 220],
    [cx + 220, cy + 1480],
  ];

  const planets = planetSpecs.map((spec, i) => ({
    ...spec,
    x: positions[i][0],
    y: positions[i][1],
    scanProgress: 0,
    scanned: false,
    scanRange: 150,
  }));

  // tiny seeded jitter so positions are "generated" but stable
  for (const p of planets) {
    p.x += Math.round((rng() - 0.5) * 6);
    p.y += Math.round((rng() - 0.5) * 6);
  }

  return { width: WORLD_WIDTH, height: WORLD_HEIGHT, star, starbase, belt, planets, seed };
}
