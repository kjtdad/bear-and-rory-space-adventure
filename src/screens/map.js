// ============================================================
// Screen 3: Illustrated 3-Sector Zero-Scroll Solar System Map
// Full Sun-to-Oort Tour: 21 Stops, 12 Beacons!
//   Sector 1: Earth Hangar -> Moon Training -> Warp to Sun -> Mercury
//   Sector 2: Venus -> Earth Gravity Slingshot -> Mars -> Belt -> Europa
//   Sector 3: Saturn -> Uranus -> Neptune -> Kuiper & Pluto -> Oort Cloud
// ============================================================

window.G = window.G || {};
G.Screens = G.Screens || {};

G.Screens.map = function (root) {
  const pilot = G.getPilot();
  const copilot = G.getCopilot();
  const slot = G.getSlot();

  // Preserve compatibility for existing saves that already reached Mars
  const unlockedMarsRoute = Boolean(slot.completed.venus || slot.completed.flight2 || slot.completed.mars);

  const allStops = [
    // Sector 1: Training & Inner Sun (6 spacious nodes)
    { sector: 0, id: 'hangar',      x: 115, y: 120, r: 34, emoji: '🌍', title: 'Earth Hangar',    type: 'Workshop',         typeClass: 'story',  color: '#5BB6E5', desc: 'Customize & upgrade your rocket!',                       unlocked: true,                        done: slot.completed.hangar,      btn: 'Visit Hangar' },
    { sector: 0, id: 'flight1',     x: 340, y: 88,  r: 28, emoji: '🛸', title: 'Training → Moon', type: 'Blaster Warm-Up',  typeClass: 'arcade', color: '#4CC9F0', desc: 'Blast Photobomb UFO & collect bolts!',                   unlocked: slot.completed.hangar,       done: slot.completed.flight1,     btn: 'Blast Off!' },
    { sector: 0, id: 'moon',        x: 585, y: 112, r: 35, emoji: '🌙', title: 'Moon Training',   type: 'Training World',   typeClass: 'story',  color: '#B8B5E8', desc: '5-Crystal Choir + 4-Stage Slingshot Soccer & Sun Warp!', unlocked: slot.completed.flight1,      done: slot.completed.moon,        btn: 'Land on Moon!' },
    { sector: 0, id: 'sun',         x: 825, y: 165, r: 40, emoji: '☀️', title: 'The Sun',         type: 'Solar Outpost',    typeClass: 'story',  color: '#FFAE34', desc: 'Warp to the Sun! Memory Matrix + Plasma Slingshot!',     unlocked: slot.completed.moon,         done: slot.completed.sun,         btn: 'Warp to Sun!' },
    { sector: 0, id: 'flight_merc', x: 560, y: 292, r: 28, emoji: '🔥', title: 'Flares → Mercury',type: 'Solar Dodge!',     typeClass: 'arcade', color: '#FF7B54', desc: 'Weave past golden solar flares toward Mercury!',         unlocked: slot.completed.sun,          done: slot.completed.flight_merc, btn: 'Dodge Flares!' },
    { sector: 0, id: 'mercury',     x: 265, y: 298, r: 35, emoji: '🪨', title: 'Planet Mercury',  type: 'Story World',      typeClass: 'story',  color: '#ABA3BC', desc: 'Sun-Shadow Crater Hop + Crater Lights-Out Relay!',       unlocked: slot.completed.flight_merc,  done: slot.completed.mercury,     btn: 'Land on Mercury!' },

    // Sector 2: Venus, Earth Gravity Slingshot -> Rocky & Ice Worlds (7 spacious nodes)
    { sector: 1, id: 'flight_venus',x: 115, y: 118, r: 28, emoji: '☁️', title: 'Clouds → Venus',  type: 'Cloud-Ring Surf',  typeClass: 'arcade', color: '#F4C95D', desc: 'Surf golden cloud rings into Venus’s sky!',              unlocked: slot.completed.mercury,      done: slot.completed.flight_venus,btn: 'Fly to Venus!' },
    { sector: 1, id: 'venus',       x: 345, y: 92,  r: 36, emoji: '☁️', title: 'Planet Venus',    type: 'Story World',      typeClass: 'story',  color: '#E9B44C', desc: 'Alien Vault Codebreaker (Mastermind) + Wind Catcher!',   unlocked: slot.completed.flight_venus, done: slot.completed.venus,       btn: 'Land on Venus!' },
    { sector: 1, id: 'flight2',     x: 590, y: 112, r: 31, emoji: '🌍', title: 'Earth Slingshot', type: 'Gravity Assist!',  typeClass: 'arcade', color: '#52D18F', desc: 'Whip past Earth’s cheering Hangar straight to Mars!',    unlocked: unlockedMarsRoute,           done: slot.completed.flight2,     btn: 'Earth Slingshot!' },
    { sector: 1, id: 'mars',        x: 840, y: 155, r: 36, emoji: '🔴', title: 'Planet Mars',     type: 'Story World',      typeClass: 'story',  color: '#E76F51', desc: '4-Level Rover Rush Hour + Finger-Scrub Mural Class!',    unlocked: slot.completed.flight2,      done: slot.completed.mars,        btn: 'Land on Mars!' },
    { sector: 1, id: 'belt',        x: 690, y: 298, r: 32, emoji: '☄️', title: 'Asteroid Belt',   type: 'Pure Dodge!',      typeClass: 'arcade', color: '#F2B705', desc: 'Pure asteroid dodging + Captain Clank volley!',          unlocked: slot.completed.mars,         done: slot.completed.belt,        btn: 'Dodge Belt!' },
    { sector: 1, id: 'europa',      x: 445, y: 305, r: 36, emoji: '🧊', title: 'Europa (Jupiter)',type: 'Story World',      typeClass: 'story',  color: '#7BDFF2', desc: 'Ice Rink Puck Pass + 4-Level Thermal Pipe-Flow!',        unlocked: slot.completed.belt,         done: slot.completed.europa,      btn: 'Land on Europa!' },
    { sector: 1, id: 'flight4',     x: 195, y: 292, r: 28, emoji: '🎯', title: 'Comets → Saturn', type: 'Blaster Gallery',  typeClass: 'arcade', color: '#FF758F', desc: 'Blast rainbow Ice Comets & Groovy Disco-Bot!',           unlocked: slot.completed.europa,       done: slot.completed.flight4,     btn: 'Fly to Saturn!' },

    // Sector 3: Ringed Giant, Ice Giants & Deep Space Frontier (8 spacious nodes)
    { sector: 2, id: 'saturn',      x: 110, y: 122, r: 37, emoji: '🪐', title: 'Planet Saturn',   type: 'Story World',      typeClass: 'story',  color: '#F2C166', desc: '3-Stage Musical Ring Brick-Breaker (Arkanoid)!',         unlocked: slot.completed.flight4,      done: slot.completed.saturn,      btn: 'Land on Saturn!' },
    { sector: 2, id: 'flight5',     x: 320, y: 90,  r: 28, emoji: '🌀', title: 'Gusts → Uranus',  type: 'Wind Slalom',      typeClass: 'arcade', color: '#63D2FF', desc: 'Ride sideways wind gusts & boop Pinwheel UFO!',          unlocked: slot.completed.saturn,       done: slot.completed.flight5,     btn: 'Fly to Uranus!' },
    { sector: 2, id: 'uranus',      x: 535, y: 125, r: 35, emoji: '💠', title: 'Planet Uranus',   type: 'Story World',      typeClass: 'story',  color: '#72EFDD', desc: '360° Swipe Gravity Maze with Wormholes & Stars!',        unlocked: slot.completed.flight5,      done: slot.completed.uranus,      btn: 'Land on Uranus!' },
    { sector: 2, id: 'neptune',     x: 755, y: 105, r: 36, emoji: '🔵', title: 'Planet Neptune',  type: 'Story World',      typeClass: 'story',  color: '#4785E6', desc: 'Wind-Tunnel Turbine Physics + Falling Star Rhythm!',     unlocked: slot.completed.uranus,       done: slot.completed.neptune,     btn: 'Land on Neptune!' },
    { sector: 2, id: 'flight6',     x: 860, y: 245, r: 28, emoji: '🧊', title: 'Kuiper Dodge',    type: 'Pure Dodge!',      typeClass: 'arcade', color: '#9BF6FF', desc: 'Dodge frozen comet tails into the Kuiper Belt!',         unlocked: slot.completed.neptune,      done: slot.completed.flight6,     btn: 'Enter Kuiper!' },
    { sector: 2, id: 'kuiper',      x: 640, y: 308, r: 36, emoji: '💜', title: 'Kuiper & Pluto',  type: 'Story World',      typeClass: 'story',  color: '#A678DE', desc: 'Meteor Tracer + 12 & 16-Card Memory Championship!',      unlocked: slot.completed.flight6,      done: slot.completed.kuiper,      btn: 'Visit Pluto!' },
    { sector: 2, id: 'flight7',     x: 415, y: 315, r: 28, emoji: '🌟', title: 'Oort Star-Net',   type: 'Star-Catcher!',    typeClass: 'arcade', color: '#FFD166', desc: 'Catch glowing Wish-Comets with your Star-Net!',          unlocked: slot.completed.kuiper,       done: slot.completed.flight7,     btn: 'Catch Stars!' },
    { sector: 2, id: 'oort',        x: 185, y: 292, r: 38, emoji: '🌌', title: 'The Oort Cloud',  type: 'Grand Finale',     typeClass: 'story',  color: '#4A6FE3', desc: '5-Stage Gravity-Well Slingshot + Catch-the-Comet Quiz!', unlocked: slot.completed.flight7,      done: slot.completed.oort,        btn: 'Grand Finale!' }
  ];

  const recommended = allStops.find(s => s.unlocked && !s.done) || allStops[allStops.length - 1];
  let activeSector = recommended.sector;
  let selectedId = recommended.id;

  function render() {
    const sectorStops = allStops.filter(s => s.sector === activeSector);
    const sel = allStops.find(s => s.id === selectedId) || recommended;
    const pathD = sectorStops.map((s, idx) => `${idx === 0 ? 'M' : 'L'} ${s.x} ${s.y}`).join(' ');
    const allDone = G.countBeacons(slot) >= G.BEACON_KEYS.length;

    root.innerHTML = `
      <div class="screen-shell map-screen">
        ${G.renderTopBar('Solar System Map', { showHangar: true, allowCoopSwap: true })}
        <main class="map-stage">
          <div style="display:flex; align-items:center; justify-content:center; gap:8px; flex-wrap:wrap; flex-shrink:0;">
            <button type="button" class="btn ${activeSector === 0 ? 'btn-primary' : 'btn-soft'}" id="sector-btn-0" style="padding:6px 13px; font-size:0.84rem;">
              ☀️ 1. Moon → Sun &amp; Mercury ${recommended.sector === 0 && !allDone ? '★' : ''}
            </button>
            <button type="button" class="btn ${activeSector === 1 ? 'btn-primary' : 'btn-soft'}" id="sector-btn-1" style="padding:6px 13px; font-size:0.84rem;">
              🔴 2. Venus, Earth Slingshot → Europa ${recommended.sector === 1 && !allDone ? '★' : ''}
            </button>
            <button type="button" class="btn ${activeSector === 2 ? 'btn-primary' : 'btn-soft'}" id="sector-btn-2" style="padding:6px 13px; font-size:0.84rem;">
              🌌 3. Saturn → Kuiper &amp; Oort ${recommended.sector === 2 && !allDone ? '★' : ''}
            </button>
          </div>

          <div class="orbital-map-box">
            <svg class="orbital-svg" viewBox="0 0 980 390" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Interactive Solar System Map">
              ${Array.from({ length: 42 }, (_, i) => {
                const sx = (i * 157 + 29) % 960, sy = (i * 83 + 17) % 375;
                return `<circle cx="${sx}" cy="${sy}" r="${(i % 3) * 0.7 + 1}" fill="${i % 4 === 0 ? '#FFE066' : '#FFFBF2'}" opacity="0.65"/>`;
              }).join('')}

              <path d="${pathD}" fill="none" stroke="rgba(255, 224, 102, 0.42)" stroke-width="7" stroke-dasharray="10 10" stroke-linecap="round" stroke-linejoin="round"/>

              ${sectorStops.map(s => {
                const isSel = s.id === sel.id;
                const isRec = s.id === recommended.id && !s.done;
                return `
                  <g class="map-node-group ${s.unlocked ? '' : 'locked'}" data-node="${s.id}" id="map-node-${s.id}" tabindex="${s.unlocked ? '0' : '-1'}" role="button" aria-label="${s.title}${s.unlocked ? '' : ' (Locked)'}">
                    ${isSel ? `<circle cx="${s.x}" cy="${s.y}" r="${s.r + 11}" fill="none" stroke="#FFD166" stroke-width="5"/>` : ''}
                    ${isRec && !isSel ? `<circle cx="${s.x}" cy="${s.y}" r="${s.r + 8}" fill="none" stroke="#5CE1E6" stroke-width="3.5" stroke-dasharray="6 5"/>` : ''}
                    <circle cx="${s.x}" cy="${s.y}" r="${s.r}" fill="${s.unlocked ? s.color : '#69728A'}" stroke="#2B241D" stroke-width="4"/>
                    <text x="${s.x}" y="${s.y + 9}" text-anchor="middle" font-size="${s.r > 30 ? 29 : 21}">${s.unlocked ? s.emoji : '🔒'}</text>
                    ${s.done ? `<circle cx="${s.x + s.r * 0.72}" cy="${s.y - s.r * 0.72}" r="11" fill="#52D18F" stroke="#2B241D" stroke-width="2.5"/><text x="${s.x + s.r * 0.72}" y="${s.y - s.r * 0.72 + 4}" text-anchor="middle" font-size="12" font-weight="900" fill="#102B1D">✓</text>` : ''}
                    <rect x="${s.x - 67}" y="${s.y + s.r + 6}" width="134" height="23" rx="11.5" fill="${isSel ? '#FFD166' : 'rgba(255,251,242,0.94)'}" stroke="#2B241D" stroke-width="2"/>
                    <text x="${s.x}" y="${s.y + s.r + 22}" text-anchor="middle" font-size="11.5" font-weight="900" fill="#2B241D">${s.title}</text>
                  </g>
                `;
              }).join('')}
            </svg>
          </div>

          <section class="map-bottom-dock" aria-label="Selected mission details">
            <div class="dock-stop-info">
              <div class="dock-orb" style="background:${sel.color};">${sel.emoji}</div>
              <div style="min-width:0;">
                <span class="dock-badge ${sel.typeClass}">${sel.type}${sel.done ? ' • ✓ Cleared' : ''}</span>
                <h1 style="font-size:1.2rem; font-weight:900;">${sel.title}</h1>
                <p style="font-size:0.88rem; font-weight:700; color:var(--ink-soft);">${sel.desc}</p>
              </div>
            </div>

            <div class="copilot-bar" style="box-shadow:none; background:#FFF9E6; max-width:340px;">
              ${G.Art.astronautSVG(copilot.id, { size: 42, mood: allDone ? 'cheer' : 'happy' })}
              <div class="copilot-text-wrap">
                <div class="copilot-name">${slot.isCoop ? `🤝 Capt. ${pilot.name}’s Turn!` : `Copilot ${copilot.name}`}</div>
                <p class="copilot-msg" style="font-size:0.82rem;">
                  ${allDone ? 'All 12 Beacons lit! Replay any planet for fresh puzzles!' : (slot.turnBanner || `Next up: ${recommended.title}!`)}
                </p>
              </div>
            </div>

            <button type="button" class="btn btn-go" id="map-launch-btn" style="font-size:1.08rem; padding:11px 22px;" ${sel.unlocked ? '' : 'disabled'}>
              ${sel.unlocked ? `🚀 ${sel.btn}` : '🔒 Locked'}
            </button>
          </section>
        </main>
      </div>
    `;

    G.bindTopBar(root);

    [0, 1, 2].forEach(secIdx => {
      root.querySelector(`#sector-btn-${secIdx}`).addEventListener('click', () => {
        G.Audio.tap(); activeSector = secIdx;
        const first = allStops.find(s => s.sector === secIdx && s.unlocked && !s.done) || allStops.find(s => s.sector === secIdx);
        selectedId = first.id; render();
      });
    });

    root.querySelectorAll('[data-node]').forEach(node => {
      const id = node.getAttribute('data-node');
      const st = allStops.find(s => s.id === id);
      if (!st || !st.unlocked) return;
      const activate = () => {
        if (selectedId === id) { G.Audio.snap(); G.navigate(id); }
        else { G.Audio.tap(); selectedId = id; render(); }
      };
      node.addEventListener('click', activate);
      node.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); } });
    });

    root.querySelector('#map-launch-btn').addEventListener('click', () => {
      if (!sel.unlocked) return;
      G.Audio.snap();
      slot.turnBanner = '';
      G.navigate(sel.id);
    });
  }

  render();
};
