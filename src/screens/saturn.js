// ============================================================
// Screen 8: Saturn — Touch-Drag DJ Turntable with Coupled Rings!
//   - Direct finger-drag rotation around Saturn (12 clock notches!)
//   - Stage 2: Counter-Rotating Coupled Orbital Gears!
//   - Includes 3-Consecutive-Fail Copilot Help Reminder!
// ============================================================

window.G = window.G || {};
G.Screens = G.Screens || {};

G.Screens.saturn = function (root) {
  const pilot = G.getPilot();
  const copilot = G.getCopilot();
  const slot = G.getSlot();

  let rafId = null;
  function cleanup() { if (rafId) { cancelAnimationFrame(rafId); rafId = null; } }
  G.registerCleanup(cleanup);

  // 12 clock positions (0 = 12 o'clock TOP!)
  const ringPacks = [
    {
      name: 'Golden Groove DJ', colors: ['#FF758F', '#FFD166', '#7BDFF2'],
      stages: [
        { title: 'Touch-Spin Turntable (1/2)', start: [7, 4, 9], coupled: false },
        { title: 'Counter-Spin Gears (2/2)',   start: [5, 8, 3], coupled: true }
      ]
    },
    {
      name: 'Neon Disco Orbit', colors: ['#C77DFF', '#67D59C', '#FFD166'],
      stages: [
        { title: 'Disco Spin (1/2)',           start: [4, 9, 2], coupled: false },
        { title: 'Twin Gear Remix (2/2)',      start: [8, 3, 10], coupled: true }
      ]
    },
    {
      name: 'Sunset Synth Rings', colors: ['#FF9F1C', '#FF595E', '#5CE1E6'],
      stages: [
        { title: 'Sunset Groove (1/2)',        start: [10, 5, 7], coupled: false },
        { title: 'Galaxy Encore (2/2)',        start: [3, 7, 11], coupled: true }
      ]
    }
  ];

  const pack = ringPacks[G.pickVariant('saturn_rings', ringPacks.length)];
  const stages = pack.stages;
  const ringColors = pack.colors;

  let stageIdx = 0;
  let saturnMsg = 'Put your finger directly on any ring and DRAG it around Saturn like a DJ turntable!';

  function startStage() {
    cleanup();
    const st = stages[stageIdx];
    const W = 880, H = 495, cx = 440, cy = 278;
    const radii = [92, 140, 188], steps = 12;

    let notches = [...st.start];
    let angles = notches.map(n => (n * Math.PI * 2) / steps);
    let won = false, tNow = 0, particles = [];
    let draggingRing = -1, lastDragAngle = 0, accumAngle = 0;
    let hintRing = -1, spinCount = 0;

    root.innerHTML = `
      <div class="screen-shell saturn-bg storybook-bg">
        ${G.renderTopBar('Planet Saturn — DJ Rings', { showMap: true })}
        <main class="planet-body">
          <section class="puzzle-card">
            <div class="puzzle-header">
              <h1 style="font-size:1.25rem; font-weight:900;">🪐 ${pack.name}: ${st.title}</h1>
              <div class="step-pills">
                <span class="step-pill ${stageIdx === 0 ? 'active' : 'done'}">1. 🎧 Touch-Spin</span>
                <span class="step-pill ${stageIdx === 1 ? 'active' : ''}">2. ⚙️ Coupled Gears</span>
              </div>
            </div>
            <div class="canvas-stage-flex">
              <canvas id="saturn-canvas" class="planet-canvas" width="${W}" height="${H}" aria-label="Touch-drag Saturn DJ turntable"></canvas>
            </div>
            <div class="controls-strip">
              <span class="stat-pill">☝️ Drag rings like a DJ record!</span>
              <button type="button" class="btn" data-ring="0" style="background:${ringColors[0]}; padding:5px 12px; font-size:0.84rem;">↻ Inner</button>
              <button type="button" class="btn" data-ring="1" style="background:${ringColors[1]}; padding:5px 12px; font-size:0.84rem;">↻ Middle</button>
              <button type="button" class="btn" data-ring="2" style="background:${ringColors[2]}; padding:5px 12px; font-size:0.84rem;">↻ Outer</button>
            </div>
            <div class="copilot-bar">
              <button type="button" class="copilot-avatar-btn ${copilot.id}" id="saturn-hint-btn" aria-label="Ask Copilot ${copilot.name} for help">
                ${G.Art.astronautSVG(copilot.id, { size: 50, mood: 'cheer' })}
              </button>
              <div class="copilot-text-wrap">
                <div class="copilot-name">Copilot ${copilot.name} — Tap for help!</div>
                <p class="copilot-msg" id="saturn-msg">${saturnMsg}</p>
              </div>
            </div>
          </section>
        </main>
      </div>
    `;

    G.bindTopBar(root);
    const canvas = root.querySelector('#saturn-canvas');
    const ctx = canvas.getContext('2d');
    const msgEl = root.querySelector('#saturn-msg');
    const failTracker = G.createFailTracker({ btnSelector: '#saturn-hint-btn', msgSelector: '#saturn-msg' });

    function stepRing(idx, delta) {
      if (won) return;
      notches[idx] = (notches[idx] + delta + steps) % steps;
      // Coupled orbital gear: Inner Ring counter-rotates Middle Ring!
      if (st.coupled && idx === 0) {
        notches[1] = (notches[1] - delta + steps) % steps;
      }
      if (idx === hintRing && notches[idx] === 0) hintRing = -1;
      G.Audio.ringSpin(idx);
      G.CanvasArt.spawnBurst(particles, cx, cy - radii[idx], { count: 7, colors: [ringColors[idx], '#FFF'], symbol: ['♪', '★'], gravity: 20, maxSpd: 85 });

      if (notches.every(n => n === 0)) {
        won = true; failTracker.reset(); G.Audio.fanfare();
        G.CanvasArt.spawnBurst(particles, cx, 78, { count: 52, symbol: ['🪐', '♪', '♫', '★'], colors: ['#FFD166', '#FF758F', '#7BDFF2', '#67D59C'], upBias: 90 });
        saturnMsg = stageIdx === 0 ? 'GROOVY HARMONY!! Now try Counter-Spin Coupled Gears!' : 'COSMIC DJ MASTERPIECE!! Saturn’s beacon is glowing!!';
        if (msgEl) msgEl.textContent = saturnMsg;
        setTimeout(() => {
          if (stageIdx < stages.length - 1) {
            stageIdx++;
            saturnMsg = '⚙️ Coupled Gears! Spinning the Inner Ring counter-rotates the Middle Ring! Solve Inner FIRST!';
            startStage();
          } else completeSaturn();
        }, 1450);
      } else {
        spinCount++;
        if (spinCount % 12 === 0) failTracker.fail();
      }
    }

    root.querySelectorAll('[data-ring]').forEach(btn => btn.addEventListener('click', () => stepRing(Number(btn.getAttribute('data-ring')), 1)));
    root.querySelector('#saturn-hint-btn').addEventListener('click', () => {
      G.Audio.tap(); failTracker.reset();
      // Always recommend solving Inner (0) -> Middle (1) -> Outer (2)!
      const nextToFix = notches.findIndex(n => n !== 0);
      if (nextToFix >= 0) {
        hintRing = nextToFix;
        const names = ['INNER', 'MIDDLE', 'OUTER'];
        saturnMsg = `Copilot DJ Tip: Lock the ${names[nextToFix]} ring straight to the TOP first, then move outward!`;
        if (msgEl) msgEl.textContent = saturnMsg;
      }
    });

    function canvasPt(e) {
      const r = canvas.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
    }

    // Physical Touch-Drag DJ Ring Spinning!
    canvas.addEventListener('pointerdown', e => {
      if (won) return;
      const pt = canvasPt(e);
      const d = Math.hypot(pt.x - cx, pt.y - cy);
      if (d > 64 && d < 116) draggingRing = 0;
      else if (d >= 116 && d < 164) draggingRing = 1;
      else if (d >= 164 && d < 218) draggingRing = 2;
      else draggingRing = -1;
      if (draggingRing >= 0) {
        lastDragAngle = Math.atan2(pt.y - cy, pt.x - cx);
        accumAngle = 0;
        canvas.setPointerCapture(e.pointerId);
      }
    });
    canvas.addEventListener('pointermove', e => {
      if (draggingRing < 0 || won) return;
      const pt = canvasPt(e);
      const curAngle = Math.atan2(pt.y - cy, pt.x - cx);
      let delta = curAngle - lastDragAngle;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;
      lastDragAngle = curAngle;
      accumAngle += delta;
      const stepRad = (Math.PI * 2) / steps;
      while (accumAngle >= stepRad * 0.85) { accumAngle -= stepRad; stepRing(draggingRing, 1); }
      while (accumAngle <= -stepRad * 0.85) { accumAngle += stepRad; stepRing(draggingRing, -1); }
    });
    canvas.addEventListener('pointerup', () => { draggingRing = -1; });

    let lastTs = performance.now();
    function loop(ts) {
      const dt = Math.min(0.035, (ts - lastTs) / 1000); lastTs = ts; tNow += dt;
      for (let i = 0; i < 3; i++) {
        const target = (notches[i] * Math.PI * 2) / steps;
        let diff = target - angles[i];
        while (diff < -Math.PI) diff += Math.PI * 2;
        while (diff > Math.PI) diff -= Math.PI * 2;
        angles[i] += diff * Math.min(1, dt * 13);
      }

      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#1B153B'); sky.addColorStop(0.65, '#3E2D66'); sky.addColorStop(1, '#7D4E57');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      G.CanvasArt.drawStars(ctx, W, H, tNow, 42, H);

      ctx.save(); ctx.translate(cx, 54);
      ctx.fillStyle = won ? '#7EE0A3' : '#FFF3B0'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.roundRect(-58, -22, 116, 38, 14); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2B241D'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(won ? '💎 LOCKED!' : '📡 ALIGN HERE', 0, 2); ctx.restore();

      ctx.save(); ctx.strokeStyle = won ? '#FFD166' : 'rgba(255, 224, 102, 0.34)'; ctx.lineWidth = won ? 14 : 6;
      ctx.setLineDash(won ? [] : [8, 10]); ctx.beginPath(); ctx.moveTo(cx, 74); ctx.lineTo(cx, cy); ctx.stroke(); ctx.restore();

      for (let i = 2; i >= 0; i--) {
        const rad = radii[i], aligned = notches[i] === 0, isHint = i === hintRing;
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(angles[i]);
        ctx.strokeStyle = isHint ? '#7EE0A3' : ringColors[i];
        ctx.lineWidth = aligned ? 26 : 22; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(0, 0, rad, -Math.PI / 2 + 0.2, Math.PI * 1.5 - 0.2); ctx.stroke();
        ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, rad + 11, -Math.PI / 2 + 0.2, Math.PI * 1.5 - 0.2); ctx.stroke();
        ctx.fillStyle = aligned ? '#7EE0A3' : '#FFE066'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, -rad, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2B241D'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('★', 0, -rad + 5);
        ctx.restore();
      }

      ctx.save(); ctx.translate(cx, cy);
      ctx.fillStyle = '#F2C166'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, 56, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#D99B43'; ctx.beginPath(); ctx.ellipse(0, -10, 48, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, 14, 46, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2B241D'; ctx.font = '24px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(st.coupled ? '⚙️' : '🎧', 0, 8); ctx.restore();

      G.CanvasArt.drawAstronaut(ctx, pilot.id, 118, 360 + Math.sin(tNow * 2.5) * 10, { t: tNow, scale: 0.96, facing: 1, cheer: won });
      G.CanvasArt.drawAstronaut(ctx, copilot.id, 762, 360 + Math.cos(tNow * 2.5) * 10, { t: tNow, scale: 0.94, facing: -1, cheer: won });
      G.CanvasArt.updateAndDrawParticles(ctx, particles, dt);
      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);
  }

  function completeSaturn() {
    cleanup();
    const firstTime = !slot.completed.saturn;
    slot.completed.saturn = true;
    slot.bolts += firstTime ? 70 : 25;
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
            <div style="font-size:2.4rem;">🪐💎🎶🎧</div>
            <h1 style="font-size:1.65rem; font-weight:900;">Saturn Beacon Lit, Captain ${pilot.name}!</h1>
            ${G.renderCoopPassBanner(nextCoopPilot)}
            <div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center;">
              <span class="stat-pill">🪐 Saturn Sonic Blaster!</span>
              <span class="stat-pill">⭐ +${firstTime ? 70 : 25} Star Bolts!</span>
            </div>
            <div class="fact-card" style="width:100%; text-align:left; background:#FFF9E4;">
              <strong>📘 Space Fact: ${fact.headline}</strong>
              <p style="font-size:0.9rem;">${fact.fact}</p>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center;">
              <button type="button" class="btn btn-primary" id="sat-hangar-btn">🔧 Visit Hangar</button>
              <button type="button" class="btn btn-go" id="sat-next-btn" style="font-size:1.08rem;">💠 Next: Gust Slalom to Uranus!</button>
            </div>
          </section>
        </main>
      </div>
    `;
    G.bindTopBar(root);
    root.querySelector('#sat-hangar-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('hangar'); });
    root.querySelector('#sat-next-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('flight5'); });
  }

  startStage();
};
