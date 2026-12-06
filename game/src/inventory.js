// inventory.js — the player's pack and the strip at the bottom of the
// screen. Two objects, each with its own picture and name, and the one the
// player is holding up is shown raised and lit.

export const ITEMS = {
  oil: { name: 'Oil can', blurb: 'heavy and full.' },
  flint: { name: 'Flint', blurb: 'one strike sparks.' },
};

const STRIP = { x: 480, y: 636, slot: 76, gap: 12 };

// Adds an item to the pack, once only.
export function takeItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

// Drops an item from the pack (poured into the lamp, for instance).
export function removeItem(state, id) {
  state.inventory = state.inventory.filter((item) => item !== id);
  if (state.selected === id) state.selected = null;
}

// The two slots' rectangles, so input can tell which one was clicked.
export function slotRects() {
  return [
    { id: 0, x: STRIP.x, y: STRIP.y, w: STRIP.slot, h: STRIP.slot },
    { id: 1, x: STRIP.x + STRIP.slot + STRIP.gap, y: STRIP.y, w: STRIP.slot, h: STRIP.slot },
  ];
}

// Draws one item's little picture inside its slot.
function drawItemIcon(ctx, id, x, y, size) {
  if (id === 'oil') {
    ctx.fillStyle = '#2b2f36';
    ctx.fillRect(x + size * 0.22, y + size * 0.42, size * 0.5, size * 0.4);
    ctx.fillStyle = '#3d434d';
    ctx.fillRect(x + size * 0.22, y + size * 0.42, size * 0.5, size * 0.12);
    ctx.beginPath();
    ctx.moveTo(x + size * 0.68, y + size * 0.46);
    ctx.lineTo(x + size * 0.86, y + size * 0.38);
    ctx.lineTo(x + size * 0.86, y + size * 0.48);
    ctx.lineTo(x + size * 0.68, y + size * 0.54);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#2b2f36'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x + size * 0.47, y + size * 0.4, size * 0.12, Math.PI, 0); ctx.stroke();
  } else if (id === 'flint') {
    ctx.fillStyle = '#8d9299';
    ctx.beginPath();
    ctx.moveTo(x + size * 0.24, y + size * 0.62);
    ctx.lineTo(x + size * 0.42, y + size * 0.3);
    ctx.lineTo(x + size * 0.76, y + size * 0.58);
    ctx.lineTo(x + size * 0.58, y + size * 0.76);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.beginPath();
    ctx.moveTo(x + size * 0.44, y + size * 0.34);
    ctx.lineTo(x + size * 0.52, y + size * 0.44);
    ctx.lineTo(x + size * 0.6, y + size * 0.36);
    ctx.closePath(); ctx.fill();
  }
}

// Draws the inventory strip: a labelled bar with two slots and the name of
// whatever the player is holding up.
export function drawInventory(ctx, state) {
  const slots = slotRects();
  ctx.fillStyle = 'rgba(8, 12, 22, 0.88)';
  ctx.fillRect(400, 624, 480, 88);
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 2;
  ctx.strokeRect(400, 624, 480, 88);

  ctx.fillStyle = '#c9a227';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('PACK', 414, 674);

  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i];
    const item = state.inventory[i] || null;
    const isSelected = item !== null && state.selected === item;
    ctx.fillStyle = isSelected ? 'rgba(201, 162, 39, 0.35)' : 'rgba(255, 255, 255, 0.06)';
    ctx.fillRect(slot.x, slot.y, slot.w, slot.h);
    ctx.strokeStyle = isSelected ? '#ffd98a' : '#5a5344';
    ctx.lineWidth = isSelected ? 3 : 1;
    ctx.strokeRect(slot.x, slot.y, slot.w, slot.h);
    if (item) {
      drawItemIcon(ctx, item, slot.x, slot.y, slot.w);
    } else {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.font = '12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('\u2014', slot.x + slot.w / 2, slot.y + slot.h / 2 - 6);
    }
  }

  // The name of the item held up, or a hint while the pack is empty.
  ctx.fillStyle = '#e8e2d4';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const held = state.selected ? ITEMS[state.selected] : null;
  const label = held
    ? `${held.name} \u2014 ${held.blurb}`
    : state.inventory.length === 0
      ? 'Pack empty \u2014 click to take.'
      : 'Click an item to hold it up.';
  ctx.fillText(label, 660, 674);
}
