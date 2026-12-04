import { nearestPlanet } from './scanning.js';

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function drawBar(ctx, x, y, w, h, frac, color) {
  frac = Math.max(0, Math.min(1, frac));
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w * frac, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.strokeRect(x, y, w, h);
}

function nextSite(mission) {
  const unsurveyed = mission.system.planets.filter((p) => !p.scanned);
  let target = null;
  let bestDist = Infinity;
  const list = unsurveyed.length ? unsurveyed : mission.system.planets;
  for (const p of list) {
    const d = Math.hypot(p.x - mission.ship.x, p.y - mission.ship.y);
    if (d < bestDist) { bestDist = d; target = p; }
  }
  if (!target) return 'NEXT SITE: NONE';
  const d = Math.hypot(target.x - mission.ship.x, target.y - mission.ship.y);
  const status = target.scanned ? 'SURVEYED' : 'SURVEY PENDING';
  return `NEXT SITE: ${target.name} — ${Math.round(d)} km — ${status}`;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawHud(ctx, mission, system, ship, camX, camY, W, H) {
  // top bar
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(0, 0, W, 52);

  ctx.fillStyle = '#cfe8ff';
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`FUEL ${Math.round((mission.fuel / mission.fuelMax) * 100)}%`, 16, 18);
  drawBar(ctx, 16, 24, 130, 8, mission.fuel / mission.fuelMax, '#3ecf6a');

  ctx.fillText(`HULL ${Math.round(mission.hull)}%`, 170, 18);
  drawBar(ctx, 170, 24, 130, 8, mission.hull / 100, '#7fd3ff');

  ctx.fillText(`DATA ${mission.data}`, 320, 18);
  ctx.fillText(`CLOCK ${formatClock(mission.clock)}`, 430, 18);
  ctx.fillText(`SURVEYED ${mission.surveyed}/${mission.totalPlanets}`, 560, 18);

  // objective line
  ctx.fillStyle = '#ffe08a';
  ctx.font = 'bold 15px monospace';
  ctx.fillText(nextSite(mission), 16, 44);

  // minimap
  drawMinimap(ctx, mission, system, W, H);

  // survey log panel
  drawSurveyLog(ctx, mission, W, H);

  // planet data panel (single)
  drawPlanetDataPanel(ctx, mission, system, ship, W, H);

  // sparkles (world space)
  ctx.save();
  ctx.translate(-camX, -camY);
  for (const sp of mission.sparkles) {
    ctx.globalAlpha = Math.max(0, sp.life);
    ctx.fillStyle = sp.color;
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  // banner
  if (mission.state === 'playing' && mission.bannerTimer > 0 && mission.banner) {
    ctx.font = 'bold 16px monospace';
    const tw = ctx.measureText(mission.banner).width + 40;
    const bx = (W - tw) / 2;
    ctx.fillStyle = 'rgba(255,220,80,0.95)';
    roundRect(ctx, bx, 60, tw, 34, 6);
    ctx.fill();
    ctx.fillStyle = '#2a1a00';
    ctx.textAlign = 'center';
    ctx.fillText(mission.banner, W / 2, 82);
    ctx.textAlign = 'left';
  }
}

function drawMinimap(ctx, mission, system, W, H) {
  const mw = 150, mh = 106;
  const mx = W - mw - 12, my = 60;
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  roundRect(ctx, mx, my, mw, mh, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.3)';
  ctx.stroke();

  const sx = mx + 4, sy = my + 4;
  const sw = mw - 8, sh = mh - 8;
  const toMap = (wx, wy) => ({
    x: sx + (wx / system.width) * sw,
    y: sy + (wy / system.height) * sh,
  });

  // star
  const sp = toMap(system.star.x, system.star.y);
  ctx.fillStyle = '#ffd27a';
  ctx.beginPath(); ctx.arc(sp.x, sp.y, 3, 0, Math.PI * 2); ctx.fill();

  // starbase
  const bp = toMap(system.starbase.x, system.starbase.y);
  ctx.fillStyle = '#7fd3ff';
  ctx.fillRect(bp.x - 2, bp.y - 2, 4, 4);

  // planets
  for (const p of system.planets) {
    const revealed = p.scanned || mission.mapRevealed;
    const pt = toMap(p.x, p.y);
    ctx.globalAlpha = revealed ? 1 : 0.25;
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, 2.5, 0, Math.PI * 2); ctx.fill();
    if (p.scanned) {
      ctx.strokeStyle = '#7fff9a';
      ctx.beginPath(); ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  // ship
  const shp = toMap(mission.ship.x, mission.ship.y);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(shp.x, shp.y, 3, 0, Math.PI * 2); ctx.fill();
}

function drawSurveyLog(ctx, mission, W, H) {
  const pw = 250, ph = 260;
  const px = W - pw - 12, py = 176;
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  roundRect(ctx, px, py, pw, ph, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.3)';
  ctx.stroke();

  ctx.fillStyle = '#cfe8ff';
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('SURVEY LOG', px + 10, py + 18);

  ctx.font = '11px monospace';
  let y = py + 36;
  const entries = mission.surveyLog.slice(-8);
  for (const e of entries) {
    ctx.fillStyle = '#ffe08a';
    ctx.fillText(e.stamp, px + 10, y);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`${e.planet} — ${e.discovery}`, px + 78, y);
    y += 16;
  }
  if (entries.length === 0) {
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillText('No discoveries yet.', px + 10, y);
  }
}

function drawPlanetDataPanel(ctx, mission, system, ship, W, H) {
  // single panel, single place
  let planet = mission.scanningPlanet;
  if (!planet) {
    const nr = nearestPlanet(ship, system.planets);
    planet = nr.planet;
  }
  if (!planet) return;

  const pw = 300, ph = 150;
  const px = 16, py = H - ph - 16;
  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  roundRect(ctx, px, py, pw, ph, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.stroke();

  ctx.fillStyle = '#cfe8ff';
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('PLANET DATA', px + 10, py + 18);

  ctx.font = '12px monospace';
  let y = py + 38;
  const line = (label, value) => {
    ctx.fillStyle = '#9fdcff';
    ctx.fillText(label, px + 10, y);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(value, px + 110, y);
    y += 16;
  };
  line('NAME', planet.name);
  line('TYPE', planet.type);
  line('ATMOSPHERE', planet.atmosphere);
  line('STATUS', planet.scanned ? 'SURVEYED' : 'PENDING');

  // scan percentage only when scanning this planet
  if (mission.scanningPlanet && mission.scanningPlanet.name === planet.name) {
    const pct = Math.round(mission.scanProgressValue * 100);
    ctx.fillStyle = '#9fdcff';
    ctx.fillText('SCAN', px + 10, y);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`${pct}%`, px + 110, y);
    y += 6;
    // bar
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.fillRect(px + 10, y + 4, pw - 20, 8);
    ctx.fillStyle = '#7fd3ff';
    ctx.fillRect(px + 10, y + 4, (pw - 20) * mission.scanProgressValue, 8);
    y += 16;
  } else {
    const d = Math.hypot(planet.x - ship.x, planet.y - ship.y);
    ctx.fillStyle = '#9fdcff';
    ctx.fillText('DISTANCE', px + 10, y);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`${Math.round(d)} km`, px + 110, y);
    y += 16;
  }
}
