// hotspots.js — finds what the cursor is over and says what will answer
// back. The label is the cursor's voice: it names the action before the
// player commits to it.

import { HOTSPOTS } from './scene.js';

function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

// The hotspot under a canvas point, or null. Elias is checked first, since
// he stands in front of the lighthouse door.
export function hotspotAt(state, x, y) {
  const order = ['elias', 'lamp', 'oil', 'flint', 'ship', 'boat', 'rocks', 'door'];
  for (const id of order) {
    const h = HOTSPOTS.find((item) => item.id === id);
    if (h && inside(h, x, y)) return h;
  }
  return null;
}

// What the cursor should say about a hotspot: the verb, the thing, and —
// when the player is holding an item up — the use it would make of it.
export function cursorLabel(state, hotspot) {
  if (!hotspot) return null;
  const held = state.selected;
  if (held === 'oil' && hotspot.id === 'lamp') {
    return state.lampOiled ? 'The lamp is full already' : 'Pour oil into the lamp';
  }
  if (held === 'flint' && hotspot.id === 'lamp') {
    if (state.lampLit) return 'The lamp burns already';
    return state.lampOiled ? 'Strike the flint — light the lamp' : 'Strike the flint (the lamp is empty)';
  }
  if (held && hotspot.id === 'lamp') return 'Use ' + held + ' on the lamp';
  if (hotspot.id === 'oil' && state.oilTaken) return null;
  if (hotspot.id === 'flint' && state.flintTaken) return null;
  return `${hotspot.verb} ${hotspot.label}`;
}

// A soft glow around the hotspot under the cursor, so the usable things in
// the scene show themselves before the player clicks.
export function drawHotspotGlow(ctx, state) {
  const h = state.hover ? HOTSPOTS.find((item) => item.id === state.hover) : null;
  if (!h) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 216, 138, 0.9)';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);
  ctx.strokeRect(h.x - 4, h.y - 4, h.w + 8, h.h + 8);
  ctx.restore();
}

// The label that follows the cursor, naming what a click would do.
export function drawCursorLabel(ctx, state) {
  const m = state.mouse;
  if (!m.inside) return;
  const label = state.hover
    ? cursorLabel(state, HOTSPOTS.find((h) => h.id === state.hover))
    : null;
  const text = label || (state.selected ? 'Click somewhere to use it, or click it again to put it away' : null);
  if (!text) return;
  ctx.font = 'bold 14px Georgia, serif';
  const w = ctx.measureText(text).width + 20;
  let x = m.x + 18;
  let y = m.y + 16;
  if (x + w > 1270) x = m.x - w - 10;
  if (y + 30 > 710) y = m.y - 34;
  ctx.fillStyle = 'rgba(8, 12, 22, 0.92)';
  ctx.fillRect(x, y, w, 26);
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, 26);
  ctx.fillStyle = '#ffd98a';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 10, y + 14);
}
