// ============================================================
// Handcrafted PBS-Storybook SVG Art Generators
// Bear, Rory, Customizable Rocket, Planets, & Aliens
// ============================================================

window.G = window.G || {};

G.Art = {
  // Friendly rounded PBS-style astronaut portrait/character (Bear or Rory)
  astronautSVG(pilotId, opts = {}) {
    const p = G.PILOTS[pilotId];
    const size = opts.size || 120;
    const mood = opts.mood || 'happy'; // happy | cheer | amazed
    const fullBody = Boolean(opts.fullBody);
    const vb = fullBody ? '0 0 140 175' : '0 0 120 120';

    const mouth = mood === 'cheer'
      ? '<path d="M51 64 Q60 76 69 64 Z" fill="#D94E4E" stroke="#472B1C" stroke-width="2.2" stroke-linejoin="round"/>'
      : mood === 'amazed'
        ? '<ellipse cx="60" cy="67" rx="5.5" ry="6.5" fill="#D94E4E" stroke="#472B1C" stroke-width="2.2"/>'
        : '<path d="M51 64 Q60 72 69 64" fill="none" stroke="#472B1C" stroke-width="2.8" stroke-linecap="round"/>';

    const hairSVG = pilotId === 'bear'
      ? `<path d="M38 47 C38 30 50 24 62 25 C75 26 83 34 82 47 C77 41 70 38 61 39 C51 39 44 42 38 47 Z" fill="${p.hair}"/>
         <path d="M55 26 Q60 19 66 25" fill="${p.hair}"/>`
      : `<path d="M39 48 C39 33 49 26 61 27 C74 28 81 36 81 48 C76 43 68 40 60 40 C51 40 44 43 39 48 Z" fill="${p.hair}"/>
         <path d="M47 29 Q54 21 60 28 Q66 22 72 30" fill="${p.hair}"/>`;

    const chestPatch = pilotId === 'bear'
      ? `<circle cx="70" cy="116" r="10" fill="#FFFDF5" stroke="#2D6A9F" stroke-width="2"/>
         <text x="70" y="120" text-anchor="middle" font-size="11" font-weight="800" fill="#2D6A9F">♪</text>`
      : pilotId === 'guest'
        ? `<circle cx="70" cy="116" r="10" fill="#FFD166" stroke="#264653" stroke-width="2"/>
           <text x="70" y="120" text-anchor="middle" font-size="12" font-weight="900" fill="#264653">★</text>`
        : `<rect x="58" y="106" width="24" height="20" rx="6" fill="#0B4F9C" stroke="#F4C430" stroke-width="2"/>
           <text x="70" y="120" text-anchor="middle" font-size="11" font-weight="900" fill="#F4C430">19</text>`;

    const bodySVG = fullBody ? `
      <g transform="translate(10,0)">
        <!-- Backpack -->
        <rect x="24" y="96" width="72" height="44" rx="16" fill="${p.suitTrim}" stroke="#2B241D" stroke-width="3"/>
        <!-- Legs & Boots -->
        <rect x="37" y="136" width="18" height="24" rx="8" fill="${p.suitPrimary}" stroke="#2B241D" stroke-width="3"/>
        <rect x="65" y="136" width="18" height="24" rx="8" fill="${p.suitPrimary}" stroke="#2B241D" stroke-width="3"/>
        <rect x="34" y="152" width="24" height="14" rx="7" fill="${p.suitTrim}" stroke="#2B241D" stroke-width="3"/>
        <rect x="62" y="152" width="24" height="14" rx="7" fill="${p.suitTrim}" stroke="#2B241D" stroke-width="3"/>
        <!-- Torso -->
        <rect x="32" y="93" width="56" height="50" rx="18" fill="${p.suitPrimary}" stroke="#2B241D" stroke-width="3"/>
        ${pilotId === 'rory' ? `<rect x="44" y="95" width="10" height="46" fill="#0B4F9C" opacity="0.85"/><rect x="66" y="95" width="10" height="46" fill="#0B4F9C" opacity="0.85"/>` : `<path d="M35 128 H85" stroke="#FFF0A6" stroke-width="6"/>`}
        <!-- Belt -->
        <rect x="31" y="128" width="58" height="10" rx="5" fill="${p.suitTrim}" stroke="#2B241D" stroke-width="2.5"/>
        <rect x="54" y="126" width="12" height="14" rx="4" fill="#FFD166" stroke="#2B241D" stroke-width="2"/>
        <!-- Arms -->
        <path d="M33 105 Q16 112 18 128" fill="none" stroke="${p.suitPrimary}" stroke-width="14" stroke-linecap="round"/>
        <path d="M33 105 Q16 112 18 128" fill="none" stroke="#2B241D" stroke-width="3" stroke-linecap="round"/>
        <circle cx="18" cy="129" r="8" fill="${p.suitTrim}" stroke="#2B241D" stroke-width="2.5"/>
        <path d="M87 105 Q106 96 108 82" fill="none" stroke="${p.suitPrimary}" stroke-width="14" stroke-linecap="round"/>
        <path d="M87 105 Q106 96 108 82" fill="none" stroke="#2B241D" stroke-width="3" stroke-linecap="round"/>
        <circle cx="108" cy="80" r="8" fill="${p.suitTrim}" stroke="#2B241D" stroke-width="2.5"/>
        ${chestPatch}
      </g>` : `
      <!-- Shoulders for portrait -->
      <path d="M22 118 C24 93 40 86 60 86 C80 86 96 93 98 118 Z" fill="${p.suitPrimary}" stroke="#2B241D" stroke-width="3"/>
      ${pilotId === 'rory' ? `<rect x="44" y="88" width="9" height="30" fill="#0B4F9C" opacity="0.85"/><rect x="67" y="88" width="9" height="30" fill="#0B4F9C" opacity="0.85"/>` : `<path d="M30 105 Q60 112 90 105" fill="none" stroke="#FFF0A6" stroke-width="5"/>`}
      <rect x="42" y="84" width="36" height="10" rx="5" fill="${p.suitTrim}" stroke="#2B241D" stroke-width="2.5"/>
    `;

    const headTransform = fullBody ? 'transform="translate(10,6)"' : '';

    return `<svg viewBox="${vb}" width="${size}" height="${fullBody ? Math.round(size * 1.25) : size}" aria-hidden="true" class="astro-svg">
      ${bodySVG}
      <g ${headTransform}>
        <!-- Helmet Outer Ring -->
        <circle cx="60" cy="54" r="36" fill="#FAF6EE" stroke="#2B241D" stroke-width="3.2"/>
        <!-- Helmet Ear Comms -->
        <rect x="20" y="45" width="9" height="18" rx="4.5" fill="${p.suitPrimary}" stroke="#2B241D" stroke-width="2.5"/>
        <rect x="91" y="45" width="9" height="18" rx="4.5" fill="${p.suitPrimary}" stroke="#2B241D" stroke-width="2.5"/>
        <!-- Visor Interior -->
        <circle cx="60" cy="54" r="29" fill="#DCEFF8" stroke="#2B241D" stroke-width="2.5"/>
        <!-- Face -->
        <circle cx="60" cy="56" r="22" fill="${p.skin}"/>
        ${hairSVG}
        <!-- Eyes -->
        <circle cx="51" cy="54" r="3.4" fill="#2B241D"/>
        <circle cx="69" cy="54" r="3.4" fill="#2B241D"/>
        <circle cx="52.2" cy="52.8" r="1.2" fill="#FFF"/>
        <circle cx="70.2" cy="52.8" r="1.2" fill="#FFF"/>
        <!-- Rosy Cheeks -->
        <ellipse cx="44" cy="60" rx="4.2" ry="2.6" fill="#F28C8C" opacity="0.55"/>
        <ellipse cx="76" cy="60" rx="4.2" ry="2.6" fill="#F28C8C" opacity="0.55"/>
        ${mouth}
        <!-- Glass Shine -->
        <path d="M40 36 Q48 28 60 28" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity="0.72"/>
        <circle cx="36" cy="43" r="2.2" fill="#FFFFFF" opacity="0.72"/>
      </g>
    </svg>`;
  },

  // Customizable Rocket SVG used in Hangar, Title Cards, and Map!
  rocketSVG(rocket, opts = {}) {
    const size = opts.size || 220;
    const flames = opts.flames !== false;
    const paint = G.getPaint(rocket.paint);
    const sticker = G.getSticker(rocket.sticker);
    const cMain = paint.hex;
    const cTrim = paint.trim;

    // Nose cone variants
    let noseSVG = '';
    if (rocket.nose === 'nose-dome') {
      noseSVG = `<path d="M68 82 C68 38 132 38 132 82 Z" fill="${cTrim}" stroke="#2B241D" stroke-width="3.5"/>
                 <ellipse cx="92" cy="58" rx="8" ry="13" fill="#FFF" opacity="0.28" transform="rotate(-18 92 58)"/>`;
    } else if (rocket.nose === 'nose-shark') {
      noseSVG = `<path d="M68 82 C72 44 92 22 106 16 C112 32 128 52 132 82 Z" fill="#4682A9" stroke="#2B241D" stroke-width="3.5"/>
                 <path d="M77 68 L84 62 L90 68 L97 62 L103 68 L110 62 L117 68 L123 64" fill="none" stroke="#FFFDF8" stroke-width="3" stroke-linecap="round"/>
                 <circle cx="92" cy="51" r="4" fill="#2B241D"/><circle cx="93" cy="50" r="1.4" fill="#FFF"/>`;
    } else if (rocket.nose === 'nose-crown') {
      noseSVG = `<path d="M68 82 Q100 32 132 82 Z" fill="${cTrim}" stroke="#2B241D" stroke-width="3.5"/>
                 <path d="M78 44 L86 24 L100 36 L114 24 L122 44 Z" fill="#F9C74F" stroke="#2B241D" stroke-width="3" stroke-linejoin="round"/>
                 <circle cx="100" cy="38" r="3.5" fill="#E63946"/>`;
    } else {
      noseSVG = `<path d="M68 82 Q100 18 132 82 Z" fill="${cTrim}" stroke="#2B241D" stroke-width="3.5"/>
                 <path d="M88 55 Q95 36 100 30" fill="none" stroke="#FFF" stroke-width="3.5" stroke-linecap="round" opacity="0.45"/>`;
    }

    // Wings variants
    let wingsSVG = '';
    if (rocket.wings === 'wings-lightning') {
      wingsSVG = `
        <path d="M68 145 L24 176 L46 182 L30 206 L72 192 Z" fill="#F9C74F" stroke="#2B241D" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M132 145 L176 176 L154 182 L170 206 L128 192 Z" fill="#F9C74F" stroke="#2B241D" stroke-width="3.5" stroke-linejoin="round"/>`;
    } else if (rocket.wings === 'wings-guitar') {
      wingsSVG = `
        <path d="M68 140 C38 138 22 162 34 180 C24 192 42 212 72 194 Z" fill="#E76F51" stroke="#2B241D" stroke-width="3.5"/>
        <circle cx="48" cy="176" r="6" fill="#2B241D"/>
        <path d="M132 140 C162 138 178 162 166 180 C176 192 158 212 128 194 Z" fill="#E76F51" stroke="#2B241D" stroke-width="3.5"/>
        <circle cx="152" cy="176" r="6" fill="#2B241D"/>`;
    } else {
      wingsSVG = `
        <path d="M68 142 C42 152 32 178 36 202 C50 194 60 192 70 192 Z" fill="${cTrim}" stroke="#2B241D" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M132 142 C158 152 168 178 164 202 C150 194 140 192 130 192 Z" fill="${cTrim}" stroke="#2B241D" stroke-width="3.5" stroke-linejoin="round"/>`;
    }

    // Body decor variants
    let bodyDecor = '';
    if (rocket.body === 'body-stripe') {
      bodyDecor = `
        <rect x="78" y="82" width="12" height="114" fill="#0B4F9C" opacity="0.88"/>
        <rect x="110" y="82" width="12" height="114" fill="#0B4F9C" opacity="0.88"/>`;
    } else if (rocket.body === 'body-studio') {
      bodyDecor = `
        <circle cx="80" cy="168" r="7" fill="#FF6B6B" opacity="0.85"/>
        <circle cx="122" cy="160" r="6" fill="#4ECDC4" opacity="0.85"/>
        <circle cx="94" cy="182" r="5" fill="#FFE66D" opacity="0.9"/>`;
    } else if (rocket.body === 'body-mega') {
      bodyDecor = `
        <rect x="65" y="80" width="70" height="118" rx="22" fill="none" stroke="#5CE1E6" stroke-width="4" stroke-dasharray="9 6"/>`;
    }

    // Blaster mounted on nose/side
    let blasterSVG = '';
    if (rocket.blaster === 'blast-spread') {
      blasterSVG = `
        <rect x="52" y="106" width="14" height="22" rx="6" fill="#5CE1E6" stroke="#2B241D" stroke-width="3"/>
        <rect x="134" y="106" width="14" height="22" rx="6" fill="#5CE1E6" stroke="#2B241D" stroke-width="3"/>
        <circle cx="59" cy="105" r="5" fill="#FFF"/>
        <circle cx="141" cy="105" r="5" fill="#FFF"/>`;
    } else if (rocket.blaster === 'blast-note') {
      blasterSVG = `
        <rect x="55" y="114" width="12" height="18" rx="5" fill="#F9C74F" stroke="#2B241D" stroke-width="2.5"/>
        <rect x="133" y="114" width="12" height="18" rx="5" fill="#F9C74F" stroke="#2B241D" stroke-width="2.5"/>`;
    } else {
      blasterSVG = `
        <circle cx="61" cy="122" r="7" fill="#7BDFF2" stroke="#2B241D" stroke-width="2.5"/>
        <circle cx="139" cy="122" r="7" fill="#7BDFF2" stroke="#2B241D" stroke-width="2.5"/>`;
    }

    // Boosters + flames
    let boostersSVG = '';
    const flameColors = rocket.boosters === 'boost-rainbow'
      ? ['#FF595E', '#FFCA3A', '#8AC926', '#1982C4']
      : rocket.boosters === 'boost-turbo'
        ? ['#5CE1E6', '#FFF066', '#FF6B6B']
        : ['#FF7B29', '#FFD166'];

    if (rocket.boosters === 'boost-turbo') {
      boostersSVG = `
        <rect x="66" y="194" width="22" height="18" rx="6" fill="#3D405B" stroke="#2B241D" stroke-width="3"/>
        <rect x="89" y="196" width="22" height="20" rx="6" fill="#3D405B" stroke="#2B241D" stroke-width="3"/>
        <rect x="112" y="194" width="22" height="18" rx="6" fill="#3D405B" stroke="#2B241D" stroke-width="3"/>`;
    } else {
      boostersSVG = `
        <rect x="73" y="194" width="22" height="16" rx="6" fill="#4A4E69" stroke="#2B241D" stroke-width="3"/>
        <rect x="105" y="194" width="22" height="16" rx="6" fill="#4A4E69" stroke="#2B241D" stroke-width="3"/>`;
    }

    const flameSVG = flames ? `
      <g class="rocket-flame">
        <path d="M77 212 Q100 256 123 212 Z" fill="${flameColors[0]}" opacity="0.92"/>
        <path d="M85 212 Q100 242 115 212 Z" fill="${flameColors[1]}" opacity="0.95"/>
        ${flameColors[2] ? `<path d="M92 212 Q100 230 108 212 Z" fill="${flameColors[2]}"/>` : ''}
      </g>` : '';

    const stickerBadge = sticker.id === 'star19'
      ? `<circle cx="100" cy="168" r="16" fill="#0B4F9C" stroke="#F4C430" stroke-width="3"/>
         <text x="100" y="174" text-anchor="middle" font-size="14" font-weight="900" fill="#F4C430">19</text>`
      : `<circle cx="100" cy="168" r="16" fill="#FFFDF7" stroke="#2B241D" stroke-width="2.5"/>
         <text x="100" y="175" text-anchor="middle" font-size="18">${sticker.emoji}</text>`;

    return `<svg viewBox="0 0 200 260" width="${size}" height="${Math.round(size * 1.3)}" aria-hidden="true" class="rocket-svg">
      ${flameSVG}
      ${wingsSVG}
      ${boostersSVG}
      ${blasterSVG}
      <!-- Rocket Main Hull -->
      <path d="M68 82 H132 V186 C132 195 124 200 116 200 H84 C76 200 68 195 68 186 Z" fill="${cMain}" stroke="#2B241D" stroke-width="3.5"/>
      ${bodyDecor}
      <!-- Hull Gloss -->
      <path d="M76 92 V184" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity="0.3"/>
      ${noseSVG}
      <!-- Cockpit Window -->
      <circle cx="100" cy="118" r="22" fill="#8CD7F5" stroke="#2B241D" stroke-width="3.5"/>
      <circle cx="100" cy="118" r="17" fill="#C4EEFF"/>
      <path d="M90 108 Q96 102 104 103" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity="0.85"/>
      ${stickerBadge}
    </svg>`;
  },

  // Cute storybook Moon-Pebble Alien
  moonPebbleSVG(color = '#B8B5E8', size = 64, jumping = false) {
    return `<svg viewBox="0 0 80 80" width="${size}" height="${size}" aria-hidden="true" class="${jumping ? 'pebble-jump' : ''}">
      <line x1="30" y1="22" x2="24" y2="10" stroke="#3D3554" stroke-width="3" stroke-linecap="round"/>
      <circle cx="23" cy="9" r="4.5" fill="#FFE066" stroke="#3D3554" stroke-width="2"/>
      <line x1="50" y1="22" x2="56" y2="10" stroke="#3D3554" stroke-width="3" stroke-linecap="round"/>
      <circle cx="57" cy="9" r="4.5" fill="#FFE066" stroke="#3D3554" stroke-width="2"/>
      <ellipse cx="40" cy="48" rx="26" ry="22" fill="${color}" stroke="#3D3554" stroke-width="3"/>
      <ellipse cx="32" cy="40" rx="6" ry="3.5" fill="#FFF" opacity="0.35" transform="rotate(-15 32 40)"/>
      <circle cx="31" cy="47" r="4.2" fill="#2B241D"/><circle cx="32.2" cy="45.8" r="1.4" fill="#FFF"/>
      <circle cx="49" cy="47" r="4.2" fill="#2B241D"/><circle cx="50.2" cy="45.8" r="1.4" fill="#FFF"/>
      <path d="M35 56 Q40 62 45 56" fill="none" stroke="#2B241D" stroke-width="2.6" stroke-linecap="round"/>
      <ellipse cx="24" cy="53" rx="4" ry="2.2" fill="#F28C8C" opacity="0.5"/>
      <ellipse cx="56" cy="53" rx="4" ry="2.2" fill="#F28C8C" opacity="0.5"/>
    </svg>`;
  },

  // Sleepy / Awake Mars Rover "Beep"
  beepRoverSVG(awake = false, size = 110) {
    return `<svg viewBox="0 0 130 110" width="${size}" height="${Math.round(size * 0.85)}" aria-hidden="true">
      <!-- Solar Panel on back -->
      <rect x="20" y="34" width="44" height="14" rx="4" fill="${awake ? '#FFD166' : '#4E6E8E'}" stroke="#2B241D" stroke-width="3"/>
      <line x1="34" y1="34" x2="34" y2="48" stroke="#2B241D" stroke-width="2"/>
      <line x1="48" y1="34" x2="48" y2="48" stroke="#2B241D" stroke-width="2"/>
      <!-- Body -->
      <rect x="18" y="46" width="84" height="36" rx="14" fill="#F6F1E3" stroke="#2B241D" stroke-width="3.2"/>
      <rect x="26" y="54" width="68" height="12" rx="6" fill="#EE6C4D"/>
      <!-- Neck & Head -->
      <rect x="78" y="22" width="10" height="26" rx="4" fill="#98A6B8" stroke="#2B241D" stroke-width="2.8"/>
      <rect x="64" y="10" width="46" height="28" rx="10" fill="#2F3E46" stroke="#2B241D" stroke-width="3"/>
      <!-- LED Eyes -->
      ${awake
        ? `<circle cx="78" cy="24" r="5.5" fill="#7BF1A8"/><circle cx="96" cy="24" r="5.5" fill="#7BF1A8"/>
           <path d="M81 32 Q87 36 93 32" fill="none" stroke="#7BF1A8" stroke-width="2.5" stroke-linecap="round"/>`
        : `<line x1="73" y1="24" x2="83" y2="24" stroke="#FFADAD" stroke-width="3" stroke-linecap="round"/>
           <line x1="91" y1="24" x2="101" y2="24" stroke="#FFADAD" stroke-width="3" stroke-linecap="round"/>
           <text x="112" y="14" font-size="13" font-weight="800" fill="#FFF3D6">zZ</text>`}
      <!-- Wheels -->
      <circle cx="34" cy="86" r="13" fill="#4A4E69" stroke="#2B241D" stroke-width="3"/><circle cx="34" cy="86" r="5" fill="#E0E1DD"/>
      <circle cx="62" cy="86" r="13" fill="#4A4E69" stroke="#2B241D" stroke-width="3"/><circle cx="62" cy="86" r="5" fill="#E0E1DD"/>
      <circle cx="90" cy="86" r="13" fill="#4A4E69" stroke="#2B241D" stroke-width="3"/><circle cx="90" cy="86" r="5" fill="#E0E1DD"/>
    </svg>`;
  }
};
