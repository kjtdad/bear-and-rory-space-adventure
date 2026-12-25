// ============================================================
// Screen 12: Oort Cloud — Grand Finale of the Solar System!
//   Puzzle 1: Orbital Gravity-Well Slingshot (Direct Pull-Back + Gravity Star!)
//   Puzzle 2: Catch-the-Comet Explorer Trivia (5 Rapid-Fire Drifting Comets!)
//   Includes 3-Consecutive-Fail Copilot Help Reminder + 9-Beacon Victory!
// ============================================================

window.G = window.G || {};
G.Screens = G.Screens || {};

G.Screens.oort = function (root) {
  const pilot = G.getPilot();
  const copilot = G.getCopilot();
  const slot = G.getSlot();

  let rafId = null;
  let activeTimers = [];
  function safeTimeout(fn, ms) {
    const id = setTimeout(() => {
      activeTimers = activeTimers.filter(t => t !== id);
      fn();
    }, ms);
    activeTimers.push(id);
    return id;
  }
  function cleanup() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    activeTimers.forEach(clearTimeout);
    activeTimers = [];
  }
  G.registerCleanup(cleanup);

  // ---- 3 VERIFIED RANDOM 2-STAGE GRAVITY-WELL SLINGSHOT PACKS ----
  const cometPacks = [
    [
      {
        title: 'Gravity Slingshot 1/2: High Aurora Curve',
        start: { x: 155, y: 340 },
        star: { x: 455, y: 275, r: 34, g: 13500000 },
        r1: { x: 455, y: 125, r: 46 },
        r2: { x: 715, y: 245, r: 48, moveY: 0 }
      },
      {
        title: 'Gravity Slingshot 2/2: Under-Star Swoop',
        start: { x: 155, y: 165 },
        star: { x: 455, y: 230, r: 34, g: 13500000 },
        r1: { x: 455, y: 375, r: 46 },
        r2: { x: 720, y: 240, r: 48, moveY: 36 }
      }
    ],
    [
      {
        title: 'Gravity Slingshot 1/2: Nebula Arch Bend',
        start: { x: 150, y: 360 },
        star: { x: 430, y: 260, r: 34, g: 14500000 },
        r1: { x: 445, y: 115, r: 46 },
        r2: { x: 705, y: 290, r: 48, moveY: 0 }
      },
      {
        title: 'Gravity Slingshot 2/2: Deep Orbit Swing',
        start: { x: 150, y: 145 },
        star: { x: 440, y: 245, r: 34, g: 14500000 },
        r1: { x: 460, y: 390, r: 46 },
        r2: { x: 710, y: 210, r: 48, moveY: 38 }
      }
    ],
    [
      {
        title: 'Gravity Slingshot 1/2: Top-Orbit Loop',
        start: { x: 155, y: 255 },
        star: { x: 455, y: 295, r: 34, g: 13000000 },
        r1: { x: 450, y: 145, r: 46 },
        r2: { x: 725, y: 255, r: 48, moveY: 0 }
      },
      {
        title: 'Gravity Slingshot 2/2: Crown Comet Curve',
        start: { x: 155, y: 255 },
        star: { x: 455, y: 205, r: 34, g: 13500000 },
        r1: { x: 455, y: 355, r: 46 },
        r2: { x: 725, y: 225, r: 48, moveY: 36 }
      }
    ]
  ];
  const cometStages = cometPacks[G.pickVariant('oort_comets', cometPacks.length)];
  let cIdx = 0;

  // ---- 9-CLUE RANDOM SOLAR SYSTEM TRIVIA POOL (picks 5 each visit!) ----
  const quizPool = [
    { q: 'Which planet rolls on its side like a giant soccer ball?', a: 'Uranus', opts: ['Mars', 'Uranus', 'Saturn'] },
    { q: 'Which dwarf planet in the Kuiper Belt has a giant icy heart?', a: 'Pluto', opts: ['Pluto', 'Europa', 'Neptune'] },
    { q: 'Why does Planet Mars look rusty red?', a: 'Iron dust', opts: ['Red paint', 'Iron dust', 'Lava oceans'] },
    { q: 'How much farther does a soccer kick fly on the Moon?', a: '6× farther!', opts: ['2× farther', '6× farther!', 'Same distance'] },
    { q: 'What is hiding under Europa’s frozen skating-rink ice?', a: 'A giant ocean!', opts: ['A giant ocean!', 'A volcano', 'Sand dunes'] },
    { q: 'What are Saturn’s glittering rings mostly made of?', a: 'Ice & rock', opts: ['Cotton candy', 'Ice & rock', 'Yellow paint'] },
    { q: 'Which planet has the fastest supersonic winds in our Solar System?', a: 'Neptune', opts: ['Earth', 'The Moon', 'Neptune'] },
    { q: 'Where do billions of sleepy long-tail comets live?', a: 'The Oort Cloud', opts: ['The Oort Cloud', 'The Moon', 'Earth Hangar'] },
    { q: 'What floats in a giant rocky ring between Mars and Jupiter?', a: 'Asteroid Belt', opts: ['Asteroid Belt', 'Saturn Rings', 'Pluto Heart'] }
  ];
  const chosenQuiz = [...quizPool].sort(() => Math.random() - 0.5).slice(0, 5);

  // ---- PUZZLE 1: DIRECT PULL-BACK GRAVITY-WELL SLINGSHOT ----
  function startCometLaunch() {
    cleanup();
    const st = cometStages[cIdx];
    const W = 880, H = 495, maxPull = 148, powerScale = 3.6;
    let comet = { x: st.start.x, y: st.start.y, vx: 0, vy: 0, flying: false, trail: [] };
    let dragging = false, pullPt = { x: st.start.x - 65, y: st.start.y + 45 };
    let hit1 = false, hit2 = false, won = false, tNow = 0, proSight = false;
    let particles = [];

    function ring2Y() {
      return st.r2.y + (st.r2.moveY ? Math.sin(tNow * 1.9) * st.r2.moveY : 0);
    }

    function getLaunchVel() {
      const dx = st.start.x - pullPt.x;
      const dy = st.start.y - pullPt.y;
      return { vx: dx * powerScale, vy: dy * powerScale };
    }

    function simulatePreview(steps) {
      const v = getLaunchVel();
      let x = st.start.x, y = st.start.y, vx = v.vx, vy = v.vy;
      const pts = [];
      let pHit1 = false, pHit2 = false, crashed = false;
      const dt = 1 / 60;
      const r2CurrY = ring2Y();
      for (let i = 0; i < steps; i++) {
        const dx = st.star.x - x, dy = st.star.y - y;
        const dist = Math.hypot(dx, dy);
        if (dist < st.star.r + 11) { crashed = true; break; }
        const acc = st.star.g / (dist * dist + 3200);
        vx += (dx / dist) * acc * dt;
        vy += (dy / dist) * acc * dt;
        x += vx * dt;
        y += vy * dt;
        if (Math.hypot(x - st.r1.x, y - st.r1.y) < st.r1.r + 12) pHit1 = true;
        if (Math.hypot(x - st.r2.x, y - r2CurrY) < st.r2.r + 12) pHit2 = true;
        if (i % 3 === 0) pts.push({ x, y });
        if (x < -20 || x > W + 20 || y < -20 || y > H + 20) break;
      }
      return { pts, bothHit: !crashed && pHit1 && pHit2 };
    }

    function resetComet() {
      comet = { x: st.start.x, y: st.start.y, vx: 0, vy: 0, flying: false, trail: [] };
      hit1 = false;
      hit2 = false;
    }

    root.innerHTML = `
      <div class="screen-shell oort-bg storybook-bg">
        ${G.renderTopBar('The Oort Cloud — Finale!', { showMap: true })}
        <main class="planet-body">
          <section class="puzzle-card">
            <div class="puzzle-header">
              <h1 style="font-size:1.22rem; font-weight:900;">🌌 ${st.title}</h1>
              <div class="step-pills">
                <span class="step-pill active">1. ☄️ Gravity Slingshot (${cIdx + 1}/2)</span>
                <span class="step-pill">2. 🎯 Comet Trivia</span>
              </div>
            </div>
            <div class="canvas-stage-flex">
              <canvas id="oort-comet-canvas" class="planet-canvas" width="${W}" height="${H}" aria-label="Oort Cloud gravity slingshot puzzle"></canvas>
            </div>
            <div class="controls-strip">
              <span class="stat-pill">☝️ Pull back on the Baby Comet and release to bend around the Gravity Star through BOTH rings!</span>
              <button type="button" class="btn btn-soft" id="oort-reset-btn">↺ Reset</button>
            </div>
            <div class="copilot-bar">
              <button type="button" class="copilot-avatar-btn ${copilot.id}" id="oort-hint-btn" aria-label="Ask Copilot ${copilot.name} for Gravity Curve Sight">
                ${G.Art.astronautSVG(copilot.id, { size: 50, mood: 'amazed' })}
              </button>
              <div class="copilot-text-wrap">
                <div class="copilot-name">Copilot ${copilot.name} — Tap for Gravity Sight!</div>
                <p class="copilot-msg" id="oort-msg">Pull back on the Baby Comet! The glowing Gravity Star pulls and curves your comet through BOTH Orbit Rings!</p>
              </div>
            </div>
          </section>
        </main>
      </div>
    `;

    G.bindTopBar(root);
    const canvas = root.querySelector('#oort-comet-canvas');
    const ctx = canvas.getContext('2d');
    const msgEl = root.querySelector('#oort-msg');
    const failTracker = G.createFailTracker({ btnSelector: '#oort-hint-btn', msgSelector: '#oort-msg' });

    function canvasPt(e) {
      const r = canvas.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
    }

    function clampPull(pt) {
      const dx = pt.x - st.start.x, dy = pt.y - st.start.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= maxPull) return pt;
      return { x: st.start.x + (dx / dist) * maxPull, y: st.start.y + (dy / dist) * maxPull };
    }

    canvas.addEventListener('pointerdown', e => {
      if (comet.flying || won) return;
      const pt = canvasPt(e);
      if (Math.hypot(pt.x - st.start.x, pt.y - st.start.y) < 110) {
        dragging = true;
        pullPt = clampPull(pt);
        canvas.setPointerCapture(e.pointerId);
        G.Audio.tap();
      }
    });

    canvas.addEventListener('pointermove', e => {
      if (!dragging || comet.flying || won) return;
      pullPt = clampPull(canvasPt(e));
    });

    function releaseComet() {
      if (!dragging) return;
      dragging = false;
      const dist = Math.hypot(st.start.x - pullPt.x, st.start.y - pullPt.y);
      if (dist < 22) return;
      const v = getLaunchVel();
      comet.vx = v.vx;
      comet.vy = v.vy;
      comet.flying = true;
      comet.trail = [];
      hit1 = false;
      hit2 = false;
      G.Audio.kick();
    }

    canvas.addEventListener('pointerup', releaseComet);
    canvas.addEventListener('pointercancel', () => { dragging = false; });

    root.querySelector('#oort-reset-btn').addEventListener('click', () => { G.Audio.tap(); resetComet(); });
    root.querySelector('#oort-hint-btn').addEventListener('click', () => {
      G.Audio.chime(4);
      proSight = true;
      failTracker.reset();
      if (msgEl) msgEl.textContent = `🔭 Copilot ${copilot.name} turned on FULL GRAVITY SIGHT! Pull back until the curved path glows MINT GREEN through both rings!`;
    });

    function handleMiss(reason) {
      resetComet();
      G.Audio.gentleOops();
      const fails = failTracker.fail();
      if (fails < 3 && msgEl) msgEl.textContent = reason;
    }

    let lastTs = performance.now();
    function loop(ts) {
      const dt = Math.min(0.035, (ts - lastTs) / 1000); lastTs = ts; tNow += dt;
      const r2y = ring2Y();

      if (comet.flying && !won) {
        // Sub-step physics for crisp orbital curve
        const steps = 2, sdt = dt / steps;
        for (let s = 0; s < steps; s++) {
          const dx = st.star.x - comet.x, dy = st.star.y - comet.y;
          const dist = Math.hypot(dx, dy);
          if (dist < st.star.r + 11) {
            G.CanvasArt.spawnBurst(particles, comet.x, comet.y, { count: 22, symbol: ['✨', '🔥'], colors: ['#FFD166', '#FF9F1C'] });
            handleMiss('WHOA! Sizzled right into the Gravity Star! Aim a little wider around it to curve past!');
            break;
          }
          const acc = st.star.g / (dist * dist + 3200);
          comet.vx += (dx / dist) * acc * sdt;
          comet.vy += (dy / dist) * acc * sdt;
          comet.x += comet.vx * sdt;
          comet.y += comet.vy * sdt;

          if (!hit1 && Math.hypot(comet.x - st.r1.x, comet.y - st.r1.y) < st.r1.r + 14) {
            hit1 = true;
            G.Audio.chime(2);
            G.CanvasArt.spawnBurst(particles, st.r1.x, st.r1.y, { count: 24, symbol: ['🌟', '✨'], colors: ['#FFD166', '#7BDFF2'] });
          }
          if (!hit2 && Math.hypot(comet.x - st.r2.x, comet.y - r2y) < st.r2.r + 14) {
            hit2 = true;
            G.Audio.chime(4);
            G.CanvasArt.spawnBurst(particles, st.r2.x, r2y, { count: 24, symbol: ['🌟', '✨'], colors: ['#7EE0A3', '#FFD166'] });
          }
        }

        if (comet.flying) {
          comet.trail.push({ x: comet.x, y: comet.y });
          if (comet.trail.length > 44) comet.trail.shift();

          if (hit1 && hit2) {
            won = true;
            comet.flying = false;
            failTracker.reset();
            G.Audio.fanfare();
            G.CanvasArt.spawnBurst(particles, st.r2.x, r2y, { count: 52, symbol: ['☄️', '🌟', '✨'], colors: ['#FFD166', '#7BDFF2', '#C77DFF', '#67D59C'], upBias: 80 });
            if (msgEl) {
              msgEl.textContent = cIdx === 0
                ? 'ORBITAL BULLSEYE!! Both rings lit up! Ready for Slingshot #2!'
                : 'GRAVITY MASTER!! Now catch 5 Answer Comets in the Finale Trivia!';
            }
            safeTimeout(() => {
              if (cIdx < cometStages.length - 1) { cIdx++; startCometLaunch(); }
              else startCatchTrivia();
            }, 1500);
          } else if (comet.x < -40 || comet.x > W + 40 || comet.y < -50 || comet.y > H + 50) {
            handleMiss(hit1 || hit2
              ? 'So close — you got 1 ring! Tweak your pull angle slightly to curve through BOTH rings!'
              : 'Whoosh! Missed the rings — pull back slower or aim closer to the Gravity Star to bend more!');
          }
        }
      }

      // Draw Deep Oort Aurora Sky
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#070B22'); sky.addColorStop(0.6, '#182254'); sky.addColorStop(1, '#2C3978');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      G.CanvasArt.drawStars(ctx, W, H, tNow, 60, H);

      // Sweeping Oort Aurora Curtains
      ctx.save();
      ctx.strokeStyle = 'rgba(103, 213, 156, 0.18)'; ctx.lineWidth = 28; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(40, 72 + Math.sin(tNow) * 12); ctx.bezierCurveTo(280, 18, 560, 128 + Math.cos(tNow) * 12, 840, 58); ctx.stroke();
      ctx.strokeStyle = 'rgba(199, 125, 255, 0.16)'; ctx.lineWidth = 22;
      ctx.beginPath(); ctx.moveTo(60, 130 + Math.cos(tNow) * 10); ctx.bezierCurveTo(320, 82, 580, 182, 820, 102); ctx.stroke();
      ctx.restore();

      // Gravity-Well Star + Animated Swirling Gravity Rings
      ctx.save();
      ctx.translate(st.star.x, st.star.y);
      for (let gRing = 1; gRing <= 3; gRing++) {
        const rad = st.star.r + 36 * gRing - ((tNow * 28) % 36);
        ctx.strokeStyle = `rgba(255, 209, 102, ${Math.max(0.08, 0.38 - gRing * 0.1)})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.stroke();
      }
      const starGlow = ctx.createRadialGradient(0, 0, 8, 0, 0, st.star.r + 22);
      starGlow.addColorStop(0, '#FFF7CC');
      starGlow.addColorStop(0.55, '#FFD166');
      starGlow.addColorStop(1, 'rgba(255, 159, 28, 0)');
      ctx.fillStyle = starGlow;
      ctx.beginPath(); ctx.arc(0, 0, st.star.r + 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFE066'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(0, 0, st.star.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Cute star eyes
      ctx.fillStyle = '#2B241D';
      ctx.beginPath(); ctx.arc(-9, -4, 3.2, 0, Math.PI * 2); ctx.arc(9, -4, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 4, 7, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      ctx.fillStyle = '#FFE066'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('GRAVITY STAR', 0, st.star.r + 18);
      ctx.restore();

      // Golden Orbit Ring 1 & Ring 2
      [
        { x: st.r1.x, y: st.r1.y, r: st.r1.r, hit: hit1, label: 'RING 1' },
        { x: st.r2.x, y: r2y,     r: st.r2.r, hit: hit2, label: st.r2.moveY ? 'MOVING RING 2' : 'RING 2' }
      ].forEach(rg => {
        ctx.save(); ctx.translate(rg.x, rg.y);
        ctx.strokeStyle = rg.hit ? '#7EE0A3' : '#FFD166';
        ctx.lineWidth = 9;
        ctx.beginPath(); ctx.arc(0, 0, rg.r + Math.sin(tNow * 4) * 2.5, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = rg.hit ? '#D8F7E5' : '#7BDFF2';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, rg.r - 11, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = rg.hit ? '#7EE0A3' : '#FFE066';
        ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(rg.hit ? '✓ LIT!' : `🌟 ${rg.label}`, 0, -rg.r - 11);
        ctx.restore();
      });

      // Slingshot Elastic Band & Gravity-Curved Preview Dots
      if (!comet.flying && !won) {
        // Pulsing grab ring around Baby Comet
        if (!dragging) {
          ctx.save();
          ctx.strokeStyle = 'rgba(155, 246, 255, 0.6)';
          ctx.lineWidth = 3;
          ctx.setLineDash([6, 6]);
          ctx.beginPath(); ctx.arc(st.start.x, st.start.y, 32 + Math.sin(tNow * 6) * 5, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        } else {
          // Elastic slingshot pull line
          ctx.save();
          ctx.strokeStyle = '#FF9F1C';
          ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(st.start.x, st.start.y); ctx.lineTo(pullPt.x, pullPt.y); ctx.stroke();
          ctx.fillStyle = '#FFE066';
          ctx.beginPath(); ctx.arc(pullPt.x, pullPt.y, 9, 0, Math.PI * 2); ctx.fill();
          ctx.restore();

          // Gravity-curved aim preview (short 36-step = 12 dots normally; full 160-step = ~53 dots with Copilot Pro Sight!)
          const sim = simulatePreview(proSight ? 165 : 36);
          sim.pts.forEach((pt, idx) => {
            ctx.fillStyle = proSight && sim.bothHit
              ? `rgba(126, 224, 163, ${Math.max(0.25, 1 - idx * 0.015)})`
              : `rgba(255, 224, 102, ${Math.max(0.2, 1 - idx * 0.04)})`;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, Math.max(2.6, 5.8 - idx * 0.08), 0, Math.PI * 2);
            ctx.fill();
          });
        }
      }

      // Rainbow Comet Tail
      const tCols = ['#FF595E', '#FFCA3A', '#8AC926', '#1982C4', '#C77DFF'];
      comet.trail.forEach((pt, idx) => {
        ctx.fillStyle = tCols[idx % tCols.length];
        ctx.globalAlpha = (idx / comet.trail.length) * 0.82;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, 4 + (idx / comet.trail.length) * 9, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;

      // Baby Comet
      const drawX = dragging ? pullPt.x : comet.x;
      const drawY = dragging ? pullPt.y : comet.y;
      ctx.fillStyle = '#9BF6FF'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(drawX, drawY, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2B241D';
      ctx.beginPath(); ctx.arc(drawX - 5, drawY - 2, 2.5, 0, Math.PI * 2); ctx.arc(drawX + 5, drawY - 2, 2.5, 0, Math.PI * 2); ctx.fill();

      G.CanvasArt.drawAstronaut(ctx, pilot.id, 78, 405, { t: tNow, scale: 0.86, facing: 1, cheer: won });
      G.CanvasArt.drawAstronaut(ctx, copilot.id, 800, 405, { t: tNow, scale: 0.86, facing: -1, cheer: won });
      G.CanvasArt.updateAndDrawParticles(ctx, particles, dt);
      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);
  }

  // ---- PUZZLE 2: CATCH-THE-COMET EXPLORER TRIVIA (5 RAPID-FIRE CLUES!) ----
  function startCatchTrivia() {
    cleanup();
    const W = 880, H = 495;
    let qIdx = 0, tNow = 0, locked = false, particles = [];
    let comets = [];

    function spawnAnswerComets() {
      const item = chosenQuiz[qIdx];
      const lanes = [155, 255, 355];
      const colors = ['#FFD166', '#7BDFF2', '#F4B8D2'];
      const shuffledOpts = [...item.opts].sort(() => Math.random() - 0.5);
      comets = shuffledOpts.map((opt, idx) => ({
        text: opt,
        correct: opt === item.a,
        x: 190 + idx * 240,
        y: lanes[idx],
        baseY: lanes[idx],
        vx: (idx % 2 === 0 ? 1 : -1) * (82 + idx * 14),
        phase: idx * 2.1,
        color: colors[idx % colors.length],
        zapped: false,
        bounceFlash: 0
      }));
    }

    root.innerHTML = `
      <div class="screen-shell oort-bg storybook-bg">
        ${G.renderTopBar('Oort Cloud — Catch-the-Comet Trivia', { showMap: true })}
        <main class="planet-body">
          <section class="puzzle-card">
            <div class="puzzle-header">
              <h1 style="font-size:1.18rem; font-weight:900;" id="oort-q-title">📖 ${chosenQuiz[0].q}</h1>
              <div class="step-pills">
                <span class="step-pill done">✓ 1. Slingshot</span>
                <span class="step-pill active" id="oort-q-pill">🎯 Clue 1 / 5</span>
              </div>
            </div>
            <div class="canvas-stage-flex">
              <canvas id="oort-trivia-canvas" class="planet-canvas" width="${W}" height="${H}" aria-label="Catch the right answer comet"></canvas>
            </div>
            <div class="copilot-bar">
              <button type="button" class="copilot-avatar-btn ${copilot.id}" id="oort-q-hint-btn" aria-label="Ask Copilot ${copilot.name} to zap a wrong comet">
                ${G.Art.astronautSVG(copilot.id, { size: 50, mood: 'cheer' })}
              </button>
              <div class="copilot-text-wrap">
                <div class="copilot-name">Copilot ${copilot.name} — Tap to Zap a Decoy!</div>
                <p class="copilot-msg" id="oort-q-msg">Tap the flying Answer Comet with the right space fact! Catch 5 to light the 9th Beacon!</p>
              </div>
            </div>
          </section>
        </main>
      </div>
    `;

    G.bindTopBar(root);
    const canvas = root.querySelector('#oort-trivia-canvas');
    const ctx = canvas.getContext('2d');
    const titleEl = root.querySelector('#oort-q-title');
    const pillEl = root.querySelector('#oort-q-pill');
    const msgEl = root.querySelector('#oort-q-msg');
    const failTracker = G.createFailTracker({ btnSelector: '#oort-q-hint-btn', msgSelector: '#oort-q-msg' });

    spawnAnswerComets();

    root.querySelector('#oort-q-hint-btn').addEventListener('click', () => {
      if (locked) return;
      const decoy = comets.find(c => !c.correct && !c.zapped);
      if (!decoy) return;
      decoy.zapped = true;
      failTracker.reset();
      G.Audio.laser();
      G.CanvasArt.spawnBurst(particles, decoy.x, decoy.y, { count: 24, symbol: ['💥', '✨'], colors: ['#FFD166', '#FF595E', '#FFF'] });
      if (msgEl) msgEl.textContent = `⚡ ZAP! Copilot ${copilot.name} zapped a wrong comet! Pick between the remaining two!`;
    });

    canvas.addEventListener('pointerdown', e => {
      if (locked) return;
      const r = canvas.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * W;
      const py = ((e.clientY - r.top) / r.height) * H;

      for (const c of comets) {
        if (c.zapped) continue;
        // Generous rounded-pill hit area
        if (Math.abs(px - c.x) < 110 && Math.abs(py - c.y) < 42) {
          if (c.correct) {
            locked = true;
            failTracker.reset();
            G.Audio.fanfare();
            G.CanvasArt.spawnBurst(particles, c.x, c.y, { count: 44, symbol: ['🌟', '☄️', '✨'], colors: ['#7EE0A3', '#FFD166', '#7BDFF2', '#C77DFF'], upBias: 60 });
            if (qIdx < chosenQuiz.length - 1) {
              if (msgEl) msgEl.textContent = `CAUGHT IT!! "${c.text}" is right! Next comet clue incoming!`;
              safeTimeout(() => {
                qIdx++;
                if (titleEl) titleEl.textContent = `📖 ${chosenQuiz[qIdx].q}`;
                if (pillEl) pillEl.textContent = `🎯 Clue ${qIdx + 1} / 5`;
                if (msgEl) msgEl.textContent = 'Spot and tap the right flying Answer Comet!';
                spawnAnswerComets();
                locked = false;
              }, 1050);
            } else {
              if (msgEl) msgEl.textContent = '5 OUT OF 5!! YOU ARE GALAXY CHAMPIONS!!';
              safeTimeout(() => completeOort(), 1250);
            }
          } else {
            c.bounceFlash = 0.5;
            c.vx = -c.vx;
            G.Audio.gentleOops();
            G.CanvasArt.spawnBurst(particles, c.x, c.y, { count: 14, symbol: ['💨', '✨'], colors: ['#FF9F1C', '#FFFFFF'] });
            const fails = failTracker.fail();
            if (fails < 3 && msgEl) {
              msgEl.textContent = `Hehe, not "${c.text}"! Try catching one of the other Answer Comets!`;
            }
          }
          break;
        }
      }
    });

    let lastTs = performance.now();
    function loop(ts) {
      const dt = Math.min(0.035, (ts - lastTs) / 1000); lastTs = ts; tNow += dt;

      // Sky & Aurora
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#070B22'); sky.addColorStop(0.6, '#1A2458'); sky.addColorStop(1, '#2F3D7F');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      G.CanvasArt.drawStars(ctx, W, H, tNow, 56, H);

      ctx.save();
      ctx.strokeStyle = 'rgba(103, 213, 156, 0.2)'; ctx.lineWidth = 30; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(30, 80 + Math.sin(tNow) * 14); ctx.bezierCurveTo(280, 20, 560, 140 + Math.cos(tNow) * 14, 850, 62); ctx.stroke();
      ctx.strokeStyle = 'rgba(199, 125, 255, 0.16)'; ctx.lineWidth = 22;
      ctx.beginPath(); ctx.moveTo(60, 415 + Math.cos(tNow) * 10); ctx.bezierCurveTo(320, 365, 580, 445, 820, 395); ctx.stroke();
      ctx.restore();

      // Move & Draw Flying Answer Comets
      comets.forEach(c => {
        if (c.zapped) return;
        if (c.bounceFlash > 0) c.bounceFlash = Math.max(0, c.bounceFlash - dt);
        c.x += c.vx * dt;
        if (c.x < 125) { c.x = 125; c.vx = Math.abs(c.vx); }
        if (c.x > W - 125) { c.x = W - 125; c.vx = -Math.abs(c.vx); }
        c.y = c.baseY + Math.sin(tNow * 2.2 + c.phase) * 18;

        ctx.save();
        ctx.translate(c.x, c.y);

        // Streaming glowing comet tail behind direction of motion
        const dir = c.vx >= 0 ? -1 : 1;
        const tailGrad = ctx.createLinearGradient(0, 0, dir * 135, 0);
        tailGrad.addColorStop(0, c.color);
        tailGrad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = tailGrad;
        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.moveTo(0, -22);
        ctx.lineTo(dir * 135, 0);
        ctx.lineTo(0, 22);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;

        // Pill body
        ctx.fillStyle = c.bounceFlash > 0 ? '#FFD6D6' : '#FFFDF5';
        ctx.strokeStyle = c.bounceFlash > 0 ? '#E63946' : '#2B241D';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(-102, -31, 204, 62, 31);
        ctx.fill();
        ctx.stroke();

        // Colored comet nose badge
        ctx.fillStyle = c.color;
        ctx.beginPath();
        ctx.arc(dir === -1 ? 74 : -74, 0, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.font = '16px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('☄️', dir === -1 ? 74 : -74, 6);

        // Answer text
        ctx.fillStyle = '#2B241D';
        ctx.font = '900 18px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(c.text, dir === -1 ? -14 : 14, 6);
        ctx.restore();
      });

      G.CanvasArt.drawAstronaut(ctx, pilot.id, 78, 425, { t: tNow, scale: 0.84, facing: 1, cheer: locked });
      G.CanvasArt.drawAstronaut(ctx, copilot.id, 802, 425, { t: tNow, scale: 0.84, facing: -1, cheer: locked });
      G.CanvasArt.updateAndDrawParticles(ctx, particles, dt);
      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);
  }

  function completeOort() {
    cleanup();
    const firstTime = !slot.completed.oort;
    slot.completed.oort = true;
    slot.bolts += firstTime ? 120 : 50;
    if (!slot.facts.includes('oort')) slot.facts.push('oort');
    slot.beacons = G.countBeacons(slot);
    const nextCoopPilot = G.advanceCoopTurn();
    G.saveStore();
    G.Audio.grandSymphony();

    const fact = G.FACTS.oort;
    root.innerHTML = `
      <div class="screen-shell oort-bg storybook-bg">
        ${G.renderTopBar('GALAXY CHAMPIONS!!', { showMap: true })}
        <main class="planet-body" style="justify-content:center; align-items:center;">
          <section class="puzzle-card celebrate-card">
            <div style="font-size:2.7rem;">🏆👑🌌🚀🎵⚽💜</div>
            <h1 style="font-size:1.72rem; font-weight:900;">
              CONGRATULATIONS, CAPTAIN ${pilot.name.toUpperCase()} & COPILOT ${copilot.name.toUpperCase()}!!
            </h1>
            <p style="font-size:1rem; font-weight:800; color:var(--ink-soft);">
              You explored from Earth all the way to Pluto and the Oort Cloud — lighting ALL 9 Solar System Beacons!
            </p>
            ${G.renderCoopPassBanner(nextCoopPilot)}
            <div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center;">
              <span class="stat-pill">🌌 Unlocked: Oort Aurora Hull!</span>
              <span class="stat-pill">👑 Galaxy Champion Crown!</span>
              <span class="stat-pill">⭐ +${firstTime ? 120 : 50} Star Bolts!</span>
            </div>
            <div class="fact-card" style="width:100%; text-align:left; background:#FFF9E4;">
              <strong>📘 Final Space Fact: ${fact.headline}</strong>
              <p style="font-size:0.9rem;">${fact.fact}</p>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center;">
              <button type="button" class="btn btn-primary" id="oort-hangar-btn">🔧 Equip Oort Hull</button>
              <button type="button" class="btn btn-go" id="oort-map-btn">🗺️ Replay Any World (New Puzzles!)</button>
              <button type="button" class="btn btn-sky" id="oort-menu-btn">🔄 Main Menu</button>
            </div>
          </section>
        </main>
      </div>
    `;
    G.bindTopBar(root);
    root.querySelector('#oort-hangar-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('hangar'); });
    root.querySelector('#oort-map-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('map'); });
    root.querySelector('#oort-menu-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('title'); });
  }

  startCometLaunch();
};
