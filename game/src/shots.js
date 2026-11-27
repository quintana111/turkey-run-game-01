// Staged screenshot scenes for ?shot=start|play|chase|end. Each one builds a
// fixed, deterministic world (seeded) and paints it twice, then sets
// window.__shotReady so a screenshot tool knows the frame is settled.
import { createRandom } from './random.js';
import { createTurkey } from './turkey.js';
import { createFarmer } from './farmer.js';
import { createWorld } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { GROUND_Y, ZONES } from './config.js';

function seedObstacles(world, turkey, kinds, xs) {
  kinds.forEach((kind, i) => {
    const rng = createRandom(100 + i);
    const ob = {
      kind, x: xs[i], passed: false, hit: false, seed: rng.next(),
      w: 60, h: 70, y: GROUND_Y, vy: 0, warn: 0, stuck: false, roll: 0, flame: 0.5,
    };
    if (kind === 'fence') { ob.w = 26; ob.h = 78; }
    if (kind === 'hay') { ob.w = 84; ob.h = 62; }
    if (kind === 'oven') { ob.w = 110; ob.h = 120; }
    if (kind === 'knife') { ob.w = 20; ob.h = 64; ob.y = 120; ob.warn = 0; ob.stuck = false; }
    if (kind === 'pumpkin') { ob.w = 58; ob.h = 52; }
    if (kind === 'corn') { ob.w = 70; ob.h = 150; }
    world.obstacles.push(ob);
  });
}

export function stageShot(name) {
  const rng = createRandom(7);
  const turkey = createTurkey();
  const farmer = createFarmer();
  const world = createWorld(rng);
  const state = { turkey, farmer, world };

  if (name === 'start') {
    return { state, screen: SCREEN_TITLE, best: 1240 };
  }
  if (name === 'play') {
    // Mid-run in the Farmyard: fence ahead, corn to grab, farmer closing in.
    world.distanceM = 132;
    world.score = 2180;
    world.zoneIndex = 0;
    turkey.x = 330;
    turkey.y = GROUND_Y - 40;
    turkey.vy = -260;
    turkey.jumps = 1;
    farmer.gap = 120;
    seedObstacles(world, turkey, ['fence', 'hay'], [700, 980]);
    world.pickups.push(
      { kind: 'corn', x: 560, y: GROUND_Y - 150, taken: false, bob: 0.4 },
      { kind: 'corn', x: 620, y: GROUND_Y - 190, taken: false, bob: 1.2 },
      { kind: 'feather', x: 860, y: GROUND_Y - 230, taken: false, bob: 2.0 },
    );
    return { state, screen: SCREEN_PLAY, best: 1240 };
  }
  if (name === 'chase') {
    // Kitchen stretch: the oven roars, a knife drops, the farmer is close.
    world.distanceM = 812;
    world.score = 6840;
    world.zoneIndex = 2;
    world.zone = ZONES[2];
    turkey.x = 380;
    turkey.y = GROUND_Y;
    turkey.dashTime = 0.2;
    farmer.gap = 74;
    seedObstacles(world, turkey, ['oven', 'knife', 'pumpkin'], [760, 560, 1020]);
    world.pickups.push(
      { kind: 'corn', x: 640, y: GROUND_Y - 130, taken: false, bob: 0.9 },
    );
    return { state, screen: SCREEN_PLAY, best: 1240 };
  }
  // end: the escape, won.
  world.distanceM = 1000;
  world.score = 9420;
  world.zoneIndex = 2;
  world.zone = ZONES[2];
  return { state, screen: SCREEN_WIN, best: 1240 };
}
