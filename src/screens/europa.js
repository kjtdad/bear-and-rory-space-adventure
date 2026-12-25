// ============================================================
// Screen 7: Europa (Jupiter's Ice Moon) — 60fps Animated World
//   Puzzle 1: Frozen Crater Ice-Slide Puck Pass
//   Puzzle 2: Crystal Ice Sculpture Art Chisel
// ============================================================

window.G = window.G || {};
G.Screens = G.Screens || {};

G.Screens.europa = function (root) {
  const pilot = G.getPilot();
  const copilot = G.getCopilot();
  const slot = G.getSlot();

  let rafId = null;
  function cleanup() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
  }
  G.registerCleanup(cleanup);

  // ---- PUZZLE 1: FROZEN CRATER ICE-SLIDE (2 verified stages) ----
  const slideStages = [
    {
      title: 'Ice Pass 1 of 2: Glide to the Goal!',
      cols: 7, rows: 5,
      start: { x: 0, y: 4 },
      goal: { x: 5, y: 1 },
      blocks: [{ x: 4, y: 4 }, { x: 3, y: 0 }, { x: 6, y: 1 }, { x: 1, y: 2 }]
    },
    {
      title: 'Ice Pass 2 of 2: Four-Corner Ice Trick!',
      cols: 7, rows: 5,
      start: { x: 0, y: 0 },
      goal: { x: 5, y: 2 },
      blocks: [{ x: 3, y: 0 }, { x: 2, y: 4 }, { x: 6, y: 3 }, { x: 5, y: 1 }, { x: 0, y: 3 }]
    }
  ];

  let slideIdx = 0;
  let slideMsg = 'Tap an arrow (or swipe!) to slide the Ice-Orb across Europa’s slippery rink!';

  function startIceSlide() {
    cleanup();
    const st = slideStages[slideIdx];
    const W = 880, H = 495;
    const gridX = 165, gridY = 92, gridW = 550, gridH = 365;
    const cellW = gridW / st.cols, cellH = gridH / st.rows;

    let puck = { gx: st.start.x, gy: st.start.y, x: st.start.x, y: st.start.y, targetGx: st.start.x, targetGy: st.start.y, moving: false };
    let won = false;
    let tNow = 0;
    let particles = [];
    let swipeStart = null;

    function cellPx(gx, gy) {
      return { x: gridX + (gx + 0.5) * cellW, y: gridY + (gy + 0.5) * cellH };
    }

    function slideDir(dx, dy) {
      if (puck.moving || won) return;
      let cx = puck.gx, cy = puck.gy;
      let hitGoal = false;
      while (true) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || nx >= st.cols || ny < 0 || ny >= st.rows) break;
        if (st.blocks.some(b => b.x === nx && b.y === ny)) break;
        cx = nx; cy = ny;
        if (cx === st.goal.x && cy === st.goal.y) { hitGoal = true; break; }
      }
      if (cx === puck.gx && cy === puck.gy) {
        G.Audio.gentleOops();
        return;
      }
      puck.targetGx = cx;
      puck.targetGy = cy;
      puck.moving = true;
      puck.willWin = hitGoal;
      G.Audio.iceSlide();
    }

    root.innerHTML = `
      <div class="screen-shell europa-bg storybook-bg">
        ${G.renderTopBar('Europa (Jupiter)', { showMap: true })}
        <main class="planet-body">
          <section class="puzzle-card">
            <div class="puzzle-header">
              <h1 style="font-size:1.3rem; font-weight:900;">🧊 ${st.title}</h1>
              <div class="step-pills">
                <span class="step-pill active">1. 🏒 Ice Puck Pass</span>
                <span class="step-pill">2. ❄️ Ice Sculpture</span>
              </div>
            </div>

            <div class="canvas-stage-flex">
              <canvas id="europa-slide-canvas" class="planet-canvas" width="${W}" height="${H}" aria-label="Europa frozen ice sliding puzzle"></canvas>
            </div>

            <div class="controls-strip">
              <button type="button" class="btn btn-sky" data-dir="-1,0" id="slide-left">⬅️ Left</button>
              <button type="button" class="btn btn-sky" data-dir="0,-1" id="slide-up">⬆️ Up</button>
              <button type="button" class="btn btn-sky" data-dir="0,1" id="slide-down">⬇️ Down</button>
              <button type="button" class="btn btn-sky" data-dir="1,0" id="slide-right">➡️ Right</button>
              <button type="button" class="btn btn-soft" id="slide-reset">↺ Reset Puck</button>
            </div>

            <div class="copilot-bar">
              <button type="button" class="copilot-avatar-btn ${copilot.id}" id="europa-hint-btn" aria-label="Ask Copilot ${copilot.name} for a hint">
                ${G.Art.astronautSVG(copilot.id, { size: 50, mood: 'happy' })}
              </button>
              <div class="copilot-text-wrap">
                <div class="copilot-name">Copilot ${copilot.name}</div>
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

    root.querySelectorAll('[data-dir]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [dx, dy] = btn.getAttribute('data-dir').split(',').map(Number);
        slideDir(dx, dy);
      });
    });
    root.querySelector('#slide-reset').addEventListener('click', () => {
      G.Audio.tap();
      puck = { gx: st.start.x, gy: st.start.y, x: st.start.x, y: st.start.y, targetGx: st.start.x, targetGy: st.start.y, moving: false };
    });
    root.querySelector('#europa-hint-btn').addEventListener('click', () => {
      G.Audio.tap();
      slideMsg = pilot.copilotLines.europaHint1;
      if (msgEl) msgEl.textContent = slideMsg;
    });

    canvas.addEventListener('pointerdown', e => { swipeStart = { x: e.clientX, y: e.clientY }; });
    canvas.addEventListener('pointerup', e => {
      if (!swipeStart) return;
      const dx = e.clientX - swipeStart.x, dy = e.clientY - swipeStart.y;
      swipeStart = null;
      if (Math.hypot(dx, dy) > 28) {
        if (Math.abs(dx) > Math.abs(dy)) slideDir(dx > 0 ? 1 : -1, 0);
        else slideDir(0, dy > 0 ? 1 : -1);
      }
    });

    let lastTs = performance.now();
    function loop(ts) {
      const dt = Math.min(0.035, (ts - lastTs) / 1000);
      lastTs = ts;
      tNow += dt;

      if (puck.moving) {
        const spd = 11;
        const dgx = puck.targetGx - puck.x, dgy = puck.targetGy - puck.y;
        const dist = Math.hypot(dgx, dgy);
        const cp = cellPx(puck.x, puck.y);
        if (Math.random() < 0.6) {
          particles.push({ x: cp.x, y: cp.y, vx: (Math.random() - 0.5) * 40, vy: -20, r: 3.5, color: '#E0FBFC', life: 0.45, gravity: 30 });
        }
        if (dist <= spd * dt) {
          puck.x = puck.targetGx; puck.y = puck.targetGy;
          puck.gx = puck.targetGx; puck.gy = puck.targetGy;
          puck.moving = false;
          const endPx = cellPx(puck.gx, puck.gy);
          if (puck.willWin) {
            won = true;
            G.Audio.fanfare();
            G.CanvasArt.spawnBurst(particles, endPx.x, endPx.y, { count: 40, symbol: ['❄️', '★', '⚽'], colors: ['#7BDFF2', '#FFD166', '#FFF'] });
            slideMsg = slideIdx === 0 ? 'SLICK GOAL!! Ready for Ice Rink #2?' : 'CHAMPION ICE PASS!! Now let’s carve a crystal ice sculpture!';
            if (msgEl) msgEl.textContent = slideMsg;
            setTimeout(() => {
              if (slideIdx < slideStages.length - 1) {
                slideIdx++;
                slideMsg = 'Awesome! Try the 4-corner ice rink pass!';
                startIceSlide();
              } else {
                startSculpture();
              }
            }, 1450);
          } else {
            G.Audio.boing();
            G.CanvasArt.spawnBurst(particles, endPx.x, endPx.y, { count: 8, colors: ['#B5EEFF', '#FFF'], maxSpd: 90, gravity: 80 });
          }
        } else {
          puck.x += (dgx / dist) * spd * dt;
          puck.y += (dgy / dist) * spd * dt;
        }
      }

      // Sky + Giant Storybook Jupiter with Great Red Spot!
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#102242');
      sky.addColorStop(0.55, '#25507D');
      sky.addColorStop(1, '#92D4EA');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);
      G.CanvasArt.drawStars(ctx, W, H, tNow, 34, 240);

      // Giant Jupiter looming softly in the top-right sky
      ctx.save();
      ctx.beginPath(); ctx.arc(770, 95, 118, 0, Math.PI * 2);
      ctx.fillStyle = '#E6B98A'; ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#C9895B';
      ctx.fillRect(640, 35, 260, 22);
      ctx.fillRect(640, 88, 260, 26);
      ctx.fillRect(640, 145, 260, 20);
      // Swirling Great Red Spot
      ctx.fillStyle = '#D95D42';
      ctx.beginPath();
      ctx.ellipse(740 + Math.sin(tNow * 0.5) * 6, 118, 26, 15, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(770, 95, 118, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();

      // Shimmering Aurora Ribbon
      ctx.save();
      ctx.strokeStyle = 'rgba(116, 242, 206, 0.25)';
      ctx.lineWidth = 18;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(40, 75 + Math.sin(tNow) * 12);
      ctx.bezierCurveTo(220, 25, 420, 115 + Math.cos(tNow) * 12, 610, 55);
      ctx.stroke();
      ctx.restore();

      // Frozen Ice Rink Board
      ctx.fillStyle = '#DFF7FD';
      ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(gridX - 8, gridY - 8, gridW + 16, gridH + 16, 22);
      ctx.fill(); ctx.stroke();

      // Rink Grid Lines
      ctx.strokeStyle = 'rgba(72, 169, 208, 0.3)'; ctx.lineWidth = 2;
      for (let c = 1; c < st.cols; c++) {
        ctx.beginPath(); ctx.moveTo(gridX + c * cellW, gridY); ctx.lineTo(gridX + c * cellW, gridY + gridH); ctx.stroke();
      }
      for (let r = 1; r < st.rows; r++) {
        ctx.beginPath(); ctx.moveTo(gridX, gridY + r * cellH); ctx.lineTo(gridX + gridW, gridY + r * cellH); ctx.stroke();
      }

      // Beacon Goal Square
      const gp = cellPx(st.goal.x, st.goal.y);
      ctx.save();
      ctx.fillStyle = won ? '#7EE0A3' : '#FFF3B0';
      ctx.strokeStyle = '#F4A261'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(gp.x - cellW * 0.42, gp.y - cellH * 0.42, cellW * 0.84, cellH * 0.84, 14);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2B241D'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('💎 GOAL', gp.x, gp.y + 5);
      ctx.restore();

      // Ice Crystal Blocks
      st.blocks.forEach(b => {
        const bp = cellPx(b.x, b.y);
        ctx.save();
        ctx.fillStyle = '#6AC4E6'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.roundRect(bp.x - 28, bp.y - 24, 56, 48, 12);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.beginPath(); ctx.roundRect(bp.x - 20, bp.y - 16, 18, 12, 5); ctx.fill();
        ctx.restore();
      });

      // Glowing Ice-Orb Puck
      const pp = cellPx(puck.x, puck.y);
      ctx.save();
      ctx.translate(pp.x, pp.y);
      ctx.fillStyle = '#FF6B6B'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFFDF5'; ctx.font = '18px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('⚽', 0, 6);
      ctx.restore();

      // Animated Astronauts + Cheering Frost-Penguins!
      G.CanvasArt.drawAstronaut(ctx, pilot.id, 78, 392, { t: tNow, scale: 0.92, facing: 1, cheer: won });
      G.CanvasArt.drawAstronaut(ctx, copilot.id, 804, 392, { t: tNow, scale: 0.9, facing: -1, cheer: won });
      G.CanvasArt.drawFrostPenguin(ctx, 82, 240, tNow, won, 0);
      G.CanvasArt.drawFrostPenguin(ctx, 804, 248, tNow, won, 1);

      G.CanvasArt.updateAndDrawParticles(ctx, particles, dt);
      rafId = requestAnimationFrame(loop);
    }

    rafId = requestAnimationFrame(loop);
  }

  // ---- PUZZLE 2: CRYSTAL ICE SCULPTURE ART CHISEL ----
  function startSculpture() {
    cleanup();
    const W = 880, H = 495;
    let tNow = 0;
    let particles = [];
    let done = false;
    const spots = [
      { x: 350, y: 175, hit: false },
      { x: 440, y: 145, hit: false },
      { x: 530, y: 175, hit: false },
      { x: 365, y: 260, hit: false },
      { x: 515, y: 260, hit: false },
      { x: 440, y: 315, hit: false },
      { x: 440, y: 225, hit: false }
    ];

    root.innerHTML = `
      <div class="screen-shell europa-bg storybook-bg">
        ${G.renderTopBar('Europa — Ice Art', { showMap: true })}
        <main class="planet-body">
          <section class="puzzle-card">
            <div class="puzzle-header">
              <h1 style="font-size:1.3rem; font-weight:900;">❄️ Carve a Crystal Ice Sculpture!</h1>
              <div class="step-pills">
                <span class="step-pill done">✓ 1. Ice Puck Pass</span>
                <span class="step-pill active">2. ❄️ Ice Sculpture</span>
              </div>
            </div>

            <div class="canvas-stage-flex">
              <canvas id="europa-art-canvas" class="planet-canvas" width="${W}" height="${H}" aria-label="Europa ice sculpture carving"></canvas>
            </div>

            <div class="copilot-bar">
              <button type="button" class="copilot-avatar-btn ${copilot.id}" id="sculpt-hint-btn" aria-label="Hint">
                ${G.Art.astronautSVG(copilot.id, { size: 50, mood: 'cheer' })}
              </button>
              <div class="copilot-text-wrap">
                <div class="copilot-name">Copilot ${copilot.name}</div>
                <p class="copilot-msg" id="sculpt-msg">Tap every golden sparkle on the giant ice block to carve a cosmic sculpture!</p>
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

    canvas.addEventListener('pointerdown', e => {
      if (done) return;
      const r = canvas.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * W;
      const py = ((e.clientY - r.top) / r.height) * H;

      for (const s of spots) {
        if (!s.hit && Math.hypot(px - s.x, py - s.y) < 48) {
          s.hit = true;
          G.Audio.iceChisel();
          G.CanvasArt.spawnBurst(particles, s.x, s.y, { count: 16, symbol: ['❄️', '✨'], colors: ['#FFFFFF', '#9BF6FF', '#FFD166'] });
          const left = spots.filter(sp => !sp.hit).length;
          if (left === 0) {
            done = true;
            G.Audio.fanfare();
            G.CanvasArt.spawnBurst(particles, 440, 220, { count: 48, symbol: ['🏆', '♪', '❄️', '★'], upBias: 110 });
            if (msgEl) msgEl.textContent = 'WHOA!! A glittering Crystal Music & Soccer Trophy!! The Frost-Penguins love it!!';
            setTimeout(() => completeEuropa(), 1550);
          } else if (msgEl) {
            msgEl.textContent = `Awesome chisel! Only ${left} more sparkle${left === 1 ? '' : 's'} to carve!`;
          }
          break;
        }
      }
    });

    root.querySelector('#sculpt-hint-btn').addEventListener('click', () => {
      G.Audio.tap();
      if (msgEl) msgEl.textContent = pilot.copilotLines.europaHint2;
    });

    let lastTs = performance.now();
    function loop(ts) {
      const dt = Math.min(0.035, (ts - lastTs) / 1000);
      lastTs = ts;
      tNow += dt;

      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#13264A'); sky.addColorStop(0.6, '#2D6191'); sky.addColorStop(1, '#BCEAF7');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      G.CanvasArt.drawStars(ctx, W, H, tNow, 30, 230);

      // Ice Floor
      ctx.fillStyle = '#D8F3FA'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
      ctx.fillRect(0, 385, W, H - 385);
      ctx.beginPath(); ctx.moveTo(0, 385); ctx.lineTo(W, 385); ctx.stroke();

      // Pedestal
      ctx.fillStyle = '#8BC7E0';
      ctx.beginPath(); ctx.roundRect(310, 355, 260, 42, 12); ctx.fill(); ctx.stroke();

      const progress = spots.filter(s => s.hit).length / spots.length;

      // Revealed Crystal Sculpture (Music Note + Soccer Trophy!)
      ctx.save();
      ctx.translate(440, 235);
      if (done) {
        ctx.fillStyle = 'rgba(255, 230, 128, 0.35)';
        ctx.beginPath(); ctx.arc(0, 0, 130 + Math.sin(tNow * 6) * 8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#A8F1FF'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
      // Trophy cup
      ctx.beginPath();
      ctx.moveTo(-65, -75); ctx.lineTo(65, -75); ctx.quadraticCurveTo(55, 25, 0, 40);
      ctx.quadraticCurveTo(-55, 25, -65, -75); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Stem & base
      ctx.beginPath(); ctx.roundRect(-14, 38, 28, 52, 6); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(-55, 86, 110, 26, 8); ctx.fill(); ctx.stroke();
      ctx.font = 'bold 42px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('🎵⚽', 0, -14);
      ctx.restore();

      // Uncarved Frost Ice Overlay (fades & shrinks as you chisel!)
      if (progress < 1) {
        ctx.save();
        ctx.globalAlpha = Math.max(0.18, 1 - progress * 0.85);
        ctx.fillStyle = '#CBEFFC'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.roundRect(315, 110, 250, 248, 22); ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      // Glowing Chisel Sparkle Targets
      spots.forEach((s, i) => {
        if (s.hit) return;
        const pulse = 1 + Math.sin(tNow * 6 + i) * 0.16;
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.scale(pulse, pulse);
        ctx.fillStyle = '#FFD166'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2B241D'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('✨', 0, 7);
        ctx.restore();
      });

      // Cheering Bear, Rory, & Frost-Penguins!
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
    G.saveStore();
    G.Audio.fanfare();

    const fact = G.FACTS.europa;
    root.innerHTML = `
      <div class="screen-shell europa-bg storybook-bg">
        ${G.renderTopBar('Europa Complete!', { showMap: true })}
        <main class="planet-body" style="justify-content:center; align-items:center;">
          <section class="puzzle-card celebrate-card">
            <div style="font-size:2.6rem;">🧊💎🐧❄️</div>
            <h1 style="font-size:1.75rem; font-weight:900;">Europa Beacon Lit, Captain ${pilot.name}!</h1>
            <p style="font-weight:700; color:var(--ink-soft);">The Frost-Penguins are belly-sliding in celebration around your ice trophy!</p>
            <div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center;">
              <span class="stat-pill">❄️ Unlocked: Frost-Star Wings!</span>
              <span class="stat-pill">🐧 Ice Penguin Sticker!</span>
              <span class="stat-pill">⭐ +${firstTime ? 65 : 25} Star Bolts!</span>
            </div>
            <div class="fact-card" style="width:100%; text-align:left; background:#FFF9E4;">
              <strong>📘 Space Fact: ${fact.headline}</strong>
              <p style="font-size:0.94rem;">${fact.fact}</p>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center;">
              <button type="button" class="btn btn-primary" id="eu-hangar-btn">🔧 Equip Frost Wings</button>
              <button type="button" class="btn btn-go" id="eu-next-btn" style="font-size:1.1rem;">🪐 Next: Fly to Saturn!</button>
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
