# Gobble Dash — The Great Turkey Escape

[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/quintana111/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/quintana111/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

An original arcade escape game for the make.fun turkey-run-game bounty.
Thanksgiving is coming — and **you** are the dinner. Outrun Farmer Bram
across the farmyard, through the cornfield and out of his kitchen, and
reach the Freedom Forest 1000 m away before he catches you.

## How to play

- **Goal:** run 1000 m to the Freedom Forest gate. Getting caught by the
  farmer, or losing all 3 hearts, ends the run.
- **← / →** or **A / D** — shift position to dodge falling carving knives
- **Space / ↑ / W** — jump; press again mid-air for a wing flap
- **↓ / S** — slide under low danger
- **Shift** — dash burst (2.2 s cooldown)
- **P** — pause, **R** — restart, **M** — mute

Hazards: fences and hay bales to jump, mud that slows you (and lets the
farmer gain), rolling pumpkins, scarecrows and corn walls in the field,
and in the kitchen, roaring ovens and carving knives that drop from
above — each telegraphed with a flashing warning. Grab corn (+50),
golden feathers (+150, and the farmer falls behind) and rare pie slices
(+1 heart). The farmer searches now and then and falls behind on a clean
run; stumble and he closes in fast. The HUD shows score, distance and
zone, hearts, speed and dash readiness, plus a farmer-proximity warning.

## How to run

```sh
node serve.ts   # serves game/ on http://localhost:8080
```

Open `game/index.html` in desktop Chrome (or the local server above);
the game plays offline with no network request. All sound is synthesised
with WebAudio — no audio files. Screenshots in `screenshots/` are real
renders of this code, staged with `?shot=start|play|chase|end&seed=1`.

## Files

- `game/index.html`, `game/style.css` — page and frame
- `game/src/config.js` — tuning, zones, scoring
- `game/src/random.js` — seeded RNG
- `game/src/input.js` — keyboard, mouse and touch
- `game/src/audio.js` — synthesised sound effects
- `game/src/turkey.js` — the turkey's movement
- `game/src/farmer.js` — the chasing farmer AI
- `game/src/world.js` — obstacles, pickups, zones, collisions
- `game/src/render.js` — all canvas drawing, HUD and screens
- `game/src/shots.js` — staged screenshot scenes
- `game/src/main.js` — the loop and screen state machine
- `main.ts` — hands the game in (copies `game/` + `screenshots/`, writes
  `dossier.json` with `vendor/makefun-game.ts`)
