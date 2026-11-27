// Gobble Dash — tuning, zones and constants. One job: every number the game
// balances on lives here, so tuning never hides inside the physics or art.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 600;
export const GRAVITY = 2600;
export const GOAL_M = 1000;
export const BEST_KEY = 'gobble-dash-best';
export const STEP = 1 / 60;

// The turkey's run band: it can shift left/right inside it to dodge knives.
export const RUN_X_MIN = 170;
export const RUN_X_MAX = 540;
export const RUN_X_START = 300;

// Speed in px/s; the run gets faster as the turkey gets further from the farm.
export const SPEED_START = 300;
export const SPEED_MAX = 560;
export const SPEED_PER_M = 0.22;
export const DASH_SPEED = 920;
export const DASH_TIME = 0.45;
export const DASH_COOLDOWN = 2.2;

// The farmer's gap behind the turkey, in px. 0 means caught.
export const FARMER_GAP_START = 190;
export const FARMER_GAP_MAX = 320;
export const FARMER_CATCH = 26;
export const FARMER_RECOVER = 26; // px/s the gap re-opens on a clean run
export const FARMER_HIT_GAIN = 55; // px the farmer gains when the turkey is hit
export const FARMER_MUD_GAIN = 34; // px the farmer gains in a mud puddle

// Three stretches of the escape, each with its own look and dangers.
export const ZONES = [
  {
    name: 'Farmyard',
    from: 0,
    to: 300,
    sky: ['#ffd98a', '#ff9d5c'],
    ground: '#b97b3f',
    grass: '#7fae4c',
    spawnEvery: [1.05, 1.6],
    kinds: ['fence', 'hay', 'knife', 'mud'],
  },
  {
    name: 'Cornfield',
    from: 300,
    to: 650,
    sky: ['#ffc46b', '#e2703a'],
    ground: '#8a5a2b',
    grass: '#c98f2e',
    spawnEvery: [0.9, 1.4],
    kinds: ['pumpkin', 'scarecrow', 'knife', 'corn', 'mud'],
  },
  {
    name: 'Farmhouse Kitchen',
    from: 650,
    to: 1000,
    sky: ['#ff9a5c', '#c94f2e'],
    ground: '#6e3b2a',
    grass: '#a8542f',
    spawnEvery: [0.75, 1.2],
    kinds: ['oven', 'knife', 'pot', 'pumpkin'],
  },
];

// Points.
export const SCORE_CORN = 50;
export const SCORE_FEATHER = 150;
export const SCORE_PER_M = 1;
export const SCORE_ZONE_BONUS = 250;
