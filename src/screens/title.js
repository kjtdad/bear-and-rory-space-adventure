// ============================================================
// Screen 1: Title & Dual Save-Slot Pilot Selector (Zero-Scroll)
// ============================================================

window.G = window.G || {};
G.Screens = G.Screens || {};

G.Screens.title = function (root) {
  const bearSlot = G.store.slots.bear;
  const rorySlot = G.store.slots.rory;

  function slotCardHTML(pilotId, slot) {
    const p = G.PILOTS[pilotId];
    const copilot = G.PILOTS[p.copilotId];
    const progressCount = Object.values(slot.completed).filter(Boolean).length;
    const isStarted = progressCount > 0;
    const btnClass = pilotId === 'bear' ? 'btn-bear' : 'btn-rory';

    return `
      <article class="slot-card ${pilotId}">
        <div class="slot-top">
          <div class="slot-portraits">
            ${G.Art.astronautSVG(pilotId, { size: 84, mood: 'happy' })}
            ${G.Art.rocketSVG(slot.rocket, { size: 52, flames: false })}
          </div>
          <div>
            <h2 class="slot-title">${p.name}’s Mission</h2>
            <p class="slot-role">${p.badgeIcon} ${p.tagline}</p>
          </div>
        </div>

        <p style="font-weight:700; color: var(--ink-soft); font-size:0.92rem;">
          “${p.missionNote}”
        </p>

        <div class="slot-copilot-note">
          ${G.Art.astronautSVG(copilot.id, { size: 28, mood: 'cheer' })}
          <span>Copilot: <strong>${copilot.name}</strong> rides with you!</span>
        </div>

        <div class="slot-stats">
          <span class="mini-pill">🚀 ${G.escapeHtml(slot.rocket.name)}</span>
          <span class="mini-pill">⭐ ${slot.bolts} Bolts</span>
          <span class="mini-pill">💎 ${G.countBeacons(slot)}/7 Beacons</span>
        </div>

        <button type="button" class="btn ${btnClass} slot-play-btn" data-play-slot="${pilotId}" id="play-slot-${pilotId}">
          ${isStarted ? `Continue as Captain ${p.name}!` : `Play as Captain ${p.name}!`}
        </button>
      </article>
    `;
  }

  root.innerHTML = `
    <main class="screen-shell title-screen storybook-bg">
      <div class="title-stars" aria-hidden="true"></div>
      <header class="title-header">
        <div class="title-badge">🚀 Bear &amp; Rory’s Solar System Adventure — Full Edition</div>
        <h1 class="title-h1">Build Your Rocket &amp; Explore All 8 Worlds!</h1>
        <p class="title-sub">Pick your astronaut save slot — your brother hops in as Copilot!</p>
      </header>

      <section class="slot-grid" aria-label="Choose your astronaut save slot">
        ${slotCardHTML('bear', bearSlot)}
        ${slotCardHTML('rory', rorySlot)}
      </section>

      <footer class="title-footer">
        <button type="button" class="btn btn-soft" id="title-sound-btn">
          ${G.store.muted ? '🔇 Sound: Off' : '🔊 Sound: On'}
        </button>
        <button type="button" class="btn btn-soft" id="title-hand-btn">
          🤚 Flight Buttons: ${G.store.handedness === 'left' ? 'Left Hand' : 'Right Hand'}
        </button>
        <button type="button" class="btn btn-soft" id="open-saves-btn">
          ⚙️ Manage Save Slots
        </button>
      </footer>
    </main>
  `;

  root.querySelectorAll('[data-play-slot]').forEach(btn => {
    btn.addEventListener('click', () => {
      G.Audio.unlock();
      G.Audio.snap();
      G.activePilotId = btn.getAttribute('data-play-slot');
      const slot = G.getSlot();
      G.navigate(slot.completed.hangar ? 'map' : 'hangar');
    });
  });

  root.querySelector('#title-sound-btn').addEventListener('click', () => {
    G.toggleMute();
    G.Screens.title(root);
  });

  root.querySelector('#title-hand-btn').addEventListener('click', () => {
    G.Audio.tap();
    G.store.handedness = G.store.handedness === 'left' ? 'right' : 'left';
    G.saveStore();
    G.Screens.title(root);
  });

  root.querySelector('#open-saves-btn').addEventListener('click', () => {
    G.Audio.tap();
    G.openManageSavesDialog();
  });
};
