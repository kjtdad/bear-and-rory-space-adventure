// ============================================================
// Screen 3: Illustrated Zero-Scroll Solar System Orbital Map
// All 12 stops (Earth -> Moon -> Mars -> Belt -> Europa -> Saturn -> Uranus -> Neptune)
// ============================================================

window.G = window.G || {};
G.Screens = G.Screens || {};

G.Screens.map = function (root) {
  const pilot = G.getPilot();
  const copilot = G.getCopilot();
  const slot = G.getSlot();

  const stops = [
    { id: 'hangar',  x: 92,  y: 135, r: 34, emoji: '🌍', title: 'Earth Hangar',    type: 'Workshop',        typeClass: 'story',  color: '#5BB6E5', desc: 'Customize & upgrade your rocket!',            unlocked: true,                   done: slot.completed.hangar,  btn: 'Visit Hangar' },
    { id: 'flight1', x: 245, y: 92,  r: 26, emoji: '🛸', title: 'Launch to Moon',  type: 'Vertical Arcade', typeClass: 'arcade', color: '#4CC9F0', desc: 'Fly upward & boop the Photobomb UFO!',        unlocked: slot.completed.hangar,  done: slot.completed.flight1, btn: 'Blast Off!' },
    { id: 'moon',    x: 400, y: 128, r: 34, emoji: '🌙', title: 'The Moon',        type: 'Story World',     typeClass: 'story',  color: '#B8B5E8', desc: 'Moon Choir music & low-gravity soccer!',      unlocked: slot.completed.flight1, done: slot.completed.moon,    btn: 'Land on Moon!' },
    { id: 'flight2', x: 558, y: 88,  r: 26, emoji: '🫧', title: 'Flight to Mars',  type: 'Vertical Arcade', typeClass: 'arcade', color: '#C77DFF', desc: 'Surf solar wind & pop Jelly Saucers!',        unlocked: slot.completed.moon,    done: slot.completed.flight2, btn: 'Fly to Mars!' },
    { id: 'mars',    x: 718, y: 130, r: 35, emoji: '🔴', title: 'Planet Mars',     type: 'Story World',     typeClass: 'story',  color: '#E76F51', desc: 'Wake up Beep & paint the Canyon Mural!',      unlocked: slot.completed.flight2, done: slot.completed.mars,    btn: 'Land on Mars!' },
    { id: 'belt',    x: 882, y: 168, r: 32, emoji: '☄️', title: 'Asteroid Belt',   type: 'Vertical Boss',   typeClass: 'arcade', color: '#F2B705', desc: 'Blast gold rocks & volley Captain Clank!',    unlocked: slot.completed.mars,    done: slot.completed.belt,    btn: 'Enter Belt!' },
    { id: 'europa',  x: 845, y: 306, r: 35, emoji: '🧊', title: 'Europa (Jupiter)',type: 'Story World',     typeClass: 'story',  color: '#7BDFF2', desc: 'Ice-slide puck pass & crystal ice carving!',  unlocked: slot.completed.belt,    done: slot.completed.europa,  btn: 'Land on Europa!' },
    { id: 'flight4', x: 682, y: 330, r: 26, emoji: '❄️', title: 'Flight to Saturn',type: 'Vertical Arcade', typeClass: 'arcade', color: '#FF758F', desc: 'Dodge ice comets & boop the Disco-Bot!',      unlocked: slot.completed.europa,  done: slot.completed.flight4, btn: 'Fly to Saturn!' },
    { id: 'saturn',  x: 525, y: 296, r: 37, emoji: '🪐', title: 'Planet Saturn',   type: 'Story World',     typeClass: 'story',  color: '#F2C166', desc: 'Spin Saturn’s glowing musical DJ rings!',     unlocked: slot.completed.flight4, done: slot.completed.saturn,  btn: 'Land on Saturn!' },
    { id: 'flight5', x: 368, y: 330, r: 26, emoji: '🌀', title: 'Flight to Uranus',type: 'Vertical Arcade', typeClass: 'arcade', color: '#63D2FF', desc: 'Weave comet gusts & boop Pinwheel UFO!',      unlocked: slot.completed.saturn,  done: slot.completed.flight5, btn: 'Fly to Uranus!' },
    { id: 'uranus',  x: 222, y: 296, r: 34, emoji: '💠', title: 'Planet Uranus',   type: 'Story World',     typeClass: 'story',  color: '#72EFDD', desc: 'Flip sideways gravity to score a goal!',      unlocked: slot.completed.flight5, done: slot.completed.uranus,  btn: 'Land on Uranus!' },
    { id: 'neptune', x: 86,  y: 316, r: 37, emoji: '🔵', title: 'Planet Neptune',  type: 'Grand Finale',    typeClass: 'story',  color: '#4785E6', desc: 'Wind-vane clues & Solar System Symphony!',    unlocked: slot.completed.uranus,  done: slot.completed.neptune, btn: 'Final Mission!' }
  ];

  const recommended = stops.find(s => s.unlocked && !s.done) || stops[stops.length - 1];
  let selectedId = recommended.id;

  // Build smooth SVG polyline through all 12 stops
  const pathD = stops.map((s, idx) => `${idx === 0 ? 'M' : 'L'} ${s.x} ${s.y}`).join(' ');

  function render() {
    const sel = stops.find(s => s.id === selectedId) || recommended;
    const allDone = slot.completed.neptune;

    root.innerHTML = `
      <div class="screen-shell map-screen">
        ${G.renderTopBar('Solar System Map', { showHangar: true })}
        <main class="map-stage">
          <div class="orbital-map-box">
            <svg class="orbital-svg" viewBox="0 0 980 430" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Interactive Solar System Map">
              <!-- Subtle starry background -->
              ${Array.from({ length: 38 }, (_, i) => {
                const sx = (i * 157 + 29) % 960;
                const sy = (i * 83 + 17) % 410;
                return `<circle cx="${sx}" cy="${sy}" r="${(i % 3) * 0.7 + 1}" fill="${i % 4 === 0 ? '#FFE066' : '#FFFBF2'}" opacity="0.65"/>`;
              }).join('')}

              <!-- Curved Flight Path -->
              <path d="${pathD}" fill="none" stroke="rgba(255, 224, 102, 0.35)" stroke-width="7" stroke-dasharray="10 10" stroke-linecap="round" stroke-linejoin="round"/>

              <!-- Zone Labels -->
              <text x="480" y="34" text-anchor="middle" fill="#FFE066" font-size="14" font-weight="900" opacity="0.88">✨ INNER SOLAR SYSTEM (EARTH → MOON → MARS → BELT)</text>
              <text x="480" y="416" text-anchor="middle" fill="#7BDFF2" font-size="14" font-weight="900" opacity="0.88">🌌 OUTER SOLAR SYSTEM (EUROPA → SATURN → URANUS → NEPTUNE)</text>

              <!-- Interactive Mission Nodes -->
              ${stops.map(s => {
                const isSel = s.id === sel.id;
                const isRec = s.id === recommended.id && !s.done;
                return `
                  <g class="map-node-group ${s.unlocked ? '' : 'locked'}" data-node="${s.id}" id="map-node-${s.id}" tabindex="${s.unlocked ? '0' : '-1'}" role="button" aria-label="${s.title}${s.unlocked ? '' : ' (Locked)'}">
                    ${isSel ? `<circle cx="${s.x}" cy="${s.y}" r="${s.r + 11}" fill="none" stroke="#FFD166" stroke-width="5"/>` : ''}
                    ${isRec && !isSel ? `<circle cx="${s.x}" cy="${s.y}" r="${s.r + 8}" fill="none" stroke="#5CE1E6" stroke-width="3.5" stroke-dasharray="6 5"/>` : ''}
                    <circle cx="${s.x}" cy="${s.y}" r="${s.r}" fill="${s.unlocked ? s.color : '#69728A'}" stroke="#2B241D" stroke-width="4"/>
                    <text x="${s.x}" y="${s.y + 8}" text-anchor="middle" font-size="${s.r > 30 ? 28 : 20}">${s.unlocked ? s.emoji : '🔒'}</text>
                    ${s.done ? `<circle cx="${s.x + s.r * 0.72}" cy="${s.y - s.r * 0.72}" r="11" fill="#52D18F" stroke="#2B241D" stroke-width="2.5"/><text x="${s.x + s.r * 0.72}" y="${s.y - s.r * 0.72 + 4}" text-anchor="middle" font-size="12" font-weight="900" fill="#102B1D">✓</text>` : ''}
                    <rect x="${s.x - 54}" y="${s.y + s.r + 6}" width="108" height="22" rx="11" fill="${isSel ? '#FFD166' : 'rgba(255,251,242,0.92)'}" stroke="#2B241D" stroke-width="2"/>
                    <text x="${s.x}" y="${s.y + s.r + 21}" text-anchor="middle" font-size="11.5" font-weight="900" fill="#2B241D">${s.title}</text>
                  </g>
                `;
              }).join('')}
            </svg>
          </div>

          <section class="map-bottom-dock" aria-label="Selected mission details">
            <div class="dock-stop-info">
              <div class="dock-orb" style="background:${sel.color};">${sel.emoji}</div>
              <div style="min-width:0;">
                <span class="dock-badge ${sel.typeClass}">${sel.type}${sel.done ? ' • ✓ Completed' : ''}</span>
                <h1 style="font-size:1.25rem; font-weight:900;">${sel.title}</h1>
                <p style="font-size:0.9rem; font-weight:700; color:var(--ink-soft);">${sel.desc}</p>
              </div>
            </div>

            <div class="copilot-bar" style="box-shadow:none; background:#FFF9E6; max-width:340px;">
              ${G.Art.astronautSVG(copilot.id, { size: 42, mood: allDone ? 'cheer' : 'happy' })}
              <div class="copilot-text-wrap">
                <div class="copilot-name">Copilot ${copilot.name}</div>
                <p class="copilot-msg" style="font-size:0.84rem;">
                  ${allDone ? 'All 7 Beacons lit! Replay any world anytime!' : `Next up: ${recommended.title}!`}
                </p>
              </div>
            </div>

            <button type="button" class="btn btn-go" id="map-launch-btn" style="font-size:1.12rem; padding:12px 24px;" ${sel.unlocked ? '' : 'disabled'}>
              ${sel.unlocked ? `🚀 ${sel.btn}` : '🔒 Locked'}
            </button>
          </section>
        </main>
      </div>
    `;

    G.bindTopBar(root);

    root.querySelectorAll('[data-node]').forEach(node => {
      const id = node.getAttribute('data-node');
      const st = stops.find(s => s.id === id);
      if (!st || !st.unlocked) return;
      const activate = () => {
        if (selectedId === id) {
          G.Audio.snap();
          G.navigate(id);
        } else {
          G.Audio.tap();
          selectedId = id;
          render();
        }
      };
      node.addEventListener('click', activate);
      node.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); }
      });
    });

    root.querySelector('#map-launch-btn').addEventListener('click', () => {
      if (!sel.unlocked) return;
      G.Audio.snap();
      G.navigate(sel.id);
    });
  }

  render();
};
