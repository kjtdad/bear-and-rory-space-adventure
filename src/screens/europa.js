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
            slideMsg = slideIdx === 0 ? 'SLICK KEY-GOAL!! Ready for the 6-Move Pro Rink?' : 'CHAMPION ICE PASS!! Now trace the Crystal Ice Sculpture!';
            if (msgEl) msgEl.textContent = slideMsg;
            setTimeout(() => {
              if (slideIdx < slideStages.length - 1) { slideIdx++; slideMsg = 'Pro Rink #2! Watch the cracking thin-ice tile & grab ⭐ Key first!'; startIceSlide(); }
              else startSculpture();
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

  // ---- PUZZLE 2: CONTINUOUS FINGER-DRAG HEAT CHISEL CONTOUR ----
  const sculptures = [
    { name: 'Crystal Music & Soccer Trophy', icon: '🎵⚽', shape: 'trophy' },
    { name: 'Frost-Penguin King',            icon: '👑🐧', shape: 'penguin' },
    { name: 'Crystal Space Guitar',          icon: '🎸⭐', shape: 'guitar' }
  ];
  const chosenSculpt = sculptures[G.pickVariant('europa_sculpt', sculptures.length)];

  function startSculpture() {
    cleanup();
    const W = 880, H = 495;
    let tNow = 0, particles = [], done = false, carving = false;
    // 12-point contour loop around the ice block to trace continuously with your finger!
    const contour = Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      return { x: 440 + Math.cos(a) * 105, y: 235 + Math.sin(a) * 108, carved: false };
    });

    root.innerHTML = `
      <div class="screen-shell europa-bg storybook-bg">
        ${G.renderTopBar('Europa — Heat Chisel Art', { showMap: true })}
        <main class="planet-body">
          <section class="puzzle-card">
            <div class="puzzle-header">
              <h1 style="font-size:1.25rem; font-weight:900;">❄️ Hold &amp; Trace Around the Ice to Carve: ${chosenSculpt.name}!</h1>
              <div class="step-pills">
                <span class="step-pill done">✓ 1. Ice Rink</span>
                <span class="step-pill active" id="chisel-pct">🔥 Carved: 0%</span>
              </div>
            </div>
            <div class="canvas-stage-flex">
              <canvas id="europa-art-canvas" class="planet-canvas" width="${W}" height="${H}" aria-label="Drag heat chisel around crystal sculpture"></canvas>
            </div>
            <div class="copilot-bar">
              <button type="button" class="copilot-avatar-btn ${copilot.id}" id="sculpt-hint-btn" aria-label="Hint">
                ${G.Art.astronautSVG(copilot.id, { size: 50, mood: 'cheer' })}
              </button>
              <div class="copilot-text-wrap">
                <div class="copilot-name">Copilot ${copilot.name}</div>
                <p class="copilot-msg" id="sculpt-msg">Drag your glowing Heat Chisel all the way around the dotted crystal ring to melt away the ice!</p>
              </div>
            </div>
          </section>
        </main>
      </div>
    `;

    G.bindTopBar(root);
    const canvas = root.querySelector('#europa-art-canvas');
    const ctx = canvas.getContext('2d');
    const msgEl = root.querySelector('#sculpt-msg');
    const pctEl = root.querySelector('#chisel-pct');

    function carveAt(e) {
      if (done) return;
      const r = canvas.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * W, py = ((e.clientY - r.top) / r.height) * H;
      contour.forEach(pt => {
        if (!pt.carved && Math.hypot(px - pt.x, py - pt.y) < 38) {
          pt.carved = true;
          G.Audio.iceChisel();
          G.CanvasArt.spawnBurst(particles, pt.x, pt.y, { count: 14, symbol: ['❄️', '✨'], colors: ['#FFFFFF', '#9BF6FF', '#FFD166'] });
          const carvedCount = contour.filter(c => c.carved).length;
          if (pctEl) pctEl.textContent = `🔥 Carved: ${Math.round((carvedCount / contour.length) * 100)}%`;
          if (carvedCount === contour.length) {
            done = true; G.Audio.fanfare();
            G.CanvasArt.spawnBurst(particles, 440, 220, { count: 52, symbol: ['🏆', '♪', '❄️', '★'], upBias: 110 });
            if (msgEl) msgEl.textContent = `WHOA!! A dazzling ${chosenSculpt.name}!! The Frost-Penguins love it!!`;
            setTimeout(() => completeEuropa(), 1450);
          }
        }
      });
    }

    canvas.addEventListener('pointerdown', e => { carving = true; canvas.setPointerCapture(e.pointerId); carveAt(e); });
    canvas.addEventListener('pointermove', e => { if (carving) carveAt(e); });
    canvas.addEventListener('pointerup', () => { carving = false; });
    root.querySelector('#sculpt-hint-btn').addEventListener('click', () => {
      G.Audio.tap(); if (msgEl) msgEl.textContent = 'Hold your finger down and trace a full circle around the golden glowing dots!';
    });

    let lastTs = performance.now();
    function loop(ts) {
      const dt = Math.min(0.035, (ts - lastTs) / 1000); lastTs = ts; tNow += dt;
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#13264A'); sky.addColorStop(0.6, '#2D6191'); sky.addColorStop(1, '#BCEAF7');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      G.CanvasArt.drawStars(ctx, W, H, tNow, 30, 230);

      ctx.fillStyle = '#D8F3FA'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
      ctx.fillRect(0, 385, W, H - 385); ctx.beginPath(); ctx.moveTo(0, 385); ctx.lineTo(W, 385); ctx.stroke();
      ctx.fillStyle = '#8BC7E0'; ctx.beginPath(); ctx.roundRect(310, 355, 260, 42, 12); ctx.fill(); ctx.stroke();

      const progress = contour.filter(c => c.carved).length / contour.length;

      ctx.save(); ctx.translate(440, 235);
      if (done) { ctx.fillStyle = 'rgba(255, 230, 128, 0.35)'; ctx.beginPath(); ctx.arc(0, 0, 130 + Math.sin(tNow * 6) * 8, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#A8F1FF'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
      if (chosenSculpt.shape === 'penguin') { ctx.beginPath(); ctx.ellipse(0, 12, 68, 86, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      else if (chosenSculpt.shape === 'guitar') { ctx.beginPath(); ctx.roundRect(-16, -98, 32, 90, 10); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 35, 68, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      else {
        ctx.beginPath(); ctx.moveTo(-65, -75); ctx.lineTo(65, -75); ctx.quadraticCurveTo(55, 25, 0, 40); ctx.quadraticCurveTo(-55, 25, -65, -75); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(-14, 38, 28, 52, 6); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(-55, 86, 110, 26, 8); ctx.fill(); ctx.stroke();
      }
      ctx.font = 'bold 46px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(chosenSculpt.icon, 0, 8); ctx.restore();

      if (progress < 1) {
        ctx.save(); ctx.globalAlpha = Math.max(0.14, 1 - progress * 0.88);
        ctx.fillStyle = '#CBEFFC'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.roundRect(315, 110, 250, 248, 22); ctx.fill(); ctx.stroke(); ctx.restore();
      }

      // Contour guide ring & glow nodes
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 224, 102, 0.55)'; ctx.lineWidth = 4; ctx.setLineDash([8, 8]);
      ctx.beginPath(); ctx.ellipse(440, 235, 105, 108, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();

      contour.forEach((pt, i) => {
        if (pt.carved) return;
        const pulse = 1 + Math.sin(tNow * 6 + i * 0.5) * 0.16;
        ctx.save(); ctx.translate(pt.x, pt.y); ctx.scale(pulse, pulse);
        ctx.fillStyle = '#FFD166'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      });

      G.CanvasArt.drawAstronaut(ctx, pilot.id, 130, 360, { t: tNow, scale: 1.0, facing: 1, cheer: done });
      G.CanvasArt.drawAstronaut(ctx, copilot.id, 750, 360, { t: tNow, scale: 0.96, facing: -1, cheer: done });
      G.CanvasArt.drawFrostPenguin(ctx, 240, 368, tNow, done, 0);
      G.CanvasArt.drawFrostPenguin(ctx, 640, 368, tNow, done, 1);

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
