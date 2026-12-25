// ============================================================
// Screen 1: Title & 3 Auto-Save Modes (Bear Solo, Rory Solo, Co-op!)
// ============================================================

window.G = window.G || {};
G.Screens = G.Screens || {};

G.Screens.title = function (root) {
  const bearSlot = G.store.slots.bear;
  const rorySlot = G.store.slots.rory;
  const jackSlot = G.store.slots.jack;
  const coopSlot = G.store.slots.coop;

  function soloCardHTML(pilotId, slot) {
    const p = G.PILOTS[pilotId];
    const copilot = G.PILOTS[p.copilotId];
    const isStarted = Object.values(slot.completed).some(Boolean);
    const btnClass = pilotId === 'bear' ? 'btn-bear' : (pilotId === 'jack' ? 'btn-jack' : 'btn-rory');

    return `
      <article class="slot-card ${pilotId}">
        <div class="slot-top">
          <div class="slot-portraits">
            ${G.Art.astronautSVG(pilotId, { size: 64, mood: 'happy' })}
            ${G.Art.rocketSVG(slot.rocket, { size: 42, flames: false })}
          </div>
          <div>
            <h2 class="slot-title">${p.name} Solo</h2>
            <p class="slot-role">${p.badgeIcon} ${p.tagline}</p>
          </div>
        </div>
        <div class="slot-copilot-note">
          ${G.Art.astronautSVG(copilot.id, { size: 22, mood: 'cheer' })}
          <span>Copilot: <strong>${copilot.name}</strong></span>
        </div>
        <div class="slot-stats">
          <span class="mini-pill">⭐ ${slot.bolts}</span>
          <span class="mini-pill">💎 ${G.countBeacons(slot)}/${G.BEACON_KEYS.length}</span>
          <span class="mini-pill">💾 Auto-Save</span>
        </div>
        <button type="button" class="btn ${btnClass} slot-play-btn" data-play-slot="${pilotId}" id="play-slot-${pilotId}">
          ${isStarted ? `Continue ${p.name}!` : `Play as ${p.name}!`}
        </button>
      </article>
    `;
  }

  function coopCardHTML(slot) {
    const isStarted = Object.values(slot.completed).some(Boolean);
    const nextPilot = G.PILOTS[slot.currentPilotId];

    return `
      <article class="slot-card coop">
        <div class="slot-top">
          <div class="slot-portraits">
            ${G.Art.astronautSVG('bear', { size: 54, mood: 'cheer' })}
            ${G.Art.astronautSVG('rory', { size: 54, mood: 'cheer' })}
          </div>
          <div>
            <h2 class="slot-title">🤝 Co-op Mode</h2>
            <p class="slot-role">Bear &amp; Rory Pass-and-Play!</p>
          </div>
        </div>
        <div class="slot-copilot-note">
          <span>${isStarted ? `Next Turn: <strong>Capt. ${nextPilot.name}</strong>!` : '🎲 Random first pilot, then swap every mission!'}</span>
        </div>
        <div class="slot-stats">
          <span class="mini-pill">⭐ ${slot.bolts}</span>
          <span class="mini-pill">💎 ${G.countBeacons(slot)}/${G.BEACON_KEYS.length}</span>
          <span class="mini-pill">💾 Auto-Save</span>
        </div>
        <button type="button" class="btn btn-go slot-play-btn" data-play-slot="coop" id="play-slot-coop">
          ${isStarted ? `Continue Co-op (${nextPilot.name})!` : '🎲 Start Co-op Mode!'}
        </button>
      </article>
    `;
  }

  root.innerHTML = `
    <main class="screen-shell title-screen storybook-bg">
      <div class="title-stars" aria-hidden="true"></div>
      <header class="title-header">
        <div class="title-badge">🚀 Bear &amp; Rory’s Solar System Adventure — Sun to Oort Cloud!</div>
        <h1 class="title-h1">Build Your Rocket &amp; Explore All 12 Beacons!</h1>
        <p class="title-sub">Pick Bear, Rory, Jack the Astro-Pup, Co-op Pass-and-Play — or jump in as a Guest Pilot!</p>
      </header>

      <section class="slot-grid slot-grid-4" aria-label="Choose your game mode and auto-save slot">
        ${soloCardHTML('bear', bearSlot)}
        ${soloCardHTML('rory', rorySlot)}
        ${soloCardHTML('jack', jackSlot)}
        ${coopCardHTML(coopSlot)}
      </section>

      <footer class="title-footer">
        <button type="button" class="btn btn-sky" data-play-slot="guest" id="play-slot-guest" style="font-size:0.9rem; padding:7px 14px;">
          🧑‍🚀 Guest Pilot (No Save)
        </button>
        <button type="button" class="btn btn-soft" id="title-sound-btn">
          ${G.store.muted ? '🔇 Sound: Off' : '🔊 Sound: On'}
        </button>
        <button type="button" class="btn btn-soft" id="title-hand-btn">
          🤚 Flight: ${G.store.handedness === 'left' ? 'Left Hand' : 'Right Hand'}
        </button>
        <button type="button" class="btn btn-soft" id="open-saves-btn">
          💾 Auto-Save Slots
        </button>
      </footer>
      <p class="title-credit">Game Concept by John "Bear" Thompson</p>
    </main>
  `;

  root.querySelectorAll('[data-play-slot]').forEach(btn => {
    btn.addEventListener('click', () => {
      G.Audio.unlock();
      G.Audio.snap();
      const slotId = btn.getAttribute('data-play-slot');
      G.selectSlot(slotId);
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
    G.saveStore(true);
    G.Screens.title(root);
  });

  root.querySelector('#open-saves-btn').addEventListener('click', () => {
    G.Audio.tap();
    G.openManageSavesDialog();
  });
};
