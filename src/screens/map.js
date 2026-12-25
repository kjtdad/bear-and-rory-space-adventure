// ============================================================
// Screen 3: Solar System Mission Map
// ============================================================

window.G = window.G || {};
G.Screens = G.Screens || {};

G.Screens.map = function (root) {
  const pilot = G.getPilot();
  const copilot = G.getCopilot();
  const slot = G.getSlot();

  const stops = [
    {
      id: 'hangar',
      title: 'Earth Hangar',
      type: 'Workshop',
      typeClass: 'story',
      emoji: '🌍',
      orbBg: 'linear-gradient(135deg, #5BB6E5, #6CC47E)',
      desc: 'Customize & upgrade your rocket!',
      unlocked: true,
      done: slot.completed.hangar,
      btnText: 'Visit Hangar'
    },
    {
      id: 'flight1',
      title: 'Launch to Moon',
      type: 'Arcade Flight',
      typeClass: 'arcade',
      emoji: '🛸',
      orbBg: 'linear-gradient(135deg, #273C75, #5CE1E6)',
      desc: 'Dodge rings & boop the Photobomb UFO!',
      unlocked: slot.completed.hangar,
      done: slot.completed.flight1,
      btnText: slot.completed.flight1 ? 'Fly Again' : 'Blast Off!'
    },
    {
      id: 'moon',
      title: 'The Moon',
      type: 'Story World',
      typeClass: 'story',
      emoji: '🌙',
      orbBg: 'linear-gradient(135deg, #D9D5E8, #9A93BE)',
      desc: 'Moon Choir music & low-gravity soccer!',
      unlocked: slot.completed.flight1,
      done: slot.completed.moon,
      btnText: slot.completed.moon ? 'Explore Again' : 'Land on Moon!'
    },
    {
      id: 'flight2',
      title: 'Flight to Mars',
      type: 'Arcade Flight',
      typeClass: 'arcade',
      emoji: '🫧',
      orbBg: 'linear-gradient(135deg, #4E2A6E, #F4A261)',
      desc: 'Surf solar wind & pop Jelly Saucers!',
      unlocked: slot.completed.moon,
      done: slot.completed.flight2,
      btnText: slot.completed.flight2 ? 'Fly Again' : 'Fly to Mars!'
    },
    {
      id: 'mars',
      title: 'Planet Mars',
      type: 'Story World',
      typeClass: 'story',
      emoji: '🔴',
      orbBg: 'linear-gradient(135deg, #F08A5D, #B83B28)',
      desc: 'Wake up Beep & paint the Canyon Mural!',
      unlocked: slot.completed.flight2,
      done: slot.completed.mars,
      btnText: slot.completed.mars ? 'Visit Again' : 'Land on Mars!'
    },
    {
      id: 'belt',
      title: 'Asteroid Belt',
      type: 'Arcade Finale',
      typeClass: 'arcade',
      emoji: '☄️',
      orbBg: 'linear-gradient(135deg, #F2B705, #D95D39)',
      desc: 'Blast gold rocks & volley Captain Clank!',
      unlocked: slot.completed.mars,
      done: slot.completed.belt,
      btnText: slot.completed.belt ? 'Replay Finale' : 'Enter Belt!'
    }
  ];

  // Determine next recommended mission
  const nextStop = stops.find(s => s.unlocked && !s.done) || stops[stops.length - 1];

  root.innerHTML = `
    <div class="map-screen">
      ${G.renderTopBar('Solar System Map', { showHangar: true })}
      <main class="map-body">
        <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:14px;">
          <div class="copilot-bar" style="flex:1;">
            <button type="button" class="copilot-avatar-btn ${copilot.id}" id="map-copilot-btn" aria-label="Copilot ${copilot.name}">
              ${G.Art.astronautSVG(copilot.id, { size: 62, mood: slot.completed.belt ? 'cheer' : 'happy' })}
            </button>
            <div class="copilot-text-wrap">
              <div class="copilot-name">Copilot ${copilot.name}</div>
              <p class="copilot-msg">
                ${slot.completed.belt
                  ? `Woohoo, Captain ${pilot.name}! We unlocked the Outer Planets Jump Gate! Replay any mission or upgrade our ship!`
                  : `${pilot.copilotLines.mapIntro} Next stop: <strong>${nextStop.title}</strong>!`}
              </p>
            </div>
          </div>

          <div style="display:flex; align-items:center; gap:10px; background:rgba(255,251,242,0.14); border:2px solid rgba(255,251,242,0.35); border-radius:20px; padding:8px 14px;">
            ${G.Art.rocketSVG(slot.rocket, { size: 46, flames: false })}
            <div>
              <div style="font-weight:900; font-size:0.95rem;">${G.escapeHtml(slot.rocket.name)}</div>
              <div style="font-size:0.82rem; opacity:0.88;">Beacons Lit: ${slot.beacons} / 3 💎</div>
            </div>
          </div>
        </div>

        <section class="map-track" aria-label="Solar System missions">
          ${stops.map(s => {
            const isNext = s.id === nextStop.id && !s.done;
            const cls = s.done ? 'done' : (isNext ? 'next-up available' : (s.unlocked ? 'available' : 'locked'));
            return `
              <article class="stop-card ${cls}">
                <span class="stop-type-tag ${s.typeClass}">${s.type}</span>
                <div class="stop-orb" style="background:${s.orbBg};">${s.emoji}</div>
                <h2 class="stop-title">${s.title}</h2>
                <p class="stop-desc">${s.desc}</p>
                <div style="margin-top:auto; width:100%; padding-top:6px;">
                  ${s.unlocked
                    ? `<button type="button" class="btn ${isNext ? 'btn-go' : 'btn-primary'}" style="width:100%; padding:10px 12px; font-size:0.95rem;" data-go="${s.id}" id="map-go-${s.id}">
                        ${s.done ? '★ ' : ''}${s.btnText}
                      </button>`
                    : `<button type="button" class="btn btn-soft" style="width:100%; padding:10px 12px; font-size:0.88rem;" disabled>🔒 Locked</button>`
                  }
                </div>
              </article>
            `;
          }).join('')}
        </section>

        <section class="outer-teaser" aria-label="Outer Planets Jump Gate">
          <div>
            <h2 style="font-size:1.15rem; font-weight:900;">
              ${slot.completed.belt ? '🌌 Outer Planets Jump Gate: UNLOCKED!' : '🌌 Outer Planets Jump Gate (Coming in Chapter 2!)'}
            </h2>
            <p style="font-size:0.92rem; font-weight:700; color:var(--ink-soft);">
              ${slot.completed.belt
                ? 'Amazing work! Jupiter’s Ice Moon Europa, Saturn’s Musical Rings, Sideways Uranus, and Windy Neptune await in your next expansion!'
                : 'Clear the Asteroid Belt to open the Jump Gate toward Jupiter, Saturn, Uranus, and Neptune!'}
            </p>
          </div>
          <div style="font-size:1.7rem;" aria-hidden="true">🪐 🧊 🌀 🔵</div>
        </section>
      </main>
    </div>
  `;

  G.bindTopBar(root);

  root.querySelectorAll('[data-go]').forEach(btn => {
    btn.addEventListener('click', () => {
      G.Audio.snap();
      G.navigate(btn.getAttribute('data-go'));
    });
  });

  root.querySelector('#map-copilot-btn').addEventListener('click', () => {
    G.Audio.tap();
    G.openMissionLogDialog();
  });
};
