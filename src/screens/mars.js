// ============================================================
// Screen 6: Mars — Upgraded Dynamic Controls & Challenge!
//   Puzzle 1: 4-State Mirrors + Crystal Beam Splitter (Power BOTH Beep & Battery!)
//   Puzzle 2: Real Finger-Scrub Paintbrush Mural + White Tint Mixing!
//   Includes 3-Consecutive-Fail Copilot Help Reminder!
// ============================================================

window.G = window.G || {};
G.Screens = G.Screens || {};

G.Screens.mars = function (root) {
  const pilot = G.getPilot();
  const copilot = G.getCopilot();
  const slot = G.getSlot();

  let rafId = null;
  function cleanup() { if (rafId) { cancelAnimationFrame(rafId); rafId = null; } }
  G.registerCleanup(cleanup);

  // 4-state mirrors cycle: '/' -> '\\' -> 'O' (pass-through ring) -> '|' (blocker)
  const STATES = ['/', '\\', 'O', '|'];
  const STATE_ANGLE = { '/': -Math.PI / 4, '\\': Math.PI / 4, 'O': 0, '|': Math.PI / 2 };

  // ---- 3 MATHEMATICALLY VERIFIED BEAM-SPLITTER PACKS (6 PUZZLES!) ----
  const mirrorPacks = [
    [
      {
        title: 'Prism Split Canyon (1/2)', cols: 6, rows: 4,
        sun: { x: 0, y: 1, dx: 1, dy: 0 }, splitter: { x: 2, y: 1 },
        beep: { x: 5, y: 3 }, battery: { x: 5, y: 0 },
        boulders: [{ x: 4, y: 1 }, { x: 3, y: 2 }],
        mirrors: [
          { x: 2, y: 0, type: '|', sol: '/' },
          { x: 2, y: 3, type: '/', sol: '\\' },
          { x: 4, y: 2, type: 'O', sol: 'O' }
        ]
      },
      {
        title: 'Twin Power Grid (2/2)', cols: 6, rows: 4,
        sun: { x: 0, y: 0, dx: 1, dy: 0 }, splitter: { x: 2, y: 2 },
        beep: { x: 5, y: 0 }, battery: { x: 2, y: 3 },
        boulders: [{ x: 3, y: 0 }, { x: 3, y: 1 }, { x: 4, y: 3 }],
        mirrors: [
          { x: 2, y: 0, type: '/', sol: '\\' },
          { x: 0, y: 2, type: '|', sol: '/' },
          { x: 0, y: 3, type: '/', sol: '\\' },
          { x: 5, y: 2, type: '\\', sol: '/' }
        ]
      }
    ],
    [
      {
        title: 'Red Mesa Splitter (1/2)', cols: 6, rows: 4,
        sun: { x: 0, y: 2, dx: 1, dy: 0 }, splitter: { x: 2, y: 2 },
        beep: { x: 5, y: 3 }, battery: { x: 4, y: 1 },
        boulders: [{ x: 3, y: 2 }, { x: 5, y: 1 }],
        mirrors: [
          { x: 2, y: 0, type: '\\', sol: '/' },
          { x: 4, y: 0, type: '|', sol: '\\' },
          { x: 2, y: 3, type: 'O', sol: '\\' }
        ]
      },
      {
        title: 'Dual Relay Maze (2/2)', cols: 6, rows: 4,
        sun: { x: 0, y: 3, dx: 1, dy: 0 }, splitter: { x: 3, y: 1 },
        beep: { x: 5, y: 3 }, battery: { x: 5, y: 0 },
        boulders: [{ x: 2, y: 3 }, { x: 4, y: 1 }, { x: 2, y: 2 }],
        mirrors: [
          { x: 1, y: 3, type: '|', sol: '/' },
          { x: 1, y: 1, type: '\\', sol: '/' },
          { x: 3, y: 0, type: 'O', sol: '/' },
          { x: 3, y: 3, type: '/', sol: '\\' }
        ]
      }
    ],
    [
      {
        title: 'Olympus Beam Split (1/2)', cols: 6, rows: 4,
        sun: { x: 0, y: 1, dx: 1, dy: 0 }, splitter: { x: 3, y: 2 },
        beep: { x: 5, y: 3 }, battery: { x: 1, y: 2 },
        boulders: [{ x: 2, y: 1 }, { x: 4, y: 0 }, { x: 3, y: 3 }],
        mirrors: [
          { x: 1, y: 1, type: '|', sol: '/' },
          { x: 1, y: 0, type: '\\', sol: '/' },
          { x: 3, y: 0, type: '/', sol: '\\' },
          { x: 5, y: 2, type: 'O', sol: '\\' }
        ]
      },
      {
        title: 'Summit Prism Circuit (2/2)', cols: 6, rows: 4,
        sun: { x: 0, y: 2, dx: 1, dy: 0 }, splitter: { x: 3, y: 1 },
        beep: { x: 5, y: 0 }, battery: { x: 1, y: 0 },
        boulders: [{ x: 2, y: 2 }, { x: 4, y: 2 }, { x: 3, y: 0 }],
        mirrors: [
          { x: 1, y: 2, type: '|', sol: '\\' },
          { x: 1, y: 3, type: '/', sol: '\\' },
          { x: 3, y: 3, type: '\\', sol: '/' },
          { x: 1, y: 1, type: 'O', sol: '\\' },
          { x: 5, y: 1, type: '|', sol: '/' }
        ]
      }
    ]
  ];

  const mirrorStages = mirrorPacks[G.pickVariant('mars_mirrors', mirrorPacks.length)];
  let mirrorStage = 0;
  let mirrorMsg = 'Power BOTH Beep AND the Battery Tower using the Crystal Prism Splitter (◆)! Tap mirrors to rotate 4 ways!';
  let activeMirrors = mirrorStages[0].mirrors.map(m => ({ ...m, angle: STATE_ANGLE[m.type] }));
  let solved = false;
  let hintMirrorIdx = -1;

  function traceAllBeams(st, mirrors) {
    const segments = [];
    const queue = [{ x: st.sun.x, y: st.sun.y, dx: st.sun.dx, dy: st.sun.dy }];
    let hitBeep = false, hitBatt = false;
    let totalBranches = 0;

    while (queue.length > 0 && totalBranches < 8) {
      totalBranches++;
      const cur = queue.shift();
      const path = [{ x: cur.x, y: cur.y }];
      let cx = cur.x, cy = cur.y, dx = cur.dx, dy = cur.dy;

      for (let step = 0; step < 26; step++) {
        cx += dx; cy += dy;
        if (cx < 0 || cx >= st.cols || cy < 0 || cy >= st.rows) {
          path.push({ x: cx - dx * 0.45, y: cy - dy * 0.45 });
          break;
        }
        path.push({ x: cx, y: cy });
        if (cx === st.beep.x && cy === st.beep.y) { hitBeep = true; break; }
        if (cx === st.battery.x && cy === st.battery.y) { hitBatt = true; break; }
        if (st.boulders.some(b => b.x === cx && b.y === cy)) break;

        if (st.splitter && cx === st.splitter.x && cy === st.splitter.y) {
          // Split perpendicular to incoming beam!
          if (dx !== 0) {
            queue.push({ x: cx, y: cy, dx: 0, dy: -1 });
            queue.push({ x: cx, y: cy, dx: 0, dy: 1 });
          } else {
            queue.push({ x: cx, y: cy, dx: -1, dy: 0 });
            queue.push({ x: cx, y: cy, dx: 1, dy: 0 });
          }
          break;
        }

        const m = mirrors.find(item => item.x === cx && item.y === cy);
        if (m) {
          if (m.type === '/') { const ndx = -dy; dy = -dx; dx = ndx; }
          else if (m.type === '\\') { const ndx = dy; dy = dx; dx = ndx; }
          else if (m.type === '|') { break; } // Blocker stops beam!
          // 'O' passes straight through!
        }
      }
      segments.push(path);
    }
    return { segments, hitBeep, hitBatt };
  }

  function startMirrors() {
    cleanup();
    const st = mirrorStages[mirrorStage];
    const W = 880, H = 495, padX = 76, padY = 58;
    const cellW = (W - padX * 2) / st.cols, cellH = (H - padY * 2) / st.rows;
    let tNow = 0, particles = [], tapsSinceProgress = 0;
    hintMirrorIdx = -1;
    const dust = Array.from({ length: 18 }, (_, i) => ({ x: (i * 63) % W, y: (i * 37) % H, spd: 18 + (i % 4) * 9, r: 2 + (i % 3) }));
    const cellCenter = (gx, gy) => ({ x: padX + (gx + 0.5) * cellW, y: padY + (gy + 0.5) * cellH });

    root.innerHTML = `
      <div class="screen-shell mars-bg storybook-bg">
        ${G.renderTopBar('Planet Mars — Prism Beams', { showMap: true })}
        <main class="planet-body">
          <section class="puzzle-card">
            <div class="puzzle-header">
              <h1 style="font-size:1.25rem; font-weight:900;">☀️ ${st.title} — Power BOTH Beep &amp; 🔋 Battery!</h1>
              <div class="step-pills">
                <span class="step-pill active">1. ☀️ Prism Beams</span>
                <span class="step-pill">2. 🎨 Finger-Paint Mural</span>
              </div>
            </div>
            <div class="canvas-stage-flex">
              <canvas id="mars-mirror-canvas" class="planet-canvas" width="${W}" height="${H}" aria-label="Mars 4-state solar mirror and crystal prism puzzle"></canvas>
            </div>
            <div class="copilot-bar">
              <button type="button" class="copilot-avatar-btn ${copilot.id}" id="mars-hint-btn" aria-label="Ask Copilot ${copilot.name} for mirror help">
                ${G.Art.astronautSVG(copilot.id, { size: 50, mood: 'happy' })}
              </button>
              <div class="copilot-text-wrap">
                <div class="copilot-name">Copilot ${copilot.name} — Tap for help!</div>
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
    const failTracker = G.createFailTracker({ btnSelector: '#mars-hint-btn', msgSelector: '#mars-msg' });

    canvas.addEventListener('pointerdown', e => {
      if (solved) return;
      const rect = canvas.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * W, py = ((e.clientY - rect.top) / rect.height) * H;
      for (let i = 0; i < activeMirrors.length; i++) {
        const m = activeMirrors[i];
        const mp = cellCenter(m.x, m.y);
        if (Math.hypot(px - mp.x, py - mp.y) < 54) {
          m.type = STATES[(STATES.indexOf(m.type) + 1) % STATES.length];
          if (i === hintMirrorIdx && m.type === m.sol) hintMirrorIdx = -1;
          G.Audio.mirrorPlink();
          G.CanvasArt.spawnBurst(particles, mp.x, mp.y, { count: 8, colors: ['#FFF49E', '#7BDFF2'], gravity: 40, maxSpd: 90 });

          const res = traceAllBeams(st, activeMirrors);
          if (res.hitBeep && res.hitBatt) {
            solved = true; failTracker.reset(); G.Audio.fanfare();
            const bp = cellCenter(st.beep.x, st.beep.y), tp = cellCenter(st.battery.x, st.battery.y);
            G.CanvasArt.spawnBurst(particles, bp.x, bp.y, { count: 30, symbol: ['⚡', '★'], colors: ['#7BF1A8', '#FFD166'] });
            G.CanvasArt.spawnBurst(particles, tp.x, tp.y, { count: 30, symbol: ['🔋', '✨'], colors: ['#7BF1A8', '#7BDFF2'] });
            mirrorMsg = mirrorStage === 0 ? 'DUAL POWER!! Both Beep & Battery charged! Ready for Canyon #2?' : 'WOOHOO!! Beep is fully charged! Time to finger-paint the Mars Mural!';
            if (msgEl) msgEl.textContent = mirrorMsg;
            setTimeout(() => {
              if (mirrorStage < mirrorStages.length - 1) {
                mirrorStage++;
                activeMirrors = mirrorStages[mirrorStage].mirrors.map(item => ({ ...item, angle: STATE_ANGLE[item.type] }));
                solved = false; mirrorMsg = 'Canyon #2! Route the split beam to BOTH Beep & the Battery Tower!';
                startMirrors();
              } else { cleanup(); renderMural(); }
            }, 1450);
          } else {
            // Count fruitless full cycles (every 4 taps without solving increments fail tracker)
            tapsSinceProgress++;
            if (tapsSinceProgress % 4 === 0) failTracker.fail();
          }
          break;
        }
      }
    });

    root.querySelector('#mars-hint-btn').addEventListener('click', () => {
      G.Audio.tap(); failTracker.reset();
      const wrongIdx = activeMirrors.findIndex(m => m.type !== m.sol);
      if (wrongIdx >= 0) {
        hintMirrorIdx = wrongIdx;
        const targetName = activeMirrors[wrongIdx].sol === '/' ? 'a forward slash ( / )' : 'a backslash ( \\ )';
        mirrorMsg = `Copilot Tip: Look at the glowing GREEN mirror! Tap it until it tilts like ${targetName}!`;
        if (msgEl) msgEl.textContent = mirrorMsg;
      }
    });

    let lastTs = performance.now();
    function loop(ts) {
      const dt = Math.min(0.035, (ts - lastTs) / 1000); lastTs = ts; tNow += dt;
      activeMirrors.forEach(m => {
        const target = STATE_ANGLE[m.type];
        m.angle += (target - m.angle) * Math.min(1, dt * 14);
      });
      const { segments, hitBeep, hitBatt } = traceAllBeams(st, activeMirrors);

      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#F6BE88'); grad.addColorStop(0.28, '#E07A52'); grad.addColorStop(1, '#B34729');
      ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = 'rgba(255, 236, 204, 0.35)';
      dust.forEach(d => { d.x = (d.x + d.spd * dt) % W; ctx.beginPath(); ctx.arc(d.x, d.y + Math.sin(tNow * 2 + d.x * 0.02) * 5, d.r, 0, Math.PI * 2); ctx.fill(); });

      // All Split Sunbeam Segments
      segments.forEach(path => {
        ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(255, 232, 115, 0.42)'; ctx.lineWidth = 20 + Math.sin(tNow * 6) * 2;
        ctx.beginPath(); path.forEach((p, idx) => { const c = cellCenter(p.x, p.y); if (idx === 0) ctx.moveTo(c.x, c.y); else ctx.lineTo(c.x, c.y); }); ctx.stroke();
        ctx.strokeStyle = '#FFF6A8'; ctx.lineWidth = 7; ctx.stroke();
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3.5; ctx.setLineDash([10, 20]); ctx.lineDashOffset = -tNow * 140; ctx.stroke();
        ctx.restore();
      });

      // Sun
      const sunPt = cellCenter(st.sun.x, st.sun.y);
      ctx.save(); ctx.translate(sunPt.x, sunPt.y);
      ctx.fillStyle = '#FFD166'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2B241D'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('SUN ☀', 0, 5); ctx.restore();

      // Crystal Beam Splitter (◆)
      const sp = cellCenter(st.splitter.x, st.splitter.y);
      ctx.save(); ctx.translate(sp.x, sp.y);
      ctx.fillStyle = 'rgba(199, 125, 255, 0.35)'; ctx.beginPath(); ctx.arc(0, 0, 40 + Math.sin(tNow * 5) * 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E0AAFF'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(30, 0); ctx.lineTo(0, 30); ctx.lineTo(-30, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2B241D'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('SPLIT', 0, 4); ctx.restore();

      // Boulders
      st.boulders.forEach(b => {
        const bp = cellCenter(b.x, b.y);
        ctx.fillStyle = '#7E3122'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.roundRect(bp.x - 30, bp.y - 22, 60, 44, 16); ctx.fill(); ctx.stroke();
      });

      // 4-State Interactive Mirrors
      activeMirrors.forEach((m, idx) => {
        const mp = cellCenter(m.x, m.y);
        const isHinted = idx === hintMirrorIdx;
        ctx.save();
        ctx.fillStyle = isHinted ? '#A8F5C2' : 'rgba(255, 251, 242, 0.9)';
        ctx.strokeStyle = isHinted ? '#2A9D8F' : '#2B241D'; ctx.lineWidth = isHinted ? 5 : 3.5;
        ctx.beginPath(); ctx.arc(mp.x, mp.y, 35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.translate(mp.x, mp.y);
        if (m.type === 'O') {
          ctx.strokeStyle = '#48BFE3'; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.stroke();
        } else if (m.type === '|') {
          ctx.fillStyle = '#8D6E63'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.roundRect(-9, -24, 18, 48, 6); ctx.fill(); ctx.stroke();
        } else {
          ctx.rotate(m.angle);
          ctx.fillStyle = '#7BDFF2'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.roundRect(-27, -8, 54, 16, 8); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      });

      // Mars Battery Tower (Target #2!)
      const tp = cellCenter(st.battery.x, st.battery.y);
      ctx.save(); ctx.translate(tp.x, tp.y);
      if (hitBatt) { ctx.fillStyle = 'rgba(123, 241, 168, 0.38)'; ctx.beginPath(); ctx.arc(0, 0, 46, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = hitBatt ? '#7EE0A3' : '#4E6E8E'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(-24, -28, 48, 56, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFD166'; ctx.beginPath(); ctx.roundRect(-10, -35, 20, 8, 3); ctx.fill(); ctx.stroke();
      ctx.font = '24px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(hitBatt ? '⚡' : '🔋', 0, 9); ctx.restore();

      // Beep the Rover (Target #1!)
      const bp = cellCenter(st.beep.x, st.beep.y);
      const bHop = hitBeep ? -Math.abs(Math.sin(tNow * 10)) * 10 : 0;
      ctx.save(); ctx.translate(bp.x, bp.y + bHop);
      if (hitBeep) { ctx.fillStyle = 'rgba(123, 241, 168, 0.38)'; ctx.beginPath(); ctx.arc(0, 0, 48, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#F6F1E3'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(-34, -12, 68, 32, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = hitBeep ? '#FFD166' : '#4E6E8E'; ctx.beginPath(); ctx.roundRect(-24, -24, 32, 12, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2F3E46'; ctx.beginPath(); ctx.roundRect(4, -32, 28, 20, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = hitBeep ? '#7BF1A8' : '#FFADAD';
      ctx.beginPath(); ctx.arc(13, -22, 3.8, 0, Math.PI * 2); ctx.arc(23, -22, 3.8, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      G.CanvasArt.drawAstronaut(ctx, pilot.id, 66, 425, { t: tNow, scale: 0.76, facing: 1, cheer: solved });
      G.CanvasArt.drawAstronaut(ctx, copilot.id, 818, 425, { t: tNow, scale: 0.76, facing: -1, cheer: solved });
      G.CanvasArt.updateAndDrawParticles(ctx, particles, dt);
      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);
  }

  // ---- PUZZLE 2: FINGER-SCRUB PAINTBRUSH MURAL + 4 MIXERS (RED, YELLOW, BLUE, WHITE!) ----
  const muralThemes = [
    {
      name: 'Soccer Stadium Mural', labels: { sun: 'SUN', field: '⚽ FIELD', flag: '#19' },
      steps: [
        { zone: 'field', targetColor: 'green',  targetHex: '#52B788', clueText: 'Mix GREEN, then scrub your finger across the FIELD to paint it!', recipeHint: 'Yellow + Blue = Green!' },
        { zone: 'sun',   targetColor: 'orange', targetHex: '#F77F00', clueText: 'Mix ORANGE, then scrub across the SUN to paint it!', recipeHint: 'Red + Yellow = Orange!' },
        { zone: 'sky',   targetColor: 'sky',    targetHex: '#7BDFF2', clueText: 'Mix SKY BLUE, then scrub across the SKY!', recipeHint: 'Blue + White = Sky Blue!' },
        { zone: 'flag',  targetColor: 'pink',   targetHex: '#FF85A1', clueText: 'Mix cosmic PINK, then paint the #19 FLAG!', recipeHint: 'Red + White = Pink!' }
      ]
    },
    {
      name: 'Space Band Stage Mural', labels: { sun: '🎸 SPOT', field: '🎵 STAGE', flag: '♪' },
      steps: [
        { zone: 'sky',   targetColor: 'purple', targetHex: '#7B5EA7', clueText: 'Mix PURPLE, then scrub the SKY to paint it!', recipeHint: 'Red + Blue = Purple!' },
        { zone: 'sun',   targetColor: 'orange', targetHex: '#F77F00', clueText: 'Mix ORANGE, then scrub the SPOTLIGHT!', recipeHint: 'Red + Yellow = Orange!' },
        { zone: 'field', targetColor: 'green',  targetHex: '#52B788', clueText: 'Mix GREEN, then paint the concert STAGE!', recipeHint: 'Yellow + Blue = Green!' },
        { zone: 'flag',  targetColor: 'pink',   targetHex: '#FF85A1', clueText: 'Mix PINK, then paint the ♪ BANNER!', recipeHint: 'Red + White = Pink!' }
      ]
    },
    {
      name: 'Cosmic Rocket Park Mural', labels: { sun: '🪐 MOON', field: '🚀 PARK', flag: '★' },
      steps: [
        { zone: 'sky',   targetColor: 'sky',    targetHex: '#7BDFF2', clueText: 'Mix SKY BLUE, then finger-paint the SKY!', recipeHint: 'Blue + White = Sky Blue!' },
        { zone: 'field', targetColor: 'green',  targetHex: '#52B788', clueText: 'Mix GREEN, then scrub across the PARK!', recipeHint: 'Yellow + Blue = Green!' },
        { zone: 'sun',   targetColor: 'purple', targetHex: '#7B5EA7', clueText: 'Mix PURPLE, then paint the glowing MOON!', recipeHint: 'Red + Blue = Purple!' },
        { zone: 'flag',  targetColor: 'orange', targetHex: '#F77F00', clueText: 'Mix ORANGE, then paint the ★ FLAG!', recipeHint: 'Red + Yellow = Orange!' }
      ]
    }
  ];

  const chosenMural = muralThemes[G.pickVariant('mars_mural', muralThemes.length)];
  const muralSteps = chosenMural.steps;

  const colorMap = {
    red: { name: 'Red', hex: '#D62839' }, yellow: { name: 'Yellow', hex: '#F6BD16' }, blue: { name: 'Blue', hex: '#2B7DE9' }, white: { name: 'White', hex: '#FFFDF7' },
    orange: { name: 'Orange', hex: '#F77F00' }, green: { name: 'Green', hex: '#52B788' }, purple: { name: 'Purple', hex: '#7B5EA7' },
    pink: { name: 'Pink', hex: '#FF85A1' }, sky: { name: 'Sky Blue', hex: '#7BDFF2' }
  };

  let muralIdx = 0, selectedPrimaries = [], paintProgress = 0;
  let paintedZones = { sky: '#EBD9C8', sun: '#F4E8DC', field: '#DFC7B1', flag: '#F4E8DC' };
  let strokes = []; // live brush strokes on current zone!
  let muralMsg = `Theme: ${chosenMural.name}! Mix paint, then SCRUB your finger across the wall!`;

  function getMixedColor() {
    if (selectedPrimaries.length === 0) return null;
    if (selectedPrimaries.length === 1) return selectedPrimaries[0];
    const sorted = [...selectedPrimaries].sort().join('+');
    if (sorted === 'blue+yellow') return 'green';
    if (sorted === 'red+yellow') return 'orange';
    if (sorted === 'blue+red') return 'purple';
    if (sorted === 'red+white') return 'pink';
    if (sorted === 'blue+white') return 'sky';
    return selectedPrimaries[0];
  }

  function renderMural() {
    cleanup();
    const step = muralSteps[muralIdx];
    const mixedKey = getMixedColor();
    const mixedObj = mixedKey ? colorMap[mixedKey] : null;
    const W = 500, H = 310;
    let tNow = 0, particles = [], scrubbing = false;

    root.innerHTML = `
      <div class="screen-shell mars-bg storybook-bg">
        ${G.renderTopBar('Mars — Finger-Paint Mural', { showMap: true })}
        <main class="planet-body">
          <section class="puzzle-card">
            <div class="puzzle-header">
              <h1 style="font-size:1.2rem; font-weight:900;">🎨 ${chosenMural.name} (${muralIdx + 1}/${muralSteps.length}) — Scrub to Paint!</h1>
              <div class="step-pills">
                <span class="step-pill done">✓ 1. Prism Beams</span>
                <span class="step-pill active" id="paint-pct-pill">🖌️ Painted: ${Math.min(100, Math.round(paintProgress))}%</span>
              </div>
            </div>

            <div class="mural-layout">
              <div class="mission-clue-card">
                <div style="display:flex; align-items:center; gap:8px;">
                  ${G.Art.beepRoverSVG(true, 60)}
                  <p style="font-weight:800; font-size:0.88rem;">${step.clueText}</p>
                </div>
                <div class="paint-blobs-row" style="gap:10px;">
                  <button type="button" class="paint-blob-btn ${selectedPrimaries.includes('red') ? 'selected' : ''}" data-paint="red" style="background:#D62839; width:60px; height:60px; font-size:0.78rem;">Red</button>
                  <button type="button" class="paint-blob-btn ${selectedPrimaries.includes('yellow') ? 'selected' : ''}" data-paint="yellow" style="background:#F6BD16; color:#2B241D; text-shadow:none; width:60px; height:60px; font-size:0.78rem;">Yellow</button>
                  <button type="button" class="paint-blob-btn ${selectedPrimaries.includes('blue') ? 'selected' : ''}" data-paint="blue" style="background:#2B7DE9; width:60px; height:60px; font-size:0.78rem;">Blue</button>
                  <button type="button" class="paint-blob-btn ${selectedPrimaries.includes('white') ? 'selected' : ''}" data-paint="white" style="background:#FFFDF7; color:#2B241D; text-shadow:none; width:60px; height:60px; font-size:0.78rem;">White</button>
                </div>
                <div class="mixer-bowl">
                  <div class="bowl-circle" style="background:${mixedObj ? mixedObj.hex : '#F4EFE6'};"></div>
                  <div>
                    <div style="font-size:0.68rem; font-weight:900; color:var(--ink-soft);">MIXER BOWL</div>
                    <strong style="font-size:0.98rem;">${mixedObj ? mixedObj.name + '!' : 'Pick 2 Paints'}</strong>
                  </div>
                  <button type="button" class="btn btn-soft" id="rinse-btn" style="margin-left:auto;">🫧 Rinse</button>
                </div>
              </div>

              <div class="canvas-stage-flex" style="background:#E8A67D; border:3.5px solid var(--ink); border-radius:20px; padding:6px;">
                <canvas id="mars-mural-canvas" class="planet-canvas" width="${W}" height="${H}" style="aspect-ratio:500/310;" aria-label="Finger-paint Mars Canyon Mural"></canvas>
              </div>
            </div>

            <div class="copilot-bar">
              <button type="button" class="copilot-avatar-btn ${copilot.id}" id="mural-hint-btn" aria-label="Ask Copilot ${copilot.name} for recipe">
                ${G.Art.astronautSVG(copilot.id, { size: 50, mood: 'happy' })}
              </button>
              <div class="copilot-text-wrap">
                <div class="copilot-name">Copilot ${copilot.name} — Tap for color recipe!</div>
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
    const msgEl = root.querySelector('#mural-msg');
    const pctEl = root.querySelector('#paint-pct-pill');
    const failTracker = G.createFailTracker({ btnSelector: '#mural-hint-btn', msgSelector: '#mural-msg' });

    root.querySelectorAll('[data-paint]').forEach(btn => {
      btn.addEventListener('click', () => {
        const col = btn.getAttribute('data-paint'); G.Audio.splash();
        if (selectedPrimaries.includes(col)) selectedPrimaries = selectedPrimaries.filter(c => c !== col);
        else { if (selectedPrimaries.length >= 2) selectedPrimaries.shift(); selectedPrimaries.push(col); }
        renderMural();
      });
    });
    root.querySelector('#rinse-btn').addEventListener('click', () => { G.Audio.tap(); selectedPrimaries = []; renderMural(); });
    root.querySelector('#mural-hint-btn').addEventListener('click', () => {
      G.Audio.tap(); failTracker.reset();
      muralMsg = `Copilot Color Recipe: ${step.recipeHint}`;
      if (msgEl) msgEl.textContent = muralMsg;
    });

    function zoneAt(px, py) {
      if (Math.hypot(px - 245, py - 88) < 54) return 'sun';
      if (px > 362 && px < 464 && py > 92 && py < 178) return 'flag';
      if (py > 166) return 'field';
      return 'sky';
    }

    function applyBrush(e, isStart) {
      const r = canvas.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * W, py = ((e.clientY - r.top) / r.height) * H;
      const z = zoneAt(px, py);
      const currentMix = getMixedColor();
      if (!currentMix) {
        if (isStart) { G.Audio.gentleOops(); muralMsg = 'Mix paint in the bowl first!'; if (msgEl) msgEl.textContent = muralMsg; failTracker.fail(); }
        return;
      }
      if (currentMix !== step.targetColor) {
        if (isStart) {
          G.Audio.gentleOops();
          const f = failTracker.fail();
          if (f < 3) { muralMsg = `That’s ${colorMap[currentMix].name}! Check the clue & mix the target color!`; if (msgEl) msgEl.textContent = muralMsg; }
        }
        return;
      }
      if (z !== step.zone) {
        if (isStart) {
          G.Audio.gentleOops();
          const f = failTracker.fail();
          if (f < 3) { muralMsg = `Great ${colorMap[currentMix].name} paint! Scrub it on the ${step.zone.toUpperCase()} section!`; if (msgEl) msgEl.textContent = muralMsg; }
        }
        return;
      }

      // Real finger-painting stroke!
      strokes.push({ x: px, y: py, color: step.targetHex, r: 22 + Math.random() * 8 });
      if (strokes.length > 90) strokes.shift();
      paintProgress = Math.min(100, paintProgress + (isStart ? 18 : 6.5));
      if (pctEl) pctEl.textContent = `🖌️ Painted: ${Math.round(paintProgress)}%`;
      if (isStart || Math.random() < 0.25) G.Audio.splash();
      G.CanvasArt.spawnBurst(particles, px, py, { count: 4, colors: [step.targetHex, '#FFF'], maxSpd: 70, gravity: 120 });

      if (paintProgress >= 100) {
        scrubbing = false;
        failTracker.reset();
        paintedZones[step.zone] = step.targetHex;
        selectedPrimaries = []; paintProgress = 0; strokes = [];
        G.Audio.fanfare();
        if (muralIdx < muralSteps.length - 1) {
          muralIdx++;
          muralMsg = 'AWESOME BRUSHWORK!! Check the next color card!';
          setTimeout(() => renderMural(), 450);
        } else {
          muralMsg = 'MASTERPIECE!! The Mars-Bots love your finger-painted mural!';
          if (msgEl) msgEl.textContent = muralMsg;
          setTimeout(() => completeMars(), 1050);
        }
      }
    }

    canvas.addEventListener('pointerdown', e => { scrubbing = true; canvas.setPointerCapture(e.pointerId); applyBrush(e, true); });
    canvas.addEventListener('pointermove', e => { if (scrubbing) applyBrush(e, false); });
    canvas.addEventListener('pointerup', () => { scrubbing = false; });

    let lastTs = performance.now();
    function loop(ts) {
      const dt = Math.min(0.035, (ts - lastTs) / 1000); lastTs = ts; tNow += dt;
      ctx.fillStyle = paintedZones.sky; ctx.fillRect(0, 0, W, 185);
      G.CanvasArt.drawStars(ctx, W, H, tNow, 16, 120);

      ctx.fillStyle = paintedZones.sun; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(245, 88, 48, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2B241D'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(chosenMural.labels.sun, 245, 93);

      ctx.fillStyle = paintedZones.field;
      ctx.beginPath(); ctx.moveTo(0, 174); ctx.quadraticCurveTo(250, 146, W, 174); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2B241D'; ctx.font = 'bold 16px sans-serif'; ctx.fillText(chosenMural.labels.field, 145, 244);

      const wave = Math.sin(tNow * 5) * 6;
      ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(370, 102); ctx.lineTo(370, 255); ctx.stroke();
      ctx.fillStyle = paintedZones.flag; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(372, 105); ctx.quadraticCurveTo(415, 110 + wave, 456, 126 + wave); ctx.lineTo(372, 162); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFFBF2'; ctx.font = 'bold 15px sans-serif'; ctx.fillText(chosenMural.labels.flag, 398, 138);

      // Live Finger-Paint Brush Strokes!
      strokes.forEach(s => {
        ctx.fillStyle = s.color; ctx.globalAlpha = 0.85;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;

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
    const nextCoopPilot = G.advanceCoopTurn();
    G.saveStore();
    G.Audio.fanfare();

    const fact = G.FACTS.mars;
    root.innerHTML = `
      <div class="screen-shell mars-bg storybook-bg">
        ${G.renderTopBar('Mars Complete!', { showMap: true })}
        <main class="planet-body" style="justify-content:center; align-items:center;">
          <section class="puzzle-card celebrate-card">
            <div style="font-size:2.4rem;">🔴💎🎨🤖</div>
            <h1 style="font-size:1.65rem; font-weight:900;">Mars Beacon Lit, Captain ${pilot.name}!</h1>
            ${G.renderCoopPassBanner(nextCoopPilot)}
            <div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center;">
              <span class="stat-pill">✨ Triple Spread Blaster!</span>
              <span class="stat-pill">⭐ +${firstTime ? 60 : 25} Star Bolts!</span>
            </div>
            <div class="fact-card" style="width:100%; text-align:left; background:#FFF9E4;">
              <strong>📘 Space Fact: ${fact.headline}</strong>
              <p style="font-size:0.9rem;">${fact.fact}</p>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center;">
              <button type="button" class="btn btn-primary" id="mars-hangar-btn">🔧 Visit Hangar</button>
              <button type="button" class="btn btn-go" id="mars-next-btn" style="font-size:1.08rem;">☄️ Next: Asteroid Dodge!</button>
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
