// ============================================================
// Screen 10: Neptune — Supersonic Wind-Chime Symphony & Finale!
//   Puzzle 1: Rory's Wind-Vane Reading Clues
//   Puzzle 2: Bear's Solar System Symphony + All-Friends Parade!
// ============================================================

window.G = window.G || {};
G.Screens = G.Screens || {};

G.Screens.neptune = function (root) {
  const pilot = G.getPilot();
  const copilot = G.getCopilot();
  const slot = G.getSlot();

  let rafId = null;
  function cleanup() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
  }
  G.registerCleanup(cleanup);

  // ---- PUZZLE 1: WIND-VANE READING CLUE ----
  const dirs = ['⬅️ Left', '⬆️ Up', '➡️ Right'];
  const targetDirs = [1, 2, 1]; // Up, Right, Up
  let vaneDirs = [0, 0, 2];
  let vaneMsg = 'Read the Wind Clue Card: Aim Vane 1 UP, Vane 2 RIGHT, and Vane 3 UP to wake the Great Chimes!';

  function startVanes() {
    cleanup();
    const W = 880, H = 495;
    let tNow = 0;
    let particles = [];
    let won = false;
    const vaneXs = [260, 440, 620];

    function flipVane(i) {
      if (won) return;
      vaneDirs[i] = (vaneDirs[i] + 1) % 3;
      G.Audio.chime(i);
      G.CanvasArt.spawnBurst(particles, vaneXs[i], 260, { count: 10, colors: ['#8CC0FF', '#FFF'], gravity: 15, maxSpd: 90 });
      if (vaneDirs.every((d, idx) => d === targetDirs[idx])) {
        won = true;
        G.Audio.fanfare();
        G.CanvasArt.spawnBurst(particles, W / 2, 220, { count: 40, symbol: ['💨', '♪', '★'], colors: ['#7BDFF2', '#FFD166', '#FFF'] });
        vaneMsg = 'WHOOSH!! The supersonic wind woke up Neptune’s Great Chimes! Time for the Grand Symphony!';
        const el = root.querySelector('#nep-msg'); if (el) el.textContent = vaneMsg;
        setTimeout(() => startSymphony(), 1450);
      }
    }

    root.innerHTML = `
      <div class="screen-shell neptune-bg storybook-bg">
        ${G.renderTopBar('Planet Neptune — Finale!', { showMap: true })}
        <main class="planet-body">
          <section class="puzzle-card">
            <div class="puzzle-header">
              <h1 style="font-size:1.3rem; font-weight:900;">📖 Clue: Aim Vane 1 UP, Vane 2 RIGHT, Vane 3 UP!</h1>
              <div class="step-pills">
                <span class="step-pill active">1. 💨 Wind Vanes</span>
                <span class="step-pill">2. 🎶 Solar Symphony</span>
              </div>
            </div>

            <div class="canvas-stage-flex">
              <canvas id="neptune-vane-canvas" class="planet-canvas" width="${W}" height="${H}" aria-label="Neptune wind vane clue puzzle"></canvas>
            </div>

            <div class="controls-strip">
              <button type="button" class="btn btn-sky" data-vane="0">🌀 Turn Vane 1</button>
              <button type="button" class="btn btn-sky" data-vane="1">🌀 Turn Vane 2</button>
              <button type="button" class="btn btn-sky" data-vane="2">🌀 Turn Vane 3</button>
            </div>

            <div class="copilot-bar">
              <button type="button" class="copilot-avatar-btn ${copilot.id}" id="nep-hint-btn" aria-label="Hint">
                ${G.Art.astronautSVG(copilot.id, { size: 50, mood: 'cheer' })}
              </button>
              <div class="copilot-text-wrap">
                <div class="copilot-name">Copilot ${copilot.name}</div>
                <p class="copilot-msg" id="nep-msg">${vaneMsg}</p>
              </div>
            </div>
          </section>
        </main>
      </div>
    `;

    G.bindTopBar(root);
    const canvas = root.querySelector('#neptune-vane-canvas');
    const ctx = canvas.getContext('2d');

    root.querySelectorAll('[data-vane]').forEach(btn => {
      btn.addEventListener('click', () => flipVane(Number(btn.getAttribute('data-vane'))));
    });
    canvas.addEventListener('pointerdown', e => {
      const r = canvas.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * W;
      const py = ((e.clientY - r.top) / r.height) * H;
      vaneXs.forEach((vx, idx) => {
        if (Math.hypot(px - vx, py - 260) < 62) flipVane(idx);
      });
    });
    root.querySelector('#nep-hint-btn').addEventListener('click', () => {
      G.Audio.tap();
      const el = root.querySelector('#nep-msg');
      if (el) el.textContent = 'Reading Clue: Tap Vane 1 until UP, Vane 2 until RIGHT, and Vane 3 until UP!';
    });

    let lastTs = performance.now();
    function loop(ts) {
      const dt = Math.min(0.035, (ts - lastTs) / 1000);
      lastTs = ts;
      tNow += dt;

      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#0D1C4A'); sky.addColorStop(0.6, '#234FA8'); sky.addColorStop(1, '#5D98F0');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      G.CanvasArt.drawStars(ctx, W, H, tNow, 34, 240);

      // Supersonic Animated Wind Ribbons!
      ctx.save();
      ctx.strokeStyle = 'rgba(173, 226, 255, 0.35)';
      ctx.lineWidth = 6; ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const wy = 95 + i * 70;
        const shift = (tNow * (180 + i * 40)) % (W + 260) - 130;
        ctx.beginPath();
        ctx.moveTo(shift - 120, wy);
        ctx.quadraticCurveTo(shift - 40, wy - 16, shift + 50, wy);
        ctx.stroke();
      }
      ctx.restore();

      // Neptune Blue Ice Cliffs
      ctx.fillStyle = '#3B6FD4'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 375); ctx.quadraticCurveTo(440, 345, W, 375); ctx.lineTo(W, H); ctx.lineTo(0, H);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // 3 Giant Wind Vanes
      vaneXs.forEach((vx, idx) => {
        const match = vaneDirs[idx] === targetDirs[idx];
        ctx.save();
        ctx.translate(vx, 260);
        // Pole
        ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 120); ctx.stroke();
        // Vane dial
        ctx.fillStyle = match ? '#7EE0A3' : '#FFF3B0';
        ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0, 0, 48, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2B241D'; ctx.font = 'bold 17px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(dirs[vaneDirs[idx]], 0, 6);
        ctx.fillStyle = '#FFFBF2'; ctx.font = 'bold 15px sans-serif';
        ctx.fillText(`Vane ${idx + 1}`, 0, -60);
        ctx.restore();
      });

      G.CanvasArt.drawAstronaut(ctx, pilot.id, 98, 368, { t: tNow, scale: 0.94, facing: 1, cheer: won });
      G.CanvasArt.drawAstronaut(ctx, copilot.id, 782, 368, { t: tNow, scale: 0.92, facing: -1, cheer: won });

      G.CanvasArt.updateAndDrawParticles(ctx, particles, dt);
      rafId = requestAnimationFrame(loop);
    }

    rafId = requestAnimationFrame(loop);
  }

  // ---- PUZZLE 2: SOLAR SYSTEM SYMPHONY + ALL-FRIENDS PARADE! ----
  function startSymphony() {
    cleanup();
    const W = 880, H = 495;
    const chimes = [
      { id: 0, label: '♪ Do', color: '#FF758F', x: 200, h: 175, glow: 0 },
      { id: 1, label: '♫ Mi', color: '#FFD166', x: 320, h: 155, glow: 0 },
      { id: 2, label: '♪ Sol', color: '#67D59C', x: 440, h: 138, glow: 0 },
      { id: 3, label: '♫ Ti', color: '#7BDFF2', x: 560, h: 122, glow: 0 },
      { id: 4, label: '★ Do!', color: '#C77DFF', x: 680, h: 108, glow: 0 }
    ];
    const song = [0, 1, 2, 3, 4, 2];
    let step = 0;
    let won = false;
    let tNow = 0;
    let particles = [];

    function tapChime(idx) {
      if (won) return;
      const c = chimes[idx];
      c.glow = 1.0;
      G.Audio.chime(idx);
      G.CanvasArt.spawnBurst(particles, c.x, 150, { count: 14, symbol: ['♪', '♫', '★'], colors: [c.color, '#FFF', '#FFD166'], upBias: 70 });

      if (idx === song[step]) {
        step++;
        if (step >= song.length) {
          won = true;
          G.Audio.grandSymphony();
          G.CanvasArt.spawnBurst(particles, W / 2, 180, { count: 64, symbol: ['🏆', '♪', '⚽', '★', '🎉'], upBias: 120 });
          const el = root.querySelector('#symph-msg');
          if (el) el.textContent = 'SOLAR SYSTEM SYMPHONY COMPLETE!! All our friends across space are celebrating together!!';
          setTimeout(() => completeNeptune(), 2200);
        }
      }
    }

    root.innerHTML = `
      <div class="screen-shell neptune-bg storybook-bg">
        ${G.renderTopBar('Neptune — Grand Symphony!', { showMap: true })}
        <main class="planet-body">
          <section class="puzzle-card">
            <div class="puzzle-header">
              <h1 style="font-size:1.3rem; font-weight:900;">🎶 Conduct the Final Solar System Symphony!</h1>
              <div class="step-pills">
                <span class="step-pill done">✓ 1. Wind Vanes</span>
                <span class="step-pill active">2. 🎶 Solar Symphony</span>
              </div>
            </div>

            <div class="canvas-stage-flex">
              <canvas id="neptune-symph-canvas" class="planet-canvas" width="${W}" height="${H}" aria-label="Neptune wind-chime grand symphony"></canvas>
            </div>

            <div class="controls-strip">
              ${chimes.map(c => `
                <button type="button" class="btn" data-chime="${c.id}" style="background:${c.color}; padding:7px 14px;">${c.label}</button>
              `).join('')}
            </div>

            <div class="copilot-bar">
              <button type="button" class="copilot-avatar-btn ${copilot.id}" id="symph-hint-btn" aria-label="Hint">
                ${G.Art.astronautSVG(copilot.id, { size: 50, mood: 'cheer' })}
              </button>
              <div class="copilot-text-wrap">
                <div class="copilot-name">Copilot ${copilot.name}</div>
                <p class="copilot-msg" id="symph-msg">Tap the golden glowing chime to conduct the Solar System Symphony!</p>
              </div>
            </div>
          </section>
        </main>
      </div>
    `;

    G.bindTopBar(root);
    const canvas = root.querySelector('#neptune-symph-canvas');
    const ctx = canvas.getContext('2d');

    root.querySelectorAll('[data-chime]').forEach(btn => {
      btn.addEventListener('click', () => tapChime(Number(btn.getAttribute('data-chime'))));
    });
    canvas.addEventListener('pointerdown', e => {
      const r = canvas.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * W;
      chimes.forEach(c => {
        if (Math.abs(px - c.x) < 48) tapChime(c.id);
      });
    });

    let lastTs = performance.now();
    function loop(ts) {
      const dt = Math.min(0.035, (ts - lastTs) / 1000);
      lastTs = ts;
      tNow += dt;
      chimes.forEach(c => { c.glow = Math.max(0, c.glow - dt * 2.0); });

      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#0D1C4A'); sky.addColorStop(0.65, '#1F479E'); sky.addColorStop(1, '#5893F0');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      G.CanvasArt.drawStars(ctx, W, H, tNow, 44, 300);

      // Crossbar holding the 5 Great Wind-Chimes
      ctx.strokeStyle = '#FFD166'; ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(145, 58); ctx.lineTo(735, 58); ctx.stroke();

      const nextTarget = won ? -1 : song[step];
      chimes.forEach(c => {
        const isTarget = c.id === nextTarget;
        const sway = Math.sin(tNow * 4 + c.id) * (c.glow > 0 ? 12 : 4);
        ctx.save();
        ctx.translate(c.x, 58);
        ctx.rotate(sway * 0.015);

        if (isTarget || c.glow > 0.05) {
          ctx.fillStyle = isTarget ? 'rgba(255, 224, 102, 0.35)' : 'rgba(255,255,255,0.3)';
          ctx.beginPath(); ctx.roundRect(-34, 16, 68, c.h + 18, 22); ctx.fill();
        }
        ctx.fillStyle = c.color;
        ctx.strokeStyle = isTarget ? '#FFE066' : '#2B241D';
        ctx.lineWidth = isTarget ? 5 : 3.5;
        ctx.beginPath(); ctx.roundRect(-24, 24, 48, c.h, 16); ctx.fill(); ctx.stroke();

        ctx.fillStyle = '#2B241D'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(c.label, 0, 24 + c.h / 2 + 6);
        if (isTarget) {
          ctx.fillStyle = '#FFE066'; ctx.font = 'bold 14px sans-serif';
          ctx.fillText('TAP!', 0, 24 + c.h + 20);
        }
        ctx.restore();
      });

      // Stage Floor + ALL-FRIENDS PARADE!
      ctx.fillStyle = '#3B6FD4'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
      ctx.fillRect(0, 392, W, H - 392);
      ctx.beginPath(); ctx.moveTo(0, 392); ctx.lineTo(W, 392); ctx.stroke();

      // Bear, Rory, Moon-Pebble, Frost-Penguin dancing together!
      G.CanvasArt.drawAstronaut(ctx, pilot.id, 145, 366, { t: tNow, scale: 0.96, facing: 1, cheer: won });
      G.CanvasArt.drawAstronaut(ctx, copilot.id, 735, 366, { t: tNow, scale: 0.94, facing: -1, cheer: won });
      G.CanvasArt.drawMoonPebble(ctx, 310, 376, '#B8B5E8', tNow, won || step > 1, 0.5);
      G.CanvasArt.drawFrostPenguin(ctx, 570, 374, tNow, won || step > 2, 1.0);

      G.CanvasArt.updateAndDrawParticles(ctx, particles, dt);
      rafId = requestAnimationFrame(loop);
    }

    rafId = requestAnimationFrame(loop);
  }

  function completeNeptune() {
    cleanup();
    const firstTime = !slot.completed.neptune;
    slot.completed.neptune = true;
    slot.bolts += firstTime ? 100 : 40;
    if (!slot.facts.includes('neptune')) slot.facts.push('neptune');
    slot.beacons = G.countBeacons(slot);
    G.saveStore();
    G.Audio.grandSymphony();

    const fact = G.FACTS.neptune;
    root.innerHTML = `
      <div class="screen-shell neptune-bg storybook-bg">
        ${G.renderTopBar('SOLAR SYSTEM CHAMPIONS!', { showMap: true })}
        <main class="planet-body" style="justify-content:center; align-items:center;">
          <section class="puzzle-card celebrate-card">
            <div style="font-size:2.8rem;">🏆👑🚀🎵⚽🪐</div>
            <h1 style="font-size:1.85rem; font-weight:900;">
              CONGRATULATIONS, CAPTAIN ${pilot.name.toUpperCase()} & COPILOT ${copilot.name.toUpperCase()}!!
            </h1>
            <p style="font-size:1.05rem; font-weight:800; color:var(--ink-soft);">
              You lit ALL 7 Solar System Beacons and brought music, art, soccer, and adventure to every world!
            </p>
            <div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center;">
              <span class="stat-pill">🌌 Unlocked: Neptune Nova Paint!</span>
              <span class="stat-pill">👑 Solar Champion Crown Sticker!</span>
              <span class="stat-pill">⭐ +${firstTime ? 100 : 40} Star Bolts!</span>
            </div>
            <div class="fact-card" style="width:100%; text-align:left; background:#FFF9E4;">
              <strong>📘 Final Space Fact: ${fact.headline}</strong>
              <p style="font-size:0.94rem;">${fact.fact}</p>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center;">
              <button type="button" class="btn btn-primary" id="nep-hangar-btn">🔧 Equip Champion Paint</button>
              <button type="button" class="btn btn-go" id="nep-map-btn" style="font-size:1.08rem;">🗺️ Solar System Map</button>
              <button type="button" class="btn btn-sky" id="nep-switch-btn">🔄 Switch to ${copilot.name}’s Slot</button>
            </div>
          </section>
        </main>
      </div>
    `;
    G.bindTopBar(root);
    root.querySelector('#nep-hangar-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('hangar'); });
    root.querySelector('#nep-map-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('map'); });
    root.querySelector('#nep-switch-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('title'); });
  }

  startVanes();
};
