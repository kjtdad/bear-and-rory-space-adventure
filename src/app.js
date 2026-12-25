// ============================================================
// App Controller — 3 Auto-Save Slots (Bear, Rory, Co-op),
// Single-Row HUD, Auto-Save Indicator & 16-Stop Routing
// ============================================================

window.G = window.G || {};

G.store = G.loadStore();
G.activeSlotId = 'bear';
G.activePilotId = 'bear';
G.guestSlot = null;
G._cleanup = null;
G._saveToastTimer = null;

G.escapeHtml = function (str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
};

G.getSlot = function () {
  if (G.activeSlotId === 'guest') {
    if (!G.guestSlot) G.guestSlot = G.createGuestSlot();
    return G.guestSlot;
  }
  return G.store.slots[G.activeSlotId];
};
G.getPilot = function () { return G.PILOTS[G.activePilotId]; };
G.getCopilot = function () { return G.PILOTS[G.PILOTS[G.activePilotId].copilotId]; };
G.registerCleanup = function (fn) { G._cleanup = fn; };

G.selectSlot = function (slotId) {
  G.activeSlotId = slotId;
  if (slotId === 'guest') {
    G.guestSlot = G.createGuestSlot();
    G.activePilotId = 'guest';
    return;
  }
  const slot = G.getSlot();
  if (slot.isCoop) {
    // If brand new co-op game, flip a fresh random starter!
    const anyDone = Object.values(slot.completed).some(Boolean);
    if (!anyDone && !slot.starterRolled) {
      slot.currentPilotId = Math.random() < 0.5 ? 'bear' : 'rory';
      slot.starterRolled = true;
      slot.turnBanner = `🎲 Random Draw: Captain ${G.PILOTS[slot.currentPilotId].name} goes first!`;
      G.saveStore(true);
    }
    G.activePilotId = slot.currentPilotId;
  } else {
    G.activePilotId = slotId;
  }
};

G.flashAutoSave = function () {
  const badge = document.getElementById('autosave-toast');
  if (!badge) return;
  badge.classList.add('show');
  if (G._saveToastTimer) clearTimeout(G._saveToastTimer);
  G._saveToastTimer = setTimeout(() => badge.classList.remove('show'), 1400);
};

G.announce = function (msg) {
  const el = document.getElementById('sr-live');
  if (!el) return;
  el.textContent = msg;
  setTimeout(() => { if (el.textContent === msg) el.textContent = ''; }, 1400);
};

G.toggleMute = function () {
  G.store.muted = !G.store.muted;
  if (G.store.muted) G.Audio.stopArcadeBeat();
  G.saveStore(true);
};

G.flashPowerBoost = function (text) {
  const el = document.getElementById('powerboost-toast');
  if (!el) return;
  el.textContent = text || '⚡ COPILOT POWER BOOST ACTIVATED!!';
  el.classList.add('show');
  if (G._boostToastTimer) clearTimeout(G._boostToastTimer);
  G._boostToastTimer = setTimeout(() => el.classList.remove('show'), 2600);
};

