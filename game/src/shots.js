// shots.js — stages the game for its screenshots. Each shot name sets the
// same state every time, so the cover shows the game at its best: the
// painted scene, both characters, the hotspots, a dialogue line, and the
// inventory strip with two objects in it. The game itself is unchanged;
// these are just saved moments of a real playthrough.

import { say } from './dialogue.js';
import { takeItem } from './inventory.js';

function base(state) {
  state.time = 4.2; // a fixed moment, so the rain and waves sit still
  state.nextFlash = 999; // no lightning mid-shot
  state.flash = 0;
  state.mouse.inside = true;
}

// The cover: mid-puzzle, both items in the pack, the flint held up, Mara
// at the lamp, and Elias's line about the spark still on screen.
export function stageCover(state) {
  base(state);
  state.talked = true;
  state.oilTaken = true;
  state.flintTaken = true;
  state.lampOiled = true;
  takeItem(state, 'oil');
  takeItem(state, 'flint');
  // The oil was poured already, so it leaves the pack again.
  state.inventory = ['flint'];
  state.selected = 'flint';
  state.mara.x = 300;
  state.mara.face = -1;
  state.mara.targetX = null;
  state.mouse = { x: 254, y: 168, inside: true };
  state.hover = 'lamp';
  say(state, 'oilReady', 999);
  state.dialogue.until = 9999;
}

// The puzzle, half-solved: Mara has just poured the oil, the lamp is full
// but dark, and the oil can is gone from the pack.
export function stagePuzzle(state) {
  base(state);
  state.talked = true;
  state.oilTaken = true;
  state.flintTaken = true;
  state.lampOiled = true;
  takeItem(state, 'flint');
  state.pouring = 0.6;
  state.mara.x = 300;
  state.mara.face = -1;
  state.mara.targetX = null;
  state.mouse = { x: 254, y: 168, inside: true };
  state.hover = 'lamp';
  say(state, 'pourOil', 999);
  state.dialogue.until = 9999;
}

// The first talk: Mara meets Elias by the door, the lamp still dark, the
// oil can on its crate and the flint glinting in the rowboat.
export function stageDialogue(state) {
  base(state);
  state.talked = true;
  state.mara.x = 450;
  state.mara.face = -1;
  state.mara.targetX = null;
  state.mouse = { x: 380, y: 540, inside: true };
  state.hover = 'elias';
  say(state, 'intro', 999);
  state.dialogue.until = 9999;
}

// The ending: the lamp burns, the beam sweeps the storm, and the Meridian
// turns away from the rocks.
export function stageWin(state) {
  base(state);
  state.talked = true;
  state.oilTaken = true;
  state.flintTaken = true;
  state.lampOiled = true;
  state.lampLit = true;
  state.phase = 'won';
  state.wonAt = 1.0;
  state.ship.turning = true;
  state.ship.turn = 0.6;
  state.ship.x = 920;
  state.status = 'The lamp burns \u2014 the Meridian turns away from the rocks.';
  takeItem(state, 'flint');
  state.mara.x = 300;
  state.mara.face = -1;
  state.mara.targetX = null;
  state.mouse = { x: 640, y: 300, inside: true };
  state.hover = null;
  say(state, 'strike', 999);
  state.dialogue.until = 9999;
}

export const STAGES = {
  cover: stageCover,
  puzzle: stagePuzzle,
  dialogue: stageDialogue,
  win: stageWin,
};
