// The turkey: position, jump/flap physics, sliding, dashing and the hurt
// flash. One job: how the bird moves; what it hits lives in world.js.
import {
  DASH_COOLDOWN,
  DASH_SPEED,
  DASH_TIME,
  GRAVITY,
  GROUND_Y,
  RUN_X_MAX,
  RUN_X_MIN,
  RUN_X_START,
  SPEED_MAX,
  SPEED_PER_M,
  SPEED_START,
} from './config.js';

export function createTurkey() {
  return {
    x: RUN_X_START,
    y: GROUND_Y,
    vy: 0,
    w: 62,
    h: 74,
    sliding: false,
    jumps: 0,
    dashTime: 0,
    dashCooldown: 0,
    invincible: 0,
    hurtFlash: 0,
    runPhase: 0,
    distanceM: 0,
    speed: SPEED_START,

    get grounded() {
      return this.y >= GROUND_Y;
    },
    get height() {
      return this.sliding ? 44 : this.h;
    },

    jump() {
      if (this.sliding) return false;
      if (this.grounded) {
        this.vy = -880;
        this.jumps = 1;
        return true;
      }
      if (this.jumps < 2) {
        // Second jump is a wing flap: a smaller lift, mid-air.
        this.vy = -640;
        this.jumps = 2;
        return true;
      }
      return false;
    },

    dash() {
      if (this.dashCooldown > 0 || this.dashTime > 0) return false;
      this.dashTime = DASH_TIME;
      this.dashCooldown = DASH_COOLDOWN;
      return true;
    },

    update(dt, input, distanceM) {
      this.distanceM = distanceM;
      this.speed = Math.min(SPEED_MAX, SPEED_START + distanceM * SPEED_PER_M);
      if (this.dashTime > 0) this.speed = DASH_SPEED;

      // Left/right shifts the bird inside its run band to dodge knives.
      const move = (input.held('right') ? 1 : 0) - (input.held('left') ? 1 : 0);
      this.x = Math.max(RUN_X_MIN, Math.min(RUN_X_MAX, this.x + move * 340 * dt));

      this.sliding = input.held('slide') && this.grounded;

      this.vy += GRAVITY * dt;
      this.y += this.vy * dt;
      if (this.y >= GROUND_Y) {
        this.y = GROUND_Y;
        this.vy = 0;
        this.jumps = 0;
      }

      if (this.dashTime > 0) this.dashTime -= dt;
      if (this.dashCooldown > 0) this.dashCooldown -= dt;
      if (this.invincible > 0) this.invincible -= dt;
      if (this.hurtFlash > 0) this.hurtFlash -= dt;
      this.runPhase += dt * (this.speed / 40);
    },

    hurt() {
      this.invincible = 1.4;
      this.hurtFlash = 0.5;
    },
  };
}