// Reusable 3-fail Copilot Reminder + 5-fail Automatic Copilot Power Boost tracker!
G.createFailTracker = function (opts = {}) {
  let fails = 0;
  let reminded = false;
  return {
    fail() {
      fails++;
      const copilot = G.getCopilot();
      const btn = opts.btnSelector ? document.querySelector(opts.btnSelector) : document.querySelector('.copilot-avatar-btn');
      const msgEl = opts.msgSelector ? document.querySelector(opts.msgSelector) : document.querySelector('.copilot-msg');

      if (fails >= 5) {
        fails = 0;
        reminded = false;
        if (btn) btn.classList.remove('needs-help');
        const boostTitle = opts.boostLabel || `⚡ ${copilot.name}’s POWER BOOST!`;
        G.flashPowerBoost(boostTitle);
        G.Audio.fanfare();
        if (typeof opts.onPowerBoost === 'function') {
          opts.onPowerBoost(copilot);
        } else if (btn) {
          // Automatic fallback: trigger the puzzle's built-in Copilot Help action!
          btn.click();
          if (msgEl) {
            msgEl.textContent = `⚡ COPILOT POWER BOOST!! ${msgEl.textContent}`;
          }
        }
        G.announce(boostTitle);
        return 5;
      }

      if (fails >= 3) {
        reminded = true;
        if (btn) btn.classList.add('needs-help');
        const reminder = `💡 Tricky spot! Tap Copilot ${copilot.name} for help (or 2 more tries for an auto ⚡ Power Boost)!`;
        if (msgEl) msgEl.textContent = reminder;
        if (typeof opts.onRemind === 'function') opts.onRemind(reminder);
        G.announce(reminder);
      }
      return fails;
    },
    reset() {
      fails = 0;
      reminded = false;
      const btn = opts.btnSelector ? document.querySelector(opts.btnSelector) : document.querySelector('.copilot-avatar-btn');
      if (btn) btn.classList.remove('needs-help');
    },
    get count() { return fails; },
    get isReminded() { return reminded; }
  };
};

G.renderCoopPassBanner = function (nextPilot) {
  if (!nextPilot) return '';
  return `
    <div style="width:100%; background:${nextPilot.id === 'bear' ? 'var(--bear-light)' : 'var(--rory-light)'}; border:3px solid var(--ink); border-radius:18px; padding:10px 14px; display:flex; align-items:center; justify-content:center; gap:10px;">
      ${G.Art.astronautSVG(nextPilot.id, { size: 46, mood: 'cheer' })}
      <div style="text-align:left;">
        <div style="font-size:0.74rem; font-weight:900; text-transform:uppercase; color:var(--ink-soft);">🤝 Co-op Turn Switch!</div>
        <strong style="font-size:1.05rem;">Pass the device to Captain ${nextPilot.name} for the next mission!</strong>
      </div>
    </div>
  `;
};

G.renderTopBar = function (screenTitle, opts = {}) {
  const pilot = G.getPilot();
  const slot = G.getSlot();
  const beacons = G.countBeacons(slot);
  return `
    <header class="top-bar">
      <div class="top-bar-left">
        <span class="pilot-chip ${pilot.id}">
          ${G.Art.astronautSVG(pilot.id, { size: 28, mood: 'happy' })}
          <span>${slot.isCoop ? '🤝 ' : ''}<span class="hud-lbl">Capt. </span>${pilot.name}</span>
        </span>
        <span class="stat-pill" title="Star Bolts">⭐ ${slot.bolts}</span>
        <span class="stat-pill" title="Beacons Lit">💎 ${beacons}/${G.BEACON_KEYS.length}</span>
        <strong class="top-bar-title">${screenTitle}</strong>
      </div>
      <div class="top-bar-right">
        ${slot.isCoop && opts.allowCoopSwap ? `<button type="button" class="btn btn-soft" data-swap-coop="1" aria-label="Swap Co-op Captain">🤝<span class="hud-lbl"> Swap</span></button>` : ''}
        ${opts.showMap ? `<button type="button" class="btn btn-soft" data-nav="map" aria-label="Solar System Map">🗺️<span class="hud-lbl"> Map</span></button>` : ''}
        ${opts.showHangar ? `<button type="button" class="btn btn-soft" data-nav="hangar" aria-label="Earth Rocket Hangar">🔧<span class="hud-lbl"> Hangar</span></button>` : ''}
        <button type="button" class="btn btn-soft" data-open-log="1" aria-label="Mission Log">📘<span class="hud-lbl"> Log</span></button>
        <button type="button" class="btn btn-soft" data-toggle-sound="1" aria-label="Toggle sound">${G.store.muted ? '🔇' : '🔊'}</button>
        <button type="button" class="btn btn-soft" data-nav="title" aria-label="Switch Mode or Pilot">🔄<span class="hud-lbl"> Menu</span></button>
      </div>
    </header>
  `;
};

