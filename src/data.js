// ============================================================
// Bear & Rory's Solar System Adventure — Game Data & Save Slots
// ============================================================

window.G = window.G || {};

G.STORAGE_KEY = 'bear_rory_solar_adventure_v1';

G.PILOTS = {
  bear: {
    id: 'bear',
    name: 'Bear',
    age: 9,
    copilotId: 'rory',
    suitPrimary: '#F6BD16',
    suitSecondary: '#FFF0A6',
    suitTrim: '#2D6A9F',
    accent: '#D98A00',
    helmetGlow: '#FFE680',
    skin: '#F3C69F',
    hair: '#5A3A22',
    badgeIcon: '🎵🎨',
    tagline: 'Music & Art Explorer',
    missionNote: 'Bringing music and color to the stars!',
    defaultRocketName: "Bear's Star Cruiser",
    rocketNameChoices: [
      "Bear's Star Cruiser",
      'The Golden Melody',
      'Super Sketch Ship',
      'Yellow Comet 9',
      'Solar Symphony'
    ],
    defaultPaint: 'sunny-gold',
    defaultSticker: 'music',
    copilotLines: {
      hangarWelcome: "Hey Bear! Let's build an awesome rocket! Tap any part to snap it on!",
      hangarPart: [
        "Whoa Bear, that looks super fast!",
        "Ooh, great pick! Let's test it in space!",
        "My brother builds the coolest rockets!",
        "Nice!! Can we put a soccer sticker on it too?"
      ],
      hangarLaunch: "Flip all 3 switches, Captain Bear! Ready for liftoff!",
      mapIntro: "Where to next, Captain Bear? Tap a glowing mission!",
      flight1Start: "Slide to steer, Bear! Boop that goofy UFO!",
      flight1Win: "Haha! That UFO got dizzy! Moon landing time!",
      flight2Start: "Surf the gold solar wind, Bear! Watch out for jelly blobs!",
      flight2Win: "Awesome flying, Bear! Mars is right ahead!",
      beltStart: "Whoa, the Asteroid Belt! Blast those shiny gold rocks!",
      beltBoss: "It's Captain Clank! Volley his glowing orb right back at him!",
      beltWin: "WHAT A GOAL!! We beat the Asteroid Belt, Bear!!",
      moonHint1: "Listen close, Bear! Tap 'Hear Again' anytime to replay the tune!",
      moonHint2: "Drag back on the Moon-Orb to aim a high floaty curve into the goal!",
      marsHint1: "Tap the shiny mirror dishes to turn the sunbeam toward Beep!",
      marsHint2: "Read the Mission Card! Mix two paints in the bowl to make new colors!"
    }
  },
  rory: {
    id: 'rory',
    name: 'Rory',
    age: 7,
    copilotId: 'bear',
    suitPrimary: '#D62839',
    suitSecondary: '#FFD6DC',
    suitTrim: '#0B4F9C',
    suitGold: '#F4C430',
    accent: '#A81C2A',
    helmetGlow: '#FF9EAA',
    skin: '#F3C69F',
    hair: '#6B4423',
    badgeIcon: '⚽ #19',
    tagline: 'Soccer Star & Clue Reader',
    missionNote: 'Scoring cosmic goals & reading space clues!',
    defaultRocketName: "Rory's Goal Rocket",
    rocketNameChoices: [
      "Rory's Goal Rocket",
      'Barça Blaster #19',
      'Red Comet Striker',
      'Super Reader Ship',
      'Cosmic Kickoff'
    ],
    defaultPaint: 'barca-red',
    defaultSticker: 'star19',
    copilotLines: {
      hangarWelcome: "Awesome, Rory! You're Captain! Let's build our rocket together!",
      hangarPart: [
        "Whoa Rory, that looks like a champion's rocket!",
        "Cool choice! Adding my artistic approval!",
        "Ooh, slick! That's #19 style right there!",
        "Nice pick, Rory! Ready to paint the galaxy!"
      ],
      hangarLaunch: "Flip all 3 launch switches, Captain Rory! 3... 2... 1...",
      mapIntro: "You're the Captain, Rory! Tap the next glowing stop!",
      flight1Start: "Drag your rocket, Rory! Watch out for that silly UFO!",
      flight1Win: "Great flying, Rory! Touchdown on the Moon!",
      flight2Start: "Catch the gold speed streams, Rory! Pop those slime bubbles!",
      flight2Win: "Woohoo! We made it to the Red Planet, Rory!",
      beltStart: "Asteroid Belt time! Let's blast space rocks for gold bolts!",
      beltBoss: "Captain Clank is throwing a space ball! Volley it like Lamine Yamal!",
      beltWin: "GOLAZO!! Top corner victory, Captain Rory!!",
      moonHint1: "Match the glowing crystal colors and notes! Tap 'Hear Again' if you want!",
      moonHint2: "Curve it just like Lamine! Pull back on the ball and aim for the goal!",
      marsHint1: "Tap the silver mirrors to bounce the sunlight right onto Beep's back!",
      marsHint2: "Check the Mission Card, Rory! Mix two colors in the bowl, then tap the wall!"
    }
  }
};

