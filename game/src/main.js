// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps (several in a slow frame, none in a fast one), and the
// renderer paints what is there. The game moves between five screens:
// title, play, paused, caught and escaped.
//
// ?seed=N fixes the run's randomness. ?shot=start|play|chase|end (with
// &seed=N) stages that scene instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { createTurkey } from './turkey.js';
import { createFarmer } from './farmer.js';
import { createAudio } from './audio.js';
import {
  ACTION_CONFIRM,
  ACTION_MUTE,
  ACTION_PAUSE,
  ACTION_RESTART,
  createInput,
} from './input.js';
import {
  SCREEN_OVER,
  SCREEN_PAUSED,
  SCREEN_PLAY,
  SCREEN_TITLE,
  SCREEN_WIN,
  createRenderer,
} from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const audio = createAudio();
const renderer = createRenderer(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score lasts one visit.
  }
}

function runShot(name) {
  const staged = stageShot(name);
  const best = Math.max(staged.best, readBest());
  let painted = 0;
  function paint() {
    renderer.draw(staged.state, staged.screen, best, 1.6, false);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  const turkey = createTurkey();
  const farmer = createFarmer();
  const world = createWorld(createRandom(seed));
  const state = { turkey, farmer, world };
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  let elapsed = 0;
  let cleanTimer = 0;

  function startRun() {
    world.reset();
    turkey.x = 300;
    turkey.y = 600;
    turkey.vy = 0;
    turkey.invincible = 0;
    farmer.gap = 190;
    farmer.searching = 0;
    screen = SCREEN_PLAY;
    audio.unlock();
    audio.gobble();
    status.textContent = 'Run! Escape Farmer Bram and reach the Freedom Forest.';
  }

  function endRun(won) {
    screen = won ? SCREEN_WIN : SCREEN_OVER;
    const score = Math.floor(world.score);
    if (score > best) {
      best = score;
      saveBest(best);
    }
    if (won) audio.win();
    else audio.caught();
    status.textContent = won
      ? `Escaped! Final score ${score}.`
      : `Caught after ${Math.floor(world.distanceM)} metres. Final score ${score}.`;
  }

  function step() {
    if (input.pressed('jump')) {
      if (turkey.jump()) {
        if (turkey.jumps === 2) audio.flap();
        else audio.jump();
      }
    }
    if (input.pressed('dash') && turkey.dash()) audio.flap();
    if (input.pressed(ACTION_MUTE)) {
      const muted = audio.toggleMute();
      status.textContent = muted ? 'Sound muted.' : 'Sound on.';
    }
    const events = world.update(STEP, turkey, farmer);
    const clean = !events.hit && !events.mud;
    cleanTimer = clean ? cleanTimer + STEP : 0;
    farmer.update(STEP, turkey, cleanTimer > 2);
    turkey.update(STEP, input, world.distanceM);
    if (events.hit) {
      audio.thud();
      if (world.lives <= 0) endRun(false);
    }
    if (events.mud) audio.thud();
    if (events.pickup) audio.pickup();
    if (events.feather) audio.feather();
    if (events.zoneChange) audio.zone();
    if (farmer.yell) audio.farmerYell();
    if (events.escaped) endRun(true);
    else if (farmer.caught) endRun(false);
  }

  function frame(now) {
    const dt = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    elapsed += dt;
    if (input.pressed(ACTION_PAUSE) && (screen === SCREEN_PLAY || screen === SCREEN_PAUSED)) {
      screen = screen === SCREEN_PLAY ? SCREEN_PAUSED : SCREEN_PLAY;
    }
    if (input.pressed(ACTION_RESTART) && (screen === SCREEN_OVER || screen === SCREEN_WIN || screen === SCREEN_PAUSED)) {
      startRun();
    }
    if (screen === SCREEN_TITLE && (input.pressed(ACTION_CONFIRM) || input.pressed('jump'))) {
      audio.unlock();
      startRun();
    } else if ((screen === SCREEN_OVER || screen === SCREEN_WIN) && input.pressed(ACTION_CONFIRM)) {
      audio.unlock();
      startRun();
    } else if (screen === SCREEN_PAUSED && input.pressed(ACTION_CONFIRM)) {
      screen = SCREEN_PLAY;
    }
    if (screen === SCREEN_PLAY) {
      accumulator += dt;
      while (accumulator >= STEP) {
        step();
        accumulator -= STEP;
        if (screen !== SCREEN_PLAY) break;
      }
    }
    const click = input.clickPos();
    if (click) {
      // The panels' buttons sit in the same place on every screen.
      const inButton = click.x > 490 && click.x < 790 && click.y > 470 && click.y < 532;
      if (inButton) {
        if (screen === SCREEN_TITLE || screen === SCREEN_OVER || screen === SCREEN_WIN) {
          audio.unlock();
          startRun();
        } else if (screen === SCREEN_PAUSED) {
          screen = SCREEN_PLAY;
        }
      }
      input.consumeClick();
    }
    renderer.draw(state, screen, best, elapsed, audio.isMuted());
    input.endFrame();
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
