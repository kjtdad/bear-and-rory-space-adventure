// ============================================================
// Screen 8: Planet Saturn — 3-Stage Musical Ring Brick-Breaker!
//   Replaces DJ Spin with classic Arkanoid / Brick-Breaker inside Saturn's rings!
//   Features direct touch-drag paddle, multi-hit neon ring-bricks playing musical
//   harmony notes, falling Wide-Paddle / Triple-Ball / Safety-Floor power-ups,
//   and 3-Consecutive-Fail Copilot Help Reminder!
// ============================================================

window.G = window.G || {};
G.Screens = G.Screens || {};

G.Screens.saturn = function (root) {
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

  // ---- 3 ESCALATING MUSICAL BRICK-BREAKER STAGES ----
  // 0=empty, 1=neon brick (1 hit), 2=golden bass brick (2 hits)
  const brickStages = [
    {
      title: 'Stage 1/3: Ring Arch Beat',
      ballSpeed: 335,
      rows: [
        [0, 1, 1, 1, 1, 1, 1, 0],
        [1, 1, 2, 1, 1, 2, 1, 1],
        [1, 1, 1, 1, 1, 1, 1, 1]
      ]
    },
    {
      title: 'Stage 2/3: Golden Diamond Remix',
      ballSpeed: 365,
      rows: [
        [0, 0, 2, 1, 1, 2, 0, 0],
        [0, 1, 2, 2, 2, 2, 1, 0],
        [1, 1, 1, 2, 2, 1, 1, 1],
        [0, 1, 1, 1, 1, 1, 1, 0]
      ]
    },
    {
      title: 'Stage 3/3: Cosmic Crown Encore!',
      ballSpeed: 390,
      rows: [
        [2, 0, 0, 2, 2, 0, 0, 2],
        [2, 1, 2, 2, 2, 2, 1, 2],
        [1, 2, 1, 1, 1, 1, 2, 1],
        [1, 1, 1, 2, 2, 1, 1, 1]
      ]
    }
  ];
  const ROW_COLORS = ['#FF595E', '#FFCA3A', '#7BDFF2', '#C77DFF'];
  let stageIdx = 0;

  function startBrickBreaker() {
    cleanup();
    const st = brickStages[stageIdx];
    const W = 880, H = 495;
    const cols = 8, brickW = 86, brickH = 30, gap = 8;
    const startX = (W - (cols * brickW + (cols - 1) * gap)) / 2;
    const startY = 58;

    const bricks = [];
    st.rows.forEach((row, r) => {
      row.forEach((hp, c) => {
        if (hp <= 0) return;
        bricks.push({
          x: startX + c * (brickW + gap),
          y: startY + r * (brickH + gap),
          w: brickW,
          h: brickH,
          hp,
          maxHp: hp,
          color: hp === 2 ? '#FFD166' : ROW_COLORS[r % ROW_COLORS.length],
          note: (c + r) % 5,
          hitFlash: 0
        });
      });
    });

    const paddle = { x: W / 2, y: H - 50, baseW: 150, w: 150, h: 20, wideTimer: 0 };
    let safetyFloorTimer = 0;
    let balls = [{ x: W / 2, y: paddle.y - 20, vx: 0, vy: 0, r: 12, stuck: true }];
    let powerups = []; // { x, y, vy, type: 'wide'|'multi'|'floor' }
    let particles = [], won = false, tNow = 0, combo = 0;

    root.innerHTML = `
      <div class="screen-shell saturn-bg storybook-bg">
        ${G.renderTopBar('Saturn — Ring Brick-Breaker', { showMap: true })}
        <main class="planet-body">
          <section class="puzzle-card">
            <div class="puzzle-header">
              <h1 style="font-size:1.22rem; font-weight:900;">🪐 ${st.title} — Smash Every Musical Ring Brick!</h1>
              <div class="step-pills">
                <span class="step-pill active" id="sat-bricks-pill">🎵 Bricks: ${bricks.length}</span>
                <span class="step-pill">Stage ${stageIdx + 1} / 3</span>
              </div>
            </div>
            <div class="canvas-stage-flex">
              <canvas id="saturn-break-canvas" class="planet-canvas" width="${W}" height="${H}" aria-label="Saturn Musical Ring Brick-Breaker"></canvas>
            </div>
            <div class="controls-strip">
              <span class="stat-pill">☝️ Drag left/right to slide your DJ Paddle &amp; tap to launch! Catch ↔️ Wide, ✨ Triple-Ball &amp; 🛡️ Floor!</span>
            </div>
            <div class="copilot-bar">
              <button type="button" class="copilot-avatar-btn ${copilot.id}" id="sat-hint-btn" aria-label="Ask Copilot ${copilot.name} for Safety Floor & Wide Paddle">
                ${G.Art.astronautSVG(copilot.id, { size: 50, mood: 'cheer' })}
              </button>
              <div class="copilot-text-wrap">
                <div class="copilot-name">Copilot ${copilot.name} — Tap for Safety Floor!</div>
                <p class="copilot-msg" id="sat-msg">Tap to launch the Musical Star-Orb! Drag your glowing paddle to bounce it and smash every Saturn Ring Brick!</p>
              </div>
            </div>
          </section>
        </main>
      </div>
    `;

    G.bindTopBar(root);
    const canvas = root.querySelector('#saturn-break-canvas');
    const ctx = canvas.getContext('2d');
    const msgEl = root.querySelector('#sat-msg');
    const bricksEl = root.querySelector('#sat-bricks-pill');
    const failTracker = G.createFailTracker({ btnSelector: '#sat-hint-btn', msgSelector: '#sat-msg' });

    function launchStuckBalls() {
      let launched = false;
      balls.forEach(b => {
        if (b.stuck) {
          b.stuck = false;
          const ang = -Math.PI / 2 + (Math.random() - 0.5) * 0.45;
          b.vx = Math.cos(ang) * st.ballSpeed;
          b.vy = Math.sin(ang) * st.ballSpeed;
          launched = true;
        }
      });
      if (launched) G.Audio.kick();
    }

    function movePaddleTo(e) {
      const r = canvas.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * W;
      paddle.x = Math.max(paddle.w / 2 + 16, Math.min(W - paddle.w / 2 - 16, px));
    }

    canvas.addEventListener('pointerdown', e => {
      if (won) return;
      canvas.setPointerCapture(e.pointerId);
      movePaddleTo(e);
      launchStuckBalls();
    });
    canvas.addEventListener('pointermove', e => {
      if (won) return;
      if (e.buttons > 0 || e.pointerType === 'touch' || e.pointerType === 'mouse') movePaddleTo(e);
    });

    root.querySelector('#sat-hint-btn').addEventListener('click', () => {
      if (won) return;
      G.Audio.chime(4);
      safetyFloorTimer = 12;
      paddle.wideTimer = 12;
      failTracker.reset();
      if (msgEl) msgEl.textContent = `🛡️ Copilot ${copilot.name} activated a 12-second Safety Bounce Floor + MEGA Wide Paddle!`;
    });

    let lastTs = performance.now();
    function loop(ts) {
      const dt = Math.min(0.03, (ts - lastTs) / 1000); lastTs = ts; tNow += dt;

      if (paddle.wideTimer > 0) paddle.wideTimer = Math.max(0, paddle.wideTimer - dt);
      if (safetyFloorTimer > 0) safetyFloorTimer = Math.max(0, safetyFloorTimer - dt);
      paddle.w = paddle.wideTimer > 0 ? 225 : paddle.baseW;
      paddle.x = Math.max(paddle.w / 2 + 16, Math.min(W - paddle.w / 2 - 16, paddle.x));

      // Update Power-ups
      for (let i = powerups.length - 1; i >= 0; i--) {
        const pu = powerups[i];
        pu.y += pu.vy * dt;
        if (Math.abs(pu.x - paddle.x) < paddle.w / 2 + 20 && Math.abs(pu.y - paddle.y) < 26) {
          G.Audio.fanfare();
          G.CanvasArt.spawnBurst(particles, pu.x, pu.y, { count: 16, symbol: ['✨', '🎵'], colors: ['#FFE066', '#7EE0A3'] });
          if (pu.type === 'wide') {
            paddle.wideTimer = 10;
            if (msgEl) msgEl.textContent = '↔️ MEGA WIDE PADDLE!! Easy bounces!';
          } else if (pu.type === 'floor') {
            safetyFloorTimer = 10;
            if (msgEl) msgEl.textContent = '🛡️ GOLDEN SAFETY FLOOR!! The orb bounces right back up!';
          } else if (pu.type === 'multi') {
            const ref = balls[0] || { x: paddle.x, y: paddle.y - 24, vx: 160, vy: -300, r: 12 };
            if (balls.length < 5) {
              balls.push({ x: ref.x, y: ref.y, vx: -Math.abs(ref.vx || 180) - 40, vy: -Math.abs(ref.vy || 300), r: 12, stuck: false });
              balls.push({ x: ref.x, y: ref.y, vx: Math.abs(ref.vx || 180) + 40,  vy: -Math.abs(ref.vy || 300), r: 12, stuck: false });
            }
            if (msgEl) msgEl.textContent = '✨ TRIPLE STAR-ORB!! Musical brick chaos!!';
          }
          powerups.splice(i, 1);
        } else if (pu.y > H + 30) {
          powerups.splice(i, 1);
        }
      }

      // Update Balls
      if (!won) {
        for (let bi = balls.length - 1; bi >= 0; bi--) {
          const b = balls[bi];
          if (b.stuck) {
            b.x = paddle.x; b.y = paddle.y - paddle.h / 2 - b.r - 2;
            continue;
          }
          b.x += b.vx * dt; b.y += b.vy * dt;

          // Walls
          if (b.x - b.r < 18) { b.x = 18 + b.r; b.vx = Math.abs(b.vx); G.Audio.tap(); }
          if (b.x + b.r > W - 18) { b.x = W - 18 - b.r; b.vx = -Math.abs(b.vx); G.Audio.tap(); }
          if (b.y - b.r < 16) { b.y = 16 + b.r; b.vy = Math.abs(b.vy); G.Audio.tap(); }

          // Safety Floor Bounce
          if (safetyFloorTimer > 0 && b.y + b.r > H - 16) {
            b.y = H - 16 - b.r; b.vy = -Math.abs(b.vy); G.Audio.boing();
          }

          // Paddle Bounce (angled by hit offset for real control!)
          if (b.vy > 0 && b.y + b.r >= paddle.y - paddle.h / 2 && b.y - b.r <= paddle.y + paddle.h / 2 && Math.abs(b.x - paddle.x) <= paddle.w / 2 + b.r) {
            const rel = Math.max(-1, Math.min(1, (b.x - paddle.x) / (paddle.w / 2)));
            const bounceAng = -Math.PI / 2 + rel * 1.08;
            const spd = Math.hypot(b.vx, b.vy);
            b.vx = Math.cos(bounceAng) * spd;
            b.vy = Math.sin(bounceAng) * spd;
            b.y = paddle.y - paddle.h / 2 - b.r - 1;
            combo = 0;
            G.Audio.boing();
            G.CanvasArt.spawnBurst(particles, b.x, paddle.y - 10, { count: 8, colors: ['#FFD166', '#7BDFF2'], maxSpd: 90 });
          }

          // Brick Collisions
          for (let ki = bricks.length - 1; ki >= 0; ki--) {
            const br = bricks[ki];
            const nearX = Math.max(br.x, Math.min(b.x, br.x + br.w));
            const nearY = Math.max(br.y, Math.min(b.y, br.y + br.h));
            const dx = b.x - nearX, dy = b.y - nearY;
            if (dx * dx + dy * dy <= b.r * b.r) {
              if (Math.abs(dx) > Math.abs(dy)) b.vx = -b.vx; else b.vy = -b.vy;
              br.hp--;
              br.hitFlash = 0.25;
              combo++;
              G.Audio.chime((br.note + combo) % 5);
              if (br.hp <= 0) {
                G.CanvasArt.spawnBurst(particles, br.x + br.w / 2, br.y + br.h / 2, { count: 14, symbol: ['♪', '✨'], colors: [br.color, '#FFF'] });
                // 22% chance to drop a fun power-up!
                if (Math.random() < 0.22) {
                  const types = ['wide', 'multi', 'floor'];
                  powerups.push({ x: br.x + br.w / 2, y: br.y + br.h / 2, vy: 145, type: types[Math.floor(Math.random() * types.length)] });
                }
                bricks.splice(ki, 1);
                if (bricksEl) bricksEl.textContent = `🎵 Bricks: ${bricks.length}`;
                if (bricks.length === 0) {
                  won = true; failTracker.reset(); G.Audio.fanfare();
                  G.CanvasArt.spawnBurst(particles, W / 2, H / 2, { count: 55, symbol: ['🪐', '♪', '★'], colors: ['#FFD166', '#FF595E', '#7BDFF2', '#C77DFF'], upBias: 90 });
                  if (msgEl) msgEl.textContent = stageIdx < brickStages.length - 1 ? `SMASHING!! Stage ${stageIdx + 1} cleared! Ready for Stage ${stageIdx + 2}!` : 'SATURN RING SYMPHONY COMPLETE!!';
                  safeTimeout(() => {
                    if (stageIdx < brickStages.length - 1) { stageIdx++; startBrickBreaker(); }
                    else completeSaturn();
                  }, 1400);
                }
              } else {
                br.color = '#FFE89E';
              }
              break;
            }
          }

          // Dropped below bottom!
          if (b.y - b.r > H + 12) {
            balls.splice(bi, 1);
          }
        }

        // If all balls dropped, respawn cleanly on paddle + track fail!
        if (!won && balls.length === 0) {
          balls.push({ x: paddle.x, y: paddle.y - 20, vx: 0, vy: 0, r: 12, stuck: true });
          G.Audio.gentleOops();
          const fails = failTracker.fail();
          if (fails < 3 && msgEl) msgEl.textContent = 'Whoops! The Star-Orb slipped past — tap to launch it again!';
        }
      }

      // ---- RENDER SATURN RING ARENA ----
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#1B1438'); sky.addColorStop(0.55, '#3E2B66'); sky.addColorStop(1, '#784E6A');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      G.CanvasArt.drawStars(ctx, W, H, tNow, 44, H);

      // Decorative Saturn Rings sweeping behind bricks
      ctx.save();
      ctx.strokeStyle = 'rgba(242, 193, 102, 0.16)'; ctx.lineWidth = 22;
      ctx.beginPath(); ctx.ellipse(W / 2, H + 60, 520, 210, 0, Math.PI, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(123, 223, 242, 0.12)'; ctx.lineWidth = 12;
      ctx.beginPath(); ctx.ellipse(W / 2, H + 60, 470, 185, 0, Math.PI, Math.PI * 2); ctx.stroke();
      ctx.restore();

      // Arena Side Bumpers
      ctx.fillStyle = '#FFD166'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 3;
      ctx.fillRect(0, 0, 16, H); ctx.fillRect(W - 16, 0, 16, H); ctx.fillRect(0, 0, W, 14);

      // Safety Floor Barrier
      if (safetyFloorTimer > 0) {
        ctx.fillStyle = 'rgba(82, 209, 143, 0.72)';
        ctx.fillRect(16, H - 16, W - 32, 14);
        ctx.fillStyle = '#102B1D'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(`🛡️ COPILOT SAFETY FLOOR (${Math.ceil(safetyFloorTimer)}s)`, W / 2, H - 5);
      }

      // Musical Bricks
      bricks.forEach(br => {
        if (br.hitFlash > 0) br.hitFlash = Math.max(0, br.hitFlash - dt);
        ctx.fillStyle = br.hitFlash > 0 ? '#FFFFFF' : br.color;
        ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(br.x, br.y, br.w, br.h, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2B241D'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(br.hp === 2 ? '★★' : '♪', br.x + br.w / 2, br.y + br.h / 2 + 5);
      });

      // Falling Power-ups
      powerups.forEach(pu => {
        ctx.fillStyle = pu.type === 'multi' ? '#FF595E' : (pu.type === 'wide' ? '#7BDFF2' : '#52D18F');
        ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(pu.x - 36, pu.y - 14, 72, 28, 14); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFFDF5'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(pu.type === 'multi' ? '✨ ×3' : (pu.type === 'wide' ? '↔️ WIDE' : '🛡️ FLOOR'), pu.x, pu.y + 4);
      });

      // DJ Turntable Paddle
      ctx.fillStyle = paddle.wideTimer > 0 ? '#7EE0A3' : '#FFD166';
      ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(paddle.x - paddle.w / 2, paddle.y - paddle.h / 2, paddle.w, paddle.h, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2B241D'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('🪐 DJ PADDLE 🪐', paddle.x, paddle.y + 4);

      // Musical Star-Orbs
      balls.forEach(b => {
        ctx.fillStyle = '#FFFDF5'; ctx.strokeStyle = '#FF595E'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2B241D'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('♪', b.x, b.y + 5);
      });

      G.CanvasArt.drawAstronaut(ctx, pilot.id, 66, 442, { t: tNow, scale: 0.72, facing: 1, cheer: won });
      G.CanvasArt.drawAstronaut(ctx, copilot.id, 814, 442, { t: tNow, scale: 0.72, facing: -1, cheer: won });
      G.CanvasArt.updateAndDrawParticles(ctx, particles, dt);
      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);
  }

  function completeSaturn() {
    cleanup();
    const firstTime = !slot.completed.saturn;
    slot.completed.saturn = true;
    slot.bolts += firstTime ? 75 : 30;
    if (!slot.facts.includes('saturn')) slot.facts.push('saturn');
    slot.beacons = G.countBeacons(slot);
    const nextCoopPilot = G.advanceCoopTurn();
    G.saveStore();
    G.Audio.fanfare();

    const fact = G.FACTS.saturn;
    root.innerHTML = `
      <div class="screen-shell saturn-bg storybook-bg">
        ${G.renderTopBar('Saturn Complete!', { showMap: true })}
        <main class="planet-body" style="justify-content:center; align-items:center;">
          <section class="puzzle-card celebrate-card">
            <div style="font-size:2.4rem;">🪐🎵💎✨</div>
            <h1 style="font-size:1.65rem; font-weight:900;">Saturn Beacon Lit, Captain ${pilot.name}!</h1>
            ${G.renderCoopPassBanner(nextCoopPilot)}
            <div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center;">
              <span class="stat-pill">🪐 Unlocked: Saturn Sonic Ring Blaster!</span>
              <span class="stat-pill">⭐ +${firstTime ? 75 : 30} Star Bolts!</span>
            </div>
            <div class="fact-card" style="width:100%; text-align:left; background:#FFF9E4;">
              <strong>📘 Space Fact: ${fact.headline}</strong>
              <p style="font-size:0.9rem;">${fact.fact}</p>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center;">
              <button type="button" class="btn btn-primary" id="sat-hangar-btn">🔧 Visit Hangar</button>
              <button type="button" class="btn btn-go" id="sat-next-btn" style="font-size:1.08rem;">🌀 Next: Sideways Gust Slalom → Uranus!</button>
            </div>
          </section>
        </main>
      </div>
    `;
    G.bindTopBar(root);
    root.querySelector('#sat-hangar-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('hangar'); });
    root.querySelector('#sat-next-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('flight5'); });
  }

  startBrickBreaker();
};