G.PARTS = {
  nose: [
    { id: 'nose-classic', name: 'Classic Cone', icon: '🔺', unlockedByDefault: true, stat: 'Balanced', color: '#E85D4A' },
    { id: 'nose-dome', name: 'Bubble Dome', icon: '🫧', unlockedByDefault: true, stat: 'Cozy View', color: '#45A5D5' },
    { id: 'nose-shark', name: 'Shark Fin', icon: '🦈', cost: 25, stat: 'Zippy!', color: '#3C7A9E' },
    { id: 'nose-crown', name: 'Star Crown', icon: '👑', cost: 40, stat: 'Sparkly!', color: '#F2B705' }
  ],
  body: [
    { id: 'body-explorer', name: 'Explorer Hull', icon: '🚀', unlockedByDefault: true, stat: 'Sturdy' },
    { id: 'body-stripe', name: 'Barça Stripes', icon: '🔴', unlockedByDefault: true, stat: 'Team #19!' },
    { id: 'body-studio', name: 'Art Studio Pod', icon: '🎨', unlockedByDefault: true, stat: 'Creative!' },
    { id: 'body-mega', name: 'Mega Shield Hull', icon: '🛡️', unlockMission: 'belt', stat: '+2 Shields!' }
  ],
  wings: [
    { id: 'wings-classic', name: 'Swept Fins', icon: '✈️', unlockedByDefault: true, stat: 'Smooth' },
    { id: 'wings-lightning', name: 'Bolt Wings', icon: '⚡', unlockedByDefault: true, stat: 'Agile' },
    { id: 'wings-guitar', name: 'Rockin’ Wings', icon: '🎸', cost: 30, stat: 'Groovy!' }
  ],
  boosters: [
    { id: 'boost-dual', name: 'Twin Thrusters', icon: '🔥', unlockedByDefault: true, stat: 'Reliable' },
    { id: 'boost-rainbow', name: 'Paint Trail', icon: '🌈', cost: 20, stat: 'Colorful!' },
    { id: 'boost-turbo', name: 'Moon Turbos', icon: '💫', unlockMission: 'moon', stat: 'Super Speed!' }
  ],
  blaster: [
    { id: 'blast-bubble', name: 'Bubble Zapper', icon: '🫧', unlockedByDefault: true, stat: 'Pop! Pop!' },
    { id: 'blast-note', name: 'Note Blaster', icon: '🎵', cost: 25, stat: 'Musical!' },
    { id: 'blast-spread', name: 'Triple Spread', icon: '✨', unlockMission: 'mars', stat: '3-Way Blast!' }
  ],
  paint: [
    { id: 'sunny-gold', name: 'Sunny Yellow', hex: '#F6BD16', trim: '#2E6FA3', unlockedByDefault: true },
    { id: 'barca-red', name: 'Barça Red & Blue', hex: '#D62839', trim: '#0B4F9C', unlockedByDefault: true },
    { id: 'sky-teal', name: 'Ocean Teal', hex: '#2A9D8F', trim: '#F4A261', unlockedByDefault: true },
    { id: 'berry-pop', name: 'Cosmic Berry', hex: '#C84B8A', trim: '#FFD166', cost: 15 },
    { id: 'mint-star', name: 'Mint Comet', hex: '#4CC38A', trim: '#2B59C3', cost: 15 },
    { id: 'cloud-nasa', name: 'Classic White', hex: '#F5F2EA', trim: '#E63946', unlockedByDefault: true }
  ],
  sticker: [
    { id: 'music', name: 'Music Note', emoji: '🎵', unlockedByDefault: true },
    { id: 'brush', name: 'Paintbrush', emoji: '🎨', unlockedByDefault: true },
    { id: 'soccer', name: 'Soccer Ball', emoji: '⚽', unlockedByDefault: true },
    { id: 'star19', name: 'Champion #19', emoji: '19', unlockedByDefault: true },
    { id: 'moon-music', name: 'Moon Choir', emoji: '🌙', unlockMission: 'moon' },
    { id: 'mars-paint', name: 'Mars Mural', emoji: '🖌️', unlockMission: 'mars' },
    { id: 'belt-trophy', name: 'Golden Goal', emoji: '🏆', unlockMission: 'belt' }
  ]
};

