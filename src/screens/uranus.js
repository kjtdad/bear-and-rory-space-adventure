// ============================================================
// Screen 9: Uranus — 360° Swipe-Tilt Gravity + Portals + Key Stars!
//   - Swipe anywhere (any angle!) to tilt sideways gravity smoothly
//   - Collect all 3 Energy Stars to unlock the Beacon Goal
//   - Paired Wormhole Portals & Moving Sliding Ice Gates!
//   - Includes 3-Consecutive-Fail Copilot Help Reminder!
// ============================================================

window.G = window.G || {};
G.Screens = G.Screens || {};

G.Screens.uranus = function (root) {
  const pilot = G.getPilot();
  const copilot = G.getCopilot();
  const slot = G.getSlot();

  let rafId = null;
  function cleanup() { if (rafId) { cancelAnimationFrame(rafId); rafId = null; } }
  G.registerCleanup(cleanup);

  const arena = { x: 165, y: 54, w: 550, h: 388 };

  const arenaPacks = [
    [
      {
        title: 'Wormhole Stars (1/2)', ballStart: { x: 225, y: 385 }, goal: { x: 650, y: 115, r: 32 },
        stars: [{ x: 225, y: 120 }, { x: 440, y: 380 }, { x: 645, y: 365 }],
        portals: [{ x: 315, y: 115 }, { x: 565, y: 375 }],
        walls: [{ x: 395, y: 54, w: 36, h: 245 }],
        mover: null
      },
      {
        title: 'Sliding Gate Orbit (2/2)', ballStart: { x: 225, y: 390 }, goal: { x: 655, y: 112, r: 32 },
        stars: [{ x: 645, y: 385 }, { x: 230, y: 235 }, { x: 440, y: 110 }],
        portals: [{ x: 225, y: 115 }, { x: 645, y: 245 }],
        walls: [{ x: 165, y: 295, w: 330, h: 30 }, { x: 380, y: 175, w: 335, h: 30 }],
        mover: { x: 495, baseY: 295, amp: 55, w: 30, h: 95, speed: 1.8 }
      }
    ],
    [
      {
        title: 'Twin Pillar Warp (1/2)', ballStart: { x: 220, y: 115 }, goal: { x: 650, y: 380, r: 32 },
        stars: [{ x: 220, y: 385 }, { x: 440, y: 115 }, { x: 650, y: 115 }],
        portals: [{ x: 295, y: 385 }, { x: 585, y: 115 }],
        walls: [{ x: 345, y: 54, w: 34, h: 245 }, { x: 510, y: 195, w: 34, h: 247 }],
        mover: null
      },
      {
        title: 'Center Vault Tilt (2/2)', ballStart: { x: 645, y: 385 }, goal: { x: 230, y: 115, r: 32 },
        stars: [{ x: 230, y: 385 }, { x: 645, y: 115 }, { x: 440, y: 390 }],
        portals: [{ x: 645, y: 250 }, { x: 230, y: 250 }],
        walls: [{ x: 330, y: 175, w: 220, h: 140 }],
        mover: { x: 425, baseY: 95, amp: 40, w: 30, h: 75, speed: 2.0 }
      }
    ],
    [
      {
        title: 'Sideways Archway (1/2)', ballStart: { x: 650, y: 115 }, goal: { x: 225, y: 382, r: 32 },
        stars: [{ x: 650, y: 380 }, { x: 440, y: 380 }, { x: 225, y: 115 }],
        portals: [{ x: 560, y: 380 }, { x: 225, y: 185 }],
        walls: [{ x: 430, y: 54, w: 36, h: 235 }, { x: 165, y: 255, w: 180, h: 32 }],
        mover: null
      },
      {
        title: 'Portal Chamber (2/2)', ballStart: { x: 225, y: 385 }, goal: { x: 440, y: 248, r: 32 },
        stars: [{ x: 225, y: 115 }, { x: 650, y: 115 }, { x: 650, y: 385 }],
        portals: [{ x: 650, y: 248 }, { x: 380, y: 248 }],
        walls: [{ x: 315, y: 162, w: 250, h: 28 }, { x: 537, y: 162, w: 28, h: 185 }, { x: 315, y: 322, w: 250, h: 28 }],
        mover: { x: 285, baseY: 220, amp: 55, w: 28, h: 80, speed: 1.9 }
      }
    ]
  ];

  const stages = arenaPacks[G.pickVariant('uranus_arenas', arenaPacks.length)];
  let stageIdx = 0;
  let uranusMsg = 'Swipe in ANY direction on the arena to tilt Uranus’s gravity! Grab all 3 ⭐ Stars, then score!';

  function startStage() {
    cleanup();
    const st = stages[stageIdx];
    const W = 880, H = 495;
    let grav = { x: 0, y: 1 };
    let ball = { x: st.ballStart.x, y: st.ballStart.y, vx: 0, vy: 0, r: 18, rot: 0, portalCd: 0 };
    let stars = st.stars.map(s => ({ ...s, got: false }));
    let won = false, tNow = 0, particles = [], swipeStart = null, showArrowHint = false, lockedBumps = 0;

    function setGravity(gx, gy) {
      if (won) return;
      const len = Math.hypot(gx, gy) || 1;
      grav = { x: gx / len, y: gy / len };
      G.Audio.gravityTilt();
    }

    root.innerHTML = `
      <div class="screen-shell uranus-bg storybook-bg">
        ${G.renderTopBar('Planet Uranus — 360° Tilt', { showMap: true })}
        <main class="planet-body">
          <section class="puzzle-card">
            <div class="puzzle-header">
              <h1 style="font-size:1.25rem; font-weight:900;">💠 ${st.title} — Collect 3 ⭐ Stars &amp; Warp!</h1>
              <div class="step-pills">
                <span class="step-pill active" id="ur-stars-pill">⭐ Stars: 0 / 3</span>
                <span class="step-pill ${stageIdx === 1 ? 'active' : ''}">Stage ${stageIdx + 1}/2</span>
              </div>
            </div>
            <div class="canvas-stage-flex">
              <canvas id="uranus-canvas" class="planet-canvas" width="${W}" height="${H}" aria-label="Swipe-tilt 360 degree Uranus gravity arena"></canvas>
            </div>
            <div class="controls-strip">
              <span class="stat-pill">☝️ Swipe ANY direction (or tap):</span>
              <button type="button" class="btn btn-sky" data-grav="-1,0" style="padding:5px 11px;">⬅️</button>
              <button type="button" class="btn btn-sky" data-grav="0,-1" style="padding:5px 11px;">⬆️</button>
              <button type="button" class="btn btn-sky" data-grav="0,1" style="padding:5px 11px;">⬇️</button>
              <button type="button" class="btn btn-sky" data-grav="1,0" style="padding:5px 11px;">➡️</button>
              <button type="button" class="btn btn-soft" id="ur-reset">↺ Reset</button>
            </div>
            <div class="copilot-bar">
              <button type="button" class="copilot-avatar-btn ${copilot.id}" id="uranus-hint-btn" aria-label="Ask Copilot ${copilot.name} for gravity tip">
                ${G.Art.astronautSVG(copilot.id, { size: 50, mood: 'amazed' })}
              </button>
              <div class="copilot-text-wrap">
                <div class="copilot-name">Copilot ${copilot.name} — Tap for help!</div>
                <p class="copilot-msg" id="uranus-msg">${uranusMsg}</p>
              </div>
            </div>
          </section>
        </main>
      </div>
    `;

    G.bindTopBar(root);
    const canvas = root.querySelector('#uranus-canvas');
    const ctx = canvas.getContext('2d');
    const msgEl = root.querySelector('#uranus-msg');
    const starsPill = root.querySelector('#ur-stars-pill');
    const failTracker = G.createFailTracker({ btnSelector: '#uranus-hint-btn', msgSelector: '#uranus-msg' });

    root.querySelectorAll('[data-grav]').forEach(btn => btn.addEventListener('click', () => {
      const [gx, gy] = btn.getAttribute('data-grav').split(',').map(Number); setGravity(gx, gy);
    }));
    root.querySelector('#ur-reset').addEventListener('click', () => {
      G.Audio.tap();
      ball = { x: st.ballStart.x, y: st.ballStart.y, vx: 0, vy: 0, r: 18, rot: 0, portalCd: 0 };
      failTracker.fail();
    });
    root.querySelector('#uranus-hint-btn').addEventListener('click', () => {
      G.Audio.tap(); failTracker.reset(); showArrowHint = true;
      const nextStar = stars.find(s => !s.got);
      uranusMsg = nextStar
        ? 'Copilot Guide Arrow ON! Swipe toward the glowing green arrow (or roll into a Wormhole Portal 🔵↔🟠)!'
        : 'All 3 ⭐ Stars collected!! Swipe straight toward the glowing 💎 GOAL!';
      if (msgEl) msgEl.textContent = uranusMsg;
    });

    // Smooth 360-degree swipe anywhere on canvas!
    canvas.addEventListener('pointerdown', e => { swipeStart = { x: e.clientX, y: e.clientY }; });
    canvas.addEventListener('pointerup', e => {
      if (!swipeStart) return;
      const dx = e.clientX - swipeStart.x, dy = e.clientY - swipeStart.y;
      swipeStart = null;
      if (Math.hypot(dx, dy) > 18) setGravity(dx, dy);
    });

    function resolveRect(rect) {
      const closestX = Math.max(rect.x, Math.min(ball.x, rect.x + rect.w));
      const closestY = Math.max(rect.y, Math.min(ball.y, rect.y + rect.h));
      const dx = ball.x - closestX, dy = ball.y - closestY, d = Math.hypot(dx, dy);
      if (d < ball.r && d > 0.001) {
        const nx = dx / d, ny = dy / d;
        ball.x = closestX + nx * ball.r; ball.y = closestY + ny * ball.r;
        const vn = ball.vx * nx + ball.vy * ny;
        if (vn < 0) { ball.vx -= 1.45 * vn * nx; ball.vy -= 1.45 * vn * ny; if (Math.abs(vn) > 90) G.Audio.boing(); }
      }
    }

    let lastTs = performance.now();
    function loop(ts) {
      const dt = Math.min(0.032, (ts - lastTs) / 1000); lastTs = ts; tNow += dt;
      if (ball.portalCd > 0) ball.portalCd -= dt;

      const moverRect = st.mover ? { x: st.mover.x, y: st.mover.baseY + Math.sin(tNow * st.mover.speed) * st.mover.amp, w: st.mover.w, h: st.mover.h } : null;

      if (!won) {
        ball.vx = (ball.vx + grav.x * 780 * dt) * 0.984;
        ball.vy = (ball.vy + grav.y * 780 * dt) * 0.984;
        ball.x += ball.vx * dt; ball.y += ball.vy * dt; ball.rot += (ball.vx + ball.vy) * dt * 0.025;

        if (ball.x - ball.r < arena.x) { ball.x = arena.x + ball.r; ball.vx = Math.abs(ball.vx) * 0.48; }
        if (ball.x + ball.r > arena.x + arena.w) { ball.x = arena.x + arena.w - ball.r; ball.vx = -Math.abs(ball.vx) * 0.48; }
        if (ball.y - ball.r < arena.y) { ball.y = arena.y + ball.r; ball.vy = Math.abs(ball.vy) * 0.48; }
        if (ball.y + ball.r > arena.y + arena.h) { ball.y = arena.y + arena.h - ball.r; ball.vy = -Math.abs(ball.vy) * 0.48; }

        st.walls.forEach(resolveRect);
        if (moverRect) resolveRect(moverRect);

        // Energy Stars!
        stars.forEach(s => {
          if (!s.got && Math.hypot(ball.x - s.x, ball.y - s.y) < ball.r + 22) {
            s.got = true; G.Audio.bolt();
            G.CanvasArt.spawnBurst(particles, s.x, s.y, { count: 16, symbol: ['⭐', '✨'], colors: ['#FFD166', '#FFF'] });
            const gotN = stars.filter(x => x.got).length;
            if (starsPill) starsPill.textContent = `⭐ Stars: ${gotN} / 3`;
            if (gotN === 3) {
              uranusMsg = 'ALL 3 STARS COLLECTED!! The 💎 Beacon Goal is UNLOCKED!';
              if (msgEl) msgEl.textContent = uranusMsg;
            }
          }
        });

        // Paired Wormhole Portals!
        if (ball.portalCd <= 0 && st.portals.length === 2) {
          const [pA, pB] = st.portals;
          if (Math.hypot(ball.x - pA.x, ball.y - pA.y) < 28) {
            ball.x = pB.x; ball.y = pB.y; ball.portalCd = 1.0; G.Audio.ring();
            G.CanvasArt.spawnBurst(particles, pB.x, pB.y, { count: 20, colors: ['#FF9F1C', '#7BDFF2', '#FFF'] });
          } else if (Math.hypot(ball.x - pB.x, ball.y - pB.y) < 28) {
            ball.x = pA.x; ball.y = pA.y; ball.portalCd = 1.0; G.Audio.ring();
            G.CanvasArt.spawnBurst(particles, pA.x, pA.y, { count: 20, colors: ['#7BDFF2', '#FF9F1C', '#FFF'] });
          }
        }

        // Goal check!
        const allStars = stars.every(s => s.got);
        if (Math.hypot(ball.x - st.goal.x, ball.y - st.goal.y) < st.goal.r + 12) {
          if (allStars) {
            won = true; failTracker.reset(); G.Audio.fanfare();
            G.CanvasArt.spawnBurst(particles, st.goal.x, st.goal.y, { count: 48, symbol: ['⚽', '💠', '★'], colors: ['#72EFDD', '#FFD166', '#FFF'] });
            uranusMsg = stageIdx === 0 ? 'WORMHOLE GOLAZO!! Ready for the Sliding Gate Arena?' : 'WOOHOO!! Sideways Gravity Mastered! Next: Neptune!';
            if (msgEl) msgEl.textContent = uranusMsg;
            setTimeout(() => {
              if (stageIdx < stages.length - 1) { stageIdx++; uranusMsg = 'Arena #2! Dodge the sliding ice door, warp through portals & grab 3 ⭐ Stars!'; startStage(); }
              else completeUranus();
            }, 1450);
          } else if (ball.portalCd <= 0) {
            // Bounce off locked goal gently & remind
            ball.vx *= -0.8; ball.vy *= -0.8; ball.portalCd = 0.6;
            G.Audio.gentleOops();
            lockedBumps++;
            if (lockedBumps <= 2) { uranusMsg = 'Goal is locked! Grab all 3 ⭐ Energy Stars first!'; if (msgEl) msgEl.textContent = uranusMsg; }
            failTracker.fail();
          }
        }
      }

      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#14394F'); sky.addColorStop(0.55, '#2A7A91'); sky.addColorStop(1, '#84DCE6');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      G.CanvasArt.drawStars(ctx, W, H, tNow, 30, H);

      ctx.fillStyle = '#E5FAFC'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(arena.x, arena.y, arena.w, arena.h, 22); ctx.fill(); ctx.stroke();

      // Dynamic 360° Gravity Compass Arrow in center!
      ctx.save(); ctx.translate(arena.x + arena.w / 2, arena.y + arena.h / 2);
      ctx.rotate(Math.atan2(grav.y, grav.x));
      ctx.strokeStyle = 'rgba(42, 122, 145, 0.2)'; ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-36, 0); ctx.lineTo(36, 0); ctx.lineTo(18, -18); ctx.moveTo(36, 0); ctx.lineTo(18, 18); ctx.stroke();
      ctx.restore();

      // Walls & Moving Ice Door
      st.walls.forEach(w => {
        ctx.fillStyle = '#48BFE3'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.roundRect(w.x, w.y, w.w, w.h, 10); ctx.fill(); ctx.stroke();
      });
      if (moverRect) {
        ctx.fillStyle = '#FF758F'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.roundRect(moverRect.x, moverRect.y, moverRect.w, moverRect.h, 10); ctx.fill(); ctx.stroke();
      }

      // Paired Wormhole Portals
      st.portals.forEach((p, idx) => {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(tNow * (idx === 0 ? 3 : -3));
        ctx.strokeStyle = idx === 0 ? '#2B7DE9' : '#FF9F1C'; ctx.lineWidth = 6; ctx.setLineDash([10, 6]);
        ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = idx === 0 ? 'rgba(43, 125, 233, 0.28)' : 'rgba(255, 159, 28, 0.28)';
        ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      });

      // Floating Energy Stars
      stars.forEach(s => {
        if (s.got) return;
        ctx.save(); ctx.translate(s.x, s.y + Math.sin(tNow * 5 + s.x) * 4);
        ctx.fillStyle = 'rgba(255, 224, 102, 0.42)'; ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill();
        ctx.font = '24px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('⭐', 0, 8); ctx.restore();
      });

      // Copilot Target Hint Arrow
      if (showArrowHint && !won) {
        const target = stars.find(s => !s.got) || st.goal;
        const ang = Math.atan2(target.y - ball.y, target.x - ball.x);
        ctx.save(); ctx.translate(ball.x, ball.y); ctx.rotate(ang);
        ctx.strokeStyle = '#2A9D8F'; ctx.lineWidth = 5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(56, 0); ctx.lineTo(44, -10); ctx.moveTo(56, 0); ctx.lineTo(44, 10); ctx.stroke();
        ctx.restore();
      }

      // Goal
      const allStars = stars.every(s => s.got);
      ctx.save(); ctx.translate(st.goal.x, st.goal.y);
      ctx.fillStyle = won ? '#7EE0A3' : (allStars ? '#FFE066' : '#CBD5E1');
      ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, st.goal.r + (allStars ? Math.sin(tNow * 5) * 3 : 0), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2B241D'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(allStars ? '💎 GOAL' : '🔒 3⭐', 0, 5); ctx.restore();

      // Rolling Soccer Ball
      ctx.save(); ctx.translate(ball.x, ball.y); ctx.rotate(ball.rot);
      ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(0, 0, ball.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0B4F9C'; ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill(); ctx.restore();

      const leanAngle = grav.x * 0.45 + (grav.y < 0 ? Math.PI : 0);
      G.CanvasArt.drawAstronaut(ctx, pilot.id, 82, 345, { t: tNow, scale: 0.9, facing: 1, cheer: won, lean: leanAngle * 0.4 });
      G.CanvasArt.drawAstronaut(ctx, copilot.id, 798, 345, { t: tNow, scale: 0.88, facing: -1, cheer: won, lean: leanAngle * 0.4 });
      G.CanvasArt.updateAndDrawParticles(ctx, particles, dt);
      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);
  }

  function completeUranus() {
    cleanup();
    const firstTime = !slot.completed.uranus;
    slot.completed.uranus = true;
    slot.bolts += firstTime ? 75 : 30;
    if (!slot.facts.includes('uranus')) slot.facts.push('uranus');
    slot.beacons = G.countBeacons(slot);
    const nextCoopPilot = G.advanceCoopTurn();
    G.saveStore();
    G.Audio.fanfare();

    const fact = G.FACTS.uranus;
    root.innerHTML = `
      <div class="screen-shell uranus-bg storybook-bg">
        ${G.renderTopBar('Uranus Complete!', { showMap: true })}
        <main class="planet-body" style="justify-content:center; align-items:center;">
          <section class="puzzle-card celebrate-card">
            <div style="font-size:2.4rem;">💠💎⚽🌀</div>
            <h1 style="font-size:1.65rem; font-weight:900;">Uranus Beacon Lit, Captain ${pilot.name}!</h1>
            ${G.renderCoopPassBanner(nextCoopPilot)}
            <div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center;">
              <span class="stat-pill">💠 Sideways Star Nose!</span>
              <span class="stat-pill">⭐ +${firstTime ? 75 : 30} Star Bolts!</span>
            </div>
            <div class="fact-card" style="width:100%; text-align:left; background:#FFF9E4;">
              <strong>📘 Space Fact: ${fact.headline}</strong>
              <p style="font-size:0.9rem;">${fact.fact}</p>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center;">
              <button type="button" class="btn btn-primary" id="ur-hangar-btn">🔧 Visit Hangar</button>
              <button type="button" class="btn btn-go" id="ur-next-btn" style="font-size:1.08rem;">🔵 Next: Planet Neptune!</button>
            </div>
          </section>
        </main>
      </div>
    `;
    G.bindTopBar(root);
    root.querySelector('#ur-hangar-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('hangar'); });
    root.querySelector('#ur-next-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('neptune'); });
  }

  startStage();
};
