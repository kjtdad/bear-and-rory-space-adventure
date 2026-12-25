// ============================================================
// Procedural Web Audio Synthesizer (Storybook + Arcade SFX)
// Zero external audio files — works offline & strict CSP!
// ============================================================

window.G = window.G || {};

G.Audio = (function () {
  let ctx = null;
  let arcadeTimer = null;
  let arcadeStep = 0;

  function ensureCtx() {
    if (G.store && G.store.muted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration = 0.14, type = 'sine', vol = 0.14, delay = 0, slideTo = null) {
    const c = ensureCtx();
    if (!c) return;
    const t = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), t + duration);
    }
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  return {
    unlock() {
      ensureCtx();
    },
    tap() {
      tone(520, 0.07, 'triangle', 0.11, 0, 660);
    },
    snap() {
      tone(440, 0.08, 'triangle', 0.14, 0, 620);
      tone(660, 0.11, 'sine', 0.12, 0.05, 880);
    },
    switchFlip(idx) {
      const notes = [440, 554.37, 659.25];
      tone(notes[idx % 3], 0.13, 'triangle', 0.15, 0, notes[idx % 3] * 1.15);
    },
    countdown(n) {
      if (n > 0) {
        tone(380 + (3 - n) * 90, 0.18, 'triangle', 0.16);
      } else {
        // Blast off!
        tone(180, 0.55, 'sawtooth', 0.10, 0, 760);
        tone(523.25, 0.18, 'triangle', 0.15, 0.08);
        tone(659.25, 0.18, 'triangle', 0.15, 0.18);
        tone(783.99, 0.35, 'triangle', 0.17, 0.28);
      }
    },
    crystal(idx) {
      // Cheerful C-major pentatonic: C5, D5, E5, G5
      const freqs = [523.25, 587.33, 659.25, 783.99];
      const f = freqs[idx % freqs.length];
      tone(f, 0.36, 'sine', 0.18, 0);
      tone(f * 2, 0.24, 'triangle', 0.07, 0.01);
    },
    gentleOops() {
      tone(330, 0.16, 'sine', 0.12, 0, 260);
    },
    kick() {
      tone(200, 0.16, 'triangle', 0.2, 0, 480);
      tone(120, 0.12, 'sine', 0.18, 0, 70);
    },
    boing() {
      tone(260, 0.22, 'sine', 0.16, 0, 580);
      tone(580, 0.16, 'triangle', 0.11, 0.1, 420);
    },
    mirrorPlink() {
      tone(740, 0.1, 'sine', 0.12, 0, 920);
    },
    splash() {
      tone(360, 0.12, 'sine', 0.14, 0, 540);
      tone(540, 0.14, 'triangle', 0.12, 0.05, 680);
    },
    zap() {
      tone(780, 0.09, 'square', 0.055, 0, 320);
    },
    pop() {
      tone(420, 0.1, 'triangle', 0.13, 0, 820);
    },
    bolt() {
      tone(880, 0.08, 'sine', 0.11, 0);
      tone(1174.66, 0.12, 'sine', 0.11, 0.05);
    },
    ring() {
      tone(587.33, 0.1, 'triangle', 0.13, 0);
      tone(880, 0.12, 'triangle', 0.13, 0.06);
      tone(1174.66, 0.16, 'sine', 0.13, 0.12);
    },
    bonk() {
      tone(240, 0.18, 'sawtooth', 0.09, 0, 120);
      tone(320, 0.14, 'sine', 0.12, 0.08, 460);
    },
    fanfare() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        tone(n, i === 3 ? 0.45 : 0.16, 'triangle', 0.16, i * 0.11);
        tone(n * 0.5, i === 3 ? 0.42 : 0.14, 'sine', 0.09, i * 0.11);
      });
    },
    startArcadeBeat() {
      this.stopArcadeBeat();
      const pattern = [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 392.0];
      arcadeStep = 0;
      arcadeTimer = setInterval(() => {
        if (G.store && G.store.muted) return;
        const n = pattern[arcadeStep % pattern.length];
        tone(n * 0.5, 0.11, 'triangle', 0.04);
        if (arcadeStep % 2 === 0) {
          tone(n, 0.08, 'square', 0.02);
        }
        arcadeStep++;
      }, 210);
    },
    stopArcadeBeat() {
      if (arcadeTimer) {
        clearInterval(arcadeTimer);
        arcadeTimer = null;
      }
    }
  };
})();
