// scene.js — the world of the game: its constants, its hotspots, and the
// fresh state every playthrough starts from. Nothing here draws or listens;
// it only describes the place and what the player can do in it.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 600; // the cliff-top path the keeper walks on
export const SEA_Y = 470; // the horizon line where the sea meets the sky

// Every clickable thing in the scene. A hotspot is a rectangle in canvas
// coordinates, a short verb label for the cursor, and the kind of thing it
// is, so the input layer knows which answer it should give.
export const HOTSPOTS = [
  { id: 'lamp', x: 208, y: 138, w: 92, h: 84, label: 'the lamp room', verb: 'Climb to' },
  { id: 'door', x: 224, y: 516, w: 58, h: 84, label: "the keeper's door", verb: 'Look at' },
  { id: 'elias', x: 344, y: 490, w: 72, h: 110, label: 'Elias, the keeper', verb: 'Talk to' },
  { id: 'oil', x: 748, y: 512, w: 78, h: 66, label: 'the oil can', verb: 'Take' },
  { id: 'flint', x: 978, y: 596, w: 88, h: 48, label: 'the flint', verb: 'Take' },
  { id: 'ship', x: 948, y: 392, w: 170, h: 104, label: 'the Meridian', verb: 'Look at' },
  { id: 'boat', x: 950, y: 580, w: 150, h: 64, label: 'the old rowboat', verb: 'Look at' },
  { id: 'rocks', x: 1120, y: 430, w: 160, h: 90, label: 'the black rocks', verb: 'Look at' },
];

// Where the keeper stands to do each job, so he walks to the thing first
// and only then acts on it.
export const WALK_TO = {
  lamp: 300,
  door: 300,
  elias: 470,
  oil: 800,
  flint: 1020,
  ship: 900,
  boat: 1000,
  rocks: 1080,
};

export function freshState() {
  return {
    time: 0, // seconds since the scene opened
    phase: 'play', // 'play' | 'won'
    wonAt: 0, // time the lamp was lit
    mara: {
      x: 520, y: GROUND_Y, targetX: null, speed: 170,
      face: 1, // 1 faces right, -1 faces left
      step: 0, // walk-cycle phase, for the leg swing
      carrying: null, // 'oil' while the pour plays
    },
    // Elias, the old keeper, waits by the lighthouse door and remembers
    // everything the player has done.
    elias: { x: 380, y: GROUND_Y, face: -1 },
    // The puzzle's memory: what the keeper has seen the player do.
    talked: false,
    oilTaken: false,
    flintTaken: false,
    lampOiled: false,
    lampLit: false,
    inventory: [], // 'oil' and/or 'flint', in the order they were taken
    selected: null, // the inventory item the player is holding up to use
    dialogue: null, // { speaker, text, until }
    status: 'Relight the lamp before the Meridian hits the rocks.',
    ship: { x: 1010, y: 472, turning: false, turn: 0 },
    mouse: { x: 0, y: 0, inside: false },
    hover: null, // hotspot id under the cursor
    hoverItem: null, // inventory slot under the cursor
    flash: 0, // lightning flash strength, 0..1
    nextFlash: 6, // seconds until the next lightning strike
    rainSeed: 7,
    busy: false, // true while the keeper is walking to do a job
    pending: null, // the job to run when the keeper arrives
    pouring: 0, // pour animation progress, 0..1 (0 = not pouring)
    striking: 0, // spark animation progress, 0..1
  };
}
