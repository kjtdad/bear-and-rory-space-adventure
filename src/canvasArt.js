// ============================================================
// Expressive 60fps PBS-Storybook Canvas Character & FX Library
// Animated Bear, Rory, Moon-Pebbles, Beep, Mars-Bots, Penguins,
// Ring-Sprites, Wind-Sprites, Twinkling Skies & Particle Juice
// ============================================================

window.G = window.G || {};

G.CanvasArt = {
  // Animated twinkling storybook sky
  drawStars(ctx, w, h, t, count = 32, maxY = h * 0.65) {
    for (let i = 0; i < count; i++) {
      const sx = ((i * 197 + 41) % (w - 20)) + 10;
      const sy = ((i * 89 + 23) % Math.max(40, Math.floor(maxY))) + 8;
      const pulse = 0.55 + 0.45 * Math.sin(t * (1.8 + (i % 4) * 0.6) + i * 1.3);
      const r = (1.3 + (i % 3) * 0.85) * (0.85 + pulse * 0.3);
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = i % 5 === 0 ? '#FFE680' : (i % 7 === 0 ? '#B5EEFF' : '#FFFBF0');
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
      if (i % 6 === 0) {
        ctx.strokeStyle = ctx.fillStyle;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(sx - r * 2.2, sy); ctx.lineTo(sx + r * 2.2, sy);
        ctx.moveTo(sx, sy - r * 2.2); ctx.lineTo(sx, sy + r * 2.2);
        ctx.stroke();
      }
      ctx.restore();
    }
  },

  // Full-body expressive PBS-storybook astronaut (Bear or Rory)
  drawAstronaut(ctx, pilotId, x, y, opts = {}) {
    const p = G.PILOTS[pilotId];
    const t = opts.t || 0;
    const scale = opts.scale || 1;
    const facing = opts.facing || 1; // 1 = right, -1 = left
    const cheer = Boolean(opts.cheer);
    const kickPhase = opts.kickPhase || 0; // 0..1 kick swing
    const lean = opts.lean || 0;

    const bob = cheer
      ? -Math.abs(Math.sin(t * 9)) * 16
      : Math.sin(t * 3.1 + (pilotId === 'bear' ? 0 : 1.7)) * 2.5;
    const blink = Math.sin(t * 1.1 + (pilotId === 'bear' ? 0.5 : 2.3)) > 0.965;
    const wave = Math.sin(t * (cheer ? 12 : 3.5)) * (cheer ? 0.55 : 0.25);

    ctx.save();
    ctx.translate(x, y + bob);
    ctx.rotate(lean);
    ctx.scale(scale * facing, scale);

    // Soft ground shadow
    ctx.fillStyle = 'rgba(20, 18, 36, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 44 - bob * 0.7, 24, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wagging curly tail for Jack!
    if (p.isDog) {
      ctx.save();
      ctx.translate(-18, 18);
      ctx.rotate(Math.sin(t * (cheer ? 18 : 9)) * 0.35);
      ctx.fillStyle = '#7B6051';
      ctx.strokeStyle = '#2B241D';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(-9, -4, 9, 4.5, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Backpack
    ctx.fillStyle = p.suitTrim;
    ctx.strokeStyle = '#2B241D';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-24, -4, 48, 30, 10);
    ctx.fill();
    ctx.stroke();

    // Left & Right Legs (with kick animation!)
    ctx.fillStyle = p.suitPrimary;
    ctx.beginPath();
    ctx.roundRect(-14, 20, 12, 18, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = p.suitTrim;
    ctx.beginPath();
    ctx.roundRect(-16, 33, 16, 9, 4.5);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.translate(8, 22);
    ctx.rotate(-kickPhase * 0.95);
    ctx.fillStyle = p.suitPrimary;
    ctx.beginPath();
    ctx.roundRect(-6, -2, 12, 18, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = p.suitTrim;
    ctx.beginPath();
    ctx.roundRect(-6, 11, 16, 9, 4.5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Torso
    ctx.fillStyle = p.suitPrimary;
    ctx.beginPath();
    ctx.roundRect(-19, -8, 38, 34, 12);
    ctx.fill();
    ctx.stroke();

    if (pilotId === 'rory') {
      ctx.fillStyle = '#0B4F9C';
      ctx.fillRect(-11, -6, 6, 28);
      ctx.fillRect(5, -6, 6, 28);
    } else if (pilotId === 'jack') {
      ctx.fillStyle = '#C62828';
      ctx.fillRect(-17, 6, 34, 9);
      ctx.strokeStyle = '#184E31';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-8, 6); ctx.lineTo(-8, 15);
      ctx.moveTo(0, 6); ctx.lineTo(0, 15);
      ctx.moveTo(8, 6); ctx.lineTo(8, 15);
      ctx.stroke();
      ctx.strokeStyle = '#2B241D';
      ctx.lineWidth = 3;
    } else {
      ctx.strokeStyle = '#FFF0A6';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-16, 14);
      ctx.lineTo(16, 14);
      ctx.stroke();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#2B241D';
    }

    // Belt
    ctx.fillStyle = p.suitTrim;
    ctx.beginPath();
    ctx.roundRect(-19, 15, 38, 7, 3.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFD166';
    ctx.beginPath();
    ctx.roundRect(-4, 14, 8, 9, 2.5);
    ctx.fill();
    ctx.stroke();

    // Chest patch
    if (pilotId === 'bear') {
      ctx.fillStyle = '#FFFDF5';
      ctx.beginPath();
      ctx.arc(0, 4, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2D6A9F';
      ctx.font = 'bold 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('♪', 0, 7);
    } else if (pilotId === 'jack') {
      ctx.fillStyle = '#FFFDF5';
      ctx.strokeStyle = '#C62828';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 4, 7.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2D8A56';
      ctx.beginPath();
      ctx.ellipse(0, 5.5, 3, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-2.7, 2.2, 1.1, 0, Math.PI * 2);
      ctx.arc(0, 1.3, 1.1, 0, Math.PI * 2);
      ctx.arc(2.7, 2.2, 1.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#2B241D';
      ctx.lineWidth = 3;
    } else {
      ctx.fillStyle = '#0B4F9C';
      ctx.strokeStyle = '#F4C430';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-9, -2, 18, 13, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F4C430';
      ctx.font = 'bold 8.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('19', 0, 7.5);
      ctx.strokeStyle = '#2B241D';
      ctx.lineWidth = 3;
    }

    // Back Arm
    ctx.save();
    ctx.translate(-18, 2);
    ctx.rotate(cheer ? -2.2 + wave : 0.45);
    ctx.strokeStyle = '#2B241D';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(-10, 12);
    ctx.stroke();
    ctx.strokeStyle = p.suitPrimary;
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.fillStyle = p.suitTrim;
    ctx.beginPath();
    ctx.arc(-10, 12, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#2B241D';
    ctx.stroke();
    ctx.restore();

    // Waving Front Arm
    ctx.save();
    ctx.translate(18, 1);
    ctx.rotate(cheer ? -0.9 + wave : -0.35 + wave);
    ctx.strokeStyle = '#2B241D';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(13, -10);
    ctx.stroke();
    ctx.strokeStyle = p.suitPrimary;
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.fillStyle = p.suitTrim;
    ctx.beginPath();
    ctx.arc(13, -10, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#2B241D';
    ctx.stroke();
    ctx.restore();

    // Helmet
    ctx.fillStyle = '#FAF6EE';
    ctx.strokeStyle = '#2B241D';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -28, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ear comms
    ctx.fillStyle = p.suitPrimary;
    ctx.beginPath();
    ctx.roundRect(-27, -34, 6, 12, 3);
    ctx.roundRect(21, -34, 6, 12, 3);
    ctx.fill();
    ctx.stroke();

    // Visor
    ctx.fillStyle = '#DCEFF8';
    ctx.beginPath();
    ctx.arc(1, -28, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (p.isDog) {
      // Floppy curly ears
      ctx.fillStyle = '#5E4639';
      ctx.beginPath();
      ctx.ellipse(-12, -25, 4.5, 8.5, 0.2, 0, Math.PI * 2);
      ctx.ellipse(14, -25, 4.5, 8.5, -0.2, 0, Math.PI * 2);
      ctx.fill();
      // Curly mocha head + crown curls
      ctx.fillStyle = '#7D6353';
      ctx.beginPath();
      ctx.arc(1, -27, 13.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#6B5142';
      [[-6, -37, 5], [1, -39, 5.5], [8, -37, 5]].forEach(([cx, cy, r]) => {
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = '#A89485';
      [[-2, -38, 3], [5, -37, 3]].forEach(([cx, cy, r]) => {
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      });
      // Creamy-taupe snout & beard
      ctx.fillStyle = '#DDD0C3';
      ctx.beginPath();
      ctx.ellipse(1.5, -22, 10, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Button eyes
      ctx.fillStyle = '#231A15';
      if (blink) {
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-6, -29); ctx.lineTo(-2, -29);
        ctx.moveTo(5, -29); ctx.lineTo(9, -29);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(-4, -29, 2.2, 0, Math.PI * 2);
        ctx.arc(7, -29, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.arc(-3.3, -29.8, 0.85, 0, Math.PI * 2);
        ctx.arc(7.7, -29.8, 0.85, 0, Math.PI * 2);
        ctx.fill();
      }
      // Big shiny chocolate dog nose
      ctx.fillStyle = '#4B2721';
      ctx.beginPath();
      ctx.ellipse(1.5, -24.5, 4.3, 3.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFF';
      ctx.beginPath();
      ctx.arc(0.2, -25.4, 0.9, 0, Math.PI * 2);
      ctx.fill();
      // Happy doggy tongue
      ctx.fillStyle = '#F2798F';
      ctx.strokeStyle = '#3B231A';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(1.5, -19.5, cheer ? 3.5 : 2.3, 0, Math.PI);
      ctx.fill();
      ctx.stroke();
    } else {
      // Face
      ctx.fillStyle = p.skin;
      ctx.beginPath();
      ctx.arc(2, -26, 14.5, 0, Math.PI * 2);
      ctx.fill();

      // Hair
      ctx.fillStyle = p.hair;
      ctx.beginPath();
      ctx.arc(1, -31, 14.5, Math.PI * 1.05, Math.PI * 1.98);
      ctx.fill();

      // Eyes (with natural blinking!)
      ctx.fillStyle = '#2B241D';
      if (blink) {
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-5, -27); ctx.lineTo(-1, -27);
        ctx.moveTo(6, -27); ctx.lineTo(10, -27);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(-3, -27, 2.3, 0, Math.PI * 2);
        ctx.arc(8, -27, 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.arc(-2.3, -27.8, 0.9, 0, Math.PI * 2);
        ctx.arc(8.7, -27.8, 0.9, 0, Math.PI * 2);
        ctx.fill();
      }

      // Rosy cheeks
      ctx.fillStyle = 'rgba(242, 140, 140, 0.55)';
      ctx.beginPath();
      ctx.ellipse(-7, -23, 3, 1.8, 0, 0, Math.PI * 2);
      ctx.ellipse(11, -23, 3, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Mouth
      ctx.strokeStyle = '#472B1C';
      ctx.lineWidth = 2.2;
      if (cheer) {
        ctx.fillStyle = '#D94E4E';
        ctx.beginPath();
        ctx.arc(2.5, -21, 4.5, 0, Math.PI);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(2.5, -22, 4.5, 0.15, Math.PI - 0.15);
        ctx.stroke();
      }
    }

    // Visor Shine
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(1, -28, 15, Math.PI * 1.15, Math.PI * 1.48);
    ctx.stroke();

    ctx.restore();
  },

  // Animated squash-and-stretch Moon-Pebble alien
  drawMoonPebble(ctx, x, y, color, t, excited = false, phaseOffset = 0) {
    const hop = excited ? Math.abs(Math.sin(t * 9 + phaseOffset)) * 24 : Math.abs(Math.sin(t * 2.6 + phaseOffset)) * 5;
    const squash = excited ? 1 + Math.sin(t * 18 + phaseOffset) * 0.1 : 1;
    const sway = Math.sin(t * 4 + phaseOffset) * 3;

    ctx.save();
    ctx.translate(x, y - hop);
    ctx.scale(1 / squash, squash);

    // Shadow
    ctx.fillStyle = 'rgba(30, 26, 56, 0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 22 + hop, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Antennae
    ctx.strokeStyle = '#2B241D';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-10, -16); ctx.lineTo(-16 + sway, -30);
    ctx.moveTo(10, -16); ctx.lineTo(16 + sway, -30);
    ctx.stroke();
    ctx.fillStyle = excited ? '#FFE066' : '#FFF3B0';
    ctx.beginPath();
    ctx.arc(-16 + sway, -31, 4.5, 0, Math.PI * 2);
    ctx.arc(16 + sway, -31, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Body
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, 0, 25, 21, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eyes & big happy smile
    ctx.fillStyle = '#2B241D';
    ctx.beginPath();
    ctx.arc(-8, -2, 3.6, 0, Math.PI * 2);
    ctx.arc(8, -2, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFF';
    ctx.beginPath();
    ctx.arc(-7, -3.2, 1.3, 0, Math.PI * 2);
    ctx.arc(9, -3.2, 1.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(242, 140, 140, 0.5)';
    ctx.beginPath();
    ctx.ellipse(-14, 4, 3.5, 2, 0, 0, Math.PI * 2);
    ctx.ellipse(14, 4, 3.5, 2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#2B241D';
    ctx.lineWidth = 2.6;
    if (excited) {
      ctx.fillStyle = '#FF758F';
      ctx.beginPath();
      ctx.arc(0, 5, 6, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(0, 4, 5, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }

    ctx.restore();
  },

  // Cute Europa Frost-Penguin
  drawFrostPenguin(ctx, x, y, t, excited = false, phase = 0) {
    const waddle = Math.sin(t * (excited ? 11 : 4) + phase) * (excited ? 0.18 : 0.08);
    const hop = excited ? Math.abs(Math.sin(t * 9 + phase)) * 16 : 0;

    ctx.save();
    ctx.translate(x, y - hop);
    ctx.rotate(waddle);

    // Body
    ctx.fillStyle = '#2F486E';
    ctx.strokeStyle = '#2B241D';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 23, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Belly
    ctx.fillStyle = '#FFFDF7';
    ctx.beginPath();
    ctx.ellipse(0, 4, 12, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Warm yellow/red scarf
    ctx.fillStyle = phase % 2 === 0 ? '#FFD166' : '#FF6B6B';
    ctx.beginPath();
    ctx.roundRect(-15, -6, 30, 7, 3.5);
    ctx.fill();
    ctx.stroke();

    // Beak & Eyes
    ctx.fillStyle = '#FF9F1C';
    ctx.beginPath();
    ctx.moveTo(-4, -10); ctx.lineTo(4, -10); ctx.lineTo(0, -5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2B241D';
    ctx.beginPath();
    ctx.arc(-6, -13, 2.5, 0, Math.PI * 2);
    ctx.arc(6, -13, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  },

  // Particle Helpers (Confetti, Notes, Sparkles, Snow)
  spawnBurst(arr, x, y, opts = {}) {
    const count = opts.count || 20;
    const colors = opts.colors || ['#FFD166', '#FF6B6B', '#67D59C', '#7BDFF2', '#F4B8D2'];
    const symbol = opts.symbol || null;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = (opts.minSpd || 60) + Math.random() * (opts.maxSpd || 210);
      arr.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - (opts.upBias || 55),
        r: 3.5 + Math.random() * 4.5,
        color: colors[i % colors.length],
        symbol: symbol ? (Array.isArray(symbol) ? symbol[i % symbol.length] : symbol) : null,
        life: 0.9 + Math.random() * 0.65,
        maxLife: 1.55,
        gravity: opts.gravity ?? 240
      });
    }
  },

  updateAndDrawParticles(ctx, arr, dt) {
    for (let i = arr.length - 1; i >= 0; i--) {
      const p = arr[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += (p.gravity || 0) * dt;
      p.life -= dt;
      if (p.life <= 0) {
        arr.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.life * 1.4);
      if (p.symbol) {
        ctx.fillStyle = p.color;
        ctx.font = `bold ${Math.round(p.r * 3.2)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(p.symbol, p.x, p.y);
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
};
