// ============================================================
// Screen 2: Earth Rocket Hangar (Build, Customize & 3-Switch Launch!)
// ============================================================

window.G = window.G || {};
G.Screens = G.Screens || {};

G.Screens.hangar = function (root) {
  const pilot = G.getPilot();
  const copilot = G.getCopilot();
  const slot = G.getSlot();

  const categories = [
    { key: 'nose', label: '🔺 Nose' },
    { key: 'body', label: '🚀 Body' },
    { key: 'wings', label: '⚡ Wings' },
    { key: 'boosters', label: '🔥 Boosters' },
    { key: 'blaster', label: '🫧 Blaster' },
    { key: 'paint', label: '🎨 Paint' },
    { key: 'sticker', label: '⭐ Sticker' }
  ];

  let activeTab = 'nose';
  let copilotLine = pilot.copilotLines.hangarWelcome;
  let copilotMood = 'happy';
  let launchMode = false;
  let switches = [false, false, false];
  let launching = false;
  let countdownText = '';
  let popRocket = false;

  function unlockLabel(part) {
    if (part.unlockMission === 'moon') return '🌙 Unlock on Moon';
    if (part.unlockMission === 'mars') return '🔴 Unlock on Mars';
    if (part.unlockMission === 'belt') return '☄️ Unlock in Belt';
    if (part.cost) return `⭐ ${part.cost} Bolts`;
    return '';
  }

  function equipOrBuy(catKey, part) {
    if (G.isPartUnlocked(slot, part)) {
      slot.rocket[catKey] = part.id;
      G.saveStore();
      G.Audio.snap();
      popRocket = true;
      const lines = pilot.copilotLines.hangarPart;
      copilotLine = lines[Math.floor(Math.random() * lines.length)];
      copilotMood = 'cheer';
      G.announce(`Equipped ${part.name}`);
      render();
      return;
    }
    if (part.cost && slot.bolts >= part.cost) {
      slot.bolts -= part.cost;
      slot.purchasedParts.push(part.id);
      slot.rocket[catKey] = part.id;
      G.saveStore();
      G.Audio.fanfare();
      popRocket = true;
      copilotLine = `Awesome upgrade! We unlocked ${part.name}!`;
      copilotMood = 'amazed';
      G.announce(`Unlocked and equipped ${part.name}`);
      render();
    } else if (part.cost) {
      G.Audio.gentleOops();
      copilotLine = `We need ${part.cost} Star Bolts for ${part.name}! Let's collect more in space!`;
      copilotMood = 'happy';
      render();
    } else {
      G.Audio.gentleOops();
      copilotLine = `Complete the ${part.unlockMission.toUpperCase()} mission to unlock ${part.name}!`;
      copilotMood = 'happy';
      render();
    }
  }

  function startCountdown() {
    launching = true;
    let count = 3;
    countdownText = '3...';
    G.Audio.countdown(3);
    render();
    const t = setInterval(() => {
      count--;
      if (count > 0) {
        countdownText = `${count}...`;
        G.Audio.countdown(count);
        render();
      } else {
        clearInterval(t);
        countdownText = 'BLAST OFF!! 🚀';
        G.Audio.countdown(0);
        slot.completed.hangar = true;
        G.saveStore();
        render();
        setTimeout(() => {
          // First-time players launch right into Flight 1 to the Moon, or Solar Map if already done!
          if (!slot.completed.flight1) {
            G.navigate('flight1');
          } else {
            G.navigate('map');
          }
        }, 1450);
      }
    }, 650);
  }

  function render() {
    const parts = G.PARTS[activeTab];
    const partCardsHTML = parts.map(part => {
      const unlocked = G.isPartUnlocked(slot, part);
      const equipped = slot.rocket[activeTab] === part.id;
      const canBuy = !unlocked && part.cost && slot.bolts >= part.cost;

      let visual = `<div class="part-icon">${part.icon || part.emoji || '✨'}</div>`;
      if (activeTab === 'paint') {
        visual = `<span class="paint-swatch" style="background: linear-gradient(135deg, ${part.hex} 60%, ${part.trim} 60%);"></span>`;
      } else if (activeTab === 'sticker' && part.id === 'star19') {
        visual = `<div class="part-icon" style="background:#0B4F9C;color:#F4C430;border-radius:50%;width:42px;height:42px;display:flex;align-items:center;justify-content:center;font-size:1.1rem;border:2px solid #2B241D;">19</div>`;
      }

      const metaText = equipped
        ? '✓ On Rocket!'
        : unlocked
          ? (part.stat || 'Ready!')
          : (canBuy ? `Tap to Buy: ⭐ ${part.cost}` : unlockLabel(part));

      return `
        <button type="button"
          class="part-card ${equipped ? 'equipped' : ''} ${unlocked ? '' : 'locked'}"
          data-part-id="${part.id}"
          draggable="${unlocked ? 'true' : 'false'}">
          ${visual}
          <span class="part-name">${part.name}</span>
          <span class="part-meta">${metaText}</span>
        </button>
      `;
    }).join('');

    const rightPanelContent = launchMode ? `
      <div class="ignition-panel">
        <h2 style="font-size:1.45rem; font-weight:900;">🚀 Launch Control Panel</h2>
        <p style="font-weight:700; color:var(--ink-soft); margin-top:4px;">
          Flip all 3 glowing switches to blast off into space!
        </p>
        <div class="switch-row">
          ${['⛽ Fuel', '🛡️ Shields', '🎵 Space Tunes'].map((lbl, idx) => `
            <button type="button" class="launch-switch ${switches[idx] ? 'on' : ''}" data-switch="${idx}" ${launching ? 'disabled' : ''}>
              <span class="switch-lamp" aria-hidden="true"></span>
              <span>${lbl}</span>
              <span style="font-size:0.78rem;">${switches[idx] ? 'READY!' : 'TAP!'}</span>
            </button>
          `).join('')}
        </div>
        ${countdownText ? `<div class="countdown-big" aria-live="polite">${countdownText}</div>` : ''}
        ${!launching ? `
          <div style="margin-top:10px; display:flex; gap:10px; justify-content:center; flex-wrap:wrap;">
            <button type="button" class="btn btn-soft" id="cancel-launch-btn">← Keep Building</button>
          </div>
        ` : ''}
      </div>
    ` : `
      <div class="part-tabs" role="tablist" aria-label="Rocket parts">
        ${categories.map(c => `
          <button type="button" role="tab" aria-selected="${activeTab === c.key}"
            class="part-tab ${activeTab === c.key ? 'active' : ''}" data-tab="${c.key}">
            ${c.label}
          </button>
        `).join('')}
      </div>
      <div class="part-grid" aria-label="Available parts">
        ${partCardsHTML}
      </div>
      <div class="launch-cta-row">
        <span style="font-size:0.88rem; font-weight:800; color:var(--ink-soft);">
          Tip: Tap (or drag!) any part onto your rocket!
        </span>
        <button type="button" class="btn btn-go" id="ready-launch-btn" style="font-size:1.15rem; padding:13px 26px;">
          🚀 Ready to Launch!
        </button>
      </div>
    `;

    root.innerHTML = `
      <div class="hangar-screen storybook-bg">
        ${G.renderTopBar('Earth Rocket Hangar', { showMap: slot.completed.hangar })}
        <main class="hangar-main">
          <section class="hangar-pad-panel" aria-label="Rocket launchpad preview">
            <div class="rocket-name-bar">
              <label for="rocket-name-input" class="visually-hidden">Rocket Name</label>
              <input id="rocket-name-input" class="rocket-name-input" type="text" maxlength="24"
                value="${G.escapeHtml(slot.rocket.name)}" />
              <button type="button" class="btn btn-soft" id="cycle-name-btn" aria-label="Pick a fun rocket name" title="Pick a fun name">🎲</button>
            </div>

            <div class="rocket-stage" id="rocket-drop-zone">
              <div class="rocket-stage-wrap">
                <div class="float-gentle">${G.Art.astronautSVG(pilot.id, { size: 78, fullBody: true, mood: launching ? 'cheer' : 'happy' })}</div>
                <div class="${launching ? 'rocket-liftoff' : (popRocket ? 'rocket-pop' : '')}">
                  ${G.Art.rocketSVG(slot.rocket, { size: 175, flames: launching || switches.every(Boolean) })}
                </div>
              </div>
            </div>

            <div class="copilot-bar" style="width:100%;">
              <button type="button" class="copilot-avatar-btn ${copilot.id}" id="copilot-chat-btn" aria-label="Chat with Copilot ${copilot.name}">
                ${G.Art.astronautSVG(copilot.id, { size: 62, mood: copilotMood })}
              </button>
              <div class="copilot-text-wrap">
                <div class="copilot-name">Copilot ${copilot.name}</div>
                <p class="copilot-msg">${copilotLine}</p>
              </div>
            </div>
          </section>

          <section class="hangar-builder-panel" aria-label="Rocket parts workshop">
            ${rightPanelContent}
          </section>
        </main>
      </div>
    `;

    popRocket = false;
    G.bindTopBar(root);

    // Rocket name input & random fun name dice
    const nameInput = root.querySelector('#rocket-name-input');
    nameInput.addEventListener('input', () => {
      slot.rocket.name = nameInput.value.trim() || pilot.defaultRocketName;
      G.saveStore();
    });
    root.querySelector('#cycle-name-btn').addEventListener('click', () => {
      G.Audio.tap();
      const choices = pilot.rocketNameChoices;
      const idx = choices.indexOf(slot.rocket.name);
      slot.rocket.name = choices[(idx + 1) % choices.length];
      G.saveStore();
      copilotLine = `"${slot.rocket.name}" — awesome ship name!`;
      render();
    });

    root.querySelector('#copilot-chat-btn').addEventListener('click', () => {
      G.Audio.tap();
      const lines = pilot.copilotLines.hangarPart;
      copilotLine = lines[Math.floor(Math.random() * lines.length)];
      copilotMood = 'cheer';
      render();
    });

    if (!launchMode) {
      root.querySelectorAll('[data-tab]').forEach(tab => {
        tab.addEventListener('click', () => {
          G.Audio.tap();
          activeTab = tab.getAttribute('data-tab');
          render();
        });
      });

      const dropZone = root.querySelector('#rocket-drop-zone');
      dropZone.addEventListener('dragover', e => {
        e.preventDefault();
        dropZone.classList.add('drop-ready');
      });
      dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drop-ready'));
      dropZone.addEventListener('drop', e => {
        e.preventDefault();
        dropZone.classList.remove('drop-ready');
        const partId = e.dataTransfer?.getData('text/plain');
        const part = G.PARTS[activeTab].find(p => p.id === partId);
        if (part) equipOrBuy(activeTab, part);
      });

      root.querySelectorAll('[data-part-id]').forEach(card => {
        const partId = card.getAttribute('data-part-id');
        const part = G.PARTS[activeTab].find(p => p.id === partId);
        card.addEventListener('click', () => equipOrBuy(activeTab, part));
        card.addEventListener('dragstart', e => {
          e.dataTransfer?.setData('text/plain', partId);
        });
      });

      root.querySelector('#ready-launch-btn').addEventListener('click', () => {
        G.Audio.snap();
        launchMode = true;
        switches = [false, false, false];
        copilotLine = pilot.copilotLines.hangarLaunch;
        copilotMood = 'amazed';
        render();
      });
    } else {
      root.querySelectorAll('[data-switch]').forEach(sw => {
        sw.addEventListener('click', () => {
          if (launching) return;
          const idx = Number(sw.getAttribute('data-switch'));
          switches[idx] = !switches[idx];
          G.Audio.switchFlip(idx);
          if (switches.every(Boolean)) {
            startCountdown();
          } else {
            render();
          }
        });
      });
      const cancelBtn = root.querySelector('#cancel-launch-btn');
      if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
          G.Audio.tap();
          launchMode = false;
          render();
        });
      }
    }
  }

  render();
};
