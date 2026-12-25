// ============================================================
// Screen 5: The Moon — "Musical Crater Choir & Low-Gravity Kick"
// ============================================================

window.G = window.G || {};
G.Screens = G.Screens || {};

G.Screens.moon = function (root) {
  const pilot = G.getPilot();
  const copilot = G.getCopilot();
  const slot = G.getSlot();

  let phase = 'choir'; // 'choir' | 'soccer' | 'celebrate'
  let rafId = null;

  function cleanup() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }
  G.registerCleanup(cleanup);

  // ---- PUZZLE 1: MUSICAL CRATER ECHO (Bear's Music Class) ----
  const crystals = [
    { id: 0, name: 'Coral Do', note: '♪ Do', color: '#FF758F', shape: '◆' },
    { id: 1, name: 'Sunny Re', note: '♫ Re', color: '#FFD166', shape: '★' },
    { id: 2, name: 'Mint Mi', note: '♪ Mi', color: '#67D59C', shape: '▲' },
    { id: 3, name: 'Sky Sol', note: '♫ Sol', color: '#7BDFF2', shape: '●' }
  ];
  const choirRounds = [
    [0, 1, 2],
    [1, 3, 2, 0],
    [0, 2, 3, 1, 3]
  ];
  let choirRound = 0;
  let choirInput = [];
  let isPlayingDemo = false;
  let pebblesJumping = false;
  let choirMsg = `Teach the Moon-Pebbles a happy tune! Watch & listen, then tap the crystals in order!`;

  function renderChoir() {
    const seq = choirRounds[choirRound];
    root.innerHTML = `
      <div class="planet-screen moon-bg storybook-bg">
        ${G.renderTopBar('The Moon — Crater Choir', { showMap: true })}
        <main class="planet-body">
          <section class="puzzle-card">
            <div class="puzzle-header">
              <div>
                <h1 style="font-size:1.5rem; font-weight:900;">🌙 Moon Music Class (${choirRound + 1} of ${choirRounds.length})</h1>
                <p style="font-weight:700; color:var(--ink-soft);">Tap the glowing Moon-Crystals in the same musical order!</p>
              </div>
              <div class="step-pills">
                <span class="step-pill active">1. 🎵 Crater Choir</span>
                <span class="step-pill">2. ⚽ Moon Free Kick</span>
              </div>
            </div>

            <div class="moon-choir-stage">
              <div style="display:flex; align-items:center; justify-content:space-between; width:100%; padding:0 8px;">
                <span style="background:#FFF9E6; border:2.5px solid var(--ink); border-radius:999px; padding:4px 12px; font-weight:900; font-size:0.88rem;">
                  Notes: ${choirInput.length} / ${seq.length}
                </span>
                <button type="button" class="btn btn-sky" id="hear-again-btn" style="padding:8px 16px; font-size:0.94rem;">
                  🔊 Hear Again
                </button>
              </div>

              <div class="pebbles-row" aria-hidden="true">
                ${G.Art.moonPebbleSVG('#B8B5E8', 66, pebblesJumping)}
                ${G.Art.moonPebbleSVG('#A3D9D3', 74, pebblesJumping)}
                ${G.Art.moonPebbleSVG('#F4B8D2', 66, pebblesJumping)}
              </div>

              <div class="crystal-row" role="group" aria-label="Musical Moon Crystals">
                ${crystals.map(c => `
                  <button type="button" class="crystal-btn" data-crystal="${c.id}" id="crystal-${c.id}" style="background:${c.color};">
                    <span style="font-size:1.9rem;">${c.shape}</span>
                    <span>${c.note}</span>
                  </button>
                `).join('')}
              </div>
            </div>

            <div class="copilot-bar" style="max-width:none;">
              <button type="button" class="copilot-avatar-btn ${copilot.id}" id="moon-hint-btn" aria-label="Ask Copilot ${copilot.name} for a hint">
                ${G.Art.astronautSVG(copilot.id, { size: 62, mood: pebblesJumping ? 'cheer' : 'happy' })}
              </button>
              <div class="copilot-text-wrap">
                <div class="copilot-name">Copilot ${copilot.name} — Tap me for a hint!</div>
                <p class="copilot-msg" id="choir-msg">${choirMsg}</p>
              </div>
            </div>
          </section>
        </main>
      </div>
    `;

    G.bindTopBar(root);

    root.querySelector('#hear-again-btn').addEventListener('click', () => {
      if (!isPlayingDemo) playSequence();
    });

    root.querySelector('#moon-hint-btn').addEventListener('click', () => {
      G.Audio.tap();
      choirMsg = pilot.copilotLines.moonHint1;
      const msgEl = root.querySelector('#choir-msg');
      if (msgEl) msgEl.textContent = choirMsg;
      if (!isPlayingDemo) playSequence();
    });

    root.querySelectorAll('[data-crystal]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (isPlayingDemo) return;
        const idx = Number(btn.getAttribute('data-crystal'));
        flashCrystal(idx);
        G.Audio.crystal(idx);
        const expected = seq[choirInput.length];
        if (idx === expected) {
          choirInput.push(idx);
          if (choirInput.length === seq.length) {
            // Round cleared!
            isPlayingDemo = true;
            pebblesJumping = true;
            choirMsg = choirRound < choirRounds.length - 1
              ? 'Woohoo!! The Moon-Pebbles love that song! Get ready for the next tune!'
              : 'AMAZING! The Moon-Pebbles learned music! Now let’s kick the Moon-Orb into the Beacon Goal!';
            renderChoir();
            G.Audio.fanfare();
            setTimeout(() => {
              pebblesJumping = false;
              isPlayingDemo = false;
              if (choirRound < choirRounds.length - 1) {
                choirRound++;
                choirInput = [];
                choirMsg = `Awesome! Here comes Song #${choirRound + 1}!`;
                renderChoir();
                playSequence();
              } else {
                phase = 'soccer';
                startSoccer();
              }
            }, 1350);
          } else {
            // Update counter quietly without full re-render flicker
            const pill = root.querySelector('.moon-choir-stage span');
            if (pill) pill.textContent = `Notes: ${choirInput.length} / ${seq.length}`;
          }
        } else {
          G.Audio.gentleOops();
          choirInput = [];
          choirMsg = 'Hehe, close one! Listen again — you’ve got this!';
          const msgEl = root.querySelector('#choir-msg');
          if (msgEl) msgEl.textContent = choirMsg;
          const pill = root.querySelector('.moon-choir-stage span');
          if (pill) pill.textContent = `Notes: 0 / ${seq.length}`;
          setTimeout(() => playSequence(), 550);
        }
      });
    });
  }

  function flashCrystal(idx) {
    const el = root.querySelector(`#crystal-${idx}`);
    if (!el) return;
    el.classList.add('lit');
    setTimeout(() => el.classList.remove('lit'), 320);
  }

  function playSequence() {
    const seq = choirRounds[choirRound];
    isPlayingDemo = true;
    choirInput = [];
    seq.forEach((cIdx, step) => {
      setTimeout(() => {
        if (phase !== 'choir') return;
        flashCrystal(cIdx);
        G.Audio.crystal(cIdx);
      }, 360 + step * 520);
    });
    setTimeout(() => {
      isPlayingDemo = false;
    }, 450 + seq.length * 520);
  }

  // ---- PUZZLE 2: LOW-GRAVITY FREE KICK (Rory's Soccer Skills) ----
  let soccerStage = 0; // 0 = crater lob, 1 = bouncy moon-rock trick shot / goalie!
  let soccerMsg = `Pull back on the Moon-Orb (or slide Aim & tap KICK!) to float a low-gravity shot into the goal!`;

  function startSoccer() {
    cleanup();
    const W = 880, H = 495;
    const gravity = 240; // Low Moon gravity! Floaty & fun!

    const stages = [
      {
        title: 'Shot 1 of 2: Crater Rainbow Lob!',
        ballStart: { x: 145, y: 382 },
        mound: { x: 430, y: 392, rx: 82, ry: 68 },
        bumper: { x: 485, y: 155, r: 34 },
        goal: { x: 720, y: 270, w: 92, h: 122 },
        goalie: null,
        defaultAngle: 46,
        defaultPower: 72
      },
      {
        title: 'Shot 2 of 2: Curl Past the Moon-Pebble Goalie!',
        ballStart: { x: 135, y: 382 },
        mound: { x: 350, y: 398, rx: 65, ry: 45 },
        bumper: { x: 520, y: 130, r: 38 },
        goal: { x: 730, y: 255, w: 94, h: 136 },
        goalie: { x: 675, baseY: 315, amp: 52, r: 26, speed: 2.0 },
        defaultAngle: 52,
        defaultPower: 78
      }
    ];

    const st = stages[soccerStage];
    let aimAngle = st.defaultAngle; // degrees upward-right (15..78)
    let aimPower = st.defaultPower; // 35..100
    let ball = { x: st.ballStart.x, y: st.ballStart.y, vx: 0, vy: 0, flying: false, trail: [] };
    let scored = false;
    let dragging = false;
    let tNow = 0;
    let particles = [];

    root.innerHTML = `
      <div class="planet-screen moon-bg storybook-bg">
        ${G.renderTopBar('The Moon — Low-Gravity Soccer', { showMap: true })}
        <main class="planet-body">
          <section class="puzzle-card">
            <div class="puzzle-header">
              <div>
                <h1 style="font-size:1.45rem; font-weight:900;">⚽ ${st.title}</h1>
                <p style="font-weight:700; color:var(--ink-soft);">Drag back on the glowing ball — OR use the aim controls below!</p>
              </div>
              <div class="step-pills">
                <span class="step-pill done">✓ 1. Crater Choir</span>
                <span class="step-pill active">2. ⚽ Moon Free Kick</span>
              </div>
            </div>

            <div class="soccer-canvas-wrap">
              <canvas id="moon-soccer-canvas" width="${W}" height="${H}" aria-label="Low-gravity Moon soccer field"></canvas>

              <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:12px; width:100%;">
                <label style="display:flex; align-items:center; gap:8px; font-weight:800; background:#FFF9E6; border:2.5px solid var(--ink); border-radius:999px; padding:6px 14px;">
                  📐 Angle
                  <input id="aim-angle" type="range" min="18" max="76" value="${aimAngle}" style="width:110px;">
                </label>
                <label style="display:flex; align-items:center; gap:8px; font-weight:800; background:#FFF9E6; border:2.5px solid var(--ink); border-radius:999px; padding:6px 14px;">
                  💨 Power
                  <input id="aim-power" type="range" min="40" max="100" value="${aimPower}" style="width:110px;">
                </label>
                <button type="button" class="btn btn-go" id="kick-btn" style="font-size:1.12rem; padding:10px 26px;">
                  ⚽ KICK!
                </button>
                <button type="button" class="btn btn-soft" id="reset-ball-btn">↺ Reset Ball</button>
              </div>
            </div>

            <div class="copilot-bar" style="max-width:none;">
              <button type="button" class="copilot-avatar-btn ${copilot.id}" id="soccer-hint-btn" aria-label="Ask Copilot ${copilot.name} for a hint">
                ${G.Art.astronautSVG(copilot.id, { size: 62, mood: scored ? 'cheer' : 'happy' })}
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
      ball = { x: st.ballStart.x, y: st.ballStart.y, vx: 0, vy: 0, flying: false, trail: [] };
    }

    function kickBall() {
      if (ball.flying || scored) return;
      const v = getLaunchVel();
      ball.vx = v.vx;
      ball.vy = v.vy;
      ball.flying = true;
      ball.trail = [];
      G.Audio.kick();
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

    // Pointer slingshot drag on canvas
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
      if (Math.hypot(pt.x - ball.x, pt.y - ball.y) < 110) {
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
        const deg = Math.max(18, Math.min(76, Math.round((Math.atan2(-dy, dx) * 180) / Math.PI)));
        const pwr = Math.max(40, Math.min(100, Math.round(Math.hypot(dx, dy) * 0.72)));
        aimAngle = deg;
        aimPower = pwr;
        angleInput.value = aimAngle;
        powerInput.value = aimPower;
      }
    });
    canvas.addEventListener('pointerup', () => {
      if (!dragging) return;
      dragging = false;
      kickBall();
    });

    function spawnConfetti(x, y) {
      const cols = ['#FFD166', '#FF6B6B', '#67D59C', '#7BDFF2', '#F4B8D2'];
      for (let i = 0; i < 36; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 80 + Math.random() * 240;
        particles.push({
          x, y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 80,
          r: 4 + Math.random() * 5,
          color: cols[i % cols.length],
          life: 1.4
        });
      }
    }

    let lastTs = performance.now();
    function loop(ts) {
      const dt = Math.min(0.035, (ts - lastTs) / 1000);
      lastTs = ts;
      tNow += dt;

      // Update goalie
      const goalieY = st.goalie ? st.goalie.baseY + Math.sin(tNow * st.goalie.speed) * st.goalie.amp : 0;

      // Update ball
      if (ball.flying && !scored) {
        ball.vy += gravity * dt;
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;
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
          ball.vx = (ball.vx - 2 * dot * nx) * 0.95 + 40;
          ball.vy = (ball.vy - 2 * dot * ny) * 0.95;
          G.Audio.boing();
        }

        // Crater mound collision
        const mx = (ball.x - st.mound.x) / st.mound.rx;
        const my = (ball.y - st.mound.y) / st.mound.ry;
        if (mx * mx + my * my < 1.05 && ball.y < st.mound.y + 10) {
          ball.vy = -Math.abs(ball.vy) * 0.65 - 60;
          ball.vx *= 0.85;
          ball.y -= 10;
          G.Audio.boing();
        }

        // Moon-Pebble goalie gentle bounce
        if (st.goalie) {
          const dg = Math.hypot(ball.x - st.goalie.x, ball.y - goalieY);
          if (dg < st.goalie.r + 16) {
            ball.vx = -Math.abs(ball.vx) * 0.6;
            ball.vy = -120;
            G.Audio.boing();
            soccerMsg = 'Hehe! The Moon-Pebble goalie blocked it! Try curving higher or bouncing off the Moon-Rock!';
            const el = root.querySelector('#soccer-msg');
            if (el) el.textContent = soccerMsg;
          }
        }

        // Goal check!
        if (
          ball.x > st.goal.x &&
          ball.x < st.goal.x + st.goal.w &&
          ball.y > st.goal.y &&
          ball.y < st.goal.y + st.goal.h
        ) {
          scored = true;
          ball.flying = false;
          G.Audio.fanfare();
          spawnConfetti(st.goal.x + 36, st.goal.y + 50);
          soccerMsg = pilot.id === 'rory'
            ? 'GOLAZO!! Curved right into the top corner like Lamine Yamal!!'
            : 'GOOOAL!! Awesome low-gravity curve, Captain Bear!!';
          const el = root.querySelector('#soccer-msg');
          if (el) el.textContent = soccerMsg;

          setTimeout(() => {
            if (soccerStage < stages.length - 1) {
              soccerStage++;
              soccerMsg = 'Nice shot! Now try curving past the playful Moon-Pebble goalie!';
              startSoccer();
            } else {
              completeMoon();
            }
          }, 1550);
        }

        // Out of bounds / floor settle -> gentle auto-reset
        if (ball.y > 410 || ball.x > W + 30 || ball.x < -30) {
          if (ball.y > 410 && Math.abs(ball.vy) > 90 && ball.x < W - 20) {
            ball.y = 408;
            ball.vy = -ball.vy * 0.55;
            ball.vx *= 0.8;
            G.Audio.boing();
          } else {
            resetBall();
          }
        }
      }

      // Update confetti
      particles.forEach(p => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 260 * dt;
        p.life -= dt;
      });
      particles = particles.filter(p => p.life > 0);

      // ---- DRAW STORYBOOK MOON SCENE ----
      const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
      skyGrad.addColorStop(0, '#222752');
      skyGrad.addColorStop(0.7, '#4B4C85');
      skyGrad.addColorStop(1, '#7974A8');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, H);

      // Soft stars
      ctx.fillStyle = '#FFF9D6';
      for (let i = 0; i < 24; i++) {
        const sx = (i * 173) % W;
        const sy = (i * 67) % 240;
        ctx.beginPath();
        ctx.arc(sx, sy, (i % 3) + 1.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Smiling painterly Earth in background
      ctx.save();
      ctx.beginPath();
      ctx.arc(140, 100, 48, 0, Math.PI * 2);
      ctx.fillStyle = '#5BB6E5';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#2B241D';
      ctx.stroke();
      ctx.fillStyle = '#75C97B';
      ctx.beginPath();
      ctx.ellipse(125, 92, 18, 13, 0.3, 0, Math.PI * 2);
      ctx.ellipse(158, 112, 15, 11, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Moon ground
      ctx.fillStyle = '#C8C2DA';
      ctx.fillRect(0, 392, W, H - 392);
      ctx.strokeStyle = '#2B241D';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 392);
      ctx.lineTo(W, 392);
      ctx.stroke();

      // Crater Mound
      ctx.save();
      ctx.fillStyle = '#B2AAC9';
      ctx.beginPath();
      ctx.ellipse(st.mound.x, st.mound.y, st.mound.rx, st.mound.ry, 0, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#2B241D';
      ctx.stroke();
      ctx.restore();

      // Bouncy Moon-Rock Bumper
      ctx.save();
      ctx.fillStyle = '#FFD166';
      ctx.beginPath();
      ctx.arc(st.bumper.x, st.bumper.y, st.bumper.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#2B241D';
      ctx.stroke();
      ctx.fillStyle = '#2B241D';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('BOUNCE!', st.bumper.x, st.bumper.y + 5);
      ctx.restore();

      // Beacon Goal Net
      ctx.save();
      ctx.fillStyle = 'rgba(123, 223, 242, 0.25)';
      ctx.fillRect(st.goal.x, st.goal.y, st.goal.w, st.goal.h);
      ctx.strokeStyle = '#FFFDF5';
      ctx.lineWidth = 2;
      for (let gx = st.goal.x + 18; gx < st.goal.x + st.goal.w; gx += 18) {
        ctx.beginPath();
        ctx.moveTo(gx, st.goal.y);
        ctx.lineTo(gx, st.goal.y + st.goal.h);
        ctx.stroke();
      }
      for (let gy = st.goal.y + 22; gy < st.goal.y + st.goal.h; gy += 22) {
        ctx.beginPath();
        ctx.moveTo(st.goal.x, gy);
        ctx.lineTo(st.goal.x + st.goal.w, gy);
        ctx.stroke();
      }
      // Goal frame
      ctx.strokeStyle = '#FFD166';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(st.goal.x, st.goal.y + st.goal.h);
      ctx.lineTo(st.goal.x, st.goal.y);
      ctx.lineTo(st.goal.x + st.goal.w, st.goal.y);
      ctx.lineTo(st.goal.x + st.goal.w, st.goal.y + st.goal.h);
      ctx.stroke();
      ctx.fillStyle = '#FFD166';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('💎 GOAL', st.goal.x + st.goal.w / 2, st.goal.y - 14);
      ctx.restore();

      // Playful Moon-Pebble Goalie (Stage 2)
      if (st.goalie) {
        ctx.save();
        ctx.fillStyle = '#F4B8D2';
        ctx.beginPath();
        ctx.arc(st.goalie.x, goalieY, st.goalie.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = '#2B241D';
        ctx.stroke();
        ctx.fillStyle = '#2B241D';
        ctx.beginPath();
        ctx.arc(st.goalie.x - 8, goalieY - 4, 3.5, 0, Math.PI * 2);
        ctx.arc(st.goalie.x + 8, goalieY - 4, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(st.goalie.x, goalieY + 5, 6, 0.1, Math.PI - 0.1);
        ctx.stroke();
        ctx.restore();
      }

      // Astronaut Kicker silhouette next to ball
      ctx.save();
      ctx.fillStyle = pilot.suitPrimary;
      ctx.strokeStyle = '#2B241D';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(62, 336, 40, 48, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FAF6EE';
      ctx.beginPath();
      ctx.arc(82, 318, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#C4EEFF';
      ctx.beginPath();
      ctx.arc(86, 318, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Dotted Low-Gravity Aim Preview Arc
      if (!ball.flying && !scored) {
        const v = getLaunchVel();
        ctx.save();
        for (let i = 1; i <= 16; i++) {
          const t = i * 0.085;
          const px = ball.x + v.vx * t;
          const py = ball.y + v.vy * t + 0.5 * gravity * t * t;
          if (py > 400 || px > W) break;
          ctx.fillStyle = `rgba(255, 224, 102, ${Math.max(0.2, 1 - i * 0.05)})`;
          ctx.beginPath();
          ctx.arc(px, py, Math.max(3, 6.5 - i * 0.2), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Ball trail
      ball.trail.forEach((pt, idx) => {
        ctx.fillStyle = `rgba(123, 223, 242, ${(idx / ball.trail.length) * 0.6})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 6, 0, Math.PI * 2);
        ctx.fill();
      });

      // Glowing Moon-Orb Soccer Ball
      ctx.save();
      ctx.translate(ball.x, ball.y);
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#2B241D';
      ctx.stroke();
      // Pentagon pattern
      ctx.fillStyle = '#2B241D';
      ctx.beginPath();
      ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Confetti
      particles.forEach(p => {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });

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
    slot.beacons = [slot.completed.moon, slot.completed.mars, slot.completed.belt].filter(Boolean).length;
    G.saveStore();
    G.Audio.fanfare();

    const fact = G.FACTS.moon;
    root.innerHTML = `
      <div class="planet-screen moon-bg storybook-bg">
        ${G.renderTopBar('The Moon — Mission Complete!', { showMap: true })}
        <main class="planet-body" style="justify-content:center; align-items:center;">
          <section class="puzzle-card" style="max-width:740px; text-align:center; align-items:center;">
            <div style="font-size:3rem;">🌙💎🎵⚽</div>
            <h1 style="font-size:1.85rem; font-weight:900;">Moon Beacon Lit, Captain ${pilot.name}!</h1>
            <p style="font-size:1.08rem; font-weight:700; color:var(--ink-soft);">
              The Moon-Pebbles are dancing and cheering for your awesome free kick!
            </p>

            <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center;">
              <span class="stat-pill">💫 Unlocked: Moon Turbo Boosters!</span>
              <span class="stat-pill">🌙 Unlocked: Moon Choir Sticker!</span>
              <span class="stat-pill">⭐ +${firstTime ? 50 : 20} Star Bolts!</span>
            </div>

            <div class="fact-card" style="width:100%; text-align:left; background:#FFF9E4;">
              <strong style="font-size:1.05rem;">📘 Space Fact Unlocked: ${fact.headline}</strong>
              <p>${fact.fact}</p>
            </div>

            <div style="display:flex; flex-wrap:wrap; gap:12px; justify-content:center; margin-top:6px;">
              <button type="button" class="btn btn-primary" id="moon-hangar-btn">🔧 Equip Turbo Boosters</button>
              <button type="button" class="btn btn-go" id="moon-next-btn" style="font-size:1.12rem;">🚀 Next: Flight to Mars!</button>
            </div>
          </section>
        </main>
      </div>
    `;
    G.bindTopBar(root);
    root.querySelector('#moon-hangar-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('hangar'); });
    root.querySelector('#moon-next-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('flight2'); });
  }

  renderChoir();
  playSequence();
};
