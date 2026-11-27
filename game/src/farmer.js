// The farmer: the chaser behind the turkey. One job: the gap that decides
// caught-or-free. He gains on every stumble and slowly falls behind on a
// clean run; now and then he stops to look around, and the turkey pulls away.
import {
  FARMER_CATCH,
  FARMER_GAP_MAX,
  FARMER_GAP_START,
  FARMER_RECOVER,
} from './config.js';

export function createFarmer() {
  return {
    gap: FARMER_GAP_START,
    searching: 0,
    searchTimer: 4,
    runPhase: 0,
    yellTimer: 7,

    get x() {
      return 0; // drawn relative to the turkey; see render.js
    },
    get caught() {
      return this.gap <= FARMER_CATCH;
    },

    gain(px) {
      this.gap = Math.max(FARMER_CATCH - 4, this.gap - px);
    },
    lose(px) {
      this.gap = Math.min(FARMER_GAP_MAX, this.gap + px);
    },

    update(dt, turkey, cleanRun) {
      this.runPhase += dt * 11;
      this.searchTimer -= dt;
      this.yellTimer -= dt;
      if (this.searchTimer <= 0) {
        // He stops, scratches his head, looks the wrong way: free metres.
        this.searching = 1.6;
        this.searchTimer = 6 + Math.random() * 5;
      }
      if (this.searching > 0) {
        this.searching -= dt;
        this.gap = Math.min(FARMER_GAP_MAX, this.gap + 55 * dt);
      } else if (cleanRun) {
        this.gap = Math.min(FARMER_GAP_MAX, this.gap + FARMER_RECOVER * dt);
      }
      if (this.yellTimer <= 0) {
        this.yellTimer = 8 + Math.random() * 6;
        this.yell = true;
      } else {
        this.yell = false;
      }
    },
  };
}
