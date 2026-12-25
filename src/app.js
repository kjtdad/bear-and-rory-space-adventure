// ============================================================
// App Controller — Routing, Single-Row HUD & Native <dialog> Modals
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

G.getPilot = function () { return G.PILOTS[G.activePilotId]; };
G.getCopilot = function () { return G.PILOTS[G.PILOTS[G.activePilotId].copilotId]; };
G.getSlot = function () { return G.store.slots[G.activePilotId]; };
G.registerCleanup = function (fn) { G._cleanup = fn; };

G.announce = function (msg) {
  const el = document.getElementById('sr-live');
  if (!el) return;
  el.textContent = msg;
  setTimeout(() => { if (el.textContent === msg) el.textContent = ''; }, 1400);
};

G.toggleMute = function () {
  G.store.muted = !G.store.muted;
  if (G.store.muted) G.Audio.stopArcadeBeat();
  G.saveStore();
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
          <span><span class="hud-lbl">Capt. </span>${pilot.name}</span>
        </span>
        <span class="stat-pill" title="Star Bolts">⭐ ${slot.bolts}</span>
        <span class="stat-pill" title="Beacons Lit">💎 ${beacons}/7</span>
        <strong class="top-bar-title">${screenTitle}</strong>
      </div>
      <div class="top-bar-right">
        ${opts.showMap ? `<button type="button" class="btn btn-soft" data-nav="map" aria-label="Solar System Map">🗺️<span class="hud-lbl"> Map</span></button>` : ''}
        ${opts.showHangar ? `<button type="button" class="btn btn-soft" data-nav="hangar" aria-label="Earth Rocket Hangar">🔧<span class="hud-lbl"> Hangar</span></button>` : ''}
        <button type="button" class="btn btn-soft" data-open-log="1" aria-label="Mission Log">📘<span class="hud-lbl"> Log</span></button>
        <button type="button" class="btn btn-soft" data-toggle-sound="1" aria-label="Toggle sound">${G.store.muted ? '🔇' : '🔊'}</button>
        <button type="button" class="btn btn-soft" data-nav="title" aria-label="Switch Pilot">🔄<span class="hud-lbl"> Pilot</span></button>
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

  const factCards = Object.values(G.FACTS).map(f => {
    const unlocked = slot.facts.includes(f.id);
    return `
      <article class="fact-card ${unlocked ? '' : 'locked'}">
        <div style="font-size:1.35rem;">${unlocked ? f.badge : '🔒'}</div>
        <h2 style="font-size:0.98rem; font-weight:900;">${f.title}</h2>
        ${unlocked
          ? `<strong style="color:${f.color}; font-size:0.88rem;">${f.headline}</strong>
             <p style="font-size:0.86rem;">${f.fact}</p>`
          : `<p style="font-size:0.84rem; color:var(--ink-soft);">Explore this stop to unlock its Space Fact card!</p>`
        }
      </article>
    `;
  }).join('');

  dlg.innerHTML = `
    <div class="dialog-inner">
      <div class="dialog-header">
        <h1 id="mission-log-title" style="font-size:1.35rem; font-weight:900;">📘 ${pilot.name}’s Mission Log</h1>
        <form method="dialog">
          <button type="submit" class="btn btn-soft" value="close" autofocus>✕ Close</button>
        </form>
      </div>
      <p style="font-weight:700; color:var(--ink-soft); font-size:0.92rem;">
        Rocket: <strong>${G.escapeHtml(slot.rocket.name)}</strong> • ⭐ ${slot.bolts} Bolts • 💎 ${beacons}/7 Beacons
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
          <h1 id="manage-saves-title" style="font-size:1.35rem; font-weight:900;">⚙️ Manage Save Slots</h1>
          <form method="dialog">
            <button type="submit" class="btn btn-soft" value="close" autofocus>✕ Close</button>
          </form>
        </div>
        <p style="color:var(--ink-soft); font-weight:700; font-size:0.92rem;">
          Bear and Rory each have their own independent rocket, Star Bolts, and 7-planet progress saved in this browser.
        </p>
        <div style="display:flex; flex-direction:column; gap:10px;">
          <div class="fact-card" style="flex-direction:row; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; background:var(--bear-light);">
            <div>
              <strong>🟡 Bear’s Slot</strong>
              <div style="font-size:0.85rem; color:var(--ink-soft);">${G.escapeHtml(b.rocket.name)} • ⭐ ${b.bolts} Bolts • 💎 ${G.countBeacons(b)}/7 Beacons</div>
            </div>
            <button type="button" class="btn btn-danger" data-reset-slot="bear" style="padding:7px 13px; font-size:0.85rem;">Reset Bear</button>
          </div>
          <div class="fact-card" style="flex-direction:row; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; background:var(--rory-light);">
            <div>
              <strong>🔴 Rory’s Slot</strong>
              <div style="font-size:0.85rem; color:var(--ink-soft);">${G.escapeHtml(r.rocket.name)} • ⭐ ${r.bolts} Bolts • 💎 ${G.countBeacons(r)}/7 Beacons</div>
            </div>
            <button type="button" class="btn btn-danger" data-reset-slot="rory" style="padding:7px 13px; font-size:0.85rem;">Reset Rory</button>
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
  else if (screenId === 'mars') G.Screens.mars(root);
  else if (screenId === 'europa') G.Screens.europa(root);
  else if (screenId === 'saturn') G.Screens.saturn(root);
  else if (screenId === 'uranus') G.Screens.uranus(root);
  else if (screenId === 'neptune') G.Screens.neptune(root);
  else if (['flight1', 'flight2', 'belt', 'flight4', 'flight5'].includes(screenId)) {
    G.Screens.flight(root, screenId);
  } else {
    G.Screens.title(root);
  }
};

document.addEventListener('DOMContentLoaded', () => {
  G.initDialogFallbacks();
  G.navigate('title');
});
