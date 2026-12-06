// input.js — turns clicks into the game: the keeper walks to the thing
// first and answers at once, then the job runs when he arrives. The puzzle
// is solved from the story — oil, then a spark — never by combining
// everything with everything.

import { WALK_TO } from './scene.js';
import { say, talkToKeeper } from './dialogue.js';
import { takeItem, removeItem, slotRects } from './inventory.js';
import { hotspotAt } from './hotspots.js';
import { blip, chime, pour, spark, chimeWin } from './audio.js';

// The keeper sets off toward a canvas x, facing the way she walks.
function walkTo(state, x) {
  const k = state.mara;
  if (Math.abs(k.x - x) < 4) {
    k.targetX = null;
    return true;
  }
  k.targetX = x;
  k.face = x > k.x ? 1 : -1;
  return false;
}

// Runs a job the moment the keeper arrives: the action itself.
function runJob(state, job) {
  state.busy = false;
  state.pending = null;
  if (job.kind === 'take-oil') {
    state.oilTaken = true;
    takeItem(state, 'oil');
    say(state, 'takeOil');
    chime();
  } else if (job.kind === 'take-flint') {
    state.flintTaken = true;
    takeItem(state, 'flint');
    say(state, 'takeFlint');
    chime();
  } else if (job.kind === 'talk') {
    talkToKeeper(state);
    blip();
  } else if (job.kind === 'pour-oil') {
    state.lampOiled = true;
    removeItem(state, 'oil');
    state.pouring = 1;
    say(state, 'pourOil');
    pour();
  } else if (job.kind === 'strike-flint') {
    state.lampLit = true;
    state.phase = 'won';
    state.wonAt = state.time;
    state.ship.turning = true;
    state.striking = 1;
    state.status = 'The lamp burns \u2014 the Meridian turns away from the rocks.';
    say(state, 'strike', 7);
    spark();
    chimeWin();
  } else if (job.kind === 'look-lamp-dark') {
    say(state, 'lampDark');
  } else if (job.kind === 'look-lamp-burns') {
    say(state, 'lampBurns');
  } else if (job.kind === 'spark-dry') {
    say(state, 'sparkDry');
  } else if (job.kind === 'oil-full') {
    say(state, 'oilFull');
  } else if (job.kind === 'look-ship') {
    say(state, state.lampLit ? 'lookShipLit' : 'lookShip');
  } else if (job.kind === 'look-door') {
    say(state, 'lookDoor');
  } else if (job.kind === 'look-rocks') {
    say(state, 'lookRocks');
  } else if (job.kind === 'look-boat') {
    say(state, 'lookBoat');
  }
}

// Decides what a click on a hotspot means, given the story so far.
function jobForHotspot(state, id) {
  if (id === 'oil') {
    return state.oilTaken ? null : { kind: 'take-oil', at: WALK_TO.oil };
  }
  if (id === 'flint') {
    return state.flintTaken ? null : { kind: 'take-flint', at: WALK_TO.flint };
  }
  if (id === 'elias') return { kind: 'talk', at: WALK_TO.elias };
  if (id === 'lamp') {
    if (state.lampLit) return { kind: 'look-lamp-burns', at: WALK_TO.lamp };
    if (state.selected === 'oil') {
      return state.lampOiled
        ? { kind: 'oil-full', at: WALK_TO.lamp }
        : { kind: 'pour-oil', at: WALK_TO.lamp };
    }
    if (state.selected === 'flint') {
      return state.lampOiled
        ? { kind: 'strike-flint', at: WALK_TO.lamp }
        : { kind: 'spark-dry', at: WALK_TO.lamp };
    }
    return { kind: 'look-lamp-dark', at: WALK_TO.lamp };
  }
  if (id === 'ship') return { kind: 'look-ship', at: WALK_TO.ship };
  if (id === 'door') return { kind: 'look-door', at: WALK_TO.door };
  if (id === 'rocks') return { kind: 'look-rocks', at: WALK_TO.rocks };
  if (id === 'boat') return { kind: 'look-boat', at: WALK_TO.boat };
  return null;
}

// Handles one click in canvas coordinates.
export function handleClick(state, x, y) {
  if (state.phase === 'won' && state.time - state.wonAt > 2.5) {
    // The win banner's "Play again" button.
    if (x >= 440 && x <= 640 && y >= 392 && y <= 434) {
      return 'restart';
    }
  }
  // Clicking an inventory slot holds that item up, or puts it away.
  for (const slot of slotRects()) {
    if (x >= slot.x && x <= slot.x + slot.w && y >= slot.y && y <= slot.y + slot.h) {
      const item = state.inventory[slot.id] || null;
      if (item) {
        state.selected = state.selected === item ? null : item;
        blip();
      }
      return null;
    }
  }
  const hotspot = hotspotAt(state, x, y);
  if (hotspot) {
    const job = jobForHotspot(state, hotspot.id);
    if (!job) {
      if (hotspot.id === 'oil' || hotspot.id === 'flint') say(state, 'takeAgain');
      return null;
    }
    // Mara answers at once: she turns and sets off, and the job runs
    // the moment she arrives. Nothing makes the player wait in silence.
    // When she is already standing there, the job runs right away.
    state.status = 'Mara hurries to ' + hotspot.label + '…';
    state.busy = true;
    state.pending = job;
    if (walkTo(state, job.at)) runJob(state, job);
    blip();
    return null;
  }
  // Empty ground: just walk there.
  if (y >= 560 && y <= 720) {
    state.busy = false;
    state.pending = null;
    state.status = 'Mara walks the cliff path.';
    walkTo(state, Math.max(60, Math.min(1220, x)));
    blip();
  }
  return null;
}

// Advances Mara each frame: walks toward her target, and runs the
// pending job the moment she arrives.
export function updateKeeper(state, dt) {
  const k = state.mara;
  if (k.targetX !== null) {
    const dx = k.targetX - k.x;
    const step = k.speed * dt;
    if (Math.abs(dx) <= step) {
      k.x = k.targetX;
      k.targetX = null;
      if (state.pending) runJob(state, state.pending);
      else state.status = 'Relight the lamp before the Meridian hits the rocks.';
    } else {
      k.x += Math.sign(dx) * step;
      k.step += dt * 9;
    }
  }
  if (state.pouring > 0) state.pouring = Math.max(0, state.pouring - dt * 0.5);
  if (state.striking > 0) state.striking = Math.max(0, state.striking - dt * 0.7);
  if (state.ship.turning) {
    state.ship.turn = Math.min(1, state.ship.turn + dt * 0.25);
    state.ship.x = Math.max(700, state.ship.x - dt * 22);
  }
}
