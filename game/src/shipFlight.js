export const THRUST = 210;
export const ROTATION_SPEED = 2.6;
export const BRAKE = 260;
export const FUEL_BURN_THRUST = 14;
export const FUEL_BURN_BRAKE = 4;

export function createShip(x, y) {
  return {
    x, y,
    vx: 0, vy: 0,
    angle: -Math.PI / 2,
    fuel: 100,
    hull: 100,
    trail: [],
    thrusting: false,
    braking: false,
  };
}

export function stepShip(ship, input, dt, world) {
  ship.thrusting = false;
  ship.braking = false;

  if (input.left) ship.angle -= ROTATION_SPEED * dt;
  if (input.right) ship.angle += ROTATION_SPEED * dt;

  if (input.up) {
    ship.vx += Math.cos(ship.angle) * THRUST * dt;
    ship.vy += Math.sin(ship.angle) * THRUST * dt;
    ship.thrusting = true;
    ship.fuel = Math.max(0, ship.fuel - FUEL_BURN_THRUST * dt);
  }
  if (input.down) {
    const speed = Math.hypot(ship.vx, ship.vy);
    if (speed > 0) {
      const nx = ship.vx / speed;
      const ny = ship.vy / speed;
      const amt = Math.min(speed, BRAKE * dt);
      ship.vx -= nx * amt;
      ship.vy -= ny * amt;
    }
    ship.braking = true;
    ship.fuel = Math.max(0, ship.fuel - FUEL_BURN_BRAKE * dt);
  }

  // drift: velocity persists
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;

  // clamp to world bounds
  const margin = 30;
  ship.x = Math.max(margin, Math.min(world.width - margin, ship.x));
  ship.y = Math.max(margin, Math.min(world.height - margin, ship.y));

  // trail
  ship.trail.unshift({ x: ship.x, y: ship.y, age: 0 });
  if (ship.trail.length > 22) ship.trail.length = 22;
  for (const t of ship.trail) t.age += dt;
  // remove very old
  while (ship.trail.length > 6 && ship.trail[ship.trail.length - 1].age > 1.6) {
    ship.trail.pop();
  }
}
