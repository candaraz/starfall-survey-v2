import { createMission, startMission, advanceMission, endMission, restartMission } from './mission.js';
import { renderWorld, computeCamera } from './renderWorld.js';
import { drawHud } from './hud.js';
import { attachInput, input } from './input.js';
import { buildStarSystem } from './starSystem.js';
import { recordDiscovery } from './discoveries.js';
import { createShip } from './shipFlight.js';
import { formatTime } from './discoveries.js';

const canvas = document.getElementById('surveyCanvas');
const ctx = canvas.getContext('2d');
const W = canvas.width;
const H = canvas.height;

attachInput();

let mission = createMission(7);

// state machine handled by mission.state

function resetToTitle() {
  mission = createMission(7);
  mission.state = 'title';
}

function startGame() {
  startMission(mission);
  mission.state = 'playing';
}

function render() {
  // background
  ctx.fillStyle = '#050814';
  ctx.fillRect(0, 0, W, H);

  if (mission.state === 'title') {
    drawTitle();
    return;
  }

  // world
  renderWorld(ctx, mission, W, H);

  const cam = { camX: mission.camX || 0, camY: mission.camY || 0 };
  drawHud(ctx, mission, mission.system, mission.ship, cam.camX, cam.camY, W, H);

  if (mission.state === 'end') {
    drawEnd();
  }
}

function drawTitle() {
  ctx.fillStyle = '#cfe8ff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 48px monospace';
  ctx.fillText('STARFALL SURVEY', W / 2, H / 2 - 40);
  ctx.font = '18px monospace';
  ctx.fillStyle = '#9fdcff';
  ctx.fillText('Survey a seeded star system. Scan all 7 planets.', W / 2, H / 2 + 10);
  ctx.fillText('A/D rotate  W thrust  S brake  E scan  ENTER start', W / 2, H / 2 + 44);
  ctx.fillStyle = '#ffe08a';
  ctx.fillText('Press ENTER to launch', W / 2, H / 2 + 90);
  ctx.textAlign = 'left';
}

function drawEnd() {
  // clear banner already cleared in endMission
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = mission.endReason === 'complete' ? '#7fff9a' : '#ff7a7a';
  ctx.font = 'bold 44px monospace';
  const title = mission.endReason === 'complete' ? 'MISSION COMPLETE' : 'MISSION ENDED';
  ctx.fillText(title, W / 2, H / 2 - 120);
  ctx.fillStyle = '#cfe8ff';
  ctx.font = 'bold 20px monospace';
  ctx.fillText(`FINAL DATA: ${mission.data}`, W / 2, H / 2 - 80);
  ctx.fillText(`SURVEYED ${mission.surveyed}/${mission.totalPlanets}`, W / 2, H / 2 - 50);
  // survey log
  ctx.font = '13px monospace';
  ctx.fillStyle = '#ffe08a';
  ctx.fillText('SURVEY LOG', W / 2, H / 2 - 10);
  ctx.textAlign = 'left';
  let y = H / 2 + 12;
  for (const e of mission.surveyLog) {
    ctx.fillStyle = '#ffe08a';
    ctx.fillText(e.stamp, W / 2 - 200, y);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`${e.planet} — ${e.discovery}`, W / 2 - 120, y);
    y += 16;
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#9fdcff';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('Press R to restart', W / 2, H - 40);
  ctx.textAlign = 'left';
}

// game loop
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  // title start
  if (mission.state === 'title' && input.enter) {
    input.enter = false;
    startGame();
  }
  // restart
  if (mission.state === 'end' && input.r) {
    input.r = false;
    restartMission(mission);
    mission.state = 'playing';
  }

  if (mission.state === 'playing') {
    advanceMission(mission, input, dt);
  }

  render();
  requestAnimationFrame(loop);
}
// ---------- screenshot scenes ----------

