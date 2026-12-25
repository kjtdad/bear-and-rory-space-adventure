// ============================================================
// Screen 5: The Moon — Upgraded Dynamic Controls & Challenge!
//   Puzzle 1: 5-Crystal Swipe Xylophone Choir (4 -> 5 -> 6 Notes!)
//   Puzzle 2: Direct Pull-Back Slingshot Soccer + Wind + Diving Goalie!
//   Includes 3-Consecutive-Fail Copilot Help Reminder!
// ============================================================

window.G = window.G || {};
G.Screens = G.Screens || {};

G.Screens.moon = function (root) {
  const pilot = G.getPilot();
  const copilot = G.getCopilot();
  const slot = G.getSlot();

  let phase = 'choir';
  let rafId = null;
  function cleanup() { if (rafId) { cancelAnimationFrame(rafId); rafId = null; } }
  G.registerCleanup(cleanup);

  // ---- PUZZLE 1: 5-CRYSTAL SWIPE XYLOPHONE CHOIR (4 -> 5 -> 6 NOTES!) ----
  const songPacks = [
    { name: 'Twinkle Crater Melody', rounds: [[0, 2, 4, 2], [1, 3, 4, 2, 0], [0, 1, 3, 4, 2, 4]] },
    { name: 'Moon Bounce Jam',       rounds: [[4, 2, 3, 1], [0, 3, 2, 4, 1], [2, 4, 3, 1, 0, 3]] },
    { name: 'Starlight Lullaby',     rounds: [[3, 1, 2, 4], [4, 3, 1, 2, 0], [1, 4, 2, 3, 0, 4]] }
  ];
  const chosenSongPack = songPacks[G.pickVariant('moon_choir', songPacks.length)];

  const crystals = [
    { id: 0, note: '♪ Do', color: '#FF758F', x: 220, y: 382, glow: 0, hintNum: '' },
    { id: 1, note: '♫ Re', color: '#FFD166', x: 330, y: 392, glow: 0, hintNum: '' },
    { id: 2, note: '♪ Mi', color: '#67D59C', x: 440, y: 396, glow: 0, hintNum: '' },
    { id: 3, note: '♫ Sol', color: '#7BDFF2', x: 550, y: 392, glow: 0, hintNum: '' },
    { id: 4, note: '★ La', color: '#C77DFF', x: 660, y: 382, glow: 0, hintNum: '' }
  ];

  const choirRounds = chosenSongPack.rounds;
  let choirRound = 0, choirInput = [], isPlayingDemo = false, pebblesExcited = false;
  let choirMistakes = 0, showHintNums = false;
  let choirMsg = `5-Crystal Choir (${chosenSongPack.name})! Watch & listen, then tap or swipe across the crystals!`;

  function startChoir() {
    cleanup();
    const W = 880, H = 495;
    let tNow = 0, particles = [], swiping = false, lastSwiped = -1;

    root.innerHTML = `
      <div class="screen-shell moon-bg storybook-bg">
        ${G.renderTopBar('The Moon', { showMap: true })}
        <main class="planet-body">
          <section class="puzzle-card">
            <div class="puzzle-header">
              <h1 id="choir-title" style="font-size:1.25rem; font-weight:900;">🌙 ${chosenSongPack.name} — Round ${choirRound + 1}/${choirRounds.length}</h1>
              <div class="step-pills">
                <span class="step-pill active">1. 🎵 5-Crystal Choir</span>
                <span class="step-pill">2. ⚽ Slingshot Soccer</span>
              </div>
            </div>

            <div class="canvas-stage-flex">
              <canvas id="moon-choir-canvas" class="planet-canvas" width="${W}" height="${H}" aria-label="Animated 5-Crystal Moon Xylophone Choir"></canvas>
            </div>

            <div class="controls-strip">
              ${crystals.map(c => `<button type="button" class="btn" id="crystal-${c.id}" data-crystal="${c.id}" style="background:${c.color}; padding:6px 12px; font-size:0.86rem;">${c.note}</button>`).join('')}
              <span class="stat-pill" id="choir-progress">Notes: 0 / ${choirRounds[choirRound].length}</span>
              <button type="button" class="btn btn-sky" id="hear-again-btn" style="padding:6px 12px; font-size:0.86rem;">🔊 Replay</button>
            </div>

            <div class="copilot-bar">
              <button type="button" class="copilot-avatar-btn ${copilot.id}" id="moon-hint-btn" aria-label="Ask Copilot ${copilot.name} for help">
                ${G.Art.astronautSVG(copilot.id, { size: 50, mood: 'happy' })}
              </button>
              <div class="copilot-text-wrap">
                <div class="copilot-name">Copilot ${copilot.name} — Tap for help!</div>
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
    const failTracker = G.createFailTracker({ btnSelector: '#moon-hint-btn', msgSelector: '#choir-msg' });

    function updateChoirUI() {
      if (msgEl) msgEl.textContent = choirMsg;
      if (progEl) progEl.textContent = `Notes: ${choirInput.length} / ${choirRounds[choirRound].length}`;
      if (titleEl) titleEl.textContent = `🌙 ${chosenSongPack.name} — Round ${choirRound + 1}/${choirRounds.length}${choirRound === 2 ? ' ⚡ FAST!' : ''}`;
    }

    function triggerCrystalVisual(idx) {
      const c = crystals[idx];
      c.glow = 1.0;
      G.Audio.crystal(idx);
      G.CanvasArt.spawnBurst(particles, c.x, c.y - 45, { count: 9, colors: [c.color, '#FFFDF5', '#FFE066'], symbol: ['♪', '♫', '★'], minSpd: 45, maxSpd: 130, upBias: 110, gravity: 65 });
    }

    function playSequence(slowHint = false) {
      const seq = choirRounds[choirRound];
      isPlayingDemo = true;
      choirInput = [];
      crystals.forEach(c => { c.hintNum = ''; });
      const tempo = slowHint ? 660 : (choirRound === 2 ? 410 : 500);
      updateChoirUI();
      seq.forEach((cIdx, step) => {
        setTimeout(() => {
          if (phase !== 'choir') return;
          if (slowHint || showHintNums) crystals[cIdx].hintNum = String(step + 1);
          triggerCrystalVisual(cIdx);
        }, 360 + step * tempo);
      });
      setTimeout(() => { isPlayingDemo = false; }, 450 + seq.length * tempo);
    }

    function handleCrystalTap(idx) {
      if (isPlayingDemo || phase !== 'choir') return;
      triggerCrystalVisual(idx);
      const seq = choirRounds[choirRound];
      if (idx === seq[choirInput.length]) {
        choirInput.push(idx);
        updateChoirUI();
        if (choirInput.length === seq.length) {
          failTracker.reset();
          showHintNums = false;
          isPlayingDemo = true;
          pebblesExcited = true;
          G.Audio.fanfare();
          G.CanvasArt.spawnBurst(particles, W / 2, 240, { count: 40, symbol: ['♪', '♫', '★', '✨'], upBias: 90, gravity: 140 });
          choirMsg = choirRound < choirRounds.length - 1
            ? (choirRound === 1 ? 'WOOHOO!! Get ready for the FAST 6-note Encore!!' : 'Awesome harmony!! Next melody coming up!')
            : `AMAZING! ${choirMistakes === 0 ? 'PERFECT 3-STAR STREAK (+15 Bonus Bolts)!' : 'The Moon-Pebbles learned music!'} Now: Slingshot Soccer!`;
          if (choirRound === choirRounds.length - 1 && choirMistakes === 0) slot.bolts += 15;
          updateChoirUI();
          setTimeout(() => {
            pebblesExcited = false; isPlayingDemo = false;
            if (choirRound < choirRounds.length - 1) {
              choirRound++; choirInput = [];
              choirMsg = choirRound === 2 ? '⚡ Fast Encore Round (6 notes)! Listen closely!' : `Round ${choirRound + 1} (5 notes)! Watch & listen!`;
              updateChoirUI(); playSequence(false);
            } else {
              phase = 'soccer'; startSoccer();
            }
          }, 1450);
        }
      } else {
        G.Audio.gentleOops();
        choirMistakes++;
        choirInput = [];
        const fCount = failTracker.fail();
        if (fCount < 3) {
          choirMsg = 'Almost! Listen to the melody again — you’ve got this!';
          updateChoirUI();
        }
        setTimeout(() => playSequence(showHintNums), 650);
      }
    }

    function hitCrystalAt(e) {
      const r = canvas.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * W, py = ((e.clientY - r.top) / r.height) * H;
      for (const c of crystals) {
        if (Math.hypot(px - c.x, py - (c.y - 24)) < 50) return c.id;
      }
      return -1;
    }

    // Tap OR swipe across crystals like a xylophone!
    canvas.addEventListener('pointerdown', e => {
      swiping = true; lastSwiped = -1;
      const id = hitCrystalAt(e);
      if (id >= 0) { lastSwiped = id; handleCrystalTap(id); }
    });
    canvas.addEventListener('pointermove', e => {
      if (!swiping) return;
      const id = hitCrystalAt(e);
      if (id >= 0 && id !== lastSwiped) { lastSwiped = id; handleCrystalTap(id); }
    });
    canvas.addEventListener('pointerup', () => { swiping = false; lastSwiped = -1; });

    root.querySelectorAll('[data-crystal]').forEach(btn => btn.addEventListener('click', () => handleCrystalTap(Number(btn.getAttribute('data-crystal')))));
    root.querySelector('#hear-again-btn').addEventListener('click', () => { if (!isPlayingDemo) playSequence(showHintNums); });
    root.querySelector('#moon-hint-btn').addEventListener('click', () => {
      G.Audio.tap();
      failTracker.reset();
      showHintNums = true;
      choirMsg = `Copilot Help ON! I’ll play it slowly and number the glowing crystals for you!`;
      updateChoirUI();
      if (!isPlayingDemo) playSequence(true);
    });

    let lastTs = performance.now();
    function loop(ts) {
      const dt = Math.min(0.035, (ts - lastTs) / 1000); lastTs = ts; tNow += dt;
      crystals.forEach(c => { c.glow = Math.max(0, c.glow - dt * 2.1); });

      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#1B204A'); sky.addColorStop(0.65, '#434582'); sky.addColorStop(1, '#7974A8');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      G.CanvasArt.drawStars(ctx, W, H, tNow, 38, 260);

      // Rotating Painterly Earth
      ctx.save(); ctx.translate(145, 102);
      ctx.fillStyle = 'rgba(110, 193, 228, 0.22)'; ctx.beginPath(); ctx.arc(0, 0, 58, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#53B3E3'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 42, 0, Math.PI * 2); ctx.clip();
      const ed = Math.sin(tNow * 0.4) * 14;
      ctx.fillStyle = '#74C77B';
      ctx.beginPath(); ctx.ellipse(-14 + ed, -8, 20, 13, 0.3, 0, Math.PI * 2); ctx.ellipse(20 + ed, 14, 16, 12, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.restore(); ctx.restore();

      ctx.fillStyle = '#9F97BE';
      ctx.beginPath(); ctx.moveTo(0, 320); ctx.quadraticCurveTo(220, 260, 460, 310); ctx.quadraticCurveTo(680, 350, W, 285); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#C9C2DC'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, 345); ctx.quadraticCurveTo(440, 315, W, 348); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill(); ctx.stroke();

      G.CanvasArt.drawMoonPebble(ctx, 320, 290, '#B8B5E8', tNow, pebblesExcited, 0);
      G.CanvasArt.drawMoonPebble(ctx, 440, 282, '#A3D9D3', tNow, pebblesExcited, 1.1);
      G.CanvasArt.drawMoonPebble(ctx, 560, 290, '#F4B8D2', tNow, pebblesExcited, 2.2);

      G.CanvasArt.drawAstronaut(ctx, pilot.id, 96, 368, { t: tNow, scale: 1.0, facing: 1, cheer: pebblesExcited });
      G.CanvasArt.drawAstronaut(ctx, copilot.id, 784, 368, { t: tNow, scale: 0.96, facing: -1, cheer: pebblesExcited });

      crystals.forEach(c => {
        ctx.save(); ctx.translate(c.x, c.y);
        const s = 1 + c.glow * 0.16; ctx.scale(s, s);
        if (c.glow > 0.05) {
          ctx.fillStyle = c.color; ctx.globalAlpha = c.glow * 0.48;
          ctx.beginPath(); ctx.arc(0, -24, 48 + c.glow * 14, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
        }
        ctx.fillStyle = '#A8A0C2'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(0, 12, 34, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = c.color; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(-23, 10); ctx.lineTo(-18, -38); ctx.lineTo(0, -64); ctx.lineTo(18, -38); ctx.lineTo(23, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2B241D'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(c.note, 0, -12);
        if (c.hintNum) {
          ctx.fillStyle = '#FFFDF5'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(0, -76, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#2B241D'; ctx.font = 'bold 14px sans-serif'; ctx.fillText(c.hintNum, 0, -71);
        }
        ctx.restore();
      });

      G.CanvasArt.updateAndDrawParticles(ctx, particles, dt);
      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);
    playSequence(false);
  }

  // ---- PUZZLE 2: 4-STAGE PULL-BACK SLINGSHOT SOCCER (WIND + DIVING GOALIE + BONUS STAR!) ----
  const soccerPacks = [
    [
      { title: 'Slingshot Shot 1/4: Training Crater Lob!', ballStart: { x: 165, y: 382 }, mound: { x: 430, y: 392, rx: 78, ry: 66 }, bumper: { x: 495, y: 145, r: 34 }, star: { x: 430, y: 215 }, goal: { x: 725, y: 245, w: 96, h: 132 }, goalie: { x: 682, baseY: 318, amp: 30, r: 21, speed: 1.5 }, windX: -20 },
      { title: 'Slingshot Shot 2/4: Headwind Curve!',      ballStart: { x: 160, y: 382 }, mound: { x: 445, y: 394, rx: 82, ry: 82 }, bumper: { x: 485, y: 130, r: 35 }, star: { x: 455, y: 195 }, goal: { x: 725, y: 245, w: 94, h: 126 }, goalie: { x: 682, baseY: 310, amp: 44, r: 23, speed: 1.9 }, windX: -36 },
      { title: 'Slingshot Shot 3/4: Sky Net Volley!',      ballStart: { x: 155, y: 382 }, mound: { x: 410, y: 395, rx: 85, ry: 64 }, bumper: { x: 535, y: 112, r: 36 }, star: { x: 515, y: 195 }, goal: { x: 718, y: 170, w: 96, h: 126 }, goalie: { x: 668, baseY: 232, amp: 50, r: 24, speed: 2.2 }, windX: -42 },
      { title: 'Slingshot Shot 4/4: Banana-Curve Finals!', ballStart: { x: 150, y: 382 }, mound: { x: 375, y: 396, rx: 72, ry: 78 }, bumper: { x: 520, y: 122, r: 36 }, star: { x: 525, y: 215 }, goal: { x: 732, y: 225, w: 92, h: 130 }, goalie: { x: 678, baseY: 295, amp: 58, r: 25, speed: 2.4 }, windX: -50 }
    ],
    [
      { title: 'Slingshot Shot 1/4: Tailwind Warm-Up!',    ballStart: { x: 160, y: 382 }, mound: { x: 455, y: 395, rx: 72, ry: 76 }, bumper: { x: 345, y: 138, r: 36 }, star: { x: 465, y: 205 }, goal: { x: 725, y: 245, w: 96, h: 132 }, goalie: { x: 682, baseY: 312, amp: 32, r: 21, speed: 1.6 }, windX: 25 },
      { title: 'Slingshot Shot 2/4: High Peak Curve!',     ballStart: { x: 160, y: 382 }, mound: { x: 465, y: 395, rx: 72, ry: 100 }, bumper: { x: 345, y: 135, r: 36 }, star: { x: 465, y: 185 }, goal: { x: 725, y: 245, w: 94, h: 130 }, goalie: { x: 682, baseY: 310, amp: 42, r: 23, speed: 1.9 }, windX: 32 },
      { title: 'Slingshot Shot 3/4: Bouncy Bank Shot!',    ballStart: { x: 150, y: 382 }, mound: { x: 520, y: 394, rx: 78, ry: 90 }, bumper: { x: 430, y: 128, r: 38 }, star: { x: 435, y: 210 }, goal: { x: 725, y: 240, w: 94, h: 130 }, goalie: { x: 678, baseY: 305, amp: 54, r: 24, speed: 2.2 }, windX: 38 },
      { title: 'Slingshot Shot 4/4: Top-Corner Rocket!',   ballStart: { x: 145, y: 382 }, mound: { x: 410, y: 395, rx: 85, ry: 68 }, bumper: { x: 535, y: 112, r: 36 }, star: { x: 515, y: 195 }, goal: { x: 718, y: 165, w: 94, h: 126 }, goalie: { x: 668, baseY: 228, amp: 55, r: 25, speed: 2.4 }, windX: -46 }
    ],
    [
      { title: 'Slingshot Shot 1/4: Long Free Kick!',      ballStart: { x: 145, y: 382 }, mound: { x: 360, y: 396, rx: 74, ry: 66 }, bumper: { x: 530, y: 158, r: 36 }, star: { x: 470, y: 225 }, goal: { x: 735, y: 255, w: 94, h: 128 }, goalie: { x: 690, baseY: 318, amp: 34, r: 21, speed: 1.6 }, windX: -28 },
      { title: 'Slingshot Shot 2/4: Crater Wind Lob!',     ballStart: { x: 160, y: 382 }, mound: { x: 435, y: 392, rx: 80, ry: 78 }, bumper: { x: 495, y: 142, r: 34 }, star: { x: 435, y: 205 }, goal: { x: 725, y: 245, w: 94, h: 126 }, goalie: { x: 682, baseY: 310, amp: 45, r: 23, speed: 2.0 }, windX: 34 },
      { title: 'Slingshot Shot 3/4: Bouncy Bank Shot!',    ballStart: { x: 150, y: 382 }, mound: { x: 520, y: 394, rx: 78, ry: 92 }, bumper: { x: 430, y: 128, r: 38 }, star: { x: 435, y: 210 }, goal: { x: 725, y: 245, w: 94, h: 130 }, goalie: { x: 678, baseY: 308, amp: 54, r: 24, speed: 2.2 }, windX: 38 },
      { title: 'Slingshot Shot 4/4: #19 Champion Kick!',   ballStart: { x: 150, y: 382 }, mound: { x: 380, y: 396, rx: 74, ry: 72 }, bumper: { x: 515, y: 118, r: 36 }, star: { x: 510, y: 200 }, goal: { x: 728, y: 185, w: 92, h: 128 }, goalie: { x: 676, baseY: 250, amp: 56, r: 25, speed: 2.4 }, windX: -48 }
    ]
  ];
  const stages = soccerPacks[G.pickVariant('moon_soccer', soccerPacks.length)];

  let soccerStage = 0;
  let soccerMsg = 'Pull back directly on the glowing Moon-Orb like a slingshot and release to curve it into the goal!';

  function startSoccer() {
    cleanup();
    const W = 880, H = 495, gravity = 240;
    const st = stages[soccerStage];
    let ball = { x: st.ballStart.x, y: st.ballStart.y, vx: 0, vy: 0, rot: 0, flying: false, trail: [] };
    let scored = false, starGot = false, dragging = false, dragPt = null;
    let launchVel = { vx: 0, vy: 0 }, fullSightHint = false;
    let kickAnim = 0, bumperPulse = 0, tNow = 0, particles = [];

    root.innerHTML = `
      <div class="screen-shell moon-bg storybook-bg">
        ${G.renderTopBar('The Moon — Slingshot Soccer', { showMap: true })}
        <main class="planet-body">
          <section class="puzzle-card">
            <div class="puzzle-header">
              <h1 style="font-size:1.25rem; font-weight:900;">⚽ ${st.title}</h1>
              <div class="step-pills">
                <span class="step-pill done">✓ 1. 5-Crystal Choir</span>
                <span class="step-pill active">2. ⚽ Slingshot Soccer</span>
              </div>
            </div>

            <div class="canvas-stage-flex">
              <canvas id="moon-soccer-canvas" class="planet-canvas" width="${W}" height="${H}" aria-label="Pull-back slingshot Moon soccer field"></canvas>
            </div>

            <div class="controls-strip">
              <span class="stat-pill">🌬️ Moon Wind: ${st.windX < 0 ? '⬅️ Headwind' : '➡️ Tailwind'}</span>
              <span class="stat-pill">☝️ Pull back on the ball &amp; let go!</span>
              <button type="button" class="btn btn-soft" id="reset-ball-btn">↺ Reset Ball</button>
            </div>

            <div class="copilot-bar">
              <button type="button" class="copilot-avatar-btn ${copilot.id}" id="soccer-hint-btn" aria-label="Ask Copilot ${copilot.name} for aim help">
                ${G.Art.astronautSVG(copilot.id, { size: 50, mood: 'happy' })}
              </button>
              <div class="copilot-text-wrap">
                <div class="copilot-name">Copilot ${copilot.name} — Tap for Pro Aim Sight!</div>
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
    const msgEl = root.querySelector('#soccer-msg');
    const failTracker = G.createFailTracker({
      btnSelector: '#soccer-hint-btn',
      msgSelector: '#soccer-msg',
      boostLabel: `⚡ ${copilot.name}’s SOCCER POWER BOOST!`,
      onPowerBoost() {
        fullSightHint = true;
        st.goalie.speed = Math.max(0.8, st.goalie.speed * 0.55);
        soccerMsg = `⚡ POWER BOOST!! ${copilot.name} turned on Pro Aim Sight & slowed the goalie down!`;
        if (msgEl) msgEl.textContent = soccerMsg;
      }
    });

    function resetBall(wasMiss = false) {
      ball = { x: st.ballStart.x, y: st.ballStart.y, vx: 0, vy: 0, rot: 0, flying: false, trail: [] };
      if (wasMiss) failTracker.fail();
    }

    root.querySelector('#reset-ball-btn').addEventListener('click', () => { G.Audio.tap(); resetBall(false); });
    root.querySelector('#soccer-hint-btn').addEventListener('click', () => {
      G.Audio.tap();
      failTracker.reset();
      fullSightHint = true;
      soccerMsg = 'Copilot Pro Aim Sight ON! Pull back on the ball to see the full wind-curved flight path!';
      if (msgEl) msgEl.textContent = soccerMsg;
    });

    function canvasPoint(e) {
      const rect = canvas.getBoundingClientRect();
      return { x: ((e.clientX - rect.left) / rect.width) * W, y: ((e.clientY - rect.top) / rect.height) * H };
    }

    canvas.addEventListener('pointerdown', e => {
      if (ball.flying || scored) return;
      const pt = canvasPoint(e);
      if (Math.hypot(pt.x - ball.x, pt.y - ball.y) < 130) {
        dragging = true;
        dragPt = pt;
        canvas.setPointerCapture(e.pointerId);
      }
    });
    canvas.addEventListener('pointermove', e => {
      if (!dragging) return;
      dragPt = canvasPoint(e);
      const dx = ball.x - dragPt.x;
      const dy = ball.y - dragPt.y;
      const pull = Math.min(185, Math.hypot(dx, dy));
      const ang = Math.atan2(dy, dx);
      const spd = 210 + pull * 2.95;
      launchVel = { vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd };
    });
    canvas.addEventListener('pointerup', () => {
      if (!dragging) return;
      dragging = false;
      const pull = dragPt ? Math.hypot(ball.x - dragPt.x, ball.y - dragPt.y) : 0;
      dragPt = null;
      if (pull > 18 && launchVel.vx > 40) {
        ball.vx = launchVel.vx; ball.vy = launchVel.vy; ball.flying = true; ball.trail = []; kickAnim = 1.0;
        G.Audio.kick();
        G.CanvasArt.spawnBurst(particles, ball.x, ball.y, { count: 10, colors: ['#FFFDF5', '#FFE066'], gravity: 90, maxSpd: 120 });
      }
    });

    let lastTs = performance.now();
    function loop(ts) {
      const dt = Math.min(0.035, (ts - lastTs) / 1000); lastTs = ts; tNow += dt;
      kickAnim = Math.max(0, kickAnim - dt * 3.2);
      bumperPulse = Math.max(0, bumperPulse - dt * 3.5);

      // Goalie patrols & subtly tracks incoming ball!
      let goalieY = st.goalie.baseY + Math.sin(tNow * st.goalie.speed) * st.goalie.amp;
      if (ball.flying && ball.x > 460) {
        const clampedTarget = Math.max(st.goalie.baseY - st.goalie.amp, Math.min(st.goalie.baseY + st.goalie.amp, ball.y));
        goalieY = goalieY * 0.65 + clampedTarget * 0.35;
      }

      if (ball.flying && !scored) {
        ball.vx += st.windX * dt; // Moon wind curves the ball!
        ball.vy += gravity * dt;
        ball.x += ball.vx * dt; ball.y += ball.vy * dt; ball.rot += ball.vx * dt * 0.025;
        ball.trail.push({ x: ball.x, y: ball.y });
        if (ball.trail.length > 28) ball.trail.shift();

        // Bonus Star pickup!
        if (!starGot && Math.hypot(ball.x - st.star.x, ball.y - st.star.y) < 34) {
          starGot = true; slot.bolts += 10; G.Audio.bolt();
          G.CanvasArt.spawnBurst(particles, st.star.x, st.star.y, { count: 18, symbol: ['★', '✨'], colors: ['#FFD166', '#FFF'] });
        }

        // Bouncy Moon-Rock bumper
        const distB = Math.hypot(ball.x - st.bumper.x, ball.y - st.bumper.y);
        if (distB < st.bumper.r + 16) {
          const nx = (ball.x - st.bumper.x) / (distB || 1), ny = (ball.y - st.bumper.y) / (distB || 1);
          ball.x = st.bumper.x + nx * (st.bumper.r + 18); ball.y = st.bumper.y + ny * (st.bumper.r + 18);
          const dot = ball.vx * nx + ball.vy * ny;
          ball.vx = (ball.vx - 2 * dot * nx) * 0.96 + 40; ball.vy = (ball.vy - 2 * dot * ny) * 0.96;
          bumperPulse = 1.0; G.Audio.boing();
          G.CanvasArt.spawnBurst(particles, st.bumper.x, st.bumper.y, { count: 14, colors: ['#FFD166', '#FFF'] });
        }

        // Crater mound
        const mx = (ball.x - st.mound.x) / st.mound.rx, my = (ball.y - st.mound.y) / st.mound.ry;
        if (mx * mx + my * my < 1.05 && ball.y < st.mound.y + 10) {
          ball.vy = -Math.abs(ball.vy) * 0.62 - 55; ball.vx *= 0.84; ball.y -= 10; G.Audio.boing();
        }

        // Goalie save!
        if (Math.hypot(ball.x - st.goalie.x, ball.y - goalieY) < st.goalie.r + 16) {
          ball.vx = -Math.abs(ball.vx) * 0.6; ball.vy = -120; G.Audio.boing();
          if (failTracker.count < 2) {
            soccerMsg = 'Nice save by the Moon-Pebble goalie! Pull harder or curve higher over him!';
            if (msgEl) msgEl.textContent = soccerMsg;
          }
          failTracker.fail();
        }

        // GOAL!
        if (ball.x > st.goal.x && ball.x < st.goal.x + st.goal.w && ball.y > st.goal.y && ball.y < st.goal.y + st.goal.h) {
          scored = true; ball.flying = false; failTracker.reset(); G.Audio.fanfare();
          G.CanvasArt.spawnBurst(particles, st.goal.x + 38, st.goal.y + 52, { count: 48, symbol: ['⚽', '★', '♪', '✨'], upBias: 110 });
          soccerMsg = pilot.id === 'rory' ? 'GOLAZO!! Curved past the goalie like Lamine Yamal!!' : 'GOOOAL!! Amazing banana-kick, Captain Bear!!';
          if (msgEl) msgEl.textContent = soccerMsg;
          setTimeout(() => {
            if (soccerStage < stages.length - 1) { soccerStage++; soccerMsg = `Woohoo! Ready for Shot #${soccerStage + 1}/4 — watch the Moon wind!`; startSoccer(); }
            else completeMoon();
          }, 1450);
        }

        if (ball.y > 410 || ball.x > W + 30 || ball.x < -30) {
          if (ball.y > 410 && Math.abs(ball.vy) > 95 && ball.x < W - 20) {
            ball.y = 408; ball.vy = -ball.vy * 0.52; ball.vx *= 0.8; G.Audio.boing();
          } else {
            resetBall(true);
          }
        }
      }

      const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
      skyGrad.addColorStop(0, '#1D224E'); skyGrad.addColorStop(0.7, '#4B4C85'); skyGrad.addColorStop(1, '#7974A8');
      ctx.fillStyle = skyGrad; ctx.fillRect(0, 0, W, H);
      G.CanvasArt.drawStars(ctx, W, H, tNow, 30, 260);

      // Animated Wind Stream visual in sky
      ctx.save(); ctx.strokeStyle = 'rgba(181, 238, 255, 0.28)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const wy = 75 + i * 44;
        const wx = ((tNow * st.windX * 3 + i * 280) % W + W) % W;
        ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + (st.windX < 0 ? -55 : 55), wy); ctx.stroke();
      }
      ctx.restore();

      ctx.fillStyle = '#C8C2DA'; ctx.fillRect(0, 392, W, H - 392);
      ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 392); ctx.lineTo(W, 392); ctx.stroke();

      G.CanvasArt.drawMoonPebble(ctx, 270, 372, '#B8B5E8', tNow, scored, 0.4);
      G.CanvasArt.drawAstronaut(ctx, copilot.id, 52, 360, { t: tNow, scale: 0.78, facing: 1, cheer: scored });
      G.CanvasArt.drawAstronaut(ctx, pilot.id, 114, 358, { t: tNow, scale: 0.96, facing: 1, cheer: scored, kickPhase: kickAnim });

      ctx.save(); ctx.fillStyle = '#B2AAC9'; ctx.beginPath(); ctx.ellipse(st.mound.x, st.mound.y, st.mound.rx, st.mound.ry, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#2B241D'; ctx.stroke(); ctx.restore();

      // Floating Bonus Star!
      if (!starGot) {
        const sy = st.star.y + Math.sin(tNow * 4) * 7;
        ctx.save(); ctx.translate(st.star.x, sy);
        ctx.fillStyle = 'rgba(255, 224, 102, 0.28)'; ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill();
        ctx.font = '26px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('⭐', 0, 9); ctx.restore();
      }

      // Bumper
      ctx.save(); ctx.translate(st.bumper.x, st.bumper.y); const bs = 1 + bumperPulse * 0.22; ctx.scale(bs, bs);
      ctx.fillStyle = '#FFD166'; ctx.beginPath(); ctx.arc(0, 0, st.bumper.r, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = '#2B241D'; ctx.stroke();
      ctx.fillStyle = '#2B241D'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('BOUNCE!', 0, 4); ctx.restore();

      // Goal Net
      ctx.save(); ctx.fillStyle = scored ? 'rgba(126, 224, 163, 0.35)' : 'rgba(123, 223, 242, 0.25)'; ctx.fillRect(st.goal.x, st.goal.y, st.goal.w, st.goal.h);
      ctx.strokeStyle = '#FFFDF5'; ctx.lineWidth = 2;
      for (let gx = st.goal.x + 18; gx < st.goal.x + st.goal.w; gx += 18) { ctx.beginPath(); ctx.moveTo(gx, st.goal.y); ctx.lineTo(gx, st.goal.y + st.goal.h); ctx.stroke(); }
      for (let gy = st.goal.y + 22; gy < st.goal.y + st.goal.h; gy += 22) { ctx.beginPath(); ctx.moveTo(st.goal.x, gy); ctx.lineTo(st.goal.x + st.goal.w, gy); ctx.stroke(); }
      ctx.strokeStyle = '#FFD166'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(st.goal.x, st.goal.y + st.goal.h); ctx.lineTo(st.goal.x, st.goal.y); ctx.lineTo(st.goal.x + st.goal.w, st.goal.y); ctx.lineTo(st.goal.x + st.goal.w, st.goal.y + st.goal.h); ctx.stroke();
      ctx.fillStyle = '#FFD166'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('💎 GOAL', st.goal.x + st.goal.w / 2, st.goal.y - 12); ctx.restore();

      G.CanvasArt.drawMoonPebble(ctx, st.goalie.x, goalieY, '#F4B8D2', tNow, scored, 1.5);

      // Slingshot Pull-Back Elastic Band + Short (or Copilot Full) Aim Arc!
      if (!ball.flying && !scored) {
        if (dragging && dragPt) {
          ctx.save();
          ctx.strokeStyle = '#FF6B6B'; ctx.lineWidth = 6; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(ball.x, ball.y); ctx.lineTo(dragPt.x, dragPt.y); ctx.stroke();
          ctx.fillStyle = '#FFD166'; ctx.beginPath(); ctx.arc(dragPt.x, dragPt.y, 10, 0, Math.PI * 2); ctx.fill();
          const dotCount = fullSightHint ? 19 : 7;
          for (let i = 1; i <= dotCount; i++) {
            const t = i * 0.085;
            const px = ball.x + launchVel.vx * t + 0.5 * st.windX * t * t;
            const py = ball.y + launchVel.vy * t + 0.5 * gravity * t * t;
            if (py > 400 || px > W) break;
            ctx.fillStyle = fullSightHint ? '#7EE0A3' : `rgba(255, 224, 102, ${Math.max(0.2, 1 - i * 0.11)})`;
            ctx.beginPath(); ctx.arc(px, py, Math.max(3, 6.5 - i * 0.25), 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        } else {
          // Friendly pulsing ring inviting pull-back!
          ctx.save();
          ctx.strokeStyle = '#FFD166'; ctx.lineWidth = 3; ctx.setLineDash([6, 5]);
          ctx.beginPath(); ctx.arc(ball.x, ball.y, 26 + Math.sin(tNow * 5) * 4, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#FFE066'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('PULL BACK!', ball.x, ball.y - 34);
          ctx.restore();
        }
      }

      ball.trail.forEach((pt, idx) => {
        ctx.fillStyle = `rgba(123, 223, 242, ${(idx / ball.trail.length) * 0.65})`;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, 6, 0, Math.PI * 2); ctx.fill();
      });

      ctx.save(); ctx.translate(ball.x, ball.y); ctx.rotate(ball.rot);
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 3.5; ctx.strokeStyle = '#2B241D'; ctx.stroke();
      ctx.fillStyle = '#2B241D'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 5; i++) { const a = (i * Math.PI * 2) / 5; ctx.beginPath(); ctx.arc(Math.cos(a) * 12, Math.sin(a) * 12, 3, 0, Math.PI * 2); ctx.fill(); }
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
    const nextCoopPilot = G.advanceCoopTurn();
    G.saveStore();
    G.Audio.fanfare();

    const fact = G.FACTS.moon;
    root.innerHTML = `
      <div class="screen-shell moon-bg storybook-bg">
        ${G.renderTopBar('Moon Training Complete!', { showMap: true })}
        <main class="planet-body" style="justify-content:center; align-items:center;">
          <section class="puzzle-card celebrate-card">
            <div style="font-size:2.4rem;">🌙✨☀️🚀</div>
            <h1 style="font-size:1.62rem; font-weight:900;">Moon Training Complete, Captain ${pilot.name}!</h1>
            <p style="font-size:0.96rem; font-weight:800; color:var(--ink-soft);">
              You awakened the <strong>Ancient Moon Solar-Warp Portal</strong> &amp; unlocked your Golden Sun-Shield! Ready to teleport to <strong>The Sun</strong> and explore the whole Solar System outward?!
            </p>
            ${G.renderCoopPassBanner(nextCoopPilot)}
            <div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center;">
              <span class="stat-pill">💫 Moon Turbo Boosters!</span>
              <span class="stat-pill">🛡️ Golden Sun-Shield Ready!</span>
              <span class="stat-pill">⭐ +${firstTime ? 50 : 20} Star Bolts!</span>
            </div>
            <div class="fact-card" style="width:100%; text-align:left; background:#FFF9E4;">
              <strong>📘 Space Fact: ${fact.headline}</strong>
              <p style="font-size:0.9rem;">${fact.fact}</p>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center;">
              <button type="button" class="btn btn-primary" id="moon-hangar-btn">🔧 Visit Hangar</button>
              <button type="button" class="btn btn-go" id="moon-next-btn" style="font-size:1.08rem;">✨ Warp to The Sun!</button>
            </div>
          </section>
        </main>
      </div>
    `;
    G.bindTopBar(root);
    root.querySelector('#moon-hangar-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('hangar'); });
    root.querySelector('#moon-next-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('sun'); });
  }

  startChoir();
};
