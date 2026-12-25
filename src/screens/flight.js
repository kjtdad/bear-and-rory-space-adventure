// ============================================================
// Screen 4: Vertical Ambidextrous Arcade Flights (5 Routes!)
//   - flight1: Earth -> Moon (Photobomb UFO)
//   - flight2: Moon -> Mars (Solar Wind + King Jelly Saucer)
//   - belt:    Mars -> Europa (Cracking Gold Rocks + Captain Clank!)
//   - flight4: Europa -> Saturn (Ice Comets + Groovy Disco-Bot!)
//   - flight5: Saturn -> Uranus (Comet Gusts + Pinwheel UFO!)
// ============================================================

window.G = window.G || {};
G.Screens = G.Screens || {};

G.Screens.flight = function (root, missionId) {
  const pilot = G.getPilot();
  const copilot = G.getCopilot();
  const slot = G.getSlot();
  const paint = G.getPaint(slot.rocket.paint);

  const configs = {
    flight1: {
      title: 'Earth → Moon',
      fromLabel: '🌍',
      toLabel: '🌙',
      duration: 24,
      nextScreen: 'moon',
      nextBtn: '🌙 Land on The Moon!',
      bgTop: '#0B1332',
      bgBot: '#1E2C5E',
      startLine: pilot.copilotLines.flight1Start,
      winLine: pilot.copilotLines.flight1Win,
      bossType: 'ufo',
      bossLabel: 'PHOTOBOMB UFO',
      bossMaxHp: 4,
      bonusBolts: 30
    },
    flight2: {
      title: 'Moon → Mars',
      fromLabel: '🌙',
      toLabel: '🔴',
      duration: 28,
      nextScreen: 'mars',
      nextBtn: '🔴 Land on Mars!',
      bgTop: '#1A1438',
      bgBot: '#46223A',
      startLine: pilot.copilotLines.flight2Start,
      winLine: pilot.copilotLines.flight2Win,
      bossType: 'slime',
      bossLabel: 'JELLY SAUCER',
      bossMaxHp: 6,
      bonusBolts: 40
    },
    belt: {
      title: 'Asteroid Belt',
      fromLabel: '🔴',
      toLabel: '🧊',
      duration: 28,
      nextScreen: 'europa',
      nextBtn: '🧊 Land on Europa!',
      bgTop: '#1A192E',
      bgBot: '#382B1E',
      startLine: pilot.copilotLines.beltStart,
      winLine: pilot.copilotLines.beltWin,
      bossType: 'clank',
      bossLabel: 'CAPTAIN CLANK',
      bossMaxHp: 3,
      bonusBolts: 65
    },
    flight4: {
      title: 'Europa → Saturn',
      fromLabel: '🧊',
      toLabel: '🪐',
      duration: 28,
      nextScreen: 'saturn',
      nextBtn: '🪐 Land on Saturn!',
      bgTop: '#0E2440',
      bgBot: '#293462',
      startLine: pilot.copilotLines.flight4Start,
      winLine: pilot.copilotLines.flight4Win,
      bossType: 'disco',
      bossLabel: 'DISCO-BOT',
      bossMaxHp: 6,
      bonusBolts: 50
    },
    flight5: {
      title: 'Saturn → Uranus',
      fromLabel: '🪐',
      toLabel: '💠',
      duration: 28,
      nextScreen: 'uranus',
      nextBtn: '💠 Land on Uranus!',
      bgTop: '#102A43',
      bgBot: '#1E4E68',
      startLine: pilot.copilotLines.flight5Start,
      winLine: pilot.copilotLines.flight5Win,
      bossType: 'pinwheel',
      bossLabel: 'PINWHEEL UFO',
      bossMaxHp: 7,
      bonusBolts: 55
    }
  };

  const cfg = configs[missionId] || configs.flight1;
  // Vertical 3:4 arcade playfield!
  const W = 540, H = 720;

  const maxShields = slot.rocket.body === 'body-mega' ? 5 : 3;
  const hasSpread = slot.rocket.blaster === 'blast-spread';
  const hasNotes = slot.rocket.blaster === 'blast-note';
  const hasSonic = slot.rocket.blaster === 'blast-sonic';
  const hasTurbo = slot.rocket.boosters === 'boost-turbo';
  const hasRainbow = slot.rocket.boosters === 'boost-rainbow';

  let rafId = null;
  let keys = {};
  let autoFire = true;

  function cleanup() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    G.Audio.stopArcadeBeat();
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
  }
  G.registerCleanup(cleanup);

  const isLeft = G.store.handedness === 'left';

  root.innerHTML = `
    <div class="screen-shell arcade-screen">
      <header class="arcade-hud">
        <div style="display:flex; align-items:center; gap:6px;">
          <button type="button" class="btn btn-soft" id="flight-exit-btn" aria-label="Back to Solar System Map" style="padding:5px 10px; font-size:0.84rem;">←<span class="hud-lbl"> Map</span></button>
          <span id="hud-shields" style="font-size:1.1rem; letter-spacing:1px;" aria-label="Shields"></span>
        </div>

        <div class="arcade-progress-wrap">
          <span>${cfg.fromLabel}</span>
          <div class="arcade-progress-bar" role="progressbar" aria-label="Flight progress">
            <div class="arcade-progress-fill" id="hud-progress"></div>
          </div>
          <span>${cfg.toLabel}</span>
        </div>

        <div style="display:flex; align-items:center; gap:5px;">
          <span class="stat-pill" id="hud-bolts">⭐ +0</span>
          <button type="button" class="btn btn-soft" id="hand-toggle-btn" title="Switch Left or Right handed controls" aria-label="Switch left or right handed controls">
            🤚<span class="hud-lbl"> ${isLeft ? 'Left' : 'Right'}</span>
          </button>
          <button type="button" class="btn btn-soft" id="autofire-btn" aria-label="Toggle auto zap">
            🫧<span class="hud-lbl"> Auto: ON</span>
          </button>
          <button type="button" class="btn btn-soft" id="flight-sound-btn" aria-label="Toggle sound">
            ${G.store.muted ? '🔇' : '🔊'}
          </button>
        </div>
      </header>

      <main class="arcade-stage ${isLeft ? 'left-handed' : ''}" id="arcade-stage">
        <aside class="arcade-side-comms">
          <div class="arcade-copilot-card">
            ${G.Art.astronautSVG(copilot.id, { size: 58, mood: 'cheer' })}
            <div class="arcade-copilot-text">
              <div style="font-size:0.7rem; font-weight:900; text-transform:uppercase; color:var(--ink-soft);">Copilot ${copilot.name}</div>
              <p id="arcade-comms" style="font-size:0.86rem; font-weight:800;">${cfg.startLine}</p>
            </div>
          </div>
          <div class="arcade-tip-box">
            ☝️ Slide anywhere on screen to fly!<br>Tap <strong>🤚 Left/Right</strong> to flip buttons.
          </div>
        </aside>

        <div class="arcade-canvas-col">
          <canvas id="flight-canvas" width="${W}" height="${H}" aria-label="Vertical arcade space flight"></canvas>
        </div>

        <aside class="arcade-side-controls">
          <button type="button" class="arcade-btn arcade-btn-volley" id="volley-btn" style="display:none;">
            ⚽ VOLLEY!
          </button>
          <button type="button" class="arcade-btn arcade-btn-turbo" id="turbo-btn">
            ⚡ TURBO
          </button>
          <button type="button" class="arcade-btn arcade-btn-zap" id="zap-btn">
            🫧 ZAP!
          </button>
        </aside>
      </main>
    </div>
  `;

  const canvas = root.querySelector('#flight-canvas');
  const ctx = canvas.getContext('2d');
  const stageEl = root.querySelector('#arcade-stage');
  const shieldsEl = root.querySelector('#hud-shields');
  const progressEl = root.querySelector('#hud-progress');
  const boltsEl = root.querySelector('#hud-bolts');
  const commsEl = root.querySelector('#arcade-comms');
  const volleyBtn = root.querySelector('#volley-btn');
  const autoFireBtn = root.querySelector('#autofire-btn');
  const handBtn = root.querySelector('#hand-toggle-btn');

  // Game State
  let shields = maxShields;
  let boltsCollected = 0;
  let elapsed = 0;
  let bossPhase = false;
  let bossDefeated = false;
  let winDelay = 0;

  const player = {
    x: W / 2,
    y: H - 115,
    targetX: W / 2,
    targetY: H - 115,
    invuln: 0,
    turboTimer: 0,
    turboCooldown: 0,
    fireCooldown: 0,
    assistTimer: 2.3,
    wobble: 0
  };

  let bullets = [];
  let obstacles = [];
  let pickups = [];
  let particles = [];
  let stars = [];
  let superOrbs = [];
  let boss = null;
  let spawnTimer = 0.65;
  let pickupTimer = 0.85;
  let pointerActive = false;

  for (let i = 0; i < 72; i++) {
    stars.push({
      x: Math.random() * W,
      y: Math.random() * H,
      spd: 70 + Math.random() * 240,
      r: 1.2 + Math.random() * 2.2,
      col: i % 4 === 0 ? '#FFE066' : (i % 5 === 0 ? '#7BDFF2' : '#FFFFFF')
    });
  }

  function updateHud() {
    shieldsEl.textContent = '🫧'.repeat(Math.max(0, shields)) + '○'.repeat(Math.max(0, maxShields - shields));
    boltsEl.textContent = `⭐ +${boltsCollected}`;
    const pct = bossPhase ? 100 : Math.min(98, Math.round((elapsed / cfg.duration) * 100));
    progressEl.style.width = `${pct}%`;
  }
  updateHud();

  function say(text) { commsEl.textContent = text; }

  function burst(x, y, colors, count = 14) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 220;
      particles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        r: 3 + Math.random() * 5,
        color: colors[i % colors.length],
        life: 0.6 + Math.random() * 0.35
      });
    }
  }

  function firePlayerShot(isAssist = false) {
    const bx = isAssist ? player.x + 28 : player.x;
    const by = player.y - 42;
    const kind = hasSonic ? 'sonic' : (hasNotes ? 'note' : 'bubble');

    if (hasSonic && !isAssist) {
      bullets.push({ x: bx, y: by, vx: 0, vy: -640, r: 22, kind: 'sonic', color: '#FFD166', pierce: 2 });
    } else if (hasSpread && !isAssist) {
      [-135, 0, 135].forEach(vx => {
        bullets.push({ x: bx, y: by, vx, vy: -640, r: 9, kind, color: '#5CE1E6', pierce: 1 });
      });
    } else {
      bullets.push({
        x: bx, y: by,
        vx: 0, vy: -650,
        r: isAssist ? 8 : 10,
        kind: isAssist ? 'star' : kind,
        color: isAssist ? '#FFD166' : (hasNotes ? '#FFE066' : '#7BDFF2'),
        pierce: 1
      });
    }
    if (!isAssist) G.Audio.zap();
  }

  function triggerTurbo() {
    if (player.turboCooldown > 0) return;
    player.turboTimer = hasTurbo ? 2.4 : 1.6;
    player.turboCooldown = hasTurbo ? 4.0 : 5.2;
    player.invuln = Math.max(player.invuln, player.turboTimer);
    G.Audio.ring();
    say('TURBO BOOST!! Zooming UP!!');
  }

  function triggerVolley() {
    let hitAny = false;
    superOrbs.forEach(orb => {
      if (!orb.returned && orb.y > H * 0.34) {
        orb.returned = true;
        orb.vy = -720;
        orb.vx = boss ? (boss.x - orb.x) * 1.5 : 0;
        hitAny = true;
        G.Audio.kick();
        burst(orb.x, orb.y, ['#FFD166', '#FFFFFF', '#5CE1E6'], 16);
        say(pilot.id === 'rory' ? 'GOLAZO VOLLEY, RORY!!' : 'BOOM! SUPER RETURN, BEAR!!');
      }
    });
    if (!hitAny) firePlayerShot(false);
  }

  function bonkPlayer() {
    if (player.invuln > 0) return;
    shields--;
    player.wobble = 0.45;
    player.invuln = 1.4;
    G.Audio.bonk();
    burst(player.x, player.y, ['#FF758F', '#FFD166', '#FFFFFF'], 14);
    if (shields <= 0) {
      shields = maxShields;
      player.invuln = 2.4;
      G.Audio.boing();
      say('Rescue Bounce Bubble! Shields refilled — keep flying!');
      burst(player.x, player.y, ['#7BDFF2', '#67D59C', '#FFD166'], 26);
    } else {
      say('Boing! Bounce shields saved us!');
    }
    updateHud();
  }

  function spawnBoss() {
    bossPhase = true;
    boss = {
      type: cfg.bossType,
      x: W / 2,
      y: -85,
      ty: 118,
      hp: cfg.bossMaxHp,
      maxHp: cfg.bossMaxHp,
      t: 0,
      shotCd: 1.7,
      dizzy: false
    };
    if (cfg.bossType === 'clank') {
      volleyBtn.style.display = 'inline-flex';
      say(pilot.copilotLines.beltBoss);
    } else if (cfg.bossType === 'ufo') {
      say('Photobomb UFO up top! Boop it 4 times!');
    } else if (cfg.bossType === 'slime') {
      say('King Jelly Saucer! Pop his bubbles & boop him!');
    } else if (cfg.bossType === 'disco') {
      say('Groovy Disco-Bot! Blast his spinning beats!');
    } else {
      say('Pinwheel UFO! Boop him right out of orbit!');
    }
    G.Audio.ring();
    updateHud();
  }

  // Pointer & Keyboard controls (with slight upward finger offset so thumb never covers rocket)
  function canvasPt(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * W,
      y: ((e.clientY - r.top) / r.height) * H
    };
  }
  canvas.addEventListener('pointerdown', e => {
    pointerActive = true;
    const pt = canvasPt(e);
    player.targetX = Math.max(46, Math.min(W - 46, pt.x));
    player.targetY = Math.max(H * 0.42, Math.min(H - 56, pt.y - 32));
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (!pointerActive) return;
    const pt = canvasPt(e);
    player.targetX = Math.max(46, Math.min(W - 46, pt.x));
    player.targetY = Math.max(H * 0.42, Math.min(H - 56, pt.y - 32));
  });
  canvas.addEventListener('pointerup', () => { pointerActive = false; });

  function onKeyDown(e) {
    keys[e.code] = true;
    if (e.code === 'Space') {
      e.preventDefault();
      if (cfg.bossType === 'clank' && bossPhase && superOrbs.some(o => !o.returned && o.y > H * 0.34)) {
        triggerVolley();
      } else {
        firePlayerShot(false);
      }
    }
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') triggerTurbo();
  }
  function onKeyUp(e) { keys[e.code] = false; }
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  root.querySelector('#zap-btn').addEventListener('click', () => firePlayerShot(false));
  root.querySelector('#turbo-btn').addEventListener('click', triggerTurbo);
  volleyBtn.addEventListener('click', triggerVolley);
  autoFireBtn.addEventListener('click', () => {
    autoFire = !autoFire;
    G.Audio.tap();
    autoFireBtn.innerHTML = autoFire ? '🫧<span class="hud-lbl"> Auto: ON</span>' : '🫧<span class="hud-lbl"> Auto: OFF</span>';
  });
  handBtn.addEventListener('click', () => {
    G.Audio.tap();
    G.store.handedness = G.store.handedness === 'left' ? 'right' : 'left';
    G.saveStore();
    const leftNow = G.store.handedness === 'left';
    stageEl.classList.toggle('left-handed', leftNow);
    handBtn.innerHTML = `🤚<span class="hud-lbl"> ${leftNow ? 'Left' : 'Right'}</span>`;
  });
  root.querySelector('#flight-sound-btn').addEventListener('click', () => {
    G.toggleMute();
    root.querySelector('#flight-sound-btn').textContent = G.store.muted ? '🔇' : '🔊';
  });
  root.querySelector('#flight-exit-btn').addEventListener('click', () => {
    G.Audio.tap();
    G.navigate('map');
  });

  G.Audio.startArcadeBeat();

  function finishFlight() {
    cleanup();
    slot.completed[missionId] = true;
    const earned = boltsCollected + cfg.bonusBolts;
    slot.bolts += earned;
    if (missionId === 'belt' && !slot.facts.includes('belt')) {
      slot.facts.push('belt');
    }
    slot.beacons = G.countBeacons(slot);
    slot.highScores[missionId] = Math.max(slot.highScores[missionId] || 0, earned);
    G.saveStore();
    G.Audio.fanfare();

    const isBelt = missionId === 'belt';
    root.innerHTML = `
      <div class="screen-shell storybook-bg" style="background:linear-gradient(180deg, #1E2C5E 0%, #3A5BA0 100%);">
        ${G.renderTopBar(`${cfg.title} Cleared!`, { showMap: true })}
        <main class="planet-body" style="justify-content:center; align-items:center;">
          <section class="puzzle-card celebrate-card">
            <div style="font-size:2.7rem;">${isBelt ? '🏆☄️🎉🚀' : '🚀✨⭐'}</div>
            <h1 style="font-size:1.75rem; font-weight:900;">
              ${isBelt ? `ASTEROID BELT CHAMPIONS, ${pilot.name.toUpperCase()} & ${copilot.name.toUpperCase()}!!` : `Awesome Flying, Captain ${pilot.name}!`}
            </h1>
            <p style="font-size:1.05rem; font-weight:700; color:var(--ink-soft);">${cfg.winLine}</p>

            <div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center;">
              <span class="stat-pill">⭐ +${earned} Star Bolts!</span>
              ${isBelt ? `<span class="stat-pill">🛡️ Unlocked: Mega Shield Hull!</span>` : ''}
              ${isBelt ? `<span class="stat-pill">🌌 Outer Solar System Unlocked!</span>` : ''}
            </div>

            ${isBelt ? `
              <div class="fact-card" style="width:100%; text-align:left; background:#FFF9E4;">
                <strong>📘 Space Fact: ${G.FACTS.belt.headline}</strong>
                <p style="font-size:0.94rem;">${G.FACTS.belt.fact}</p>
              </div>
            ` : ''}

            <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center;">
              ${isBelt ? `<button type="button" class="btn btn-primary" id="flight-done-hangar">🔧 Equip Mega Shield</button>` : ''}
              <button type="button" class="btn btn-go" id="flight-done-next" style="font-size:1.1rem;">${cfg.nextBtn}</button>
            </div>
          </section>
        </main>
      </div>
    `;
    G.bindTopBar(root);
    const hBtn = root.querySelector('#flight-done-hangar');
    if (hBtn) hBtn.addEventListener('click', () => { G.Audio.snap(); G.navigate('hangar'); });
    root.querySelector('#flight-done-next').addEventListener('click', () => {
      G.Audio.snap();
      G.navigate(cfg.nextScreen);
    });
  }

  let lastTs = performance.now();
  function loop(ts) {
    const dt = Math.min(0.035, (ts - lastTs) / 1000);
    lastTs = ts;
    const speedMult = player.turboTimer > 0 ? 1.85 : 1.0;

    // Keyboard steering
    const kSpd = 380;
    if (keys['ArrowLeft'] || keys['KeyA']) player.targetX = Math.max(46, player.targetX - kSpd * dt);
    if (keys['ArrowRight'] || keys['KeyD']) player.targetX = Math.min(W - 46, player.targetX + kSpd * dt);
    if (keys['ArrowUp'] || keys['KeyW']) player.targetY = Math.max(H * 0.42, player.targetY - kSpd * dt);
    if (keys['ArrowDown'] || keys['KeyS']) player.targetY = Math.min(H - 56, player.targetY + kSpd * dt);

    player.x += (player.targetX - player.x) * Math.min(1, dt * 12);
    player.y += (player.targetY - player.y) * Math.min(1, dt * 12);

    if (player.invuln > 0) player.invuln -= dt;
    if (player.turboTimer > 0) player.turboTimer -= dt;
    if (player.turboCooldown > 0) player.turboCooldown -= dt;
    if (player.wobble > 0) player.wobble -= dt;

    player.fireCooldown -= dt;
    if (autoFire && player.fireCooldown <= 0 && !bossDefeated) {
      firePlayerShot(false);
      player.fireCooldown = hasSonic ? 0.36 : (hasSpread ? 0.33 : 0.27);
    }
    player.assistTimer -= dt;
    if (player.assistTimer <= 0 && !bossDefeated) {
      firePlayerShot(true);
      player.assistTimer = 2.6;
    }

    if (!bossPhase) {
      elapsed += dt * speedMult;
      if (elapsed >= cfg.duration) spawnBoss();
      updateHud();

      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnTimer = missionId === 'belt' ? 0.72 : (missionId === 'flight1' ? 1.08 : 0.88);
        const x = 58 + Math.random() * (W - 116);
        if (missionId === 'flight1') {
          obstacles.push({ kind: 'sat', x, y: -45, vx: (Math.random() - 0.5) * 55, vy: 220, r: 26, hp: 2, rot: 0 });
        } else if (missionId === 'flight2') {
          const isJelly = Math.random() < 0.55;
          obstacles.push({ kind: isJelly ? 'jelly' : 'rock', x, y: -45, vx: Math.sin(x) * 55, vy: isJelly ? 195 : 245, r: 27, hp: isJelly ? 1 : 2, rot: 0 });
        } else if (missionId === 'belt') {
          const big = Math.random() < 0.62;
          obstacles.push({ kind: 'asteroid', x, y: -55, vx: (Math.random() - 0.5) * 65, vy: big ? 200 : 265, r: big ? 36 : 21, hp: big ? 3 : 1, gold: big, rot: Math.random() * 6 });
        } else if (missionId === 'flight4') {
          obstacles.push({ kind: 'ice', x, y: -48, vx: (Math.random() - 0.5) * 70, vy: 255, r: 26, hp: 2, rot: 0 });
        } else {
          obstacles.push({ kind: 'gust', x, y: -48, vx: (Math.random() < 0.5 ? -95 : 95), vy: 235, r: 26, hp: 2, rot: 0 });
        }
      }

      pickupTimer -= dt;
      if (pickupTimer <= 0) {
        pickupTimer = 1.0;
        const x = 60 + Math.random() * (W - 120);
        pickups.push({ kind: Math.random() < 0.32 ? 'ring' : 'bolt', x, y: -40, vy: 215, r: Math.random() < 0.32 ? 36 : 18 });
      }
    }

    // Scroll stars downward!
    stars.forEach(s => {
      s.y += s.spd * speedMult * dt;
      if (s.y > H + 8) { s.y = -8; s.x = Math.random() * W; }
    });

    bullets.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; });
    bullets = bullets.filter(b => b.y > -40 && b.x > -40 && b.x < W + 40);

    pickups.forEach(p => {
      p.y += p.vy * speedMult * dt;
      if (Math.hypot(p.x - player.x, p.y - player.y) < p.r + 34) {
        p.collected = true;
        if (p.kind === 'ring') {
          boltsCollected += 5;
          player.turboTimer = Math.max(player.turboTimer, 1.0);
          G.Audio.ring();
          burst(p.x, p.y, ['#FFD166', '#5CE1E6', '#FFF'], 12);
        } else {
          boltsCollected += 2;
          G.Audio.bolt();
          burst(p.x, p.y, ['#FFD166', '#FFF7B2'], 8);
        }
        updateHud();
      }
    });
    pickups = pickups.filter(p => !p.collected && p.y < H + 60);

    const newMiniRocks = [];
    obstacles.forEach(o => {
      o.x += o.vx * dt;
      o.y += o.vy * speedMult * dt;
      o.rot += dt * 2.0;
      if (o.x < 36 || o.x > W - 36) o.vx *= -1;

      bullets.forEach(b => {
        if (!b.dead && !o.dead && Math.hypot(b.x - o.x, b.y - o.y) < b.r + o.r) {
          b.pierce--;
          if (b.pierce <= 0) b.dead = true;
          o.hp--;
          burst(b.x, b.y, ['#7BDFF2', '#FFD166'], 6);
          if (o.hp <= 0) {
            o.dead = true;
            G.Audio.pop();
            boltsCollected += o.gold ? 4 : 2;
            updateHud();
            burst(o.x, o.y, ['#FFD166', '#FF758F', '#67D59C', '#7BDFF2'], 15);
            if (o.kind === 'asteroid' && o.gold) {
              pickups.push({ kind: 'bolt', x: o.x, y: o.y, vy: 155, r: 18 });
              newMiniRocks.push(
                { kind: 'asteroid', x: o.x - 14, y: o.y, vx: -85, vy: 225, r: 17, hp: 1, gold: false, rot: 0 },
                { kind: 'asteroid', x: o.x + 14, y: o.y, vx: 85, vy: 225, r: 17, hp: 1, gold: false, rot: 1 }
              );
            }
          }
        }
      });

      if (!o.dead && Math.hypot(o.x - player.x, o.y - player.y) < o.r + 25) {
        o.dead = true;
        bonkPlayer();
      }
    });
    obstacles = obstacles.filter(o => !o.dead && o.y < H + 70).concat(newMiniRocks);
    bullets = bullets.filter(b => !b.dead);

    // Boss hovering across the TOP!
    if (boss) {
      boss.t += dt;
      if (!boss.dizzy) {
        boss.y += (boss.ty - boss.y) * Math.min(1, dt * 3);
        boss.x = W / 2 + Math.sin(boss.t * 1.8) * (W * 0.31);
        boss.shotCd -= dt;
        if (boss.shotCd <= 0) {
          if (boss.type === 'clank') {
            boss.shotCd = 2.4;
            superOrbs.push({
              x: boss.x, y: boss.y + 42,
              vx: (player.x - boss.x) * 0.42,
              vy: 290,
              r: 25,
              returned: false
            });
            say('Super-Orb coming DOWN! Kick or tap VOLLEY!');
          } else {
            boss.shotCd = boss.type === 'ufo' ? 2.0 : 1.55;
            obstacles.push({
              kind: boss.type === 'ufo' ? 'flash' : 'jelly',
              x: boss.x, y: boss.y + 38,
              vx: (player.x - boss.x) * 0.42,
              vy: 255,
              r: 22, hp: 1, rot: 0
            });
          }
        }

        if (boss.type !== 'clank') {
          bullets.forEach(b => {
            if (!b.dead && Math.hypot(b.x - boss.x, b.y - boss.y) < 56) {
              b.dead = true;
              boss.hp--;
              G.Audio.boing();
              burst(b.x, b.y, ['#FFD166', '#FF758F', '#5CE1E6'], 14);
              if (boss.hp <= 0) {
                boss.dizzy = true;
                bossDefeated = true;
                G.Audio.fanfare();
                burst(boss.x, boss.y, ['#FFD166', '#67D59C', '#FF758F', '#7BDFF2'], 38);
                say('WOOHOO!! Confetti knockout!!');
              }
            }
          });
        }
      } else {
        boss.y -= 130 * dt;
        boss.x += 35 * dt;
        winDelay += dt;
        if (winDelay > 1.75) { finishFlight(); return; }
      }
    }

    // Captain Clank Super-Orbs (vertical volley!)
    superOrbs.forEach(orb => {
      orb.x += orb.vx * dt;
      orb.y += orb.vy * dt;
      if (orb.x < 34 || orb.x > W - 34) orb.vx *= -1;

      if (!orb.returned && Math.hypot(orb.x - player.x, orb.y - player.y) < orb.r + 44) {
        orb.returned = true;
        orb.vy = -720;
        orb.vx = boss ? (boss.x - orb.x) * 1.5 : 0;
        G.Audio.kick();
        burst(orb.x, orb.y, ['#FFD166', '#FFFFFF', '#5CE1E6'], 16);
        say('WHOA!! Rocket Volley Straight UP!!');
      }

      if (orb.returned && boss && !boss.dizzy && Math.hypot(orb.x - boss.x, orb.y - boss.y) < 66) {
        orb.dead = true;
        boss.hp--;
        G.Audio.boing();
        burst(boss.x, boss.y, ['#FFD166', '#67D59C', '#FF6B6B', '#7BDFF2'], 28);
        if (boss.hp <= 0) {
          boss.dizzy = true;
          bossDefeated = true;
          volleyBtn.style.display = 'none';
          G.Audio.fanfare();
          say('Captain Clank: "WHAT A GOAL!! You win!!"');
        } else {
          say(`BOOM! Direct hit! ${boss.hp} more volleys to win!`);
        }
      }
    });
    superOrbs = superOrbs.filter(o => !o.dead && o.y > -60 && o.y < H + 70);

    particles.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; });
    particles = particles.filter(p => p.life > 0);

    // ==================== RENDER VERTICAL ARCADE CANVAS ====================
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, cfg.bgTop);
    bgGrad.addColorStop(1, cfg.bgBot);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Vertical Solar Wind lanes (Flight 2)
    if (missionId === 'flight2') {
      ctx.strokeStyle = 'rgba(255, 209, 102, 0.14)';
      ctx.lineWidth = 7;
      for (let i = 0; i < 3; i++) {
        const wx = 110 + i * 160;
        ctx.beginPath();
        ctx.moveTo(wx, 0);
        ctx.bezierCurveTo(wx - 22, H * 0.35, wx + 22, H * 0.65, wx, H);
        ctx.stroke();
      }
    }

    // Vertical Parallax Stars
    stars.forEach(s => {
      ctx.fillStyle = s.col;
      ctx.fillRect(s.x, s.y, s.r, s.r * (player.turboTimer > 0 ? 5.5 : 1.7));
    });

    // Pickups
    pickups.forEach(p => {
      ctx.save();
      ctx.translate(p.x, p.y);
      if (p.kind === 'ring') {
        ctx.strokeStyle = '#FFD166';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r, 13, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#5CE1E6';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r - 6, 8, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#FFD166';
        ctx.strokeStyle = '#2B241D';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#2B241D';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('★', 0, 5);
      }
      ctx.restore();
    });

    // Obstacles
    obstacles.forEach(o => {
      ctx.save();
      ctx.translate(o.x, o.y);
      ctx.rotate(o.rot);
      if (o.kind === 'jelly') {
        ctx.fillStyle = '#C77DFF';
        ctx.strokeStyle = '#FFF';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, o.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#2B241D';
        ctx.beginPath();
        ctx.arc(-7, -4, 3.5, 0, Math.PI * 2);
        ctx.arc(7, -4, 3.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (o.kind === 'sat') {
        ctx.fillStyle = '#7BDFF2';
        ctx.fillRect(-30, -8, 60, 16);
        ctx.fillStyle = '#E0E1DD';
        ctx.strokeStyle = '#2B241D';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(-14, -14, 28, 28, 6);
        ctx.fill();
        ctx.stroke();
      } else if (o.kind === 'ice') {
        ctx.fillStyle = '#9BF6FF';
        ctx.strokeStyle = '#FFF';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, -o.r); ctx.lineTo(o.r * 0.85, 0); ctx.lineTo(0, o.r); ctx.lineTo(-o.r * 0.85, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (o.kind === 'gust') {
        ctx.fillStyle = '#63D2FF';
        ctx.strokeStyle = '#FFF';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, o.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#102A43';
        ctx.font = 'bold 18px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🌀', 0, 6);
      } else if (o.kind === 'flash') {
        ctx.fillStyle = '#FFF3B0';
        ctx.beginPath();
        ctx.arc(0, 0, o.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '18px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('📸', 0, 6);
      } else {
        ctx.fillStyle = o.gold ? '#8D6E63' : '#7A7285';
        ctx.strokeStyle = '#2B241D';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, 0, o.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (o.gold) {
          ctx.fillStyle = '#FFD166';
          ctx.beginPath();
          ctx.arc(-8, -6, 7, 0, Math.PI * 2);
          ctx.arc(10, 8, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    });

    // Boss at Top
    if (boss) {
      ctx.save();
      ctx.translate(boss.x, boss.y);
      if (boss.dizzy) {
        ctx.fillStyle = '#FF758F';
        ctx.strokeStyle = '#FFF';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, 56, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.font = '28px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('😵‍💫🎉', 0, 10);
      } else {
        const bodyCol = boss.type === 'clank' ? '#F2B705'
          : boss.type === 'slime' ? '#9B5DE5'
          : boss.type === 'disco' ? '#FF595E'
          : boss.type === 'pinwheel' ? '#52D18F' : '#4CC9F0';
        ctx.fillStyle = bodyCol;
        ctx.strokeStyle = '#FFF';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(0, 12, 62, 26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#D0F4FF';
        ctx.beginPath();
        ctx.arc(0, -5, 34, Math.PI, 0);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#2B241D';
        ctx.beginPath();
        ctx.arc(-11, -13, 4.2, 0, Math.PI * 2);
        ctx.arc(11, -13, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFD166';
        ctx.font = 'bold 15px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${cfg.bossLabel} (${boss.hp}${boss.type === 'clank' ? ' ⚽' : ''})`, 0, -48);
      }
      ctx.restore();
    }

    // Super-Orbs
    superOrbs.forEach(orb => {
      ctx.save();
      ctx.translate(orb.x, orb.y);
      ctx.fillStyle = orb.returned ? '#FFD166' : '#FFFFFF';
      ctx.strokeStyle = orb.returned ? '#FF6B6B' : '#5CE1E6';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, orb.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.font = '23px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚽', 0, 8);
      ctx.restore();
    });

    // Player Bullets
    bullets.forEach(b => {
      ctx.save();
      ctx.translate(b.x, b.y);
      if (b.kind === 'sonic') {
        ctx.strokeStyle = '#FFD166';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.ellipse(0, 0, b.r, 10, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#5CE1E6';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(0, 0, b.r * 0.65, 6, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(0, 0, b.r, 0, Math.PI * 2);
        ctx.fill();
        if (b.kind === 'note') {
          ctx.fillStyle = '#2B241D';
          ctx.font = 'bold 13px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('♪', 0, 4);
        }
      }
      ctx.restore();
    });

    // Player Rocket (UPWARD Vertical Orientation!)
    ctx.save();
    ctx.translate(player.x, player.y);
    if (player.wobble > 0) ctx.rotate(Math.sin(player.wobble * 40) * 0.25);

    const flameLen = player.turboTimer > 0 ? 52 : 26 + Math.random() * 10;
    ctx.fillStyle = hasRainbow ? '#FF595E' : '#FF7B29';
    ctx.beginPath();
    ctx.moveTo(-14, 34); ctx.lineTo(0, 34 + flameLen); ctx.lineTo(14, 34);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = hasRainbow ? '#5CE1E6' : '#FFD166';
    ctx.beginPath();
    ctx.moveTo(-8, 34); ctx.lineTo(0, 34 + flameLen * 0.65); ctx.lineTo(8, 34);
    ctx.closePath();
    ctx.fill();

    // Wings
    ctx.fillStyle = paint.trim;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-16, 8); ctx.lineTo(-36, 36); ctx.lineTo(-16, 28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(16, 8); ctx.lineTo(36, 36); ctx.lineTo(16, 28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Hull
    ctx.fillStyle = paint.hex;
    ctx.beginPath();
    ctx.roundRect(-18, -22, 36, 56, 14);
    ctx.fill();
    ctx.stroke();

    // Nose Cone pointing UP
    ctx.fillStyle = paint.trim;
    ctx.beginPath();
    ctx.moveTo(-18, -18);
    ctx.quadraticCurveTo(0, -52, 18, -18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cockpit Window
    ctx.fillStyle = '#C4EEFF';
    ctx.beginPath();
    ctx.arc(0, -4, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2B241D';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    if (player.invuln > 0) {
      ctx.strokeStyle = '#5CE1E6';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 48, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    particles.forEach(p => {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    rafId = requestAnimationFrame(loop);
  }

  rafId = requestAnimationFrame(loop);
};