function setupCover() {
  mission = createMission(7);
  startMission(mission);
  mission.state = 'playing';

  // logged planets (3 discoveries) with distinct increasing stamps
  const planets = mission.system.planets;
  const byName = (n) => planets.find((p) => p.name === n);

  // first
  mission.clock = 540 - 75;
  recordDiscovery(mission, byName('FROSTVEIL'));
  // second
  mission.clock = 540 - 200;
  recordDiscovery(mission, byName('AZURE DEEP'));
  // third
  mission.clock = 540 - 350;
  recordDiscovery(mission, byName('EMBERIS'));

  // final mid-mission state
  mission.clock = 540 - 360; // 180
  mission.fuel = 64;
  mission.ship.fuel = 64;
  mission.data = 360;
  mission.surveyed = 3;
  mission.mapRevealed = false;

  // target planet for approach
  const target = byName('DUNESPAN');
  // ship 240px left of target, facing right
  mission.ship.x = target.x - 240;
  mission.ship.y = target.y;
  mission.ship.angle = 0;
  mission.ship.vx = 120;
  mission.ship.vy = 0;
  mission.ship.thrusting = true;
  // trail with >=6 segments
  mission.ship.trail = [];
  for (let i = 0; i < 10; i++) {
    mission.ship.trail.push({ x: mission.ship.x - (i + 1) * 16, y: mission.ship.y, age: i * 0.08 });
  }
  // sparkles none
  mission.banner = '';
  mission.bannerTimer = 0;
  mission.sparkles = [];
}

function setupScan() {
  mission = createMission(7);
  startMission(mission);
  mission.state = 'playing';

  const planets = mission.system.planets;
  const target = planets.find((p) => p.name === 'PRISMERE');
  // one discovery logged
  mission.clock = 540 - 60;
  recordDiscovery(mission, planets.find((p) => p.name === 'FROSTVEIL'));
  mission.clock = 540 - 120;
  mission.fuel = 82;
  mission.ship.fuel = 82;
  mission.data = 120;
  mission.surveyed = 1;

  // position ship in scan range
  mission.ship.x = target.x - 60;
  mission.ship.y = target.y - 40;
  mission.ship.angle = Math.atan2(target.y - mission.ship.y, target.x - mission.ship.x);
  mission.ship.vx = 0;
  mission.ship.vy = 0;
  mission.ship.trail = [];
  target.scanProgress = 0.47;
  mission.scanningPlanet = target;
  mission.scanProgressValue = 0.47;
  mission.banner = '';
  mission.bannerTimer = 0;
  mission.sparkles = [];
}

function setupDiscovery() {
  mission = createMission(7);
  startMission(mission);
  mission.state = 'playing';

  const planets = mission.system.planets;
  const target = planets.find((p) => p.name === 'EMBERIS');
  mission.clock = 540 - 90;
  recordDiscovery(mission, target);
  mission.clock = 540 - 100;
  mission.fuel = 90;
  mission.ship.fuel = 90;
  mission.data = 120;
  mission.surveyed = 1;

  mission.ship.x = target.x - 90;
  mission.ship.y = target.y - 60;
  mission.ship.angle = Math.atan2(target.y - mission.ship.y, target.x - mission.ship.x);
  mission.ship.vx = 0;
  mission.ship.vy = 0;
  mission.ship.trail = [];
  mission.bannerTimer = 3.2;
  // ensure banner set by recordDiscovery; keep
  mission.scanningPlanet = null;
  mission.scanProgressValue = 0;
}

function setupEnd() {
  mission = createMission(7);
  startMission(mission);
  // record 7 discoveries with distinct increasing stamps
  const planets = mission.system.planets;
  const order = ['FROSTVEIL', 'AZURE DEEP', 'EMBERIS', 'DUNESPAN', 'PRISMERE', 'VERDANTA', 'GALEHOLD'];
  const stampsElapsed = [60, 120, 210, 300, 390, 450, 490];
  for (let i = 0; i < order.length; i++) {
    mission.clock = 540 - stampsElapsed[i];
    recordDiscovery(mission, planets.find((p) => p.name === order[i]));
  }
  mission.clock = 540 - 510; // 30
  mission.fuel = 28;
  mission.ship.fuel = 28;
  mission.data = 840;
  mission.surveyed = 7;
  mission.mapRevealed = true;
  mission.state = 'end';
  mission.endReason = 'complete';
  mission.banner = '';
  mission.bannerTimer = 0;
  mission.scanningPlanet = null;
  mission.scanProgressValue = 0;
  // ship position
  mission.ship.x = mission.system.starbase.x + 60;
  mission.ship.y = mission.system.starbase.y + 60;
  mission.ship.vx = 0;
  mission.ship.vy = 0;
  mission.ship.trail = [];
}

function setupShot(name) {
  if (name === 'cover') setupCover();
  else if (name === 'scan') setupScan();
  else if (name === 'discovery') setupDiscovery();
  else if (name === 'end') setupEnd();
}

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

if (shot) {
  setupShot(shot);
  let frames = 0;
  function frame() {
    render();
    frames += 1;
    if (frames < 2) {
      requestAnimationFrame(frame);
    } else {
      window.__shotReady = true;
    }
  }
  requestAnimationFrame(frame);
} else {
  requestAnimationFrame(loop);
}
