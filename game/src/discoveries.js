export function formatTime(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `T+${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export function createSparkles(x, y, color) {
  const out = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    out.push({
      x, y,
      vx: Math.cos(a) * (60 + Math.random() * 80),
      vy: Math.sin(a) * (60 + Math.random() * 80),
      life: 1.0,
      color,
      size: 2 + Math.random() * 3,
    });
  }
  return out;
}

export function recordDiscovery(mission, planet) {
  if (!planet || planet.scanned) return false;
  planet.scanned = true;
  planet.scanProgress = 1;

  mission.surveyed = (mission.surveyed || 0) + 1;
  mission.data = (mission.data || 0) + 120;

  if (planet.refillsFuel) {
    mission.fuel = Math.min(mission.fuelMax, mission.fuel + 45);
  }
  if (planet.revealsMap) {
    mission.mapRevealed = true;
  }

  const elapsed = mission.totalTime - mission.clock;
  const stamp = formatTime(elapsed);
  mission.surveyLog.push({
    planet: planet.name,
    discovery: planet.discovery,
    stamp,
  });

  mission.banner = `DISCOVERED: ${planet.discovery}  (+120 DATA)`;
  mission.bannerTimer = 3.2;

  const sparkles = createSparkles(planet.x, planet.y, planet.color);
  mission.sparkles = mission.sparkles.concat(sparkles);

  return true;
}
