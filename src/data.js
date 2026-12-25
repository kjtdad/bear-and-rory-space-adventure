// ============================================================
// Bear & Rory's Solar System Adventure — Full Sun-to-Oort Data
// 3 Auto-Save Slots (Bear, Rory, Co-op) + 12 Beacons (Moon -> Sun -> Oort!)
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
    missionNote: 'Bringing music and color from the Sun all the way to the Oort Cloud!',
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
      mapIntro: "Tap any glowing planet or flight route to blast off!",
      flight1Start: "Training flight! Slide to steer upward & boop that Photobomb UFO, Bear!",
      flight1Win: "Haha! That UFO got dizzy! Moon Training Ground straight ahead!",
      flightMercStart: "Solar Flare Dodge! Weave past golden Sun flares on our way to Mercury!",
      flightMercWin: "Whoa, sizzling flying Bear!! Touchdown on speedy Mercury!",
      flightVenusStart: "Cloud-Ring Surf! Zip through Venus's swirling golden clouds!",
      flightVenusWin: "Super smooth flying! Welcome to the cloud-tops of Venus!",
      flight2Start: "EARTH GRAVITY SLINGSHOT!! Mission Control is waving as we whip past Earth toward Mars!",
      flight2Win: "WHAT A SLINGSHOT!! Zoomed right past Earth straight to Planet Mars!",
      beltStart: "Shields Up! Dodge & weave past the asteroids — no blasters needed!",
      beltBoss: "It's Captain Clank! Volley his glowing soccer orb right back UP!",
      beltWin: "WHAT A GOAL!! We dodged the Asteroid Belt, Bear!!",
      flight4Start: "Blaster Gallery! Shatter the rainbow Ice Comets & boop Disco-Bot!",
      flight4Win: "Groovy blasting! Saturn's giant musical rings are right ahead!",
      flight5Start: "Sideways Gust Slalom! Ride the wind gusts & weave through gates!",
      flight5Win: "Woohoo! Onward to sideways Uranus and windy Neptune!",
      flight6Start: "Kuiper Belt Dodge! Weave past giant icy comet tails & surf slipstreams!",
      flight6Win: "Epic flying, Bear! Look — Pluto's heart is glowing ahead!",
      flight7Start: "Oort Star-Catcher! Catch golden Wish-Comets with your Star-Net!",
      flight7Win: "Magical flying, Bear! We reached the edge of the Solar System!",
      moonHint1: "Listen close, Bear! Tap 'Hear Again' anytime to replay the tune!",
      moonHint2: "Drag back on the Moon-Orb to float a curved shot past the goalie!",
      sunHint: "Memorize the glowing Sunspots before they fade, then curve your Plasma Orb!",
      mercuryHint: "Hop between shaded craters before the Sunbeam sweeps by!",
      venusHint: "Use the green and yellow clue dots to crack the secret alien cloud code!",
      marsHint1: "Drag the canyon crates out of the way so Rover Beep can roll to the exit!",
      marsHint2: "Mix paint colors in the bowl, then scrub your brush across the mural!",
      europaHint1: "Flick the Ice-Orb across the rink to grab the Key Star and score!",
      europaHint2: "Tap frozen pipes to rotate them and connect warm water to every Penguin spa!",
      saturnHint: "Slide your glowing turntable paddle to bounce the Star-Orb and smash every brick!",
      uranusHint: "Swipe in any direction to flip sideways gravity and grab all 3 stars!",
      neptuneHint: "Rotate the Wind Turbines to curve orbs into the Golden Bell!",
      kuiperHint: "Drag smoothly around icy meteors, then master the 12 & 16-card Memory Championship!",
      oortHint: "Pull back on the Baby Comet to bend around the Gravity Stars through every ring!"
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
    missionNote: 'Scoring cosmic goals & solving puzzles from the Sun to the Oort Cloud!',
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
        "Nice pick, Rory! Ready to explore the whole galaxy!"
      ],
      hangarLaunch: "Flip all 3 launch switches, Captain Rory! 3... 2... 1...",
      mapIntro: "You're the Captain, Rory! Tap a glowing stop to launch!",
      flight1Start: "Training launch! Slide to steer upward & boop that silly UFO, Rory!",
      flight1Win: "Great flying, Rory! Touchdown on the Moon Training Ground!",
      flightMercStart: "Solar Flare Dodge! Weave past golden plasma flares to reach Mercury!",
      flightMercWin: "Awesome dodging, Rory! Landing on super-fast Mercury!",
      flightVenusStart: "Cloud-Ring Surf! Zoom through golden rings into Venus's clouds!",
      flightVenusWin: "Brilliant flying, Rory! Let's crack Venus's secret vault!",
      flight2Start: "EARTH GRAVITY SLINGSHOT!! Wave to Mission Control as Earth whips us straight to Mars!",
      flight2Win: "GOLAZO SLINGSHOT!! We rocketed past Earth straight to Planet Mars!",
      beltStart: "Dodge & Weave! Steer safely around the tumbling asteroids!",
      beltBoss: "Captain Clank is tossing space balls! Volley them straight UP like Lamine Yamal!",
      beltWin: "GOLAZO!! Asteroid Belt cleared, Captain Rory!!",
      flight4Start: "Blaster Gallery! Blast the rainbow Ice Comets & boop Disco-Bot!",
      flight4Win: "Super blasting! Time to smash Saturn's Musical Ring Bricks!",
      flight5Start: "Sideways Gust Slalom! Watch the wind arrows & steer past Pinwheel UFO!",
      flight5Win: "Awesome flying, Rory! Ready for sideways gravity on Uranus!",
      flight6Start: "Kuiper Belt Dodge! Weave around the frozen comet tails!",
      flight6Win: "Amazing dodging, Rory! Welcome to Pluto & the Kuiper Belt!",
      flight7Start: "Oort Star-Catcher! Scoop up golden Wish-Comets into our Star-Net!",
      flight7Win: "CHAMPION PILOT!! Welcome to the Oort Cloud, Rory!!",
      moonHint1: "Match the glowing crystal colors and notes! Tap 'Hear Again' anytime!",
      moonHint2: "Curve it just like Lamine! Pull back on the Moon-Orb and fire!",
      sunHint: "Watch the glowing Sunspot pattern closely, then tap the exact same tiles!",
      mercuryHint: "Time your hops into shaded craters before the golden Sunbeam sweeps past!",
      venusHint: "Green dot = right spot, Yellow dot = right symbol in another spot!",
      marsHint1: "Slide the parked crates out of Rover Beep's lane to reach the glowing exit!",
      marsHint2: "Mix two paints in the bowl, then scrub your brush right on the mural!",
      europaHint1: "Flick the Ice-Orb like a super pass! Grab the Key Star then score!",
      europaHint2: "Tap frozen pipes to rotate them so warm water reaches every Frost-Penguin!",
      saturnHint: "Slide your paddle left & right to bounce the Musical Star-Orb into the bricks!",
      uranusHint: "Swipe in any direction to tilt gravity and collect all 3 glowing stars!",
      neptuneHint: "Drag the Wind Fans to bend the wind orbs around the cloud into the Bell!",
      kuiperHint: "Drag smoothly around icy meteors, then crush the 12 & 16-card Memory decks!",
      oortHint: "Pull back on the Baby Comet to slingshot around the Gravity Stars!"
    }
  },
  jack: {
    id: 'jack',
    name: 'Jack',
    isDog: true,
    copilotId: 'bear',
    suitPrimary: '#2D8A56',
    suitSecondary: '#C9F2D9',
    suitTrim: '#C62828',
    accent: '#1F6B40',
    helmetGlow: '#A5F0C5',
    skin: '#8F7564',
    hair: '#6B5142',
    snout: '#DCD0C4',
    nose: '#4B2822',
    badgeIcon: '🐶🐾',
    tagline: 'Good Boy Astro-Pup',
    missionNote: 'Sniffing out treats & lighting Space Beacons from the Sun to the Oort Cloud!',
    defaultRocketName: "Jack's Bark Cruiser",
    rocketNameChoices: [
      "Jack's Bark Cruiser",
      'Good Boy Express',
      'Astro-Pup Rocket',
      'Super Sniffer 1',
      'Cosmic Bone Ship'
    ],
    defaultPaint: 'emerald-pup',
    defaultSticker: 'paw',
    copilotLines: {
      hangarWelcome: "Woof! Hey Captain Jack! Tap any rocket part to snap it on, good boy!",
      hangarPart: [
        "Arf! Whoa Jack, that looks paws-itively fast!",
        "Good boy, Jack! Let's sniff out some Space Beacons!",
        "Tail-wagging upgrade, Captain Jack!",
        "Woof woof! Best Astro-Pup rocket in the galaxy!"
      ],
      hangarLaunch: "Flip all 3 switches, Captain Jack! Ready for bark-off!",
      mapIntro: "Tap any glowing planet or flight route to blast off, Jack!",
      flight1Start: "Training flight, Jack! Slide to steer & boop that Photobomb UFO!",
      flight1Win: "Good boy, Jack! That UFO got dizzy! Moon Training Ground ahead!",
      flightMercStart: "Solar Flare Dodge! Weave past golden Sun flares toward Mercury, Jack!",
      flightMercWin: "Sizzling paws, Jack!! Touchdown on speedy Mercury!",
      flightVenusStart: "Cloud-Ring Surf! Zip through Venus's swirling golden clouds!",
      flightVenusWin: "Smooth flying, Astro-Pup! Welcome to the cloud-tops of Venus!",
      flight2Start: "EARTH GRAVITY SLINGSHOT!! Mission Control is cheering for Jack as we whip past Earth toward Mars!",
      flight2Win: "WHAT A SLINGSHOT, JACK!! Zoomed right past Earth straight to Planet Mars!",
      beltStart: "Shields Up, Jack! Dodge & weave past the tumbling asteroids!",
      beltBoss: "It's Captain Clank! Fetch & volley his glowing orb right back UP, Jack!",
      beltWin: "GOOD BOY!! Asteroid Belt cleared, Captain Jack!!",
      flight4Start: "Blaster Gallery! Shatter the rainbow Ice Comets & boop Disco-Bot!",
      flight4Win: "Groovy flying, Jack! Saturn's giant musical rings are right ahead!",
      flight5Start: "Sideways Gust Slalom! Ears flapping in the wind — weave through the gates!",
      flight5Win: "Woohoo, Jack! Onward to sideways Uranus and windy Neptune!",
      flight6Start: "Kuiper Belt Dodge! Weave past giant icy comet tails, Astro-Pup!",
      flight6Win: "Epic flying, Jack! Look — Pluto's heart is glowing ahead!",
      flight7Start: "Oort Star-Catcher! Catch golden Wish-Comets with your Star-Net, Jack!",
      flight7Win: "Magical flying, Good Boy! We reached the edge of the Solar System!",
      moonHint1: "Perked ears, Jack! Tap 'Hear Again' anytime to replay the tune!",
      moonHint2: "Drag back on the Moon-Orb to launch a super fetch shot past the goalie!",
      sunHint: "Memorize the glowing Sunspots before they fade, then curve your Plasma Orb!",
      mercuryHint: "Hop between shaded craters before the Sunbeam sweeps by!",
      venusHint: "Sniff out the green and yellow clue dots to crack the secret cloud code!",
      marsHint1: "Drag the canyon crates out of the way so Rover Beep can roll to the exit!",
      marsHint2: "Mix paint colors in the bowl, then scrub your brush across the mural!",
      europaHint1: "Flick the Ice-Orb across the rink to grab the Key Star and score!",
      europaHint2: "Tap frozen pipes to rotate them and connect warm water to every Penguin spa!",
      saturnHint: "Slide your glowing turntable paddle to bounce the Star-Orb and smash every brick!",
      uranusHint: "Swipe in any direction to flip sideways gravity and grab all 3 stars!",
      neptuneHint: "Rotate the Wind Turbines to curve orbs into the Golden Bell!",
      kuiperHint: "Drag smoothly around icy meteors, then master the 12 & 16-card Memory Championship!",
      oortHint: "Pull back on the Baby Comet to bend around the Gravity Stars through every ring!"
    }
  },
  guest: {
    id: 'guest',
    name: 'Guest',
    age: 8,
    copilotId: 'bear',
    suitPrimary: '#2A9D8F',
    suitSecondary: '#A8F0E5',
    suitTrim: '#264653',
    accent: '#1D7870',
    helmetGlow: '#7BDFF2',
    skin: '#F3C69F',
    hair: '#4A3222',
    badgeIcon: '🧑‍🚀',
    tagline: 'Visiting Space Explorer',
    missionNote: 'Free-play Solar System tour — no save profile used!',
    defaultRocketName: 'Guest Star Hopper',
    rocketNameChoices: [
      'Guest Star Hopper',
      'Cosmic Visitor',
      'Starlight Cruiser',
      'Galaxy Explorer'
    ],
    defaultPaint: 'sky-teal',
    defaultSticker: 'music',
    copilotLines: {
      hangarWelcome: "Welcome aboard, Guest Pilot! Tap any rocket part to build your ship!",
      hangarPart: [
        "Whoa, awesome pick, Guest Pilot!",
        "Ooh, that looks super speedy!",
        "Bear & Rory approve that rocket upgrade!",
        "Nice!! Ready to explore the Solar System!"
      ],
      hangarLaunch: "Flip all 3 switches, Guest Pilot! 3... 2... 1...",
      mapIntro: "Tap any glowing planet or flight route to blast off!",
      flight1Start: "Training flight! Slide to steer upward & boop that Photobomb UFO!",
      flight1Win: "Haha! That UFO got dizzy! Moon Training Ground ahead!",
      flightMercStart: "Solar Flare Dodge! Weave past golden Sun flares toward Mercury!",
      flightMercWin: "Sizzling flying!! Touchdown on speedy Mercury!",
      flightVenusStart: "Cloud-Ring Surf! Zip through Venus's swirling golden clouds!",
      flightVenusWin: "Super smooth flying! Welcome to Venus!",
      flight2Start: "EARTH GRAVITY SLINGSHOT!! Mission Control is waving as we whip past Earth toward Mars!",
      flight2Win: "WHAT A SLINGSHOT!! Zoomed right past Earth straight to Planet Mars!",
      beltStart: "Shields Up! Dodge & weave past the tumbling asteroids!",
      beltBoss: "It's Captain Clank! Volley his glowing soccer orb right back UP!",
      beltWin: "WHAT A GOAL!! Asteroid Belt cleared!!",
      flight4Start: "Blaster Gallery! Shatter the rainbow Ice Comets & boop Disco-Bot!",
      flight4Win: "Groovy blasting! Saturn's musical rings are right ahead!",
      flight5Start: "Sideways Gust Slalom! Ride the wind gusts & weave through gates!",
      flight5Win: "Woohoo! Onward to sideways Uranus and windy Neptune!",
      flight6Start: "Kuiper Belt Dodge! Weave past giant icy comet tails!",
      flight6Win: "Epic flying! Look — Pluto's heart is glowing ahead!",
      flight7Start: "Oort Star-Catcher! Catch golden Wish-Comets with your Star-Net!",
      flight7Win: "Magical flying! Welcome to the Oort Cloud!",
      moonHint1: "Listen close! Tap 'Hear Again' anytime to replay the tune!",
      moonHint2: "Drag back on the Moon-Orb to float a curved shot past the goalie!",
      sunHint: "Memorize the glowing Sunspots before they fade, then curve your Plasma Orb!",
      mercuryHint: "Hop between shaded craters before the Sunbeam sweeps by!",
      venusHint: "Use the green and yellow clue dots to crack the secret alien cloud code!",
      marsHint1: "Drag the canyon crates out of the way so Rover Beep can roll to the exit!",
      marsHint2: "Mix paint colors in the bowl, then scrub your brush across the mural!",
      europaHint1: "Flick the Ice-Orb across the rink to grab the Key Star and score!",
      europaHint2: "Tap frozen pipes to rotate them and connect warm water to every Penguin spa!",
      saturnHint: "Slide your glowing turntable paddle to bounce the Star-Orb and smash every brick!",
      uranusHint: "Swipe in any direction to flip sideways gravity and grab all 3 stars!",
      neptuneHint: "Rotate the Wind Turbines to curve orbs into the Golden Bell!",
      kuiperHint: "Drag smoothly around icy meteors, then master the 12 & 16-card Memory Championship!",
      oortHint: "Pull back on the Baby Comet to bend around the Gravity Stars through every ring!"
    }
  }
};

