// ============================================================
// Screen 11: Kuiper Belt & Pluto — Dynamic Tracer & 12-Card Flash Memory!
//   Puzzle 1: Continuous Finger-Drag Constellation Tracer avoiding Icy Meteors!
//   Puzzle 2: 12-Card (6-Pair) Flash Memory Match with Opening Peek + Combo!
//   Includes 3-Consecutive-Fail Copilot Help Reminder!
// ============================================================

window.G = window.G || {};
G.Screens = G.Screens || {};

G.Screens.kuiper = function (root) {
  const pilot = G.getPilot();
  const copilot = G.getCopilot();
  const slot = G.getSlot();

  let rafId = null;
  let activeTimers = [];
  function safeTimeout(fn, ms) {
    const id = setTimeout(() => {
      activeTimers = activeTimers.filter(t => t !== id);
      fn();
    }, ms);
    activeTimers.push(id);
    return id;
  }
  function cleanup() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    activeTimers.forEach(clearTimeout);
    activeTimers = [];
  }
  G.registerCleanup(cleanup);

  // ---- 3 RANDOM 7-STAR CONSTELLATIONS WITH DRIFTING ICY METEORS ----
  const constellations = [
    {
      name: 'Pluto’s Icy Heart 💜',
      color: '#F4B8D2',
      pts: [
        { x: 440, y: 175 }, { x: 350, y: 105 }, { x: 255, y: 185 },
        { x: 335, y: 295 }, { x: 440, y: 365 }, { x: 545, y: 295 },
        { x: 625, y: 185 }
      ],
      meteors: [
        { ax: 300, ay: 145, bx: 480, by: 245, speed: 0.72, phase: 0.2, r: 24 },
        { ax: 590, ay: 220, bx: 370, by: 330, speed: 0.65, phase: 2.3, r: 23 },
        { ax: 245, ay: 270, bx: 530, by: 165, speed: 0.55, phase: 4.1, r: 21 }
      ]
    },
    {
      name: 'Cosmic Music Note 🎵',
      color: '#FFD166',
      pts: [
        { x: 280, y: 330 }, { x: 355, y: 295 }, { x: 355, y: 135 },
        { x: 475, y: 112 }, { x: 595, y: 100 }, { x: 595, y: 268 },
        { x: 515, y: 305 }
      ],
      meteors: [
        { ax: 270, ay: 215, bx: 495, by: 215, speed: 0.75, phase: 0.5, r: 24 },
        { ax: 430, ay: 155, bx: 620, by: 265, speed: 0.68, phase: 2.8, r: 23 },
        { ax: 350, ay: 345, bx: 560, by: 175, speed: 0.58, phase: 4.6, r: 21 }
      ]
    },
    {
      name: 'Champion Soccer Star ⚽',
      color: '#7BDFF2',
      pts: [
        { x: 440, y: 95 }, { x: 505, y: 185 }, { x: 620, y: 205 },
        { x: 535, y: 285 }, { x: 555, y: 370 }, { x: 440, y: 315 },
        { x: 310, y: 355 }
      ],
      meteors: [
        { ax: 330, ay: 165, bx: 585, by: 255, speed: 0.70, phase: 0.9, r: 24 },
        { ax: 560, ay: 145, bx: 355, by: 330, speed: 0.64, phase: 3.1, r: 23 },
        { ax: 390, ay: 260, bx: 610, by: 325, speed: 0.60, phase: 5.0, r: 21 }
      ]
    }
  ];
  const chosenConst = constellations[G.pickVariant('kuiper_const', constellations.length)];

  // ---- 3 RANDOM 16-CARD (8-PAIR) MEMORY CHAMPIONSHIP DECKS ----
  const memoryDecks = [
    {
      name: 'Dwarf Worlds Deck',
      pairs: [
        { id: 'a', e: '💜', l: 'Pluto' },  { id: 'b', e: '❄️', l: 'Eris' },
        { id: 'c', e: '☄️', l: 'Comet' },  { id: 'd', e: '🚀', l: 'Ship' },
        { id: 'e', e: '🪐', l: 'Rings' },  { id: 'f', e: '🌌', l: 'Galaxy' },
        { id: 'g', e: '☀️', l: 'Sun' },    { id: 'h', e: '🌙', l: 'Moon' }
      ]
    },
    {
      name: 'Space Band Deck',
      pairs: [
        { id: 'a', e: '🎸', l: 'Guitar' }, { id: 'b', e: '🎵', l: 'Melody' },
        { id: 'c', e: '🎨', l: 'Paint' },  { id: 'd', e: '🥁', l: 'Drums' },
        { id: 'e', e: '🎺', l: 'Horn' },   { id: 'f', e: '🎤', l: 'Singer' },
        { id: 'g', e: '🎹', l: 'Piano' },  { id: 'h', e: '🎧', l: 'Beats' }
      ]
    },
    {
      name: 'Cosmic Sports Deck',
      pairs: [
        { id: 'a', e: '⚽', l: 'Soccer' }, { id: 'b', e: '🏆', l: 'Trophy' },
        { id: 'c', e: '🥅', l: 'Goal' },   { id: 'd', e: '⭐', l: '#19' },
        { id: 'e', e: '👟', l: 'Cleats' }, { id: 'f', e: '📣', l: 'Cheer' },
        { id: 'g', e: '🏅', l: 'Medal' },  { id: 'h', e: '🧤', l: 'Gloves' }
      ]
    }
  ];
  const chosenDeck = memoryDecks[G.pickVariant('kuiper_deck', memoryDecks.length)];

  // ---- PUZZLE 1: CONTINUOUS FINGER-DRAG CONSTELLATION TRACER ----
  function startConstellation() {
    cleanup();
    const W = 880, H = 495;
    let reached = 0; // how many stars locked in (0 = none yet, 1..7 = star index+1)
    let dragging = false;
    let pointerPos = { x: chosenConst.pts[0].x, y: chosenConst.pts[0].y };
    let won = false, tNow = 0, freezeTimer = 0, bonkFlash = 0;
    let particles = [];
    let meteors = chosenConst.meteors.map(m => ({ ...m, x: m.ax, y: m.ay, rot: 0, clock: m.phase }));

    root.innerHTML = `
      <div class="screen-shell kuiper-bg storybook-bg">
        ${G.renderTopBar('Kuiper Belt & Pluto', { showMap: true })}
        <main class="planet-body">
          <section class="puzzle-card">
            <div class="puzzle-header">
              <h1 style="font-size:1.25rem; font-weight:900;">💜 Trace Constellation: ${chosenConst.name}</h1>
              <div class="step-pills">
                <span class="step-pill active" id="kuiper-prog">1. ⭐ Stars: 0 / ${chosenConst.pts.length}</span>
                <span class="step-pill">2. 🃏 12-Card Memory</span>
              </div>
            </div>
            <div class="canvas-stage-flex">
              <canvas id="kuiper-const-canvas" class="planet-canvas" width="${W}" height="${H}" aria-label="Kuiper Belt finger-drag constellation puzzle"></canvas>
            </div>
            <div class="controls-strip">
              <span class="stat-pill">☝️ Hold & drag from Star 1 → ${chosenConst.pts.length} — dodge the drifting Icy Mini-Meteors!</span>
              <span class="stat-pill" id="kuiper-freeze-pill" style="display:none; background:#D8F7E5;">❄️ METEORS FROZEN!</span>
            </div>
            <div class="copilot-bar">
              <button type="button" class="copilot-avatar-btn ${copilot.id}" id="kuiper-hint-btn" aria-label="Ask Copilot ${copilot.name} to freeze meteors">
                ${G.Art.astronautSVG(copilot.id, { size: 50, mood: 'amazed' })}
              </button>
              <div class="copilot-text-wrap">
                <div class="copilot-name">Copilot ${copilot.name} — Tap for Meteor Freeze!</div>
                <p class="copilot-msg" id="kuiper-msg">Hold your finger on Star 1 and drag smoothly to Star 2, 3, 4... Watch out for drifting Icy Meteors!</p>
              </div>
            </div>
          </section>
        </main>
      </div>
    `;

    G.bindTopBar(root);
    const canvas = root.querySelector('#kuiper-const-canvas');
    const ctx = canvas.getContext('2d');
    const msgEl = root.querySelector('#kuiper-msg');
    const progEl = root.querySelector('#kuiper-prog');
    const freezePill = root.querySelector('#kuiper-freeze-pill');
    const failTracker = G.createFailTracker({ btnSelector: '#kuiper-hint-btn', msgSelector: '#kuiper-msg' });

    function canvasPt(e) {
      const r = canvas.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
    }

    function updateProg() {
      if (progEl) progEl.textContent = `1. ⭐ Stars: ${reached} / ${chosenConst.pts.length}`;
    }

    function segmentHitsCircle(ax, ay, bx, by, cx, cy, r) {
      const dx = bx - ax, dy = by - ay;
      const len2 = dx * dx + dy * dy;
      if (len2 < 1) return Math.hypot(cx - ax, cy - ay) < r;
      const t = Math.max(0, Math.min(1, ((cx - ax) * dx + (cy - ay) * dy) / len2));
      const px = ax + t * dx, py = ay + t * dy;
      return Math.hypot(cx - px, cy - py) < r;
    }

    function triggerMeteorBonk(m) {
      dragging = false;
      bonkFlash = 0.45;
      reached = Math.max(0, reached - 2);
      updateProg();
      G.Audio.gentleOops();
      G.CanvasArt.spawnBurst(particles, m.x, m.y, { count: 18, symbol: ['❄️', '💥'], colors: ['#9BF6FF', '#FFFFFF', '#FFD166'] });
      const fails = failTracker.fail();
      if (fails < 3 && msgEl) {
        msgEl.textContent = reached === 0
          ? 'BOING! ❄️ An icy mini-meteor bumped your starbeam! Start from Star 1 when the path is clear!'
          : `BOING! ❄️ Bumped back to Star #${reached}! Hold Star #${reached} and time your drag around the meteor!`;
      }
    }

    canvas.addEventListener('pointerdown', e => {
      if (won) return;
      const pt = canvasPt(e);
      pointerPos = pt;
      const anchorIdx = reached === 0 ? 0 : reached - 1;
      const anchor = chosenConst.pts[anchorIdx];
      if (Math.hypot(pt.x - anchor.x, pt.y - anchor.y) < 52) {
        dragging = true;
        canvas.setPointerCapture(e.pointerId);
        if (reached === 0) {
          reached = 1;
          updateProg();
          G.Audio.chime(0);
          G.CanvasArt.spawnBurst(particles, anchor.x, anchor.y, { count: 12, symbol: ['★', '✨'], colors: [chosenConst.color, '#FFE066'] });
          if (msgEl && !failTracker.isReminded) {
            msgEl.textContent = 'Great! Keep dragging smoothly to Star #2 — dodge the icy meteors!';
          }
        } else {
          G.Audio.tap();
        }
      } else {
        G.Audio.gentleOops();
        const fails = failTracker.fail();
        if (fails < 3 && msgEl) {
          msgEl.textContent = reached === 0
            ? 'Start by holding your finger on pulsing Star #1, then drag to Star #2!'
            : `Hold your finger on Star #${reached} and drag your glowing beam to Star #${reached + 1}!`;
        }
      }
    });

    canvas.addEventListener('pointermove', e => {
      if (!dragging || won) return;
      const pt = canvasPt(e);
      pointerPos = pt;
      const nextStar = chosenConst.pts[reached];
      if (nextStar && Math.hypot(pt.x - nextStar.x, pt.y - nextStar.y) < 42) {
        G.Audio.chime(reached % 5);
        G.CanvasArt.spawnBurst(particles, nextStar.x, nextStar.y, { count: 16, symbol: ['★', '✨'], colors: [chosenConst.color, '#FFE066', '#FFF'] });
        reached++;
        updateProg();
        failTracker.reset();
        if (reached >= chosenConst.pts.length) {
          won = true;
          dragging = false;
          G.Audio.fanfare();
          G.CanvasArt.spawnBurst(particles, 440, 220, { count: 52, symbol: ['💜', '★', '✨'], colors: ['#F4B8D2', '#FFD166', '#7BDFF2'], upBias: 100 });
          if (msgEl) msgEl.textContent = `SPARKLING ${chosenConst.name.toUpperCase()}!! Next: 12-Card Flash Memory Match!`;
          safeTimeout(() => startMemoryMatch(), 1500);
        } else if (msgEl) {
          msgEl.textContent = `Locked Star #${reached}! Keep dragging to Star #${reached + 1}!`;
        }
      }
    });

    canvas.addEventListener('pointerup', () => { dragging = false; });
    canvas.addEventListener('pointercancel', () => { dragging = false; });

    root.querySelector('#kuiper-hint-btn').addEventListener('click', () => {
      G.Audio.chime(4);
      freezeTimer = 6.5;
      failTracker.reset();
      if (freezePill) freezePill.style.display = 'inline-flex';
      if (msgEl) msgEl.textContent = `❄️ Copilot ${copilot.name} froze all the icy meteors for 6 seconds! Drag from Star #${Math.max(1, reached)} now!`;
      meteors.forEach(m => {
        G.CanvasArt.spawnBurst(particles, m.x, m.y, { count: 10, symbol: ['❄️', '✨'], colors: ['#9BF6FF', '#FFFFFF'] });
      });
    });

    let lastTs = performance.now();
    function loop(ts) {
      const dt = Math.min(0.035, (ts - lastTs) / 1000); lastTs = ts; tNow += dt;
      if (bonkFlash > 0) bonkFlash = Math.max(0, bonkFlash - dt);

      if (freezeTimer > 0) {
        freezeTimer = Math.max(0, freezeTimer - dt);
        if (freezeTimer <= 0 && freezePill) freezePill.style.display = 'none';
      }

      // Update meteors
      meteors.forEach(m => {
        if (freezeTimer <= 0) {
          m.clock += dt * m.speed;
          m.rot += dt * 1.6;
        }
        const u = (Math.sin(m.clock) + 1) * 0.5;
        m.x = m.ax + (m.bx - m.ax) * u;
        m.y = m.ay + (m.by - m.ay) * u;
      });

      // Check active drag beam collision against unfrozen meteors
      if (dragging && !won && reached > 0 && freezeTimer <= 0) {
        const lastStar = chosenConst.pts[reached - 1];
        for (const m of meteors) {
          if (segmentHitsCircle(lastStar.x, lastStar.y, pointerPos.x, pointerPos.y, m.x, m.y, m.r + 6)) {
            triggerMeteorBonk(m);
            break;
          }
        }
      }

      // Draw Kuiper Sky
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#140F30'); sky.addColorStop(0.65, '#31215B'); sky.addColorStop(1, '#583B82');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      G.CanvasArt.drawStars(ctx, W, H, tNow, 48, 370);

      // Smiling Pluto with its iconic icy Heart Glacier
      ctx.save(); ctx.translate(772, 95);
      ctx.fillStyle = '#D9C5B2'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFF5EB';
      ctx.font = '32px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🤍', 7, 12);
      ctx.fillStyle = '#FFFDF5'; ctx.font = 'bold 13px sans-serif'; ctx.fillText('PLUTO', 0, 68);
      ctx.restore();

      // Icy Horizon Floor
      ctx.fillStyle = '#B8A9D9'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, 405); ctx.quadraticCurveTo(440, 382, W, 405); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill(); ctx.stroke();

      // Faint dotted constellation guide lines
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      chosenConst.pts.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();
      ctx.restore();

      // Connected Constellation Beams
      if (reached > 1) {
        ctx.save();
        ctx.strokeStyle = chosenConst.color;
        ctx.lineWidth = won ? 10 : 7;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        for (let i = 0; i < reached; i++) {
          const p = chosenConst.pts[i];
          if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
        ctx.restore();
      }

      // Live elastic finger-drag beam
      if (dragging && reached > 0 && !won) {
        const lastStar = chosenConst.pts[reached - 1];
        ctx.save();
        ctx.strokeStyle = '#FFE066';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.setLineDash([10, 7]);
        ctx.beginPath();
        ctx.moveTo(lastStar.x, lastStar.y);
        ctx.lineTo(pointerPos.x, pointerPos.y);
        ctx.stroke();
        ctx.fillStyle = '#FFE066';
        ctx.beginPath();
        ctx.arc(pointerPos.x, pointerPos.y, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Numbered Constellation Stars
      chosenConst.pts.forEach((p, idx) => {
        const done = idx < reached;
        const isTarget = idx === reached;
        const isHoldAnchor = !dragging && reached > 0 && idx === reached - 1 && !won;
        const pulse = (isTarget || isHoldAnchor) ? 1 + Math.sin(tNow * 7) * 0.16 : 1;
        ctx.save(); ctx.translate(p.x, p.y); ctx.scale(pulse, pulse);
        if (isTarget || done || isHoldAnchor) {
          ctx.fillStyle = isTarget ? 'rgba(255, 224, 102, 0.36)' : 'rgba(244, 184, 210, 0.30)';
          ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = done ? chosenConst.color : (isTarget ? '#FFD166' : '#52487A');
        ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = done || isTarget ? '#2B241D' : '#FFFBF2';
        ctx.font = 'bold 17px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(done ? '★' : String(idx + 1), 0, 6);
        ctx.restore();
      });

      // Drifting Silly Icy Mini-Meteors
      meteors.forEach(m => {
        ctx.save();
        ctx.translate(m.x, m.y);
        if (freezeTimer > 0) {
          // Frozen ice cube shield around meteor
          ctx.fillStyle = 'rgba(155, 246, 255, 0.45)';
          ctx.strokeStyle = '#9BF6FF';
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.roundRect(-m.r - 5, -m.r - 5, (m.r + 5) * 2, (m.r + 5) * 2, 10); ctx.fill(); ctx.stroke();
        }
        ctx.rotate(m.rot);
        ctx.fillStyle = freezeTimer > 0 ? '#A9DEF9' : '#7BC9E8';
        ctx.strokeStyle = '#2B241D';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const ang = (i / 8) * Math.PI * 2;
          const rad = m.r * (i % 2 === 0 ? 1.0 : 0.8);
          const vx = Math.cos(ang) * rad, vy = Math.sin(ang) * rad;
          if (i === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Cute silly face
        ctx.fillStyle = '#2B241D';
        ctx.beginPath(); ctx.arc(-6, -3, 2.5, 0, Math.PI * 2); ctx.arc(6, -3, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(0, 3, 5, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
        ctx.restore();
      });

      if (bonkFlash > 0) {
        ctx.fillStyle = `rgba(255, 130, 150, ${bonkFlash * 0.4})`;
        ctx.fillRect(0, 0, W, H);
      }

      G.CanvasArt.drawAstronaut(ctx, pilot.id, 112, 386, { t: tNow, scale: 0.92, facing: 1, cheer: won });
      G.CanvasArt.drawAstronaut(ctx, copilot.id, 768, 386, { t: tNow, scale: 0.90, facing: -1, cheer: won });
      G.CanvasArt.updateAndDrawParticles(ctx, particles, dt);
      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);
  }

  // ---- PUZZLE 2: 2-ROUND FLASH MEMORY CHAMPIONSHIP (12-CARD -> 16-CARD!) ----
  let memRound = 1;
  function startMemoryMatch() {
    cleanup();
    const pairCount = memRound === 1 ? 6 : 8;
    const activePairs = chosenDeck.pairs.slice(0, pairCount);
    const cards = [...activePairs, ...activePairs]
      .map((item, idx) => ({ ...item, uid: idx, flipped: false, matched: false }))
      .sort(() => Math.random() - 0.5);

    let openCards = [];
    let busy = true;
    let peeking = true;
    let combo = 0;
    let msg = memRound === 1
      ? `👀 ROUND 1 PEEK! Memorize all 12 ${chosenDeck.name} cards before they flip!`
      : `🏆 CHAMPIONSHIP ROUND 2!! Memorize all 16 ${chosenDeck.name} cards!`;
    let needsHelpClass = false;

    const failTracker = G.createFailTracker({
      btnSelector: '#mem-hint-btn',
      msgSelector: '#mem-msg',
      boostLabel: `⚡ ${copilot.name}’s FLASH PEEK POWER BOOST!`,
      onRemind(reminderText) {
        needsHelpClass = true;
        msg = reminderText;
      },
      onPowerBoost() {}
    });

    function renderMem() {
      const matchedPairs = cards.filter(c => c.matched).length / 2;
      const gridClass = memRound === 1 ? 'memory-grid' : 'memory-grid-16';
      const iconSz = memRound === 1 ? '1.85rem' : '1.5rem';
      const lblSz = memRound === 1 ? '0.8rem' : '0.72rem';

      root.innerHTML = `
        <div class="screen-shell kuiper-bg storybook-bg">
          ${G.renderTopBar(`Kuiper — Memory Round ${memRound}/2`, { showMap: true })}
          <main class="planet-body">
            <section class="puzzle-card">
              <div class="puzzle-header">
                <h1 style="font-size:1.2rem; font-weight:900;">🃏 Round ${memRound}/2: ${chosenDeck.name} (${matchedPairs}/${pairCount} Pairs)</h1>
                <div class="step-pills">
                  <span class="step-pill done">✓ 1. Tracer</span>
                  <span class="step-pill active">${peeking ? '👀 PEEK!' : (combo >= 2 ? `🔥 Combo x${combo}!` : `🃏 ${pairCount * 2}-Card Grid`)}</span>
                </div>
              </div>

              <div class="${gridClass}" role="group" aria-label="${pairCount * 2}-card space memory grid">
                ${cards.map(c => {
                  const showFace = peeking || c.flipped || c.matched;
                  return `
                    <button type="button" class="memory-card ${showFace ? 'flipped' : ''} ${c.matched ? 'matched' : ''}" data-uid="${c.uid}">
                      ${showFace
                        ? `<span style="font-size:${iconSz}; line-height:1.05;">${c.e}</span><span style="font-size:${lblSz}; font-weight:900;">${c.l}</span>`
                        : `<span style="font-size:${iconSz}; line-height:1.05;">❄️</span><span style="font-size:0.68rem; font-weight:800; opacity:0.82;">TAP!</span>`
                      }
                    </button>
                  `;
                }).join('')}
              </div>

              <div class="copilot-bar">
                <button type="button" class="copilot-avatar-btn ${copilot.id} ${needsHelpClass ? 'needs-help' : ''}" id="mem-hint-btn" aria-label="Ask Copilot ${copilot.name} for a Flash Peek">
                  ${G.Art.astronautSVG(copilot.id, { size: 50, mood: 'cheer' })}
                </button>
                <div class="copilot-text-wrap">
                  <div class="copilot-name">Copilot ${copilot.name} — Tap for Flash Peek!</div>
                  <p class="copilot-msg" id="mem-msg">${msg}</p>
                </div>
              </div>
            </section>
          </main>
        </div>
      `;

      G.bindTopBar(root);

      root.querySelector('#mem-hint-btn').addEventListener('click', () => {
        if (peeking || cards.every(c => c.matched)) return;
        G.Audio.chime(4);
        needsHelpClass = false;
        failTracker.reset();
        openCards.forEach(c => { c.flipped = false; });
        openCards = [];
        peeking = true;
        busy = true;
        msg = `👀 Copilot ${copilot.name} used Flash Peek! Quick — spot a matching pair!`;
        renderMem();
        safeTimeout(() => {
          peeking = false;
          busy = false;
          msg = 'Flash Peek finished! Now tap two matching cards!';
          renderMem();
        }, 1700);
      });

      root.querySelectorAll('[data-uid]').forEach(btn => {
        btn.addEventListener('click', () => {
          if (busy || peeking) return;
          const uid = Number(btn.getAttribute('data-uid'));
          const card = cards.find(c => c.uid === uid);
          if (!card || card.flipped || card.matched) return;
          card.flipped = true;
          openCards.push(card);
          G.Audio.tap();
          renderMem();

          if (openCards.length === 2) {
            busy = true;
            const [a, b] = openCards;
            if (a.id === b.id) {
              a.matched = b.matched = true;
              openCards = []; busy = false;
              combo++;
              needsHelpClass = false;
              failTracker.reset();
              G.Audio.snap();
              msg = combo >= 2
                ? `🔥 COMBO x${combo}!! Matched both ${a.l} cards!`
                : `MATCH!! Found both ${a.l} cards!`;
              renderMem();
              if (cards.every(c => c.matched)) {
                G.Audio.fanfare();
                if (memRound === 1) {
                  msg = 'ROUND 1 CLEARED!! Leveling up to the 16-CARD CHAMPIONSHIP GRID!!';
                  renderMem();
                  safeTimeout(() => { memRound = 2; startMemoryMatch(); }, 1150);
                } else {
                  safeTimeout(() => completeKuiper(), 850);
                }
              }
            } else {
              combo = 0;
              G.Audio.gentleOops();
              const fails = failTracker.fail();
              if (fails === 5) {
                needsHelpClass = false;
                a.flipped = b.flipped = false;
                openCards = [];
                peeking = true;
                busy = true;
                msg = `⚡ POWER BOOST!! ${copilot.name} triggered a FREE 2-second Flash Peek!`;
                renderMem();
                safeTimeout(() => {
                  peeking = false;
                  busy = false;
                  msg = 'Flash Peek finished! Now tap a matching pair!';
                  renderMem();
                }, 2200);
              } else {
                if (fails < 3) {
                  msg = 'Almost! Remember where those cards are!';
                }
                renderMem();
                safeTimeout(() => {
                  a.flipped = b.flipped = false;
                  openCards = []; busy = false;
                  renderMem();
                }, 720);
              }
            }
          }
        });
      });
    }

    renderMem();
    safeTimeout(() => {
      peeking = false;
      busy = false;
      msg = `Go!! Match all ${pairCount} pairs!`;
      renderMem();
    }, memRound === 1 ? 2500 : 3000);
  }

  function completeKuiper() {
    cleanup();
    const firstTime = !slot.completed.kuiper;
    slot.completed.kuiper = true;
    slot.bolts += firstTime ? 85 : 35;
    if (!slot.facts.includes('kuiper')) slot.facts.push('kuiper');
    slot.beacons = G.countBeacons(slot);
    const nextCoopPilot = G.advanceCoopTurn();
    G.saveStore();
    G.Audio.fanfare();

    const fact = G.FACTS.kuiper;
    root.innerHTML = `
      <div class="screen-shell kuiper-bg storybook-bg">
        ${G.renderTopBar('Kuiper Belt Complete!', { showMap: true })}
        <main class="planet-body" style="justify-content:center; align-items:center;">
          <section class="puzzle-card celebrate-card">
            <div style="font-size:2.4rem;">💜💎☄️❄️</div>
            <h1 style="font-size:1.65rem; font-weight:900;">Kuiper Beacon Lit, Captain ${pilot.name}!</h1>
            ${G.renderCoopPassBanner(nextCoopPilot)}
            <div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center;">
              <span class="stat-pill">☄️ Unlocked: Comet-Tail Boosters!</span>
              <span class="stat-pill">💜 Pluto Heart Sticker!</span>
              <span class="stat-pill">⭐ +${firstTime ? 85 : 35} Star Bolts!</span>
            </div>
            <div class="fact-card" style="width:100%; text-align:left; background:#FFF9E4;">
              <strong>📘 Space Fact: ${fact.headline}</strong>
              <p style="font-size:0.9rem;">${fact.fact}</p>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center;">
              <button type="button" class="btn btn-primary" id="kui-hangar-btn">🔧 Visit Hangar</button>
              <button type="button" class="btn btn-go" id="kui-next-btn" style="font-size:1.08rem;">🌌 Next: Star-Catcher to Oort Cloud!</button>
            </div>
          </section>
        </main>
      </div>
    `;
    G.bindTopBar(root);
    root.querySelector('#kui-hangar-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('hangar'); });
    root.querySelector('#kui-next-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('flight7'); });
  }

  startConstellation();
};
