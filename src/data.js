// ============================================================
// Bear & Rory's Solar System Adventure — Full Game Data & Saves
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
    missionNote: 'Bringing music and color to the whole solar system!',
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
      hangarWelcome: "Hey Bear! Tap any rocket part to snap it on, then hit Launch!",
      hangarPart: [
        "Whoa Bear, that looks super fast!",
        "Ooh, great pick! Let's test it in space!",
        "My brother builds the coolest rockets!",
        "Nice!! Can we put a soccer sticker on it too?"
      ],
      hangarLaunch: "Flip all 3 switches, Captain Bear! Ready for liftoff!",
      mapIntro: "Tap any glowing planet or rocket route to blast off!",
      flight1Start: "Slide left & right to steer upward, Bear! Boop that goofy UFO!",
      flight1Win: "Haha! That UFO got dizzy! Moon landing time!",
      flight2Start: "Surf the gold solar wind upward! Pop those jelly blobs!",
      flight2Win: "Awesome flying, Bear! Planet Mars is right ahead!",
      beltStart: "Whoa, the Asteroid Belt! Blast shiny gold rocks for bolts!",
      beltBoss: "It's Captain Clank up top! Volley his glowing soccer orb right back UP!",
      beltWin: "WHAT A GOAL!! We unlocked the Outer Solar System, Bear!!",
      flight4Start: "Ice comets ahead, Bear! Watch out for the spinning Disco-Bot!",
      flight4Win: "Groovy flying! Saturn's giant musical rings are right ahead!",
      flight5Start: "Whoa, sideways comet gusts! Boop that silly Pinwheel UFO!",
      flight5Win: "Woohoo! Onward to sideways Uranus and windy Neptune!",
      moonHint1: "Listen close, Bear! Tap 'Hear Again' anytime to replay the tune!",
      moonHint2: "Drag back on the Moon-Orb (or tap KICK!) to float a curved shot into the goal!",
      marsHint1: "Tap the silver mirrors to bounce sunlight right onto Beep's back!",
      marsHint2: "Mix two primary paints in the bowl, then tap the matching mural part!",
      europaHint1: "Tap an arrow to slide the Ice-Orb across the rink until it bumps a crystal!",
      europaHint2: "Tap every glowing sparkle on the ice block to chisel your masterpiece!",
      saturnHint: "Tap each glowing ring to spin its golden star-gate straight to the top!",
      uranusHint: "Tap the Gravity Tilt buttons to roll the ball sideways into the glowing goal!",
      neptuneHint: "Match the wind clues to tune the vanes, then conduct the Solar Symphony!"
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
    missionNote: 'Scoring cosmic goals & solving space clues!',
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
      hangarWelcome: "Awesome, Rory! You're Captain! Tap any part to build our rocket!",
      hangarPart: [
        "Whoa Rory, that looks like a champion's rocket!",
        "Cool choice! Adding my artistic approval!",
        "Ooh, slick! That's #19 style right there!",
        "Nice pick, Rory! Ready to explore the galaxy!"
      ],
      hangarLaunch: "Flip all 3 launch switches, Captain Rory! 3... 2... 1...",
      mapIntro: "You're the Captain, Rory! Tap a glowing stop to launch!",
      flight1Start: "Slide to steer upward, Rory! Watch out for that silly UFO!",
      flight1Win: "Great flying, Rory! Touchdown on the Moon!",
      flight2Start: "Catch the gold speed streams! Pop those wobbly slime bubbles!",
      flight2Win: "Woohoo! We made it to the Red Planet, Rory!",
      beltStart: "Asteroid Belt time! Blast space rocks for gold bolts!",
      beltBoss: "Captain Clank is tossing space balls! Volley them straight UP like Lamine Yamal!",
      beltWin: "GOLAZO!! Outer Solar System unlocked, Captain Rory!!",
      flight4Start: "Dodge the icy comets, Rory! Boop that goofy Disco-Bot!",
      flight4Win: "Super flying! Time to spin Saturn's musical rings!",
      flight5Start: "Zoom past those gusty comets! Boop the Pinwheel UFO!",
      flight5Win: "Awesome job, Rory! Ready for sideways gravity on Uranus!",
      moonHint1: "Match the glowing crystal colors and notes! Tap 'Hear Again' anytime!",
      moonHint2: "Curve it just like Lamine! Pull back on the ball or tap KICK!",
      marsHint1: "Tap the silver mirrors to bounce sunlight onto Beep's solar panel!",
      marsHint2: "Check Beep's Mission Card! Mix two colors in the bowl, then tap the wall!",
      europaHint1: "Slide the Ice-Orb like a super pass! It glides until it hits an ice block!",
      europaHint2: "Tap the sparkling spots to carve a cool ice sculpture!",
      saturnHint: "Tap the colored rings so all three golden star-gates line up at the top!",
      uranusHint: "Tap Down, Left, Up, or Right to flip sideways gravity and score!",
      neptuneHint: "Read the wind clues to aim the gusts, then tap the glowing chimes!"
    }
  }
};

