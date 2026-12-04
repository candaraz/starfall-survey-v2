import { WORLD_WIDTH, WORLD_HEIGHT } from './starSystem.js';

function darken(hex, amt = 0.4) {
  const h = String(hex).replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgb(${Math.round(r * amt)},${Math.round(g * amt)},${Math.round(b * amt)})`;
}

export function computeCamera(ship, canvasW, canvasH) {
  let camX = ship.x - canvasW / 2;
  let camY = ship.y - canvasH / 2;
  camX = Math.max(0, Math.min(WORLD_WIDTH - canvasW, camX));
  camY = Math.max(0, Math.min(WORLD_HEIGHT - canvasH, camY));
  return { camX, camY };
}

export function renderWorld(ctx, mission, canvasW, canvasH) {
  const { system, ship } = mission;
  const { camX, camY } = computeCamera(ship, canvasW, canvasH);
  mission.camX = camX;
  mission.camY = camY;

  ctx.save();
  ctx.translate(-camX, -camY);

  // background stars (deterministic-ish)
  // star glow
  const star = system.star;
  const glow = ctx.createRadialGradient(star.x, star.y, 0, star.x, star.y, 260);
  glow.addColorStop(0, 'rgba(255,210,120,0.5)');
  glow.addColorStop(1, 'rgba(255,210,120,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(star.x - 260, star.y - 260, 520, 520);

  // star body radial gradient
  const bodyGrad = ctx.createRadialGradient(star.x, star.y, 0, star.x, star.y, star.radius);
  bodyGrad.addColorStop(0, '#fff7e6');
  bodyGrad.addColorStop(0.45, star.color);
  bodyGrad.addColorStop(1, '#b85a1a');
  ctx.beginPath();
  ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // asteroid belt
  ctx.strokeStyle = 'rgba(180,170,150,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(system.belt.cx, system.belt.cy, (system.belt.inner + system.belt.outer) / 2, 0, Math.PI * 2);
  ctx.stroke();
  // belt particles
  ctx.fillStyle = 'rgba(200,190,170,0.5)';
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const r = (system.belt.inner + system.belt.outer) / 2 + ((i * 37) % 40) - 20;
    const x = system.belt.cx + Math.cos(a) * r;
    const y = system.belt.cy + Math.sin(a) * r;
    ctx.fillRect(x, y, 2, 2);
  }

  // planets
  for (const p of system.planets) {
    const revealed = p.scanned || mission.mapRevealed;
    const alpha = revealed ? 1 : 0.6;
    ctx.globalAlpha = alpha;
    // planet body
    const grad = ctx.createRadialGradient(p.x - p.radius * 0.3, p.y - p.radius * 0.3, 2, p.x, p.y, p.radius);
    grad.addColorStop(0, p.color);
    grad.addColorStop(1, darken(p.color));
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();
    // scanned marker
    if (p.scanned) {
      ctx.strokeStyle = '#7fff9a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius + 6, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  // scan ring
  const sp = mission.scanningPlanet;
  if (sp) {
    const prog = sp.scanProgress || 0;
    ctx.strokeStyle = 'rgba(120,220,255,0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, sp.radius + 18, -Math.PI / 2, -Math.PI / 2 + prog * Math.PI * 2);
    ctx.stroke();
    // full faint ring
    ctx.strokeStyle = 'rgba(120,220,255,0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, sp.radius + 18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.round(prog * 100)}%`, sp.x, sp.y - sp.radius - 26);
    ctx.textAlign = 'left';
  }

  // starbase
  const sb = system.starbase;
  ctx.fillStyle = sb.color;
  ctx.beginPath();
  ctx.arc(sb.x, sb.y, sb.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(sb.x, sb.y, sb.radius, 0, Math.PI * 2);
  ctx.stroke();

  // ship trail
  const trail = ship.trail;
  for (let i = 0; i < trail.length - 1; i++) {
    const a = trail[i];
    const b = trail[i + 1];
    const alpha = Math.max(0, 1 - i / trail.length) * 0.8;
    ctx.strokeStyle = `rgba(120,200,255,${alpha})`;
    ctx.lineWidth = Math.max(1, 4 - i * 0.15);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  // ship
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);
  // engine flame
  if (ship.thrusting) {
    ctx.fillStyle = 'rgba(255,140,40,0.95)';
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(-26 - Math.random() * 8, -5);
    ctx.lineTo(-26 - Math.random() * 8, 5);
    ctx.closePath();
    ctx.fill();
  }
  // body
  ctx.fillStyle = '#e8f0ff';
  ctx.beginPath();
  ctx.moveTo(16, 0);
  ctx.lineTo(-12, 9);
  ctx.lineTo(-8, 0);
  ctx.lineTo(-12, -9);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#4a90d9';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}
