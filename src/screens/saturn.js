// ============================================================
// Screen 8: Saturn — Musical Ring Turntable (60fps Animated!)
// ============================================================

window.G = window.G || {};
G.Screens = G.Screens || {};

G.Screens.saturn = function (root) {
  const pilot = G.getPilot();
  const copilot = G.getCopilot();
  const slot = G.getSlot();

  let rafId = null;
  function cleanup() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
  }
  G.registerCleanup(cleanup);

  const stages = [
    { title: 'Saturn DJ Rings 1 of 2: Line Up the Star-Gates!', start: [5, 2, 6], linked: false },
    { title: 'Saturn DJ Rings 2 of 2: Harmonize the Remix!', start: [3, 6, 4], linked: true }
  ];

  let stageIdx = 0;
  let saturnMsg = 'Tap each colorful ring to spin its golden Star-Gate straight to the TOP Satellite!';

  function startStage() {
    cleanup();
    const st = stages[stageIdx];
    const W = 880, H = 495;
    const cx = 440, cy = 278;
    const radii = [92, 140, 188];
    const ringColors = ['#FF758F', '#FFD166', '#7BDFF2'];
    const steps = 8; // 45 deg each, 0 = straight UP!

    let notches = [...st.start];
    let angles = notches.map(n => (n * Math.PI * 2) / steps);
    let won = false;
    let tNow = 0;
    let particles = [];

    function spinRing(idx) {
      if (won) return;
      notches[idx] = (notches[idx] + 1) % steps;
      if (st.linked && idx === 0) {
        // Fun gentle twist: spinning Inner ring also nudges Middle ring 1 notch!
        notches[1] = (notches[1] + 1) % steps;
      }
      G.Audio.ringSpin(idx);
      G.CanvasArt.spawnBurst(particles, cx, cy - radii[idx], { count: 9, colors: [ringColors[idx], '#FFF'], symbol: ['♪', '★'], gravity: 20, maxSpd: 90 });

      if (notches.every(n => n === 0)) {
        won = true;
        G.Audio.fanfare();
        G.CanvasArt.spawnBurst(particles, cx, 78, { count: 48, symbol: ['🪐', '♪', '♫', '★'], colors: ['#FFD166', '#FF758F', '#7BDFF2', '#67D59C'], upBias: 90 });
        saturnMsg = stageIdx === 0
          ? 'GROOVY HARMONY!! All 3 rings locked in! Ready for the Remix?'
          : 'COSMIC DJ MASTERPIECE!! Saturn’s musical beacon is glowing!!';
        const el = root.querySelector('#saturn-msg');
        if (el) el.textContent = saturnMsg;
        setTimeout(() => {
          if (stageIdx < stages.length - 1) {
            stageIdx++;
            saturnMsg = 'Remix round! Tip: Spinning the Inner Ring also nudges the Middle Ring!';
            startStage();
          } else {
            completeSaturn();
          }
        }, 1550);
      }
    }

    root.innerHTML = `
      <div class="screen-shell saturn-bg storybook-bg">
        ${G.renderTopBar('Planet Saturn', { showMap: true })}
        <main class="planet-body">
          <section class="puzzle-card">
            <div class="puzzle-header">
              <h1 style="font-size:1.3rem; font-weight:900;">🪐 ${st.title}</h1>
              <div class="step-pills">
                <span class="step-pill ${stageIdx === 0 ? 'active' : 'done'}">1. 🎵 Ring Align</span>
                <span class="step-pill ${stageIdx === 1 ? 'active' : ''}">2. 🎧 Cosmic Remix</span>
              </div>
            </div>

            <div class="canvas-stage-flex">
              <canvas id="saturn-canvas" class="planet-canvas" width="${W}" height="${H}" aria-label="Saturn musical ring turntable puzzle"></canvas>
            </div>

            <div class="controls-strip">
              <button type="button" class="btn" data-ring="0" style="background:#FF758F;">🔄 Spin Inner Ring</button>
              <button type="button" class="btn" data-ring="1" style="background:#FFD166;">🔄 Spin Middle Ring</button>
              <button type="button" class="btn" data-ring="2" style="background:#7BDFF2;">🔄 Spin Outer Ring</button>
            </div>

            <div class="copilot-bar">
              <button type="button" class="copilot-avatar-btn ${copilot.id}" id="saturn-hint-btn" aria-label="Hint">
                ${G.Art.astronautSVG(copilot.id, { size: 50, mood: 'cheer' })}
              </button>
              <div class="copilot-text-wrap">
                <div class="copilot-name">Copilot ${copilot.name}</div>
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

    root.querySelectorAll('[data-ring]').forEach(btn => {
      btn.addEventListener('click', () => spinRing(Number(btn.getAttribute('data-ring'))));
    });
    root.querySelector('#saturn-hint-btn').addEventListener('click', () => {
      G.Audio.tap();
      saturnMsg = pilot.copilotLines.saturnHint;
      const el = root.querySelector('#saturn-msg');
      if (el) el.textContent = saturnMsg;
    });

    canvas.addEventListener('pointerdown', e => {
      const r = canvas.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * W;
      const py = ((e.clientY - r.top) / r.height) * H;
      const d = Math.hypot(px - cx, py - cy);
      if (d > 65 && d < 116) spinRing(0);
      else if (d >= 116 && d < 164) spinRing(1);
      else if (d >= 164 && d < 218) spinRing(2);
    });

    let lastTs = performance.now();
    function loop(ts) {
      const dt = Math.min(0.035, (ts - lastTs) / 1000);
      lastTs = ts;
      tNow += dt;

      // Smooth angular interpolation
      for (let i = 0; i < 3; i++) {
        const target = (notches[i] * Math.PI * 2) / steps;
        let diff = target - angles[i];
        while (diff < -Math.PI) diff += Math.PI * 2;
        while (diff > Math.PI) diff -= Math.PI * 2;
        angles[i] += diff * Math.min(1, dt * 11);
      }

      // Rich twilight Saturn sky
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#1B153B');
      sky.addColorStop(0.65, '#3E2D66');
      sky.addColorStop(1, '#7D4E57');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);
      G.CanvasArt.drawStars(ctx, W, H, tNow, 42, H);

      // Top Beacon Satellite Receiver
      ctx.save();
      ctx.translate(cx, 54);
      ctx.fillStyle = won ? '#7EE0A3' : '#FFF3B0';
      ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.roundRect(-52, -22, 104, 38, 14); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2B241D'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(won ? '💎 LOCKED!' : '📡 ALIGN HERE', 0, 2);
      ctx.restore();

      // Golden vertical alignment beam guide
      ctx.save();
      ctx.strokeStyle = won ? '#FFD166' : 'rgba(255, 224, 102, 0.32)';
      ctx.lineWidth = won ? 14 : 6;
      ctx.setLineDash(won ? [] : [8, 10]);
      ctx.beginPath(); ctx.moveTo(cx, 74); ctx.lineTo(cx, cy); ctx.stroke();
      ctx.restore();

      // 3 Concentric Musical Rings!
      for (let i = 2; i >= 0; i--) {
        const rad = radii[i];
        const aligned = notches[i] === 0;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(angles[i]);

        // Ring track with gap at top (-PI/2)
        ctx.strokeStyle = ringColors[i];
        ctx.lineWidth = aligned ? 26 : 22;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, rad, -Math.PI / 2 + 0.24, Math.PI * 1.5 - 0.24);
        ctx.stroke();

        ctx.strokeStyle = '#2B241D';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, rad + 11, -Math.PI / 2 + 0.24, Math.PI * 1.5 - 0.24);
        ctx.stroke();

        // Golden Star-Gate Marker at 12 o'clock on the ring
        ctx.fillStyle = aligned ? '#7EE0A3' : '#FFE066';
        ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, -rad, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2B241D'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('★', 0, -rad + 5);
        ctx.restore();
      }

      // Golden Planet Saturn in center!
      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = '#F2C166'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, 56, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#D99B43';
      ctx.beginPath(); ctx.ellipse(0, -10, 48, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, 14, 46, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2B241D'; ctx.font = '24px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(won ? '🎶' : '🪐', 0, 8);
      ctx.restore();

      // Animated Floating Bear & Rory cheering on left & right!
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
    G.saveStore();
    G.Audio.fanfare();

    const fact = G.FACTS.saturn;
    root.innerHTML = `
      <div class="screen-shell saturn-bg storybook-bg">
        ${G.renderTopBar('Saturn Complete!', { showMap: true })}
        <main class="planet-body" style="justify-content:center; align-items:center;">
          <section class="puzzle-card celebrate-card">
            <div style="font-size:2.6rem;">🪐💎🎶🎧</div>
            <h1 style="font-size:1.75rem; font-weight:900;">Saturn Beacon Lit, Captain ${pilot.name}!</h1>
            <p style="font-weight:700; color:var(--ink-soft);">Saturn’s giant rings are playing the coolest cosmic beat in the galaxy!</p>
            <div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center;">
              <span class="stat-pill">🪐 Unlocked: Saturn Sonic Ring Blaster!</span>
              <span class="stat-pill">🎧 Ring DJ Sticker!</span>
              <span class="stat-pill">⭐ +${firstTime ? 70 : 25} Star Bolts!</span>
            </div>
            <div class="fact-card" style="width:100%; text-align:left; background:#FFF9E4;">
              <strong>📘 Space Fact: ${fact.headline}</strong>
              <p style="font-size:0.94rem;">${fact.fact}</p>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center;">
              <button type="button" class="btn btn-primary" id="sat-hangar-btn">🔧 Equip Sonic Blaster</button>
              <button type="button" class="btn btn-go" id="sat-next-btn" style="font-size:1.1rem;">💠 Next: Fly to Uranus!</button>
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
