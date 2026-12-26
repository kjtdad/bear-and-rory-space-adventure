// ============================================================
// Screen 4: Vertical Ambidextrous Arcade Flights (7 Varied Modes!)
// Calmer kid-friendly pacing, live Turbo Ready indicator + double-tap Turbo,
// and genuinely distinct gameplay styles per space route:
//   - flight1: Blaster Warm-Up (Earth -> Moon, Photobomb UFO)
//   - flight2: Solar Wind Ring Dash (Moon -> Mars, Ring Combos + Jelly Saucer)
//   - belt:    Pure Asteroid Dodge & Weave! (No blasters! + Captain Clank Volley)
//   - flight4: Rainbow Comet Blaster Gallery (Europa -> Saturn, Disco-Bot)
//   - flight5: Sideways Gust Slalom (Saturn -> Uranus, Wind Arrows + Pinwheel UFO)
//   - flight6: Frozen Comet-Tail Dodge (Neptune -> Kuiper Belt, pure dodge!)
//   - flight7: Cosmic Star-Catcher (Kuiper -> Oort Cloud, catch Wish-Comets!)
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
      title: 'Training → Moon',
      modeBadge: '🫧 Blaster Warm-Up',
      mode: 'blaster',
      diff: 1.0,
      canShoot: true,
      fromLabel: '🌍', toLabel: '🌙',
      duration: 24,
      nextScreen: 'moon', nextBtn: '🌙 Land on Moon Training!',
      bgTop: '#0B1332', bgBot: '#1E2C5E',
      startLine: pilot.copilotLines.flight1Start,
      winLine: pilot.copilotLines.flight1Win,
      bossType: 'ufo', bossLabel: 'PHOTOBOMB UFO', bossMaxHp: 5,
      bonusBolts: 30
    },
    flight_merc: {
      title: 'Sun → Mercury',
      modeBadge: '🔥 Solar Flare Dodge!',
      mode: 'kuiper_dodge',
      diff: 1.18,
      canShoot: false,
      fromLabel: '☀️', toLabel: '🪨',
      duration: 25,
      nextScreen: 'mercury', nextBtn: '🪨 Land on Mercury!',
      bgTop: '#331208', bgBot: '#7A2E0E',
      startLine: pilot.copilotLines.flightMercStart,
      winLine: pilot.copilotLines.flightMercWin,
      bossType: 'none', bossLabel: '', bossMaxHp: 0,
      bonusBolts: 35
    },
    flight_venus: {
      title: 'Mercury → Venus',
      modeBadge: '☁️ Cloud-Ring Surf',
      mode: 'rings',
      diff: 1.24,
      canShoot: true,
      fromLabel: '🪨', toLabel: '☁️',
      duration: 25,
      nextScreen: 'venus', nextBtn: '☁️ Land on Venus!',
      bgTop: '#2E1E0B', bgBot: '#6B491A',
      startLine: pilot.copilotLines.flightVenusStart,
      winLine: pilot.copilotLines.flightVenusWin,
      bossType: 'slime', bossLabel: 'CLOUD PUFF UFO', bossMaxHp: 6,
      bonusBolts: 40
    },
    flight2: {
      title: 'Earth Slingshot → Mars',
      modeBadge: '🌍 Earth Gravity Slingshot!',
      mode: 'rings',
      diff: 1.3,
      canShoot: true,
      earthFlyby: true,
      fromLabel: '☁️🌍', toLabel: '🔴',
      duration: 26,
      nextScreen: 'mars', nextBtn: '🔴 Land on Mars!',
      bgTop: '#0F254A', bgBot: '#3E223A',
      startLine: pilot.copilotLines.flight2Start,
      winLine: pilot.copilotLines.flight2Win,
      bossType: 'slime', bossLabel: 'JELLY SAUCER', bossMaxHp: 7,
      bonusBolts: 45
    },
    belt: {
      title: 'Asteroid Belt',
      modeBadge: '☄️ Pure Dodge & Volley!',
      mode: 'dodge',
      diff: 1.42,
      canShoot: false,
      fromLabel: '🔴', toLabel: '🧊',
      duration: 27,
      nextScreen: 'europa', nextBtn: '🧊 Land on Europa!',
      bgTop: '#1A192E', bgBot: '#382B1E',
      startLine: pilot.copilotLines.beltStart,
      winLine: pilot.copilotLines.beltWin,
      bossType: 'clank', bossLabel: 'CAPTAIN CLANK', bossMaxHp: 4,
      bonusBolts: 65
    },
    flight4: {
      title: 'Europa → Saturn',
      modeBadge: '🎯 Comet Blaster Gallery',
      mode: 'gallery',
      diff: 1.48,
      canShoot: true,
      fromLabel: '🧊', toLabel: '🪐',
      duration: 27,
      nextScreen: 'saturn', nextBtn: '🪐 Land on Saturn!',
      bgTop: '#0E2440', bgBot: '#293462',
      startLine: pilot.copilotLines.flight4Start,
      winLine: pilot.copilotLines.flight4Win,
      bossType: 'disco', bossLabel: 'DISCO-BOT', bossMaxHp: 8,
      bonusBolts: 50
    },
    flight5: {
      title: 'Saturn → Uranus',
      modeBadge: '🌀 Sideways Gust Slalom',
      mode: 'slalom',
      diff: 1.54,
      canShoot: true,
      fromLabel: '🪐', toLabel: '💠',
      duration: 27,
      nextScreen: 'uranus', nextBtn: '💠 Land on Uranus!',
      bgTop: '#102A43', bgBot: '#1E4E68',
      startLine: pilot.copilotLines.flight5Start,
      winLine: pilot.copilotLines.flight5Win,
      bossType: 'pinwheel', bossLabel: 'PINWHEEL UFO', bossMaxHp: 8,
      bonusBolts: 55
    },
    flight6: {
      title: 'Neptune → Kuiper',
      modeBadge: '🧊 Comet-Tail Dodge!',
      mode: 'kuiper_dodge',
      diff: 1.62,
      canShoot: false,
      fromLabel: '🔵', toLabel: '💜',
      duration: 28,
      nextScreen: 'kuiper', nextBtn: '💜 Land on Pluto & Kuiper!',
      bgTop: '#0C1433', bgBot: '#271C4D',
      startLine: pilot.copilotLines.flight6Start,
      winLine: pilot.copilotLines.flight6Win,
      bossType: 'none', bossLabel: '', bossMaxHp: 0,
      bonusBolts: 65
    },
    flight7: {
      title: 'Kuiper → Oort Cloud',
      modeBadge: '🌟 Cosmic Star-Catcher!',
      mode: 'catcher',
      diff: 1.68,
      canShoot: false,
      fromLabel: '💜', toLabel: '🌌',
      duration: 28,
      nextScreen: 'oort', nextBtn: '🌌 Enter the Oort Cloud!',
      bgTop: '#090D24', bgBot: '#1D2859',
      startLine: pilot.copilotLines.flight7Start,
      winLine: pilot.copilotLines.flight7Win,
      bossType: 'none', bossLabel: '', bossMaxHp: 0,
      bonusBolts: 75
    }
  };

  const cfg = configs[missionId] || configs.flight1;
  const W = 540, H = 720;

  const maxHp = (slot.rocket.body === 'body-mega' || slot.rocket.body === 'body-oort') ? 5 : 4;
  const hasSpread = slot.rocket.blaster === 'blast-spread';
  const hasNotes = slot.rocket.blaster === 'blast-note';
  const hasSonic = slot.rocket.blaster === 'blast-sonic';
  const hasTurbo = slot.rocket.boosters === 'boost-turbo' || slot.rocket.boosters === 'boost-comet';
  const hasRainbow = slot.rocket.boosters === 'boost-rainbow';

  let rafId = null;
  let keys = {};
  let autoFire = true;

  function cleanup() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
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
          <div class="arcade-hp-wrap" id="hud-hp-wrap" aria-label="Rocket Health Bar">
            <span>❤️</span>
            <div class="arcade-hp-bar"><div class="arcade-hp-fill" id="hud-hp-fill"></div></div>
            <span id="hud-hp-text">${maxHp}/${maxHp}</span>
          </div>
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
          ${cfg.canShoot ? `<button type="button" class="btn btn-soft" id="autofire-btn" aria-label="Toggle auto zap">🫧<span class="hud-lbl"> Auto: ON</span></button>` : ''}
          <button type="button" class="btn btn-soft" id="flight-sound-btn" aria-label="Toggle sound">${G.store.muted ? '🔇' : '🔊'}</button>
        </div>
      </header>

      <main class="arcade-stage ${isLeft ? 'left-handed' : ''}" id="arcade-stage">
        <aside class="arcade-side-comms">
          <div class="arcade-copilot-card">
            ${G.Art.astronautSVG(copilot.id, { size: 56, mood: 'cheer' })}
            <div class="arcade-copilot-text">
              <div style="font-size:0.68rem; font-weight:900; text-transform:uppercase; color:var(--ink-soft);">${cfg.modeBadge}</div>
              <p id="arcade-comms" style="font-size:0.85rem; font-weight:800;">${cfg.startLine}</p>
            </div>
          </div>
          <div class="arcade-tip-box">
            ☝️ Slide to steer!<br><strong>Double-tap</strong> or hit <strong>⚡ TURBO</strong> for a Magnet Shield Dash!
          </div>
        </aside>

        <div class="arcade-canvas-col">
          <canvas id="flight-canvas" width="${W}" height="${H}" aria-label="Vertical arcade space flight"></canvas>
        </div>

        <aside class="arcade-side-controls">
          <button type="button" class="arcade-btn arcade-btn-volley" id="volley-btn" style="display:none;">
            ⚽ VOLLEY!
          </button>
          <button type="button" class="arcade-btn arcade-btn-turbo turbo-ready" id="turbo-btn">
            ⚡ TURBO READY!
          </button>
          ${cfg.canShoot ? `<button type="button" class="arcade-btn arcade-btn-zap" id="zap-btn">🫧 ZAP!</button>` : `<button type="button" class="arcade-btn arcade-btn-zap" id="pulse-btn">🧲 MAGNET!</button>`}
        </aside>
      </main>
    </div>
  `;

  const canvas = root.querySelector('#flight-canvas');
  const ctx = canvas.getContext('2d');
  const stageEl = root.querySelector('#arcade-stage');
  const hpFillEl = root.querySelector('#hud-hp-fill');
  const hpTextEl = root.querySelector('#hud-hp-text');
  const progressEl = root.querySelector('#hud-progress');
  const boltsEl = root.querySelector('#hud-bolts');
  const commsEl = root.querySelector('#arcade-comms');
  const volleyBtn = root.querySelector('#volley-btn');
  const turboBtn = root.querySelector('#turbo-btn');
  const autoFireBtn = root.querySelector('#autofire-btn');
  const handBtn = root.querySelector('#hand-toggle-btn');

  let hp = maxHp;
  let bonkedOut = false;
  let hitFlash = 0;
  let boltsCollected = 0;
  let caughtWishes = 0;
  let ringCombo = 0;
  let elapsed = 0;
  let bossPhase = false;
  let bossDefeated = false;
  let winDelay = 0;
  let windDir = 0; // -1, 0, +1 for slalom
  let windTimer = 3.0;
  let slingCharge = 0; // 0..1 while inside Earth's gravity-assist orbit ring
  let slingCooldown = 0;
  let slingBannerTimer = 0;
  let slingWave = null; // { x, y, r, alpha } expanding shockwave on slingshot launch

  const player = {
    x: W / 2, y: H - 118,
    targetX: W / 2, targetY: H - 118,
    invuln: 0,
    turboTimer: 0,
    turboCooldown: 0,
    magnetTimer: 0,
    fireCooldown: 0,
    assistTimer: 2.8,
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
  let pickupTimer = 0.9;
  let pointerActive = false;
  let lastTapTime = 0;

  for (let i = 0; i < 70; i++) {
    stars.push({
      x: Math.random() * W, y: Math.random() * H,
      spd: 68 + Math.random() * 180,
      r: 1.2 + Math.random() * 2.1,
      col: i % 4 === 0 ? '#FFE066' : (i % 5 === 0 ? '#7BDFF2' : '#FFFFFF')
    });
  }

  function updateHud() {
    const hpPct = Math.max(0, Math.round((hp / maxHp) * 100));
    if (hpFillEl) {
      hpFillEl.style.width = `${hpPct}%`;
      hpFillEl.classList.toggle('warn', hpPct <= 50 && hpPct > 25);
      hpFillEl.classList.toggle('danger', hpPct <= 25);
    }
    if (hpTextEl) hpTextEl.textContent = `${Math.max(0, hp)}/${maxHp}`;
    boltsEl.textContent = cfg.mode === 'catcher' ? `🌟 ${caughtWishes} • ⭐+${boltsCollected}` : `⭐ +${boltsCollected}`;
    const pct = bossPhase ? 100 : Math.min(98, Math.round((elapsed / cfg.duration) * 100));
    progressEl.style.width = `${pct}%`;

    if (player.turboTimer > 0) {
      turboBtn.textContent = '⚡ ZOOMING!!';
      turboBtn.classList.add('turbo-ready');
    } else if (player.turboCooldown > 0) {
      turboBtn.textContent = `⚡ ${Math.ceil(player.turboCooldown)}s`;
      turboBtn.classList.remove('turbo-ready');
    } else {
      turboBtn.textContent = '⚡ TURBO!';
      turboBtn.classList.add('turbo-ready');
    }
  }
  updateHud();

  function say(text) { commsEl.textContent = text; }

  function burst(x, y, colors, count = 14) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 180;
      particles.push({
        x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
        r: 3 + Math.random() * 4.8, color: colors[i % colors.length], life: 0.65 + Math.random() * 0.3
      });
    }
  }

  function firePlayerShot(isAssist = false) {
    if (!cfg.canShoot) return;
    const bx = isAssist ? player.x + 26 : player.x;
    const by = player.y - 42;
    const kind = hasSonic ? 'sonic' : (hasNotes ? 'note' : 'bubble');

    if (hasSonic && !isAssist) {
      bullets.push({ x: bx, y: by, vx: 0, vy: -580, r: 22, kind: 'sonic', color: '#FFD166', pierce: 2 });
    } else if (hasSpread && !isAssist) {
      [-120, 0, 120].forEach(vx => {
        bullets.push({ x: bx, y: by, vx, vy: -580, r: 9, kind, color: '#5CE1E6', pierce: 1 });
      });
    } else {
      bullets.push({
        x: bx, y: by, vx: 0, vy: -590,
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
    player.turboTimer = hasTurbo ? 2.5 : 1.9;
    player.turboCooldown = hasTurbo ? 4.2 : 5.2;
    player.invuln = Math.max(player.invuln, player.turboTimer + 0.3);
    player.magnetTimer = Math.max(player.magnetTimer, player.turboTimer);
    G.Audio.ring();
    burst(player.x, player.y, ['#FFD166', '#5CE1E6', '#FFF'], 18);
    say('TURBO SHIELD DASH!! Invincible & grabbing stars!!');
    updateHud();
  }

  function triggerMagnetPulse() {
    player.magnetTimer = Math.max(player.magnetTimer, 2.4);
    G.Audio.ring();
    burst(player.x, player.y, ['#7BDFF2', '#FFD166'], 14);
    say('Star Magnet ON! Pulling nearby bolts & wish-stars!');
  }

  function triggerVolley() {
    let hitAny = false;
    superOrbs.forEach(orb => {
      if (!orb.returned && orb.y > H * 0.28) {
        orb.returned = true;
        orb.vy = -660;
        orb.vx = boss ? (boss.x - orb.x) * 1.4 : 0;
        hitAny = true;
        G.Audio.kick();
        burst(orb.x, orb.y, ['#FFD166', '#FFFFFF', '#5CE1E6'], 16);
        say(pilot.id === 'rory' ? 'GOLAZO VOLLEY, RORY!!' : 'BOOM! SUPER RETURN, BEAR!!');
      }
    });
    if (!hitAny && cfg.canShoot) firePlayerShot(false);
  }

  function showBonkedOut() {
    if (bonkedOut) return;
    bonkedOut = true;
    cleanup();
    G.Audio.gentleOops();
    const pct = bossPhase ? 99 : Math.min(98, Math.round((elapsed / cfg.duration) * 100));

    root.innerHTML = `
      <div class="screen-shell arcade-screen" style="background:radial-gradient(circle at top, #3A1C3E, #0B122B);">
        ${G.renderTopBar(`${cfg.title} — Bonked Out!`, { showMap: true })}
        <main class="planet-body" style="justify-content:center; align-items:center;">
          <section class="puzzle-card celebrate-card">
            <div style="font-size:2.5rem;">💥😵‍💫🚀🛠️</div>
            <h1 style="font-size:1.65rem; font-weight:900;">WHOA — Too Many Bonks, Captain ${pilot.name}!</h1>
            <p style="font-size:1rem; font-weight:800; color:var(--ink-soft);">
              Your Rocket Health Bar hit 0 at <strong>${pct}%</strong> of <strong>${cfg.title}</strong>! Watch for floating <strong>❤️ Repair Kits</strong> and use <strong>⚡ TURBO</strong> to smash safely through tight waves!
            </p>
            <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center; margin-top:4px;">
              <button type="button" class="btn btn-go" id="flight-retry-btn" style="font-size:1.12rem; padding:12px 24px;">🚀 Retry From Start!</button>
              <button type="button" class="btn btn-primary" id="flight-hangar-btn">🔧 Upgrade Rocket</button>
              <button type="button" class="btn btn-soft" id="flight-map-btn">🗺️ Map</button>
            </div>
          </section>
        </main>
      </div>
    `;
    G.bindTopBar(root);
    root.querySelector('#flight-retry-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate(missionId); });
    root.querySelector('#flight-hangar-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('hangar'); });
    root.querySelector('#flight-map-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('map'); });
  }

  function bonkPlayer() {
    if (player.invuln > 0 || bonkedOut) return;
    hp--;
    ringCombo = 0;
    player.wobble = 0.5;
    player.invuln = 1.05;
    hitFlash = 0.45;
    G.Audio.bonk();
    burst(player.x, player.y, ['#FF595E', '#FFD166', '#FFFFFF'], 18);
    updateHud();
    if (hp <= 0) {
      showBonkedOut();
      return;
    }
    say(hp === 1 ? '⚠️ CAREFUL!! 1 Health left — grab a ❤️ Repair Kit or hit ⚡ TURBO!' : `💥 BONK! Rocket Health: ${hp}/${maxHp}! Dodge those hazards!`);
  }

  function spawnBoss() {
    bossPhase = true;
    if (cfg.bossType === 'none') {
      // Smooth joyful finish for pure-dodge Kuiper & Star-Catcher Oort flights!
      bossDefeated = true;
      G.Audio.fanfare();
      burst(player.x, player.y - 60, ['#FFD166', '#7BDFF2', '#67D59C', '#C77DFF'], 40);
      say(cfg.winLine);
      return;
    }
    boss = {
      type: cfg.bossType, x: W / 2, y: -85, ty: 118,
      hp: cfg.bossMaxHp, maxHp: cfg.bossMaxHp, t: 0, shotCd: 2.0, dizzy: false
    };
    if (cfg.bossType === 'clank') {
      volleyBtn.style.display = 'inline-flex';
      say(pilot.copilotLines.beltBoss);
    } else {
      say(`${cfg.bossLabel} ahead! Boop it with bubbles!`);
    }
    G.Audio.ring();
    updateHud();
  }

  function canvasPt(e) {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  }
  canvas.addEventListener('pointerdown', e => {
    const now = performance.now();
    if (now - lastTapTime < 300) triggerTurbo(); // Double-tap shortcut for easy boost!
    lastTapTime = now;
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
      if (cfg.bossType === 'clank' && bossPhase && superOrbs.some(o => !o.returned && o.y > H * 0.28)) triggerVolley();
      else if (cfg.canShoot) firePlayerShot(false);
      else triggerTurbo();
    }
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') triggerTurbo();
  }
  function onKeyUp(e) { keys[e.code] = false; }
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  const zapBtn = root.querySelector('#zap-btn');
  if (zapBtn) zapBtn.addEventListener('click', () => firePlayerShot(false));
  const pulseBtn = root.querySelector('#pulse-btn');
  if (pulseBtn) pulseBtn.addEventListener('click', triggerMagnetPulse);
  turboBtn.addEventListener('click', triggerTurbo);
  volleyBtn.addEventListener('click', triggerVolley);
  if (autoFireBtn) {
    autoFireBtn.addEventListener('click', () => {
      autoFire = !autoFire;
      G.Audio.tap();
      autoFireBtn.innerHTML = autoFire ? '🫧<span class="hud-lbl"> Auto: ON</span>' : '🫧<span class="hud-lbl"> Auto: OFF</span>';
    });
  }
  handBtn.addEventListener('click', () => {
    G.Audio.tap();
    G.store.handedness = G.store.handedness === 'left' ? 'right' : 'left';
    G.saveStore(true);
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
    if (missionId === 'belt' && !slot.facts.includes('belt')) slot.facts.push('belt');
    slot.beacons = G.countBeacons(slot);
    slot.highScores[missionId] = Math.max(slot.highScores[missionId] || 0, earned);
    const nextCoopPilot = G.advanceCoopTurn();
    G.saveStore();
    G.Audio.fanfare();

    const isBelt = missionId === 'belt';
    root.innerHTML = `
      <div class="screen-shell storybook-bg" style="background:linear-gradient(180deg, #1E2C5E 0%, #3A5BA0 100%);">
        ${G.renderTopBar(`${cfg.title} Cleared!`, { showMap: true })}
        <main class="planet-body" style="justify-content:center; align-items:center;">
          <section class="puzzle-card celebrate-card">
            <div style="font-size:2.5rem;">${isBelt ? '🏆☄️🎉🚀' : '🚀✨⭐'}</div>
            <h1 style="font-size:1.65rem; font-weight:900;">
              ${isBelt ? `ASTEROID BELT CHAMPIONS!!` : `Awesome Flying, Captain ${pilot.name}!`}
            </h1>
            <p style="font-size:1rem; font-weight:700; color:var(--ink-soft);">${cfg.winLine}</p>

            ${G.renderCoopPassBanner(nextCoopPilot)}

            <div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center;">
              <span class="stat-pill">⭐ +${earned} Star Bolts!</span>
              ${isBelt ? `<span class="stat-pill">🛡️ Unlocked: Mega Shield Hull!</span>` : ''}
            </div>

            ${isBelt ? `
              <div class="fact-card" style="width:100%; text-align:left; background:#FFF9E4;">
                <strong>📘 Space Fact: ${G.FACTS.belt.headline}</strong>
                <p style="font-size:0.9rem;">${G.FACTS.belt.fact}</p>
              </div>
            ` : ''}

            <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center;">
              ${isBelt ? `<button type="button" class="btn btn-primary" id="flight-done-hangar">🔧 Equip Mega Shield</button>` : ''}
              <button type="button" class="btn btn-go" id="flight-done-next" style="font-size:1.08rem;">${cfg.nextBtn}</button>
            </div>
          </section>
        </main>
      </div>
    `;
    G.bindTopBar(root);
    const hBtn = root.querySelector('#flight-done-hangar');
    if (hBtn) hBtn.addEventListener('click', () => { G.Audio.snap(); G.navigate('hangar'); });
    root.querySelector('#flight-done-next').addEventListener('click', () => { G.Audio.snap(); G.navigate(cfg.nextScreen); });
  }

  let lastTs = performance.now();
  function loop(ts) {
    const dt = Math.min(0.035, (ts - lastTs) / 1000);
    lastTs = ts;
    const speedMult = player.turboTimer > 0 ? 1.55 : 1.0;

    // Gentle sideways wind push in Flight 5 (Sideways Gust Slalom!)
    if (cfg.mode === 'slalom' && !bossDefeated) {
      windTimer -= dt;
      if (windTimer <= 0) {
        windTimer = 3.8;
        windDir = windDir === 0 ? (Math.random() < 0.5 ? -1 : 1) : -windDir;
        say(windDir < 0 ? '🌬️ Gust pushing LEFT! Lean right!' : '🌬️ Gust pushing RIGHT! Lean left!');
      }
      player.targetX = Math.max(46, Math.min(W - 46, player.targetX + windDir * 42 * dt));
    }

    const kSpd = 340;
    if (keys['ArrowLeft'] || keys['KeyA']) player.targetX = Math.max(46, player.targetX - kSpd * dt);
    if (keys['ArrowRight'] || keys['KeyD']) player.targetX = Math.min(W - 46, player.targetX + kSpd * dt);
    if (keys['ArrowUp'] || keys['KeyW']) player.targetY = Math.max(H * 0.42, player.targetY - kSpd * dt);
    if (keys['ArrowDown'] || keys['KeyS']) player.targetY = Math.min(H - 56, player.targetY + kSpd * dt);

    player.x += (player.targetX - player.x) * Math.min(1, dt * 11);
    player.y += (player.targetY - player.y) * Math.min(1, dt * 11);

    if (bonkedOut) return;
    if (hitFlash > 0) hitFlash = Math.max(0, hitFlash - dt);

    if (player.invuln > 0) player.invuln -= dt;
    if (player.turboTimer > 0) player.turboTimer -= dt;
    if (player.turboCooldown > 0) player.turboCooldown -= dt;
    if (player.magnetTimer > 0) player.magnetTimer -= dt;
    if (player.wobble > 0) player.wobble -= dt;
    if (slingCooldown > 0) slingCooldown = Math.max(0, slingCooldown - dt);
    if (slingBannerTimer > 0) slingBannerTimer = Math.max(0, slingBannerTimer - dt);
    if (slingWave) {
      slingWave.r += 420 * dt;
      slingWave.alpha -= 1.35 * dt;
      if (slingWave.alpha <= 0) slingWave = null;
    }

    // Interactive Earth Gravity-Assist Slingshot (flight2: Venus -> Mars)!
    const earthX = W * 0.86;
    const earthY = 180 + Math.min(1, elapsed / Math.max(1, cfg.duration)) * 360;
    const earthOrbitR = 215;
    let inEarthOrbit = false;
    if (cfg.earthFlyby && !bossDefeated) {
      const dxE = player.x - earthX;
      const dyE = player.y - earthY;
      const distE = Math.hypot(dxE, dyE);

      // Bouncy atmosphere keeps the rocket from crashing into Earth's surface
      if (distE < 108 && distE > 0.1) {
        const push = (108 - distE) * 0.65;
        player.x += (dxE / distE) * push;
        player.y += (dyE / distE) * push;
        player.targetX = Math.max(46, Math.min(W - 46, player.x));
      }

      if (distE <= earthOrbitR && slingCooldown <= 0) {
        inEarthOrbit = true;
        // Feel Earth's gravity curving you upward around the planet!
        player.targetX = Math.max(46, Math.min(W - 46, player.targetX + (earthX - 145 - player.targetX) * dt * 1.4));
        player.targetY = Math.max(H * 0.42, player.targetY - 55 * dt);
        slingCharge = Math.min(1, slingCharge + dt / 0.72);
        if (Math.random() < 0.55) {
          particles.push({
            x: player.x + (Math.random() - 0.5) * 20,
            y: player.y + 18,
            vx: (earthX - player.x) * 0.35,
            vy: 60 + Math.random() * 50,
            r: 3 + Math.random() * 3,
            color: Math.random() < 0.5 ? '#52D18F' : '#FFE066',
            life: 0.45
          });
        }
        if (slingCharge >= 1) {
          // BOOM — EARTH GRAVITY-ASSIST SLINGSHOT LAUNCH!!
          slingCharge = 0;
          slingCooldown = 4.0;
          slingBannerTimer = 2.1;
          slingWave = { x: player.x, y: player.y, r: 30, alpha: 1 };
          player.turboTimer = 3.2;
          player.invuln = 3.2;
          player.magnetTimer = 3.5;
          // Physical whip-launch forward & left out of Earth's gravity well!
          player.targetX = Math.max(90, player.x - 125);
          player.targetY = Math.max(H * 0.44, player.y - 95);
          if (!bossPhase) elapsed = Math.min(cfg.duration - 0.4, elapsed + 3.5);
          boltsCollected += 12;
          // Shockwave blasts away nearby Jelly obstacles!
          for (let oi = obstacles.length - 1; oi >= 0; oi--) {
            const o = obstacles[oi];
            if (Math.hypot(o.x - player.x, o.y - player.y) < 280) {
              burst(o.x, o.y, '#52D18F', 12);
              obstacles.splice(oi, 1);
            }
          }
          burst(player.x, player.y, '#FFE066', 24);
          burst(player.x, player.y, '#5CE1E6', 18);
          G.Audio.fanfare();
          say('🚀🌍 GRAVITY SLINGSHOT!! +12 ⭐ & HYPER-WARP TOWARD MARS!!');
          updateHud();
        }
      } else if (slingCharge > 0) {
        slingCharge = Math.max(0, slingCharge - dt * 0.9);
      }
    }

    if (cfg.canShoot && !bossDefeated) {
      player.fireCooldown -= dt;
      if (autoFire && player.fireCooldown <= 0) {
        firePlayerShot(false);
        player.fireCooldown = hasSonic ? 0.38 : (hasSpread ? 0.35 : 0.30);
      }
      player.assistTimer -= dt;
      if (player.assistTimer <= 0) {
        firePlayerShot(true);
        player.assistTimer = 3.2;
      }
    }

    const d = cfg.diff || 1.0;
    const spdScale = 1.08 + (d - 1.0) * 0.42;

    if (!bossPhase) {
      elapsed += dt * speedMult;
      if (elapsed >= cfg.duration) spawnBoss();
      updateHud();

      // Dynamic, exciting mode-specific spawning with twin waves & aimed hazards!
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        const x = 60 + Math.random() * (W - 120);
        const aimedVx = Math.max(-110, Math.min(110, (player.x - x) * 0.36));
        const isTwin = Math.random() < (0.24 + (d - 1.0) * 0.25);

        if (cfg.mode === 'blaster') {
          spawnTimer = 1.0 / d;
          obstacles.push({ kind: 'sat', x, y: -45, vx: (Math.random() - 0.5) * 75, vy: 175 * spdScale, r: 26, hp: 2, rot: 0 });
          if (isTwin) {
            const x2 = x > W / 2 ? 75 + Math.random() * 140 : W - 75 - Math.random() * 140;
            obstacles.push({ kind: 'sat', x: x2, y: -95, vx: aimedVx * 0.5, vy: 190 * spdScale, r: 24, hp: 2, rot: 0 });
          }
        } else if (cfg.mode === 'rings') {
          spawnTimer = 1.08 / d;
          obstacles.push({ kind: 'jelly', x, y: -45, vx: aimedVx * 0.55, vy: 178 * spdScale, r: 26, hp: 2, rot: 0 });
          if (isTwin) {
            obstacles.push({ kind: 'jelly', x: W - x, y: -90, vx: -aimedVx * 0.4, vy: 192 * spdScale, r: 24, hp: 1, rot: 0 });
          }
        } else if (cfg.mode === 'dodge') {
          // Exciting Asteroid Belt Dodge! Dense tumbling rocks + aimed diagonal meteors
          spawnTimer = 0.72 / d;
          const big = Math.random() < 0.52;
          obstacles.push({ kind: 'asteroid', x, y: -55, vx: Math.random() < 0.4 ? aimedVx * 0.7 : (Math.random() - 0.5) * 95, vy: (big ? 185 : 225) * spdScale, r: big ? 38 : 25, hp: 99, gold: big, rot: Math.random() * 6 });
          if (isTwin) {
            const gapX = x < W / 2 ? Math.min(W - 60, x + 175) : Math.max(60, x - 175);
            obstacles.push({ kind: 'asteroid', x: gapX, y: -98, vx: (Math.random() - 0.5) * 65, vy: 200 * spdScale, r: 26, hp: 99, gold: false, rot: Math.random() * 6 });
          }
        } else if (cfg.mode === 'gallery') {
          spawnTimer = 0.72 / d;
          const cols = ['#9BF6FF', '#FF758F', '#FFD166', '#67D59C', '#C77DFF'];
          obstacles.push({ kind: 'ice', x, y: -48, vx: aimedVx * 0.55, vy: 192 * spdScale, r: 27, hp: 2, color: cols[Math.floor(Math.random() * cols.length)], rot: 0 });
          if (isTwin) {
            obstacles.push({ kind: 'ice', x: W - x, y: -92, vx: (Math.random() - 0.5) * 85, vy: 205 * spdScale, r: 25, hp: 2, color: cols[Math.floor(Math.random() * cols.length)], rot: 0 });
          }
        } else if (cfg.mode === 'slalom') {
          spawnTimer = 0.88 / d;
          obstacles.push({ kind: 'gust', x, y: -48, vx: windDir * 72 + (Math.random() - 0.5) * 45, vy: 195 * spdScale, r: 26, hp: 2, rot: 0 });
          if (isTwin) {
            obstacles.push({ kind: 'gust', x: W - x, y: -90, vx: windDir * 60, vy: 205 * spdScale, r: 24, hp: 2, rot: 0 });
          }
        } else if (cfg.mode === 'kuiper_dodge') {
          // Fast solar flares / icy cometbergs with twin sweeps!
          spawnTimer = 0.74 / d;
          obstacles.push({ kind: 'cometberg', x, y: -60, vx: Math.random() < 0.4 ? aimedVx * 0.65 : (Math.random() - 0.5) * 70, vy: 205 * spdScale, r: 32, hp: 99, rot: 0 });
          if (isTwin) {
            const gapX = x < W / 2 ? Math.min(W - 60, x + 185) : Math.max(60, x - 185);
            obstacles.push({ kind: 'cometberg', x: gapX, y: -115, vx: (Math.random() - 0.5) * 55, vy: 218 * spdScale, r: 28, hp: 99, rot: 0 });
          }
        } else if (cfg.mode === 'catcher') {
          // Active Shadow-Puffs swooping across while you catch Wish-Comets!
          spawnTimer = 0.92 / d;
          obstacles.push({ kind: 'puff', x, y: -48, vx: aimedVx * 0.6, vy: 185 * spdScale, r: 26, hp: 99, rot: 0 });
          if (isTwin) {
            obstacles.push({ kind: 'puff', x: W - x, y: -96, vx: (Math.random() - 0.5) * 80, vy: 195 * spdScale, r: 24, hp: 99, rot: 0 });
          }
        }
      }

      pickupTimer -= dt;
      if (pickupTimer <= 0) {
        const x = 68 + Math.random() * (W - 136);
        // Spawn a glowing ❤️ Repair Kit occasionally if rocket has taken damage!
        if (hp < maxHp && Math.random() < 0.18) {
          pickupTimer = 1.25;
          pickups.push({ kind: 'heal', x, y: -40, vy: 165, r: 22 });
        } else if (cfg.mode === 'rings') {
          pickupTimer = 1.05;
          pickups.push({ kind: 'ring', x, y: -42, vy: 162, r: 42 });
        } else if (cfg.mode === 'catcher') {
          pickupTimer = 0.85;
          pickups.push({ kind: 'wish', x, y: -40, vy: 160, r: 24 });
        } else {
          pickupTimer = 1.18;
          pickups.push({ kind: Math.random() < 0.34 ? 'ring' : 'bolt', x, y: -40, vy: 165, r: Math.random() < 0.34 ? 38 : 18 });
        }
      }
    } else if (bossDefeated && cfg.bossType === 'none') {
      winDelay += dt;
      if (winDelay > 1.55) { finishFlight(); return; }
    }

    // Parallax stars
    stars.forEach(s => {
      s.y += s.spd * speedMult * dt;
      if (s.y > H + 8) { s.y = -8; s.x = Math.random() * W; }
    });

    bullets.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; });
    bullets = bullets.filter(b => b.y > -40 && b.x > -40 && b.x < W + 40);

    // Pickups (with Magnet Pull during Turbo/Magnet!)
    pickups.forEach(p => {
      p.y += p.vy * speedMult * dt;
      if (player.magnetTimer > 0 || cfg.mode === 'catcher') {
        const pullRange = player.magnetTimer > 0 ? 220 : 120;
        const dist = Math.hypot(player.x - p.x, player.y - p.y);
        if (dist < pullRange && dist > 1) {
          p.x += ((player.x - p.x) / dist) * 260 * dt;
          p.y += ((player.y - p.y) / dist) * 260 * dt;
        }
      }
      const catchRad = cfg.mode === 'catcher' ? 54 : 36;
      if (Math.hypot(p.x - player.x, p.y - player.y) < p.r + catchRad) {
        p.collected = true;
        if (p.kind === 'heal') {
          hp = Math.min(maxHp, hp + 1);
          G.Audio.fanfare();
          burst(p.x, p.y, ['#52D18F', '#FF758F', '#FFF'], 18);
          say(`❤️ REPAIR KIT!! Rocket Health restored to ${hp}/${maxHp}!`);
        } else if (p.kind === 'ring') {
          ringCombo++;
          boltsCollected += 4 + Math.min(6, ringCombo);
          player.turboTimer = Math.max(player.turboTimer, 0.85);
          G.Audio.ring();
          burst(p.x, p.y, ['#FFD166', '#5CE1E6', '#FFF'], 14);
          if (cfg.mode === 'rings' && ringCombo >= 2) say(`✨ Ring Combo x${ringCombo}!! Super speed!!`);
        } else if (p.kind === 'wish') {
          caughtWishes++;
          boltsCollected += 4;
          G.Audio.chime(caughtWishes % 5);
          burst(p.x, p.y, ['#FFE066', '#C77DFF', '#7BDFF2'], 16);
        } else {
          boltsCollected += 2;
          G.Audio.bolt();
          burst(p.x, p.y, ['#FFD166', '#FFF7B2'], 8);
        }
        updateHud();
      }
    });
    pickups = pickups.filter(p => !p.collected && p.y < H + 60);

    // Obstacles
    obstacles.forEach(o => {
      if (bonkedOut) return;
      o.x += o.vx * dt;
      o.y += o.vy * speedMult * dt;
      o.rot += dt * 1.6;
      if (o.x < 36 || o.x > W - 36) o.vx *= -1;

      if (cfg.canShoot) {
        bullets.forEach(b => {
          if (!b.dead && !o.dead && Math.hypot(b.x - o.x, b.y - o.y) < b.r + o.r) {
            b.pierce--;
            if (b.pierce <= 0) b.dead = true;
            o.hp--;
            burst(b.x, b.y, ['#7BDFF2', '#FFD166'], 6);
            if (o.hp <= 0) {
              o.dead = true;
              G.Audio.pop();
              boltsCollected += cfg.mode === 'gallery' ? 4 : 2;
              updateHud();
              burst(o.x, o.y, [o.color || '#FFD166', '#FF758F', '#67D59C', '#7BDFF2'], 16);
            }
          }
        });
      }

      if (!o.dead && Math.hypot(o.x - player.x, o.y - player.y) < o.r + 24) {
        o.dead = true;
        if (player.turboTimer > 0) {
          G.Audio.boing();
          boltsCollected += 2;
          burst(o.x, o.y, ['#5CE1E6', '#FFD166'], 14);
          updateHud();
        } else {
          bonkPlayer();
        }
      }
    });
    if (bonkedOut) return;
    obstacles = obstacles.filter(o => !o.dead && o.y < H + 90);
    bullets = bullets.filter(b => !b.dead);

    // Boss at Top (faster swooping + spread volleys on outer routes!)
    if (boss) {
      boss.t += dt;
      if (!boss.dizzy) {
        boss.y += (boss.ty - boss.y) * Math.min(1, dt * 2.8);
        boss.x = W / 2 + Math.sin(boss.t * (1.55 + (d - 1.0) * 0.55)) * (W * 0.31);
        boss.shotCd -= dt;
        if (boss.shotCd <= 0) {
          if (boss.type === 'clank') {
            boss.shotCd = 2.05;
            superOrbs.push({
              x: boss.x, y: boss.y + 42,
              vx: (player.x - boss.x) * 0.45,
              vy: 235,
              r: 26, returned: false
            });
            // Clank also tosses a side asteroid to dodge!
            const sideX = boss.x < W / 2 ? W - 95 : 95;
            obstacles.push({ kind: 'asteroid', x: sideX, y: -40, vx: (Math.random() - 0.5) * 60, vy: 215, r: 26, hp: 99, gold: false, rot: 0 });
            say('⚽ Super-Orb dropping into the Kick Zone! Dodge the rock & hit VOLLEY!');
          } else {
            boss.shotCd = Math.max(1.05, 1.85 - (d - 1.0) * 0.65);
            const baseVx = (player.x - boss.x) * 0.42;
            const spread = d >= 1.45 ? [-105, 0, 105] : (d >= 1.2 ? [-70, 70] : [0]);
            spread.forEach(sv => {
              obstacles.push({
                kind: boss.type === 'ufo' ? 'flash' : 'jelly',
                x: boss.x, y: boss.y + 38,
                vx: baseVx + sv,
                vy: 215 + (d - 1.0) * 55,
                r: 22, hp: 1, rot: 0
              });
            });
          }
        }

        if (boss.type !== 'clank' && cfg.canShoot) {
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
        boss.y -= 120 * dt;
        boss.x += 32 * dt;
        winDelay += dt;
        if (winDelay > 1.7) { finishFlight(); return; }
      }
    }

    // Captain Clank Super-Orbs
    superOrbs.forEach(orb => {
      orb.x += orb.vx * dt;
      orb.y += orb.vy * dt;
      if (orb.x < 34 || orb.x > W - 34) orb.vx *= -1;
      if (!orb.returned && Math.hypot(orb.x - player.x, orb.y - player.y) < orb.r + 48) {
        orb.returned = true;
        orb.vy = -660;
        orb.vx = boss ? (boss.x - orb.x) * 1.4 : 0;
        G.Audio.kick();
        burst(orb.x, orb.y, ['#FFD166', '#FFFFFF', '#5CE1E6'], 16);
        say('WHOA!! Rocket Kick Volley Straight UP!!');
      }
      if (orb.returned && boss && !boss.dizzy && Math.hypot(orb.x - boss.x, orb.y - boss.y) < 68) {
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

    // Mode-specific visual atmosphere!
    if (cfg.earthFlyby) {
      // Giant smiling Earth gliding past with an INTERACTIVE Gravity-Assist Slingshot Orbit Zone!
      const pulse = 0.5 + 0.5 * Math.sin(ts * 0.006);
      ctx.save();
      ctx.translate(earthX, earthY);
      // Glowing interactive Gravity-Assist Slingshot Orbit Zone
      const zoneGrad = ctx.createRadialGradient(0, 0, 92, 0, 0, earthOrbitR);
      if (slingCooldown > 0) {
        zoneGrad.addColorStop(0, 'rgba(92, 225, 230, 0.08)');
        zoneGrad.addColorStop(1, 'rgba(92, 225, 230, 0.02)');
      } else {
        zoneGrad.addColorStop(0, `rgba(82, 209, 143, ${inEarthOrbit ? 0.36 : 0.16 + pulse * 0.12})`);
        zoneGrad.addColorStop(0.75, `rgba(255, 224, 102, ${inEarthOrbit ? 0.28 : 0.1 + pulse * 0.08})`);
        zoneGrad.addColorStop(1, 'rgba(82, 209, 143, 0)');
      }
      ctx.fillStyle = zoneGrad;
      ctx.beginPath(); ctx.arc(0, 0, earthOrbitR, 0, Math.PI * 2); ctx.fill();

      // Rotating dashed slingshot orbit rings
      ctx.save();
      ctx.rotate(-ts * 0.0012);
      ctx.strokeStyle = slingCooldown > 0 ? 'rgba(155, 246, 255, 0.22)' : (inEarthOrbit ? '#FFE066' : 'rgba(82, 209, 143, 0.72)');
      ctx.lineWidth = inEarthOrbit ? 5 : 3.5;
      ctx.setLineDash([16, 12]);
      ctx.beginPath(); ctx.arc(0, 0, earthOrbitR - 14, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 144, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Blue Ocean & Green Continents
      ctx.fillStyle = '#3B9AC6'; ctx.strokeStyle = '#9BF6FF'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, 92, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#52D18F';
      ctx.beginPath(); ctx.ellipse(-30, -20, 30, 21, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(18, 22, 34, 19, -0.25, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath(); ctx.ellipse(-15, -50, 28, 8, 0.1, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(22, -10, 22, 7, -0.1, 0, Math.PI * 2); ctx.fill();

      // Clear call-to-action label so kids know to fly into the orbit ring!
      ctx.fillStyle = slingCooldown > 0 ? '#9BF6FF' : '#FFE066';
      ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(
        slingCooldown > 0 ? '🌍 SLINGSHOT RECHARGING...' : (inEarthOrbit ? '⚡ CHARGING SLINGSHOT!!' : '🌍 FLY IN TO SLINGSHOT!'),
        -48, -earthOrbitR + 26
      );
      ctx.restore();

      // Glowing Gravity Tether Beam + Charge Ring when inside Earth's orbit!
      if (inEarthOrbit || slingCharge > 0.05) {
        ctx.save();
        ctx.strokeStyle = '#FFE066';
        ctx.lineWidth = 4 + slingCharge * 4;
        ctx.globalAlpha = 0.75;
        ctx.beginPath();
        ctx.moveTo(earthX, earthY);
        ctx.quadraticCurveTo((earthX + player.x) / 2 - 24, (earthY + player.y) / 2 - 24, player.x, player.y);
        ctx.stroke();
        // Charge ring around player rocket
        ctx.globalAlpha = 1;
        ctx.strokeStyle = '#52D18F';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(player.x, player.y, 56, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * slingCharge);
        ctx.stroke();
        ctx.restore();
      }
    }
    if (cfg.mode === 'rings') {
      ctx.strokeStyle = 'rgba(255, 209, 102, 0.16)';
      ctx.lineWidth = 8;
      for (let i = 0; i < 3; i++) {
        const wx = 110 + i * 160;
        ctx.beginPath(); ctx.moveTo(wx, 0); ctx.bezierCurveTo(wx - 22, H * 0.35, wx + 22, H * 0.65, wx, H); ctx.stroke();
      }
    } else if (cfg.mode === 'slalom' && windDir !== 0) {
      ctx.fillStyle = 'rgba(99, 210, 255, 0.16)';
      ctx.font = 'bold 42px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(windDir < 0 ? '⬅️ 🌬️ ⬅️' : '➡️ 🌬️ ➡️', W / 2, H * 0.32);
    } else if (cfg.bossType === 'clank' && bossPhase && !bossDefeated) {
      ctx.fillStyle = 'rgba(255, 209, 102, 0.08)';
      ctx.fillRect(0, H * 0.42, W, H * 0.48);
      ctx.fillStyle = 'rgba(255, 209, 102, 0.45)';
      ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('⚽ GOLDEN KICK ZONE ⚽', W / 2, H * 0.46);
    }

    // Parallax Stars
    stars.forEach(s => {
      ctx.fillStyle = s.col;
      ctx.fillRect(s.x, s.y, s.r, s.r * (player.turboTimer > 0 ? 5.2 : 1.6));
    });

    // Mode Banner Pill inside top of canvas
    ctx.save();
    ctx.fillStyle = 'rgba(11, 16, 38, 0.72)';
    ctx.strokeStyle = '#5CE1E6'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(W / 2 - 125, 10, 250, 26, 13); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFE066'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(cfg.modeBadge, W / 2, 28);
    ctx.restore();

    // Pickups
    pickups.forEach(p => {
      ctx.save();
      ctx.translate(p.x, p.y);
      if (p.kind === 'ring') {
        ctx.strokeStyle = '#FFD166'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.ellipse(0, 0, p.r, 14, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#5CE1E6'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(0, 0, p.r - 6, 8, 0, 0, Math.PI * 2); ctx.stroke();
      } else if (p.kind === 'heal') {
        ctx.fillStyle = 'rgba(82, 209, 143, 0.35)';
        ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFDF5'; ctx.strokeStyle = '#52D18F'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.font = '20px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('❤️', 0, 7);
      } else if (p.kind === 'wish') {
        ctx.fillStyle = 'rgba(255, 224, 102, 0.32)';
        ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill();
        ctx.font = '26px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('🌟', 0, 9);
      } else {
        ctx.fillStyle = '#FFD166'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2B241D'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('★', 0, 5);
      }
      ctx.restore();
    });

    // Obstacles
    obstacles.forEach(o => {
      ctx.save();
      ctx.translate(o.x, o.y);
      if (o.kind === 'cometberg') {
        // Long glowing icy comet tail pointing upward!
        const tGrad = ctx.createLinearGradient(0, 0, 0, -90);
        tGrad.addColorStop(0, 'rgba(155, 246, 255, 0.72)');
        tGrad.addColorStop(1, 'rgba(155, 246, 255, 0)');
        ctx.fillStyle = tGrad;
        ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(0, -92); ctx.lineTo(22, 0); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#9BF6FF'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(0, 0, o.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (o.kind === 'puff') {
        ctx.fillStyle = '#6C649E'; ctx.strokeStyle = '#C77DFF'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, o.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFF'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('😴', 0, 5);
      } else {
        ctx.rotate(o.rot);
        if (o.kind === 'jelly') {
          ctx.fillStyle = '#C77DFF'; ctx.strokeStyle = '#FFF'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, 0, o.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#2B241D';
          ctx.beginPath(); ctx.arc(-7, -4, 3.5, 0, Math.PI * 2); ctx.arc(7, -4, 3.5, 0, Math.PI * 2); ctx.fill();
        } else if (o.kind === 'sat') {
          ctx.fillStyle = '#7BDFF2'; ctx.fillRect(-30, -8, 60, 16);
          ctx.fillStyle = '#E0E1DD'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.roundRect(-14, -14, 28, 28, 6); ctx.fill(); ctx.stroke();
        } else if (o.kind === 'ice') {
          ctx.fillStyle = o.color || '#9BF6FF'; ctx.strokeStyle = '#FFF'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(0, -o.r); ctx.lineTo(o.r * 0.85, 0); ctx.lineTo(0, o.r); ctx.lineTo(-o.r * 0.85, 0); ctx.closePath();
          ctx.fill(); ctx.stroke();
        } else if (o.kind === 'gust') {
          ctx.fillStyle = '#63D2FF'; ctx.strokeStyle = '#FFF'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, 0, o.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.font = '18px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🌀', 0, 6);
        } else if (o.kind === 'flash') {
          ctx.fillStyle = '#FFF3B0'; ctx.beginPath(); ctx.arc(0, 0, o.r, 0, Math.PI * 2); ctx.fill();
          ctx.font = '18px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('📸', 0, 6);
        } else {
          ctx.fillStyle = o.gold ? '#8D6E63' : '#7A7285'; ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.arc(0, 0, o.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          if (o.gold) {
            ctx.fillStyle = '#FFD166';
            ctx.beginPath(); ctx.arc(-8, -6, 7, 0, Math.PI * 2); ctx.arc(10, 8, 5, 0, Math.PI * 2); ctx.fill();
          }
        }
      }
      ctx.restore();
    });

    // Boss
    if (boss) {
      ctx.save();
      ctx.translate(boss.x, boss.y);
      if (boss.dizzy) {
        ctx.fillStyle = '#FF758F'; ctx.strokeStyle = '#FFF'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0, 0, 56, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.font = '28px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('😵‍💫🎉', 0, 10);
      } else {
        const bodyCol = boss.type === 'clank' ? '#F2B705' : (boss.type === 'slime' ? '#9B5DE5' : (boss.type === 'disco' ? '#FF595E' : (boss.type === 'pinwheel' ? '#52D18F' : '#4CC9F0')));
        ctx.fillStyle = bodyCol; ctx.strokeStyle = '#FFF'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(0, 12, 62, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#D0F4FF';
        ctx.beginPath(); ctx.arc(0, -5, 34, Math.PI, 0); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2B241D';
        ctx.beginPath(); ctx.arc(-11, -13, 4.2, 0, Math.PI * 2); ctx.arc(11, -13, 4.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFD166'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(`${cfg.bossLabel} (${boss.hp}${boss.type === 'clank' ? ' ⚽' : ''})`, 0, -48);
      }
      ctx.restore();
    }

    // Super-Orbs
    superOrbs.forEach(orb => {
      ctx.save();
      ctx.translate(orb.x, orb.y);
      ctx.fillStyle = orb.returned ? '#FFD166' : '#FFFFFF';
      ctx.strokeStyle = orb.returned ? '#FF6B6B' : '#5CE1E6'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, 0, orb.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.font = '23px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('⚽', 0, 8);
      ctx.restore();
    });

    // Bullets
    bullets.forEach(b => {
      ctx.save();
      ctx.translate(b.x, b.y);
      if (b.kind === 'sonic') {
        ctx.strokeStyle = '#FFD166'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.ellipse(0, 0, b.r, 10, 0, 0, Math.PI * 2); ctx.stroke();
      } else {
        ctx.fillStyle = b.color;
        ctx.beginPath(); ctx.arc(0, 0, b.r, 0, Math.PI * 2); ctx.fill();
        if (b.kind === 'note') {
          ctx.fillStyle = '#2B241D'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('♪', 0, 4);
        }
      }
      ctx.restore();
    });

    // Player Rocket (UPWARD Vertical!)
    ctx.save();
    ctx.translate(player.x, player.y);
    if (player.wobble > 0) ctx.rotate(Math.sin(player.wobble * 40) * 0.25);

    // Wide Star-Net aura in Star-Catcher mode or Magnet Shield!
    if (cfg.mode === 'catcher' || player.magnetTimer > 0) {
      ctx.strokeStyle = player.magnetTimer > 0 ? '#FFD166' : 'rgba(123, 223, 242, 0.7)';
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.arc(0, 0, 54, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }

    const flameLen = player.turboTimer > 0 ? 52 : 24 + Math.random() * 9;
    ctx.fillStyle = hasRainbow ? '#FF595E' : '#FF7B29';
    ctx.beginPath(); ctx.moveTo(-14, 34); ctx.lineTo(0, 34 + flameLen); ctx.lineTo(14, 34); ctx.closePath(); ctx.fill();
    ctx.fillStyle = hasRainbow ? '#5CE1E6' : '#FFD166';
    ctx.beginPath(); ctx.moveTo(-8, 34); ctx.lineTo(0, 34 + flameLen * 0.65); ctx.lineTo(8, 34); ctx.closePath(); ctx.fill();

    ctx.fillStyle = paint.trim; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-16, 8); ctx.lineTo(-36, 36); ctx.lineTo(-16, 28); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(16, 8); ctx.lineTo(36, 36); ctx.lineTo(16, 28); ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.fillStyle = paint.hex;
    ctx.beginPath(); ctx.roundRect(-18, -22, 36, 56, 14); ctx.fill(); ctx.stroke();

    ctx.fillStyle = paint.trim;
    ctx.beginPath(); ctx.moveTo(-18, -18); ctx.quadraticCurveTo(0, -52, 18, -18); ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#C4EEFF';
    ctx.beginPath(); ctx.arc(0, -4, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2B241D'; ctx.lineWidth = 2.5; ctx.stroke();

    if (player.invuln > 0) {
      ctx.strokeStyle = '#5CE1E6'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, 48, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();

    particles.forEach(p => {
      ctx.fillStyle = p.color; ctx.globalAlpha = Math.max(0, p.life);
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;

    if (slingWave) {
      ctx.save();
      ctx.strokeStyle = `rgba(255, 224, 102, ${Math.max(0, slingWave.alpha)})`;
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(slingWave.x, slingWave.y, slingWave.r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = `rgba(82, 209, 143, ${Math.max(0, slingWave.alpha * 0.85)})`;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(slingWave.x, slingWave.y, Math.max(4, slingWave.r - 18), 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    if (slingBannerTimer > 0) {
      ctx.save();
      const a = Math.min(1, slingBannerTimer * 1.4);
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(15, 37, 74, 0.88)';
      ctx.strokeStyle = '#FFE066'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.roundRect(W / 2 - 175, H * 0.22, 350, 52, 18); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFE066'; ctx.font = '900 18px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('🚀🌍 GRAVITY SLINGSHOT!! +12 ⭐', W / 2, H * 0.22 + 24);
      ctx.fillStyle = '#52D18F'; ctx.font = 'bold 13px sans-serif';
      ctx.fillText('HYPER-BOOST + SHIELD + SHOCKWAVE!', W / 2, H * 0.22 + 43);
      ctx.restore();
    }

    if (hitFlash > 0) {
      ctx.fillStyle = `rgba(230, 57, 70, ${hitFlash * 0.45})`;
      ctx.fillRect(0, 0, W, H);
    }

    if (!bonkedOut) rafId = requestAnimationFrame(loop);
  }

  rafId = requestAnimationFrame(loop);
};
