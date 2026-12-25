// ============================================================
// Screen 6: Planet Mars — Rover Rush Hour & Finger-Paint Mural!
//   Puzzle 1: 4-Level Mars Rover Rush Hour (Direct-Drag Sliding Blocks + BFS Copilot!)
//   Puzzle 2: Real Finger-Scrub Paintbrush Mural with White tint mixing!
//   Includes 3-Consecutive-Fail Copilot Help Reminder!
// ============================================================

window.G = window.G || {};
G.Screens = G.Screens || {};

G.Screens.mars = function (root) {
  const pilot = G.getPilot();
  const copilot = G.getCopilot();
  const slot = G.getSlot();

  let rafId = null;
  let timers = [];
  function safeTimeout(fn, ms) {
    const id = setTimeout(() => { timers = timers.filter(t => t !== id); fn(); }, ms);
    timers.push(id);
    return id;
  }
  function cleanup() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    timers.forEach(clearTimeout);
    timers = [];
  }
  G.registerCleanup(cleanup);

  // ---- PUZZLE 1: 4 VERIFIED ESCALATING MARS ROVER RUSH HOUR LEVELS (4 -> 6 -> 8 -> 14 MOVES!) ----
  const BLOCK_COLORS = ['#4CC9F0', '#9B5DE5', '#F15BB5', '#00BBF9', '#F4A261', '#2A9D8F', '#8AC926', '#FF9F1C', '#72EFDD', '#C77DFF'];
  const BLOCK_ICONS  = ['📦', '🛰️', '🔋', '🚜', '📡', '🪨', '🧰', '⚡', '🛸', '🔧'];

  const rushLevels = [
    {
      title: 'Level 1/4: Canyon Warm-Up',
      par: 4,
      blocks: [
        { id: 'beep', r: 2, c: 0, len: 2, dir: 'h' },
        { id: 'a',    r: 1, c: 2, len: 3, dir: 'v' },
        { id: 'b',    r: 4, c: 2, len: 2, dir: 'h' },
        { id: 'c',    r: 0, c: 4, len: 3, dir: 'v' },
        { id: 'd',    r: 0, c: 0, len: 2, dir: 'h' }
      ]
    },
    {
      title: 'Level 2/4: Solar Crate Jam',
      par: 6,
      blocks: [
        { id: 'beep', r: 2, c: 0, len: 2, dir: 'h' },
        { id: 'a',    r: 1, c: 2, len: 3, dir: 'v' },
        { id: 'b',    r: 4, c: 2, len: 2, dir: 'h' },
        { id: 'c',    r: 0, c: 4, len: 3, dir: 'v' },
        { id: 'd',    r: 3, c: 4, len: 2, dir: 'h' },
        { id: 'e',    r: 0, c: 0, len: 2, dir: 'h' }
      ]
    },
    {
      title: 'Level 3/4: Dust-Rover Gridlock',
      par: 8,
      blocks: [
        { id: 'beep', r: 2, c: 1, len: 2, dir: 'h' },
        { id: 'a',    r: 0, c: 0, len: 2, dir: 'h' },
        { id: 'b',    r: 1, c: 0, len: 3, dir: 'v' },
        { id: 'c',    r: 4, c: 0, len: 2, dir: 'v' },
        { id: 'd',    r: 1, c: 3, len: 3, dir: 'v' },
        { id: 'e',    r: 0, c: 5, len: 3, dir: 'v' },
        { id: 'f',    r: 4, c: 4, len: 2, dir: 'h' },
        { id: 'g',    r: 5, c: 2, len: 3, dir: 'h' }
      ]
    },
    {
      title: 'Level 4/4: Master Canyon Escape!',
      par: 14,
      blocks: [
        { id: 'beep', r: 2, c: 1, len: 2, dir: 'h' },
        { id: 'a',    r: 0, c: 0, len: 3, dir: 'v' },
        { id: 'b',    r: 0, c: 3, len: 3, dir: 'v' },
        { id: 'c',    r: 3, c: 0, len: 2, dir: 'h' },
        { id: 'd',    r: 3, c: 2, len: 2, dir: 'v' },
        { id: 'e',    r: 2, c: 5, len: 3, dir: 'v' },
        { id: 'f',    r: 5, c: 2, len: 3, dir: 'h' },
        { id: 'g',    r: 0, c: 4, len: 2, dir: 'h' },
        { id: 'h',    r: 1, c: 4, len: 2, dir: 'h' },
        { id: 'i',    r: 4, c: 3, len: 2, dir: 'h' }
      ]
    }
  ];
  let rLevel = 0;

  // Instant BFS shortest-path next-move finder for live Copilot Help!
  function findOptimalMove(blocks) {
    const N = 6;
    const init = blocks.map(b => (b.dir === 'h' ? b.c : b.r));
    if (init[0] === 4) return null;
    const key = s => s.join(',');
    const q = [{ s: init, first: null }];
    const seen = new Set([key(init)]);
    let visited = 0;
    while (q.length && visited < 6000) {
      visited++;
      const { s, first } = q.shift();
      const g = Array.from({ length: N }, () => Array(N).fill(-1));
      for (let i = 0; i < blocks.length; i++) {
        const b = blocks[i], p = s[i];
        for (let k = 0; k < b.len; k++) {
          g[b.dir === 'h' ? b.r : p + k][b.dir === 'h' ? p + k : b.c] = i;
        }
      }
      for (let i = 0; i < blocks.length; i++) {
        const b = blocks[i], p = s[i];
        for (const delta of [-1, 1]) {
          let np = p + delta;
          while (np >= 0 && np + b.len <= N) {
            const cr = b.dir === 'h' ? b.r : (delta > 0 ? np + b.len - 1 : np);
            const cc = b.dir === 'h' ? (delta > 0 ? np + b.len - 1 : np) : b.c;
            if (g[cr][cc] !== -1) break;
            const ns = s.slice(); ns[i] = np;
            const mv = first || { idx: i, to: np, delta };
            if (ns[0] === 4) return mv;
            const k = key(ns);
            if (!seen.has(k)) { seen.add(k); q.push({ s: ns, first: mv }); }
            np += delta;
          }
        }
      }
    }
    return null;
  }

  function startRushHour() {
    cleanup();
    const lv = rushLevels[rLevel];
    const W = 880, H = 495, N = 6, cell = 68;
    const boardW = N * cell, boardH = N * cell;
    const offX = (W - boardW) / 2, offY = (H - boardH) / 2 + 8;

    let blocks = lv.blocks.map((b, i) => ({
      ...b,
      color: i === 0 ? '#FFD166' : BLOCK_COLORS[(i - 1) % BLOCK_COLORS.length],
      icon: i === 0 ? '🤖' : BLOCK_ICONS[(i - 1) % BLOCK_ICONS.length]
    }));

    let drag = null;
    let hintMove = null;
    let moves = 0, solved = false, tNow = 0, particles = [];
    const dust = Array.from({ length: 18 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 2 + Math.random() * 2.5, spd: 14 + Math.random() * 20 }));

    function buildOccupancy(skipIdx) {
      const g = Array.from({ length: N }, () => Array(N).fill(-1));
      blocks.forEach((b, i) => {
        if (i === skipIdx) return;
        for (let k = 0; k < b.len; k++) {
          g[b.dir === 'h' ? b.r : b.r + k][b.dir === 'h' ? b.c + k : b.c] = i;
        }
      });
      return g;
    }

    function getSlideBounds(idx) {
      const b = blocks[idx];
      const g = buildOccupancy(idx);
      const pos = b.dir === 'h' ? b.c : b.r;
      let minP = pos, maxP = pos;
      while (minP > 0) {
        const cr = b.dir === 'h' ? b.r : minP - 1;
        const cc = b.dir === 'h' ? minP - 1 : b.c;
        if (g[cr][cc] !== -1) break;
        minP--;
      }
      while (maxP + b.len < N) {
        const cr = b.dir === 'h' ? b.r : maxP + b.len;
        const cc = b.dir === 'h' ? maxP + b.len : b.c;
        if (g[cr][cc] !== -1) break;
        maxP++;
      }
      return { minP, maxP };
    }

    root.innerHTML = `
      <div class="screen-shell mars-bg storybook-bg">
        ${G.renderTopBar('Mars — Rover Rush Hour', { showMap: true })}
        <main class="planet-body">
          <section class="puzzle-card">
            <div class="puzzle-header">
              <h1 style="font-size:1.22rem; font-weight:900;">🚙 ${lv.title}: Slide Crates to Free Rover Beep!</h1>
              <div class="step-pills">
                <span class="step-pill active" id="rh-moves">1. 🚙 Moves: 0</span>
                <span class="step-pill">2. 🎨 Mars Mural</span>
              </div>
            </div>
            <div class="canvas-stage-flex">
              <canvas id="mars-rush-canvas" class="planet-canvas" width="${W}" height="${H}" aria-label="Mars Rover Rush Hour sliding block puzzle"></canvas>
            </div>
            <div class="controls-strip">
              <span class="stat-pill">☝️ Drag crates along their rails so yellow Rover Beep reaches the ⚡ EXIT on the right!</span>
              <button type="button" class="btn btn-soft" id="rh-reset-btn">↺ Reset Level</button>
            </div>
            <div class="copilot-bar">
              <button type="button" class="copilot-avatar-btn ${copilot.id}" id="mars-hint-btn" aria-label="Ask Copilot ${copilot.name} for next Rush Hour move">
                ${G.Art.astronautSVG(copilot.id, { size: 50, mood: 'happy' })}
              </button>
              <div class="copilot-text-wrap">
                <div class="copilot-name">Copilot ${copilot.name} — Tap for Next Move!</div>
                <p class="copilot-msg" id="mars-msg">Slide the Mars crates out of Row 3 so sleepy Rover Beep can zoom straight out the ⚡ EXIT!</p>
              </div>
            </div>
          </section>
        </main>
      </div>
    `;

    G.bindTopBar(root);
    const canvas = root.querySelector('#mars-rush-canvas');
    const ctx = canvas.getContext('2d');
    const msgEl = root.querySelector('#mars-msg');
    const movesEl = root.querySelector('#rh-moves');
    const failTracker = G.createFailTracker({ btnSelector: '#mars-hint-btn', msgSelector: '#mars-msg' });

    function canvasPt(e) {
      const r = canvas.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
    }

    canvas.addEventListener('pointerdown', e => {
      if (solved) return;
      const pt = canvasPt(e);
      const c = Math.floor((pt.x - offX) / cell);
      const r = Math.floor((pt.y - offY) / cell);
      if (c < 0 || c >= N || r < 0 || r >= N) return;
      const g = buildOccupancy(-1);
      const idx = g[r][c];
      if (idx === -1) return;
      const b = blocks[idx];
      const { minP, maxP } = getSlideBounds(idx);
      const origPos = b.dir === 'h' ? b.c : b.r;
      drag = { idx, startPx: b.dir === 'h' ? pt.x : pt.y, origPos, minPos: minP, maxPos: maxP, visualPos: origPos };
      canvas.setPointerCapture(e.pointerId);
      G.Audio.tap();
    });

    canvas.addEventListener('pointermove', e => {
      if (!drag || solved) return;
      const pt = canvasPt(e);
      const b = blocks[drag.idx];
      const curPx = b.dir === 'h' ? pt.x : pt.y;
      const deltaCells = (curPx - drag.startPx) / cell;
      drag.visualPos = Math.max(drag.minPos, Math.min(drag.maxPos, drag.origPos + deltaCells));
    });

    function finishDrag() {
      if (!drag) return;
      const b = blocks[drag.idx];
      const snapped = Math.round(drag.visualPos);
      const moved = snapped !== drag.origPos;
      if (b.dir === 'h') b.c = snapped; else b.r = snapped;
      drag = null;
      if (moved) {
        moves++;
        hintMove = null;
        if (movesEl) movesEl.textContent = `1. 🚙 Moves: ${moves}`;
        G.Audio.snap();
        if (blocks[0].c === 4) {
          solved = true;
          failTracker.reset();
          G.Audio.fanfare();
          G.CanvasArt.spawnBurst(particles, offX + boardW + 25, offY + 2.5 * cell, { count: 50, symbol: ['⚡', '🚙', '★'], colors: ['#FFD166', '#7EE0A3', '#FFF'], upBias: 90 });
          if (msgEl) {
            msgEl.textContent = rLevel < rushLevels.length - 1
              ? `BEEP ESCAPED IN ${moves} MOVES!! Get ready for Level ${rLevel + 2}/4!`
              : 'ALL 4 MARS RUSH HOUR LEVELS CLEARED!! Time for Mars Mural Art Class!';
          }
          safeTimeout(() => {
            if (rLevel < rushLevels.length - 1) { rLevel++; startRushHour(); }
            else renderMural();
          }, 1350);
        } else if (moves > lv.par + 4 && (moves - lv.par) % 3 === 0) {
          const fails = failTracker.fail();
          if (fails < 3 && msgEl) msgEl.textContent = 'Tricky traffic jam! Try sliding crates back to make space for Beep!';
        }
      }
    }

    canvas.addEventListener('pointerup', finishDrag);
    canvas.addEventListener('pointercancel', finishDrag);

    root.querySelector('#rh-reset-btn').addEventListener('click', () => {
      G.Audio.tap();
      blocks = lv.blocks.map((b, i) => ({
        ...b,
        color: i === 0 ? '#FFD166' : BLOCK_COLORS[(i - 1) % BLOCK_COLORS.length],
        icon: i === 0 ? '🤖' : BLOCK_ICONS[(i - 1) % BLOCK_ICONS.length]
      }));
      moves = 0; hintMove = null;
      if (movesEl) movesEl.textContent = '1. 🚙 Moves: 0';
      const fails = failTracker.fail();
      if (fails < 3 && msgEl) msgEl.textContent = 'Fresh start! Slide crates to clear Row 3 for Rover Beep!';
    });

    root.querySelector('#mars-hint-btn').addEventListener('click', () => {
      if (solved) return;
      G.Audio.chime(4);
      failTracker.reset();
      hintMove = findOptimalMove(blocks);
      if (hintMove && msgEl) {
        const b = blocks[hintMove.idx];
        const dirWord = b.dir === 'h' ? (hintMove.delta > 0 ? 'RIGHT ➡️' : 'LEFT ⬅️') : (hintMove.delta > 0 ? 'DOWN ⬇️' : 'UP ⬆️');
        msgEl.textContent = `💡 Copilot ${copilot.name} solved it: Slide the glowing GREEN crate ${dirWord}!`;
      }
    });

    let lastTs = performance.now();
    function loop(ts) {
      const dt = Math.min(0.035, (ts - lastTs) / 1000); lastTs = ts; tNow += dt;

      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#F6BE88'); grad.addColorStop(0.32, '#E07A52'); grad.addColorStop(1, '#A63E22');
      ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = 'rgba(255, 236, 204, 0.32)';
      dust.forEach(d => { d.x = (d.x + d.spd * dt) % W; ctx.beginPath(); ctx.arc(d.x, d.y + Math.sin(tNow * 2 + d.x * 0.02) * 5, d.r, 0, Math.PI * 2); ctx.fill(); });

      ctx.fillStyle = '#5E2A1E'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(offX - 10, offY - 10, boardW + 20, boardH + 20, 18); ctx.fill(); ctx.stroke();

      // Exit Gate cutout on Row 2 Right Edge!
      ctx.fillStyle = '#52D18F'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.roundRect(offX + boardW + 4, offY + 2 * cell + 4, 72, cell - 8, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#102B1D'; ctx.font = '900 14px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('⚡ EXIT', offX + boardW + 40, offY + 2 * cell + cell / 2 + 5);

      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          ctx.fillStyle = r === 2 ? 'rgba(255, 224, 102, 0.16)' : 'rgba(255, 251, 242, 0.09)';
          ctx.strokeStyle = 'rgba(255, 251, 242, 0.15)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.roundRect(offX + c * cell + 3, offY + r * cell + 3, cell - 6, cell - 6, 8); ctx.fill(); ctx.stroke();
        }
      }

      blocks.forEach((b, i) => {
        const isDrag = drag && drag.idx === i;
        const pos = isDrag ? drag.visualPos : (b.dir === 'h' ? b.c : b.r);
        const bx = offX + (b.dir === 'h' ? pos : b.c) * cell + 5;
        const by = offY + (b.dir === 'h' ? b.r : pos) * cell + 5;
        const bw = (b.dir === 'h' ? b.len * cell : cell) - 10;
        const bh = (b.dir === 'h' ? cell : b.len * cell) - 10;
        const isHint = hintMove && hintMove.idx === i;

        ctx.save();
        if (isHint) { ctx.shadowColor = '#7EE0A3'; ctx.shadowBlur = 18; }
        ctx.fillStyle = i === 0 ? '#FFD166' : b.color;
        ctx.strokeStyle = isHint ? '#52D18F' : '#2B241D';
        ctx.lineWidth = isHint ? 5.5 : 3.5;
        ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 14); ctx.fill(); ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.fillStyle = 'rgba(43, 36, 29, 0.45)';
        ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
        if (b.dir === 'h') {
          ctx.fillText('◀', bx + 13, by + bh / 2 + 5);
          ctx.fillText('▶', bx + bw - 13, by + bh / 2 + 5);
        } else {
          ctx.fillText('▲', bx + bw / 2, by + 17);
          ctx.fillText('▼', bx + bw / 2, by + bh - 8);
        }

        ctx.font = i === 0 ? 'bold 17px sans-serif' : '24px sans-serif';
        ctx.fillStyle = '#2B241D';
        ctx.fillText(i === 0 ? '🤖 BEEP' : b.icon, bx + bw / 2, by + bh / 2 + (i === 0 ? 6 : 9));

        if (isHint) {
          const arrow = b.dir === 'h' ? (hintMove.delta > 0 ? '➡️' : '⬅️') : (hintMove.delta > 0 ? '⬇️' : '⬆️');
          ctx.font = '24px sans-serif';
          ctx.fillText(arrow, bx + bw / 2, by - 6);
        }
        ctx.restore();
      });

      G.CanvasArt.drawAstronaut(ctx, pilot.id, 94, 418, { t: tNow, scale: 0.88, facing: 1, cheer: solved });
      G.CanvasArt.drawAstronaut(ctx, copilot.id, 788, 418, { t: tNow, scale: 0.86, facing: -1, cheer: solved });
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
                <span class="step-pill done">✓ 1. Rover Rush Hour</span>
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

  startRushHour();
};
