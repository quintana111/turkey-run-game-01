// All canvas drawing: the autumn farm in parallax, the turkey, the farmer,
// the dangers, the HUD and the title / pause / end screens. One job: what
// the player sees; the game never draws anywhere else.
import { GOAL_M, GROUND_Y, VIEW_H, VIEW_W } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';
export const SCREEN_WIN = 'win';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = VIEW_W;
  canvas.height = VIEW_H;
  let scroll = 0;

  function drawSky(zone, t) {
    const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    g.addColorStop(0, zone.sky[0]);
    g.addColorStop(0.62, zone.sky[1]);
    g.addColorStop(1, '#7c3f21');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    // Low autumn sun.
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(1080, 120, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 243, 196, 0.35)';
    ctx.beginPath();
    ctx.arc(1080, 120, 70, 0, Math.PI * 2);
    ctx.fill();
    // Drifting clouds.
    ctx.fillStyle = 'rgba(255, 248, 230, 0.85)';
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 340 + t * 12) % (VIEW_W + 240)) - 120;
      const cy = 70 + i * 42;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 62, 20, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 44, cy + 6, 44, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Falling leaves.
    ctx.fillStyle = 'rgba(214, 116, 43, 0.8)';
    for (let i = 0; i < 14; i++) {
      const lx = (i * 173 + t * (30 + i * 4)) % (VIEW_W + 40) - 20;
      const ly = (i * 97 + t * 46) % 560;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(Math.sin(t * 2 + i) * 0.7);
      ctx.fillRect(-5, -2, 10, 5);
      ctx.restore();
    }
  }

  function drawScenery(zone, zoneIndex, t) {
    const far = (scroll * 0.25) % 260;
    const mid = (scroll * 0.55) % 200;
    // Distant hills.
    ctx.fillStyle = 'rgba(122, 74, 32, 0.55)';
    for (let i = -1; i < 6; i++) {
      const hx = i * 260 - far;
      ctx.beginPath();
      ctx.moveTo(hx, GROUND_Y);
      ctx.quadraticCurveTo(hx + 130, GROUND_Y - 150, hx + 260, GROUND_Y);
      ctx.fill();
    }
    if (zoneIndex === 0) {
      // The red barn the turkey is fleeing.
      for (let i = -1; i < 4; i++) {
        const bx = i * 900 - mid * 2 - 260;
        if (bx < -260 || bx > VIEW_W + 60) continue;
        ctx.fillStyle = '#a83226';
        ctx.fillRect(bx, GROUND_Y - 190, 220, 190);
        ctx.fillStyle = '#7c2318';
        ctx.beginPath();
        ctx.moveTo(bx - 12, GROUND_Y - 190);
        ctx.lineTo(bx + 110, GROUND_Y - 268);
        ctx.lineTo(bx + 232, GROUND_Y - 190);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#f5e6c8';
        ctx.lineWidth = 5;
        ctx.strokeRect(bx + 82, GROUND_Y - 110, 56, 110);
        ctx.beginPath();
        ctx.moveTo(bx + 82, GROUND_Y - 110);
        ctx.lineTo(bx + 138, GROUND_Y);
        ctx.moveTo(bx + 138, GROUND_Y - 110);
        ctx.lineTo(bx + 82, GROUND_Y);
        ctx.stroke();
      }
    } else if (zoneIndex === 1) {
      // Corn rows marching past.
      ctx.strokeStyle = 'rgba(90, 60, 10, 0.6)';
      ctx.lineWidth = 7;
      for (let i = -1; i < 9; i++) {
        const cx = i * 170 - mid;
        ctx.beginPath();
        ctx.moveTo(cx, GROUND_Y);
        ctx.lineTo(cx + 26, GROUND_Y - 150);
        ctx.moveTo(cx, GROUND_Y);
        ctx.lineTo(cx - 26, GROUND_Y - 130);
        ctx.stroke();
        ctx.fillStyle = '#e8b93c';
        ctx.beginPath();
        ctx.ellipse(cx + 10, GROUND_Y - 96, 13, 30, 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Farmhouse roofline and chimney smoke over the kitchen stretch.
      ctx.fillStyle = 'rgba(70, 32, 22, 0.75)';
      for (let i = -1; i < 4; i++) {
        const hx = i * 480 - mid;
        ctx.fillRect(hx, GROUND_Y - 130, 300, 130);
        ctx.beginPath();
        ctx.moveTo(hx - 16, GROUND_Y - 130);
        ctx.lineTo(hx + 150, GROUND_Y - 200);
        ctx.lineTo(hx + 316, GROUND_Y - 130);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 250, 240, 0.5)';
        ctx.beginPath();
        ctx.arc(hx + 250 + Math.sin(t + i) * 8, GROUND_Y - 250, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(70, 32, 22, 0.75)';
      }
    }
    // Ground.
    ctx.fillStyle = zone.ground;
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.fillStyle = zone.grass;
    ctx.fillRect(0, GROUND_Y, VIEW_W, 14);
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 10; i++) {
      const gx = ((i * 150 - scroll) % (VIEW_W + 150) + VIEW_W + 150) % (VIEW_W + 150) - 75;
      ctx.beginPath();
      ctx.moveTo(gx, GROUND_Y + 34);
      ctx.lineTo(gx + 26, GROUND_Y + 26);
      ctx.moveTo(gx + 10, GROUND_Y + 70);
      ctx.lineTo(gx + 40, GROUND_Y + 58);
      ctx.stroke();
    }
  }

  function drawTurkey(turkey, t) {
    const x = turkey.x;
    const y = turkey.y;
    const blink = turkey.invincible > 0 && Math.floor(t * 14) % 2 === 0;
    if (blink) ctx.globalAlpha = 0.35;
    ctx.save();
    ctx.translate(x, y);
    if (turkey.hurtFlash > 0) ctx.translate((Math.random() - 0.5) * 6, 0);
    const legSwing = turkey.grounded ? Math.sin(turkey.runPhase) * 10 : 6;
    // Legs.
    ctx.strokeStyle = '#e8862e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-6, -16);
    ctx.lineTo(-6 + legSwing, 0);
    ctx.moveTo(8, -16);
    ctx.lineTo(8 - legSwing, 0);
    ctx.stroke();
    // Tail fan.
    ctx.fillStyle = '#7a4a21';
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.translate(-26, -46);
      ctx.rotate(i * 0.32);
      ctx.beginPath();
      ctx.ellipse(0, -26, 11, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#a8642c';
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.translate(-26, -46);
      ctx.rotate(i * 0.32);
      ctx.beginPath();
      ctx.ellipse(0, -26, 6, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Body.
    ctx.fillStyle = '#8b5a2b';
    ctx.beginPath();
    ctx.ellipse(0, -38, 34, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a9743f';
    ctx.beginPath();
    ctx.ellipse(4, -34, 24, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing, flapping harder in the air.
    const flap = turkey.grounded ? Math.sin(turkey.runPhase * 2) * 0.25 : Math.sin(t * 22) * 0.7;
    ctx.save();
    ctx.translate(-4, -40);
    ctx.rotate(-0.4 - flap);
    ctx.fillStyle = '#6e4218';
    ctx.beginPath();
    ctx.ellipse(-8, 0, 20, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Head, beak, wattle, eye.
    ctx.fillStyle = '#8b5a2b';
    ctx.beginPath();
    ctx.arc(28, -66, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8862e';
    ctx.beginPath();
    ctx.moveTo(40, -68);
    ctx.lineTo(54, -63);
    ctx.lineTo(40, -58);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d43d2a';
    ctx.beginPath();
    ctx.ellipse(36, -54, 5, 9, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(32, -70, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1c1c';
    ctx.beginPath();
    ctx.arc(33, -70, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawFarmer(turkey, farmer, t) {
    const x = turkey.x - farmer.gap;
    if (x < -90) return;
    const searching = farmer.searching > 0;
    ctx.save();
    ctx.translate(x, GROUND_Y);
    const swing = searching ? 0 : Math.sin(farmer.runPhase) * 9;
    // Legs.
    ctx.strokeStyle = '#3a3f6b';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-4, -52);
    ctx.lineTo(-4 + swing, 0);
    ctx.moveTo(6, -52);
    ctx.lineTo(6 - swing, 0);
    ctx.stroke();
    // Overalls body.
    ctx.fillStyle = '#3a5a8c';
    rr(ctx, -16, -104, 34, 56, 8);
    ctx.fill();
    ctx.fillStyle = '#c94f2e';
    ctx.fillRect(-16, -104, 34, 18);
    // Head + straw hat.
    ctx.fillStyle = '#f0c08a';
    ctx.beginPath();
    ctx.arc(2, -118, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8c33c';
    ctx.beginPath();
    ctx.ellipse(2, -128, 26, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-10, -146, 24, 18);
    // Beard.
    ctx.fillStyle = '#e8e0d0';
    ctx.beginPath();
    ctx.ellipse(4, -106, 9, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    // Pitchfork, or a hand shading his eyes while searching.
    ctx.strokeStyle = '#7a5230';
    ctx.lineWidth = 4;
    if (searching) {
      ctx.beginPath();
      ctx.moveTo(14, -92);
      ctx.lineTo(26, -112);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(16, -96);
      ctx.lineTo(30, -160);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(22, -160);
      ctx.lineTo(38, -160);
      ctx.moveTo(30, -160);
      ctx.lineTo(30, -146);
      ctx.stroke();
    }
    if (farmer.yell) {
      ctx.fillStyle = '#fff';
      rr(ctx, 26, -196, 92, 34, 10);
      ctx.fill();
      ctx.fillStyle = '#1c1c1c';
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('COME BACK!', 34, -174);
    }
    ctx.restore();
  }

  function drawObstacle(ob, t) {
    const x = ob.x;
    ctx.save();
    if (ob.kind === 'fence') {
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(x, GROUND_Y - 78, 8, 78);
      ctx.fillRect(x + 18, GROUND_Y - 78, 8, 78);
      ctx.fillRect(x - 6, GROUND_Y - 70, 38, 9);
      ctx.fillRect(x - 6, GROUND_Y - 42, 38, 9);
    } else if (ob.kind === 'hay') {
      ctx.fillStyle = '#d9a441';
      ctx.beginPath();
      ctx.arc(x + 42, GROUND_Y - 30, 32, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = '#a87c22';
      ctx.lineWidth = 3;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(x + 42 + i * 12, GROUND_Y - 58);
        ctx.lineTo(x + 42 + i * 12, GROUND_Y - 8);
        ctx.stroke();
      }
    } else if (ob.kind === 'pumpkin') {
      ctx.fillStyle = '#e2701d';
      ctx.beginPath();
      ctx.ellipse(x + 29, GROUND_Y - 26, 29, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c85a10';
      ctx.beginPath();
      ctx.ellipse(x + 29, GROUND_Y - 26, 20, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e2701d';
      ctx.beginPath();
      ctx.ellipse(x + 29, GROUND_Y - 26, 10, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4a7a2e';
      ctx.fillRect(x + 25, GROUND_Y - 56, 7, 12);
    } else if (ob.kind === 'scarecrow') {
      ctx.strokeStyle = '#6e4a21';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(x + 23, GROUND_Y - 130);
      ctx.lineTo(x + 23, GROUND_Y);
      ctx.moveTo(x - 6, GROUND_Y - 100);
      ctx.lineTo(x + 52, GROUND_Y - 100);
      ctx.stroke();
      ctx.fillStyle = '#c94f2e';
      ctx.beginPath();
      ctx.arc(x + 23, GROUND_Y - 142, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8c33c';
      ctx.beginPath();
      ctx.ellipse(x + 23, GROUND_Y - 152, 24, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3a5a8c';
      ctx.fillRect(x + 8, GROUND_Y - 128, 30, 34);
    } else if (ob.kind === 'corn') {
      ctx.strokeStyle = '#2e6b1e';
      ctx.lineWidth = 6;
      for (let i = 0; i < 3; i++) {
        const cx = x + 12 + i * 22;
        ctx.beginPath();
        ctx.moveTo(cx, GROUND_Y);
        ctx.lineTo(cx + 6, GROUND_Y - 150);
        ctx.stroke();
        ctx.fillStyle = '#e8b93c';
        ctx.beginPath();
        ctx.ellipse(cx + 8, GROUND_Y - 92, 11, 26, 0.25, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (ob.kind === 'oven') {
      ctx.fillStyle = '#4a4a52';
      rr(ctx, x, GROUND_Y - 120, 110, 120, 10);
      ctx.fill();
      const flame = 0.6 + Math.sin(ob.flame * 6) * 0.4;
      ctx.fillStyle = `rgba(255, ${Math.floor(120 + flame * 80)}, 30, 0.95)`;
      rr(ctx, x + 14, GROUND_Y - 96, 82, 56, 8);
      ctx.fill();
      ctx.fillStyle = '#ff5a1d';
      ctx.beginPath();
      ctx.moveTo(x + 30, GROUND_Y - 44);
      ctx.quadraticCurveTo(x + 40 + flame * 14, GROUND_Y - 84, x + 52, GROUND_Y - 44);
      ctx.quadraticCurveTo(x + 66 + flame * 10, GROUND_Y - 74, x + 78, GROUND_Y - 44);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#2b2b31';
      ctx.fillRect(x + 14, GROUND_Y - 118, 82, 10);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('OVEN', x + 55, GROUND_Y - 104);
    } else if (ob.kind === 'pot') {
      ctx.fillStyle = '#5a5a62';
      ctx.beginPath();
      ctx.ellipse(x + 32, GROUND_Y - 24, 32, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c94f2e';
      ctx.beginPath();
      ctx.ellipse(x + 32, GROUND_Y - 40, 24, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (ob.kind === 'mud') {
      ctx.fillStyle = '#5a3a1e';
      ctx.beginPath();
      ctx.ellipse(x + 65, GROUND_Y - 4, 65, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7a5230';
      ctx.beginPath();
      ctx.ellipse(x + 40, GROUND_Y - 6, 18, 5, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 92, GROUND_Y - 5, 14, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (ob.kind === 'knife') {
      if (ob.warn > 0 && Math.floor(t * 8) % 2 === 0) {
        // Telegraph: a flashing warning where the knife will fall.
        ctx.fillStyle = 'rgba(220, 40, 20, 0.85)';
        ctx.beginPath();
        ctx.moveTo(x + 10, GROUND_Y - 120);
        ctx.lineTo(x + 26, GROUND_Y - 88);
        ctx.lineTo(x - 6, GROUND_Y - 88);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(220, 40, 20, 0.25)';
        ctx.fillRect(x - 6, ob.y + 40, 32, GROUND_Y - ob.y - 50);
      }
      ctx.save();
      ctx.translate(x + 10, ob.y + 32);
      ctx.fillStyle = '#d8dde3';
      ctx.beginPath();
      ctx.moveTo(0, -32);
      ctx.lineTo(9, 6);
      ctx.lineTo(0, 32);
      ctx.lineTo(-9, 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5a3a1e';
      ctx.fillRect(-4, 28, 8, 16);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawPickup(p, t) {
    const bobY = Math.sin(p.bob) * 6;
    ctx.save();
    ctx.translate(p.x, p.y + bobY);
    if (p.kind === 'corn') {
      ctx.fillStyle = '#e8b93c';
      ctx.beginPath();
      ctx.ellipse(0, 0, 13, 22, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7fae4c';
      ctx.beginPath();
      ctx.ellipse(-8, 12, 7, 14, -0.5, 0, Math.PI * 2);
      ctx.ellipse(8, 12, 7, 14, 0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'feather') {
      ctx.fillStyle = '#ffd94a';
      ctx.beginPath();
      ctx.ellipse(0, 0, 10, 24, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c8930a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -22);
      ctx.lineTo(0, 22);
      ctx.stroke();
    } else if (p.kind === 'pie') {
      ctx.fillStyle = '#d98a3d';
      ctx.beginPath();
      ctx.moveTo(-18, 8);
      ctx.lineTo(18, 8);
      ctx.lineTo(0, -14);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#a8542f';
      ctx.fillRect(-18, 8, 36, 6);
    }
    ctx.restore();
  }

  function drawHud(state, best) {
    const { turkey, farmer, world } = state;
    // Top bar.
    ctx.fillStyle = 'rgba(20, 12, 6, 0.55)';
    rr(ctx, 16, 14, VIEW_W - 32, 64, 12);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'left';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(`SCORE ${Math.floor(world.score)}`, 34, 42);
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`BEST ${Math.max(best, Math.floor(world.score))}`, 34, 68);
    // Distance progress: turkey vs the Freedom Forest gate.
    const px0 = 330;
    const px1 = VIEW_W - 330;
    const frac = Math.min(1, world.distanceM / GOAL_M);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    rr(ctx, px0, 34, px1 - px0, 12, 6);
    ctx.fill();
    ctx.fillStyle = '#7fae4c';
    rr(ctx, px0, 34, (px1 - px0) * frac, 12, 6);
    ctx.fill();
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe9b0';
    ctx.fillText(`${Math.floor(world.distanceM)} m  ·  ${world.zone.name}`, (px0 + px1) / 2, 30);
    ctx.fillText('🌲 FREEDOM FOREST', px1 - 8, 68);
    // Turkey marker on the progress bar.
    ctx.fillStyle = '#8b5a2b';
    ctx.beginPath();
    ctx.arc(px0 + (px1 - px0) * frac, 40, 8, 0, Math.PI * 2);
    ctx.fill();
    // Hearts.
    for (let i = 0; i < 3; i++) {
      const hx = VIEW_W - 120 + i * 34;
      ctx.fillStyle = i < world.lives ? '#e23b2e' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.moveTo(hx, 52);
      ctx.bezierCurveTo(hx - 12, 38, hx - 26, 50, hx, 62);
      ctx.bezierCurveTo(hx + 26, 50, hx + 12, 38, hx, 52);
      ctx.fill();
    }
    // Farmer proximity warning.
    if (farmer.gap < 110) {
      ctx.fillStyle = farmer.gap < 60 ? '#ff2d1d' : '#ffb020';
      ctx.font = 'bold 22px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚠ THE FARMER IS RIGHT BEHIND YOU — DASH! (Shift)', VIEW_W / 2, 116);
    }
    // Dash cooldown + speed.
    ctx.fillStyle = 'rgba(20, 12, 6, 0.55)';
    rr(ctx, 16, VIEW_H - 56, 350, 40, 10);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'left';
    const dashReady = turkey.dashCooldown <= 0;
    ctx.fillText(dashReady ? '⚡ DASH READY (Shift)' : '⚡ dash…', 30, VIEW_H - 30);
    ctx.fillText(`SPEED ${Math.round(turkey.speed)}`, 240, VIEW_H - 30);
    ctx.fillStyle = '#ffe9b0';
    ctx.textAlign = 'right';
    ctx.font = '15px sans-serif';
    ctx.fillText('Space jump ×2 flap · ↓ slide · P pause · M mute', VIEW_W - 20, VIEW_H - 30);
  }

  function panel(title, lines, accent, button) {
    ctx.fillStyle = 'rgba(20, 10, 4, 0.62)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#fff8ea';
    rr(ctx, VIEW_W / 2 - 330, 118, 660, 470, 20);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.fillStyle = '#5a2d12';
    ctx.textAlign = 'center';
    ctx.font = 'bold 52px sans-serif';
    ctx.fillText(title, VIEW_W / 2, 196);
    ctx.font = '20px sans-serif';
    ctx.fillStyle = '#3d3d3d';
    lines.forEach((line, i) => {
      ctx.fillText(line, VIEW_W / 2, 248 + i * 32);
    });
    if (button) {
      ctx.fillStyle = accent;
      rr(ctx, VIEW_W / 2 - 150, 470, 300, 62, 14);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText(button, VIEW_W / 2, 510);
    }
  }

  return {
    draw(state, screen, best, t, muted) {
      const { turkey, farmer, world } = state;
      scroll = world.distanceM * 42 * 0.55;
      ctx.save();
      if (world.shake > 0) ctx.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 8);
      drawSky(world.zone, t);
      drawScenery(world.zone, world.zoneIndex, t);
      for (const ob of world.obstacles) drawObstacle(ob, t);
      for (const p of world.pickups) drawPickup(p, t);
      if (screen === SCREEN_TITLE) {
        // Title scene: the turkey at the right, the farmer already running
        // in from the left — both clear of the title panel.
        drawTurkey({ ...turkey, x: 1100, y: GROUND_Y, runPhase: 2 }, t);
        drawFarmer({ x: 1100 }, { gap: 870, searching: 0, runPhase: 3, yell: false }, t);
      } else {
        drawFarmer(turkey, farmer, t);
        drawTurkey(turkey, t);
      }
      ctx.restore();
      if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawHud(state, best);
      if (muted) {
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('🔇 MUTED (M)', 16, 104);
      }
      if (screen === SCREEN_TITLE) {
        panel('GOBBLE DASH', [
          'Thanksgiving is coming — and YOU are the dinner.',
          'Outrun Farmer Bram across the farmyard, the cornfield',
          'and his kitchen. Jump fences, dodge carving knives,',
          'leap the oven, and reach the Freedom Forest 1000 m away.',
          '← → move · Space jump (×2 flap) · ↓ slide · Shift dash',
          'Grab corn and golden feathers. 3 hearts. Don\'t get caught.',
          `Best escape: ${best} pts — press SPACE or click to run!`,
        ], '#c94f2e', '▶  START THE ESCAPE');
      } else if (screen === SCREEN_PAUSED) {
        panel('PAUSED', [
          'The farmer is catching his breath too.',
          'Space / click to keep running · R to restart',
        ], '#7a5230', '▶  RESUME');
      } else if (screen === SCREEN_OVER) {
        panel('CAUGHT!', [
          'Farmer Bram got you. The oven was already warm…',
          `You ran ${Math.floor(world.distanceM)} m and scored ${Math.floor(world.score)} pts.`,
          'Best: ' + Math.max(best, Math.floor(world.score)) + ' pts.',
          '',
          'Press R or click to try the escape again.',
        ], '#a83226', '↻  RUN AGAIN');
      } else if (screen === SCREEN_WIN) {
        panel('ESCAPED! 🦃', [
          'You made it to the Freedom Forest — no Thanksgiving',
          'dinner for Farmer Bram this year!',
          `Final score: ${Math.floor(world.score)} pts over ${Math.floor(world.distanceM)} m.`,
          'Best: ' + Math.max(best, Math.floor(world.score)) + ' pts.',
          '',
          'Press R or click to run again.',
        ], '#4a7a2e', '↻  RUN AGAIN');
      }
    },
  };
}
