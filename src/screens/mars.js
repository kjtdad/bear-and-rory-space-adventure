// ============================================================
// Screen 6: Mars — "Wake Up Beep & The Canyon Mural"
// ============================================================

window.G = window.G || {};
G.Screens = G.Screens || {};

G.Screens.mars = function (root) {
  const pilot = G.getPilot();
  const copilot = G.getCopilot();
  const slot = G.getSlot();

  let phase = 'mirrors'; // 'mirrors' | 'mural' | 'celebrate'

  // ---- PUZZLE 1: SOLAR MIRROR BEAM (Wake Up Beep!) ----
  let mirrorStage = 0;
  let mirrorMsg = 'Beep the Mars Rover is out of battery! Tap the silver mirror dishes to bounce sunlight onto Beep!';

  const mirrorStages = [
    {
      title: 'Solar Beam 1 of 2: Bounce Around the Red Rock!',
      cols: 6, rows: 4,
      sun: { x: 0, y: 0, dx: 1, dy: 0 },
      beep: { x: 4, y: 1 },
      boulders: [{ x: 3, y: 0 }, { x: 3, y: 2 }, { x: 1, y: 2 }],
      // '/' reflects right->up, down->left, left->down, up->right
      // '\\' reflects right->down, down->right, left->up, up->left
      mirrors: [
        { x: 2, y: 0, type: '/' },  // needs '\\'
        { x: 2, y: 3, type: '/' },  // needs '\\'
        { x: 4, y: 3, type: '\\' }  // needs '/'
      ]
    },
    {
      title: 'Solar Beam 2 of 2: Canyon Zig-Zag!',
      cols: 6, rows: 4,
      sun: { x: 0, y: 1, dx: 1, dy: 0 },
      beep: { x: 5, y: 0 },
      boulders: [{ x: 2, y: 1 }, { x: 4, y: 2 }, { x: 2, y: 2 }, { x: 4, y: 3 }],
      mirrors: [
        { x: 1, y: 1, type: '/' },  // needs '\\'
        { x: 1, y: 3, type: '/' },  // needs '\\'
        { x: 3, y: 3, type: '\\' }, // needs '/'
        { x: 3, y: 0, type: '\\' }  // needs '/'
      ]
    }
  ];

  // Deep clone mirror states so replaying resets cleanly
  let activeMirrors = mirrorStages[0].mirrors.map(m => ({ ...m }));
  let beepAwake = false;

  function traceBeam(st, mirrors) {
    const path = [{ x: st.sun.x, y: st.sun.y }];
    let cx = st.sun.x;
    let cy = st.sun.y;
    let dx = st.sun.dx;
    let dy = st.sun.dy;
    let hitBeep = false;

    for (let step = 0; step < 30; step++) {
      cx += dx;
      cy += dy;
      if (cx < 0 || cx >= st.cols || cy < 0 || cy >= st.rows) {
        path.push({ x: cx - dx * 0.45, y: cy - dy * 0.45 });
        break;
      }
      path.push({ x: cx, y: cy });

      if (cx === st.beep.x && cy === st.beep.y) {
        hitBeep = true;
        break;
      }
      if (st.boulders.some(b => b.x === cx && b.y === cy)) {
        break;
      }
      const m = mirrors.find(item => item.x === cx && item.y === cy);
      if (m) {
        if (m.type === '/') {
          // (1,0)->(0,-1), (0,1)->(-1,0), (-1,0)->(0,1), (0,-1)->(1,0)
          const ndx = -dy;
          const ndy = -dx;
          dx = ndx;
          dy = ndy;
        } else {
          // '\\': (1,0)->(0,1), (0,1)->(1,0), (-1,0)->(0,-1), (0,-1)->(-1,0)
          const ndx = dy;
          const ndy = dx;
          dx = ndx;
          dy = ndy;
        }
      }
    }
    return { path, hitBeep };
  }

  function renderMirrors() {
    const st = mirrorStages[mirrorStage];
    const W = 860, H = 480;
    const padX = 70, padY = 55;
    const cellW = (W - padX * 2) / st.cols;
    const cellH = (H - padY * 2) / st.rows;

    const { path, hitBeep } = traceBeam(st, activeMirrors);
    beepAwake = hitBeep;

    root.innerHTML = `
      <div class="planet-screen mars-bg storybook-bg">
        ${G.renderTopBar('Mars — Wake Up Beep!', { showMap: true })}
        <main class="planet-body">
          <section class="puzzle-card">
            <div class="puzzle-header">
              <div>
                <h1 style="font-size:1.45rem; font-weight:900;">☀️ ${st.title}</h1>
                <p style="font-weight:700; color:var(--ink-soft);">Tap any silver mirror pedestal to tilt it and steer the sunbeam to Beep!</p>
              </div>
              <div class="step-pills">
                <span class="step-pill active">1. ☀️ Solar Beam</span>
                <span class="step-pill">2. 🎨 Canyon Mural</span>
              </div>
            </div>

            <canvas id="mars-mirror-canvas" width="${W}" height="${H}" aria-label="Mars solar mirror puzzle"></canvas>

            <div class="copilot-bar" style="max-width:none;">
              <button type="button" class="copilot-avatar-btn ${copilot.id}" id="mars-hint-btn" aria-label="Ask Copilot ${copilot.name} for a hint">
                ${G.Art.astronautSVG(copilot.id, { size: 62, mood: beepAwake ? 'cheer' : 'happy' })}
              </button>
              <div class="copilot-text-wrap">
                <div class="copilot-name">Copilot ${copilot.name}</div>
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

    function cellCenter(gx, gy) {
      return {
        x: padX + (gx + 0.5) * cellW,
        y: padY + (gy + 0.5) * cellH
      };
    }

    function drawScene() {
      // Warm Mars painted canyon backdrop
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#F5B882');
      grad.addColorStop(0.32, '#E07A52');
      grad.addColorStop(1, '#B84B2C');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Subtle guide dots for grid
      ctx.fillStyle = 'rgba(255, 244, 224, 0.25)';
      for (let gx = 0; gx < st.cols; gx++) {
        for (let gy = 0; gy < st.rows; gy++) {
          const c = cellCenter(gx, gy);
          ctx.beginPath();
          ctx.arc(c.x, c.y, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw Golden Sunbeam
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(255, 232, 115, 0.45)';
      ctx.lineWidth = 22;
      ctx.beginPath();
      path.forEach((p, idx) => {
        const c = cellCenter(p.x, p.y);
        if (idx === 0) ctx.moveTo(c.x, c.y);
        else ctx.lineTo(c.x, c.y);
      });
      ctx.stroke();

      ctx.strokeStyle = '#FFF49E';
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.restore();

      // Sun Emitter
      const sunPt = cellCenter(st.sun.x, st.sun.y);
      ctx.save();
      ctx.fillStyle = '#FFD166';
      ctx.strokeStyle = '#2B241D';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(sunPt.x, sunPt.y, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2B241D';
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SUN ☀', sunPt.x, sunPt.y + 5);
      ctx.restore();

      // Red Canyon Boulders
      st.boulders.forEach(b => {
        const bp = cellCenter(b.x, b.y);
        ctx.save();
        ctx.fillStyle = '#7E3122';
        ctx.strokeStyle = '#2B241D';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(bp.x - 32, bp.y - 24, 64, 48, 18);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#9E4230';
        ctx.beginPath();
        ctx.ellipse(bp.x - 8, bp.y - 8, 14, 7, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Interactive Silver Mirrors
      activeMirrors.forEach(m => {
        const mp = cellCenter(m.x, m.y);
        ctx.save();
        // Pedestal ring (big touch target visual)
        ctx.fillStyle = 'rgba(255, 251, 242, 0.85)';
        ctx.strokeStyle = '#2B241D';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(mp.x, mp.y, 36, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Mirror glass bar
        ctx.translate(mp.x, mp.y);
        ctx.rotate(m.type === '/' ? -Math.PI / 4 : Math.PI / 4);
        ctx.fillStyle = '#7BDFF2';
        ctx.strokeStyle = '#2B241D';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(-28, -8, 56, 16, 8);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-18, -3);
        ctx.lineTo(14, -3);
        ctx.stroke();
        ctx.restore();
      });

      // Beep the Mars Rover
      const beepPt = cellCenter(st.beep.x, st.beep.y);
      ctx.save();
      ctx.translate(beepPt.x, beepPt.y);
      // Glow if awake!
      if (beepAwake) {
        ctx.fillStyle = 'rgba(123, 241, 168, 0.35)';
        ctx.beginPath();
        ctx.arc(0, 0, 50, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#F6F1E3';
      ctx.strokeStyle = '#2B241D';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-36, -12, 72, 34, 12);
      ctx.fill();
      ctx.stroke();
      // Solar panel on back
      ctx.fillStyle = beepAwake ? '#FFD166' : '#4E6E8E';
      ctx.beginPath();
      ctx.roundRect(-28, -26, 36, 14, 4);
      ctx.fill();
      ctx.stroke();
      // Head
      ctx.fillStyle = '#2F3E46';
      ctx.beginPath();
      ctx.roundRect(4, -34, 30, 22, 8);
      ctx.fill();
      ctx.stroke();
      // Eyes
      if (beepAwake) {
        ctx.fillStyle = '#7BF1A8';
        ctx.beginPath();
        ctx.arc(14, -23, 4, 0, Math.PI * 2);
        ctx.arc(25, -23, 4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.strokeStyle = '#FFADAD';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(10, -23); ctx.lineTo(17, -23);
        ctx.moveTo(21, -23); ctx.lineTo(28, -23);
        ctx.stroke();
      }
      // Wheels
      ctx.fillStyle = '#4A4E69';
      [-22, 0, 22].forEach(wx => {
        ctx.beginPath();
        ctx.arc(wx, 24, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      ctx.fillStyle = '#FFFBF2';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(beepAwake ? 'BEEP! ⚡' : 'zZz...', 0, -40);
      ctx.restore();
    }

    drawScene();

    canvas.addEventListener('click', e => {
      if (beepAwake) return;
      const rect = canvas.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * W;
      const py = ((e.clientY - rect.top) / rect.height) * H;

      for (const m of activeMirrors) {
        const mp = cellCenter(m.x, m.y);
        if (Math.hypot(px - mp.x, py - mp.y) < 52) {
          m.type = m.type === '/' ? '\\' : '/';
          G.Audio.mirrorPlink();
          const res = traceBeam(st, activeMirrors);
          if (res.hitBeep) {
            beepAwake = true;
            G.Audio.fanfare();
            mirrorMsg = mirrorStage === 0
              ? 'BEEP-BOOP! Solar battery charged! One more canyon puzzle!'
              : 'WOOHOO! Beep is wide awake and ready to paint the Mars Canyon Mural!';
            renderMirrors();
            setTimeout(() => {
              if (mirrorStage < mirrorStages.length - 1) {
                mirrorStage++;
                activeMirrors = mirrorStages[mirrorStage].mirrors.map(item => ({ ...item }));
                beepAwake = false;
                mirrorMsg = 'Nice! Now steer the sunlight through the Canyon Zig-Zag!';
                renderMirrors();
              } else {
                phase = 'mural';
                renderMural();
              }
            }, 1350);
          } else {
            renderMirrors();
          }
          break;
        }
      }
    });

    root.querySelector('#mars-hint-btn').addEventListener('click', () => {
      G.Audio.tap();
      mirrorMsg = pilot.copilotLines.marsHint1;
      const el = root.querySelector('#mars-msg');
      if (el) el.textContent = mirrorMsg;
    });
  }

  // ---- PUZZLE 2: COLOR-MIXING ART CLASS (Bear's Art + Rory's Reading Clue) ----
  const muralSteps = [
    {
      zone: 'field',
      targetColor: 'green',
      targetHex: '#52B788',
      clueTitle: 'Mission Card #1 📖',
      clueText: 'The Mars-Bots want a GREEN soccer field! Mix two colors in the bowl, then tap the field!',
      recipeHint: 'Yellow + Blue makes Green!'
    },
    {
      zone: 'sun',
      targetColor: 'orange',
      targetHex: '#F77F00',
      clueTitle: 'Mission Card #2 📖',
      clueText: 'Paint a bright ORANGE sun smiling over the canyon! Mix two colors, then tap the sun!',
      recipeHint: 'Red + Yellow makes Orange!'
    },
    {
      zone: 'sky',
      targetColor: 'purple',
      targetHex: '#7B5EA7',
      clueTitle: 'Mission Card #3 📖',
      clueText: 'Give Mars a magical PURPLE space sky! Mix two colors, then tap the sky!',
      recipeHint: 'Red + Blue makes Purple!'
    },
    {
      zone: 'flag',
      targetColor: 'red',
      targetHex: '#D62839',
      clueTitle: 'Mission Card #4 📖',
      clueText: 'Final touch! Paint the #19 champion flag bright RED (just 1 color!), then tap the flag!',
      recipeHint: 'Just tap Red paint by itself!'
    }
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
  let paintedZones = {
    sky: '#EBD9C8',
    sun: '#F4E8DC',
    field: '#DFC7B1',
    flag: '#F4E8DC'
  };
  let muralMsg = 'Beep woke up! Read the Mission Card, mix your paint, and tap the mural wall!';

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
    const step = muralSteps[muralIdx];
    const mixedKey = getMixedColor();
    const mixedObj = mixedKey ? colorMap[mixedKey] : null;

    root.innerHTML = `
      <div class="planet-screen mars-bg storybook-bg">
        ${G.renderTopBar('Mars — Canyon Mural Art Class', { showMap: true })}
        <main class="planet-body">
          <section class="puzzle-card">
            <div class="puzzle-header">
              <div>
                <h1 style="font-size:1.45rem; font-weight:900;">🎨 Mars Canyon Mural (${muralIdx + 1} of ${muralSteps.length})</h1>
                <p style="font-weight:700; color:var(--ink-soft);">Read Beep’s Mission Card, mix the color, and tap the mural!</p>
              </div>
              <div class="step-pills">
                <span class="step-pill done">✓ 1. Solar Beam</span>
                <span class="step-pill active">2. 🎨 Canyon Mural</span>
              </div>
            </div>

            <div class="mural-layout">
              <div class="mission-clue-card">
                <div style="display:flex; align-items:center; gap:10px;">
                  ${G.Art.beepRoverSVG(true, 76)}
                  <div>
                    <strong style="font-size:1.05rem;">${step.clueTitle}</strong>
                    <p style="font-weight:800; font-size:1rem; margin-top:2px;">${step.clueText}</p>
                  </div>
                </div>

                <div style="text-align:center; font-weight:800; font-size:0.9rem; color:var(--ink-soft);">
                  Tap 1 or 2 paint blobs to mix:
                </div>

                <div class="paint-blobs-row">
                  <button type="button" class="paint-blob-btn ${selectedPrimaries.includes('red') ? 'selected' : ''}" data-paint="red" style="background:#D62839;">Red</button>
                  <button type="button" class="paint-blob-btn ${selectedPrimaries.includes('yellow') ? 'selected' : ''}" data-paint="yellow" style="background:#F6BD16; color:#2B241D; text-shadow:none;">Yellow</button>
                  <button type="button" class="paint-blob-btn ${selectedPrimaries.includes('blue') ? 'selected' : ''}" data-paint="blue" style="background:#2B7DE9;">Blue</button>
                </div>

                <div class="mixer-bowl">
                  <div class="bowl-circle" style="background:${mixedObj ? mixedObj.hex : '#F4EFE6'};"></div>
                  <div>
                    <div style="font-size:0.8rem; font-weight:800; color:var(--ink-soft);">MIXER BOWL</div>
                    <strong style="font-size:1.15rem;">${mixedObj ? mixedObj.name + ' Paint!' : 'Empty Bowl'}</strong>
                  </div>
                  <button type="button" class="btn btn-soft" id="rinse-btn" style="margin-left:auto; padding:6px 12px; font-size:0.85rem;">🫧 Rinse</button>
                </div>
              </div>

              <div class="mural-wall-wrap">
                <div style="font-weight:900; font-size:0.98rem;">👇 Tap the right part of the Canyon Wall to paint it!</div>
                <svg class="mural-svg" viewBox="0 0 440 270" role="img" aria-label="Mars Canyon Mural wall">
                  <!-- Sky Zone -->
                  <rect id="zone-sky" data-zone="sky" class="mural-zone" x="0" y="0" width="440" height="160" fill="${paintedZones.sky}"/>
                  <!-- Stars in sky -->
                  <text x="48" y="45" font-size="22" pointer-events="none">⭐</text>
                  <text x="372" y="54" font-size="20" pointer-events="none">✨</text>
                  <!-- Sun Zone -->
                  <circle id="zone-sun" data-zone="sun" class="mural-zone" cx="220" cy="76" r="46" fill="${paintedZones.sun}" stroke="#2B241D" stroke-width="3.5"/>
                  <text x="220" y="82" text-anchor="middle" font-size="14" font-weight="900" fill="#2B241D" pointer-events="none">SUN</text>
                  <!-- Soccer Field Zone -->
                  <path id="zone-field" data-zone="field" class="mural-zone" d="M0 155 Q220 130 440 155 L440 270 L0 270 Z" fill="${paintedZones.field}" stroke="#2B241D" stroke-width="3.5"/>
                  <!-- Field Chalk Lines -->
                  <line x1="220" y1="145" x2="220" y2="270" stroke="#FFFDF5" stroke-width="3" opacity="0.7" pointer-events="none"/>
                  <circle cx="220" cy="212" r="24" fill="none" stroke="#FFFDF5" stroke-width="3" opacity="0.7" pointer-events="none"/>
                  <text x="112" y="220" text-anchor="middle" font-size="15" font-weight="900" fill="#2B241D" pointer-events="none">⚽ FIELD</text>
                  <!-- Flagpole & #19 Flag Zone -->
                  <line x1="330" y1="95" x2="330" y2="230" stroke="#2B241D" stroke-width="5" stroke-linecap="round" pointer-events="none"/>
                  <path id="zone-flag" data-zone="flag" class="mural-zone" d="M332 98 L412 118 L332 146 Z" fill="${paintedZones.flag}" stroke="#2B241D" stroke-width="3.5" stroke-linejoin="round"/>
                  <text x="358" y="128" text-anchor="middle" font-size="14" font-weight="900" fill="#FFFBF2" stroke="#2B241D" stroke-width="0.6" pointer-events="none">#19</text>
                </svg>
              </div>
            </div>

            <div class="copilot-bar" style="max-width:none;">
              <button type="button" class="copilot-avatar-btn ${copilot.id}" id="mural-hint-btn" aria-label="Ask Copilot ${copilot.name} for a color hint">
                ${G.Art.astronautSVG(copilot.id, { size: 62, mood: 'happy' })}
              </button>
              <div class="copilot-text-wrap">
                <div class="copilot-name">Copilot ${copilot.name} — Tap me for a color mixing tip!</div>
                <p class="copilot-msg" id="mural-msg">${muralMsg}</p>
              </div>
            </div>
          </section>
        </main>
      </div>
    `;

    G.bindTopBar(root);

    root.querySelectorAll('[data-paint]').forEach(btn => {
      btn.addEventListener('click', () => {
        const col = btn.getAttribute('data-paint');
        G.Audio.splash();
        if (selectedPrimaries.includes(col)) {
          selectedPrimaries = selectedPrimaries.filter(c => c !== col);
        } else {
          if (selectedPrimaries.length >= 2) selectedPrimaries.shift();
          selectedPrimaries.push(col);
        }
        renderMural();
      });
    });

    root.querySelector('#rinse-btn').addEventListener('click', () => {
      G.Audio.tap();
      selectedPrimaries = [];
      renderMural();
    });

    root.querySelector('#mural-hint-btn').addEventListener('click', () => {
      G.Audio.tap();
      muralMsg = `Art Tip: ${step.recipeHint}`;
      const el = root.querySelector('#mural-msg');
      if (el) el.textContent = muralMsg;
    });

    root.querySelectorAll('[data-zone]').forEach(zoneEl => {
      zoneEl.addEventListener('click', () => {
        const z = zoneEl.getAttribute('data-zone');
        const currentMix = getMixedColor();
        if (!currentMix) {
          G.Audio.gentleOops();
          muralMsg = 'Pick paint blobs first to fill your mixer bowl!';
          renderMural();
          return;
        }
        if (z === step.zone && currentMix === step.targetColor) {
          paintedZones[z] = step.targetHex;
          selectedPrimaries = [];
          G.Audio.fanfare();
          if (muralIdx < muralSteps.length - 1) {
            muralIdx++;
            muralMsg = 'SPLASH!! Beautiful color! Check Beep’s next Mission Card!';
            renderMural();
          } else {
            muralMsg = 'MASTERPIECE!! The Mars-Bots love their colorful mural!';
            renderMural();
            setTimeout(() => completeMars(), 1100);
          }
        } else if (z !== step.zone) {
          G.Audio.gentleOops();
          muralMsg = `Almost! Check the Mission Card — tap the ${step.zone.toUpperCase()} part of the wall!`;
          renderMural();
        } else {
          G.Audio.gentleOops();
          muralMsg = `Ooh, that’s ${colorMap[currentMix].name}! Hint: ${step.recipeHint}`;
          renderMural();
        }
      });
    });
  }

  function completeMars() {
    phase = 'celebrate';
    const firstTime = !slot.completed.mars;
    slot.completed.mars = true;
    slot.bolts += firstTime ? 60 : 25;
    if (!slot.facts.includes('mars')) slot.facts.push('mars');
    slot.beacons = [slot.completed.moon, slot.completed.mars, slot.completed.belt].filter(Boolean).length;
    G.saveStore();
    G.Audio.fanfare();

    const fact = G.FACTS.mars;
    root.innerHTML = `
      <div class="planet-screen mars-bg storybook-bg">
        ${G.renderTopBar('Mars — Mission Complete!', { showMap: true })}
        <main class="planet-body" style="justify-content:center; align-items:center;">
          <section class="puzzle-card" style="max-width:740px; text-align:center; align-items:center;">
            <div style="font-size:3rem;">🔴💎🎨🤖</div>
            <h1 style="font-size:1.85rem; font-weight:900;">Mars Beacon Lit, Captain ${pilot.name}!</h1>
            <p style="font-size:1.08rem; font-weight:700; color:var(--ink-soft);">
              Beep is fully charged and the Mars-Bots are throwing a giant color party!
            </p>

            <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center;">
              <span class="stat-pill">✨ Unlocked: Triple Spread Blaster!</span>
              <span class="stat-pill">🖌️ Unlocked: Mars Mural Sticker!</span>
              <span class="stat-pill">⭐ +${firstTime ? 60 : 25} Star Bolts!</span>
            </div>

            <div class="fact-card" style="width:100%; text-align:left; background:#FFF9E4;">
              <strong style="font-size:1.05rem;">📘 Space Fact Unlocked: ${fact.headline}</strong>
              <p>${fact.fact}</p>
            </div>

            <div style="display:flex; flex-wrap:wrap; gap:12px; justify-content:center; margin-top:6px;">
              <button type="button" class="btn btn-primary" id="mars-hangar-btn">🔧 Equip Triple Spread Blaster</button>
              <button type="button" class="btn btn-go" id="mars-next-btn" style="font-size:1.12rem;">☄️ Next: The Asteroid Belt!</button>
            </div>
          </section>
        </main>
      </div>
    `;
    G.bindTopBar(root);
    root.querySelector('#mars-hangar-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('hangar'); });
    root.querySelector('#mars-next-btn').addEventListener('click', () => { G.Audio.snap(); G.navigate('belt'); });
  }

  renderMirrors();
};
