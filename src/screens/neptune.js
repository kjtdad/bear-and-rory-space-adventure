// ============================================================
// Screen 10: Neptune — Wind-Tunnel Physics & Falling Star Rhythm!
//   Puzzle 1: Drag-Rotate Wind Turbines to bend glowing Wind-Orbs into Giant Bells!
//   Puzzle 2: Falling Star-Note Rhythm Chimes (Guitar Hero style for kids!)
//   Includes 3-Consecutive-Fail Copilot Help Reminder!
// ============================================================

window.G = window.G || {};
G.Screens = G.Screens || {};

G.Screens.neptune = function (root) {
  const pilot = G.getPilot();
  const copilot = G.getCopilot();
  const slot = G.getSlot();

  let rafId = null;
  function cleanup() { if (rafId) { cancelAnimationFrame(rafId); rafId = null; } }
  G.registerCleanup(cleanup);

  // ---- PUZZLE 1: REAL-TIME WIND-TUNNEL TURBINE STEERING (3 RANDOM STORM MAPS!) ----
  const windMaps = [
    {
      name: 'Supersonic Storm Ridge',
      emitter: { x: 95, y: 270 },
      cloud: { x: 440, y: 260, r: 62 },
      fans: [
        { x: 255, y: 270, angle: 0.45, targetAngle: -0.78 },
        { x: 445, y: 120, angle: -1.1, targetAngle: 0.45 },
        { x: 615, y: 250, angle: 1.4, targetAngle: -0.25 }
      ],
      bell: { x: 765, y: 175, r: 44 }
    },
    {
      name: 'Deep Blue Canyon Draft',
      emitter: { x: 95, y: 155 },
      cloud: { x: 440, y: 175, r: 62 },
      fans: [
        { x: 255, y: 160, angle: -0.6, targetAngle: 0.78 },
        { x: 445, y: 340, angle: 1.1, targetAngle: -0.42 },
        { x: 615, y: 225, angle: -1.3, targetAngle: 0.15 }
      ],
      bell: { x: 765, y: 290, r: 44 }
    },
    {
      name: 'Twin Cloud Gale',
      emitter: { x: 95, y: 325 },
      cloud: { x: 390, y: 295, r: 58 },
      fans: [
        { x: 240, y: 320, angle: 0.7, targetAngle: -0.92 },
        { x: 425, y: 125, angle: -1.3, targetAngle: 0.22 },
        { x: 610, y: 185, angle: 1.5, targetAngle: 0.55 }
      ],
      bell: { x: 760, y: 315, r: 44 }
    }
  ];
  const wMap = windMaps[G.pickVariant('neptune_wind', windMaps.length)];

  function startWindTunnel() {
    cleanup();
    const W = 880, H = 495;
    let fans = wMap.fans.map(f => ({ ...f }));
    let orbs = [], particles = [], ringsHit = 0, targetRings = 4;
    let tNow = 0, spawnCd = 0.2, won = false, dragFan = -1, showHintAngles = false, missedOrbs = 0;

    root.innerHTML = `
      <div class="screen-shell neptune-bg storybook-bg">
        ${G.renderTopBar('Neptune — Wind Tunnel', { showMap: true })}
        <main class="planet-body">
          <section class="puzzle-card">
            <div class="puzzle-header">
              <h1 style="font-size:1.25rem; font-weight:900;">💨 ${wMap.name}: Spin the 3 Wind Turbines to Ring the Bell!</h1>
              <div class="step-pills">
                <span class="step-pill active" id="bell-count">🔔 Rings: 0 / ${targetRings}</span>
                <span class="step-pill">2. 🎶 Rhythm Chimes</span>
              </div>
            </div>
            <div class="canvas-stage-flex">
              <canvas id="neptune-wind-canvas" class="planet-canvas" width="${W}" height="${H}" aria-label="Neptune wind-tunnel turbine physics puzzle"></canvas>
            </div>
            <div class="controls-strip">
              <span class="stat-pill">☝️ Drag (or tap) any white Wind Fan to aim its swirling breeze around the storm cloud!</span>
            </div>
            <div class="copilot-bar">
              <button type="button" class="copilot-avatar-btn ${copilot.id}" id="nep-hint-btn" aria-label="Ask Copilot ${copilot.name} for wind angle help">
                ${G.Art.astronautSVG(copilot.id, { size: 50, mood: 'cheer' })}
              </button>
              <div class="copilot-text-wrap">
                <div class="copilot-name">Copilot ${copilot.name} — Tap for help!</div>
                <p class="copilot-msg" id="nep-msg">Aim each Wind Turbine so the glowing Wind-Orbs curve around the storm cloud into the Golden Bell!</p>
              </div>
            </div>
          </section>
        </main>
      </div>
    `;

    G.bindTopBar(root);
    const canvas = root.querySelector('#neptune-wind-canvas');
    const ctx = canvas.getContext('2d');
    const msgEl = root.querySelector('#nep-msg');
    const bellEl = root.querySelector('#bell-count');
    const failTracker = G.createFailTracker({ btnSelector: '#nep-hint-btn', msgSelector: '#nep-msg' });

    function canvasPt(e) {
      const r = canvas.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
    }

    canvas.addEventListener('pointerdown', e => {
      if (won) return;
      const pt = canvasPt(e);
      dragFan = -1;
      fans.forEach((f, idx) => {
        if (Math.hypot(pt.x - f.x, pt.y - f.y) < 58) {
          dragFan = idx;
          f.angle += 0.42; // Quick tap also nudges rotation smoothly!
          G.Audio.tap();
          canvas.setPointerCapture(e.pointerId);
        }
      });
    });
    canvas.addEventListener('pointermove', e => {
      if (dragFan < 0 || won) return;
      const pt = canvasPt(e);
      const f = fans[dragFan];
      if (Math.hypot(pt.x - f.x, pt.y - f.y) > 14) {
        f.angle = Math.atan2(pt.y - f.y, pt.x - f.x);
      }
    });
    canvas.addEventListener('pointerup', () => { dragFan = -1; });

    root.querySelector('#nep-hint-btn').addEventListener('click', () => {
      G.Audio.tap(); failTracker.reset(); showHintAngles = true;
      if (msgEl) msgEl.textContent = 'Copilot Wind Guides ON! Aim each fan along the dashed green guide arrow!';
    });

    let lastTs = performance.now();
    function loop(ts) {
      const dt = Math.min(0.032, (ts - lastTs) / 1000); lastTs = ts; tNow += dt;

      spawnCd -= dt;
      if (spawnCd <= 0 && !won) {
        spawnCd = 0.85;
        orbs.push({ x: wMap.emitter.x, y: wMap.emitter.y, vx: 195, vy: 0, life: 5.5 });
      }

      orbs.forEach(o => {
        // Fan airflow push cones!
        fans.forEach(f => {
          const dist = Math.hypot(o.x - f.x, o.y - f.y);
          if (dist < 118) {
            const strength = (1 - dist / 118) * 620;
            o.vx += Math.cos(f.angle) * strength * dt;
            o.vy += Math.sin(f.angle) * strength * dt;
          }
        });
        // Speed cap
        const spd = Math.hypot(o.vx, o.vy);
        if (spd > 280) { o.vx = (o.vx / spd) * 280; o.vy = (o.vy / spd) * 280; }
        o.x += o.vx * dt; o.y += o.vy * dt; o.life -= dt;

        // Storm cloud pops orb!
        if (Math.hypot(o.x - wMap.cloud.x, o.y - wMap.cloud.y) < wMap.cloud.r + 8) {
          o.dead = true;
          G.CanvasArt.spawnBurst(particles, o.x, o.y, { count: 6, colors: ['#94A3B8', '#CBD5E1'], maxSpd: 60, gravity: 20 });
          missedOrbs++;
          if (missedOrbs % 4 === 0 && ringsHit === 0) failTracker.fail();
        }

        // Giant Golden Bell hit!!
        if (!o.dead && Math.hypot(o.x - wMap.bell.x, o.y - wMap.bell.y) < wMap.bell.r + 10) {
          o.dead = true;
          ringsHit++;
          G.Audio.chime(ringsHit % 5);
          G.CanvasArt.spawnBurst(particles, wMap.bell.x, wMap.bell.y, { count: 22, symbol: ['🔔', '♪', '★'], colors: ['#FFD166', '#7BDFF2', '#FFF'] });
          if (bellEl) bellEl.textContent = `🔔 Rings: ${Math.min(targetRings, ringsHit)} / ${targetRings}`;
          if (ringsHit >= targetRings && !won) {
            won = true; failTracker.reset(); G.Audio.fanfare();
            if (msgEl) msgEl.textContent = 'WIND BELLS RINGING!! Now get ready for Falling Star-Note Rhythm Chimes!!';
            setTimeout(() => startRhythmChimes(), 1450);
          }
        }
      });
      orbs = orbs.filter(o => !o.dead && o.life > 0 && o.x > -20 && o.x < W + 20 && o.y > -20 && o.y < H + 20);

      // Render Wind-Tunnel Scene
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#0D1C4A'); sky.addColorStop(0.6, '#234FA8'); sky.addColorStop(1, '#5D98F0');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      G.CanvasArt.drawStars(ctx, W, H, tNow, 34, 340);

      // Emitter Cliff Nozzle
      ctx.fillStyle = '#7BDFF2'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(wMap.emitter.x - 36, wMap.emitter.y - 24, 52, 48, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2B241D'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('💨', wMap.emitter.x - 10, wMap.emitter.y + 5);

      // Storm Cloud Hazard
      ctx.save(); ctx.translate(wMap.cloud.x, wMap.cloud.y);
      ctx.fillStyle = '#475569'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, wMap.cloud.r - 12, 0, Math.PI * 2); ctx.arc(-32, 10, 32, 0, Math.PI * 2); ctx.arc(32, 10, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.font = '26px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('⛈️', 0, 10); ctx.restore();

      // 3 Draggable Wind Turbines
      fans.forEach(f => {
        ctx.save(); ctx.translate(f.x, f.y);
        // Copilot target guide arrow
        if (showHintAngles) {
          ctx.save(); ctx.rotate(f.targetAngle);
          ctx.strokeStyle = '#7EE0A3'; ctx.lineWidth = 5; ctx.setLineDash([6, 5]);
          ctx.beginPath(); ctx.moveTo(28, 0); ctx.lineTo(86, 0); ctx.stroke(); ctx.restore();
        }
        // Visible Wind Stream Cone!
        ctx.save(); ctx.rotate(f.angle);
        const coneGrad = ctx.createLinearGradient(0, 0, 110, 0);
        coneGrad.addColorStop(0, 'rgba(123, 223, 242, 0.52)'); coneGrad.addColorStop(1, 'rgba(123, 223, 242, 0)');
        ctx.fillStyle = coneGrad;
        ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(112, -46); ctx.lineTo(112, 46); ctx.lineTo(0, 18); ctx.closePath(); ctx.fill();
        // Aim Arrow
        ctx.strokeStyle = '#FFFDF5'; ctx.lineWidth = 4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(62, 0); ctx.lineTo(50, -10); ctx.moveTo(62, 0); ctx.lineTo(50, 10); ctx.stroke();
        ctx.restore();
        // Turbine Hub
        ctx.fillStyle = '#FFFBF2'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.rotate(tNow * 6);
        ctx.strokeStyle = '#3B82F6'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(16, 0); ctx.moveTo(0, -16); ctx.lineTo(0, 16); ctx.stroke();
        ctx.restore();
      });

      // Giant Golden Bell!
      ctx.save(); ctx.translate(wMap.bell.x, wMap.bell.y);
      ctx.fillStyle = won ? '#7EE0A3' : '#FFD166'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, wMap.bell.r + (ringsHit > 0 ? Math.sin(tNow * 10) * 3 : 0), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.font = '32px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🔔', 0, 11); ctx.restore();

      // Glowing Wind-Orbs
      orbs.forEach(o => {
        ctx.fillStyle = 'rgba(181, 238, 255, 0.4)'; ctx.beginPath(); ctx.arc(o.x, o.y, 16, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFDF5'; ctx.strokeStyle = '#5CE1E6'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(o.x, o.y, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });

      G.CanvasArt.drawAstronaut(ctx, pilot.id, 90, 422, { t: tNow, scale: 0.82, facing: 1, cheer: won });
      G.CanvasArt.drawAstronaut(ctx, copilot.id, 788, 422, { t: tNow, scale: 0.8, facing: -1, cheer: won });
      G.CanvasArt.updateAndDrawParticles(ctx, particles, dt);
      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);
  }

  // ---- PUZZLE 2: FALLING STAR-NOTE RHYTHM CHIMES (GUITAR HERO FOR KIDS!) ----
  const rhythmSongs = [
    { name: 'Blue Gale Anthem',    pattern: [0, 1, 2, 3, 4, 3, 2, 1, 2, 4, 0, 2] },
    { name: 'Trident Chime Dance', pattern: [4, 2, 3, 1, 2, 0, 1, 3, 4, 2, 4, 3] },
    { name: 'Deep Ocean Harmony',  pattern: [1, 3, 2, 4, 0, 2, 4, 3, 1, 0, 2, 4] }
  ];
  const chosenSong = rhythmSongs[G.pickVariant('neptune_song', rhythmSongs.length)];

  function startRhythmChimes() {
    cleanup();
    const W = 880, H = 495, hitY = 390;
    const lanes = [
      { id: 0, label: '♪ Do', color: '#FF758F', x: 200, flash: 0 },
      { id: 1, label: '♫ Re', color: '#FFD166', x: 320, flash: 0 },
      { id: 2, label: '♪ Mi', color: '#67D59C', x: 440, flash: 0 },
      { id: 3, label: '♫ Sol', color: '#7BDFF2', x: 560, flash: 0 },
      { id: 4, label: '★ Do!', color: '#C77DFF', x: 680, flash: 0 }
    ];

    let fallingNotes = [], nextSpawnIdx = 0, spawnCd = 0.6;
    let hits = 0, goalHits = 10, streak = 0, chillMode = false, won = false, tNow = 0, particles = [];
    let feedbackText = '', feedbackTimer = 0;

    root.innerHTML = `
      <div class="screen-shell neptune-bg storybook-bg">
        ${G.renderTopBar('Neptune — Rhythm Chimes!', { showMap: true })}
        <main class="planet-body">
          <section class="puzzle-card">
            <div class="puzzle-header">
              <h1 style="font-size:1.25rem; font-weight:900;">🎶 ${chosenSong.name}: Tap Each Chime When the Star Hits the Gold Line!</h1>
              <div class="step-pills">
                <span class="step-pill done">✓ 1. Wind Tunnel</span>
                <span class="step-pill active" id="rhythm-score">⭐ Hits: 0 / ${goalHits}</span>
              </div>
            </div>
            <div class="canvas-stage-flex">
              <canvas id="neptune-symph-canvas" class="planet-canvas" width="${W}" height="${H}" aria-label="Falling star-note rhythm game"></canvas>
            </div>
            <div class="controls-strip">
              ${lanes.map(l => `<button type="button" class="btn" data-chime="${l.id}" style="background:${l.color}; padding:7px 14px;">${l.label}</button>`).join('')}
            </div>
            <div class="copilot-bar">
              <button type="button" class="copilot-avatar-btn ${copilot.id}" id="symph-hint-btn" aria-label="Ask Copilot ${copilot.name} to slow tempo">
                ${G.Art.astronautSVG(copilot.id, { size: 50, mood: 'cheer' })}
              </button>
              <div class="copilot-text-wrap">
                <div class="copilot-name">Copilot ${copilot.name} — Tap for Chill Tempo!</div>
                <p class="copilot-msg" id="symph-msg">Tap the matching Chime right as a glowing Star crosses the golden Harmony Line!</p>
              </div>
            </div>
          </section>
        </main>
      </div>
    `;

    G.bindTopBar(root);
    const canvas = root.querySelector('#neptune-symph-canvas');
    const ctx = canvas.getContext('2d');
    const msgEl = root.querySelector('#symph-msg');
    const scoreEl = root.querySelector('#rhythm-score');
    const failTracker = G.createFailTracker({ btnSelector: '#symph-hint-btn', msgSelector: '#symph-msg' });

    function hitLane(laneId) {
      if (won) return;
      lanes[laneId].flash = 1.0;
      G.Audio.chime(laneId);
      // Find closest falling star in this lane within forgiving timing window (68px)!
      const match = fallingNotes.find(n => !n.hit && n.lane === laneId && Math.abs(n.y - hitY) < 68);
      if (match) {
        match.hit = true;
        hits++; streak++;
        failTracker.reset();
        const isPerfect = Math.abs(match.y - hitY) < 28;
        feedbackText = isPerfect ? `✨ PERFECT! x${streak}` : `👍 GREAT! x${streak}`;
        feedbackTimer = 0.7;
        G.CanvasArt.spawnBurst(particles, lanes[laneId].x, hitY, { count: isPerfect ? 20 : 12, symbol: ['♪', '★'], colors: [lanes[laneId].color, '#FFD166', '#FFF'] });
        if (scoreEl) scoreEl.textContent = `⭐ Hits: ${hits} / ${goalHits}`;
        if (hits >= goalHits) {
          won = true; G.Audio.grandSymphony();
          G.CanvasArt.spawnBurst(particles, W / 2, 200, { count: 60, symbol: ['🌊', '♪', '★', '🎉'], upBias: 110 });
          if (msgEl) msgEl.textContent = 'ROCKSTAR SYMPHONY!! The Deep-Space Gate to Pluto & the Kuiper Belt is open!';
          setTimeout(() => completeNeptune(), 1650);
        }
      } else {
        streak = 0;
      }
    }

    root.querySelectorAll('[data-chime]').forEach(btn => btn.addEventListener('click', () => hitLane(Number(btn.getAttribute('data-chime')))));
    canvas.addEventListener('pointerdown', e => {
      const r = canvas.getBoundingClientRect(); const px = ((e.clientX - r.left) / r.width) * W;
      lanes.forEach(l => { if (Math.abs(px - l.x) < 55) hitLane(l.id); });
    });
    root.querySelector('#symph-hint-btn').addEventListener('click', () => {
      G.Audio.tap(); failTracker.reset(); chillMode = true;
      if (msgEl) msgEl.textContent = 'Copilot Chill Tempo ON! Falling star-notes are now slower and super easy to catch!';
    });

    let lastTs = performance.now();
    function loop(ts) {
      const dt = Math.min(0.035, (ts - lastTs) / 1000); lastTs = ts; tNow += dt;
      if (feedbackTimer > 0) feedbackTimer -= dt;
      lanes.forEach(l => { l.flash = Math.max(0, l.flash - dt * 3.5); });

      if (!won) {
        spawnCd -= dt;
        if (spawnCd <= 0) {
          spawnCd = chillMode ? 1.35 : 0.96;
          const lane = chosenSong.pattern[nextSpawnIdx % chosenSong.pattern.length];
          nextSpawnIdx++;
          fallingNotes.push({ lane, y: 24, hit: false });
        }
        const fallSpeed = chillMode ? 115 : 165;
        fallingNotes.forEach(n => {
          n.y += fallSpeed * dt;
          if (!n.hit && n.y > hitY + 72) {
            n.hit = true; // missed note
            streak = 0;
            failTracker.fail();
          }
        });
        fallingNotes = fallingNotes.filter(n => !n.hit);
      }

      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#0D1C4A'); sky.addColorStop(0.65, '#1F479E'); sky.addColorStop(1, '#5893F0');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      G.CanvasArt.drawStars(ctx, W, H, tNow, 40, 340);

      // 5 Vertical Rhythm Tracks
      lanes.forEach(l => {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.fillRect(l.x - 38, 0, 76, H);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(l.x, 0); ctx.lineTo(l.x, hitY); ctx.stroke();
      });

      // Golden Harmony Hit Line!
      ctx.strokeStyle = '#FFD166'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(140, hitY); ctx.lineTo(740, hitY); ctx.stroke();

      // Target Chime Pads on Harmony Line
      lanes.forEach(l => {
        const s = 1 + l.flash * 0.18;
        ctx.save(); ctx.translate(l.x, hitY); ctx.scale(s, s);
        ctx.fillStyle = l.color; ctx.strokeStyle = l.flash > 0.1 ? '#FFFFFF' : '#2B241D'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2B241D'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(l.label, 0, 5);
        ctx.restore();
      });

      // Falling Musical Star-Notes
      fallingNotes.forEach(n => {
        const l = lanes[n.lane];
        ctx.save(); ctx.translate(l.x, n.y);
        ctx.fillStyle = 'rgba(255, 224, 102, 0.35)'; ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = l.color; ctx.strokeStyle = '#FFFDF5'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2B241D'; ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('♪', 0, 6);
        ctx.restore();
      });

      if (feedbackTimer > 0) {
        ctx.fillStyle = '#FFE066'; ctx.font = 'bold 28px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(feedbackText, W / 2, 110);
      }

      G.CanvasArt.drawAstronaut(ctx, pilot.id, 88, 395, { t: tNow, scale: 0.9, facing: 1, cheer: won || streak >= 3 });
      G.CanvasArt.drawAstronaut(ctx, copilot.id, 792, 395, { t: tNow, scale: 0.88, facing: -1, cheer: won || streak >= 3 });
      G.CanvasArt.updateAndDrawParticles(ctx, particles, dt);
      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);
  }

  function completeNeptune() {
    cleanup();
    const firstTime = !slot.completed.neptune;
    slot.completed.neptune = true;
    slot.bolts += firstTime ? 80 : 30;
    if (!slot.facts.includes('neptune')) slot.facts.push('neptune');
    slot.beacons = G.countBeacons(slot);
    const nextCoopPilot = G.advanceCoopTurn();
    G.saveStore();
    G.Audio.fanfare();

    const fact = G.FACTS.neptune;
    root.innerHTML = `
      <div class="screen-shell neptune-bg storybook-bg">
        ${G.renderTopBar('Neptune Complete!', { showMap: true })}
        <main class="planet-body" style="justify-content:center; align-items:center;">
          <section class="puzzle-card celebrate-card">
            <div style="font-size:2.4rem;">🔵💎🌊🎶</div>
            <h1 style="font-size:1.65rem; font-weight:900;">Neptune Beacon Lit, Captain ${pilot.name}!</h1>
            ${G.renderCoopPassBanner(nextCoopPilot)}
            <div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center;">
              <span class="stat-pill">🌌 Neptune Nova Paint!</span>
              <span class="stat-pill">⭐ +${firstTime ? 80 : 30} Star Bolts!</span>
            </div>
            <div class="fact-card" style="width:100%; text-align:left; background:#FFF9E4;">
              <strong>📘 Space Fact: ${fact.headline}</strong>
              <p style="font-size:0.9rem;">${fact.fact}</p>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center;">
              <button type="button" class="btn btn-primary" id="nep-hangar-btn">🔧 Visit Hangar</button>
              <button type="button" class="btn btn-go" id="nep-next-btn" style="font-size:1.08rem;">💜 Next: Comet Dodge to Kuiper Belt!</button>
            </div>
          </section>
        </main>
      </div>
    `;
    G.bindTopBar(root);
    root.querySelector('#nep-hangar-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('hangar'); });
    root.querySelector('#nep-next-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('flight6'); });
  }

  startWindTunnel();
};
