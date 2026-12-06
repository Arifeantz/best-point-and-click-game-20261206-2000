// main.js — boots the game: fits the canvas to the window, wires the
// mouse, runs the frame loop, and paints the scene and the interface in
// order. The game itself lives in the other files; this one only starts it.

import { VIEW_W, VIEW_H, freshState } from './scene.js';
import { drawScene } from './art.js';
import { drawDialogue } from './dialogue.js';
import { drawInventory } from './inventory.js';
import { hotspotAt, drawHotspotGlow, drawCursorLabel } from './hotspots.js';
import { handleClick, updateKeeper } from './input.js';
import { drawTitleBar, drawStatus, drawWinBanner } from './ui.js';
import { STAGES } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = freshState();

// A screenshot staging, chosen by ?shot=cover|puzzle|dialogue|win.
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot && STAGES[shot]) STAGES[shot](state);

// Fits the 1280x720 canvas into the window, keeping its shape.
function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.style.width = Math.floor(VIEW_W * scale) + 'px';
  canvas.style.height = Math.floor(VIEW_H * scale) + 'px';
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

// Translates a mouse event into canvas coordinates.
function toCanvas(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

canvas.addEventListener('mousemove', (event) => {
  const p = toCanvas(event);
  state.mouse = { x: p.x, y: p.y, inside: true };
  const hotspot = hotspotAt(state, p.x, p.y);
  state.hover = hotspot ? hotspot.id : null;
  canvas.style.cursor = state.hover ? 'pointer' : 'default';
});

canvas.addEventListener('mouseleave', () => {
  state.mouse.inside = false;
  state.hover = null;
});

canvas.addEventListener('click', (event) => {
  const p = toCanvas(event);
  const action = handleClick(state, p.x, p.y);
  if (action === 'restart') {
    const fresh = freshState();
    Object.assign(state, fresh);
    state.time = 0;
  }
});

// One frame: advance the clock, the storm, and Mara, then paint.
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;

  // Lightning: a strike every few seconds, fading fast.
  if (state.time >= state.nextFlash) {
    state.flash = 1;
    state.nextFlash = state.time + 5 + Math.random() * 6;
  }
  if (state.flash > 0) state.flash = Math.max(0, state.flash - dt * 2.2);

  updateKeeper(state, dt);

  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawScene(ctx, state);
  drawHotspotGlow(ctx, state);
  drawTitleBar(ctx, state);
  drawDialogue(ctx, state);
  drawStatus(ctx, state);
  drawInventory(ctx, state);
  drawWinBanner(ctx, state);
  drawCursorLabel(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// For the screenshot harness: the game reports when it is ready.
window.__game = { state, ready: true };
