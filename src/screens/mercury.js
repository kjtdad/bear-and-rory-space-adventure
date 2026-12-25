// ============================================================
// Screen: Planet Mercury — The Speedy Inner World!
//   Puzzle 1: Sun-Shadow Crater Hop (4 Escalating Timing & Path Stages!)
//   Puzzle 2: Crater Lights-Out Relay (3 Guaranteed-Solvable Logic Grids!)
//   Includes 3-Consecutive-Fail Copilot Help Reminder!
// ============================================================

window.G = window.G || {};
G.Screens = G.Screens || {};

G.Screens.mercury = function (root) {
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

  // ---- PUZZLE 1: SUN-SHADOW CRATER HOP (4 ESCALATING STAGES) ----
  // S=start (shaded), G=cool bunker (shaded), .=open sun-exposed ground, #=safe shadow crater, K=solar battery
  const hopStages = [
    {
      title: 'Shadow Hop 1/4: First Sunbeam Sweep',
      beamSpeed: 0.42,
      grid: [
        'S.#..#',
        '..#K..',
        '.#..#.',
        '...#.G'
      ]
    },
    {
      title: 'Shadow Hop 2/4: Zig-Zag Shade',
      beamSpeed: 0.54,
      grid: [
        'S..#K.',
        '.#...#',
        '..#..#',
        '#..#.G'
      ]
    },
    {
      title: 'Shadow Hop 3/4: Double-Dash Canyon',
      beamSpeed: 0.64,
      grid: [
        'S.#...',
        '...#K#',
        '.#....',
        '..#.GG'.replace('GG', '.G')
      ]
    },
    {
      title: 'Shadow Hop 4/4: Mercury Speedster Run!',
      beamSpeed: 0.76,
      grid: [
        'S..#..',
        '.#..#K',
        '..#...',
        '#...#G'
      ]
    }
  ];
  let hIdx = 0;

  function startShadowHop() {
    cleanup();
    const st = hopStages[hIdx];
    const W = 880, H = 495, cols = 6, rows = 4;
    const cellW = 104, cellH = 82;
    const offX = (W - cols * cellW) / 2, offY = 86;

    let start = { c: 0, r: 0 }, goal = { c: 5, r: 3 }, keyPos = { c: 3, r: 1 };
    const shades = new Set();
    st.grid.forEach((rowStr, r) => {
      for (let c = 0; c < cols; c++) {
        const ch = rowStr[c];
        if (ch === 'S') { start = { c, r }; shades.add(`${c},${r}`); }
        if (ch === 'G') { goal = { c, r }; shades.add(`${c},${r}`); }
        if (ch === '#') shades.add(`${c},${r}`);
        if (ch === 'K') keyPos = { c, r };
      }
    });

    let player = { c: start.c, r: start.r, x: offX + start.c * cellW + cellW / 2, y: offY + start.r * cellH + cellH / 2 };
    let hasKey = false, won = false, tNow = 0, beamClock = 0, eclipseTimer = 0, toastFlash = 0;
    let particles = [];

    function cellCenter(c, r) { return { x: offX + c * cellW + cellW / 2, y: offY + r * cellH + cellH / 2 }; }

    root.innerHTML = `
      <div class="screen-shell mercury-bg storybook-bg">
        ${G.renderTopBar('Mercury — Sun-Shadow Hop', { showMap: true })}
        <main class="planet-body">
          <section class="puzzle-card">
            <div class="puzzle-header">
              <h1 style="font-size:1.22rem; font-weight:900;">🪨 ${st.title}</h1>
              <div class="step-pills">
                <span class="step-pill active">1. 🌑 Hop ${hIdx + 1} / 4</span>
                <span class="step-pill">2. 💡 Lights-Out Relay</span>
              </div>
            </div>
            <div class="canvas-stage-flex">
              <canvas id="merc-hop-canvas" class="planet-canvas" width="${W}" height="${H}" aria-label="Mercury Sun-Shadow Hop puzzle"></canvas>
            </div>
            <div class="controls-strip">
              <span class="stat-pill">☝️ Tap any glowing neighbor tile (or swipe!) — hide inside dark 🌑 Shadow Craters when the Sunbeam sweeps!</span>
              <span class="stat-pill" id="merc-eclipse-pill" style="display:none; background:#D8F7E5;">🌑 ECLIPSE SHADE ACTIVE!</span>
            </div>
            <div class="copilot-bar">
              <button type="button" class="copilot-avatar-btn ${copilot.id}" id="merc-hop-hint" aria-label="Ask Copilot ${copilot.name} for Eclipse Shade">
                ${G.Art.astronautSVG(copilot.id, { size: 50, mood: 'cheer' })}
              </button>
              <div class="copilot-text-wrap">
                <div class="copilot-name">Copilot ${copilot.name} — Tap for Eclipse Shade!</div>
                <p class="copilot-msg" id="merc-hop-msg">Grab the ⚡ Solar Battery, then hop to the 🧊 Cool Bunker! Wait in dark 🌑 Shadow Craters as the Sunbeam passes!</p>
              </div>
            </div>
          </section>
        </main>
      </div>
    `;

    G.bindTopBar(root);
    const canvas = root.querySelector('#merc-hop-canvas');
    const ctx = canvas.getContext('2d');
    const msgEl = root.querySelector('#merc-hop-msg');
    const eclPill = root.querySelector('#merc-eclipse-pill');
    const failTracker = G.createFailTracker({ btnSelector: '#merc-hop-hint', msgSelector: '#merc-hop-msg' });

    function tryStep(nc, nr) {
      if (won) return;
      if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) return;
      if (Math.abs(nc - player.c) + Math.abs(nr - player.r) !== 1) return;
      player.c = nc; player.r = nr;
      G.Audio.tap();
      if (!hasKey && nc === keyPos.c && nr === keyPos.r) {
        hasKey = true;
        G.Audio.chime(4);
        const pt = cellCenter(nc, nr);
        G.CanvasArt.spawnBurst(particles, pt.x, pt.y, { count: 22, symbol: ['⚡', '✨'], colors: ['#FFE066', '#7BDFF2'] });
        if (msgEl) msgEl.textContent = '⚡ Got the Solar Battery! Now hop to the 🧊 Cool Bunker!';
      }
      if (hasKey && nc === goal.c && nr === goal.r) {
        won = true; failTracker.reset(); G.Audio.fanfare();
        const pt = cellCenter(nc, nr);
        G.CanvasArt.spawnBurst(particles, pt.x, pt.y, { count: 44, symbol: ['🪨', '⚡', '★'], colors: ['#7EE0A3', '#FFD166', '#FFF'], upBias: 80 });
        if (msgEl) msgEl.textContent = hIdx < hopStages.length - 1 ? 'SPEEDY HOPPING!! Next Sunbeam canyon!' : 'AMAZING!! Now solve the Crater Lights-Out Relay!';
        safeTimeout(() => {
          if (hIdx < hopStages.length - 1) { hIdx++; startShadowHop(); }
          else startLightsOut();
        }, 1250);
      }
    }

    let swipeStart = null;
    canvas.addEventListener('pointerdown', e => {
      const r = canvas.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * W;
      const py = ((e.clientY - r.top) / r.height) * H;
      swipeStart = { x: px, y: py };
      const c = Math.floor((px - offX) / cellW);
      const row = Math.floor((py - offY) / cellH);
      if (Math.abs(c - player.c) + Math.abs(row - player.r) === 1) {
        tryStep(c, row);
        swipeStart = null;
      }
    });
    canvas.addEventListener('pointerup', e => {
      if (!swipeStart) return;
      const r = canvas.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * W;
      const py = ((e.clientY - r.top) / r.height) * H;
      const dx = px - swipeStart.x, dy = py - swipeStart.y;
      swipeStart = null;
      if (Math.hypot(dx, dy) < 28) return;
      if (Math.abs(dx) > Math.abs(dy)) tryStep(player.c + (dx > 0 ? 1 : -1), player.r);
      else tryStep(player.c, player.r + (dy > 0 ? 1 : -1));
    });

    root.querySelector('#merc-hop-hint').addEventListener('click', () => {
      G.Audio.chime(3);
      eclipseTimer = 5.5;
      failTracker.reset();
      if (eclPill) eclPill.style.display = 'inline-flex';
      if (msgEl) msgEl.textContent = `🌑 Copilot ${copilot.name} summoned a 5-second Eclipse! Hop freely across the craters!`;
    });

    let lastTs = performance.now();
    function loop(ts) {
      const dt = Math.min(0.035, (ts - lastTs) / 1000); lastTs = ts; tNow += dt;
      if (toastFlash > 0) toastFlash = Math.max(0, toastFlash - dt);

      if (eclipseTimer > 0) {
        eclipseTimer = Math.max(0, eclipseTimer - dt);
        if (eclipseTimer <= 0 && eclPill) eclPill.style.display = 'none';
      } else if (!won) {
        beamClock += dt * st.beamSpeed;
      }

      // Sweeping Sunbeam X coordinate
      const beamNorm = (Math.sin(beamClock * Math.PI) + 1) * 0.5;
      const beamX = offX + 20 + beamNorm * (cols * cellW - 40);
      const beamHalfW = 42;

      // Smoothly move player sprite
      const tgt = cellCenter(player.c, player.r);
      player.x += (tgt.x - player.x) * Math.min(1, dt * 16);
      player.y += (tgt.y - player.y) * Math.min(1, dt * 16);

      // Check if caught in scorching sunbeam outside a Shadow Crater
      if (!won && eclipseTimer <= 0 && !shades.has(`${player.c},${player.r}`)) {
        if (Math.abs(player.x - beamX) < beamHalfW - 8) {
          toastFlash = 0.5;
          G.Audio.gentleOops();
          G.CanvasArt.spawnBurst(particles, player.x, player.y, { count: 16, symbol: ['🔥', '😅'], colors: ['#FFE066', '#FF595E'] });
          player.c = start.c; player.r = start.r;
          hasKey = false;
          const fails = failTracker.fail();
          if (fails < 3 && msgEl) {
            msgEl.textContent = 'TOASTY!! 🔥 The golden Sunbeam tickled your boots! Wait inside a dark 🌑 Shadow Crater as it passes!';
          }
        }
      }

      // Draw Mercury sky & grid
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#1B162C'); sky.addColorStop(0.6, '#3F3559'); sky.addColorStop(1, '#756891');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      G.CanvasArt.drawStars(ctx, W, H, tNow, 38, 120);

      // Draw 6x4 Crater Grid
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = offX + c * cellW, y = offY + r * cellH;
          const isShade = shades.has(`${c},${r}`);
          const isNeighbor = Math.abs(c - player.c) + Math.abs(r - player.r) === 1;
          ctx.fillStyle = isShade ? '#2C2545' : '#9E93B8';
          ctx.strokeStyle = isNeighbor && !won ? '#FFE066' : '#2B241D';
          ctx.lineWidth = isNeighbor && !won ? 4 : 3;
          ctx.beginPath(); ctx.roundRect(x + 5, y + 5, cellW - 10, cellH - 10, 14); ctx.fill(); ctx.stroke();

          if (isShade && !(c === goal.c && r === goal.r) && !(c === start.c && r === start.r)) {
            ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
            ctx.fillText('🌑 SHADE', x + cellW / 2, y + cellH - 14);
          }
          if (c === goal.c && r === goal.r) {
            ctx.fillStyle = hasKey ? '#52D18F' : '#64748B';
            ctx.beginPath(); ctx.roundRect(x + 14, y + 14, cellW - 28, cellH - 28, 10); ctx.fill();
            ctx.font = '24px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(hasKey ? '🧊' : '🔒', x + cellW / 2, y + cellH / 2 + 8);
          }
          if (!hasKey && c === keyPos.c && r === keyPos.r) {
            const bob = Math.sin(tNow * 6) * 4;
            ctx.font = '28px sans-serif'; ctx.textAlign = 'center';
            ctx.fillText('⚡', x + cellW / 2, y + cellH / 2 + 10 + bob);
          }
        }
      }

      // Draw Sweeping Golden Sunbeam (unless eclipsed!)
      if (eclipseTimer <= 0) {
        const bGrad = ctx.createLinearGradient(beamX - beamHalfW, 0, beamX + beamHalfW, 0);
        bGrad.addColorStop(0, 'rgba(255, 209, 102, 0)');
        bGrad.addColorStop(0.5, 'rgba(255, 209, 102, 0.56)');
        bGrad.addColorStop(1, 'rgba(255, 209, 102, 0)');
        ctx.fillStyle = bGrad;
        ctx.fillRect(beamX - beamHalfW, offY - 30, beamHalfW * 2, rows * cellH + 45);
        ctx.font = '28px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('☀️', beamX, offY - 12);
      } else {
        ctx.fillStyle = 'rgba(123, 223, 242, 0.14)';
        ctx.fillRect(offX, offY, cols * cellW, rows * cellH);
      }

      // Draw Player Astronaut on Grid
      G.CanvasArt.drawAstronaut(ctx, pilot.id, player.x, player.y + 18, { t: tNow, scale: 0.56, facing: 1, cheer: won });

      if (toastFlash > 0) {
        ctx.fillStyle = `rgba(255, 110, 60, ${toastFlash * 0.45})`;
        ctx.fillRect(0, 0, W, H);
      }
      G.CanvasArt.updateAndDrawParticles(ctx, particles, dt);
      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);
  }

  // ---- PUZZLE 2: CRATER LIGHTS-OUT RELAY (3 GUARANTEED-SOLVABLE STAGES) ----
  const relayLevels = [
    { size: 3, scramble: 2, label: '3×3 Relay Warm-Up (2 Taps!)' },
    { size: 3, scramble: 3, label: '3×3 Solar Grid (3 Taps!)' },
    { size: 4, scramble: 4, label: '4×4 Master Relay (4 Taps!)' }
  ];
  let rIdx = 0;

  function startLightsOut() {
    cleanup();
    const lv = relayLevels[rIdx];
    const N = lv.size;
    // Start fully lit (true), apply `scramble` distinct random toggles so solution is guaranteed!
    const board = Array(N * N).fill(true);
    const solution = new Set();

    function applyToggle(arr, idx) {
      const r = Math.floor(idx / N), c = idx % N;
      const coords = [[r, c], [r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]];
      coords.forEach(([rr, cc]) => {
        if (rr >= 0 && rr < N && cc >= 0 && cc < N) {
          arr[rr * N + cc] = !arr[rr * N + cc];
        }
      });
    }

    const pool = Array.from({ length: N * N }, (_, i) => i).sort(() => Math.random() - 0.5);
    for (let i = 0; i < lv.scramble; i++) {
      applyToggle(board, pool[i]);
      solution.add(pool[i]);
    }

    let moves = 0, hintIdx = -1, needsHelp = false, won = false;
    let msg = 'Tap a crater to flip it AND its 4 neighbors (⬆️⬇️⬅️➡️)! Light up ALL craters!';

    const failTracker = G.createFailTracker({
      btnSelector: '#merc-lo-hint',
      msgSelector: '#merc-lo-msg',
      boostLabel: `⚡ ${copilot.name}’s RELAY POWER BOOST!`,
      onRemind(text) { needsHelp = true; msg = text; },
      onPowerBoost() {
        needsHelp = false;
        const nextAns = [...solution][0];
        if (nextAns !== undefined) {
          hintIdx = nextAns;
          msg = `⚡ POWER BOOST!! ${copilot.name} lit up an exact winning crater — tap 👇 now!`;
        }
      }
    });

    function renderLO() {
      const litCount = board.filter(Boolean).length;
      root.innerHTML = `
        <div class="screen-shell mercury-bg storybook-bg">
          ${G.renderTopBar('Mercury — Crater Lights-Out', { showMap: true })}
          <main class="planet-body">
            <section class="puzzle-card">
              <div class="puzzle-header">
                <h1 style="font-size:1.22rem; font-weight:900;">💡 Stage ${rIdx + 1}/3: ${lv.label}</h1>
                <div class="step-pills">
                  <span class="step-pill done">✓ 1. Shadow Hop</span>
                  <span class="step-pill active">💡 Lit: ${litCount}/${N * N}</span>
                </div>
              </div>

              <div class="canvas-stage-flex" style="align-items:center; justify-content:center; padding:6px;">
                <div class="matrix-grid" style="grid-template-columns: repeat(${N}, minmax(0, 1fr)); grid-template-rows: repeat(${N}, minmax(0, 1fr)); max-width:390px;" role="group" aria-label="Crater Lights-Out relay grid">
                  ${board.map((on, i) => `
                    <button type="button" class="matrix-cell ${on ? 'lit' : ''}" data-lo="${i}" style="${hintIdx === i ? 'outline:5px solid #5CE1E6; transform:scale(1.06);' : ''}">
                      ${hintIdx === i ? '👇' : (on ? '💡' : '🌑')}
                    </button>
                  `).join('')}
                </div>
              </div>

              <div class="copilot-bar">
                <button type="button" class="copilot-avatar-btn ${copilot.id} ${needsHelp ? 'needs-help' : ''}" id="merc-lo-hint" aria-label="Ask Copilot ${copilot.name} which crater to tap">
                  ${G.Art.astronautSVG(copilot.id, { size: 50, mood: 'amazed' })}
                </button>
                <div class="copilot-text-wrap">
                  <div class="copilot-name">Copilot ${copilot.name} — Tap for Exact Hint!</div>
                  <p class="copilot-msg" id="merc-lo-msg">${msg}</p>
                </div>
              </div>
            </section>
          </main>
        </div>
      `;

      G.bindTopBar(root);

      root.querySelector('#merc-lo-hint').addEventListener('click', () => {
        if (won) return;
        const nextAns = [...solution][0];
        if (nextAns !== undefined) {
          hintIdx = nextAns;
          needsHelp = false;
          failTracker.reset();
          G.Audio.chime(4);
          msg = `👇 Copilot ${copilot.name} highlighted an exact winning crater! Tap the 👇 tile!`;
          renderLO();
        }
      });

      root.querySelectorAll('[data-lo]').forEach(btn => {
        btn.addEventListener('click', () => {
          if (won) return;
          const idx = Number(btn.getAttribute('data-lo'));
          applyToggle(board, idx);
          if (solution.has(idx)) solution.delete(idx); else solution.add(idx);
          moves++;
          hintIdx = -1;
          G.Audio.tap();

          if (board.every(Boolean)) {
            won = true;
            needsHelp = false;
            failTracker.reset();
            G.Audio.fanfare();
            msg = rIdx < relayLevels.length - 1 ? 'BRILLIANT!! All craters lit! Next Relay!' : 'MERCURY RELAY MASTERED!!';
            renderLO();
            safeTimeout(() => {
              if (rIdx < relayLevels.length - 1) { rIdx++; startLightsOut(); }
              else completeMercury();
            }, 1150);
          } else {
            // If taking many moves without solving, gently trigger failTracker every 4 extra moves
            if (moves > lv.scramble + 2 && (moves - lv.scramble) % 2 === 1) {
              const fails = failTracker.fail();
              if (fails < 3) msg = `Keep going! ${board.filter(v => !v).length} dark crater(s) left — tapping flips its neighbors too!`;
            } else {
              msg = `${board.filter(v => !v).length} dark crater(s) left!`;
            }
            renderLO();
          }
        });
      });
    }

    renderLO();
  }

  function completeMercury() {
    cleanup();
    const firstTime = !slot.completed.mercury;
    slot.completed.mercury = true;
    slot.bolts += firstTime ? 70 : 30;
    if (!slot.facts.includes('mercury')) slot.facts.push('mercury');
    slot.beacons = G.countBeacons(slot);
    const nextCoopPilot = G.advanceCoopTurn();
    G.saveStore();
    G.Audio.fanfare();

    const fact = G.FACTS.mercury;
    root.innerHTML = `
      <div class="screen-shell mercury-bg storybook-bg">
        ${G.renderTopBar('Mercury Complete!', { showMap: true })}
        <main class="planet-body" style="justify-content:center; align-items:center;">
          <section class="puzzle-card celebrate-card">
            <div style="font-size:2.4rem;">🪨⚡💎🚀</div>
            <h1 style="font-size:1.65rem; font-weight:900;">Mercury Beacon Lit, Captain ${pilot.name}!</h1>
            ${G.renderCoopPassBanner(nextCoopPilot)}
            <div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center;">
              <span class="stat-pill">🪨 Unlocked: Mercury Swift Fins!</span>
              <span class="stat-pill">⭐ +${firstTime ? 70 : 30} Star Bolts!</span>
            </div>
            <div class="fact-card" style="width:100%; text-align:left; background:#FFF9E4;">
              <strong>📘 Space Fact: ${fact.headline}</strong>
              <p style="font-size:0.9rem;">${fact.fact}</p>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center;">
              <button type="button" class="btn btn-primary" id="merc-hangar-btn">🔧 Visit Hangar</button>
              <button type="button" class="btn btn-go" id="merc-next-btn" style="font-size:1.08rem;">☁️ Next: Cloud-Ring Surf → Venus!</button>
            </div>
          </section>
        </main>
      </div>
    `;
    G.bindTopBar(root);
    root.querySelector('#merc-hangar-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('hangar'); });
    root.querySelector('#merc-next-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('flight_venus'); });
  }

  startShadowHop();
};