G.PARTS = {
  nose: [
    { id: 'nose-classic', name: 'Classic Cone', icon: '🔺', unlockedByDefault: true, stat: 'Balanced', color: '#E85D4A' },
    { id: 'nose-dome', name: 'Bubble Dome', icon: '🫧', unlockedByDefault: true, stat: 'Cozy View', color: '#45A5D5' },
    { id: 'nose-shark', name: 'Shark Fin', icon: '🦈', cost: 25, stat: 'Zippy!', color: '#3C7A9E' },
    { id: 'nose-crown', name: 'Star Crown', icon: '👑', cost: 40, stat: 'Sparkly!', color: '#F2B705' },
    { id: 'nose-sun', name: 'Solar Flare Cone', icon: '☀️', unlockMission: 'sun', stat: 'Sun Shield!', color: '#FF9F1C' },
    { id: 'nose-uranus', name: 'Sideways Star', icon: '💠', unlockMission: 'uranus', stat: 'Tilt Power!', color: '#63D2FF' }
  ],
  body: [
    { id: 'body-explorer', name: 'Explorer Hull', icon: '🚀', unlockedByDefault: true, stat: 'Sturdy' },
    { id: 'body-stripe', name: 'Barça Stripes', icon: '🔴', unlockedByDefault: true, stat: 'Team #19!' },
    { id: 'body-studio', name: 'Art Studio Pod', icon: '🎨', unlockedByDefault: true, stat: 'Creative!' },
    { id: 'body-mega', name: 'Mega Shield Hull', icon: '🛡️', unlockMission: 'belt', stat: '+2 Shields!' },
    { id: 'body-oort', name: 'Oort Aurora Hull', icon: '🌌', unlockMission: 'oort', stat: '+2 Shields & Glow!' }
  ],
  wings: [
    { id: 'wings-classic', name: 'Swept Fins', icon: '✈️', unlockedByDefault: true, stat: 'Smooth' },
    { id: 'wings-lightning', name: 'Bolt Wings', icon: '⚡', unlockedByDefault: true, stat: 'Agile' },
    { id: 'wings-guitar', name: 'Rockin’ Wings', icon: '🎸', cost: 30, stat: 'Groovy!' },
    { id: 'wings-merc', name: 'Mercury Swift Fins', icon: '🪨', unlockMission: 'mercury', stat: 'Hyper Zip!' },
    { id: 'wings-frost', name: 'Frost-Star Wings', icon: '❄️', unlockMission: 'europa', stat: 'Ice Glide!' }
  ],
  boosters: [
    { id: 'boost-dual', name: 'Twin Thrusters', icon: '🔥', unlockedByDefault: true, stat: 'Reliable' },
    { id: 'boost-rainbow', name: 'Paint Trail', icon: '🌈', cost: 20, stat: 'Colorful!' },
    { id: 'boost-turbo', name: 'Moon Turbos', icon: '💫', unlockMission: 'moon', stat: 'Super Speed!' },
    { id: 'boost-comet', name: 'Comet-Tail Jets', icon: '☄️', unlockMission: 'kuiper', stat: 'Ultra Glide!' }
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
    { id: 'emerald-pup', name: 'Jack Plaid Green', hex: '#2D8A56', trim: '#C62828', unlockedByDefault: true },
    { id: 'sky-teal', name: 'Ocean Teal', hex: '#2A9D8F', trim: '#F4A261', unlockedByDefault: true },
    { id: 'cloud-nasa', name: 'Classic White', hex: '#F5F2EA', trim: '#E63946', unlockedByDefault: true },
    { id: 'berry-pop', name: 'Cosmic Berry', hex: '#C84B8A', trim: '#FFD166', cost: 15 },
    { id: 'mint-star', name: 'Mint Comet', hex: '#4CC38A', trim: '#2B59C3', cost: 15 },
    { id: 'venus-gold', name: 'Venus Amber', hex: '#F4A261', trim: '#7209B7', unlockMission: 'venus' },
    { id: 'galaxy-rainbow', name: 'Neptune Nova', hex: '#3B82F6', trim: '#FFD166', unlockMission: 'neptune' }
  ],
  sticker: [
    { id: 'music', name: 'Music Note', emoji: '🎵', unlockedByDefault: true },
    { id: 'brush', name: 'Paintbrush', emoji: '🎨', unlockedByDefault: true },
    { id: 'soccer', name: 'Soccer Ball', emoji: '⚽', unlockedByDefault: true },
    { id: 'star19', name: 'Champion #19', emoji: '19', unlockedByDefault: true },
    { id: 'paw', name: 'Jack Paw', emoji: '🐾', unlockedByDefault: true },
    { id: 'moon-music', name: 'Moon Choir', emoji: '🌙', unlockMission: 'moon' },
    { id: 'sun-flare', name: 'Solar Star', emoji: '☀️', unlockMission: 'sun' },
    { id: 'merc-bolt', name: 'Swift Bolt', emoji: '⚡', unlockMission: 'mercury' },
    { id: 'venus-cloud', name: 'Cloud Key', emoji: '☁️', unlockMission: 'venus' },
    { id: 'mars-paint', name: 'Mars Mural', emoji: '🖌️', unlockMission: 'mars' },
    { id: 'belt-trophy', name: 'Golden Goal', emoji: '🏆', unlockMission: 'belt' },
    { id: 'europa-ice', name: 'Ice Penguin', emoji: '🐧', unlockMission: 'europa' },
    { id: 'saturn-dj', name: 'Ring DJ', emoji: '🪐', unlockMission: 'saturn' },
    { id: 'neptune-crown', name: 'Neptune Star', emoji: '🌊', unlockMission: 'neptune' },
    { id: 'pluto-heart', name: 'Pluto Heart', emoji: '💜', unlockMission: 'kuiper' },
    { id: 'oort-crown', name: 'Galaxy Champion', emoji: '👑', unlockMission: 'oort' }
  ]
};