G.bindTopBar = function (root) {
  root.querySelectorAll('[data-nav]').forEach(btn => {
    btn.addEventListener('click', () => { G.Audio.tap(); G.navigate(btn.getAttribute('data-nav')); });
  });
  root.querySelectorAll('[data-open-log]').forEach(btn => {
    btn.addEventListener('click', () => { G.Audio.tap(); G.openMissionLogDialog(); });
  });
  root.querySelectorAll('[data-toggle-sound]').forEach(btn => {
    btn.addEventListener('click', () => { G.toggleMute(); btn.textContent = G.store.muted ? '🔇' : '🔊'; });
  });
  root.querySelectorAll('[data-swap-coop]').forEach(btn => {
    btn.addEventListener('click', () => {
      G.Audio.snap();
      G.advanceCoopTurn();
      G.navigate(G.currentScreen);
    });
  });
};

G.initDialogFallbacks = function () {
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    document.querySelectorAll('dialog[closedby="any"]').forEach(dialog => {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', e => { pressedOutside = outside(e, dialog); });
      dialog.addEventListener('pointerup', e => { if (pressedOutside && outside(e, dialog)) dialog.close(); });
    });
  }
};

G.openMissionLogDialog = function () {
  const dlg = document.getElementById('mission-log-dialog');
  const slot = G.getSlot();
  const pilot = G.getPilot();
  const beacons = G.countBeacons(slot);
  const logName = slot.isCoop ? 'Bear & Rory’s Co-op' : (slot.isGuest ? 'Guest Pilot’s' : `${pilot.name}’s`);

  const factCards = Object.values(G.FACTS).map(f => {
    const unlocked = slot.facts.includes(f.id);
    return `
      <article class="fact-card ${unlocked ? '' : 'locked'}">
        <div style="font-size:1.35rem;">${unlocked ? f.badge : '🔒'}</div>
        <h2 style="font-size:0.96rem; font-weight:900;">${f.title}</h2>
        ${unlocked
          ? `<strong style="color:${f.color}; font-size:0.86rem;">${f.headline}</strong>
             <p style="font-size:0.84rem;">${f.fact}</p>`
          : `<p style="font-size:0.82rem; color:var(--ink-soft);">Explore this stop to unlock its Space Fact card!</p>`
        }
      </article>
    `;
  }).join('');

  dlg.innerHTML = `
    <div class="dialog-inner">
      <div class="dialog-header">
        <h1 id="mission-log-title" style="font-size:1.3rem; font-weight:900;">📘 ${logName} Mission Log</h1>
        <form method="dialog">
          <button type="submit" class="btn btn-soft" value="close" autofocus>✕ Close</button>
        </form>
      </div>
      <p style="font-weight:700; color:var(--ink-soft); font-size:0.9rem;">
        Rocket: <strong>${G.escapeHtml(slot.rocket.name)}</strong> • ⭐ ${slot.bolts} Bolts • 💎 ${beacons}/${G.BEACON_KEYS.length} Beacons • ${slot.isGuest ? '🧑‍🚀 Guest Mode (Not Saved)' : '💾 Auto-Saved'}
      </p>
      <div class="fact-grid">${factCards}</div>
    </div>
  `;
  dlg.showModal();
};