G.PARTS = {
  nose: [
    { id: 'nose-classic', name: 'Classic Cone', icon: '🔺', unlockedByDefault: true, stat: 'Balanced', color: '#E85D4A' },
    { id: 'nose-dome', name: 'Bubble Dome', icon: '🫧', unlockedByDefault: true, stat: 'Cozy View', color: '#45A5D5' },
    { id: 'nose-shark', name: 'Shark Fin', icon: '🦈', cost: 25, stat: 'Zippy!', color: '#3C7A9E' },
    { id: 'nose-crown', name: 'Star Crown', icon: '👑', cost: 40, stat: 'Sparkly!', color: '#F2B705' },
    { id: 'nose-uranus', name: 'Sideways Star', icon: '💠', unlockMission: 'uranus', stat: 'Tilt Power!', color: '#63D2FF' }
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
    { id: 'wings-guitar', name: 'Rockin’ Wings', icon: '🎸', cost: 30, stat: 'Groovy!' },
    { id: 'wings-frost', name: 'Frost-Star Wings', icon: '❄️', unlockMission: 'europa', stat: 'Ice Glide!' }
  ],
  boosters: [
    { id: 'boost-dual', name: 'Twin Thrusters', icon: '🔥', unlockedByDefault: true, stat: 'Reliable' },
    { id: 'boost-rainbow', name: 'Paint Trail', icon: '🌈', cost: 20, stat: 'Colorful!' },
    { id: 'boost-turbo', name: 'Moon Turbos', icon: '💫', unlockMission: 'moon', stat: 'Super Speed!' }
  ],
  blaster: [
    { id: 'blast-bubble', name: 'Bubble Zapper', icon: '🫧', unlockedByDefault: true, stat: 'Pop! Pop!' },
    { id: 'blast-note', name: 'Note Blaster', icon: '🎵', cost: 25, stat: 'Musical!' },
    { id: 'blast-spread', name: 'Triple Spread', icon: '✨', unlockMission: 'mars', stat: '3-Way Blast!' },
    { id: 'blast-sonic', name: 'Saturn Sonic Ring', icon: '🪐', unlockMission: 'saturn', stat: 'Mega Wave!' }
  ],
  paint: [
    { id: 'sunny-gold', name: 'Sunny Yellow', hex: '#F6BD16', trim: '#2E6FA3', unlockedByDefault: true },
    { id: 'barca-red', name: 'Barça Red & Blue', hex: '#D62839', trim: '#0B4F9C', unlockedByDefault: true },
    { id: 'sky-teal', name: 'Ocean Teal', hex: '#2A9D8F', trim: '#F4A261', unlockedByDefault: true },
    { id: 'cloud-nasa', name: 'Classic White', hex: '#F5F2EA', trim: '#E63946', unlockedByDefault: true },
    { id: 'berry-pop', name: 'Cosmic Berry', hex: '#C84B8A', trim: '#FFD166', cost: 15 },
    { id: 'mint-star', name: 'Mint Comet', hex: '#4CC38A', trim: '#2B59C3', cost: 15 },
    { id: 'galaxy-rainbow', name: 'Neptune Nova', hex: '#3B82F6', trim: '#FFD166', unlockMission: 'neptune' }
  ],
  sticker: [
    { id: 'music', name: 'Music Note', emoji: '🎵', unlockedByDefault: true },
    { id: 'brush', name: 'Paintbrush', emoji: '🎨', unlockedByDefault: true },
    { id: 'soccer', name: 'Soccer Ball', emoji: '⚽', unlockedByDefault: true },
    { id: 'star19', name: 'Champion #19', emoji: '19', unlockedByDefault: true },
    { id: 'moon-music', name: 'Moon Choir', emoji: '🌙', unlockMission: 'moon' },
    { id: 'mars-paint', name: 'Mars Mural', emoji: '🖌️', unlockMission: 'mars' },
    { id: 'belt-trophy', name: 'Golden Goal', emoji: '🏆', unlockMission: 'belt' },
    { id: 'europa-ice', name: 'Ice Penguin', emoji: '🐧', unlockMission: 'europa' },
    { id: 'saturn-dj', name: 'Ring DJ', emoji: '🪐', unlockMission: 'saturn' },
    { id: 'neptune-crown', name: 'Solar Champion', emoji: '👑', unlockMission: 'neptune' }
  ]
};

