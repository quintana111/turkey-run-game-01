// The world: obstacle and pickup spawning, the three zones, distance, and
// collisions. One job: everything the turkey runs into; how it looks and
// how the bird moves live elsewhere.
import {
  FARMER_HIT_GAIN,
  FARMER_MUD_GAIN,
  GOAL_M,
  GROUND_Y,
  SCORE_CORN,
  SCORE_FEATHER,
  SCORE_PER_M,
  SCORE_ZONE_BONUS,
  ZONES,
} from './config.js';

function zoneAt(distanceM) {
  for (const z of ZONES) if (distanceM < z.to) return z;
  return ZONES[ZONES.length - 1];
}

function makeObstacle(kind, x, rng) {
  const base = { kind, x, passed: false, hit: false, seed: rng.next() };
  switch (kind) {
    case 'fence': return { ...base, w: 26, h: 78, y: GROUND_Y };
    case 'hay': return { ...base, w: 84, h: 62, y: GROUND_Y };
    case 'pumpkin': return { ...base, w: 58, h: 52, y: GROUND_Y, roll: 0 };
    case 'scarecrow': return { ...base, w: 46, h: 130, y: GROUND_Y };
    case 'corn': return { ...base, w: 70, h: 150, y: GROUND_Y };
    case 'oven': return { ...base, w: 110, h: 120, y: GROUND_Y, flame: 0 };
    case 'pot': return { ...base, w: 64, h: 46, y: GROUND_Y };
    case 'mud': return { ...base, w: 130, h: 14, y: GROUND_Y };
    case 'knife': return { ...base, w: 20, h: 64, y: -80, vy: 0, warn: 0.55, stuck: false };
    default: return { ...base, w: 40, h: 60, y: GROUND_Y };
  }
}

function makePickup(kind, x, y, rng) {
  return { kind, x, y, taken: false, bob: rng.next() * Math.PI * 2 };
}

export function createWorld(rng) {
  const world = {
    obstacles: [],
    pickups: [],
    distanceM: 0,
    score: 0,
    lives: 3,
    zone: ZONES[0],
    zoneIndex: 0,
    spawnTimer: 1.2,
    escaped: false,
    inMud: false,
    shake: 0,

    reset() {
      this.obstacles = [];
      this.pickups = [];
      this.distanceM = 0;
      this.score = 0;
      this.lives = 3;
      this.zone = ZONES[0];
      this.zoneIndex = 0;
      this.spawnTimer = 1.2;
      this.escaped = false;
      this.inMud = false;
    },

    // Advance the world one step. Returns events the loop turns into sound
    // and farmer moves: { hit, mud, pickup, feather, zoneChange, escaped }.
    update(dt, turkey, farmer) {
      const events = { hit: false, mud: false, pickup: 0, feather: false, zoneChange: false, escaped: false };
      const speed = turkey.speed * (this.inMud ? 0.55 : 1);
      const dx = speed * dt;
      this.distanceM += (dx / 42) * (turkey.dashTime > 0 ? 1.6 : 1);
      this.score += (dx / 42) * SCORE_PER_M;
      this.inMud = false;

      const zone = zoneAt(this.distanceM);
      if (zone !== this.zone) {
        this.zone = zone;
        this.zoneIndex = ZONES.indexOf(zone);
        this.score += SCORE_ZONE_BONUS;
        events.zoneChange = true;
      }
      if (this.distanceM >= GOAL_M) {
        this.escaped = true;
        events.escaped = true;
        return events;
      }

      // Spawn ahead of the screen.
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        const [lo, hi] = this.zone.spawnEvery;
        this.spawnTimer = rng.range(lo, hi);
        const kind = rng.pick(this.zone.kinds);
        const x = 1320 + rng.range(0, 160);
        this.obstacles.push(makeObstacle(kind, x, rng));
        // Pickups ride between dangers: corn often, a golden feather rarely.
        const roll = rng.next();
        if (roll < 0.42) {
          this.pickups.push(makePickup('corn', x + rng.range(90, 220), GROUND_Y - rng.range(90, 190), rng));
        } else if (roll < 0.48) {
          this.pickups.push(makePickup('feather', x + rng.range(120, 260), GROUND_Y - 220, rng));
        } else if (roll < 0.52) {
          this.pickups.push(makePickup('pie', x + rng.range(120, 240), GROUND_Y - 130, rng));
        }
      }

      const px = turkey.x;
      const top = turkey.y - turkey.height;
      const bottom = turkey.y;
      for (const ob of this.obstacles) {
        ob.x -= dx;
        if (ob.kind === 'knife') {
          if (ob.warn > 0) {
            ob.warn -= dt;
            ob.x = px + Math.sin(ob.seed * 40) * 30; // telegraphed: hovers over the bird
          } else if (!ob.stuck) {
            ob.vy += 2600 * dt;
            ob.y += ob.vy * dt;
            if (ob.y >= GROUND_Y - 10) {
              ob.y = GROUND_Y - 10;
              ob.stuck = true;
            }
          }
        }
        if (ob.kind === 'pumpkin') ob.roll += dt * 6;
        if (ob.kind === 'oven') ob.flame += dt;
        if (ob.x + ob.w < -80) continue;

        // Collision: a small forgiving box for the bird.
        const bx0 = px - 24;
        const bx1 = px + 24;
        const by0 = top + 8;
        const by1 = bottom - 2;
        const ox0 = ob.x;
        const ox1 = ob.x + ob.w;
        const oy0 = ob.kind === 'knife' ? ob.y : GROUND_Y - ob.h;
        const oy1 = ob.kind === 'knife' ? ob.y + ob.h : GROUND_Y;
        const overlap = bx1 > ox0 + 4 && bx0 < ox1 - 4 && by1 > oy0 + 6 && by0 < oy1 - 2;
        if (ob.kind === 'mud') {
          if (overlap) this.inMud = true;
          continue;
        }
        if (overlap && !ob.hit && turkey.invincible <= 0) {
          ob.hit = true;
          this.lives -= 1;
          events.hit = true;
          turkey.hurt();
          farmer.gain(FARMER_HIT_GAIN);
          this.shake = 0.35;
        }
      }
      if (this.inMud) {
        farmer.gain(FARMER_MUD_GAIN * dt);
        events.mud = true;
      }

      for (const p of this.pickups) {
        p.x -= dx;
        p.bob += dt * 4;
        if (p.taken || p.x < -40) continue;
        const dxp = p.x - px;
        const dyp = p.y - (top + turkey.height / 2);
        if (Math.abs(dxp) < 46 && Math.abs(dyp) < 52) {
          p.taken = true;
          if (p.kind === 'corn') {
            this.score += SCORE_CORN;
            events.pickup += SCORE_CORN;
          } else if (p.kind === 'feather') {
            this.score += SCORE_FEATHER;
            events.feather = true;
            farmer.lose(70);
          } else if (p.kind === 'pie') {
            this.lives = Math.min(3, this.lives + 1);
            events.pickup += 100;
            this.score += 100;
          }
        }
      }

      this.obstacles = this.obstacles.filter((o) => o.x + o.w > -120);
      this.pickups = this.pickups.filter((p) => p.x > -60 && !p.taken);
      if (this.shake > 0) this.shake -= dt;
      return events;
    },
  };
  return world;
}