G.FACTS = {
  earth: {
    id: 'earth',
    title: 'Earth — Our Home Base',
    badge: '🌍',
    color: '#3B9AC6',
    headline: 'A Rocket Needs Speed!',
    fact: 'To blast off from Earth into space, a real rocket zooms faster than 25,000 miles per hour — more than 30 times faster than a jet airplane!'
  },
  moon: {
    id: 'moon',
    title: 'The Moon — Bouncy Gravity',
    badge: '🌙',
    color: '#7B74B8',
    headline: 'Super High Soccer Kicks!',
    fact: 'Gravity on the Moon is 6 times weaker than on Earth. If Rory kicked a soccer ball on the Moon, it would soar 6 times farther in slow motion!'
  },
  mars: {
    id: 'mars',
    title: 'Mars — The Dusty Red Planet',
    badge: '🔴',
    color: '#D96B43',
    headline: 'Iron Rust Makes Mars Red!',
    fact: 'Mars looks rusty red because its dust is packed with iron — and it is home to Olympus Mons, a volcano three times taller than Mount Everest!'
  },
  belt: {
    id: 'belt',
    title: 'The Asteroid Belt — Space Rocks!',
    badge: '☄️',
    color: '#E59F29',
    headline: 'Millions of Tumbling Rocks!',
    fact: 'Between Mars and Jupiter floats a giant ring of leftover space rocks from when our solar system formed — and there is tons of open room to fly safely through!'
  }
};

G.createDefaultSlot = function (pilotId) {
  const p = G.PILOTS[pilotId];
  return {
    pilotId,
    bolts: 15,
    beacons: 0,
    rocket: {
      name: p.defaultRocketName,
      nose: 'nose-classic',
      body: pilotId === 'rory' ? 'body-stripe' : 'body-studio',
      wings: 'wings-classic',
      boosters: 'boost-dual',
      blaster: 'blast-bubble',
      paint: p.defaultPaint,
      sticker: p.defaultSticker
    },
    purchasedParts: [],
    completed: {
      hangar: false,
      flight1: false,
      moon: false,
      flight2: false,
      mars: false,
      belt: false
    },
    facts: ['earth'],
    highScores: {
      flight1: 0,
      flight2: 0,
      belt: 0
    }
  };
};

G.loadStore = function () {
  try {
    const raw = localStorage.getItem(G.STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        muted: Boolean(parsed.muted),
        slots: {
          bear: Object.assign(G.createDefaultSlot('bear'), parsed.slots?.bear || {}),
          rory: Object.assign(G.createDefaultSlot('rory'), parsed.slots?.rory || {})
        }
      };
    }
  } catch (e) {
    // Fallback to clean defaults if storage is unavailable
  }
  return {
    muted: false,
    slots: {
      bear: G.createDefaultSlot('bear'),
      rory: G.createDefaultSlot('rory')
    }
  };
};

G.saveStore = function () {
  try {
    localStorage.setItem(G.STORAGE_KEY, JSON.stringify(G.store));
  } catch (e) {
    // Ignore quota/private mode errors gracefully
  }
};

G.isPartUnlocked = function (slot, part) {
  if (part.unlockedByDefault) return true;
  if (part.unlockMission && slot.completed[part.unlockMission]) return true;
  if (slot.purchasedParts && slot.purchasedParts.includes(part.id)) return true;
  return false;
};

G.getPaint = function (paintId) {
  return G.PARTS.paint.find(p => p.id === paintId) || G.PARTS.paint[0];
};

G.getSticker = function (stickerId) {
  return G.PARTS.sticker.find(s => s.id === stickerId) || G.PARTS.sticker[0];
};
