// dialogue.js — what people say, and what they remember. Elias the keeper
// answers from the story, not from a menu: his lines change with what the
// player has already done, so the scene is worth re-reading.

const LINES = {
  intro: {
    speaker: 'Elias, the keeper',
    text: 'The lamp\u2019s gone out, and the Meridian\u2019s heading for the rocks! I need oil for the lamp \u2014 and a spark to light it.',
  },
  reminder: {
    speaker: 'Elias, the keeper',
    text: 'The oil can\u2019s on the crate, the flint\u2019s in the rowboat. Quick now \u2014 the tide won\u2019t wait.',
  },
  oilReady: {
    speaker: 'Elias, the keeper',
    text: 'Oil\u2019s in the lamp now. One spark and she\u2019ll burn.',
  },
  lit: {
    speaker: 'Elias, the keeper',
    text: 'She burns! The Meridian will see us now.',
  },
  takeOil: {
    speaker: 'You',
    text: 'You take the oil can. It sloshes, heavy and full.',
  },
  takeFlint: {
    speaker: 'You',
    text: 'A flint, cold and sharp \u2014 one good strike and it\u2019ll spark.',
  },
  lampDark: {
    speaker: 'You',
    text: 'The lamp room is dark. The lamp needs oil \u2014 and a spark.',
  },
  pourOil: {
    speaker: 'You',
    text: 'You pour the oil in. The lamp drinks it, dark and ready.',
  },
  sparkDry: {
    speaker: 'You',
    text: 'A spark alone won\u2019t light an empty lamp. It needs oil first.',
  },
  oilFull: {
    speaker: 'You',
    text: 'The lamp\u2019s full already. It only wants a spark now.',
  },
  strike: {
    speaker: 'You',
    text: 'The flint strikes \u2014 and the lamp catches! Light floods the storm.',
  },
  lampBurns: {
    speaker: 'You',
    text: 'The lamp burns bright. The Meridian turns away from the rocks.',
  },
  lookShip: {
    speaker: 'You',
    text: 'The Meridian, sails straining, running straight for the rocks.',
  },
  lookShipLit: {
    speaker: 'You',
    text: 'The Meridian turns, sails catching the light \u2014 she\u2019s seen us!',
  },
  lookDoor: {
    speaker: 'You',
    text: 'Elias\u2019s door, shut against the storm. Everything he needs is out here.',
  },
  lookRocks: {
    speaker: 'You',
    text: 'The black rocks. Three ships have died on them \u2014 not tonight, if the lamp holds.',
  },
  lookBoat: {
    speaker: 'You',
    text: 'The old rowboat. Something glints inside it.',
  },
  takeAgain: {
    speaker: 'You',
    text: 'Already in your pack.',
  },
};

// Shows a line in the dialogue box for a few seconds.
export function say(state, key, seconds = 6) {
  const line = LINES[key];
  if (!line) return;
  state.dialogue = { speaker: line.speaker, text: line.text, until: state.time + seconds };
}

// Elias remembers what the player has done: the line he gives depends on
// the state of the puzzle, not on a fixed script.
export function talkToKeeper(state) {
  if (state.lampLit) {
    say(state, 'lit');
  } else if (state.lampOiled) {
    say(state, 'oilReady');
  } else if (!state.talked) {
    state.talked = true;
    say(state, 'intro', 7);
  } else {
    say(state, 'reminder');
  }
}

// Renders the dialogue box at the bottom of the screen, above the
// inventory strip. Returns nothing when no line is showing.
export function drawDialogue(ctx, state) {
  const d = state.dialogue;
  if (!d || state.time > d.until) return;
  // The box sits just under the title bar, so it never hides a hotspot in
  // the scene below it.
  const boxX = 190, boxY = 58, boxW = 900, boxH = 74;
  ctx.fillStyle = 'rgba(8, 12, 22, 0.88)';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 2;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  ctx.fillStyle = '#c9a227';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(d.speaker, boxX + 18, boxY + 10);

  ctx.fillStyle = '#e8e2d4';
  ctx.font = '17px Georgia, serif';
  wrapText(ctx, d.text, boxX + 18, boxY + 34, boxW - 36, 22);
}

// Word-wraps text inside the dialogue box.
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let row = 0;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y + row * lineHeight);
      line = word;
      row++;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, y + row * lineHeight);
}
