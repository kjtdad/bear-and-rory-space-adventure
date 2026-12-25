// ============================================================
// Screen 9: Uranus — Sideways Gravity Soccer Maze (60fps!)
// ============================================================

window.G = window.G || {};
G.Screens = G.Screens || {};

G.Screens.uranus = function (root) {
  const pilot = G.getPilot();
  const copilot = G.getCopilot();
  const slot = G.getSlot();

  let rafId = null;
  function cleanup() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
  }
  G.registerCleanup(cleanup);

  const arena = { x: 170, y: 58, w: 540, h: 380 };

  const stages = [
    {
      title: 'Sideways Gravity 1 of 2: Roll Over the Ice Wall!',
      ballStart: { x: 230, y: 385 },
      goal: { x: 645, y: 120, r: 34 },
      walls: [
        { x: 385, y: 210, w: 40, h: 228 }
      ]
    },
    {
      title: 'Sideways Gravity 2 of 2: Zig-Zag Tilt Goal!',
      ballStart: { x: 225, y: 390 },
      goal: { x: 650, y: 112, r: 34 },
      walls: [
        { x: 170, y: 292, w: 360, h: 34 },
        { x: 350, y: 174, w: 360, h: 34 }
      ]
    }
  ];

  let stageIdx = 0;
  let uranusMsg = 'Uranus rolls on its side! Tap Down, Left, Up, or Right to tilt gravity and score!';

  function startStage() {
    cleanup();
    const st = stages[stageIdx];
    const W = 880, H = 495;

    let grav = { x: 0, y: 1, label: '⬇️ Down' };
    let ball = { x: st.ballStart.x, y: st.ballStart.y, vx: 0, vy: 0, r: 19, rot: 0 };
    let won = false;
    let tNow = 0;
    let particles = [];

    function setGravity(gx, gy, label) {
      if (won) return;
      grav = { x: gx, y: gy, label };
      G.Audio.gravityTilt();
    }

    root.innerHTML = `
      <div class="screen-shell uranus-bg storybook-bg">
        ${G.renderTopBar('Planet Uranus', { showMap: true })}
        <main class="planet-body">
          <section class="puzzle-card">
            <div class="puzzle-header">
              <h1 style="font-size:1.3rem; font-weight:900;">💠 ${st.title}</h1>
              <div class="step-pills">
                <span class="step-pill ${stageIdx === 0 ? 'active' : 'done'}">1. 🔄 Tilt Arena</span>
                <span class="step-pill ${stageIdx === 1 ? 'active' : ''}">2. ⚽ Zig-Zag Tilt</span>
              </div>
            </div>

            <div class="canvas-stage-flex">
              <canvas id="uranus-canvas" class="planet-canvas" width="${W}" height="${H}" aria-label="Uranus sideways gravity soccer arena"></canvas>
            </div>

            <div class="controls-strip">
              <button type="button" class="btn btn-sky" data-grav="-1,0,⬅️ Left">⬅️ Tilt Left</button>
              <button type="button" class="btn btn-sky" data-grav="0,-1,⬆️ Up">⬆️ Tilt Up</button>
              <button type="button" class="btn btn-sky" data-grav="0,1,⬇️ Down">⬇️ Tilt Down</button>
              <button type="button" class="btn btn-sky" data-grav="1,0,➡️ Right">➡️ Tilt Right</button>
            </div>

            <div class="copilot-bar">
              <button type="button" class="copilot-avatar-btn ${copilot.id}" id="uranus-hint-btn" aria-label="Hint">
                ${G.Art.astronautSVG(copilot.id, { size: 50, mood: 'amazed' })}
              </button>
              <div class="copilot-text-wrap">
                <div class="copilot-name">Copilot ${copilot.name}</div>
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

    root.querySelectorAll('[data-grav]').forEach(btn => {
      btn.addEventListener('click', () => {
        const parts = btn.getAttribute('data-grav').split(',');
        setGravity(Number(parts[0]), Number(parts[1]), parts[2]);
      });
    });

    root.querySelector('#uranus-hint-btn').addEventListener('click', () => {
      G.Audio.tap();
      uranusMsg = pilot.copilotLines.uranusHint;
      const el = root.querySelector('#uranus-msg');
      if (el) el.textContent = uranusMsg;
    });

    function resolveRectCollision(rect) {
      const closestX = Math.max(rect.x, Math.min(ball.x, rect.x + rect.w));
      const closestY = Math.max(rect.y, Math.min(ball.y, rect.y + rect.h));
      const dx = ball.x - closestX;
      const dy = ball.y - closestY;
      const d = Math.hypot(dx, dy);
      if (d < ball.r && d > 0.001) {
        const nx = dx / d, ny = dy / d;
        ball.x = closestX + nx * ball.r;
        ball.y = closestY + ny * ball.r;
        const vn = ball.vx * nx + ball.vy * ny;
        if (vn < 0) {
          ball.vx -= 1.45 * vn * nx;
          ball.vy -= 1.45 * vn * ny;
          if (Math.abs(vn) > 90) G.Audio.boing();
        }
      }
    }

    let lastTs = performance.now();
    function loop(ts) {
      const dt = Math.min(0.032, (ts - lastTs) / 1000);
      lastTs = ts;
      tNow += dt;

      if (!won) {
        const gForce = 760;
        ball.vx = (ball.vx + grav.x * gForce * dt) * 0.985;
        ball.vy = (ball.vy + grav.y * gForce * dt) * 0.985;
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;
        ball.rot += (ball.vx + ball.vy) * dt * 0.025;

        // Outer Arena bounds
        if (ball.x - ball.r < arena.x) { ball.x = arena.x + ball.r; ball.vx = Math.abs(ball.vx) * 0.45; }
        if (ball.x + ball.r > arena.x + arena.w) { ball.x = arena.x + arena.w - ball.r; ball.vx = -Math.abs(ball.vx) * 0.45; }
        if (ball.y - ball.r < arena.y) { ball.y = arena.y + ball.r; ball.vy = Math.abs(ball.vy) * 0.45; }
        if (ball.y + ball.r > arena.y + arena.h) { ball.y = arena.y + arena.h - ball.r; ball.vy = -Math.abs(ball.vy) * 0.45; }

        st.walls.forEach(resolveRectCollision);

        if (Math.hypot(ball.x - st.goal.x, ball.y - st.goal.y) < st.goal.r + 12) {
          won = true;
          G.Audio.fanfare();
          G.CanvasArt.spawnBurst(particles, st.goal.x, st.goal.y, { count: 44, symbol: ['⚽', '💠', '★'], colors: ['#72EFDD', '#FFD166', '#FFF'] });
          uranusMsg = stageIdx === 0
            ? 'SIDEWAYS GOLAZO!! Ready for the Zig-Zag Gravity Maze?'
            : 'WOOHOO!! You mastered sideways gravity! Neptune is straight ahead!';
          const el = root.querySelector('#uranus-msg');
          if (el) el.textContent = uranusMsg;
          setTimeout(() => {
            if (stageIdx < stages.length - 1) {
              stageIdx++;
              uranusMsg = 'Tilt Left, Right, Up, and Down to snake through the Zig-Zag!';
              startStage();
            } else {
              completeUranus();
            }
          }, 1500);
        }
      }

      // Cool Cyan Uranus Sky with tilted cloud ribbons
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#14394F');
      sky.addColorStop(0.55, '#2A7A91');
      sky.addColorStop(1, '#84DCE6');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);
      G.CanvasArt.drawStars(ctx, W, H, tNow, 30, H);

      // Arena Board
      ctx.fillStyle = '#E5FAFC'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(arena.x, arena.y, arena.w, arena.h, 22); ctx.fill(); ctx.stroke();

      // Big subtle Gravity Direction Arrow in center of arena
      ctx.save();
      ctx.translate(arena.x + arena.w / 2, arena.y + arena.h / 2);
      ctx.fillStyle = 'rgba(42, 122, 145, 0.14)';
      ctx.font = 'bold 54px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(grav.label, 0, 18);
      ctx.restore();

      // Internal Walls
      st.walls.forEach(w => {
        ctx.fillStyle = '#48BFE3'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.roundRect(w.x, w.y, w.w, w.h, 12); ctx.fill(); ctx.stroke();
      });

      // Beacon Goal
      ctx.save();
      ctx.translate(st.goal.x, st.goal.y);
      ctx.fillStyle = won ? '#7EE0A3' : '#FFE066';
      ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, st.goal.r + Math.sin(tNow * 5) * 2.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2B241D'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('💎 GOAL', 0, 5);
      ctx.restore();

      // Rolling Space Soccer Ball
      ctx.save();
      ctx.translate(ball.x, ball.y);
      ctx.rotate(ball.rot);
      ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(0, 0, ball.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0B4F9C';
      ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Leaning Bear & Rory reacting to Gravity Tilt!!
      const leanAngle = grav.x * 0.35 + (grav.y < 0 ? Math.PI : 0);
      G.CanvasArt.drawAstronaut(ctx, pilot.id, 84, 345, { t: tNow, scale: 0.92, facing: 1, cheer: won, lean: leanAngle * 0.45 });
      G.CanvasArt.drawAstronaut(ctx, copilot.id, 796, 345, { t: tNow, scale: 0.9, facing: -1, cheer: won, lean: leanAngle * 0.45 });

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
    G.saveStore();
    G.Audio.fanfare();

    const fact = G.FACTS.uranus;
    root.innerHTML = `
      <div class="screen-shell uranus-bg storybook-bg">
        ${G.renderTopBar('Uranus Complete!', { showMap: true })}
        <main class="planet-body" style="justify-content:center; align-items:center;">
          <section class="puzzle-card celebrate-card">
            <div style="font-size:2.6rem;">💠💎⚽🌀</div>
            <h1 style="font-size:1.75rem; font-weight:900;">Uranus Beacon Lit, Captain ${pilot.name}!</h1>
            <p style="font-weight:700; color:var(--ink-soft);">Only one planet left — the Grand Finale on Supersonic Neptune!</p>
            <div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center;">
              <span class="stat-pill">💠 Unlocked: Sideways Star Nose!</span>
              <span class="stat-pill">⭐ +${firstTime ? 75 : 30} Star Bolts!</span>
            </div>
            <div class="fact-card" style="width:100%; text-align:left; background:#FFF9E4;">
              <strong>📘 Space Fact: ${fact.headline}</strong>
              <p style="font-size:0.94rem;">${fact.fact}</p>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center;">
              <button type="button" class="btn btn-primary" id="ur-hangar-btn">🔧 Visit Hangar</button>
              <button type="button" class="btn btn-go" id="ur-next-btn" style="font-size:1.1rem;">🔵 Grand Finale: Neptune!</button>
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
