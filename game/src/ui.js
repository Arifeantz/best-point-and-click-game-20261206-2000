// ui.js — the frame around the scene: the title bar, the status line, and
// the win banner. The scene itself is painted by art.js; this file paints
// the words that sit on top of it.

import { VIEW_W } from './scene.js';

// The title bar across the top, with the game's name and its one objective.
export function drawTitleBar(ctx, state) {
  ctx.fillStyle = 'rgba(8, 12, 22, 0.72)';
  ctx.fillRect(0, 0, VIEW_W, 52);
  ctx.fillStyle = '#c9a227';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('The Lighthouse Keeper\u2019s Last Lamp', 24, 20);
  ctx.fillStyle = '#d8e2f0';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(state.phase === 'won' ? 'The light holds.' : 'Relight the lamp before the Meridian hits the rocks.', VIEW_W - 24, 20);
  ctx.fillStyle = 'rgba(201, 162, 39, 0.6)';
  ctx.fillRect(0, 52, VIEW_W, 2);
}

// The status line just above the inventory strip: what Mara is doing now.
export function drawStatus(ctx, state) {
  ctx.fillStyle = '#d8e2f0';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.status, VIEW_W / 2, 610);
}

// The win banner, shown once the lamp burns and the ship has turned away:
// the story's ending, and a button to play it again.
export function drawWinBanner(ctx, state) {
  if (state.phase !== 'won' || state.time - state.wonAt < 2.0) return;
  const alpha = Math.min(1, (state.time - state.wonAt - 2.0) * 1.5);
  ctx.save();
  ctx.globalAlpha = alpha;
  // A short banner across the middle, so the lamp, the beam, the ship and
  // both characters stay visible around it.
  ctx.fillStyle = 'rgba(8, 12, 22, 0.82)';
  ctx.fillRect(190, 190, 700, 250);
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 3;
  ctx.strokeRect(190, 190, 700, 250);

  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('THE LIGHT HOLDS', 540, 232);

  ctx.fillStyle = '#e8e2d4';
  ctx.font = '18px Georgia, serif';
  ctx.fillText('The Meridian turns away from the rocks,', 540, 286);
  ctx.fillText('sails catching the light. Elias clasps your shoulder:', 540, 314);
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText('\u201cYou did it, Mara. The lamp burns again.\u201d', 540, 348);

  // Play again button.
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(440, 392, 200, 42);
  ctx.fillStyle = '#141210';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('Play again', 540, 414);
  ctx.restore();
}
