// ============================================================
// Screen 6: Mars — 60fps Animated PBS-Storybook World
//   Puzzle 1: Animated Solar Mirror Beam (Wake Up Beep!)
//   Puzzle 2: Canyon Mural Art Class (Color Mixing + Animated Mars-Bots!)
// ============================================================

window.G = window.G || {};
G.Screens = G.Screens || {};

G.Screens.mars = function (root) {
  const pilot = G.getPilot();
  const copilot = G.getCopilot();
  const slot = G.getSlot();

  let rafId = null;
  function cleanup() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }
  G.registerCleanup(cleanup);

  // ---- PUZZLE 1: 60FPS ANIMATED SOLAR MIRROR BEAM ----
  let mirrorStage = 0;
  let mirrorMsg = 'Beep the Mars Rover is out of battery! Tap the silver mirror dishes to bounce sunlight onto Beep!';

  const mirrorStages = [
    {
      title: 'Solar Beam 1 of 2: Bounce Around the Red Rock!',
      cols: 6, rows: 4,
      sun: { x: 0, y: 0, dx: 1, dy: 0 },
      beep: { x: 4, y: 1 },
      boulders: [{ x: 3, y: 0 }, { x: 3, y: 2 }, { x: 1, y: 2 }],
      mirrors: [
        { x: 2, y: 0, type: '/', angle: -Math.PI / 4 },
        { x: 2, y: 3, type: '/', angle: -Math.PI / 4 },
        { x: 4, y: 3, type: '\\', angle: Math.PI / 4 }
      ]
    },
    {
      title: 'Solar Beam 2 of 2: Canyon Zig-Zag!',
      cols: 6, rows: 4,
      sun: { x: 0, y: 1, dx: 1, dy: 0 },
      beep: { x: 5, y: 0 },
      boulders: [{ x: 2, y: 1 }, { x: 4, y: 2 }, { x: 2, y: 2 }, { x: 4, y: 3 }],
      mirrors: [
        { x: 1, y: 1, type: '/', angle: -Math.PI / 4 },
        { x: 1, y: 3, type: '/', angle: -Math.PI / 4 },
        { x: 3, y: 3, type: '\\', angle: Math.PI / 4 },
        { x: 3, y: 0, type: '\\', angle: Math.PI / 4 }
      ]
    }
  ];

  let activeMirrors = mirrorStages[0].mirrors.map(m => ({ ...m }));
  let beepAwake = false;

  function traceBeam(st, mirrors) {
    const path = [{ x: st.sun.x, y: st.sun.y }];
    let cx = st.sun.x, cy = st.sun.y, dx = st.sun.dx, dy = st.sun.dy;
    let hitBeep = false;
    for (let step = 0; step < 30; step++) {
      cx += dx; cy += dy;
      if (cx < 0 || cx >= st.cols || cy < 0 || cy >= st.rows) {
        path.push({ x: cx - dx * 0.45, y: cy - dy * 0.45 });
        break;
      }
      path.push({ x: cx, y: cy });
      if (cx === st.beep.x && cy === st.beep.y) { hitBeep = true; break; }
      if (st.boulders.some(b => b.x === cx && b.y === cy)) break;
      const m = mirrors.find(item => item.x === cx && item.y === cy);
      if (m) {
        if (m.type === '/') { const ndx = -dy; dy = -dx; dx = ndx; }
        else { const ndx = dy; dy = dx; dx = ndx; }
      }
    }
    return { path, hitBeep };
  }

  function startMirrors() {
    cleanup();
    const st = mirrorStages[mirrorStage];
    const W = 880, H = 495;
    const padX = 76, padY = 58;
    const cellW = (W - padX * 2) / st.cols;
    const cellH = (H - padY * 2) / st.rows;
    let tNow = 0;
    let particles = [];
    const dust = Array.from({ length: 18 }, (_, i) => ({
      x: (i * 63) % W, y: (i * 37) % H, spd: 18 + (i % 4) * 9, r: 2 + (i % 3)
    }));

    function cellCenter(gx, gy) {
      return { x: padX + (gx + 0.5) * cellW, y: padY + (gy + 0.5) * cellH };
    }

    root.innerHTML = `
      <div class="screen-shell mars-bg storybook-bg">
        ${G.renderTopBar('Planet Mars', { showMap: true })}
        <main class="planet-body">
          <section class="puzzle-card">
            <div class="puzzle-header">
              <h1 style="font-size:1.3rem; font-weight:900;">☀️ ${st.title}</h1>
              <div class="step-pills">
                <span class="step-pill active">1. ☀️ Solar Beam</span>
                <span class="step-pill">2. 🎨 Canyon Mural</span>
              </div>
            </div>

            <div class="canvas-stage-flex">
              <canvas id="mars-mirror-canvas" class="planet-canvas" width="${W}" height="${H}" aria-label="Animated Mars solar mirror puzzle"></canvas>
            </div>

            <div class="copilot-bar">
              <button type="button" class="copilot-avatar-btn ${copilot.id}" id="mars-hint-btn" aria-label="Ask Copilot ${copilot.name} for a hint">
                ${G.Art.astronautSVG(copilot.id, { size: 50, mood: 'happy' })}
              </button>
              <div class="copilot-text-wrap">
                <div class="copilot-name">Copilot ${copilot.name} — Tap for a hint!</div>
                <p class="copilot-msg" id="mars-msg">${mirrorMsg}</p>
              </div>
            </div>
          </section>
        </main>
      </div>
    `;

    G.bindTopBar(root);

    const canvas = root.querySelector('#mars-mirror-canvas');
    const ctx = canvas.getContext('2d');
    const msgEl = root.querySelector('#mars-msg');

    canvas.addEventListener('pointerdown', e => {
      if (beepAwake) return;
      const rect = canvas.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * W;
      const py = ((e.clientY - rect.top) / rect.height) * H;

      for (const m of activeMirrors) {
        const mp = cellCenter(m.x, m.y);
        if (Math.hypot(px - mp.x, py - mp.y) < 54) {
          m.type = m.type === '/' ? '\\' : '/';
          G.Audio.mirrorPlink();
          G.CanvasArt.spawnBurst(particles, mp.x, mp.y, { count: 8, colors: ['#FFF49E', '#7BDFF2'], gravity: 40, maxSpd: 90 });
          const res = traceBeam(st, activeMirrors);
          if (res.hitBeep) {
            beepAwake = true;
            G.Audio.fanfare();
            const bp = cellCenter(st.beep.x, st.beep.y);
            G.CanvasArt.spawnBurst(particles, bp.x, bp.y, { count: 36, symbol: ['⚡', '★', '✨'], colors: ['#7BF1A8', '#FFD166', '#FFF'], upBias: 90 });
            mirrorMsg = mirrorStage === 0
              ? 'BEEP-BOOP!! Solar battery charged! One more canyon puzzle!'
              : 'WOOHOO!! Beep is wide awake and ready to paint the Mars Canyon Mural!';
            if (msgEl) msgEl.textContent = mirrorMsg;
            setTimeout(() => {
              if (mirrorStage < mirrorStages.length - 1) {
                mirrorStage++;
                activeMirrors = mirrorStages[mirrorStage].mirrors.map(item => ({ ...item }));
                beepAwake = false;
                mirrorMsg = 'Nice! Now steer the sunlight through the Canyon Zig-Zag!';
                startMirrors();
              } else {
                cleanup();
                renderMural();
              }
            }, 1450);
          }
          break;
        }
      }
    });

    root.querySelector('#mars-hint-btn').addEventListener('click', () => {
      G.Audio.tap();
      mirrorMsg = pilot.copilotLines.marsHint1;
      if (msgEl) msgEl.textContent = mirrorMsg;
    });

    let lastTs = performance.now();
    function loop(ts) {
      const dt = Math.min(0.035, (ts - lastTs) / 1000);
      lastTs = ts;
      tNow += dt;

      // Smooth mirror rotation
      activeMirrors.forEach(m => {
        const target = m.type === '/' ? -Math.PI / 4 : Math.PI / 4;
        m.angle += (target - m.angle) * Math.min(1, dt * 14);
      });

      const { path } = traceBeam(st, activeMirrors);

      // Painted Mars Canyon Backdrop
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#F6BE88');
      grad.addColorStop(0.28, '#E07A52');
      grad.addColorStop(1, '#B34729');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Distant Canyon Mesas
      ctx.fillStyle = 'rgba(138, 49, 31, 0.28)';
      ctx.beginPath();
      ctx.moveTo(0, 140); ctx.lineTo(140, 140); ctx.lineTo(175, 95); ctx.lineTo(310, 95);
      ctx.lineTo(345, 140); ctx.lineTo(570, 140); ctx.lineTo(615, 85); ctx.lineTo(790, 85);
      ctx.lineTo(835, 140); ctx.lineTo(W, 140); ctx.lineTo(W, H); ctx.lineTo(0, H);
      ctx.closePath(); ctx.fill();

      // Drifting soft Mars dust motes
      ctx.fillStyle = 'rgba(255, 236, 204, 0.35)';
      dust.forEach(d => {
        d.x = (d.x + d.spd * dt) % W;
        ctx.beginPath(); ctx.arc(d.x, d.y + Math.sin(tNow * 2 + d.x * 0.02) * 5, d.r, 0, Math.PI * 2); ctx.fill();
      });

      // Subtle guide dots
      ctx.fillStyle = 'rgba(255, 244, 224, 0.24)';
      for (let gx = 0; gx < st.cols; gx++) {
        for (let gy = 0; gy < st.rows; gy++) {
          const c = cellCenter(gx, gy);
          ctx.beginPath(); ctx.arc(c.x, c.y, 4, 0, Math.PI * 2); ctx.fill();
        }
      }

      // Animated Golden Sunbeam with flowing sparkles!
      ctx.save();
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(255, 232, 115, 0.42)';
      ctx.lineWidth = 22 + Math.sin(tNow * 6) * 2.5;
      ctx.beginPath();
      path.forEach((p, idx) => {
        const c = cellCenter(p.x, p.y);
        if (idx === 0) ctx.moveTo(c.x, c.y);
        else ctx.lineTo(c.x, c.y);
      });
      ctx.stroke();
      ctx.strokeStyle = '#FFF6A8';
      ctx.lineWidth = 8;
      ctx.stroke();
      // Dashed energy flow pulses along beam
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 24]);
      ctx.lineDashOffset = -tNow * 140;
      ctx.stroke();
      ctx.restore();

      // Animated Sun with rotating rays
      const sunPt = cellCenter(st.sun.x, st.sun.y);
      ctx.save();
      ctx.translate(sunPt.x, sunPt.y);
      ctx.save();
      ctx.rotate(tNow * 0.7);
      ctx.strokeStyle = '#FFE066';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 38, Math.sin(a) * 38);
        ctx.lineTo(Math.cos(a) * 47, Math.sin(a) * 47);
        ctx.stroke();
      }
      ctx.restore();
      ctx.fillStyle = '#FFD166'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2B241D'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('SUN', 0, 5);
      ctx.restore();

      // Boulders
      st.boulders.forEach(b => {
        const bp = cellCenter(b.x, b.y);
        ctx.save();
        ctx.fillStyle = '#7E3122'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.roundRect(bp.x - 32, bp.y - 24, 64, 48, 18); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#9E4230';
        ctx.beginPath(); ctx.ellipse(bp.x - 8, bp.y - 8, 14, 7, -0.2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });

      // Smoothly Rotating Silver Mirrors
      activeMirrors.forEach(m => {
        const mp = cellCenter(m.x, m.y);
        ctx.save();
        ctx.fillStyle = 'rgba(255, 251, 242, 0.88)';
        ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(mp.x, mp.y, 36, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        ctx.translate(mp.x, mp.y);
        ctx.rotate(m.angle);
        ctx.fillStyle = '#7BDFF2'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.roundRect(-28, -8, 56, 16, 8); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-18, -3); ctx.lineTo(14, -3); ctx.stroke();
        ctx.restore();
      });

      // Animated Beep the Mars Rover!
      const beepPt = cellCenter(st.beep.x, st.beep.y);
      const beepHop = beepAwake ? -Math.abs(Math.sin(tNow * 10)) * 12 : Math.sin(tNow * 2) * 1.5;
      ctx.save();
      ctx.translate(beepPt.x, beepPt.y + beepHop);
      if (beepAwake) {
        ctx.fillStyle = 'rgba(123, 241, 168, 0.36)';
        ctx.beginPath(); ctx.arc(0, 0, 52 + Math.sin(tNow * 8) * 5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#F6F1E3'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(-36, -12, 72, 34, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = beepAwake ? '#FFD166' : '#4E6E8E';
      ctx.beginPath(); ctx.roundRect(-28, -26, 36, 14, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2F3E46';
      ctx.beginPath(); ctx.roundRect(4, -34, 30, 22, 8); ctx.fill(); ctx.stroke();
      if (beepAwake) {
        ctx.fillStyle = '#7BF1A8';
        ctx.beginPath(); ctx.arc(14, -23, 4.5, 0, Math.PI * 2); ctx.arc(25, -23, 4.5, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.strokeStyle = '#FFADAD'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(10, -23); ctx.lineTo(17, -23); ctx.moveTo(21, -23); ctx.lineTo(28, -23); ctx.stroke();
        // Floating animated zZz
        ctx.fillStyle = '#FFF3D6'; ctx.font = 'bold 15px sans-serif';
        ctx.fillText('z', 34, -34 - (tNow * 14) % 18);
        ctx.fillText('Z', 44, -44 - ((tNow * 14 + 9) % 18));
      }
      ctx.fillStyle = '#4A4E69';
      [-22, 0, 22].forEach(wx => {
        ctx.beginPath(); ctx.arc(wx, 24, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      ctx.restore();

      // Animated Pilot & Copilot cheering on canyon floor!
      G.CanvasArt.drawAstronaut(ctx, pilot.id, 66, 425, { t: tNow, scale: 0.78, facing: 1, cheer: beepAwake });
      G.CanvasArt.drawAstronaut(ctx, copilot.id, 818, 425, { t: tNow, scale: 0.78, facing: -1, cheer: beepAwake });

      G.CanvasArt.updateAndDrawParticles(ctx, particles, dt);
      rafId = requestAnimationFrame(loop);
    }

    rafId = requestAnimationFrame(loop);
  }

  // ---- PUZZLE 2: CANYON MURAL ART CLASS (COLOR MIXING + ANIMATED WALL) ----
  const muralSteps = [
    { zone: 'field', targetColor: 'green', targetHex: '#52B788', clueTitle: 'Mission Card #1 📖', clueText: 'Paint a GREEN soccer field! Mix two colors, then tap the field!', recipeHint: 'Yellow + Blue makes Green!' },
    { zone: 'sun', targetColor: 'orange', targetHex: '#F77F00', clueTitle: 'Mission Card #2 📖', clueText: 'Paint a bright ORANGE sun! Mix two colors, then tap the sun!', recipeHint: 'Red + Yellow makes Orange!' },
    { zone: 'sky', targetColor: 'purple', targetHex: '#7B5EA7', clueTitle: 'Mission Card #3 📖', clueText: 'Give Mars a magical PURPLE sky! Mix two colors, then tap the sky!', recipeHint: 'Red + Blue makes Purple!' },
    { zone: 'flag', targetColor: 'red', targetHex: '#D62839', clueTitle: 'Mission Card #4 📖', clueText: 'Final touch! Paint the #19 flag bright RED (1 color!), then tap it!', recipeHint: 'Tap Red paint by itself!' }
  ];

  const colorMap = {
    red: { name: 'Red', hex: '#D62839' },
    yellow: { name: 'Yellow', hex: '#F6BD16' },
    blue: { name: 'Blue', hex: '#2B7DE9' },
    orange: { name: 'Orange', hex: '#F77F00' },
    green: { name: 'Green', hex: '#52B788' },
    purple: { name: 'Purple', hex: '#7B5EA7' }
  };

  let muralIdx = 0;
  let selectedPrimaries = [];
  let paintedZones = { sky: '#EBD9C8', sun: '#F4E8DC', field: '#DFC7B1', flag: '#F4E8DC' };
  let muralMsg = 'Beep woke up! Read his Mission Card, mix your paint, and tap the mural wall!';

  function getMixedColor() {
    if (selectedPrimaries.length === 0) return null;
    if (selectedPrimaries.length === 1) return selectedPrimaries[0];
    const sorted = [...selectedPrimaries].sort().join('+');
    if (sorted === 'blue+yellow') return 'green';
    if (sorted === 'red+yellow') return 'orange';
    if (sorted === 'blue+red') return 'purple';
    return selectedPrimaries[0];
  }

  function renderMural() {
    cleanup();
    const step = muralSteps[muralIdx];
    const mixedKey = getMixedColor();
    const mixedObj = mixedKey ? colorMap[mixedKey] : null;
    const W = 500, H = 310;
    let tNow = 0;
    let particles = [];

    root.innerHTML = `
      <div class="screen-shell mars-bg storybook-bg">
        ${G.renderTopBar('Mars — Canyon Mural', { showMap: true })}
        <main class="planet-body">
          <section class="puzzle-card">
            <div class="puzzle-header">
              <h1 style="font-size:1.3rem; font-weight:900;">🎨 Mars Canyon Mural (${muralIdx + 1} of ${muralSteps.length})</h1>
              <div class="step-pills">
                <span class="step-pill done">✓ 1. Solar Beam</span>
                <span class="step-pill active">2. 🎨 Canyon Mural</span>
              </div>
            </div>

            <div class="mural-layout">
              <div class="mission-clue-card">
                <div style="display:flex; align-items:center; gap:8px;">
                  ${G.Art.beepRoverSVG(true, 68)}
                  <div>
                    <strong style="font-size:0.96rem;">${step.clueTitle}</strong>
                    <p style="font-weight:800; font-size:0.92rem; margin-top:2px;">${step.clueText}</p>
                  </div>
                </div>

                <div class="paint-blobs-row">
                  <button type="button" class="paint-blob-btn ${selectedPrimaries.includes('red') ? 'selected' : ''}" data-paint="red" style="background:#D62839;">Red</button>
                  <button type="button" class="paint-blob-btn ${selectedPrimaries.includes('yellow') ? 'selected' : ''}" data-paint="yellow" style="background:#F6BD16; color:#2B241D; text-shadow:none;">Yellow</button>
                  <button type="button" class="paint-blob-btn ${selectedPrimaries.includes('blue') ? 'selected' : ''}" data-paint="blue" style="background:#2B7DE9;">Blue</button>
                </div>

                <div class="mixer-bowl">
                  <div class="bowl-circle" style="background:${mixedObj ? mixedObj.hex : '#F4EFE6'};"></div>
                  <div>
                    <div style="font-size:0.72rem; font-weight:900; color:var(--ink-soft);">MIXER BOWL</div>
                    <strong style="font-size:1.04rem;">${mixedObj ? mixedObj.name + ' Paint!' : 'Tap Paint!'}</strong>
                  </div>
                  <button type="button" class="btn btn-soft" id="rinse-btn" style="margin-left:auto;">🫧 Rinse</button>
                </div>
              </div>

              <div class="canvas-stage-flex" style="background:#E8A67D; border:3.5px solid var(--ink); border-radius:20px; padding:8px;">
                <canvas id="mars-mural-canvas" class="planet-canvas" width="${W}" height="${H}" style="aspect-ratio:500/310;" aria-label="Interactive Mars Canyon Mural"></canvas>
              </div>
            </div>

            <div class="copilot-bar">
              <button type="button" class="copilot-avatar-btn ${copilot.id}" id="mural-hint-btn" aria-label="Ask Copilot ${copilot.name} for a color tip">
                ${G.Art.astronautSVG(copilot.id, { size: 50, mood: 'happy' })}
              </button>
              <div class="copilot-text-wrap">
                <div class="copilot-name">Copilot ${copilot.name} — Tap for a color tip!</div>
                <p class="copilot-msg" id="mural-msg">${muralMsg}</p>
              </div>
            </div>
          </section>
        </main>
      </div>
    `;

    G.bindTopBar(root);

    const canvas = root.querySelector('#mars-mural-canvas');
    const ctx = canvas.getContext('2d');

    root.querySelectorAll('[data-paint]').forEach(btn => {
      btn.addEventListener('click', () => {
        const col = btn.getAttribute('data-paint');
        G.Audio.splash();
        if (selectedPrimaries.includes(col)) selectedPrimaries = selectedPrimaries.filter(c => c !== col);
        else {
          if (selectedPrimaries.length >= 2) selectedPrimaries.shift();
          selectedPrimaries.push(col);
        }
        renderMural();
      });
    });

    root.querySelector('#rinse-btn').addEventListener('click', () => {
      G.Audio.tap(); selectedPrimaries = []; renderMural();
    });
    root.querySelector('#mural-hint-btn').addEventListener('click', () => {
      G.Audio.tap();
      muralMsg = `Art Tip: ${step.recipeHint}`;
      const el = root.querySelector('#mural-msg');
      if (el) el.textContent = muralMsg;
    });

    canvas.addEventListener('pointerdown', e => {
      const r = canvas.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * W;
      const py = ((e.clientY - r.top) / r.height) * H;

      // Determine clicked mural zone cleanly
      let z = 'sky';
      if (Math.hypot(px - 245, py - 88) < 52) z = 'sun';
      else if (px > 365 && px < 462 && py > 92 && py < 176) z = 'flag';
      else if (py > 168) z = 'field';

      const currentMix = getMixedColor();
      if (!currentMix) {
        G.Audio.gentleOops();
        muralMsg = 'Pick paint blobs first to fill your mixer bowl!';
        const el = root.querySelector('#mural-msg'); if (el) el.textContent = muralMsg;
        return;
      }
      if (z === step.zone && currentMix === step.targetColor) {
        paintedZones[z] = step.targetHex;
        selectedPrimaries = [];
        G.Audio.fanfare();
        G.CanvasArt.spawnBurst(particles, px, py, { count: 28, colors: [step.targetHex, '#FFFDF5', '#FFD166'], gravity: 180 });
        if (muralIdx < muralSteps.length - 1) {
          muralIdx++;
          muralMsg = 'SPLASH!! Gorgeous color! Check Beep’s next Mission Card!';
          setTimeout(() => renderMural(), 420);
        } else {
          muralMsg = 'MASTERPIECE!! The Mars-Bots love their colorful mural!';
          const el = root.querySelector('#mural-msg'); if (el) el.textContent = muralMsg;
          setTimeout(() => completeMars(), 1100);
        }
      } else if (z !== step.zone) {
        G.Audio.gentleOops();
        muralMsg = `Almost! Check the Mission Card — tap the ${step.zone.toUpperCase()} part of the mural!`;
        const el = root.querySelector('#mural-msg'); if (el) el.textContent = muralMsg;
      } else {
        G.Audio.gentleOops();
        muralMsg = `Ooh, that’s ${colorMap[currentMix].name}! Tip: ${step.recipeHint}`;
        const el = root.querySelector('#mural-msg'); if (el) el.textContent = muralMsg;
      }
    });

    let lastTs = performance.now();
    function loop(ts) {
      const dt = Math.min(0.035, (ts - lastTs) / 1000);
      lastTs = ts;
      tNow += dt;

      // Sky
      ctx.fillStyle = paintedZones.sky;
      ctx.fillRect(0, 0, W, 185);
      // Twinkling mural stars
      G.CanvasArt.drawStars(ctx, W, H, tNow, 16, 120);

      // Sun
      ctx.fillStyle = paintedZones.sun;
      ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(245, 88, 48, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2B241D'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('SUN', 245, 93);

      // Soccer Field
      ctx.fillStyle = paintedZones.field;
      ctx.beginPath();
      ctx.moveTo(0, 174); ctx.quadraticCurveTo(250, 146, W, 174);
      ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,253,245,0.75)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(250, 160); ctx.lineTo(250, H); ctx.stroke();
      ctx.beginPath(); ctx.arc(250, 238, 28, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#2B241D'; ctx.font = 'bold 16px sans-serif';
      ctx.fillText('⚽ FIELD', 120, 244);

      // Animated waving #19 Flag!
      const wave = Math.sin(tNow * 5) * 6;
      ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(370, 102); ctx.lineTo(370, 255); ctx.stroke();
      ctx.fillStyle = paintedZones.flag; ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(372, 105);
      ctx.quadraticCurveTo(415, 110 + wave, 456, 126 + wave);
      ctx.lineTo(372, 162);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFFBF2'; ctx.font = 'bold 15px sans-serif';
      ctx.fillText('#19', 398, 138);

      // Cute hopping Mars-Bots celebrating in front!
      [62, 430].forEach((bx, i) => {
        const hop = Math.abs(Math.sin(tNow * 4.5 + i * 2)) * (muralIdx >= 2 ? 12 : 4);
        ctx.save();
        ctx.translate(bx, 272 - hop);
        ctx.fillStyle = i === 0 ? '#7BDFF2' : '#FFD166';
        ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(-18, -22, 36, 30, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2B241D';
        ctx.beginPath(); ctx.arc(-6, -10, 3, 0, Math.PI * 2); ctx.arc(6, -10, 3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(0, -3, 5, 0.1, Math.PI - 0.1); ctx.stroke();
        ctx.restore();
      });

      G.CanvasArt.updateAndDrawParticles(ctx, particles, dt);
      rafId = requestAnimationFrame(loop);
    }

    rafId = requestAnimationFrame(loop);
  }

  function completeMars() {
    cleanup();
    const firstTime = !slot.completed.mars;
    slot.completed.mars = true;
    slot.bolts += firstTime ? 60 : 25;
    if (!slot.facts.includes('mars')) slot.facts.push('mars');
    slot.beacons = G.countBeacons(slot);
    G.saveStore();
    G.Audio.fanfare();

    const fact = G.FACTS.mars;
    root.innerHTML = `
      <div class="screen-shell mars-bg storybook-bg">
        ${G.renderTopBar('Mars Complete!', { showMap: true })}
        <main class="planet-body" style="justify-content:center; align-items:center;">
          <section class="puzzle-card celebrate-card">
            <div style="font-size:2.6rem;">🔴💎🎨🤖</div>
            <h1 style="font-size:1.75rem; font-weight:900;">Mars Beacon Lit, Captain ${pilot.name}!</h1>
            <p style="font-weight:700; color:var(--ink-soft);">Beep is fully charged and the Mars-Bots are throwing a giant color party!</p>
            <div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center;">
              <span class="stat-pill">✨ Unlocked: Triple Spread Blaster!</span>
              <span class="stat-pill">🖌️ Mars Mural Sticker!</span>
              <span class="stat-pill">⭐ +${firstTime ? 60 : 25} Star Bolts!</span>
            </div>
            <div class="fact-card" style="width:100%; text-align:left; background:#FFF9E4;">
              <strong>📘 Space Fact: ${fact.headline}</strong>
              <p style="font-size:0.94rem;">${fact.fact}</p>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center;">
              <button type="button" class="btn btn-primary" id="mars-hangar-btn">🔧 Equip Triple Spread</button>
              <button type="button" class="btn btn-go" id="mars-next-btn" style="font-size:1.1rem;">☄️ Next: Asteroid Belt!</button>
            </div>
          </section>
        </main>
      </div>
    `;
    G.bindTopBar(root);
    root.querySelector('#mars-hangar-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('hangar'); });
    root.querySelector('#mars-next-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('belt'); });
  }

  startMirrors();
};
