// ============================================================
// App Controller — Navigation, Shared HUD & Native <dialog> Modals
// ============================================================

window.G = window.G || {};

G.store = G.loadStore();
G.activePilotId = 'bear';
G._cleanup = null;

G.escapeHtml = function (str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
};

G.getPilot = function () {
  return G.PILOTS[G.activePilotId];
};

G.getCopilot = function () {
  return G.PILOTS[G.PILOTS[G.activePilotId].copilotId];
};

G.getSlot = function () {
  return G.store.slots[G.activePilotId];
};

G.registerCleanup = function (fn) {
  G._cleanup = fn;
};

G.announce = function (msg) {
  const el = document.getElementById('sr-live');
  if (!el) return;
  el.textContent = msg;
  setTimeout(() => {
    if (el.textContent === msg) el.textContent = '';
  }, 1400);
};

G.toggleMute = function () {
  G.store.muted = !G.store.muted;
  if (G.store.muted) G.Audio.stopArcadeBeat();
  G.saveStore();
};

G.renderTopBar = function (screenTitle, opts = {}) {
  const pilot = G.getPilot();
  const slot = G.getSlot();
  return `
    <header class="top-bar">
      <div class="top-bar-left">
        <span class="pilot-chip ${pilot.id}">
          ${G.Art.astronautSVG(pilot.id, { size: 32, mood: 'happy' })}
          <span>Capt. ${pilot.name}</span>
        </span>
        <span class="stat-pill" title="Star Bolts">⭐ ${slot.bolts}</span>
        <span class="stat-pill" title="Beacons Lit">💎 ${slot.beacons}/3</span>
        <strong style="font-size:1rem; padding-left:4px;">${screenTitle}</strong>
      </div>
      <div class="top-bar-right">
        ${opts.showMap ? `<button type="button" class="btn btn-soft" data-nav="map">🗺️ Map</button>` : ''}
        ${opts.showHangar ? `<button type="button" class="btn btn-soft" data-nav="hangar">🔧 Hangar</button>` : ''}
        <button type="button" class="btn btn-soft" data-open-log="1">📘 Mission Log</button>
        <button type="button" class="btn btn-soft" data-toggle-sound="1" aria-label="Toggle sound">
          ${G.store.muted ? '🔇' : '🔊'}
        </button>
        <button type="button" class="btn btn-soft" data-nav="title">🔄 Switch Pilot</button>
      </div>
    </header>
  `;
};

G.bindTopBar = function (root) {
  root.querySelectorAll('[data-nav]').forEach(btn => {
    btn.addEventListener('click', () => {
      G.Audio.tap();
      G.navigate(btn.getAttribute('data-nav'));
    });
  });
  root.querySelectorAll('[data-open-log]').forEach(btn => {
    btn.addEventListener('click', () => {
      G.Audio.tap();
      G.openMissionLogDialog();
    });
  });
  root.querySelectorAll('[data-toggle-sound]').forEach(btn => {
    btn.addEventListener('click', () => {
      G.toggleMute();
      btn.textContent = G.store.muted ? '🔇' : '🔊';
    });
  });
};

// Native <dialog> helper with Safari fallback for closedby="any"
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

  const factCards = Object.values(G.FACTS).map(f => {
    const unlocked = slot.facts.includes(f.id);
    return `
      <article class="fact-card ${unlocked ? '' : 'locked'}">
        <div style="font-size:1.5rem;">${unlocked ? f.badge : '🔒'}</div>
        <h2 style="font-size:1.05rem; font-weight:900;">${f.title}</h2>
        ${unlocked
          ? `<strong style="color:${f.color}; font-size:0.95rem;">${f.headline}</strong>
             <p style="font-size:0.92rem;">${f.fact}</p>`
          : `<p style="font-size:0.9rem; color:var(--ink-soft);">Explore this stop to unlock its Space Fact card!</p>`
        }
      </article>
    `;
  }).join('');

  dlg.innerHTML = `
    <div class="dialog-inner">
      <div class="dialog-header">
        <h1 id="mission-log-title" style="font-size:1.45rem; font-weight:900;">📘 ${pilot.name}’s Mission Log</h1>
        <form method="dialog">
          <button type="submit" class="btn btn-soft" value="close" autofocus>✕ Close</button>
        </form>
      </div>
      <p style="font-weight:700; color:var(--ink-soft);">
        Rocket: <strong>${G.escapeHtml(slot.rocket.name)}</strong> • ⭐ ${slot.bolts} Star Bolts • 💎 ${slot.beacons}/3 Beacons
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
    dlg.innerHTML = `
      <div class="dialog-inner">
        <div class="dialog-header">
          <h1 id="manage-saves-title" style="font-size:1.4rem; font-weight:900;">⚙️ Manage Save Slots</h1>
          <form method="dialog">
            <button type="submit" class="btn btn-soft" value="close" autofocus>✕ Close</button>
          </form>
        </div>
        <p style="color:var(--ink-soft); font-weight:700;">
          Bear and Rory each have their own independent rocket, Star Bolts, and mission progress saved right in this browser.
        </p>

        <div style="display:flex; flex-direction:column; gap:12px;">
          <div class="fact-card" style="flex-direction:row; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; background:var(--bear-light);">
            <div>
              <strong>🟡 Bear’s Slot</strong>
              <div style="font-size:0.88rem; color:var(--ink-soft);">${G.escapeHtml(b.rocket.name)} • ⭐ ${b.bolts} Bolts • 💎 ${b.beacons}/3 Beacons</div>
            </div>
            <button type="button" class="btn btn-danger" data-reset-slot="bear" style="padding:8px 14px; font-size:0.88rem;">Reset Bear’s Slot</button>
          </div>

          <div class="fact-card" style="flex-direction:row; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; background:var(--rory-light);">
            <div>
              <strong>🔴 Rory’s Slot</strong>
              <div style="font-size:0.88rem; color:var(--ink-soft);">${G.escapeHtml(r.rocket.name)} • ⭐ ${r.bolts} Bolts • 💎 ${r.beacons}/3 Beacons</div>
            </div>
            <button type="button" class="btn btn-danger" data-reset-slot="rory" style="padding:8px 14px; font-size:0.88rem;">Reset Rory’s Slot</button>
          </div>
        </div>
      </div>
    `;

    dlg.querySelectorAll('[data-reset-slot]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-reset-slot');
        if (btn.dataset.armed !== '1') {
          btn.dataset.armed = '1';
          btn.textContent = `Tap Again to Reset ${G.PILOTS[id].name}`;
          return;
        }
        G.store.slots[id] = G.createDefaultSlot(id);
        G.saveStore();
        G.Audio.tap();
        renderSaves();
        if (G.currentScreen === 'title') {
          G.Screens.title(document.getElementById('app'));
        }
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
  window.scrollTo(0, 0);

  if (screenId === 'title') G.Screens.title(root);
  else if (screenId === 'hangar') G.Screens.hangar(root);
  else if (screenId === 'map') G.Screens.map(root);
  else if (screenId === 'moon') G.Screens.moon(root);
  else if (screenId === 'mars') G.Screens.mars(root);
  else if (screenId === 'flight1' || screenId === 'flight2' || screenId === 'belt') {
    G.Screens.flight(root, screenId);
  } else {
    G.Screens.title(root);
  }
};

document.addEventListener('DOMContentLoaded', () => {
  G.initDialogFallbacks();
  G.navigate('title');
});
