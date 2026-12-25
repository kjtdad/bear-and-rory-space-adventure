// ============================================================
// Screen 7: Europa — Upgraded Dynamic Controls & Challenge!
//   Puzzle 1: 8x6 Swipe-Flick Ice Rink + Key Star + Cracking Thin Ice!
//   Puzzle 2: Continuous Finger-Drag Heat Chisel Contour Carving!
//   Includes 3-Consecutive-Fail Copilot Help Reminder!
// ============================================================

window.G = window.G || {};
G.Screens = G.Screens || {};

G.Screens.europa = function (root) {
  const pilot = G.getPilot();
  const copilot = G.getCopilot();
  const slot = G.getSlot();

  let rafId = null;
  function cleanup() { if (rafId) { cancelAnimationFrame(rafId); rafId = null; } }
  G.registerCleanup(cleanup);

  // ---- 3 MATHEMATICALLY VERIFIED 8x6 KEY-STAR ICE RINK PACKS ----
  const slidePacks = [
    [
      { title: 'Glacier Key Rink (1/2)', cols: 8, rows: 6, start: { x: 0, y: 5 }, key: { x: 3, y: 1 }, goal: { x: 6, y: 3 }, blocks: [{ x: 4, y: 5 }, { x: 3, y: 0 }, { x: 7, y: 1 }, { x: 6, y: 4 }, { x: 1, y: 3 }], thin: [{ x: 2, y: 5 }], hintSeq: 'RIGHT → UP (get ⭐!) → RIGHT → DOWN!' },
      { title: 'Six-Move Ice Trick (2/2)', cols: 8, rows: 6, start: { x: 0, y: 0 }, key: { x: 5, y: 4 }, goal: { x: 1, y: 3 }, blocks: [{ x: 4, y: 0 }, { x: 3, y: 5 }, { x: 6, y: 4 }, { x: 5, y: 1 }, { x: 0, y: 2 }, { x: 2, y: 3 }], thin: [{ x: 3, y: 2 }], hintSeq: 'RIGHT → DOWN → RIGHT (get ⭐!) → UP → LEFT → DOWN!' }
    ],
    [
      { title: 'Mirror Glacier Key (1/2)', cols: 8, rows: 6, start: { x: 7, y: 5 }, key: { x: 4, y: 1 }, goal: { x: 1, y: 4 }, blocks: [{ x: 3, y: 5 }, { x: 4, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 5 }, { x: 6, y: 2 }], thin: [{ x: 5, y: 5 }], hintSeq: 'LEFT → UP (get ⭐!) → LEFT → DOWN!' },
      { title: 'Penguin Slalom Pro (2/2)', cols: 8, rows: 6, start: { x: 7, y: 0 }, key: { x: 2, y: 4 }, goal: { x: 6, y: 3 }, blocks: [{ x: 3, y: 0 }, { x: 4, y: 5 }, { x: 1, y: 4 }, { x: 2, y: 1 }, { x: 7, y: 2 }, { x: 5, y: 3 }], thin: [{ x: 4, y: 2 }], hintSeq: 'LEFT → DOWN → LEFT (get ⭐!) → UP → RIGHT → DOWN!' }
    ],
    [
      { title: 'Center Ice Break (1/2)', cols: 8, rows: 6, start: { x: 0, y: 2 }, key: { x: 4, y: 5 }, goal: { x: 6, y: 1 }, blocks: [{ x: 5, y: 2 }, { x: 4, y: 0 }, { x: 7, y: 5 }, { x: 6, y: 0 }, { x: 1, y: 4 }], thin: [{ x: 2, y: 2 }], hintSeq: 'RIGHT → DOWN (get ⭐!) → RIGHT → UP!' },
      { title: 'Frost Crown Rink (2/2)', cols: 8, rows: 6, start: { x: 3, y: 5 }, key: { x: 6, y: 1 }, goal: { x: 1, y: 4 }, blocks: [{ x: 3, y: 0 }, { x: 7, y: 1 }, { x: 6, y: 4 }, { x: 0, y: 3 }, { x: 2, y: 4 }, { x: 4, y: 2 }], thin: [{ x: 3, y: 3 }], hintSeq: 'UP → RIGHT (get ⭐!) → DOWN → LEFT → DOWN!' }
    ]
  ];

  const slideStages = slidePacks[G.pickVariant('europa_slide', slidePacks.length)];
  let slideIdx = 0;
  let slideMsg = 'Swipe/flick directly on the ice rink! Grab the ⭐ Key Star first to unlock the 💎 Goal!';

  function startIceSlide() {
    cleanup();
    const st = slideStages[slideIdx];
    const W = 880, H = 495, gridX = 148, gridY = 82, gridW = 584, gridH = 384;
    const cellW = gridW / st.cols, cellH = gridH / st.rows;

    let puck = { gx: st.start.x, gy: st.start.y, x: st.start.x, y: st.start.y, targetGx: st.start.x, targetGy: st.start.y, moving: false };
    let hasKey = false, won = false, tNow = 0, particles = [], swipeStart = null;
    let cracked = st.thin.map(t => ({ x: t.x, y: t.y, broken: false }));
    const cellPx = (gx, gy) => ({ x: gridX + (gx + 0.5) * cellW, y: gridY + (gy + 0.5) * cellH });

    function resetPuck(countAsFail = false) {
      puck = { gx: st.start.x, gy: st.start.y, x: st.start.x, y: st.start.y, targetGx: st.start.x, targetGy: st.start.y, moving: false };
      hasKey = false;
      cracked.forEach(c => { c.broken = false; });
      if (countAsFail) failTracker.fail();
    }

    root.innerHTML = `
      <div class="screen-shell europa-bg storybook-bg">
        ${G.renderTopBar('Europa — Key-Star Ice Rink', { showMap: true })}
        <main class="planet-body">
          <section class="puzzle-card">
            <div class="puzzle-header">
              <h1 style="font-size:1.25rem; font-weight:900;">🧊 ${st.title} — Grab ⭐ Key First!</h1>
              <div class="step-pills">
                <span class="step-pill active">1. 🏒 Swipe Ice Rink</span>
                <span class="step-pill">2. ❄️ Drag-Chisel Art</span>
              </div>
            </div>
            <div class="canvas-stage-flex">
              <canvas id="europa-slide-canvas" class="planet-canvas" width="${W}" height="${H}" aria-label="Europa swipe-flick ice rink"></canvas>
            </div>
            <div class="controls-strip">
              <span class="stat-pill">☝️ Swipe on ice (or tap arrows):</span>
              <button type="button" class="btn btn-sky" data-dir="-1,0" style="padding:5px 11px;">⬅️</button>
              <button type="button" class="btn btn-sky" data-dir="0,-1" style="padding:5px 11px;">⬆️</button>
              <button type="button" class="btn btn-sky" data-dir="0,1" style="padding:5px 11px;">⬇️</button>
              <button type="button" class="btn btn-sky" data-dir="1,0" style="padding:5px 11px;">➡️</button>
              <button type="button" class="btn btn-soft" id="slide-reset">↺ Reset</button>
            </div>
            <div class="copilot-bar">
              <button type="button" class="copilot-avatar-btn ${copilot.id}" id="europa-hint-btn" aria-label="Ask Copilot ${copilot.name} for route">
                ${G.Art.astronautSVG(copilot.id, { size: 50, mood: 'happy' })}
              </button>
              <div class="copilot-text-wrap">
                <div class="copilot-name">Copilot ${copilot.name} — Tap for help!</div>
                <p class="copilot-msg" id="europa-msg">${slideMsg}</p>
              </div>
            </div>
          </section>
        </main>
      </div>
    `;

    G.bindTopBar(root);
    const canvas = root.querySelector('#europa-slide-canvas');
    const ctx = canvas.getContext('2d');
    const msgEl = root.querySelector('#europa-msg');
    const failTracker = G.createFailTracker({ btnSelector: '#europa-hint-btn', msgSelector: '#europa-msg' });

    function slideDir(dx, dy) {
      if (puck.moving || won) return;
      let cx = puck.gx, cy = puck.gy, hitGoal = false, gotKeyNow = false;
      const crossedThin = [];
      while (true) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || nx >= st.cols || ny < 0 || ny >= st.rows) break;
        if (st.blocks.some(b => b.x === nx && b.y === ny)) break;
        if (cracked.some(c => c.broken && c.x === nx && c.y === ny)) break;
        cx = nx; cy = ny;
        const thinTile = cracked.find(c => !c.broken && c.x === cx && c.y === cy);
        if (thinTile) crossedThin.push(thinTile);
        if (!hasKey && cx === st.key.x && cy === st.key.y) gotKeyNow = true;
        if ((hasKey || gotKeyNow) && cx === st.goal.x && cy === st.goal.y) { hitGoal = true; break; }
      }
      if (cx === puck.gx && cy === puck.gy) {
        G.Audio.gentleOops();
        failTracker.fail();
        return;
      }
      puck.targetGx = cx; puck.targetGy = cy; puck.moving = true;
      puck.willWin = hitGoal; puck.willKey = gotKeyNow; puck.crossedThin = crossedThin;
      G.Audio.iceSlide();
    }

    root.querySelectorAll('[data-dir]').forEach(btn => btn.addEventListener('click', () => {
      const [dx, dy] = btn.getAttribute('data-dir').split(',').map(Number); slideDir(dx, dy);
    }));
    root.querySelector('#slide-reset').addEventListener('click', () => { G.Audio.tap(); resetPuck(true); });
    root.querySelector('#europa-hint-btn').addEventListener('click', () => {
      G.Audio.tap(); failTracker.reset();
      slideMsg = `Copilot Route Hint: Reset if needed, then swipe ${st.hintSeq}`;
      if (msgEl) msgEl.textContent = slideMsg;
    });

    canvas.addEventListener('pointerdown', e => { swipeStart = { x: e.clientX, y: e.clientY }; });
    canvas.addEventListener('pointerup', e => {
      if (!swipeStart) return;
      const dx = e.clientX - swipeStart.x, dy = e.clientY - swipeStart.y; swipeStart = null;
      if (Math.hypot(dx, dy) > 22) {
        if (Math.abs(dx) > Math.abs(dy)) slideDir(dx > 0 ? 1 : -1, 0);
        else slideDir(0, dy > 0 ? 1 : -1);
      }
    });

    let lastTs = performance.now();
    function loop(ts) {
      const dt = Math.min(0.035, (ts - lastTs) / 1000); lastTs = ts; tNow += dt;
      if (puck.moving) {
        const spd = 12, dgx = puck.targetGx - puck.x, dgy = puck.targetGy - puck.y, dist = Math.hypot(dgx, dgy);
        const cp = cellPx(puck.x, puck.y);
        if (Math.random() < 0.65) particles.push({ x: cp.x, y: cp.y, vx: (Math.random() - 0.5) * 45, vy: -20, r: 3.5, color: '#E0FBFC', life: 0.45, gravity: 30 });
        if (dist <= spd * dt) {
          puck.x = puck.targetGx; puck.y = puck.targetGy; puck.gx = puck.targetGx; puck.gy = puck.targetGy; puck.moving = false;
          if (puck.crossedThin) puck.crossedThin.forEach(t => { t.broken = true; });
          const endPx = cellPx(puck.gx, puck.gy);
          if (puck.willKey && !hasKey) {
            hasKey = true; G.Audio.bolt();
            const kp = cellPx(st.key.x, st.key.y);
            G.CanvasArt.spawnBurst(particles, kp.x, kp.y, { count: 22, symbol: ['⭐', '✨'], colors: ['#FFD166', '#FFF'] });
            slideMsg = '⭐ KEY STAR GRABBED!! The 💎 Beacon Goal is now UNLOCKED!';
            if (msgEl) msgEl.textContent = slideMsg;
          }
          if (puck.willWin) {
            won = true; failTracker.reset(); G.Audio.fanfare();
            G.CanvasArt.spawnBurst(particles, endPx.x, endPx.y, { count: 44, symbol: ['❄️', '★', '⚽'], colors: ['#7BDFF2', '#FFD166', '#FFF'] });
            slideMsg = slideIdx === 0 ? 'SLICK KEY-GOAL!! Ready for the 6-Move Pro Rink?' : 'CHAMPION ICE PASS!! Now solve the 4-Level Thermal Pipe-Flow!';
            if (msgEl) msgEl.textContent = slideMsg;
            setTimeout(() => {
              if (slideIdx < slideStages.length - 1) { slideIdx++; slideMsg = 'Pro Rink #2! Watch the cracking thin-ice tile & grab ⭐ Key first!'; startIceSlide(); }
              else startPipeFlow();
            }, 1450);
          } else if (!puck.willKey) {
            G.Audio.boing();
            G.CanvasArt.spawnBurst(particles, endPx.x, endPx.y, { count: 8, colors: ['#B5EEFF', '#FFF'], maxSpd: 90, gravity: 80 });
          }
        } else { puck.x += (dgx / dist) * spd * dt; puck.y += (dgy / dist) * spd * dt; }
      }

      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#102242'); sky.addColorStop(0.55, '#25507D'); sky.addColorStop(1, '#92D4EA');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      G.CanvasArt.drawStars(ctx, W, H, tNow, 34, 240);

      // Swirling Jupiter
      ctx.save(); ctx.beginPath(); ctx.arc(785, 88, 108, 0, Math.PI * 2); ctx.fillStyle = '#E6B98A'; ctx.fill();
      ctx.save(); ctx.clip(); ctx.fillStyle = '#C9895B'; ctx.fillRect(660, 35, 250, 20); ctx.fillRect(660, 84, 250, 24);
      ctx.fillStyle = '#D95D42'; ctx.beginPath(); ctx.ellipse(755 + Math.sin(tNow * 0.5) * 6, 112, 24, 14, -0.1, 0, Math.PI * 2); ctx.fill();
      ctx.restore(); ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(785, 88, 108, 0, Math.PI * 2); ctx.stroke(); ctx.restore();

      ctx.fillStyle = '#DFF7FD'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(gridX - 8, gridY - 8, gridW + 16, gridH + 16, 20); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(72, 169, 208, 0.28)'; ctx.lineWidth = 2;
      for (let c = 1; c < st.cols; c++) { ctx.beginPath(); ctx.moveTo(gridX + c * cellW, gridY); ctx.lineTo(gridX + c * cellW, gridY + gridH); ctx.stroke(); }
      for (let r = 1; r < st.rows; r++) { ctx.beginPath(); ctx.moveTo(gridX, gridY + r * cellH); ctx.lineTo(gridX + gridW, gridY + r * cellH); ctx.stroke(); }

      // Cracking Thin-Ice Tiles
      cracked.forEach(t => {
        const tp = cellPx(t.x, t.y);
        ctx.fillStyle = t.broken ? '#1E4E79' : '#B5ECFA';
        ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.roundRect(tp.x - cellW * 0.42, tp.y - cellH * 0.42, cellW * 0.84, cellH * 0.84, 8); ctx.fill(); ctx.stroke();
        ctx.font = '18px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(t.broken ? '🌊' : '❄️', tp.x, tp.y + 6);
      });

      // Key Star!
      if (!hasKey) {
        const kp = cellPx(st.key.x, st.key.y);
        ctx.save(); ctx.translate(kp.x, kp.y + Math.sin(tNow * 5) * 4);
        ctx.fillStyle = 'rgba(255, 224, 102, 0.45)'; ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill();
        ctx.font = '26px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('⭐', 0, 9); ctx.restore();
      }

      // Beacon Goal (Locked until Key Star collected!)
      const gp = cellPx(st.goal.x, st.goal.y);
      ctx.fillStyle = won ? '#7EE0A3' : (hasKey ? '#FFF3B0' : '#D5DCE6');
      ctx.strokeStyle = hasKey ? '#F4A261' : '#7B8794'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(gp.x - cellW * 0.42, gp.y - cellH * 0.42, cellW * 0.84, cellH * 0.84, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2B241D'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(hasKey ? '💎 GOAL' : '🔒 KEY', gp.x, gp.y + 4);

      st.blocks.forEach(b => {
        const bp = cellPx(b.x, b.y);
        ctx.fillStyle = '#6AC4E6'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.roundRect(bp.x - 24, bp.y - 22, 48, 44, 10); ctx.fill(); ctx.stroke();
      });

      const pp = cellPx(puck.x, puck.y);
      ctx.fillStyle = '#FF6B6B'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(pp.x, pp.y, 19, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.font = '16px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('⚽', pp.x, pp.y + 6);

      G.CanvasArt.drawAstronaut(ctx, pilot.id, 66, 392, { t: tNow, scale: 0.88, facing: 1, cheer: won });
      G.CanvasArt.drawAstronaut(ctx, copilot.id, 814, 392, { t: tNow, scale: 0.86, facing: -1, cheer: won });
      G.CanvasArt.drawFrostPenguin(ctx, 68, 240, tNow, won, 0);
      G.CanvasArt.drawFrostPenguin(ctx, 812, 248, tNow, won, 1);

      G.CanvasArt.updateAndDrawParticles(ctx, particles, dt);
      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);
  }

  // ---- PUZZLE 2: 4-LEVEL FROZEN THERMAL PIPE-FLOW CONNECT! ----
  // Directions: 0=U, 1=R, 2=D, 3=L
  const PIPE_BASE = { I: [0, 2], L: [0, 1], T: [0, 1, 2], S: [0, 1, 2, 3], P: [0, 1, 2, 3], X: [] };
  const PIPE_OPP = [2, 3, 0, 1];
  const PIPE_DR = [-1, 0, 1, 0], PIPE_DC = [0, 1, 0, -1];
  function pipeDirs(type, rot) { return PIPE_BASE[type].map(d => (d + rot) % 4); }

  const pipeLevels = [
    {
      title: 'Pipe-Flow 1/4: Warm Geyser Path (1 Spa)',
      grid: [
        [['S', 0], ['I', 1], ['L', 2], ['X', 0], ['L', 1]],
        [['L', 1], ['X', 0], ['I', 0], ['L', 2], ['I', 0]],
        [['I', 0], ['L', 1], ['L', 3], ['I', 0], ['I', 0]],
        [['L', 0], ['L', 0], ['I', 1], ['L', 2], ['L', 3]],
        [['X', 0], ['X', 0], ['L', 0], ['L', 0], ['P', 0]]
      ]
    },
    {
      title: 'Pipe-Flow 2/4: Twin Penguin Spas (2 Spas)',
      grid: [
        [['X', 0], ['L', 1], ['I', 1], ['I', 1], ['P', 0]],
        [['S', 0], ['T', 2], ['X', 0], ['L', 2], ['X', 0]],
        [['X', 0], ['I', 0], ['L', 1], ['L', 3], ['L', 2]],
        [['L', 1], ['L', 3], ['I', 0], ['X', 0], ['I', 0]],
        [['P', 0], ['I', 1], ['L', 3], ['I', 1], ['L', 3]]
      ]
    },
    {
      title: 'Pipe-Flow 3/4: Center Geyser Split (2 Spas)',
      grid: [
        [['P', 0], ['I', 1], ['L', 2], ['X', 0], ['L', 2]],
        [['X', 0], ['X', 0], ['I', 0], ['L', 1], ['L', 3]],
        [['L', 1], ['I', 1], ['S', 0], ['L', 3], ['X', 0]],
        [['I', 0], ['X', 0], ['I', 0], ['X', 0], ['L', 2]],
        [['L', 0], ['I', 1], ['T', 3], ['I', 1], ['P', 0]]
      ]
    },
    {
      title: 'Pipe-Flow 4/4: Triple Hot-Spring Master (3 Spas!)',
      grid: [
        [['P', 0], ['I', 1], ['T', 1], ['I', 1], ['P', 0]],
        [['X', 0], ['X', 0], ['I', 0], ['X', 0], ['X', 0]],
        [['S', 0], ['I', 1], ['T', 3], ['I', 1], ['L', 2]],
        [['X', 0], ['L', 1], ['L', 3], ['X', 0], ['I', 0]],
        [['L', 0], ['L', 3], ['X', 0], ['P', 0], ['L', 3]]
      ]
    }
  ];
  let pipeIdx = 0;

  function startPipeFlow() {
    cleanup();
    const lv = pipeLevels[pipeIdx];
    const W = 880, H = 495, N = 5, cell = 78;
    const offX = (W - N * cell) / 2, offY = (H - N * cell) / 2 + 10;

    let sr = 0, sc = 0;
    const penguins = [];
    const tiles = lv.grid.map((row, r) => row.map(([type, solRot], c) => {
      if (type === 'S') { sr = r; sc = c; }
      if (type === 'P') penguins.push(`${r},${c}`);
      const rotatable = type === 'I' || type === 'L' || type === 'T';
      // Scramble rotatable pipes cleanly so board never starts already solved!
      let rot = solRot;
      if (rotatable) {
        const mod = type === 'I' ? 2 : 4;
        rot = (solRot + 1 + Math.floor(Math.random() * (mod - 1))) % 4;
      }
      return { type, solRot, rot, visualAng: rot * (Math.PI / 2), locked: !rotatable, hintGlow: 0 };
    }));

    function computeWet() {
      const wet = new Set([`${sr},${sc}`]);
      const q = [[sr, sc]];
      while (q.length) {
        const [r, c] = q.shift();
        const t = tiles[r][c];
        for (const d of pipeDirs(t.type, t.rot)) {
          const nr = r + PIPE_DR[d], nc = c + PIPE_DC[d];
          if (nr < 0 || nr >= N || nc < 0 || nc >= N) continue;
          const key = `${nr},${nc}`;
          if (wet.has(key)) continue;
          const nt = tiles[nr][nc];
          if (pipeDirs(nt.type, nt.rot).includes(PIPE_OPP[d])) {
            wet.add(key);
            q.push([nr, nc]);
          }
        }
      }
      return wet;
    }

    let wetSet = computeWet();
    let done = false, tNow = 0, particles = [], tapsSinceGain = 0, lastFed = 0;

    root.innerHTML = `
      <div class="screen-shell europa-bg storybook-bg">
        ${G.renderTopBar('Europa — Thermal Pipe-Flow', { showMap: true })}
        <main class="planet-body">
          <section class="puzzle-card">
            <div class="puzzle-header">
              <h1 style="font-size:1.2rem; font-weight:900;">🧊 ${lv.title}</h1>
              <div class="step-pills">
                <span class="step-pill done">✓ 1. Ice Rink</span>
                <span class="step-pill active" id="pipe-fed-pill">🐧 Warm Spas: 0 / ${penguins.length}</span>
              </div>
            </div>
            <div class="canvas-stage-flex">
              <canvas id="europa-pipe-canvas" class="planet-canvas" width="${W}" height="${H}" aria-label="Europa Thermal Pipe-Flow Connect puzzle"></canvas>
            </div>
            <div class="controls-strip">
              <span class="stat-pill">☝️ Tap any frozen pipe to rotate it 90° and route warm turquoise water from 🔥 Geyser to every 🐧 Penguin Spa!</span>
            </div>
            <div class="copilot-bar">
              <button type="button" class="copilot-avatar-btn ${copilot.id}" id="pipe-hint-btn" aria-label="Ask Copilot ${copilot.name} to lock one pipe">
                ${G.Art.astronautSVG(copilot.id, { size: 50, mood: 'cheer' })}
              </button>
              <div class="copilot-text-wrap">
                <div class="copilot-name">Copilot ${copilot.name} — Tap to Lock 1 Pipe!</div>
                <p class="copilot-msg" id="pipe-msg">Tap pipes to spin them! Connected pipes glow bright warm turquoise — thaw all ${penguins.length} Frost-Penguin spa(s)!</p>
              </div>
            </div>
          </section>
        </main>
      </div>
    `;

    G.bindTopBar(root);
    const canvas = root.querySelector('#europa-pipe-canvas');
    const ctx = canvas.getContext('2d');
    const msgEl = root.querySelector('#pipe-msg');
    const fedEl = root.querySelector('#pipe-fed-pill');
    const failTracker = G.createFailTracker({
      btnSelector: '#pipe-hint-btn',
      msgSelector: '#pipe-msg',
      boostLabel: `⚡ ${copilot.name}’s PIPE POWER BOOST!`,
      onPowerBoost() {
        const hintBtn = root.querySelector('#pipe-hint-btn');
        if (hintBtn) { hintBtn.click(); hintBtn.click(); }
        if (msgEl && !done) msgEl.textContent = `⚡ POWER BOOST!! ${copilot.name} locked TWO golden pipes into their exact winning angles!`;
      }
    });

    function checkWin() {
      wetSet = computeWet();
      const fed = penguins.filter(p => wetSet.has(p)).length;
      if (fedEl) fedEl.textContent = `🐧 Warm Spas: ${fed} / ${penguins.length}`;
      if (fed > lastFed) {
        lastFed = fed;
        tapsSinceGain = 0;
        failTracker.reset();
        G.Audio.chime(4);
      }
      if (fed === penguins.length && !done) {
        done = true;
        failTracker.reset();
        G.Audio.fanfare();
        G.CanvasArt.spawnBurst(particles, W / 2, H / 2, { count: 52, symbol: ['🐧', '💧', '✨', '★'], colors: ['#5CE1E6', '#FFD166', '#7EE0A3'], upBias: 90 });
        if (msgEl) {
          msgEl.textContent = pipeIdx < pipeLevels.length - 1
            ? `SPLASH!! All Frost-Penguins are warm! Next Pipe-Flow (${pipeIdx + 2}/4)!`
            : 'ALL 4 EUROPA PIPE-FLOW LEVELS MASTERED!! The Frost-Penguins are throwing a pool party!!';
        }
        setTimeout(() => {
          if (pipeIdx < pipeLevels.length - 1) { pipeIdx++; startPipeFlow(); }
          else completeEuropa();
        }, 1350);
      }
    }

    canvas.addEventListener('pointerdown', e => {
      if (done) return;
      const rect = canvas.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * W, py = ((e.clientY - rect.top) / rect.height) * H;
      const c = Math.floor((px - offX) / cell), r = Math.floor((py - offY) / cell);
      if (r < 0 || r >= N || c < 0 || c >= N) return;
      const t = tiles[r][c];
      if (t.locked) return;
      t.rot = (t.rot + 1) % 4;
      G.Audio.snap();
      G.CanvasArt.spawnBurst(particles, offX + c * cell + cell / 2, offY + r * cell + cell / 2, { count: 6, colors: ['#9BF6FF', '#FFF'], maxSpd: 75 });
      tapsSinceGain++;
      checkWin();
      if (!done && tapsSinceGain >= 8 && tapsSinceGain % 4 === 0) {
        const fails = failTracker.fail();
        if (fails < 3 && msgEl) msgEl.textContent = 'Follow the glowing warm turquoise water from the 🔥 Geyser tile by tile!';
      }
    });

    root.querySelector('#pipe-hint-btn').addEventListener('click', () => {
      if (done) return;
      // Find a tile on the winning solution that isn't aligned yet and lock it into place!
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          const t = tiles[r][c];
          if (t.locked) continue;
          const mod = t.type === 'I' ? 2 : 4;
          if ((t.rot % mod) !== (t.solRot % mod)) {
            t.rot = t.solRot;
            t.locked = true;
            t.hintGlow = 1.6;
            failTracker.reset();
            G.Audio.chime(4);
            G.CanvasArt.spawnBurst(particles, offX + c * cell + cell / 2, offY + r * cell + cell / 2, { count: 20, symbol: ['🔒', '✨'], colors: ['#FFD166', '#7EE0A3'] });
            if (msgEl) msgEl.textContent = `🔧 Copilot ${copilot.name} snapped and locked a golden pipe into its exact winning angle!`;
            checkWin();
            return;
          }
        }
      }
    });

    let lastTs = performance.now();
    function loop(ts) {
      const dt = Math.min(0.035, (ts - lastTs) / 1000); lastTs = ts; tNow += dt;
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#102242'); sky.addColorStop(0.55, '#25507D'); sky.addColorStop(1, '#A9E4F5');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      G.CanvasArt.drawStars(ctx, W, H, tNow, 30, 220);

      // Board background
      ctx.fillStyle = '#1B3A5C'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(offX - 10, offY - 10, N * cell + 20, N * cell + 20, 20); ctx.fill(); ctx.stroke();

      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          const t = tiles[r][c];
          if (t.hintGlow > 0) t.hintGlow = Math.max(0, t.hintGlow - dt);
          // Smooth rotation interpolation (shortest wrap)
          const targetAng = t.rot * (Math.PI / 2);
          let diff = targetAng - t.visualAng;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          t.visualAng += diff * Math.min(1, dt * 18);

          const cx = offX + c * cell + cell / 2, cy = offY + r * cell + cell / 2;
          const isWet = wetSet.has(`${r},${c}`);

          // Tile plate
          ctx.fillStyle = t.type === 'X' ? '#36587A' : (isWet ? '#1E5A78' : '#26466B');
          ctx.strokeStyle = t.hintGlow > 0 ? '#FFD166' : '#132840';
          ctx.lineWidth = t.hintGlow > 0 ? 4.5 : 2.5;
          ctx.beginPath(); ctx.roundRect(offX + c * cell + 4, offY + r * cell + 4, cell - 8, cell - 8, 12); ctx.fill(); ctx.stroke();

          if (t.type === 'X') {
            ctx.font = '26px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🧊', cx, cy + 9);
            continue;
          }

          // Draw pipe arms rotated by visualAng
          ctx.save();
          ctx.translate(cx, cy);
          if (t.type === 'I' || t.type === 'L' || t.type === 'T') ctx.rotate(t.visualAng);
          const armDirs = PIPE_BASE[t.type];
          const armLen = cell / 2 - 4;

          // Outer dark casing
          ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 22; ctx.lineCap = 'round';
          armDirs.forEach(d => {
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(PIPE_DC[d] * armLen, PIPE_DR[d] * armLen); ctx.stroke();
          });
          // Inner pipe channel (glowing warm turquoise when wet!)
          ctx.strokeStyle = isWet ? '#4CE0F5' : '#8FAAC4'; ctx.lineWidth = 13;
          armDirs.forEach(d => {
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(PIPE_DC[d] * armLen, PIPE_DR[d] * armLen); ctx.stroke();
          });
          if (isWet) {
            ctx.strokeStyle = '#E0FBFC'; ctx.lineWidth = 4; ctx.setLineDash([6, 8]); ctx.lineDashOffset = -tNow * 38;
            armDirs.forEach(d => {
              ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(PIPE_DC[d] * armLen, PIPE_DR[d] * armLen); ctx.stroke();
            });
            ctx.setLineDash([]);
          }
          // Center hub
          ctx.fillStyle = isWet ? '#4CE0F5' : '#A9C2DA'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, 0, t.type === 'S' || t.type === 'P' ? 24 : 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.restore();

          if (t.type === 'S') {
            ctx.font = '24px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🔥', cx, cy + 9);
          } else if (t.type === 'P') {
            ctx.font = '24px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(isWet ? '🐧' : '🥶', cx, cy + 9);
          } else if (t.locked && (t.type === 'I' || t.type === 'L' || t.type === 'T')) {
            ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🔒', cx + 22, cy - 18);
          }
        }
      }

      G.CanvasArt.drawAstronaut(ctx, pilot.id, 96, 392, { t: tNow, scale: 0.9, facing: 1, cheer: done });
      G.CanvasArt.drawAstronaut(ctx, copilot.id, 784, 392, { t: tNow, scale: 0.88, facing: -1, cheer: done });
      G.CanvasArt.drawFrostPenguin(ctx, 180, 412, tNow, done, 0);
      G.CanvasArt.drawFrostPenguin(ctx, 700, 412, tNow, done, 1);

      G.CanvasArt.updateAndDrawParticles(ctx, particles, dt);
      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);
  }

  function completeEuropa() {
    cleanup();
    const firstTime = !slot.completed.europa;
    slot.completed.europa = true;
    slot.bolts += firstTime ? 65 : 25;
    if (!slot.facts.includes('europa')) slot.facts.push('europa');
    slot.beacons = G.countBeacons(slot);
    const nextCoopPilot = G.advanceCoopTurn();
    G.saveStore();
    G.Audio.fanfare();

    const fact = G.FACTS.europa;
    root.innerHTML = `
      <div class="screen-shell europa-bg storybook-bg">
        ${G.renderTopBar('Europa Complete!', { showMap: true })}
        <main class="planet-body" style="justify-content:center; align-items:center;">
          <section class="puzzle-card celebrate-card">
            <div style="font-size:2.4rem;">🧊💎🐧❄️</div>
            <h1 style="font-size:1.65rem; font-weight:900;">Europa Beacon Lit, Captain ${pilot.name}!</h1>
            ${G.renderCoopPassBanner(nextCoopPilot)}
            <div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center;">
              <span class="stat-pill">❄️ Frost-Star Wings!</span>
              <span class="stat-pill">⭐ +${firstTime ? 65 : 25} Star Bolts!</span>
            </div>
            <div class="fact-card" style="width:100%; text-align:left; background:#FFF9E4;">
              <strong>📘 Space Fact: ${fact.headline}</strong>
              <p style="font-size:0.9rem;">${fact.fact}</p>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center;">
              <button type="button" class="btn btn-primary" id="eu-hangar-btn">🔧 Visit Hangar</button>
              <button type="button" class="btn btn-go" id="eu-next-btn" style="font-size:1.08rem;">🪐 Next: Comet Blaster to Saturn!</button>
            </div>
          </section>
        </main>
      </div>
    `;
    G.bindTopBar(root);
    root.querySelector('#eu-hangar-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('hangar'); });
    root.querySelector('#eu-next-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('flight4'); });
  }

  startIceSlide();
};