G.FACTS = {
  earth: { id: 'earth', title: 'Earth — Our Home Base', badge: '🌍', color: '#3B9AC6', headline: 'Gravity Assist Boost!', fact: 'NASA spacecraft actually whip past Earth using Earth’s gravity like a giant cosmic slingshot to gain extra speed for trips to Mars and beyond!' },
  moon: { id: 'moon', title: 'The Moon — Training Ground', badge: '🌙', color: '#7B74B8', headline: 'Super High Soccer Kicks!', fact: 'Gravity on the Moon is 6 times weaker than on Earth. If Rory kicked a soccer ball on the Moon, it would soar 6 times farther in slow motion!' },
  sun: { id: 'sun', title: 'The Sun — Our Giant Star', badge: '☀️', color: '#E8871E', headline: '1.3 Million Earths Inside!', fact: 'The Sun is so gigantic that over 1.3 million Earths could fit inside it! Its light takes about 8 minutes to zoom all the way to Earth.' },
  mercury: { id: 'mercury', title: 'Mercury — The Speedster', badge: '🪨', color: '#8D869C', headline: 'Fastest Orbit in Space!', fact: 'Mercury is the closest planet to the Sun and zips around it in just 88 Earth days! Its sunny side is super hot while its shadowy craters stay freezing cold!' },
  venus: { id: 'venus', title: 'Venus — Backwards Spinner', badge: '☁️', color: '#D48C2E', headline: 'The Sun Rises in the West!', fact: 'Venus is wrapped in thick golden clouds and spins backwards compared to almost every other planet — so on Venus, the Sun rises in the West!' },
  mars: { id: 'mars', title: 'Mars — The Red Planet', badge: '🔴', color: '#D96B43', headline: 'Iron Dust Makes Mars Red!', fact: 'Mars looks rusty red because its dust is packed with iron — and it is home to Olympus Mons, a volcano three times taller than Mount Everest!' },
  belt: { id: 'belt', title: 'The Asteroid Belt', badge: '☄️', color: '#E59F29', headline: 'Tumbling Space Rocks!', fact: 'Between Mars and Jupiter floats a giant ring of leftover space rocks from when our solar system formed — with tons of open space between them!' },
  europa: { id: 'europa', title: 'Europa — Jupiter’s Ice Moon', badge: '🧊', color: '#38A3D1', headline: 'A Giant Hidden Ocean!', fact: 'Europa is covered in a smooth shell of solid ice like a giant skating rink — and scientists believe a huge salty ocean hides underneath!' },
  saturn: { id: 'saturn', title: 'Saturn — The Ringed Giant', badge: '🪐', color: '#D49A3A', headline: 'Millions of Spinning Ice Jewels!', fact: 'Saturn’s famous rings stretch wider than 20 Earths side-by-side, made of billions of glittering chunks of ice and rock spinning like a giant record!' },
  uranus: { id: 'uranus', title: 'Uranus — The Sideways Planet', badge: '💠', color: '#2EA3B7', headline: 'It Rolls Like a Soccer Ball!', fact: 'Uranus is tilted almost completely on its side (98 degrees!), so instead of spinning upright like a top, it rolls around the Sun like a soccer ball!' },
  neptune: { id: 'neptune', title: 'Neptune — Supersonic Winds', badge: '🔵', color: '#3A5CCC', headline: 'Fastest Winds in Space!', fact: 'Deep-blue Neptune has howling supersonic winds zooming over 1,200 miles per hour — faster than the speed of sound on Earth!' },
  kuiper: { id: 'kuiper', title: 'The Kuiper Belt & Pluto', badge: '💜', color: '#8E62C4', headline: 'Pluto Has a Giant Heart!', fact: 'Past Neptune lies the icy Kuiper Belt, home to dwarf planet Pluto — which has a real giant heart-shaped glacier made of frozen nitrogen!' },
  oort: { id: 'oort', title: 'The Oort Cloud', badge: '🌌', color: '#4A6FE3', headline: 'Where Long-Tail Comets Live!', fact: 'Way out at the farthest edge of our Solar System floats the giant spherical Oort Cloud — a frosty nursery holding billions of icy comets!' }
};