G.openManageSavesDialog = function () {
  const dlg = document.getElementById('manage-saves-dialog');

  function renderSaves() {
    const b = G.store.slots.bear;
    const r = G.store.slots.rory;
    const j = G.store.slots.jack;
    const c = G.store.slots.coop;
    const rows = [
      { id: 'bear', label: '🟡 Bear’s Solo Save', bg: 'var(--bear-light)', slot: b, resetText: 'Reset Bear' },
      { id: 'rory', label: '🔴 Rory’s Solo Save', bg: 'var(--rory-light)', slot: r, resetText: 'Reset Rory' },
      { id: 'jack', label: '🐶 Jack’s Solo Save', bg: '#E3F8EC', slot: j, resetText: 'Reset Jack' },
      { id: 'coop', label: '🤝 Cooperative Mode Save', bg: '#E5F7EE', slot: c, resetText: 'Reset Co-op' }
    ];

    dlg.innerHTML = `
      <div class="dialog-inner">
        <div class="dialog-header">
          <h1 id="manage-saves-title" style="font-size:1.3rem; font-weight:900;">💾 Auto-Save Slots</h1>
          <form method="dialog">
            <button type="submit" class="btn btn-soft" value="close" autofocus>✕ Close</button>
          </form>
        </div>
        <p style="color:var(--ink-soft); font-weight:700; font-size:0.9rem;">
          All 4 slots auto-save automatically after every part swap, bolt pickup, and mission!
        </p>
        <div style="display:flex; flex-direction:column; gap:10px;">
          ${rows.map(item => `
            <div class="fact-card" style="flex-direction:row; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; background:${item.bg};">
              <div>
                <strong>${item.label}</strong>
                <div style="font-size:0.84rem; color:var(--ink-soft);">
                  ${G.escapeHtml(item.slot.rocket.name)} • ⭐ ${item.slot.bolts} Bolts • 💎 ${G.countBeacons(item.slot)}/${G.BEACON_KEYS.length} Beacons
                  ${item.id === 'coop' ? ` • Next Turn: ${G.PILOTS[item.slot.currentPilotId].name}` : ''}
                </div>
              </div>
              <button type="button" class="btn btn-danger" data-reset-slot="${item.id}" style="padding:7px 12px; font-size:0.84rem;">${item.resetText}</button>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    dlg.querySelectorAll('[data-reset-slot]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-reset-slot');
        if (btn.dataset.armed !== '1') {
          btn.dataset.armed = '1';
          btn.textContent = `Tap Again to Confirm`;
          return;
        }
        G.store.slots[id] = G.createDefaultSlot(id);
        G.saveStore();
        G.Audio.tap();
        renderSaves();
        if (G.currentScreen === 'title') G.Screens.title(document.getElementById('app'));
      });
    });
  }

  renderSaves();
  dlg.showModal();
};

G.navigate = function (screenId) {
  if (typeof G._cleanup === 'function') {
    G._cleanup();
    G._cleanup = null;
  }
  G.currentScreen = screenId;
  const root = document.getElementById('app');

  if (screenId === 'title') G.Screens.title(root);
  else if (screenId === 'hangar') G.Screens.hangar(root);
  else if (screenId === 'map') G.Screens.map(root);
  else if (screenId === 'moon') G.Screens.moon(root);
  else if (screenId === 'sun') G.Screens.sun(root);
  else if (screenId === 'mercury') G.Screens.mercury(root);
  else if (screenId === 'venus') G.Screens.venus(root);
  else if (screenId === 'mars') G.Screens.mars(root);
  else if (screenId === 'europa') G.Screens.europa(root);
  else if (screenId === 'saturn') G.Screens.saturn(root);
  else if (screenId === 'uranus') G.Screens.uranus(root);
  else if (screenId === 'neptune') G.Screens.neptune(root);
  else if (screenId === 'kuiper') G.Screens.kuiper(root);
  else if (screenId === 'oort') G.Screens.oort(root);
  else if (['flight1', 'flight_merc', 'flight_venus', 'flight2', 'belt', 'flight4', 'flight5', 'flight6', 'flight7'].includes(screenId)) {
    G.Screens.flight(root, screenId);
  } else {
    G.Screens.title(root);
  }
};

document.addEventListener('DOMContentLoaded', () => {
  G.initDialogFallbacks();
  G.navigate('title');
});
