// Keyboard, mouse and touch input. One job: turn raw events into the actions
// the game loop reads (move, jump, slide, dash, confirm, pause, mute), and
// remember which on-screen buttons were clicked, so menus work with a mouse.
export const ACTION_CONFIRM = 'confirm';
export const ACTION_PAUSE = 'pause';
export const ACTION_MUTE = 'mute';
export const ACTION_RESTART = 'restart';

const KEYMAP = {
  Space: 'jump',
  ArrowUp: 'jump',
  KeyW: 'jump',
  ArrowDown: 'slide',
  KeyS: 'slide',
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ShiftLeft: 'dash',
  ShiftRight: 'dash',
  Enter: ACTION_CONFIRM,
  KeyP: ACTION_PAUSE,
  Escape: ACTION_PAUSE,
  KeyM: ACTION_MUTE,
  KeyR: ACTION_RESTART,
};

export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  let click = null;
  let clickPos = null;

  function key(e) {
    const action = KEYMAP[e.code];
    if (!action) return;
    e.preventDefault();
    if (!e.repeat) pressed.add(action);
    if (e.type === 'keydown') held.add(action);
    else held.delete(action);
  }

  function pointer(e) {
    const rect = canvas.getBoundingClientRect();
    clickPos = {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
    click = true;
    pressed.add(ACTION_CONFIRM);
  }

  window.addEventListener('keydown', key);
  window.addEventListener('keyup', key);
  canvas.addEventListener('pointerdown', pointer);

  return {
    held(action) {
      return held.has(action);
    },
    // True once, on the frame the key went down (or the pointer went down).
    pressed(action) {
      return pressed.has(action);
    },
    clickPos() {
      const pos = clickPos;
      clickPos = null;
      return click ? pos : null;
    },
    consumeClick() {
      const was = click;
      click = false;
      return was;
    },
    endFrame() {
      pressed.clear();
    },
  };
}