G.BEACON_KEYS = ['moon', 'sun', 'mercury', 'venus', 'mars', 'belt', 'europa', 'saturn', 'uranus', 'neptune', 'kuiper', 'oort'];

G.countBeacons = function (slot) {
  return G.BEACON_KEYS.filter(k => slot.completed && slot.completed[k]).length;
};

// Pick a random puzzle variant index (0..count-1) avoiding repeating the last one!
G.pickVariant = function (puzzleKey, count) {
  const slot = G.getSlot();
  slot.lastVariants = slot.lastVariants || {};
  const prev = slot.lastVariants[puzzleKey];
  let idx = Math.floor(Math.random() * count);
  if (count > 1 && idx === prev) {
    idx = (idx + 1 + Math.floor(Math.random() * (count - 1))) % count;
  }
  slot.lastVariants[puzzleKey] = idx;
  G.saveStore(true);
  return idx;
};

G.createDefaultSlot = function (slotId) {
  const isCoop = slotId === 'coop';
  const starterPilot = isCoop ? (Math.random() < 0.5 ? 'bear' : 'rory') : slotId;
  const p = G.PILOTS[starterPilot];
  return {
    slotId,
    isCoop,
    currentPilotId: starterPilot,
    turnBanner: isCoop ? `Random draw: Captain ${p.name} goes first!` : '',
    bolts: 15,
    beacons: 0,
    rocket: {
      name: isCoop ? 'Team Bear & Rory #19' : p.defaultRocketName,
      nose: 'nose-classic',
      body: isCoop ? 'body-stripe' : (starterPilot === 'rory' ? 'body-stripe' : 'body-studio'),
      wings: 'wings-classic',
      boosters: 'boost-dual',
      blaster: 'blast-bubble',
      paint: isCoop ? 'sunny-gold' : p.defaultPaint,
      sticker: isCoop ? 'star19' : p.defaultSticker
    },
    purchasedParts: [],
    lastVariants: {},
    completed: {
      hangar: false,
      flight1: false,
      moon: false,
      sun: false,
      flight_merc: false,
      mercury: false,
      flight_venus: false,
      venus: false,
      flight2: false,
      mars: false,
      belt: false,
      europa: false,
      flight4: false,
      saturn: false,
      flight5: false,
      uranus: false,
      neptune: false,
      flight6: false,
      kuiper: false,
      flight7: false,
      oort: false
    },
    facts: ['earth'],
    highScores: {}
  };
};

