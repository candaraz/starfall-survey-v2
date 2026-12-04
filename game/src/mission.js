import { buildStarSystem } from './starSystem.js';
import { createShip } from './shipFlight.js';
import { updateScan, SCAN_RANGE } from './scanning.js';
import { recordDiscovery } from './discoveries.js';
import { stepShip } from './shipFlight.js';

export function createMission(seed = 7) {
  const system = buildStarSystem(seed);
  const ship = createShip(system.starbase.x + 40, system.starbase.y + 40);
  ship.angle = Math.atan2(system.star.y - ship.y, system.star.x - ship.x);
  const mission = {
    seed,
    system,
    ship,
    state: 'title', // title | playing | end
    clock: 540,
    totalTime: 540,
    fuel: 100,
    fuelMax: 100,
    hull: 100,
    data: 0,
    surveyed: 0,
    totalPlanets: system.planets.length,
    surveyLog: [],
    banner: '',
    bannerTimer: 0,
    sparkles: [],
    mapRevealed: false,
    endReason: '', // 'complete' | 'ended'
    scanningPlanet: null,
    scanProgressValue: 0,
  };
  return mission;
}

export function startMission(mission) {
  mission.state = 'playing';
  mission.clock = 540;
  mission.fuel = 100;
  mission.hull = 100;
  mission.data = 0;
  mission.surveyed = 0;
  mission.surveyLog = [];
  mission.banner = '';
  mission.bannerTimer = 0;
  mission.sparkles = [];
  mission.mapRevealed = false;
  mission.endReason = '';
  mission.scanningPlanet = null;
  mission.scanProgressValue = 0;
  for (const p of mission.system.planets) {
    p.scanned = false;
    p.scanProgress = 0;
  }
  const sb = mission.system.starbase;
  mission.ship.x = sb.x + 50;
  mission.ship.y = sb.y + 50;
  mission.ship.vx = 0;
  mission.ship.vy = 0;
  mission.ship.trail = [];
  mission.ship.fuel = mission.fuel;
  mission.ship.hull = mission.hull;
}

export function advanceMission(mission, input, dt) {
  if (mission.state !== 'playing') return;
  // sync ship resources
  mission.ship.fuel = mission.fuel;
  // flight
  stepShip(mission.ship, input, dt, mission.system);
  mission.fuel = mission.ship.fuel;
  mission.hull = mission.ship.hull;

  updateScan(mission, mission.ship, mission.system.planets, dt, input);

  // clock
  mission.clock = Math.max(0, mission.clock - dt);

  // sparkles
  for (const sp of mission.sparkles) {
    sp.x += sp.vx * dt;
    sp.y += sp.vy * dt;
    sp.vy += 40 * dt;
    sp.life -= dt * 0.9;
  }
  mission.sparkles = mission.sparkles.filter((s) => s.life > 0);

  // banner
  if (mission.bannerTimer > 0) {
    mission.bannerTimer -= dt;
    if (mission.bannerTimer <= 0) {
      mission.banner = '';
      mission.bannerTimer = 0;
    }
  }

  // end conditions
  const ship = mission.ship;
  const sb = mission.system.starbase;
  const distToBase = Math.hypot(ship.x - sb.x, ship.y - sb.y);
  if (mission.surveyed >= mission.totalPlanets) {
    endMission(mission, 'complete');
  } else if (mission.clock <= 0) {
    endMission(mission, 'ended');
  } else if (mission.fuel <= 0 && distToBase > 80) {
    endMission(mission, 'ended');
  }
}

export function endMission(mission, reason) {
  mission.state = 'end';
  mission.endReason = reason;
  mission.banner = '';
  mission.bannerTimer = 0;
}

export function restartMission(mission) {
  startMission(mission);
  mission.state = 'playing';
}
