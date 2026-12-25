// ============================================================
// Screen 5: The Moon — 60fps Animated PBS-Storybook World
//   Puzzle 1: Musical Crater Choir (Animated Canvas Crystals & Pebbles!)
//   Puzzle 2: Low-Gravity Soccer Free Kick (Animated Astronaut Kicker!)
// ============================================================

window.G = window.G || {};
G.Screens = G.Screens || {};

G.Screens.moon = function (root) {
  const pilot = G.getPilot();
  const copilot = G.getCopilot();
  const slot = G.getSlot();

  let phase = 'choir';
  let rafId = null;

  function cleanup() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }
  G.registerCleanup(cleanup);

  // ---- PUZZLE 1: ANIMATED MUSICAL CRATER CHOIR ----
  const crystals = [
    { id: 0, name: 'Coral Do', note: '♪ Do', color: '#FF758F', x: 265, y: 375, glow: 0 },
    { id: 1, name: 'Sunny Re', note: '♫ Re', color: '#FFD166', x: 385, y: 385, glow: 0 },
    { id: 2, name: 'Mint Mi', note: '♪ Mi', color: '#67D59C', x: 505, y: 385, glow: 0 },
    { id: 3, name: 'Sky Sol', note: '♫ Sol', color: '#7BDFF2', x: 625, y: 375, glow: 0 }
  ];
  const choirRounds = [
    [0, 1, 2],
    [1, 3, 2, 0],
    [0, 2, 3, 1, 3]
  ];

  let choirRound = 0;
  let choirInput = [];
  let isPlayingDemo = false;
  let pebblesExcited = false;
  let choirMsg = 'Watch the Moon-Crystals sing, then tap them in the same order!';

  function startChoir() {
    cleanup();
    const W = 880, H = 495;
    let tNow = 0;
    let particles = [];

    root.innerHTML = `
      <div class="screen-shell moon-bg storybook-bg">
        ${G.renderTopBar('The Moon', { showMap: true })}
        <main class="planet-body">
          <section class="puzzle-card">
            <div class="puzzle-header">
              <div>
                <h1 id="choir-title" style="font-size:1.3rem; font-weight:900;">🌙 Moon Music Class (${choirRound + 1} of ${choirRounds.length})</h1>
              </div>
              <div class="step-pills">
                <span class="step-pill active">1. 🎵 Crater Choir</span>
                <span class="step-pill">2. ⚽ Moon Free Kick</span>
              </div>
            </div>

            <div class="canvas-stage-flex">
              <canvas id="moon-choir-canvas" class="planet-canvas" width="${W}" height="${H}" aria-label="Animated Moon Musical Crater Choir"></canvas>
            </div>

            <div class="controls-strip">
              ${crystals.map(c => `
                <button type="button" class="btn" id="crystal-${c.id}" data-crystal="${c.id}" style="background:${c.color}; padding:7px 14px; font-size:0.92rem;">
                  ${c.note}
                </button>
              `).join('')}
              <span class="stat-pill" id="choir-progress">Notes: 0 / ${choirRounds[choirRound].length}</span>
              <button type="button" class="btn btn-sky" id="hear-again-btn" style="padding:7px 14px; font-size:0.9rem;">🔊 Hear Again</button>
            </div>

            <div class="copilot-bar">
              <button type="button" class="copilot-avatar-btn ${copilot.id}" id="moon-hint-btn" aria-label="Ask Copilot ${copilot.name} for a hint">
                ${G.Art.astronautSVG(copilot.id, { size: 50, mood: 'happy' })}
              </button>
              <div class="copilot-text-wrap">
                <div class="copilot-name">Copilot ${copilot.name} — Tap for a hint!</div>
                <p class="copilot-msg" id="choir-msg">${choirMsg}</p>
              </div>
            </div>
          </section>
        </main>
      </div>
    `;

    G.bindTopBar(root);

    const canvas = root.querySelector('#moon-choir-canvas');
    const ctx = canvas.getContext('2d');
    const msgEl = root.querySelector('#choir-msg');
    const progEl = root.querySelector('#choir-progress');
    const titleEl = root.querySelector('#choir-title');

    function updateChoirUI() {
      if (msgEl) msgEl.textContent = choirMsg;
      if (progEl) progEl.textContent = `Notes: ${choirInput.length} / ${choirRounds[choirRound].length}`;
      if (titleEl) titleEl.textContent = `🌙 Moon Music Class (${choirRound + 1} of ${choirRounds.length})`;
    }

    function triggerCrystalVisual(idx) {
      const c = crystals[idx];
      c.glow = 1.0;
      G.Audio.crystal(idx);
      G.CanvasArt.spawnBurst(particles, c.x, c.y - 45, {
        count: 9,
        colors: [c.color, '#FFFDF5', '#FFE066'],
        symbol: ['♪', '♫', '★'],
        minSpd: 45,
        maxSpd: 130,
        upBias: 110,
        gravity: 65
      });
    }

    function playSequence() {
      const seq = choirRounds[choirRound];
      isPlayingDemo = true;
      choirInput = [];
      updateChoirUI();
      seq.forEach((cIdx, step) => {
        setTimeout(() => {
          if (phase !== 'choir') return;
          triggerCrystalVisual(cIdx);
        }, 380 + step * 520);
      });
      setTimeout(() => {
        isPlayingDemo = false;
      }, 480 + seq.length * 520);
    }

    function handleCrystalTap(idx) {
      if (isPlayingDemo || phase !== 'choir') return;
      triggerCrystalVisual(idx);
      const seq = choirRounds[choirRound];
      if (idx === seq[choirInput.length]) {
        choirInput.push(idx);
        updateChoirUI();
        if (choirInput.length === seq.length) {
          isPlayingDemo = true;
          pebblesExcited = true;
          G.Audio.fanfare();
          G.CanvasArt.spawnBurst(particles, W / 2, 240, { count: 36, symbol: ['♪', '♫', '★', '✨'], upBias: 90, gravity: 140 });
          choirMsg = choirRound < choirRounds.length - 1
            ? 'Woohoo!! The Moon-Pebbles are dancing! Get ready for the next song!'
            : 'AMAZING! The Moon-Pebbles learned music! Time for Low-Gravity Soccer!';
          updateChoirUI();
          setTimeout(() => {
            pebblesExcited = false;
            isPlayingDemo = false;
            if (choirRound < choirRounds.length - 1) {
              choirRound++;
              choirInput = [];
              choirMsg = `Awesome! Here comes Song #${choirRound + 1}!`;
              updateChoirUI();
              playSequence();
            } else {
              phase = 'soccer';
              startSoccer();
            }
          }, 1450);
        }
      } else {
        G.Audio.gentleOops();
        choirInput = [];
        choirMsg = 'Hehe, close one! Listen again — you’ve got this!';
        updateChoirUI();
        setTimeout(() => playSequence(), 550);
      }
    }

    // Both canvas tap AND bottom strip crystal buttons work!
    canvas.addEventListener('pointerdown', e => {
      const r = canvas.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * W;
      const py = ((e.clientY - r.top) / r.height) * H;
      for (const c of crystals) {
        if (Math.hypot(px - c.x, py - (c.y - 24)) < 62) {
          handleCrystalTap(c.id);
          break;
        }
      }
    });

    root.querySelectorAll('[data-crystal]').forEach(btn => {
      btn.addEventListener('click', () => handleCrystalTap(Number(btn.getAttribute('data-crystal'))));
    });
    root.querySelector('#hear-again-btn').addEventListener('click', () => {
      if (!isPlayingDemo) playSequence();
    });
    root.querySelector('#moon-hint-btn').addEventListener('click', () => {
      G.Audio.tap();
      choirMsg = pilot.copilotLines.moonHint1;
      updateChoirUI();
      if (!isPlayingDemo) playSequence();
    });

    let lastTs = performance.now();
    function loop(ts) {
      const dt = Math.min(0.035, (ts - lastTs) / 1000);
      lastTs = ts;
      tNow += dt;
      crystals.forEach(c => { c.glow = Math.max(0, c.glow - dt * 2.1); });

      // Sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#1B204A');
      sky.addColorStop(0.65, '#434582');
      sky.addColorStop(1, '#7974A8');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      G.CanvasArt.drawStars(ctx, W, H, tNow, 38, 260);

      // Smiling Rotating Earth with soft clouds
      ctx.save();
      ctx.translate(150, 108);
      ctx.fillStyle = 'rgba(110, 193, 228, 0.22)';
      ctx.beginPath(); ctx.arc(0, 0, 62, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#53B3E3';
      ctx.strokeStyle = '#2B241D';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, 48, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.save();
      ctx.beginPath(); ctx.arc(0, 0, 46, 0, Math.PI * 2); ctx.clip();
      const earthDrift = Math.sin(tNow * 0.4) * 14;
      ctx.fillStyle = '#74C77B';
      ctx.beginPath();
      ctx.ellipse(-15 + earthDrift, -8, 22, 14, 0.3, 0, Math.PI * 2);
      ctx.ellipse(22 + earthDrift, 15, 18, 13, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath();
      ctx.ellipse(8 - earthDrift * 0.7, -22, 16, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.restore();

      // Layered Storybook Moon Hills
      ctx.fillStyle = '#9F97BE';
      ctx.beginPath();
      ctx.moveTo(0, 320);
      ctx.quadraticCurveTo(220, 260, 460, 310);
      ctx.quadraticCurveTo(680, 350, W, 285);
      ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#C9C2DC';
      ctx.strokeStyle = '#2B241D';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 345);
      ctx.quadraticCurveTo(440, 315, W, 348);
      ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Animated Moon-Pebble Choir singing in the middle!
      G.CanvasArt.drawMoonPebble(ctx, 325, 290, '#B8B5E8', tNow, pebblesExcited, 0);
      G.CanvasArt.drawMoonPebble(ctx, 445, 282, '#A3D9D3', tNow, pebblesExcited, 1.1);
      G.CanvasArt.drawMoonPebble(ctx, 565, 290, '#F4B8D2', tNow, pebblesExcited, 2.2);

      // Animated Bear & Rory on the Moon!
      G.CanvasArt.drawAstronaut(ctx, pilot.id, 115, 365, { t: tNow, scale: 1.05, facing: 1, cheer: pebblesExcited });
      G.CanvasArt.drawAstronaut(ctx, copilot.id, 775, 365, { t: tNow, scale: 1.0, facing: -1, cheer: pebblesExcited });

      // 4 Glowing Musical Crystal Spires
      crystals.forEach(c => {
        ctx.save();
        ctx.translate(c.x, c.y);
        const s = 1 + c.glow * 0.16;
        ctx.scale(s, s);
        if (c.glow > 0.05) {
          ctx.fillStyle = c.color;
          ctx.globalAlpha = c.glow * 0.45;
          ctx.beginPath();
          ctx.arc(0, -24, 52 + c.glow * 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
        // Crater rim
        ctx.fillStyle = '#A8A0C2';
        ctx.strokeStyle = '#2B241D';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(0, 14, 38, 12, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();

        // Faceted Crystal Spire
        ctx.fillStyle = c.color;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(-26, 12);
        ctx.lineTo(-20, -40);
        ctx.lineTo(0, -68);
        ctx.lineTo(20, -40);
        ctx.lineTo(26, 12);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Shine
        ctx.fillStyle = 'rgba(255,255,255,0.42)';
        ctx.beginPath();
        ctx.moveTo(-14, 4); ctx.lineTo(-10, -36); ctx.lineTo(0, -56); ctx.lineTo(-2, 4);
        ctx.closePath(); ctx.fill();

        ctx.fillStyle = '#2B241D';
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(c.note, 0, -14);
        ctx.restore();
      });

      G.CanvasArt.updateAndDrawParticles(ctx, particles, dt);
      rafId = requestAnimationFrame(loop);
    }

    rafId = requestAnimationFrame(loop);
    playSequence();
  }

  // ---- PUZZLE 2: ANIMATED LOW-GRAVITY FREE KICK ----
  let soccerStage = 0;
  let soccerMsg = 'Pull back on the Moon-Orb (or adjust sliders & tap KICK!) to score in low gravity!';

  function startSoccer() {
    cleanup();
    const W = 880, H = 495;
    const gravity = 240;

    const stages = [
      {
        title: 'Shot 1 of 2: Crater Rainbow Lob!',
        ballStart: { x: 165, y: 382 },
        mound: { x: 435, y: 392, rx: 82, ry: 68 },
        bumper: { x: 485, y: 155, r: 34 },
        goal: { x: 720, y: 265, w: 94, h: 127 },
        goalie: null,
        defaultAngle: 46,
        defaultPower: 72
      },
      {
        title: 'Shot 2 of 2: Curve Past the Moon-Pebble Goalie!',
        ballStart: { x: 155, y: 382 },
        mound: { x: 360, y: 398, rx: 64, ry: 45 },
        bumper: { x: 520, y: 128, r: 38 },
        goal: { x: 730, y: 252, w: 96, h: 140 },
        goalie: { x: 675, baseY: 312, amp: 52, r: 26, speed: 2.0 },
        defaultAngle: 52,
        defaultPower: 78
      }
    ];

    const st = stages[soccerStage];
    let aimAngle = st.defaultAngle;
    let aimPower = st.defaultPower;
    let ball = { x: st.ballStart.x, y: st.ballStart.y, vx: 0, vy: 0, rot: 0, flying: false, trail: [] };
    let scored = false;
    let dragging = false;
    let kickAnim = 0;
    let bumperPulse = 0;
    let tNow = 0;
    let particles = [];

    root.innerHTML = `
      <div class="screen-shell moon-bg storybook-bg">
        ${G.renderTopBar('The Moon', { showMap: true })}
        <main class="planet-body">
          <section class="puzzle-card">
            <div class="puzzle-header">
              <h1 style="font-size:1.3rem; font-weight:900;">⚽ ${st.title}</h1>
              <div class="step-pills">
                <span class="step-pill done">✓ 1. Crater Choir</span>
                <span class="step-pill active">2. ⚽ Moon Free Kick</span>
              </div>
            </div>

            <div class="canvas-stage-flex">
              <canvas id="moon-soccer-canvas" class="planet-canvas" width="${W}" height="${H}" aria-label="Low-gravity Moon soccer field"></canvas>
            </div>

            <div class="controls-strip">
              <label class="stat-pill" style="gap:6px;">
                📐 Angle <input id="aim-angle" type="range" min="18" max="76" value="${aimAngle}" style="width:96px;">
              </label>
              <label class="stat-pill" style="gap:6px;">
                💨 Power <input id="aim-power" type="range" min="40" max="100" value="${aimPower}" style="width:96px;">
              </label>
              <button type="button" class="btn btn-go" id="kick-btn" style="padding:8px 22px; font-size:1.05rem;">⚽ KICK!</button>
              <button type="button" class="btn btn-soft" id="reset-ball-btn">↺ Reset</button>
            </div>

            <div class="copilot-bar">
              <button type="button" class="copilot-avatar-btn ${copilot.id}" id="soccer-hint-btn" aria-label="Ask Copilot ${copilot.name} for a hint">
                ${G.Art.astronautSVG(copilot.id, { size: 50, mood: 'happy' })}
              </button>
              <div class="copilot-text-wrap">
                <div class="copilot-name">Copilot ${copilot.name}</div>
                <p class="copilot-msg" id="soccer-msg">${soccerMsg}</p>
              </div>
            </div>
          </section>
        </main>
      </div>
    `;

    G.bindTopBar(root);

    const canvas = root.querySelector('#moon-soccer-canvas');
    const ctx = canvas.getContext('2d');
    const angleInput = root.querySelector('#aim-angle');
    const powerInput = root.querySelector('#aim-power');

    function getLaunchVel() {
      const rad = (aimAngle * Math.PI) / 180;
      const speed = 260 + aimPower * 3.85;
      return { vx: Math.cos(rad) * speed, vy: -Math.sin(rad) * speed };
    }

    function resetBall() {
      ball = { x: st.ballStart.x, y: st.ballStart.y, vx: 0, vy: 0, rot: 0, flying: false, trail: [] };
    }

    function kickBall() {
      if (ball.flying || scored) return;
      const v = getLaunchVel();
      ball.vx = v.vx;
      ball.vy = v.vy;
      ball.flying = true;
      ball.trail = [];
      kickAnim = 1.0;
      G.Audio.kick();
      G.CanvasArt.spawnBurst(particles, ball.x, ball.y, { count: 10, colors: ['#FFFDF5', '#FFE066'], gravity: 90, maxSpd: 120 });
    }

    angleInput.addEventListener('input', () => { aimAngle = Number(angleInput.value); });
    powerInput.addEventListener('input', () => { aimPower = Number(powerInput.value); });
    root.querySelector('#kick-btn').addEventListener('click', kickBall);
    root.querySelector('#reset-ball-btn').addEventListener('click', () => { G.Audio.tap(); resetBall(); });
    root.querySelector('#soccer-hint-btn').addEventListener('click', () => {
      G.Audio.tap();
      soccerMsg = pilot.copilotLines.moonHint2;
      const el = root.querySelector('#soccer-msg');
      if (el) el.textContent = soccerMsg;
    });

    function canvasPoint(e) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * W,
        y: ((e.clientY - rect.top) / rect.height) * H
      };
    }

    canvas.addEventListener('pointerdown', e => {
      if (ball.flying || scored) return;
      const pt = canvasPoint(e);
      if (Math.hypot(pt.x - ball.x, pt.y - ball.y) < 115) {
        dragging = true;
        canvas.setPointerCapture(e.pointerId);
      }
    });
    canvas.addEventListener('pointermove', e => {
      if (!dragging) return;
      const pt = canvasPoint(e);
      const dx = ball.x - pt.x;
      const dy = ball.y - pt.y;
      if (dx > 8) {
        aimAngle = Math.max(18, Math.min(76, Math.round((Math.atan2(-dy, dx) * 180) / Math.PI)));
        aimPower = Math.max(40, Math.min(100, Math.round(Math.hypot(dx, dy) * 0.72)));
        angleInput.value = aimAngle;
        powerInput.value = aimPower;
      }
    });
    canvas.addEventListener('pointerup', () => {
      if (!dragging) return;
      dragging = false;
      kickBall();
    });

    let lastTs = performance.now();
    function loop(ts) {
      const dt = Math.min(0.035, (ts - lastTs) / 1000);
      lastTs = ts;
      tNow += dt;
      kickAnim = Math.max(0, kickAnim - dt * 3.2);
      bumperPulse = Math.max(0, bumperPulse - dt * 3.5);

      const goalieY = st.goalie ? st.goalie.baseY + Math.sin(tNow * st.goalie.speed) * st.goalie.amp : 0;

      if (ball.flying && !scored) {
        ball.vy += gravity * dt;
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;
        ball.rot += ball.vx * dt * 0.025;
        ball.trail.push({ x: ball.x, y: ball.y });
        if (ball.trail.length > 26) ball.trail.shift();

        // Bouncy Moon-Rock bumper
        const distB = Math.hypot(ball.x - st.bumper.x, ball.y - st.bumper.y);
        if (distB < st.bumper.r + 16) {
          const nx = (ball.x - st.bumper.x) / (distB || 1);
          const ny = (ball.y - st.bumper.y) / (distB || 1);
          ball.x = st.bumper.x + nx * (st.bumper.r + 18);
          ball.y = st.bumper.y + ny * (st.bumper.r + 18);
          const dot = ball.vx * nx + ball.vy * ny;
          ball.vx = (ball.vx - 2 * dot * nx) * 0.95 + 42;
          ball.vy = (ball.vy - 2 * dot * ny) * 0.95;
          bumperPulse = 1.0;
          G.Audio.boing();
          G.CanvasArt.spawnBurst(particles, st.bumper.x, st.bumper.y, { count: 14, colors: ['#FFD166', '#FFF'] });
        }

        // Crater mound
        const mx = (ball.x - st.mound.x) / st.mound.rx;
        const my = (ball.y - st.mound.y) / st.mound.ry;
        if (mx * mx + my * my < 1.05 && ball.y < st.mound.y + 10) {
          ball.vy = -Math.abs(ball.vy) * 0.65 - 60;
          ball.vx *= 0.85;
          ball.y -= 10;
          G.Audio.boing();
        }

        // Goalie
        if (st.goalie && Math.hypot(ball.x - st.goalie.x, ball.y - goalieY) < st.goalie.r + 16) {
          ball.vx = -Math.abs(ball.vx) * 0.6;
          ball.vy = -120;
          G.Audio.boing();
          soccerMsg = 'Hehe! The Moon-Pebble goalie saved it! Try lobbing higher or bouncing off the Moon-Rock!';
          const el = root.querySelector('#soccer-msg');
          if (el) el.textContent = soccerMsg;
        }

        // Goal!
        if (ball.x > st.goal.x && ball.x < st.goal.x + st.goal.w && ball.y > st.goal.y && ball.y < st.goal.y + st.goal.h) {
          scored = true;
          ball.flying = false;
          G.Audio.fanfare();
          G.CanvasArt.spawnBurst(particles, st.goal.x + 38, st.goal.y + 52, { count: 44, symbol: ['⚽', '★', '♪', '✨'], upBias: 110 });
          soccerMsg = pilot.id === 'rory'
            ? 'GOLAZO!! Top corner just like Lamine Yamal!!'
            : 'GOOOAL!! Awesome low-gravity curve, Captain Bear!!';
          const el = root.querySelector('#soccer-msg');
          if (el) el.textContent = soccerMsg;
          setTimeout(() => {
            if (soccerStage < stages.length - 1) {
              soccerStage++;
              soccerMsg = 'Nice shot! Now curve past the playful Moon-Pebble goalie!';
              startSoccer();
            } else {
              completeMoon();
            }
          }, 1500);
        }

        if (ball.y > 410 || ball.x > W + 30 || ball.x < -30) {
          if (ball.y > 410 && Math.abs(ball.vy) > 90 && ball.x < W - 20) {
            ball.y = 408; ball.vy = -ball.vy * 0.55; ball.vx *= 0.8;
            G.Audio.boing();
          } else {
            resetBall();
          }
        }
      }

      // Draw Sky & Stars
      const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
      skyGrad.addColorStop(0, '#1D224E');
      skyGrad.addColorStop(0.7, '#4B4C85');
      skyGrad.addColorStop(1, '#7974A8');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, H);
      G.CanvasArt.drawStars(ctx, W, H, tNow, 30, 260);

      // Earth in sky
      ctx.save();
      ctx.beginPath(); ctx.arc(130, 92, 42, 0, Math.PI * 2);
      ctx.fillStyle = '#5BB6E5'; ctx.fill();
      ctx.lineWidth = 3.5; ctx.strokeStyle = '#2B241D'; ctx.stroke();
      ctx.fillStyle = '#75C97B';
      ctx.beginPath(); ctx.ellipse(118, 86, 16, 11, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Moon ground
      ctx.fillStyle = '#C8C2DA';
      ctx.fillRect(0, 392, W, H - 392);
      ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, 392); ctx.lineTo(W, 392); ctx.stroke();

      // Cheering Moon-Pebble fans + Copilot!
      G.CanvasArt.drawMoonPebble(ctx, 270, 372, '#B8B5E8', tNow, scored, 0.4);
      G.CanvasArt.drawAstronaut(ctx, copilot.id, 52, 360, { t: tNow, scale: 0.78, facing: 1, cheer: scored });
      // Animated Kicker Astronaut!
      G.CanvasArt.drawAstronaut(ctx, pilot.id, 114, 358, { t: tNow, scale: 0.96, facing: 1, cheer: scored, kickPhase: kickAnim });

      // Crater Mound
      ctx.save();
      ctx.fillStyle = '#B2AAC9';
      ctx.beginPath();
      ctx.ellipse(st.mound.x, st.mound.y, st.mound.rx, st.mound.ry, 0, Math.PI, 0);
      ctx.closePath(); ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = '#2B241D'; ctx.stroke();
      ctx.restore();

      // Bouncy Moon-Rock Bumper (pulses when hit!)
      ctx.save();
      ctx.translate(st.bumper.x, st.bumper.y);
      const bs = 1 + bumperPulse * 0.22;
      ctx.scale(bs, bs);
      ctx.fillStyle = '#FFD166';
      ctx.beginPath(); ctx.arc(0, 0, st.bumper.r, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = '#2B241D'; ctx.stroke();
      ctx.fillStyle = '#2B241D'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('BOUNCE!', 0, 5);
      ctx.restore();

      // Beacon Goal Net
      ctx.save();
      ctx.fillStyle = scored ? 'rgba(126, 224, 163, 0.35)' : 'rgba(123, 223, 242, 0.25)';
      ctx.fillRect(st.goal.x, st.goal.y, st.goal.w, st.goal.h);
      ctx.strokeStyle = '#FFFDF5'; ctx.lineWidth = 2;
      for (let gx = st.goal.x + 18; gx < st.goal.x + st.goal.w; gx += 18) {
        ctx.beginPath(); ctx.moveTo(gx, st.goal.y); ctx.lineTo(gx, st.goal.y + st.goal.h); ctx.stroke();
      }
      for (let gy = st.goal.y + 22; gy < st.goal.y + st.goal.h; gy += 22) {
        ctx.beginPath(); ctx.moveTo(st.goal.x, gy); ctx.lineTo(st.goal.x + st.goal.w, gy); ctx.stroke();
      }
      ctx.strokeStyle = '#FFD166'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(st.goal.x, st.goal.y + st.goal.h);
      ctx.lineTo(st.goal.x, st.goal.y);
      ctx.lineTo(st.goal.x + st.goal.w, st.goal.y);
      ctx.lineTo(st.goal.x + st.goal.w, st.goal.y + st.goal.h);
      ctx.stroke();
      ctx.fillStyle = '#FFD166'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('💎 GOAL', st.goal.x + st.goal.w / 2, st.goal.y - 12);
      ctx.restore();

      // Animated Moon-Pebble Goalie
      if (st.goalie) {
        G.CanvasArt.drawMoonPebble(ctx, st.goalie.x, goalieY, '#F4B8D2', tNow, scored, 1.5);
      }

      // Aim Preview Arc
      if (!ball.flying && !scored) {
        const v = getLaunchVel();
        for (let i = 1; i <= 16; i++) {
          const t = i * 0.085;
          const px = ball.x + v.vx * t;
          const py = ball.y + v.vy * t + 0.5 * gravity * t * t;
          if (py > 400 || px > W) break;
          ctx.fillStyle = `rgba(255, 224, 102, ${Math.max(0.2, 1 - i * 0.05)})`;
          ctx.beginPath(); ctx.arc(px, py, Math.max(3, 6.5 - i * 0.2), 0, Math.PI * 2); ctx.fill();
        }
      }

      // Ball trail
      ball.trail.forEach((pt, idx) => {
        ctx.fillStyle = `rgba(123, 223, 242, ${(idx / ball.trail.length) * 0.65})`;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, 6, 0, Math.PI * 2); ctx.fill();
      });

      // Spinning Moon-Orb Soccer Ball
      ctx.save();
      ctx.translate(ball.x, ball.y);
      ctx.rotate(ball.rot);
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 3.5; ctx.strokeStyle = '#2B241D'; ctx.stroke();
      ctx.fillStyle = '#2B241D';
      ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5;
        ctx.beginPath(); ctx.arc(Math.cos(a) * 12, Math.sin(a) * 12, 3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      G.CanvasArt.updateAndDrawParticles(ctx, particles, dt);
      rafId = requestAnimationFrame(loop);
    }

    rafId = requestAnimationFrame(loop);
  }

  function completeMoon() {
    cleanup();
    phase = 'celebrate';
    const firstTime = !slot.completed.moon;
    slot.completed.moon = true;
    slot.bolts += firstTime ? 50 : 20;
    if (!slot.facts.includes('moon')) slot.facts.push('moon');
    slot.beacons = G.countBeacons(slot);
    G.saveStore();
    G.Audio.fanfare();

    const fact = G.FACTS.moon;
    root.innerHTML = `
      <div class="screen-shell moon-bg storybook-bg">
        ${G.renderTopBar('Moon Complete!', { showMap: true })}
        <main class="planet-body" style="justify-content:center; align-items:center;">
          <section class="puzzle-card celebrate-card">
            <div style="font-size:2.6rem;">🌙💎🎵⚽</div>
            <h1 style="font-size:1.75rem; font-weight:900;">Moon Beacon Lit, Captain ${pilot.name}!</h1>
            <p style="font-weight:700; color:var(--ink-soft);">The Moon-Pebbles are dancing and cheering for your awesome free kick!</p>
            <div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center;">
              <span class="stat-pill">💫 Unlocked: Moon Turbo Boosters!</span>
              <span class="stat-pill">🌙 Moon Choir Sticker!</span>
              <span class="stat-pill">⭐ +${firstTime ? 50 : 20} Star Bolts!</span>
            </div>
            <div class="fact-card" style="width:100%; text-align:left; background:#FFF9E4;">
              <strong>📘 Space Fact: ${fact.headline}</strong>
              <p style="font-size:0.94rem;">${fact.fact}</p>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center;">
              <button type="button" class="btn btn-primary" id="moon-hangar-btn">🔧 Equip Turbo Boosters</button>
              <button type="button" class="btn btn-go" id="moon-next-btn" style="font-size:1.1rem;">🚀 Next: Flight to Mars!</button>
            </div>
          </section>
        </main>
      </div>
    `;
    G.bindTopBar(root);
    root.querySelector('#moon-hangar-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('hangar'); });
    root.querySelector('#moon-next-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('flight2'); });
  }

  startChoir();
};
