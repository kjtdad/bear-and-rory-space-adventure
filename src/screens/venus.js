// ============================================================
// Screen: Planet Venus — Swirling Cloud Vault!
//   Puzzle 1: Alien Vault Codebreaker (Mastermind with Space Symbols, 3 Rounds!)
//   Puzzle 2: Backwards-Spin Wind-Key Catcher (Unlocks Earth Gravity Slingshot!)
//   Includes 3-Consecutive-Fail Copilot Help Reminder!
// ============================================================

window.G = window.G || {};
G.Screens = G.Screens || {};

G.Screens.venus = function (root) {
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

  const ALL_SYMS = [
    { id: 0, e: '🚀', l: 'Rocket' },
    { id: 1, e: '⭐', l: 'Star' },
    { id: 2, e: '🪐', l: 'Planet' },
    { id: 3, e: '🎵', l: 'Music' },
    { id: 4, e: '⚽', l: 'Soccer' },
    { id: 5, e: '💎', l: 'Gem' }
  ];

  // ---- PUZZLE 1: ALIEN VAULT CODEBREAKER (MASTERMIND, 3 ESCALATING VAULTS!) ----
  const vaultConfigs = [
    { len: 3, symCount: 4, allowDupes: false, maxTries: 6, label: 'Vault 1/3: 3-Symbol Warm-Up' },
    { len: 4, symCount: 5, allowDupes: false, maxTries: 6, label: 'Vault 2/3: 4-Symbol Cloud Lock' },
    { len: 4, symCount: 6, allowDupes: true,  maxTries: 6, label: 'Vault 3/3: Master Cloud Vault!' }
  ];
  let vIdx = 0;

  function startCodebreaker() {
    cleanup();
    const cfg = vaultConfigs[vIdx];
    const palette = ALL_SYMS.slice(0, cfg.symCount);
    let secret = [];
    if (cfg.allowDupes) {
      for (let i = 0; i < cfg.len; i++) secret.push(Math.floor(Math.random() * cfg.symCount));
    } else {
      secret = Array.from({ length: cfg.symCount }, (_, i) => i).sort(() => Math.random() - 0.5).slice(0, cfg.len);
    }

    const revealed = {}; // slotIdx -> symId revealed by Copilot
    let history = []; // { guess: [], pegs: ['exact'|'close'|'miss'] }
    let current = [];
    let won = false, needsHelp = false;
    let msg = `Crack the ${cfg.len}-symbol secret code! 🟢 = exact spot, 🟡 = right symbol, wrong spot!`;

    const failTracker = G.createFailTracker({
      btnSelector: '#venus-cb-hint',
      msgSelector: '#venus-cb-msg',
      boostLabel: `⚡ ${copilot.name}’s CODE POWER BOOST!`,
      onRemind(text) { needsHelp = true; msg = text; },
      onPowerBoost() {
        needsHelp = false;
        const hiddenSlot = secret.findIndex((_, i) => revealed[i] === undefined);
        if (hiddenSlot !== -1) {
          revealed[hiddenSlot] = secret[hiddenSlot];
          msg = `⚡ POWER BOOST!! ${copilot.name} unlocked Slot #${hiddenSlot + 1}: ${ALL_SYMS[secret[hiddenSlot]].e} (${ALL_SYMS[secret[hiddenSlot]].l})!`;
        }
      }
    });

    function evaluateGuess(guess, code) {
      let exact = 0, close = 0;
      const pegs = Array(code.length).fill('miss');
      const remCode = [];
      for (let i = 0; i < code.length; i++) {
        if (guess[i] === code[i]) {
          pegs[i] = 'exact';
          exact++;
        } else {
          remCode.push(code[i]);
        }
      }
      for (let i = 0; i < code.length; i++) {
        if (pegs[i] === 'exact') continue;
        const idx = remCode.indexOf(guess[i]);
        if (idx !== -1) {
          pegs[i] = 'close';
          close++;
          remCode.splice(idx, 1);
        }
      }
      return { exact, close, pegs };
    }

    function renderCB() {
      const revealedBadges = secret.map((s, i) =>
        won || revealed[i] !== undefined ? ALL_SYMS[s].e : '❓'
      ).join(' ');

      const rowsHtml = Array.from({ length: cfg.maxTries }, (_, r) => {
        const past = history[r];
        const isCurrent = r === history.length && !won;
        const slots = past ? past.guess : (isCurrent ? current : []);
        const pegs = past ? past.pegs : Array(cfg.len).fill('miss');
        return `
          <div class="cb-row ${isCurrent ? 'active' : ''}">
            <span style="font-size:0.78rem; font-weight:900; color:var(--ink-soft); width:20px;">#${r + 1}</span>
            <div class="cb-slots">
              ${Array.from({ length: cfg.len }, (_, s) => `
                <div class="cb-slot ${past ? pegs[s] : ''}">${slots[s] !== undefined ? ALL_SYMS[slots[s]].e : ''}</div>
              `).join('')}
            </div>
            <div class="cb-pegs" aria-label="Guess clues">
              ${past ? pegs.map((p, idx) => `<span class="cb-peg ${p}" title="Slot #${idx + 1}: ${p === 'exact' ? 'Right symbol & spot!' : (p === 'close' ? 'Right symbol, wrong spot' : 'Not in code')}"></span>`).join('') : '<span style="font-size:0.72rem; color:var(--ink-soft); font-weight:800;">Clues</span>'}
            </div>
          </div>
        `;
      }).join('');

      root.innerHTML = `
        <div class="screen-shell venus-bg storybook-bg">
          ${G.renderTopBar('Venus — Alien Vault Codebreaker', { showMap: true })}
          <main class="planet-body">
            <section class="puzzle-card">
              <div class="puzzle-header">
                <h1 style="font-size:1.2rem; font-weight:900;">🔐 ${cfg.label} &nbsp; <span style="font-size:1.05rem; background:#FFF3C4; padding:2px 10px; border-radius:999px; border:2px solid var(--ink);">Code: ${revealedBadges}</span></h1>
                <div class="step-pills">
                  <span class="step-pill active">1. 🔐 Vault ${vIdx + 1}/3</span>
                  <span class="step-pill">2. 🔑 Wind Keys</span>
                </div>
              </div>

              <div class="codebreaker-wrap">
                <div class="cb-history">${rowsHtml}</div>
                <div class="cb-picker">
                  <div style="font-size:0.84rem; font-weight:800; color:var(--ink-soft); text-align:center;">
                    🟢 Exact Spot &nbsp;•&nbsp; 🟡 Wrong Spot &nbsp;•&nbsp; ⚪ Miss
                    ${!cfg.allowDupes ? '<div style="font-size:0.76rem; color:#9A5200;">(No repeated symbols in this vault!)</div>' : '<div style="font-size:0.76rem; color:#9A5200;">(Symbols CAN repeat in Vault 3!)</div>'}
                  </div>
                  <div class="cb-palette">
                    ${palette.map(sym => `
                      <button type="button" class="cb-sym-btn" data-sym="${sym.id}">
                        <span>${sym.e}</span><span class="lbl">${sym.l}</span>
                      </button>
                    `).join('')}
                  </div>
                  <div style="display:flex; gap:8px;">
                    <button type="button" class="btn btn-soft" id="cb-back-btn" style="flex:1;">⌫ Undo</button>
                    <button type="button" class="btn btn-go" id="cb-submit-btn" style="flex:1.6;" ${current.length < cfg.len || won ? 'disabled' : ''}>🔓 Test Code!</button>
                  </div>
                </div>
              </div>

              <div class="copilot-bar">
                <button type="button" class="copilot-avatar-btn ${copilot.id} ${needsHelp ? 'needs-help' : ''}" id="venus-cb-hint" aria-label="Ask Copilot ${copilot.name} to reveal one code symbol">
                  ${G.Art.astronautSVG(copilot.id, { size: 50, mood: 'amazed' })}
                </button>
                <div class="copilot-text-wrap">
                  <div class="copilot-name">Copilot ${copilot.name} — Tap to Reveal 1 Symbol!</div>
                  <p class="copilot-msg" id="venus-cb-msg">${msg}</p>
                </div>
              </div>
            </section>
          </main>
        </div>
      `;

      G.bindTopBar(root);

      root.querySelectorAll('[data-sym]').forEach(btn => {
        btn.addEventListener('click', () => {
          if (won || current.length >= cfg.len) return;
          const id = Number(btn.getAttribute('data-sym'));
          if (!cfg.allowDupes && current.includes(id)) {
            G.Audio.gentleOops();
            msg = 'No repeats in this vault — pick a different symbol!';
            renderCB();
            return;
          }
          current.push(id);
          G.Audio.tap();
          renderCB();
        });
      });

      root.querySelector('#cb-back-btn').addEventListener('click', () => {
        if (won || current.length === 0) return;
        current.pop();
        G.Audio.tap();
        renderCB();
      });

      root.querySelector('#venus-cb-hint').addEventListener('click', () => {
        if (won) return;
        const hiddenSlot = secret.findIndex((_, i) => revealed[i] === undefined);
        if (hiddenSlot === -1) return;
        revealed[hiddenSlot] = secret[hiddenSlot];
        needsHelp = false;
        failTracker.reset();
        G.Audio.chime(4);
        msg = `🔍 Copilot ${copilot.name} scanned Slot #${hiddenSlot + 1}: it’s ${ALL_SYMS[secret[hiddenSlot]].e} (${ALL_SYMS[secret[hiddenSlot]].l})!`;
        renderCB();
      });

      root.querySelector('#cb-submit-btn').addEventListener('click', () => {
        if (won || current.length < cfg.len) return;
        const res = evaluateGuess(current, secret);
        history.push({ guess: [...current], pegs: res.pegs });
        current = [];

        if (res.exact === cfg.len) {
          won = true;
          needsHelp = false;
          failTracker.reset();
          G.Audio.fanfare();
          msg = vIdx < vaultConfigs.length - 1
            ? 'VAULT CRACKED!! Master detective! Opening next cloud vault!'
            : 'ALL 3 ALIEN VAULTS UNLOCKED!! Now catch the Backwards-Spin Wind Keys!';
          renderCB();
          safeTimeout(() => {
            if (vIdx < vaultConfigs.length - 1) { vIdx++; startCodebreaker(); }
            else startWindCatcher();
          }, 1350);
        } else if (history.length >= cfg.maxTries) {
          G.Audio.gentleOops();
          failTracker.fail();
          const ansStr = secret.map(s => ALL_SYMS[s].e).join(' ');
          msg = `Almost! That vault code was ${ansStr} — spinning up a fresh lock to try again!`;
          renderCB();
          safeTimeout(() => startCodebreaker(), 1800);
        } else {
          G.Audio.snap();
          const fails = failTracker.fail();
          if (fails < 3) {
            msg = `Clue: ${res.exact} 🟢 exact, ${res.close} 🟡 right symbol in a different spot!`;
          }
          renderCB();
        }
      });
    }

    renderCB();
  }

  // ---- PUZZLE 2: BACKWARDS-SPIN WIND-KEY CATCHER ----
  function startWindCatcher() {
    cleanup();
    const W = 880, H = 495;
    let netX = W / 2, netY = H / 2, targetX = W / 2, targetY = H / 2;
    let caught = 0, goalKeys = 8, tNow = 0, won = false, slowTimer = 0, bonkFlash = 0;
    let particles = [];

    // Orbiting keys (counter-clockwise, since Venus spins backwards!) & silly lemon puffs
    const keys = Array.from({ length: 5 }, (_, i) => ({
      ang: (i / 5) * Math.PI * 2,
      radX: 220 + (i % 2) * 115,
      radY: 110 + (i % 3) * 38,
      spd: 0.72 + (i % 2) * 0.2,
      respawn: 0
    }));
    const puffs = Array.from({ length: 4 }, (_, i) => ({
      ang: (i / 4) * Math.PI * 2 + 0.6,
      radX: 165 + (i % 2) * 140,
      radY: 88 + (i % 2) * 58,
      spd: 0.92 + (i % 2) * 0.18
    }));

    root.innerHTML = `
      <div class="screen-shell venus-bg storybook-bg">
        ${G.renderTopBar('Venus — Backwards Wind Catcher', { showMap: true })}
        <main class="planet-body">
          <section class="puzzle-card">
            <div class="puzzle-header">
              <h1 style="font-size:1.22rem; font-weight:900;">🔑 Venus Spins Backwards! Catch 8 Golden Wind-Keys!</h1>
              <div class="step-pills">
                <span class="step-pill done">✓ 1. Codebreaker</span>
                <span class="step-pill active" id="venus-key-pill">🔑 Keys: 0 / ${goalKeys}</span>
              </div>
            </div>
            <div class="canvas-stage-flex">
              <canvas id="venus-wind-canvas" class="planet-canvas" width="${W}" height="${H}" aria-label="Catch swirling golden wind keys"></canvas>
            </div>
            <div class="controls-strip">
              <span class="stat-pill">☝️ Drag your astronaut around the swirling Venus clouds to grab 🔑 Keys &amp; dodge 🍋 Sour-Cloud Puffs!</span>
            </div>
            <div class="copilot-bar">
              <button type="button" class="copilot-avatar-btn ${copilot.id}" id="venus-w-hint" aria-label="Ask Copilot ${copilot.name} to calm the clouds">
                ${G.Art.astronautSVG(copilot.id, { size: 50, mood: 'cheer' })}
              </button>
              <div class="copilot-text-wrap">
                <div class="copilot-name">Copilot ${copilot.name} — Tap for Calm Breeze!</div>
                <p class="copilot-msg" id="venus-w-msg">Drag anywhere on the sky to swoop through 8 golden Wind-Keys — watch out for puffy Lemon Clouds!</p>
              </div>
            </div>
          </section>
        </main>
      </div>
    `;

    G.bindTopBar(root);
    const canvas = root.querySelector('#venus-wind-canvas');
    const ctx = canvas.getContext('2d');
    const msgEl = root.querySelector('#venus-w-msg');
    const keyPill = root.querySelector('#venus-key-pill');
    const failTracker = G.createFailTracker({ btnSelector: '#venus-w-hint', msgSelector: '#venus-w-msg' });

    function setPtr(e) {
      const r = canvas.getBoundingClientRect();
      targetX = Math.max(60, Math.min(W - 60, ((e.clientX - r.left) / r.width) * W));
      targetY = Math.max(60, Math.min(H - 60, ((e.clientY - r.top) / r.height) * H));
    }
    canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); setPtr(e); });
    canvas.addEventListener('pointermove', e => { if (e.buttons > 0 || e.pointerType === 'touch') setPtr(e); });

    root.querySelector('#venus-w-hint').addEventListener('click', () => {
      G.Audio.chime(4); slowTimer = 6.5; failTracker.reset();
      if (msgEl) msgEl.textContent = `🌬️ Copilot ${copilot.name} calmed the Venus swirl & poofed the Lemon Clouds for 6 seconds!`;
    });

    let lastTs = performance.now();
    function loop(ts) {
      const dt = Math.min(0.035, (ts - lastTs) / 1000); lastTs = ts; tNow += dt;
      if (bonkFlash > 0) bonkFlash = Math.max(0, bonkFlash - dt);
      if (slowTimer > 0) slowTimer = Math.max(0, slowTimer - dt);

      netX += (targetX - netX) * Math.min(1, dt * 11);
      netY += (targetY - netY) * Math.min(1, dt * 11);
      const speedMul = slowTimer > 0 ? 0.45 : 1.0;

      // Sky & swirling golden clouds
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#3B1E08'); sky.addColorStop(0.55, '#99531C'); sky.addColorStop(1, '#F2BE5C');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

      // Counter-clockwise wind rings
      ctx.save(); ctx.translate(W / 2, H / 2);
      ctx.strokeStyle = 'rgba(255, 240, 180, 0.2)'; ctx.lineWidth = 4; ctx.setLineDash([16, 14]);
      ctx.beginPath(); ctx.ellipse(0, 0, 220, 115, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 0, 335, 165, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();

      // Keys (counter-clockwise: negative angle increment!)
      keys.forEach(k => {
        k.ang -= dt * k.spd * speedMul;
        if (k.respawn > 0) { k.respawn -= dt; return; }
        const kx = W / 2 + Math.cos(k.ang) * k.radX;
        const ky = H / 2 + Math.sin(k.ang) * k.radY;
        if (!won && Math.hypot(netX - kx, netY - ky) < 48) {
          k.respawn = 1.6;
          caught++;
          failTracker.reset();
          G.Audio.chime(caught % 5);
          G.CanvasArt.spawnBurst(particles, kx, ky, { count: 18, symbol: ['🔑', '✨'], colors: ['#FFE066', '#7EE0A3', '#FFF'] });
          if (keyPill) keyPill.textContent = `🔑 Keys: ${caught} / ${goalKeys}`;
          if (caught >= goalKeys) {
            won = true; G.Audio.fanfare();
            G.CanvasArt.spawnBurst(particles, W / 2, H / 2, { count: 50, symbol: ['☁️', '🔑', '🌍'], colors: ['#FFE066', '#7BDFF2', '#7EE0A3'], upBias: 90 });
            if (msgEl) msgEl.textContent = 'WOOHOO!! Earth Slingshot Tether unlocked!! Ready to whip past Earth to Mars!';
            safeTimeout(() => completeVenus(), 1350);
          }
          return;
        }
        ctx.save(); ctx.translate(kx, ky);
        ctx.fillStyle = '#FFE066'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.font = '22px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🔑', 0, 8);
        ctx.restore();
      });

      // Sour-Cloud Puffs (disabled during Copilot Calm Breeze!)
      puffs.forEach(p => {
        p.ang -= dt * p.spd * speedMul;
        if (slowTimer > 0) return;
        const px = W / 2 + Math.cos(p.ang) * p.radX;
        const py = H / 2 + Math.sin(p.ang) * p.radY;
        if (!won && bonkFlash <= 0 && Math.hypot(netX - px, netY - py) < 42) {
          bonkFlash = 0.7;
          caught = Math.max(0, caught - 1);
          if (keyPill) keyPill.textContent = `🔑 Keys: ${caught} / ${goalKeys}`;
          G.Audio.gentleOops();
          G.CanvasArt.spawnBurst(particles, px, py, { count: 16, symbol: ['🍋', '💨'], colors: ['#E2F76D', '#FFF'] });
          const fails = failTracker.fail();
          if (fails < 3 && msgEl) msgEl.textContent = 'PFFFT! 🍋 A silly Sour-Cloud tickled you and dropped 1 key! Keep swooping!';
        }
        ctx.save(); ctx.translate(px, py);
        ctx.fillStyle = '#D9ED92'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.font = '21px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🍋', 0, 7);
        ctx.restore();
      });

      // Player Astronaut Swooping
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 224, 102, 0.55)'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(netX, netY, 34, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      G.CanvasArt.drawAstronaut(ctx, pilot.id, netX, netY + 18, { t: tNow, scale: 0.62, facing: targetX >= netX ? 1 : -1, cheer: won });

      if (bonkFlash > 0) { ctx.fillStyle = `rgba(255, 220, 80, ${bonkFlash * 0.3})`; ctx.fillRect(0, 0, W, H); }
      G.CanvasArt.updateAndDrawParticles(ctx, particles, dt);
      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);
  }

  function completeVenus() {
    cleanup();
    const firstTime = !slot.completed.venus;
    slot.completed.venus = true;
    slot.bolts += firstTime ? 75 : 30;
    if (!slot.facts.includes('venus')) slot.facts.push('venus');
    slot.beacons = G.countBeacons(slot);
    const nextCoopPilot = G.advanceCoopTurn();
    G.saveStore();
    G.Audio.fanfare();

    const fact = G.FACTS.venus;
    root.innerHTML = `
      <div class="screen-shell venus-bg storybook-bg">
        ${G.renderTopBar('Venus Complete!', { showMap: true })}
        <main class="planet-body" style="justify-content:center; align-items:center;">
          <section class="puzzle-card celebrate-card">
            <div style="font-size:2.4rem;">☁️🔐🌍🚀</div>
            <h1 style="font-size:1.65rem; font-weight:900;">Venus Beacon Lit, Captain ${pilot.name}!</h1>
            <p style="font-size:0.98rem; font-weight:800; color:var(--ink-soft);">
              Earth Mission Control just launched the <strong>🌍 Earth Gravity-Assist Slingshot</strong> — wave hello as we whip past Earth straight to Mars!
            </p>
            ${G.renderCoopPassBanner(nextCoopPilot)}
            <div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center;">
              <span class="stat-pill">🎨 Unlocked: Venus Amber Paint!</span>
              <span class="stat-pill">🌍 Earth Gravity Slingshot Ready!</span>
              <span class="stat-pill">⭐ +${firstTime ? 75 : 30} Star Bolts!</span>
            </div>
            <div class="fact-card" style="width:100%; text-align:left; background:#FFF9E4;">
              <strong>📘 Space Fact: ${fact.headline}</strong>
              <p style="font-size:0.9rem;">${fact.fact}</p>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center;">
              <button type="button" class="btn btn-primary" id="venus-hangar-btn">🔧 Visit Hangar</button>
              <button type="button" class="btn btn-go" id="venus-next-btn" style="font-size:1.08rem;">🌍 Next: Earth Gravity Slingshot → Mars!</button>
            </div>
          </section>
        </main>
      </div>
    `;
    G.bindTopBar(root);
    root.querySelector('#venus-hangar-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('hangar'); });
    root.querySelector('#venus-next-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('flight2'); });
  }

  startCodebreaker();
};
