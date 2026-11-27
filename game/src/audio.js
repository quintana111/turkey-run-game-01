// Synthesised sound: no audio files, every effect is a small WebAudio patch
// (oscillator + gain envelope, or filtered noise), so the game stays offline
// and tiny. Created lazily on the first user gesture; muted with M.
export function createAudio() {
  let ctx = null;
  let muted = false;
  let wind = null;

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function noise(dur, vol, freq) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t = ac.currentTime;
    const len = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = freq;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start(t);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      if (muted && wind) {
        try { wind.stop(); } catch { /* already stopped */ }
        wind = null;
      }
      return muted;
    },
    isMuted() {
      return muted;
    },
    gobble() {
      // The turkey's call: three quick descending clucks.
      [620, 520, 430].forEach((f, i) => {
        setTimeout(() => tone(f, 0.12, 'square', 0.12, f * 0.7), i * 110);
      });
    },
    flap() {
      noise(0.18, 0.1, 900);
    },
    jump() {
      tone(300, 0.16, 'sine', 0.14, 620);
    },
    pickup() {
      tone(880, 0.1, 'sine', 0.14);
      setTimeout(() => tone(1318, 0.14, 'sine', 0.14), 70);
    },
    feather() {
      [660, 880, 1108, 1318].forEach((f, i) => {
        setTimeout(() => tone(f, 0.12, 'triangle', 0.12), i * 60);
      });
    },
    thud() {
      tone(140, 0.22, 'sawtooth', 0.2, 60);
      noise(0.15, 0.16, 400);
    },
    farmerYell() {
      tone(180, 0.35, 'sawtooth', 0.16, 90);
      setTimeout(() => tone(150, 0.3, 'sawtooth', 0.14, 80), 120);
    },
    zone() {
      [523, 659, 784].forEach((f, i) => {
        setTimeout(() => tone(f, 0.16, 'triangle', 0.1), i * 90);
      });
    },
    win() {
      [523, 659, 784, 1046, 1318].forEach((f, i) => {
        setTimeout(() => tone(f, 0.22, 'triangle', 0.14), i * 130);
      });
    },
    caught() {
      [392, 330, 262, 196].forEach((f, i) => {
        setTimeout(() => tone(f, 0.3, 'sawtooth', 0.12), i * 160);
      });
    },
  };
}
