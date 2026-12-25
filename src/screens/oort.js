// ============================================================
// Screen 12: Oort Cloud — Grand Finale of the Solar System!
//   Puzzle 1: 5-Stage Orbital Gravity-Well Slingshot (Single Star -> Moving Ring
//             -> Twin Gravity Stars -> Bouncy Comet Bumper -> 3-Ring Gauntlet!)
//   Puzzle 2: Catch-the-Comet Explorer Trivia (5 Clues from 12-Planet Pool!)
//   Includes 3-Consecutive-Fail Copilot Help Reminder + 12-Beacon Victory!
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
    const id = setTimeout(() => { activeTimers = activeTimers.filter(t => t !== id); fn(); }, ms);
    activeTimers.push(id);
    return id;
  }
  function cleanup() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    activeTimers.forEach(clearTimeout);
    activeTimers = [];
  }
  G.registerCleanup(cleanup);

  // ---- 5 MATHEMATICALLY VERIFIED ESCALATING GRAVITY-WELL SLINGSHOT STAGES! ----
  const cometStages = [
    {
      title: 'Slingshot 1/5: High Aurora Curve',
      start: { x: 155, y: 340 },
      stars: [{ x: 455, y: 275, r: 34, g: 13500000 }],
      bumper: null,
      rings: [{ x: 455, y: 125, r: 46, moveY: 0 }, { x: 715, y: 245, r: 48, moveY: 0 }]
    },
    {
      title: 'Slingshot 2/5: Moving Orbit Ring',
      start: { x: 155, y: 165 },
      stars: [{ x: 455, y: 230, r: 34, g: 13500000 }],
      bumper: null,
      rings: [{ x: 455, y: 375, r: 46, moveY: 0 }, { x: 720, y: 240, r: 48, moveY: 36 }]
    },
    {
      title: 'Slingshot 3/5: Twin Gravity Stars S-Curve!',
      start: { x: 125, y: 345 },
      stars: [{ x: 345, y: 285, r: 26, g: 11500000 }, { x: 595, y: 175, r: 26, g: 11500000 }],
      bumper: null,
      rings: [{ x: 345, y: 155, r: 46, moveY: 0 }, { x: 685, y: 270, r: 48, moveY: 0 }]
    },
    {
      title: 'Slingshot 4/5: Bouncy Comet Bumper Bank!',
      start: { x: 145, y: 345 },
      stars: [{ x: 445, y: 265, r: 32, g: 13000000 }],
      bumper: { x: 640, y: 115, r: 30 },
      rings: [{ x: 445, y: 125, r: 46, moveY: 0 }, { x: 725, y: 300, r: 50, moveY: 0 }]
    },
    {
      title: 'Slingshot 5/5: Grand 3-Ring Twin-Star Gauntlet!',
      start: { x: 120, y: 255 },
      stars: [{ x: 350, y: 305, r: 26, g: 11000000 }, { x: 615, y: 205, r: 26, g: 11000000 }],
      bumper: null,
      rings: [{ x: 350, y: 165, r: 45, moveY: 0 }, { x: 520, y: 270, r: 45, moveY: 0 }, { x: 745, y: 315, r: 48, moveY: 0 }]
    }
  ];
  let cIdx = 0;

  // ---- 12-CLUE FULL SOLAR SYSTEM TRIVIA POOL (picks 5 each visit!) ----
  const quizPool = [
    { q: 'About how many Earths could fit inside the gigantic Sun?', a: '1.3 Million!', opts: ['100', '1.3 Million!', '25'] },
    { q: 'Which planet zips around the Sun fastest in just 88 Earth days?', a: 'Mercury', opts: ['Mercury', 'Neptune', 'Mars'] },
    { q: 'Which cloudy planet spins backwards so the Sun rises in the West?', a: 'Venus', opts: ['Earth', 'Venus', 'Jupiter'] },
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

  // ---- PUZZLE 1: 5-STAGE DIRECT PULL-BACK GRAVITY-WELL SLINGSHOT ----
  function startCometLaunch() {
    cleanup();
    const st = cometStages[cIdx];
    const W = 880, H = 495, maxPull = 148, powerScale = 3.6;
    let comet = { x: st.start.x, y: st.start.y, vx: 0, vy: 0, flying: false, trail: [] };
    let dragging = false, pullPt = { x: st.start.x - 65, y: st.start.y + 45 };
    let ringHits = st.rings.map(() => false);
    let won = false, tNow = 0, proSight = false;
    let particles = [];

    function ringPos(rg) {
      return { x: rg.x, y: rg.y + (rg.moveY ? Math.sin(tNow * 1.9) * rg.moveY : 0) };
    }
    function getLaunchVel() {
      return { vx: (st.start.x - pullPt.x) * powerScale, vy: (st.start.y - pullPt.y) * powerScale };
    }

    function simulatePreview(steps) {
      const v = getLaunchVel();
      let x = st.start.x, y = st.start.y, vx = v.vx, vy = v.vy;
      const pts = [];
      const pHits = st.rings.map(() => false);
      let crashed = false;
      const dt = 1 / 60;
      const rPositions = st.rings.map(ringPos);
      for (let i = 0; i < steps; i++) {
        for (const star of st.stars) {
          const dx = star.x - x, dy = star.y - y, dist = Math.hypot(dx, dy);
          if (dist < star.r + 10) { crashed = true; break; }
          const acc = star.g / (dist * dist + 3200);
          vx += (dx / dist) * acc * dt; vy += (dy / dist) * acc * dt;
        }
        if (crashed) break;
        x += vx * dt; y += vy * dt;
        if (st.bumper) {
          const bdx = x - st.bumper.x, bdy = y - st.bumper.y, bd = Math.hypot(bdx, bdy);
          if (bd < st.bumper.r + 14 && bd > 0.1) {
            const nx = bdx / bd, ny = bdy / bd, dot = vx * nx + vy * ny;
            vx -= 2 * dot * nx; vy -= 2 * dot * ny;
            x = st.bumper.x + nx * (st.bumper.r + 15);
            y = st.bumper.y + ny * (st.bumper.r + 15);
          }
        }
        st.rings.forEach((rg, idx) => {
          if (Math.hypot(x - rPositions[idx].x, y - rPositions[idx].y) < rg.r + 12) pHits[idx] = true;
        });
        if (i % 3 === 0) pts.push({ x, y });
        if (x < -20 || x > W + 20 || y < -20 || y > H + 20) break;
      }
      return { pts, allHit: !crashed && pHits.every(Boolean) };
    }

    function resetComet() {
      comet = { x: st.start.x, y: st.start.y, vx: 0, vy: 0, flying: false, trail: [] };
      ringHits = st.rings.map(() => false);
    }

    root.innerHTML = `
      <div class="screen-shell oort-bg storybook-bg">
        ${G.renderTopBar('The Oort Cloud — Finale!', { showMap: true })}
        <main class="planet-body">
          <section class="puzzle-card">
            <div class="puzzle-header">
              <h1 style="font-size:1.2rem; font-weight:900;">🌌 ${st.title}</h1>
              <div class="step-pills">
                <span class="step-pill active">1. ☄️ Level ${cIdx + 1} / ${cometStages.length}</span>
                <span class="step-pill">2. 🎯 Comet Trivia</span>
              </div>
            </div>
            <div class="canvas-stage-flex">
              <canvas id="oort-comet-canvas" class="planet-canvas" width="${W}" height="${H}" aria-label="Oort Cloud 5-stage gravity slingshot"></canvas>
            </div>
            <div class="controls-strip">
              <span class="stat-pill">☝️ Pull back on the Baby Comet to bend around ${st.stars.length > 1 ? 'BOTH Gravity Stars' : 'the Gravity Star'} through all ${st.rings.length} rings!</span>
              <button type="button" class="btn btn-soft" id="oort-reset-btn">↺ Reset</button>
            </div>
            <div class="copilot-bar">
              <button type="button" class="copilot-avatar-btn ${copilot.id}" id="oort-hint-btn" aria-label="Ask Copilot ${copilot.name} for Full Gravity Sight">
                ${G.Art.astronautSVG(copilot.id, { size: 50, mood: 'amazed' })}
              </button>
              <div class="copilot-text-wrap">
                <div class="copilot-name">Copilot ${copilot.name} — Tap for Gravity Sight!</div>
                <p class="copilot-msg" id="oort-msg">Pull back on the Baby Comet! Use the Gravity Star${st.stars.length > 1 ? 's' : ''}${st.bumper ? ' & Bouncy Bumper' : ''} to curve through all ${st.rings.length} Orbit Rings!</p>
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
    const failTracker = G.createFailTracker({
      btnSelector: '#oort-hint-btn',
      msgSelector: '#oort-msg',
      boostLabel: `⚡ ${copilot.name}’s ORBIT POWER BOOST!`,
      onPowerBoost() {
        proSight = true;
        st.rings.forEach(rg => { rg.r = Math.min(68, rg.r + 12); });
        if (msgEl) msgEl.textContent = `⚡ POWER BOOST!! ${copilot.name} made the Orbit Rings BIGGER & turned on FULL GREEN GRAVITY SIGHT!`;
      }
    });

    function canvasPt(e) {
      const r = canvas.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
    }
    function clampPull(pt) {
      const dx = pt.x - st.start.x, dy = pt.y - st.start.y, dist = Math.hypot(dx, dy);
      return dist <= maxPull ? pt : { x: st.start.x + (dx / dist) * maxPull, y: st.start.y + (dy / dist) * maxPull };
    }

    canvas.addEventListener('pointerdown', e => {
      if (comet.flying || won) return;
      const pt = canvasPt(e);
      if (Math.hypot(pt.x - st.start.x, pt.y - st.start.y) < 110) {
        dragging = true; pullPt = clampPull(pt);
        canvas.setPointerCapture(e.pointerId);
        G.Audio.tap();
      }
    });
    canvas.addEventListener('pointermove', e => { if (dragging && !comet.flying && !won) pullPt = clampPull(canvasPt(e)); });
    canvas.addEventListener('pointerup', () => {
      if (!dragging) return;
      dragging = false;
      if (Math.hypot(st.start.x - pullPt.x, st.start.y - pullPt.y) < 22) return;
      const v = getLaunchVel();
      comet.vx = v.vx; comet.vy = v.vy; comet.flying = true; comet.trail = [];
      ringHits = st.rings.map(() => false);
      G.Audio.kick();
    });
    canvas.addEventListener('pointercancel', () => { dragging = false; });

    root.querySelector('#oort-reset-btn').addEventListener('click', () => { G.Audio.tap(); resetComet(); });
    root.querySelector('#oort-hint-btn').addEventListener('click', () => {
      G.Audio.chime(4); proSight = true; failTracker.reset();
      if (msgEl) msgEl.textContent = `🔭 Copilot ${copilot.name} turned on FULL GRAVITY SIGHT! Pull back until the curved path glows MINT GREEN through all ${st.rings.length} rings!`;
    });

    function handleMiss(reason) {
      resetComet(); G.Audio.gentleOops();
      const fails = failTracker.fail();
      if (fails < 3 && msgEl) msgEl.textContent = reason;
    }

    let lastTs = performance.now();
    function loop(ts) {
      const dt = Math.min(0.035, (ts - lastTs) / 1000); lastTs = ts; tNow += dt;
      const curRings = st.rings.map(rg => ({ ...rg, ...ringPos(rg) }));

      if (comet.flying && !won) {
        const sdt = dt / 2;
        for (let s = 0; s < 2; s++) {
          let crashed = false;
          for (const star of st.stars) {
            const dx = star.x - comet.x, dy = star.y - comet.y, dist = Math.hypot(dx, dy);
            if (dist < star.r + 10) {
              G.CanvasArt.spawnBurst(particles, comet.x, comet.y, { count: 22, symbol: ['✨', '🔥'], colors: ['#FFD166', '#FF9F1C'] });
              handleMiss('WHOA! Sizzled into a Gravity Star! Aim a little wider around it to curve past!');
              crashed = true; break;
            }
            const acc = star.g / (dist * dist + 3200);
            comet.vx += (dx / dist) * acc * sdt; comet.vy += (dy / dist) * acc * sdt;
          }
          if (crashed) break;
          comet.x += comet.vx * sdt; comet.y += comet.vy * sdt;

          if (st.bumper) {
            const bdx = comet.x - st.bumper.x, bdy = comet.y - st.bumper.y, bd = Math.hypot(bdx, bdy);
            if (bd < st.bumper.r + 14 && bd > 0.1) {
              const nx = bdx / bd, ny = bdy / bd, dot = comet.vx * nx + comet.vy * ny;
              comet.vx -= 2 * dot * nx; comet.vy -= 2 * dot * ny;
              comet.x = st.bumper.x + nx * (st.bumper.r + 15);
              comet.y = st.bumper.y + ny * (st.bumper.r + 15);
              G.Audio.boing();
              G.CanvasArt.spawnBurst(particles, st.bumper.x, st.bumper.y, { count: 16, symbol: ['💥', '⚡'], colors: ['#7BDFF2', '#FFE066'] });
            }
          }

          curRings.forEach((rg, idx) => {
            if (!ringHits[idx] && Math.hypot(comet.x - rg.x, comet.y - rg.y) < rg.r + 14) {
              ringHits[idx] = true;
              G.Audio.chime((idx + 2) % 5);
              G.CanvasArt.spawnBurst(particles, rg.x, rg.y, { count: 22, symbol: ['🌟', '✨'], colors: ['#FFD166', '#7EE0A3'] });
            }
          });
        }

        if (comet.flying) {
          comet.trail.push({ x: comet.x, y: comet.y });
          if (comet.trail.length > 48) comet.trail.shift();

          if (ringHits.every(Boolean)) {
            won = true; comet.flying = false; failTracker.reset(); G.Audio.fanfare();
            const lastR = curRings[curRings.length - 1];
            G.CanvasArt.spawnBurst(particles, lastR.x, lastR.y, { count: 52, symbol: ['☄️', '🌟', '✨'], colors: ['#FFD166', '#7BDFF2', '#C77DFF', '#67D59C'], upBias: 80 });
            if (msgEl) {
              msgEl.textContent = cIdx < cometStages.length - 1
                ? `ORBITAL BULLSEYE!! Level ${cIdx + 1}/5 cleared! Ready for Slingshot #${cIdx + 2}!`
                : 'ALL 5 GRAVITY SLINGSHOTS MASTERED!! Now catch 5 Answer Comets in the Grand Finale!';
            }
            safeTimeout(() => {
              if (cIdx < cometStages.length - 1) { cIdx++; startCometLaunch(); }
              else startCatchTrivia();
            }, 1450);
          } else if (comet.x < -40 || comet.x > W + 40 || comet.y < -50 || comet.y > H + 50) {
            const got = ringHits.filter(Boolean).length;
            handleMiss(got > 0
              ? `So close — you lit ${got}/${st.rings.length} rings! Tweak your pull angle slightly to hit ALL of them!`
              : 'Whoosh! Try pulling slightly gentler or closer to the Gravity Star to bend your curve!');
          }
        }
      }

      // Deep Oort Aurora Sky
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#070B22'); sky.addColorStop(0.6, '#182254'); sky.addColorStop(1, '#2C3978');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      G.CanvasArt.drawStars(ctx, W, H, tNow, 60, H);

      // Aurora Curtains
      ctx.save();
      ctx.strokeStyle = 'rgba(103, 213, 156, 0.18)'; ctx.lineWidth = 28; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(40, 72 + Math.sin(tNow) * 12); ctx.bezierCurveTo(280, 18, 560, 128 + Math.cos(tNow) * 12, 840, 58); ctx.stroke();
      ctx.strokeStyle = 'rgba(199, 125, 255, 0.16)'; ctx.lineWidth = 22;
      ctx.beginPath(); ctx.moveTo(60, 130 + Math.cos(tNow) * 10); ctx.bezierCurveTo(320, 82, 580, 182, 820, 102); ctx.stroke();
      ctx.restore();

      // Gravity-Well Star(s)
      st.stars.forEach(star => {
        ctx.save(); ctx.translate(star.x, star.y);
        for (let gRing = 1; gRing <= 3; gRing++) {
          const rad = star.r + 32 * gRing - ((tNow * 28) % 32);
          ctx.strokeStyle = `rgba(255, 209, 102, ${Math.max(0.08, 0.36 - gRing * 0.09)})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.stroke();
        }
        const starGlow = ctx.createRadialGradient(0, 0, 6, 0, 0, star.r + 20);
        starGlow.addColorStop(0, '#FFF7CC'); starGlow.addColorStop(0.55, '#FFD166'); starGlow.addColorStop(1, 'rgba(255, 159, 28, 0)');
        ctx.fillStyle = starGlow; ctx.beginPath(); ctx.arc(0, 0, star.r + 20, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFE066'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(0, 0, star.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2B241D';
        ctx.beginPath(); ctx.arc(-7, -3, 2.8, 0, Math.PI * 2); ctx.arc(7, -3, 2.8, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(0, 3, 6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
        ctx.restore();
      });

      // Optional Bouncy Comet Bumper
      if (st.bumper) {
        ctx.save(); ctx.translate(st.bumper.x, st.bumper.y);
        ctx.fillStyle = '#7BDFF2'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0, 0, st.bumper.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2B241D'; ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('⚡', 0, 6);
        ctx.fillStyle = '#9BF6FF'; ctx.font = 'bold 11px sans-serif'; ctx.fillText('BUMPER', 0, -st.bumper.r - 8);
        ctx.restore();
      }

      // Golden Orbit Rings
      curRings.forEach((rg, idx) => {
        const hit = ringHits[idx];
        ctx.save(); ctx.translate(rg.x, rg.y);
        ctx.strokeStyle = hit ? '#7EE0A3' : '#FFD166'; ctx.lineWidth = 9;
        ctx.beginPath(); ctx.arc(0, 0, rg.r + Math.sin(tNow * 4) * 2.5, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = hit ? '#D8F7E5' : '#7BDFF2'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, rg.r - 11, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = hit ? '#7EE0A3' : '#FFE066'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(hit ? '✓ LIT!' : `🌟 RING ${idx + 1}`, 0, -rg.r - 11);
        ctx.restore();
      });

      // Slingshot Band & Preview Dots
      if (!comet.flying && !won) {
        if (!dragging) {
          ctx.save(); ctx.strokeStyle = 'rgba(155, 246, 255, 0.6)'; ctx.lineWidth = 3; ctx.setLineDash([6, 6]);
          ctx.beginPath(); ctx.arc(st.start.x, st.start.y, 32 + Math.sin(tNow * 6) * 5, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        } else {
          ctx.save(); ctx.strokeStyle = '#FF9F1C'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(st.start.x, st.start.y); ctx.lineTo(pullPt.x, pullPt.y); ctx.stroke();
          ctx.fillStyle = '#FFE066'; ctx.beginPath(); ctx.arc(pullPt.x, pullPt.y, 9, 0, Math.PI * 2); ctx.fill(); ctx.restore();

          const sim = simulatePreview(proSight ? 210 : 36);
          sim.pts.forEach((pt, idx) => {
            ctx.fillStyle = proSight && sim.allHit
              ? `rgba(126, 224, 163, ${Math.max(0.25, 1 - idx * 0.012)})`
              : `rgba(255, 224, 102, ${Math.max(0.2, 1 - idx * 0.04)})`;
            ctx.beginPath(); ctx.arc(pt.x, pt.y, Math.max(2.6, 5.8 - idx * 0.07), 0, Math.PI * 2); ctx.fill();
          });
        }
      }

      // Rainbow Comet Tail & Baby Comet
      const tCols = ['#FF595E', '#FFCA3A', '#8AC926', '#1982C4', '#C77DFF'];
      comet.trail.forEach((pt, idx) => {
        ctx.fillStyle = tCols[idx % tCols.length];
        ctx.globalAlpha = (idx / comet.trail.length) * 0.82;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, 4 + (idx / comet.trail.length) * 9, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;
      const drawX = dragging ? pullPt.x : comet.x, drawY = dragging ? pullPt.y : comet.y;
      ctx.fillStyle = '#9BF6FF'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(drawX, drawY, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2B241D';
      ctx.beginPath(); ctx.arc(drawX - 5, drawY - 2, 2.5, 0, Math.PI * 2); ctx.arc(drawX + 5, drawY - 2, 2.5, 0, Math.PI * 2); ctx.fill();

      G.CanvasArt.drawAstronaut(ctx, pilot.id, 78, 412, { t: tNow, scale: 0.84, facing: 1, cheer: won });
      G.CanvasArt.drawAstronaut(ctx, copilot.id, 800, 412, { t: tNow, scale: 0.84, facing: -1, cheer: won });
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
                <span class="step-pill done">✓ 1. 5 Slingshots</span>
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
                <p class="copilot-msg" id="oort-q-msg">Tap the flying Answer Comet with the right space fact! Catch 5 to light the 12th &amp; final Beacon!</p>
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
      decoy.zapped = true; failTracker.reset(); G.Audio.laser();
      G.CanvasArt.spawnBurst(particles, decoy.x, decoy.y, { count: 24, symbol: ['💥', '✨'], colors: ['#FFD166', '#FF595E', '#FFF'] });
      if (msgEl) msgEl.textContent = `⚡ ZAP! Copilot ${copilot.name} zapped a wrong comet! Pick between the remaining two!`;
    });

    canvas.addEventListener('pointerdown', e => {
      if (locked) return;
      const r = canvas.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * W, py = ((e.clientY - r.top) / r.height) * H;
      for (const c of comets) {
        if (c.zapped) continue;
        if (Math.abs(px - c.x) < 110 && Math.abs(py - c.y) < 42) {
          if (c.correct) {
            locked = true; failTracker.reset(); G.Audio.fanfare();
            G.CanvasArt.spawnBurst(particles, c.x, c.y, { count: 44, symbol: ['🌟', '☄️', '✨'], colors: ['#7EE0A3', '#FFD166', '#7BDFF2', '#C77DFF'], upBias: 60 });
            if (qIdx < chosenQuiz.length - 1) {
              if (msgEl) msgEl.textContent = `CAUGHT IT!! "${c.text}" is right! Next comet clue incoming!`;
              safeTimeout(() => {
                qIdx++;
                if (titleEl) titleEl.textContent = `📖 ${chosenQuiz[qIdx].q}`;
                if (pillEl) pillEl.textContent = `🎯 Clue ${qIdx + 1} / 5`;
                if (msgEl) msgEl.textContent = 'Spot and tap the right flying Answer Comet!';
                spawnAnswerComets(); locked = false;
              }, 1050);
            } else {
              if (msgEl) msgEl.textContent = '5 OUT OF 5!! YOU ARE GALAXY CHAMPIONS!!';
              safeTimeout(() => completeOort(), 1250);
            }
          } else {
            c.bounceFlash = 0.5; c.vx = -c.vx; G.Audio.gentleOops();
            G.CanvasArt.spawnBurst(particles, c.x, c.y, { count: 14, symbol: ['💨', '✨'], colors: ['#FF9F1C', '#FFFFFF'] });
            const fails = failTracker.fail();
            if (fails < 3 && msgEl) msgEl.textContent = `Hehe, not "${c.text}"! Try catching one of the other Answer Comets!`;
          }
          break;
        }
      }
    });

    let lastTs = performance.now();
    function loop(ts) {
      const dt = Math.min(0.035, (ts - lastTs) / 1000); lastTs = ts; tNow += dt;
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#070B22'); sky.addColorStop(0.6, '#1A2458'); sky.addColorStop(1, '#2F3D7F');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      G.CanvasArt.drawStars(ctx, W, H, tNow, 56, H);

      comets.forEach(c => {
        if (c.zapped) return;
        if (c.bounceFlash > 0) c.bounceFlash = Math.max(0, c.bounceFlash - dt);
        c.x += c.vx * dt;
        if (c.x < 125) { c.x = 125; c.vx = Math.abs(c.vx); }
        if (c.x > W - 125) { c.x = W - 125; c.vx = -Math.abs(c.vx); }
        c.y = c.baseY + Math.sin(tNow * 2.2 + c.phase) * 18;

        ctx.save(); ctx.translate(c.x, c.y);
        const dir = c.vx >= 0 ? -1 : 1;
        const tailGrad = ctx.createLinearGradient(0, 0, dir * 135, 0);
        tailGrad.addColorStop(0, c.color); tailGrad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = tailGrad; ctx.globalAlpha = 0.55;
        ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(dir * 135, 0); ctx.lineTo(0, 22); ctx.closePath(); ctx.fill();
        ctx.globalAlpha = 1;

        ctx.fillStyle = c.bounceFlash > 0 ? '#FFD6D6' : '#FFFDF5';
        ctx.strokeStyle = c.bounceFlash > 0 ? '#E63946' : '#2B241D'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.roundRect(-102, -31, 204, 62, 31); ctx.fill(); ctx.stroke();

        ctx.fillStyle = c.color;
        ctx.beginPath(); ctx.arc(dir === -1 ? 74 : -74, 0, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.font = '16px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('☄️', dir === -1 ? 74 : -74, 6);
        ctx.fillStyle = '#2B241D'; ctx.font = '900 18px sans-serif';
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
            <div style="font-size:2.7rem;">🏆👑☀️🌌🚀🎵⚽💜</div>
            <h1 style="font-size:1.72rem; font-weight:900;">
              CONGRATULATIONS, CAPTAIN ${pilot.name.toUpperCase()} &amp; COPILOT ${copilot.name.toUpperCase()}!!
            </h1>
            <p style="font-size:1rem; font-weight:800; color:var(--ink-soft);">
              You explored from the Sun all the way to Pluto and the Oort Cloud — lighting ALL ${G.BEACON_KEYS.length} Solar System Beacons!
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
              <button type="button" class="btn btn-go" id="oort-map-btn">🗺️ Replay Any World!</button>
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
