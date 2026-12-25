// ============================================================
// Screen 4: Retro-Modern Arcade Flights
//   - flight1: Earth -> Moon (Photobomb UFO)
//   - flight2: Moon -> Mars (Solar Wind + Slime Saucers)
//   - belt:    Asteroid Belt Finale (Cracking Gold Rocks + Captain Clank!)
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
      title: 'Earth → The Moon',
      fromLabel: '🌍 Earth',
      toLabel: '🌙 Moon',
      duration: 28, // seconds before boss/arrival
      nextScreen: 'moon',
      bgTop: '#0B1332',
      bgBot: '#1E2C5E',
      startLine: pilot.copilotLines.flight1Start,
      winLine: pilot.copilotLines.flight1Win,
      bossType: 'ufo',
      bossMaxHp: 4,
      bonusBolts: 30
    },
    flight2: {
      title: 'The Moon → Mars',
      fromLabel: '🌙 Moon',
      toLabel: '🔴 Mars',
      duration: 34,
      nextScreen: 'mars',
      bgTop: '#1A1438',
      bgBot: '#46223A',
      startLine: pilot.copilotLines.flight2Start,
      winLine: pilot.copilotLines.flight2Win,
      bossType: 'slime',
      bossMaxHp: 6,
      bonusBolts: 40
    },
    belt: {
      title: 'The Asteroid Belt!',
      fromLabel: '🔴 Mars',
      toLabel: '🌌 Gate',
      duration: 32,
      nextScreen: 'map',
      bgTop: '#1A192E',
      bgBot: '#382B1E',
      startLine: pilot.copilotLines.beltStart,
      winLine: pilot.copilotLines.beltWin,
      bossType: 'clank',
      bossMaxHp: 3, // 3 super-orb volleys!
      bonusBolts: 75
    }
  };

  const cfg = configs[missionId] || configs.flight1;
  const W = 960, H = 540;

  const maxShields = slot.rocket.body === 'body-mega' ? 5 : 3;
  const hasSpread = slot.rocket.blaster === 'blast-spread';
  const hasNotes = slot.rocket.blaster === 'blast-note';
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

  root.innerHTML = `
    <div class="arcade-screen">
      <header class="arcade-hud">
        <div style="display:flex; align-items:center; gap:8px;">
          <button type="button" class="btn btn-soft" id="flight-exit-btn" style="padding:6px 12px; font-size:0.86rem;">← Map</button>
          <span id="hud-shields" style="font-size:1.25rem; letter-spacing:2px;" aria-label="Shields"></span>
        </div>

        <div class="arcade-progress-wrap">
          <span>${cfg.fromLabel}</span>
          <div class="arcade-progress-bar" role="progressbar" aria-label="Flight progress">
            <div class="arcade-progress-fill" id="hud-progress"></div>
          </div>
          <span>${cfg.toLabel}</span>
        </div>

        <div style="display:flex; align-items:center; gap:8px;">
          <span class="stat-pill" id="hud-bolts" style="color:var(--ink); padding:4px 12px;">⭐ +0</span>
          <button type="button" class="btn btn-soft" id="autofire-btn" style="padding:6px 12px; font-size:0.84rem;">
            🫧 Auto-Zap: ON
          </button>
          <button type="button" class="btn btn-soft" id="flight-sound-btn" style="padding:6px 12px; font-size:0.84rem;">
            ${G.store.muted ? '🔇' : '🔊'}
          </button>
        </div>
      </header>

      <main class="arcade-stage">
        <canvas id="flight-canvas" width="${W}" height="${H}" aria-label="Arcade space flight"></canvas>

        <div class="arcade-controls-overlay">
          <div class="arcade-copilot-mini">
            ${G.Art.astronautSVG(copilot.id, { size: 46, mood: 'cheer' })}
            <div>
              <div style="font-size:0.7rem; text-transform:uppercase; color:var(--ink-soft);">Copilot ${copilot.name}</div>
              <div id="arcade-comms">${cfg.startLine}</div>
            </div>
          </div>

          <div class="arcade-action-btns">
            <button type="button" class="arcade-btn arcade-btn-volley" id="volley-btn" style="display:none;">
              ⚽ VOLLEY!
            </button>
            <button type="button" class="arcade-btn arcade-btn-turbo" id="turbo-btn">
              ⚡ TURBO
            </button>
            <button type="button" class="arcade-btn arcade-btn-zap" id="zap-btn">
              🫧 ZAP!
            </button>
          </div>
        </div>
      </main>
    </div>
  `;

  const canvas = root.querySelector('#flight-canvas');
  const ctx = canvas.getContext('2d');
  const shieldsEl = root.querySelector('#hud-shields');
  const progressEl = root.querySelector('#hud-progress');
  const boltsEl = root.querySelector('#hud-bolts');
  const commsEl = root.querySelector('#arcade-comms');
  const volleyBtn = root.querySelector('#volley-btn');
  const autoFireBtn = root.querySelector('#autofire-btn');

  // Game State
  let shields = maxShields;
  let boltsCollected = 0;
  let elapsed = 0;
  let bossPhase = false;
  let bossDefeated = false;
  let winDelay = 0;

  const player = {
    x: 150,
    y: H / 2,
    targetX: 150,
    targetY: H / 2,
    invuln: 0,
    turboTimer: 0,
    turboCooldown: 0,
    fireCooldown: 0,
    assistTimer: 2.2,
    wobble: 0
  };

  let bullets = [];
  let obstacles = []; // satellites, rocks, jelly blobs
  let pickups = [];   // star bolts, speed rings, solar wind
  let particles = [];
  let stars = [];
  let superOrbs = []; // Captain Clank's volley orbs!
  let boss = null;
  let spawnTimer = 0.7;
  let pickupTimer = 0.9;
  let pointerActive = false;

  for (let i = 0; i < 65; i++) {
    stars.push({
      x: Math.random() * W,
      y: Math.random() * H,
      spd: 45 + Math.random() * 190,
      r: 1 + Math.random() * 2.2,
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

  function say(text) {
    commsEl.textContent = text;
  }

  function burst(x, y, colors, count = 14) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 210;
      particles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        r: 3 + Math.random() * 5,
        color: colors[i % colors.length],
        life: 0.65 + Math.random() * 0.35
      });
    }
  }

  function firePlayerShot(isAssist = false) {
    const bx = player.x + 42;
    const by = isAssist ? player.y - 26 : player.y;
    const kind = hasNotes ? 'note' : 'bubble';
    if (hasSpread && !isAssist) {
      [-120, 0, 120].forEach(vy => {
        bullets.push({ x: bx, y: by, vx: 620, vy, r: 9, kind, color: '#5CE1E6' });
      });
    } else {
      bullets.push({
        x: bx, y: by,
        vx: 620, vy: 0,
        r: isAssist ? 8 : 10,
        kind: isAssist ? 'star' : kind,
        color: isAssist ? '#FFD166' : (hasNotes ? '#FFE066' : '#7BDFF2')
      });
    }
    if (!isAssist) G.Audio.zap();
  }

  function triggerTurbo() {
    if (player.turboCooldown > 0) return;
    player.turboTimer = hasTurbo ? 2.4 : 1.6;
    player.turboCooldown = hasTurbo ? 4.2 : 5.5;
    player.invuln = Math.max(player.invuln, player.turboTimer);
    G.Audio.ring();
    say('TURBO BOOST!! Wheeeee!!');
  }

  function triggerVolley() {
    let hitAny = false;
    superOrbs.forEach(orb => {
      if (!orb.returned && orb.x < W * 0.62) {
        orb.returned = true;
        orb.vx = 680;
        orb.vy = boss ? (boss.y - orb.y) * 1.4 : 0;
        hitAny = true;
        G.Audio.kick();
        burst(orb.x, orb.y, ['#FFD166', '#FFFFFF', '#5CE1E6'], 16);
        say(pilot.id === 'rory' ? 'WHAT A VOLLEY, RORY!!' : 'BOOM! SUPER RETURN, BEAR!!');
      }
    });
    if (!hitAny) {
      firePlayerShot(false);
    }
  }

  function bonkPlayer() {
    if (player.invuln > 0) return;
    shields--;
    player.wobble = 0.45;
    player.invuln = 1.4;
    G.Audio.bonk();
    burst(player.x, player.y, ['#FF758F', '#FFD166', '#FFFFFF'], 14);

    if (shields <= 0) {
      // Friendly Rescue Bubble — never a scary game over!
      shields = maxShields;
      player.invuln = 2.4;
      G.Audio.boing();
      say('Rescue Bounce Bubble deployed!! Shields refilled — keep going!');
      burst(player.x, player.y, ['#7BDFF2', '#67D59C', '#FFD166'], 26);
    } else {
      say('Boing! Good thing we have bounce shields!');
    }
    updateHud();
  }

  function spawnBoss() {
    bossPhase = true;
    if (cfg.bossType === 'ufo') {
      boss = { type: 'ufo', x: W + 90, y: H / 2, tx: W - 165, hp: cfg.bossMaxHp, maxHp: cfg.bossMaxHp, t: 0, shotCd: 2.0, dizzy: false };
      say('Haha! It’s the Photobomb UFO! Boop it with 4 bubble blasts!');
    } else if (cfg.bossType === 'slime') {
      boss = { type: 'slime', x: W + 90, y: H / 2, tx: W - 175, hp: cfg.bossMaxHp, maxHp: cfg.bossMaxHp, t: 0, shotCd: 1.5, dizzy: false };
      say('King Jelly Saucer! Pop his wobbly bubbles and boop him!');
    } else {
      boss = { type: 'clank', x: W + 100, y: H / 2, tx: W - 170, hp: cfg.bossMaxHp, maxHp: cfg.bossMaxHp, t: 0, shotCd: 1.8, dizzy: false };
      volleyBtn.style.display = 'inline-flex';
      say(pilot.copilotLines.beltBoss);
    }
    G.Audio.ring();
    updateHud();
  }

  // Input listeners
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
    player.targetX = Math.max(70, Math.min(W * 0.56, pt.x + 25));
    player.targetY = Math.max(55, Math.min(H - 55, pt.y));
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (!pointerActive) return;
    const pt = canvasPt(e);
    player.targetX = Math.max(70, Math.min(W * 0.56, pt.x + 25));
    player.targetY = Math.max(55, Math.min(H - 55, pt.y));
  });
  canvas.addEventListener('pointerup', () => { pointerActive = false; });

  function onKeyDown(e) {
    keys[e.code] = true;
    if (e.code === 'Space') {
      e.preventDefault();
      if (cfg.bossType === 'clank' && bossPhase && superOrbs.some(o => !o.returned && o.x < W * 0.62)) {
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
    autoFireBtn.textContent = autoFire ? '🫧 Auto-Zap: ON' : '🫧 Auto-Zap: OFF';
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
    const firstTime = !slot.completed[missionId];
    slot.completed[missionId] = true;
    const earned = boltsCollected + cfg.bonusBolts;
    slot.bolts += earned;
    if (missionId === 'belt') {
      if (!slot.facts.includes('belt')) slot.facts.push('belt');
    }
    slot.beacons = [slot.completed.moon, slot.completed.mars, slot.completed.belt].filter(Boolean).length;
    slot.highScores[missionId] = Math.max(slot.highScores[missionId] || 0, earned);
    G.saveStore();
    G.Audio.fanfare();

    const isBelt = missionId === 'belt';
    root.innerHTML = `
      <div class="planet-screen storybook-bg" style="background:linear-gradient(180deg, #1E2C5E 0%, #3A5BA0 100%);">
        ${G.renderTopBar(`${cfg.title} — Cleared!`, { showMap: true })}
        <main class="planet-body" style="justify-content:center; align-items:center;">
          <section class="puzzle-card" style="max-width:740px; text-align:center; align-items:center;">
            <div style="font-size:3rem;">${isBelt ? '🏆☄️🎉🚀' : '🚀✨⭐'}</div>
            <h1 style="font-size:1.85rem; font-weight:900;">
              ${isBelt ? `ASTEROID BELT CHAMPIONS, ${pilot.name.toUpperCase()} & ${copilot.name.toUpperCase()}!!` : `Awesome Flying, Captain ${pilot.name}!`}
            </h1>
            <p style="font-size:1.08rem; font-weight:700; color:var(--ink-soft);">
              ${cfg.winLine}
            </p>

            <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center;">
              <span class="stat-pill">⭐ +${earned} Star Bolts!</span>
              ${isBelt ? `<span class="stat-pill">🛡️ Unlocked: Mega Shield Hull!</span>` : ''}
              ${isBelt ? `<span class="stat-pill">🏆 Unlocked: Golden Goal Sticker!</span>` : ''}
            </div>

            ${isBelt ? `
              <div class="fact-card" style="width:100%; text-align:left; background:#FFF9E4;">
                <strong style="font-size:1.05rem;">📘 Space Fact Unlocked: ${G.FACTS.belt.headline}</strong>
                <p>${G.FACTS.belt.fact}</p>
              </div>
              <div class="fact-card" style="width:100%; text-align:left; background:#E8F8EE;">
                <strong style="font-size:1.05rem;">🌌 Outer Planets Jump Gate Opened!</strong>
                <p>You cleared all of Chapter 1! Visit the Hangar to equip your Mega Shield Hull, check your Mission Log, or let your brother play his save slot!</p>
              </div>
            ` : ''}

            <div style="display:flex; flex-wrap:wrap; gap:12px; justify-content:center; margin-top:6px;">
              ${isBelt
                ? `<button type="button" class="btn btn-primary" id="flight-done-hangar">🔧 Upgrade Rocket</button>
                   <button type="button" class="btn btn-go" id="flight-done-next" style="font-size:1.12rem;">🗺️ Solar System Map</button>`
                : `<button type="button" class="btn btn-go" id="flight-done-next" style="font-size:1.15rem;">
                     ${missionId === 'flight1' ? '🌙 Land on The Moon!' : '🔴 Land on Mars!'}
                   </button>`
              }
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

    // Keyboard movement
    const kSpd = 380;
    if (keys['ArrowUp'] || keys['KeyW']) player.targetY = Math.max(55, player.targetY - kSpd * dt);
    if (keys['ArrowDown'] || keys['KeyS']) player.targetY = Math.min(H - 55, player.targetY + kSpd * dt);
    if (keys['ArrowLeft'] || keys['KeyA']) player.targetX = Math.max(70, player.targetX - kSpd * dt);
    if (keys['ArrowRight'] || keys['KeyD']) player.targetX = Math.min(W * 0.56, player.targetX + kSpd * dt);

    // Smooth rocket follow
    player.x += (player.targetX - player.x) * Math.min(1, dt * 11);
    player.y += (player.targetY - player.y) * Math.min(1, dt * 11);

    if (player.invuln > 0) player.invuln -= dt;
    if (player.turboTimer > 0) player.turboTimer -= dt;
    if (player.turboCooldown > 0) player.turboCooldown -= dt;
    if (player.wobble > 0) player.wobble -= dt;

    // Auto-fire & Copilot assist
    player.fireCooldown -= dt;
    if (autoFire && player.fireCooldown <= 0 && !bossDefeated) {
      firePlayerShot(false);
      player.fireCooldown = hasSpread ? 0.34 : 0.28;
    }
    player.assistTimer -= dt;
    if (player.assistTimer <= 0 && !bossDefeated) {
      firePlayerShot(true);
      player.assistTimer = 2.6;
    }

    // Progress & Boss Trigger
    if (!bossPhase) {
      elapsed += dt * speedMult;
      if (elapsed >= cfg.duration) {
        spawnBoss();
      }
      updateHud();

      // Spawn obstacles
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnTimer = missionId === 'belt' ? 0.72 : (missionId === 'flight2' ? 0.95 : 1.15);
        const y = 65 + Math.random() * (H - 130);
        if (missionId === 'flight1') {
          obstacles.push({ kind: 'sat', x: W + 45, y, vx: -220, vy: (Math.random() - 0.5) * 40, r: 26, hp: 2, rot: 0 });
        } else if (missionId === 'flight2') {
          const isJelly = Math.random() < 0.55;
          obstacles.push({
            kind: isJelly ? 'jelly' : 'rock',
            x: W + 45, y,
            vx: isJelly ? -185 : -240,
            vy: Math.sin(y) * 45,
            r: isJelly ? 28 : 26,
            hp: isJelly ? 1 : 2,
            rot: 0
          });
        } else {
          // Cracking gold-veined asteroid!
          const big = Math.random() < 0.65;
          obstacles.push({
            kind: 'asteroid',
            x: W + 55, y,
            vx: big ? -200 : -260,
            vy: (Math.random() - 0.5) * 65,
            r: big ? 38 : 22,
            hp: big ? 3 : 1,
            gold: big,
            rot: Math.random() * 6
          });
        }
      }

      // Spawn pickups (Star Bolts & Speed Rings / Solar Wind)
      pickupTimer -= dt;
      if (pickupTimer <= 0) {
        pickupTimer = 1.05;
        const y = 70 + Math.random() * (H - 140);
        const roll = Math.random();
        if (roll < 0.32) {
          pickups.push({ kind: 'ring', x: W + 50, y, vx: -210, r: 38 });
        } else {
          pickups.push({ kind: 'bolt', x: W + 40, y, vx: -215, r: 18 });
        }
      }
    }

    // Update Stars
    stars.forEach(s => {
      s.x -= s.spd * speedMult * dt;
      if (s.x < -5) { s.x = W + 5; s.y = Math.random() * H; }
    });

    // Update Bullets
    bullets.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; });
    bullets = bullets.filter(b => b.x < W + 40 && b.y > -30 && b.y < H + 30);

    // Update Pickups
    pickups.forEach(p => {
      p.x += p.vx * speedMult * dt;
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
    pickups = pickups.filter(p => !p.collected && p.x > -60);

    // Update Obstacles
    const newSmallRocks = [];
    obstacles.forEach(o => {
      o.x += o.vx * speedMult * dt;
      o.y += o.vy * dt;
      o.rot += dt * 1.8;
      if (o.y < 40 || o.y > H - 40) o.vy *= -1;

      // Bullet hits
      bullets.forEach(b => {
        if (!b.dead && !o.dead && Math.hypot(b.x - o.x, b.y - o.y) < b.r + o.r) {
          b.dead = true;
          o.hp--;
          burst(b.x, b.y, ['#7BDFF2', '#FFD166'], 6);
          if (o.hp <= 0) {
            o.dead = true;
            G.Audio.pop();
            boltsCollected += o.gold ? 4 : 2;
            updateHud();
            burst(o.x, o.y, ['#FFD166', '#FF758F', '#67D59C', '#7BDFF2'], 16);
            // Large asteroids crack into 2 sparkling mini-rocks + drop a bolt!
            if (o.kind === 'asteroid' && o.gold) {
              pickups.push({ kind: 'bolt', x: o.x, y: o.y, vx: -150, r: 18 });
              newSmallRocks.push(
                { kind: 'asteroid', x: o.x, y: o.y - 14, vx: -220, vy: -95, r: 18, hp: 1, gold: false, rot: 0 },
                { kind: 'asteroid', x: o.x, y: o.y + 14, vx: -220, vy: 95, r: 18, hp: 1, gold: false, rot: 1 }
              );
            }
          }
        }
      });

      // Player collision
      if (!o.dead && Math.hypot(o.x - player.x, o.y - player.y) < o.r + 26) {
        o.dead = true;
        bonkPlayer();
      }
    });
    obstacles = obstacles.filter(o => !o.dead && o.x > -70).concat(newSmallRocks);
    bullets = bullets.filter(b => !b.dead);

    // Update Boss!
    if (boss) {
      boss.t += dt;
      if (!boss.dizzy) {
        boss.x += (boss.tx - boss.x) * Math.min(1, dt * 3);
        boss.y = H / 2 + Math.sin(boss.t * 1.9) * 130;

        // Boss attacks (silly & gentle!)
        boss.shotCd -= dt;
        if (boss.shotCd <= 0) {
          if (boss.type === 'ufo') {
            boss.shotCd = 2.2;
            obstacles.push({ kind: 'flash', x: boss.x - 45, y: boss.y, vx: -270, vy: (player.y - boss.y) * 0.45, r: 20, hp: 1, rot: 0 });
          } else if (boss.type === 'slime') {
            boss.shotCd = 1.65;
            obstacles.push({ kind: 'jelly', x: boss.x - 45, y: boss.y, vx: -230, vy: (player.y - boss.y) * 0.5, r: 26, hp: 1, rot: 0 });
          } else if (boss.type === 'clank') {
            boss.shotCd = 2.6;
            // Toss a glowing Super-Orb Soccer Ball to volley back!
            superOrbs.push({
              x: boss.x - 55,
              y: boss.y,
              vx: -290,
              vy: (player.y - boss.y) * 0.45,
              r: 26,
              returned: false
            });
            say('Incoming Super-Orb!! Tap VOLLEY! or kick it back!');
          }
        }

        // Direct blaster hits on UFO / Slime boss
        if (boss.type !== 'clank') {
          bullets.forEach(b => {
            if (!b.dead && Math.hypot(b.x - boss.x, b.y - boss.y) < 58) {
              b.dead = true;
              boss.hp--;
              G.Audio.boing();
              burst(b.x, b.y, ['#FFD166', '#FF758F', '#5CE1E6'], 14);
              if (boss.hp <= 0) {
                boss.dizzy = true;
                bossDefeated = true;
                G.Audio.fanfare();
                burst(boss.x, boss.y, ['#FFD166', '#67D59C', '#FF758F', '#7BDFF2'], 36);
                say(boss.type === 'ufo' ? 'UFO: "Cheese! Too dizzy! Wheeee!"' : 'Jelly Saucer popped into confetti!!');
              }
            }
          });
        }
      } else {
        // Silly floating away confetti balloon exit!
        boss.y -= 110 * dt;
        boss.x += 55 * dt;
        winDelay += dt;
        if (winDelay > 1.8) {
          finishFlight();
          return;
        }
      }
    }

    // Update Captain Clank's Super-Orbs
    superOrbs.forEach(orb => {
      orb.x += orb.vx * dt;
      orb.y += orb.vy * dt;
      if (orb.y < 40 || orb.y > H - 40) orb.vy *= -1;

      // Rocket touches orb -> automatic super kick volley!
      if (!orb.returned && Math.hypot(orb.x - player.x, orb.y - player.y) < orb.r + 44) {
        orb.returned = true;
        orb.vx = 680;
        orb.vy = boss ? (boss.y - orb.y) * 1.4 : 0;
        G.Audio.kick();
        burst(orb.x, orb.y, ['#FFD166', '#FFFFFF', '#5CE1E6'], 16);
        say('WHOA!! Rocket Kick Volley!!');
      }

      // Returned orb hits Captain Clank!
      if (orb.returned && boss && !boss.dizzy && Math.hypot(orb.x - boss.x, orb.y - boss.y) < 68) {
        orb.dead = true;
        boss.hp--;
        G.Audio.boing();
        burst(boss.x, boss.y, ['#FFD166', '#67D59C', '#FF6B6B', '#7BDFF2'], 26);
        if (boss.hp <= 0) {
          boss.dizzy = true;
          bossDefeated = true;
          volleyBtn.style.display = 'none';
          G.Audio.fanfare();
          say('Captain Clank: "WHAT A GOAL!! Okay, okay, you win!!"');
        } else {
          say(`BOOM! Direct hit! ${boss.hp} more super volleys to win!`);
        }
      }
    });
    superOrbs = superOrbs.filter(o => !o.dead && o.x > -60 && o.x < W + 80);

    // Update particles
    particles.forEach(p => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
    });
    particles = particles.filter(p => p.life > 0);

    // ==================== RENDER ARCADE CANVAS ====================
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, cfg.bgTop);
    bgGrad.addColorStop(1, cfg.bgBot);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Solar Wind streaks in Flight 2
    if (missionId === 'flight2') {
      ctx.strokeStyle = 'rgba(255, 209, 102, 0.14)';
      ctx.lineWidth = 6;
      for (let i = 0; i < 4; i++) {
        const wy = 90 + i * 115;
        ctx.beginPath();
        ctx.moveTo(0, wy);
        ctx.bezierCurveTo(W * 0.3, wy - 22, W * 0.7, wy + 22, W, wy);
        ctx.stroke();
      }
    }

    // Parallax Stars
    stars.forEach(s => {
      ctx.fillStyle = s.col;
      ctx.fillRect(s.x, s.y, s.r * (player.turboTimer > 0 ? 4 : 1.4), s.r);
    });

    // Pickups
    pickups.forEach(p => {
      ctx.save();
      ctx.translate(p.x, p.y);
      if (p.kind === 'ring') {
        ctx.strokeStyle = '#FFD166';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.ellipse(0, 0, 14, p.r, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#5CE1E6';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(0, 0, 9, p.r - 6, 0, 0, Math.PI * 2);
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
      } else if (o.kind === 'flash') {
        ctx.fillStyle = '#FFF3B0';
        ctx.beginPath();
        ctx.arc(0, 0, o.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#2B241D';
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('📸', 0, 6);
      } else {
        // Asteroid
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

    // Boss Render
    if (boss) {
      ctx.save();
      ctx.translate(boss.x, boss.y);
      if (boss.dizzy) {
        // Confetti balloon mode!
        ctx.fillStyle = '#FF758F';
        ctx.strokeStyle = '#FFF';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, 62, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFF';
        ctx.font = 'bold 26px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('😵‍💫🎉', 0, 8);
      } else {
        // Saucer body
        ctx.fillStyle = boss.type === 'clank' ? '#F2B705' : (boss.type === 'slime' ? '#9B5DE5' : '#4CC9F0');
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(0, 12, 64, 28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Glass dome
        ctx.fillStyle = '#D0F4FF';
        ctx.beginPath();
        ctx.arc(0, -6, 36, Math.PI, 0);
        ctx.fill();
        ctx.stroke();
        // Cute alien face inside
        ctx.fillStyle = '#2B241D';
        ctx.beginPath();
        ctx.arc(-11, -14, 4.5, 0, Math.PI * 2);
        ctx.arc(11, -14, 4.5, 0, Math.PI * 2);
        ctx.fill();
        // HP Hearts / Bubbles above boss
        ctx.fillStyle = '#FFD166';
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        const label = boss.type === 'clank' ? `CAPTAIN CLANK (${boss.hp} ⚽)` : (boss.type === 'ufo' ? `PHOTOBOMB UFO (${boss.hp})` : `JELLY SAUCER (${boss.hp})`);
        ctx.fillText(label, 0, -52);
      }
      ctx.restore();
    }

    // Super-Orbs (Captain Clank)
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
      ctx.font = '24px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚽', 0, 9);
      ctx.restore();
    });

    // Player Bullets
    bullets.forEach(b => {
      ctx.save();
      ctx.translate(b.x, b.y);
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
      ctx.restore();
    });

    // Player Rocket (Horizontal Arcade Orientation with Equipped Paint!)
    ctx.save();
    ctx.translate(player.x, player.y);
    if (player.wobble > 0) ctx.rotate(Math.sin(player.wobble * 40) * 0.25);

    // Booster Flame
    const flameLen = player.turboTimer > 0 ? 52 : 28 + Math.random() * 10;
    ctx.fillStyle = hasRainbow ? '#FF595E' : '#FF7B29';
    ctx.beginPath();
    ctx.moveTo(-34, -14);
    ctx.lineTo(-34 - flameLen, 0);
    ctx.lineTo(-34, 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = hasRainbow ? '#5CE1E6' : '#FFD166';
    ctx.beginPath();
    ctx.moveTo(-34, -8);
    ctx.lineTo(-34 - flameLen * 0.65, 0);
    ctx.lineTo(-34, 8);
    ctx.closePath();
    ctx.fill();

    // Wings
    ctx.fillStyle = paint.trim;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-26, -16);
    ctx.lineTo(-42, -34);
    ctx.lineTo(-8, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-26, 16);
    ctx.lineTo(-42, 34);
    ctx.lineTo(-8, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rocket Hull
    ctx.fillStyle = paint.hex;
    ctx.beginPath();
    ctx.roundRect(-34, -18, 56, 36, 14);
    ctx.fill();
    ctx.stroke();

    // Nose Cone
    ctx.fillStyle = paint.trim;
    ctx.beginPath();
    ctx.moveTo(18, -18);
    ctx.quadraticCurveTo(50, 0, 18, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cockpit Window
    ctx.fillStyle = '#C4EEFF';
    ctx.beginPath();
    ctx.arc(4, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2B241D';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Invulnerable / Turbo Bounce Shield Halo
    if (player.invuln > 0) {
      ctx.strokeStyle = '#5CE1E6';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 48, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // Particles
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