G.mergeSlot = function (slotId, saved) {
  const def = G.createDefaultSlot(slotId);
  if (!saved) return def;
  const merged = Object.assign({}, def, saved);
  merged.slotId = slotId;
  merged.isCoop = slotId === 'coop';
  merged.currentPilotId = saved.currentPilotId || (slotId === 'coop' ? def.currentPilotId : slotId);
  merged.rocket = Object.assign({}, def.rocket, saved.rocket || {});
  merged.completed = Object.assign({}, def.completed, saved.completed || {});
  merged.highScores = Object.assign({}, def.highScores, saved.highScores || {});
  merged.lastVariants = Object.assign({}, saved.lastVariants || {});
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
          rory: G.mergeSlot('rory', parsed.slots?.rory),
          jack: G.mergeSlot('jack', parsed.slots?.jack),
          coop: G.mergeSlot('coop', parsed.slots?.coop)
        }
      };
    }
  } catch (e) {}
  return {
    muted: false,
    handedness: 'right',
    slots: {
      bear: G.createDefaultSlot('bear'),
      rory: G.createDefaultSlot('rory'),
      jack: G.createDefaultSlot('jack'),
      coop: G.createDefaultSlot('coop')
    }
  };
};

G.createGuestSlot = function () {
  const s = G.createDefaultSlot('bear');
  s.slotId = 'guest';
  s.isGuest = true;
  s.isCoop = false;
  s.currentPilotId = 'guest';
  s.turnBanner = '';
  s.rocket.name = G.PILOTS.guest.defaultRocketName;
  s.rocket.body = 'body-explorer';
  s.rocket.paint = G.PILOTS.guest.defaultPaint;
  s.rocket.sticker = G.PILOTS.guest.defaultSticker;
  return s;
};

G.saveStore = function (silent = false) {
  if (G.activeSlotId === 'guest') return;
  try {
    localStorage.setItem(G.STORAGE_KEY, JSON.stringify(G.store));
    if (!silent && typeof G.flashAutoSave === 'function') {
      G.flashAutoSave();
    }
  } catch (e) {}
};

// Advance Co-op turn after completing any mission!
G.advanceCoopTurn = function () {
  const slot = G.getSlot();
  if (!slot.isCoop) return null;
  const nextId = slot.currentPilotId === 'bear' ? 'rory' : 'bear';
  slot.currentPilotId = nextId;
  G.activePilotId = nextId;
  slot.turnBanner = `Pass to Captain ${G.PILOTS[nextId].name} for the next mission!`;
  G.saveStore();
  return G.PILOTS[nextId];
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
