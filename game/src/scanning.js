import { recordDiscovery } from './discoveries.js';

export const SCAN_RANGE = 150;
export const SCAN_DURATION = 2.4;

export function nearestPlanet(ship, planets) {
  let best = null;
  let bestDist = Infinity;
  for (const p of planets) {
    const d = Math.hypot(p.x - ship.x, p.y - ship.y);
    if (d < bestDist) { bestDist = d; best = p; }
  }
  return { planet: best, distance: bestDist };
}

export function updateScan(mission, ship, planets, dt, input) {
  const range = SCAN_RANGE;
  let active = null;
  for (const p of planets) {
    if (p.scanned) { p.scanProgress = 1; continue; }
    const d = Math.hypot(p.x - ship.x, p.y - ship.y);
    if (d <= range && input.scan) {
      p.scanProgress = Math.min(1, p.scanProgress + dt / SCAN_DURATION);
      active = p;
      if (p.scanProgress >= 1) {
        recordDiscovery(mission, p);
      }
    }
  }
  mission.scanningPlanet = active;
  // expose live progress for HUD
  mission.scanProgressValue = active ? active.scanProgress : 0;
}