G.FACTS = {
  earth: {
    id: 'earth',
    title: 'Earth — Our Home Base',
    badge: '🌍',
    color: '#3B9AC6',
    headline: 'A Rocket Needs Speed!',
    fact: 'To blast off from Earth into space, a real rocket zooms faster than 25,000 miles per hour — over 30 times faster than a jet airplane!'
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
    title: 'Mars — The Red Planet',
    badge: '🔴',
    color: '#D96B43',
    headline: 'Iron Dust Makes Mars Red!',
    fact: 'Mars looks rusty red because its dust is packed with iron — and it is home to Olympus Mons, a volcano three times taller than Mount Everest!'
  },
  belt: {
    id: 'belt',
    title: 'The Asteroid Belt',
    badge: '☄️',
    color: '#E59F29',
    headline: 'Tumbling Space Rocks!',
    fact: 'Between Mars and Jupiter floats a giant ring of leftover space rocks from when our solar system formed — with tons of open space between them!'
  },
  europa: {
    id: 'europa',
    title: 'Europa — Jupiter’s Ice Moon',
    badge: '🧊',
    color: '#38A3D1',
    headline: 'A Giant Hidden Ocean!',
    fact: 'Europa is covered in a smooth shell of solid ice like a giant skating rink — and scientists believe a huge salty ocean hides underneath!'
  },
  saturn: {
    id: 'saturn',
    title: 'Saturn — The Ringed Giant',
    badge: '🪐',
    color: '#D49A3A',
    headline: 'Millions of Spinning Ice Jewels!',
    fact: 'Saturn’s famous rings stretch wider than 20 Earths side-by-side, made of billions of glittering chunks of ice and rock spinning like a giant record!'
  },
  uranus: {
    id: 'uranus',
    title: 'Uranus — The Sideways Planet',
    badge: '💠',
    color: '#2EA3B7',
    headline: 'It Rolls Like a Soccer Ball!',
    fact: 'Uranus is tilted almost completely on its side (98 degrees!), so instead of spinning upright like a top, it rolls around the Sun like a soccer ball!'
  },
  neptune: {
    id: 'neptune',
    title: 'Neptune — Supersonic Winds',
    badge: '🔵',
    color: '#3A5CCC',
    headline: 'Fastest Winds in Space!',
    fact: 'Deep-blue Neptune is the farthest major planet from the Sun and has howling supersonic winds zooming over 1,200 miles per hour!'
  }
};

G.BEACON_KEYS = ['moon', 'mars', 'belt', 'europa', 'saturn', 'uranus', 'neptune'];

G.countBeacons = function (slot) {
  return G.BEACON_KEYS.filter(k => slot.completed && slot.completed[k]).length;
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
      belt: false,
      europa: false,
      flight4: false,
      saturn: false,
      flight5: false,
      uranus: false,
      neptune: false
    },
    facts: ['earth'],
    highScores: {
      flight1: 0,
      flight2: 0,
      belt: 0,
      flight4: 0,
      flight5: 0
    }
  };
};

G.mergeSlot = function (pilotId, saved) {
  const def = G.createDefaultSlot(pilotId);
  if (!saved) return def;
  const merged = Object.assign({}, def, saved);
  merged.rocket = Object.assign({}, def.rocket, saved.rocket || {});
  merged.completed = Object.assign({}, def.completed, saved.completed || {});
  merged.highScores = Object.assign({}, def.highScores, saved.highScores || {});
  merged.facts = Array.isArray(saved.facts) ? saved.facts : def.facts;
  merged.purchasedParts = Array.isArray(saved.purchasedParts) ? saved.purchasedParts : [];
  merged.beacons = G.countBeacons(merged);
  return merged;
};

G.loadStore = function () {
  try {
    const raw = localStorage.getItem(G.STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        muted: Boolean(parsed.muted),
        handedness: parsed.handedness === 'left' ? 'left' : 'right',
        slots: {
          bear: G.mergeSlot('bear', parsed.slots?.bear),
          rory: G.mergeSlot('rory', parsed.slots?.rory)
        }
      };
    }
  } catch (e) {}
  return {
    muted: false,
    handedness: 'right',
    slots: {
      bear: G.createDefaultSlot('bear'),
      rory: G.createDefaultSlot('rory')
    }
  };
};

G.saveStore = function () {
  try {
    localStorage.setItem(G.STORAGE_KEY, JSON.stringify(G.store));
  } catch (e) {}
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
