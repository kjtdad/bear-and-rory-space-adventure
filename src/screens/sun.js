// ============================================================
// Screen: The Sun — Solar Corona Outpost!
//   Puzzle 1: Solar Flare Memory Matrix (4 Escalating Rounds: 4x4 -> 5x5!)
//   Puzzle 2: Corona Plasma Slingshot (3 Orbital Shots with Sunspot & Bumper!)
//   Includes 3-Consecutive-Fail Copilot Help Reminder!
// ============================================================

window.G = window.G || {};
G.Screens = G.Screens || {};

G.Screens.sun = function (root) {
  const pilot = G.getPilot();
  const copilot = G.getCopilot();
  const slot = G.getSlot();

  let rafId = null;
  let timers = [];
  function safeTimeout(fn, ms) {
    const id = setTimeout(() => { timers = timers.filter(t => t !== id); fn(); }, ms);
    timers.push(id);
    return id;
  }
  function cleanup() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    timers.forEach(clearTimeout);
    timers = [];
  }
  G.registerCleanup(cleanup);

  // ---- PUZZLE 1: SOLAR FLARE MEMORY MATRIX (4 ESCALATING ROUNDS) ----
  const matrixRounds = [
    { size: 4, count: 4, peekMs: 2200, label: 'Warm-Up Flare (4 Tiles)' },
    { size: 4, count: 6, peekMs: 2400, label: 'Sunspot Cluster (6 Tiles)' },
    { size: 5, count: 7, peekMs: 2500, label: 'Corona Grid (7 Tiles)' },
    { size: 5, count: 9, peekMs: 2700, label: 'Supernova Memory (9 Tiles)' }
  ];
  let mRound = 0;

  function startMemoryMatrix() {
    cleanup();
    const cfg = matrixRounds[mRound];
    const total = cfg.size * cfg.size;
    // Generate unique random target indices
    const indices = Array.from({ length: total }, (_, i) => i).sort(() => Math.random() - 0.5);
    const targets = new Set(indices.slice(0, cfg.count));
    const found = new Set();
    let wrongIdx = -1;
    let peeking = true;
    let locked = true;
    let needsHelp = false;
    let msg = `👀 MEMORIZE! Watch the ${cfg.count} glowing Solar Flares before they fade!`;

    const failTracker = G.createFailTracker({
      btnSelector: '#sun-mat-hint',
      msgSelector: '#sun-mat-msg',
      boostLabel: `⚡ ${copilot.name}’s SOLAR POWER BOOST!`,
      onRemind(text) { needsHelp = true; msg = text; },
      onPowerBoost() {
        needsHelp = false;
        // Auto-reveal 1 unfound tile + trigger a 2.2s Solar Flash Re-Peek!
        const missing = [...targets].find(t => !found.has(t));
        if (missing !== undefined) found.add(missing);
        if (found.size >= cfg.count) {
          locked = true;
          msg = '⚡ SOLAR POWER BOOST!! Pattern complete!';
          renderMat();
          safeTimeout(() => {
            if (mRound < matrixRounds.length - 1) { mRound++; startMemoryMatrix(); }
            else startPlasmaSlingshot();
          }, 1150);
          return;
        }
        peeking = true; locked = true;
        msg = `⚡ POWER BOOST!! ${copilot.name} lit 1 flare for you & flashed the pattern again!`;
        renderMat();
        safeTimeout(() => {
          peeking = false; locked = false;
          msg = 'Go! Tap the remaining Solar Flare tiles!';
          renderMat();
        }, 2200);
      }
    });

    function renderMat() {
      root.innerHTML = `
        <div class="screen-shell sun-bg storybook-bg">
          ${G.renderTopBar('The Sun — Memory Matrix', { showMap: true })}
          <main class="planet-body">
            <section class="puzzle-card">
              <div class="puzzle-header">
                <h1 style="font-size:1.22rem; font-weight:900;">☀️ Round ${mRound + 1}/4: ${cfg.label}</h1>
                <div class="step-pills">
                  <span class="step-pill active">${peeking ? '👀 MEMORIZE!' : `✨ Found ${found.size}/${cfg.count}`}</span>
                  <span class="step-pill">2. 🔥 Plasma Slingshot</span>
                </div>
              </div>

              <div class="canvas-stage-flex" style="align-items:center; justify-content:center; padding:6px;">
                <div class="matrix-grid" style="grid-template-columns: repeat(${cfg.size}, minmax(0, 1fr)); grid-template-rows: repeat(${cfg.size}, minmax(0, 1fr));" role="group" aria-label="Solar flare memory grid">
                  ${Array.from({ length: total }, (_, i) => {
                    const isLit = peeking && targets.has(i);
                    const isPicked = found.has(i);
                    const isWrong = wrongIdx === i;
                    const cls = isPicked ? 'picked' : (isLit ? 'lit' : (isWrong ? 'wrong' : ''));
                    const icon = isPicked ? '☀️' : (isLit ? '🔥' : (isWrong ? '✕' : '•'));
                    return `<button type="button" class="matrix-cell ${cls}" data-cell="${i}" aria-label="Solar tile ${i + 1}">${icon}</button>`;
                  }).join('')}
                </div>
              </div>

              <div class="copilot-bar">
                <button type="button" class="copilot-avatar-btn ${copilot.id} ${needsHelp ? 'needs-help' : ''}" id="sun-mat-hint" aria-label="Ask Copilot ${copilot.name} to flash the pattern again">
                  ${G.Art.astronautSVG(copilot.id, { size: 50, mood: 'amazed' })}
                </button>
                <div class="copilot-text-wrap">
                  <div class="copilot-name">Copilot ${copilot.name} — Tap for Flash Re-Peek!</div>
                  <p class="copilot-msg" id="sun-mat-msg">${msg}</p>
                </div>
              </div>
            </section>
          </main>
        </div>
      `;

      G.bindTopBar(root);

      root.querySelector('#sun-mat-hint').addEventListener('click', () => {
        if (peeking || found.size >= cfg.count) return;
        G.Audio.chime(4);
        needsHelp = false;
        failTracker.reset();
        peeking = true;
        locked = true;
        msg = `👀 Copilot ${copilot.name} flashed the Solar Pattern again! Spot the remaining flares!`;
        renderMat();
        safeTimeout(() => {
          peeking = false;
          locked = false;
          msg = 'Go! Tap the remaining Solar Flare tiles!';
          renderMat();
        }, 1600);
      });

      root.querySelectorAll('[data-cell]').forEach(btn => {
        btn.addEventListener('click', () => {
          if (locked || peeking) return;
          const idx = Number(btn.getAttribute('data-cell'));
          if (found.has(idx)) return;
          if (targets.has(idx)) {
            found.add(idx);
            wrongIdx = -1;
            needsHelp = false;
            failTracker.reset();
            G.Audio.chime(found.size % 5);
            if (found.size >= cfg.count) {
              locked = true;
              G.Audio.fanfare();
              msg = mRound < matrixRounds.length - 1
                ? 'AWESOME MEMORY!! Next solar pattern getting bigger!'
                : 'SOLAR GENIUS!! Now fire 3 Plasma Slingshots around the Sunspot!';
              renderMat();
              safeTimeout(() => {
                if (mRound < matrixRounds.length - 1) { mRound++; startMemoryMatrix(); }
                else startPlasmaSlingshot();
              }, 1150);
            } else {
              msg = `Nice!! ${cfg.count - found.size} more flare${cfg.count - found.size === 1 ? '' : 's'} to find!`;
              renderMat();
            }
          } else {
            wrongIdx = idx;
            G.Audio.gentleOops();
            const fails = failTracker.fail();
            if (fails < 3) msg = 'Oops — cool spot! Try another tile where you saw a flare glow!';
            renderMat();
            safeTimeout(() => { wrongIdx = -1; renderMat(); }, 420);
          }
        });
      });
    }

    renderMat();
    safeTimeout(() => {
      peeking = false;
      locked = false;
      msg = `Now tap all ${cfg.count} tiles that just lit up!`;
      renderMat();
    }, cfg.peekMs);
  }

  // ---- PUZZLE 2: CORONA PLASMA SLINGSHOT (3 ESCALATING SHOTS) ----
  const plasmaStages = [
    {
      title: 'Plasma Shot 1/3: Curve Around the Sunspot',
      start: { x: 145, y: 345 },
      star: { x: 450, y: 270, r: 34, g: 13500000 },
      ring: { x: 715, y: 240, r: 50, moveY: 0 },
      gate: { x: 455, y: 120, r: 46 },
      bumper: null
    },
    {
      title: 'Plasma Shot 2/3: Moving Corona Ring',
      start: { x: 145, y: 165 },
      star: { x: 455, y: 230, r: 34, g: 13500000 },
      ring: { x: 720, y: 240, r: 50, moveY: 42 },
      gate: { x: 455, y: 375, r: 46 },
      bumper: null
    },
    {
      title: 'Plasma Shot 3/3: Bouncy Flare Bumper!',
      start: { x: 145, y: 345 },
      star: { x: 445, y: 265, r: 32, g: 13000000 },
      ring: { x: 725, y: 300, r: 50, moveY: 0 },
      gate: { x: 445, y: 125, r: 46 },
      bumper: { x: 640, y: 115, r: 30 }
    }
  ];
  let pIdx = 0;

  function startPlasmaSlingshot() {
    cleanup();
    const st = plasmaStages[pIdx];
    const W = 880, H = 495, maxPull = 148, powerScale = 3.6;
    let orb = { x: st.start.x, y: st.start.y, vx: 0, vy: 0, flying: false, trail: [] };
    let dragging = false, pullPt = { x: st.start.x - 65, y: st.start.y + 45 };
    let hitGate = false, hitRing = false, won = false, tNow = 0, proSight = false;
    let particles = [];

    function ringY() { return st.ring.y + (st.ring.moveY ? Math.sin(tNow * 2.0) * st.ring.moveY : 0); }
    function getVel() { return { vx: (st.start.x - pullPt.x) * powerScale, vy: (st.start.y - pullPt.y) * powerScale }; }
    function resetOrb() {
      orb = { x: st.start.x, y: st.start.y, vx: 0, vy: 0, flying: false, trail: [] };
      hitGate = false; hitRing = false;
    }

    function simulate(steps) {
      const v = getVel();
      let x = st.start.x, y = st.start.y, vx = v.vx, vy = v.vy;
      let pG = false, pR = false, crashed = false;
      const pts = [], dt = 1 / 60, ry = ringY();
      for (let i = 0; i < steps; i++) {
        const dx = st.star.x - x, dy = st.star.y - y, dist = Math.hypot(dx, dy);
        if (dist < st.star.r + 10) { crashed = true; break; }
        const acc = st.star.g / (dist * dist + 3200);
        vx += (dx / dist) * acc * dt; vy += (dy / dist) * acc * dt;
        x += vx * dt; y += vy * dt;
        if (st.bumper) {
          const bdx = x - st.bumper.x, bdy = y - st.bumper.y, bd = Math.hypot(bdx, bdy);
          if (bd < st.bumper.r + 14 && bd > 0.1) {
            const nx = bdx / bd, ny = bdy / bd;
            const dot = vx * nx + vy * ny;
            vx -= 2 * dot * nx; vy -= 2 * dot * ny;
            x = st.bumper.x + nx * (st.bumper.r + 15);
            y = st.bumper.y + ny * (st.bumper.r + 15);
          }
        }
        if (Math.hypot(x - st.gate.x, y - st.gate.y) < st.gate.r + 12) pG = true;
        if (Math.hypot(x - st.ring.x, y - ry) < st.ring.r + 12) pR = true;
        if (i % 3 === 0) pts.push({ x, y });
        if (x < -20 || x > W + 20 || y < -20 || y > H + 20) break;
      }
      return { pts, both: !crashed && pG && pR };
    }

    root.innerHTML = `
      <div class="screen-shell sun-bg storybook-bg">
        ${G.renderTopBar('The Sun — Plasma Slingshot', { showMap: true })}
        <main class="planet-body">
          <section class="puzzle-card">
            <div class="puzzle-header">
              <h1 style="font-size:1.22rem; font-weight:900;">🔥 ${st.title}</h1>
              <div class="step-pills">
                <span class="step-pill done">✓ 1. Memory Matrix</span>
                <span class="step-pill active">2. 🔥 Shot ${pIdx + 1} / 3</span>
              </div>
            </div>
            <div class="canvas-stage-flex">
              <canvas id="sun-sling-canvas" class="planet-canvas" width="${W}" height="${H}" aria-label="Corona plasma slingshot"></canvas>
            </div>
            <div class="controls-strip">
              <span class="stat-pill">☝️ Pull back on the Plasma Orb to curve around the Sunspot through BOTH Corona Rings!</span>
              <button type="button" class="btn btn-soft" id="sun-reset-btn">↺ Reset</button>
            </div>
            <div class="copilot-bar">
              <button type="button" class="copilot-avatar-btn ${copilot.id}" id="sun-sling-hint" aria-label="Ask Copilot ${copilot.name} for Pro Curve Sight">
                ${G.Art.astronautSVG(copilot.id, { size: 50, mood: 'cheer' })}
              </button>
              <div class="copilot-text-wrap">
                <div class="copilot-name">Copilot ${copilot.name} — Tap for Pro Sight!</div>
                <p class="copilot-msg" id="sun-sling-msg">Pull back on the Plasma Orb and bend it around the Magnetic Sunspot through Ring 1 and Ring 2!</p>
              </div>
            </div>
          </section>
        </main>
      </div>
    `;

    G.bindTopBar(root);
    const canvas = root.querySelector('#sun-sling-canvas');
    const ctx = canvas.getContext('2d');
    const msgEl = root.querySelector('#sun-sling-msg');
    const failTracker = G.createFailTracker({
      btnSelector: '#sun-sling-hint',
      msgSelector: '#sun-sling-msg',
      boostLabel: `⚡ ${copilot.name}’s PLASMA POWER BOOST!`,
      onPowerBoost() {
        proSight = true;
        st.gate.r = Math.min(68, st.gate.r + 12);
        st.ring.r = Math.min(68, st.ring.r + 12);
        if (msgEl) msgEl.textContent = `⚡ POWER BOOST!! ${copilot.name} widened BOTH Corona Rings & turned on FULL GREEN SIGHT!`;
      }
    });

    function canvasPt(e) {
      const r = canvas.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
    }
    function clampPull(pt) {
      const dx = pt.x - st.start.x, dy = pt.y - st.start.y, d = Math.hypot(dx, dy);
      return d <= maxPull ? pt : { x: st.start.x + (dx / d) * maxPull, y: st.start.y + (dy / d) * maxPull };
    }

    canvas.addEventListener('pointerdown', e => {
      if (orb.flying || won) return;
      const pt = canvasPt(e);
      if (Math.hypot(pt.x - st.start.x, pt.y - st.start.y) < 110) {
        dragging = true; pullPt = clampPull(pt);
        canvas.setPointerCapture(e.pointerId);
        G.Audio.tap();
      }
    });
    canvas.addEventListener('pointermove', e => { if (dragging && !orb.flying && !won) pullPt = clampPull(canvasPt(e)); });
    canvas.addEventListener('pointerup', () => {
      if (!dragging) return;
      dragging = false;
      if (Math.hypot(st.start.x - pullPt.x, st.start.y - pullPt.y) < 22) return;
      const v = getVel();
      orb.vx = v.vx; orb.vy = v.vy; orb.flying = true; orb.trail = [];
      hitGate = false; hitRing = false;
      G.Audio.kick();
    });
    canvas.addEventListener('pointercancel', () => { dragging = false; });

    root.querySelector('#sun-reset-btn').addEventListener('click', () => { G.Audio.tap(); resetOrb(); });
    root.querySelector('#sun-sling-hint').addEventListener('click', () => {
      G.Audio.chime(4); proSight = true; failTracker.reset();
      if (msgEl) msgEl.textContent = `🔭 Copilot ${copilot.name} enabled FULL PLASMA SIGHT! Aim until the curve glows MINT GREEN!`;
    });

    function miss(reason) {
      resetOrb(); G.Audio.gentleOops();
      const fails = failTracker.fail();
      if (fails < 3 && msgEl) msgEl.textContent = reason;
    }

    let lastTs = performance.now();
    function loop(ts) {
      const dt = Math.min(0.035, (ts - lastTs) / 1000); lastTs = ts; tNow += dt;
      const ry = ringY();

      if (orb.flying && !won) {
        const sdt = dt / 2;
        for (let s = 0; s < 2; s++) {
          const dx = st.star.x - orb.x, dy = st.star.y - orb.y, dist = Math.hypot(dx, dy);
          if (dist < st.star.r + 10) {
            G.CanvasArt.spawnBurst(particles, orb.x, orb.y, { count: 20, symbol: ['🔥', '✨'], colors: ['#FFE066', '#FF595E'] });
            miss('Sizzle!! Too close to the Sunspot — aim a little wider around it!');
            break;
          }
          const acc = st.star.g / (dist * dist + 3200);
          orb.vx += (dx / dist) * acc * sdt; orb.vy += (dy / dist) * acc * sdt;
          orb.x += orb.vx * sdt; orb.y += orb.vy * sdt;

          if (st.bumper) {
            const bdx = orb.x - st.bumper.x, bdy = orb.y - st.bumper.y, bd = Math.hypot(bdx, bdy);
            if (bd < st.bumper.r + 14 && bd > 0.1) {
              const nx = bdx / bd, ny = bdy / bd;
              const dot = orb.vx * nx + orb.vy * ny;
              orb.vx -= 2 * dot * nx; orb.vy -= 2 * dot * ny;
              orb.x = st.bumper.x + nx * (st.bumper.r + 15);
              orb.y = st.bumper.y + ny * (st.bumper.r + 15);
              G.Audio.snap();
              G.CanvasArt.spawnBurst(particles, st.bumper.x, st.bumper.y, { count: 14, symbol: ['💥', '⚡'], colors: ['#FFD166', '#FFF'] });
            }
          }

          if (!hitGate && Math.hypot(orb.x - st.gate.x, orb.y - st.gate.y) < st.gate.r + 14) {
            hitGate = true; G.Audio.chime(2);
            G.CanvasArt.spawnBurst(particles, st.gate.x, st.gate.y, { count: 20, symbol: ['☀️', '✨'], colors: ['#FFE066', '#FFF'] });
          }
          if (!hitRing && Math.hypot(orb.x - st.ring.x, orb.y - ry) < st.ring.r + 14) {
            hitRing = true; G.Audio.chime(4);
            G.CanvasArt.spawnBurst(particles, st.ring.x, ry, { count: 20, symbol: ['🌟', '✨'], colors: ['#7EE0A3', '#FFE066'] });
          }
        }

        if (orb.flying) {
          orb.trail.push({ x: orb.x, y: orb.y });
          if (orb.trail.length > 40) orb.trail.shift();
          if (hitGate && hitRing) {
            won = true; orb.flying = false; failTracker.reset(); G.Audio.fanfare();
            G.CanvasArt.spawnBurst(particles, st.ring.x, ry, { count: 48, symbol: ['☀️', '🔥', '🌟'], colors: ['#FFE066', '#FF9F1C', '#7EE0A3'], upBias: 70 });
            if (msgEl) msgEl.textContent = pIdx < plasmaStages.length - 1 ? 'SOLAR BULLSEYE!! Next Corona Shot!' : 'THE SUN BEACON IS BLAZING BRIGHT!!';
            safeTimeout(() => {
              if (pIdx < plasmaStages.length - 1) { pIdx++; startPlasmaSlingshot(); }
              else completeSun();
            }, 1350);
          } else if (orb.x < -40 || orb.x > W + 40 || orb.y < -50 || orb.y > H + 50) {
            miss(hitGate || hitRing ? 'So close — got 1 ring! Adjust slightly to curve through BOTH!' : 'Missed! Pull back and bend around the Magnetic Sunspot!');
          }
        }
      }

      // Draw Fiery Solar Corona Sky
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#3D0E04'); sky.addColorStop(0.55, '#8F240B'); sky.addColorStop(1, '#E87A1E');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      G.CanvasArt.drawStars(ctx, W, H, tNow, 34, 240);

      // Glowing Solar Surface Horizon
      ctx.fillStyle = '#FFCA3A'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, 420); ctx.quadraticCurveTo(440, 390 + Math.sin(tNow * 2) * 5, W, 420); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill(); ctx.stroke();

      // Magnetic Sunspot
      ctx.save(); ctx.translate(st.star.x, st.star.y);
      for (let g = 1; g <= 3; g++) {
        const r = st.star.r + 34 * g - ((tNow * 28) % 34);
        ctx.strokeStyle = `rgba(255, 224, 102, ${0.42 - g * 0.1})`; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = '#FF9F1C'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, st.star.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2B241D'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('☀️', 0, 7);
      ctx.fillStyle = '#FFE066'; ctx.font = 'bold 12px sans-serif'; ctx.fillText('SUNSPOT', 0, st.star.r + 17);
      ctx.restore();

      // Optional Bouncy Flare Bumper
      if (st.bumper) {
        ctx.save(); ctx.translate(st.bumper.x, st.bumper.y);
        ctx.fillStyle = '#7BDFF2'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0, 0, st.bumper.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2B241D'; ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('⚡', 0, 6);
        ctx.fillStyle = '#9BF6FF'; ctx.font = 'bold 11px sans-serif'; ctx.fillText('BOUNCER', 0, -st.bumper.r - 8);
        ctx.restore();
      }

      // Corona Rings
      [
        { x: st.gate.x, y: st.gate.y, r: st.gate.r, hit: hitGate, lbl: 'RING 1' },
        { x: st.ring.x, y: ry,        r: st.ring.r, hit: hitRing, lbl: st.ring.moveY ? 'MOVING RING 2' : 'RING 2' }
      ].forEach(rg => {
        ctx.save(); ctx.translate(rg.x, rg.y);
        ctx.strokeStyle = rg.hit ? '#7EE0A3' : '#FFE066'; ctx.lineWidth = 9;
        ctx.beginPath(); ctx.arc(0, 0, rg.r, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = rg.hit ? '#7EE0A3' : '#FFFDF5'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(rg.hit ? '✓ LIT!' : rg.lbl, 0, -rg.r - 10);
        ctx.restore();
      });

      // Slingshot band & preview
      if (!orb.flying && !won) {
        if (!dragging) {
          ctx.save(); ctx.strokeStyle = 'rgba(255,224,102,0.7)'; ctx.lineWidth = 3; ctx.setLineDash([6, 6]);
          ctx.beginPath(); ctx.arc(st.start.x, st.start.y, 32 + Math.sin(tNow * 6) * 5, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        } else {
          ctx.save(); ctx.strokeStyle = '#FFFDF5'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(st.start.x, st.start.y); ctx.lineTo(pullPt.x, pullPt.y); ctx.stroke(); ctx.restore();
          const sim = simulate(proSight ? 165 : 36);
          sim.pts.forEach((pt, idx) => {
            ctx.fillStyle = proSight && sim.both ? '#7EE0A3' : `rgba(255,235,140,${Math.max(0.2, 1 - idx * 0.04)})`;
            ctx.beginPath(); ctx.arc(pt.x, pt.y, Math.max(2.6, 5.5 - idx * 0.08), 0, Math.PI * 2); ctx.fill();
          });
        }
      }

      // Trail & Plasma Orb
      orb.trail.forEach((pt, idx) => {
        ctx.fillStyle = idx % 2 === 0 ? '#FFE066' : '#FF595E';
        ctx.globalAlpha = (idx / orb.trail.length) * 0.8;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, 4 + (idx / orb.trail.length) * 8, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;
      const dx = dragging ? pullPt.x : orb.x, dy = dragging ? pullPt.y : orb.y;
      ctx.fillStyle = '#FFF3B0'; ctx.strokeStyle = '#FF595E'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(dx, dy, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      G.CanvasArt.drawAstronaut(ctx, pilot.id, 78, 412, { t: tNow, scale: 0.85, facing: 1, cheer: won });
      G.CanvasArt.drawAstronaut(ctx, copilot.id, 800, 412, { t: tNow, scale: 0.85, facing: -1, cheer: won });
      G.CanvasArt.updateAndDrawParticles(ctx, particles, dt);
      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);
  }

  function completeSun() {
    cleanup();
    const firstTime = !slot.completed.sun;
    slot.completed.sun = true;
    slot.bolts += firstTime ? 65 : 25;
    if (!slot.facts.includes('sun')) slot.facts.push('sun');
    slot.beacons = G.countBeacons(slot);
    const nextCoopPilot = G.advanceCoopTurn();
    G.saveStore();
    G.Audio.fanfare();

    const fact = G.FACTS.sun;
    root.innerHTML = `
      <div class="screen-shell sun-bg storybook-bg">
        ${G.renderTopBar('The Sun Complete!', { showMap: true })}
        <main class="planet-body" style="justify-content:center; align-items:center;">
          <section class="puzzle-card celebrate-card">
            <div style="font-size:2.4rem;">☀️🔥💎🚀</div>
            <h1 style="font-size:1.65rem; font-weight:900;">Solar Beacon Lit, Captain ${pilot.name}!</h1>
            ${G.renderCoopPassBanner(nextCoopPilot)}
            <div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center;">
              <span class="stat-pill">☀️ Unlocked: Solar Flare Cone!</span>
              <span class="stat-pill">⭐ +${firstTime ? 65 : 25} Star Bolts!</span>
            </div>
            <div class="fact-card" style="width:100%; text-align:left; background:#FFF9E4;">
              <strong>📘 Space Fact: ${fact.headline}</strong>
              <p style="font-size:0.9rem;">${fact.fact}</p>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center;">
              <button type="button" class="btn btn-primary" id="sun-hangar-btn">🔧 Visit Hangar</button>
              <button type="button" class="btn btn-go" id="sun-next-btn" style="font-size:1.08rem;">🔥 Next: Dodge Solar Flares → Mercury!</button>
            </div>
          </section>
        </main>
      </div>
    `;
    G.bindTopBar(root);
    root.querySelector('#sun-hangar-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('hangar'); });
    root.querySelector('#sun-next-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('flight_merc'); });
  }

  startMemoryMatrix();
};
