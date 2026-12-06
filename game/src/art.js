// art.js — paints the whole scene onto the canvas: the storm sky, the sea,
// the lighthouse, the keeper, the ship, and the rain. Every shape is drawn
// here, in code, from the game's own palette; no image file is loaded.

// A small deterministic hash, so the rain and the waves keep their shape
// from frame to frame instead of flickering at random.
function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawSky(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, 470);
  g.addColorStop(0, '#0b1526');
  g.addColorStop(0.55, '#16283f');
  g.addColorStop(1, '#2c4258');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 470);

  // The moon, half-hidden behind the storm cloud.
  ctx.fillStyle = 'rgba(232, 228, 196, 0.9)';
  ellipse(ctx, 1050, 110, 42, 42);
  ctx.fillStyle = 'rgba(232, 228, 196, 0.12)';
  ellipse(ctx, 1050, 110, 90, 90);

  // Low storm clouds drifting across the sky.
  ctx.fillStyle = 'rgba(10, 18, 32, 0.85)';
  for (let i = 0; i < 6; i++) {
    const cx = ((hash(i + 3) * 1400 + state.time * (6 + i * 2)) % 1500) - 110;
    const cy = 40 + hash(i + 11) * 160;
    ellipse(ctx, cx, cy, 150 + hash(i) * 60, 26 + hash(i + 5) * 14);
    ellipse(ctx, cx + 90, cy + 12, 110, 20);
  }
}

function drawSea(ctx, state) {
  const g = ctx.createLinearGradient(0, 470, 0, 620);
  g.addColorStop(0, '#1d3a4d');
  g.addColorStop(1, '#0d1f30');
  ctx.fillStyle = g;
  ctx.fillRect(0, 470, 1280, 150);

  // Rolling wave lines, brighter where the moon catches them.
  ctx.strokeStyle = 'rgba(150, 190, 215, 0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    const y = 490 + row * 28;
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 16) {
      const wy = y + Math.sin(x * 0.02 + state.time * 1.4 + row * 2.1) * 5;
      if (x === 0) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();
  }

  // Whitecaps breaking on the rocks.
  ctx.fillStyle = 'rgba(220, 235, 245, 0.5)';
  for (let i = 0; i < 8; i++) {
    const fx = 1140 + hash(i + 40) * 130;
    const fy = 500 + hash(i + 60) * 40 + Math.sin(state.time * 2 + i) * 3;
    ellipse(ctx, fx, fy, 14 + hash(i + 9) * 10, 3);
  }
}

function drawShip(ctx, state) {
  const ship = state.ship;
  const bob = Math.sin(state.time * 1.1) * 4;
  const tilt = Math.sin(state.time * 0.9) * 0.06 + ship.turn * 0.12;
  ctx.save();
  ctx.translate(ship.x, ship.y + bob);
  ctx.rotate(tilt);
  // Hull, dark against the sea.
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.moveTo(-80, 0); ctx.lineTo(80, 0); ctx.lineTo(62, 26); ctx.lineTo(-58, 26);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(-80, -4, 160, 6);
  // Masts and straining sails.
  ctx.strokeStyle = '#2c2115'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-38, -4); ctx.lineTo(-38, -72); ctx.moveTo(34, -4); ctx.lineTo(34, -64); ctx.stroke();
  ctx.fillStyle = '#d9cdb2';
  ctx.beginPath(); ctx.moveTo(-38, -70); ctx.lineTo(6, -66); ctx.lineTo(-38, -14); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(34, -62); ctx.lineTo(70, -58); ctx.lineTo(34, -12); ctx.closePath(); ctx.fill();
  // A small lantern at the stern, the only warm light out there.
  ctx.fillStyle = '#ffca6a';
  ellipse(ctx, -72, -10, 4, 5);
  ctx.restore();
}

function drawRocks(ctx, state) {
  ctx.fillStyle = '#10161f';
  ctx.beginPath();
  ctx.moveTo(1110, 520); ctx.lineTo(1140, 448); ctx.lineTo(1180, 470);
  ctx.lineTo(1215, 430); ctx.lineTo(1250, 478); ctx.lineTo(1280, 452);
  ctx.lineTo(1280, 520); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(200, 220, 235, 0.25)';
  ctx.beginPath();
  ctx.moveTo(1140, 448); ctx.lineTo(1180, 470); ctx.lineTo(1160, 486); ctx.lineTo(1148, 470);
  ctx.closePath(); ctx.fill();
}

function drawGround(ctx, state) {
  const g = ctx.createLinearGradient(0, 600, 0, 720);
  g.addColorStop(0, '#2e2a22');
  g.addColorStop(1, '#17130e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 600, 1280, 120);

  // The worn path the keeper walks, lighter where feet have passed.
  ctx.fillStyle = 'rgba(120, 105, 80, 0.35)';
  ctx.fillRect(0, 606, 1280, 10);

  // Grass tufts and stones, swaying a little in the wind.
  ctx.strokeStyle = '#3d4a2a';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const gx = hash(i + 100) * 1280;
    const sway = Math.sin(state.time * 1.8 + i) * 3;
    ctx.beginPath();
    ctx.moveTo(gx, 612); ctx.lineTo(gx + sway, 600 - hash(i + 7) * 8);
    ctx.moveTo(gx + 4, 612); ctx.lineTo(gx + 4 + sway, 602 - hash(i + 21) * 7);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(90, 85, 75, 0.8)';
  for (let i = 0; i < 14; i++) {
    ellipse(ctx, hash(i + 200) * 1280, 640 + hash(i + 300) * 60, 6 + hash(i) * 8, 4);
  }
}

function drawLighthouse(ctx, state) {
  // The tower, tapering as it rises, in red and white bands.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(200, 600); ctx.lineTo(304, 600); ctx.lineTo(284, 222); ctx.lineTo(220, 222);
  ctx.closePath(); ctx.clip();
  const bands = ['#e8e2d4', '#a33327', '#e8e2d4', '#a33327', '#e8e2d4'];
  for (let i = 0; i < bands.length; i++) {
    ctx.fillStyle = bands[i];
    ctx.fillRect(190, 222 + i * 76, 130, 76);
  }
  // Weather stains and shading so the paint reads as old.
  ctx.fillStyle = 'rgba(20, 20, 30, 0.18)';
  ctx.fillRect(272, 222, 40, 378);
  ctx.restore();

  // The gallery and its railing.
  ctx.fillStyle = '#1c1a18';
  ctx.fillRect(196, 214, 112, 12);
  ctx.strokeStyle = '#1c1a18'; ctx.lineWidth = 3;
  for (let x = 204; x <= 300; x += 12) {
    ctx.beginPath(); ctx.moveTo(x, 214); ctx.lineTo(x, 196); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(198, 196); ctx.lineTo(306, 196); ctx.stroke();

  // The lamp room: dark glass while the lamp is out, burning gold when lit.
  const lit = state.lampLit;
  ctx.fillStyle = '#141210';
  ctx.fillRect(208, 138, 92, 60);
  ctx.fillStyle = lit ? '#ffd98a' : '#22303f';
  ctx.fillRect(216, 146, 76, 44);
  ctx.strokeStyle = '#141210'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(254, 146); ctx.lineTo(254, 190); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(216, 168); ctx.lineTo(292, 168); ctx.stroke();
  if (lit) {
    ctx.fillStyle = 'rgba(255, 210, 120, 0.35)';
    ellipse(ctx, 254, 168, 70, 46);
  }
  // The domed cap.
  ctx.fillStyle = '#1c1a18';
  ctx.beginPath(); ctx.moveTo(204, 138); ctx.lineTo(300, 138); ctx.lineTo(288, 118); ctx.lineTo(216, 118); ctx.closePath(); ctx.fill();
  ctx.fillRect(250, 106, 8, 14);

  // The keeper's door, shut against the storm.
  ctx.fillStyle = '#2e2015';
  ctx.beginPath();
  ctx.moveTo(226, 600); ctx.lineTo(226, 532);
  ctx.quadraticCurveTo(254, 512, 282, 532); ctx.lineTo(282, 600); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c9a227';
  ellipse(ctx, 274, 560, 3, 3);

  // The beam, sweeping the storm once the lamp burns.
  if (lit) {
    const angle = -0.5 + Math.sin(state.time * 0.55) * 0.55;
    const bx = 254, by = 168;
    const len = 900;
    const spread = 0.16;
    const grad = ctx.createLinearGradient(bx, by, bx + Math.cos(angle) * len, by + Math.sin(angle) * len);
    grad.addColorStop(0, 'rgba(255, 220, 140, 0.55)');
    grad.addColorStop(1, 'rgba(255, 220, 140, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + Math.cos(angle - spread) * len, by + Math.sin(angle - spread) * len);
    ctx.lineTo(bx + Math.cos(angle + spread) * len, by + Math.sin(angle + spread) * len);
    ctx.closePath(); ctx.fill();
    // Light pooling on the sea where the beam lands.
    ctx.fillStyle = 'rgba(255, 220, 140, 0.18)';
    ellipse(ctx, bx + Math.cos(angle) * 620, 520, 120, 10);
  }
}

function drawCrateAndOil(ctx, state) {
  // The crate the oil can sits on.
  ctx.fillStyle = '#4a341f';
  ctx.fillRect(748, 548, 78, 52);
  ctx.strokeStyle = '#2c1e10'; ctx.lineWidth = 3;
  ctx.strokeRect(748, 548, 78, 52);
  ctx.beginPath(); ctx.moveTo(748, 548); ctx.lineTo(826, 600); ctx.moveTo(826, 548); ctx.lineTo(748, 600); ctx.stroke();

  if (!state.oilTaken) {
    // The oil can: dark metal, a spout, and a handle the player can see.
    ctx.fillStyle = '#2b2f36';
    ctx.fillRect(762, 512, 42, 36);
    ctx.fillStyle = '#3d434d';
    ctx.fillRect(762, 512, 42, 8);
    ctx.beginPath(); ctx.moveTo(804, 518); ctx.lineTo(824, 508); ctx.lineTo(824, 516); ctx.lineTo(804, 526); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#2b2f36'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(783, 508, 10, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.fillRect(766, 516, 4, 28);
  }
}

function drawRowboat(ctx, state) {
  // The old rowboat, beached on the right, where the flint lies.
  ctx.fillStyle = '#5a3d24';
  ctx.beginPath();
  ctx.moveTo(950, 596); ctx.lineTo(1100, 596); ctx.lineTo(1080, 636); ctx.lineTo(972, 636);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3d2812';
  ctx.fillRect(962, 606, 116, 6);
  ctx.fillRect(986, 600, 8, 30);
  ctx.fillRect(1050, 600, 8, 30);
  ctx.strokeStyle = '#2c1c0c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(950, 596); ctx.lineTo(1100, 596); ctx.stroke();

  if (!state.flintTaken) {
    // The flint: a grey shard with a cold glint, easy to spot once you look.
    ctx.fillStyle = '#8d9299';
    ctx.beginPath();
    ctx.moveTo(1018, 596); ctx.lineTo(1034, 588); ctx.lineTo(1044, 596); ctx.lineTo(1030, 600);
    ctx.closePath(); ctx.fill();
    const glint = 0.5 + 0.5 * Math.sin(state.time * 3);
    ctx.fillStyle = `rgba(255, 255, 255, ${0.4 + glint * 0.5})`;
    ctx.beginPath();
    ctx.moveTo(1031, 582); ctx.lineTo(1033, 588); ctx.lineTo(1039, 590); ctx.lineTo(1033, 592);
    ctx.lineTo(1031, 598); ctx.lineTo(1029, 592); ctx.lineTo(1023, 590); ctx.lineTo(1029, 588);
    ctx.closePath(); ctx.fill();
  }
}

// Mara, the keeper's apprentice — the player. She is smaller than Elias,
// in a brown coat with a red scarf, a satchel on her hip, and her hair in a
// bun: a silhouette that reads as hers from across the scene.
function drawMara(ctx, state) {
  const k = state.mara;
  const walking = k.targetX !== null;
  const swing = walking ? Math.sin(k.step) * 9 : 0;
  const bob = walking ? Math.abs(Math.sin(k.step)) * 3 : Math.sin(state.time * 1.2) * 1.5;
  const x = k.x;
  const y = k.y - bob;
  const f = k.face;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(f, 1);

  // Shadow on the path.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ellipse(ctx, 0, 2 + bob, 24, 6);

  // Legs and boots, swinging as she walks.
  ctx.strokeStyle = '#2a2620'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -32); ctx.lineTo(-5 + swing, -2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -32); ctx.lineTo(5 - swing, -2); ctx.stroke();
  ctx.fillStyle = '#1c1813';
  ellipse(ctx, -5 + swing, -1, 6, 4);
  ellipse(ctx, 5 - swing, -1, 6, 4);

  // The brown coat, flaring a little as she moves.
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath();
  ctx.moveTo(-12, -72); ctx.lineTo(12, -72); ctx.lineTo(18, -28); ctx.lineTo(-18, -28);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#54381f';
  ctx.fillRect(-18, -40, 36, 4);
  // The red scarf, its tail fluttering behind her.
  ctx.fillStyle = '#a33327';
  ctx.fillRect(-12, -74, 24, 7);
  const flutter = Math.sin(state.time * 3 + k.step) * 3;
  ctx.beginPath();
  ctx.moveTo(-10, -70); ctx.lineTo(-22, -64 + flutter); ctx.lineTo(-20, -58 + flutter); ctx.lineTo(-8, -66);
  ctx.closePath(); ctx.fill();
  // The satchel on her hip.
  ctx.fillStyle = '#3d2812';
  ctx.fillRect(-20, -52, 10, 12);

  // Her arm, reaching out when she pours or strikes.
  const armSwing = walking ? Math.sin(k.step) * 4 : Math.sin(state.time * 1.2) * 2;
  ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(9, -66); ctx.lineTo(20, -48 + armSwing); ctx.stroke();

  // Head, hair in a bun, no hat — she is the young one.
  ctx.fillStyle = '#d9a986';
  ellipse(ctx, 0, -82, 10, 11);
  ctx.fillStyle = '#3a2c1c';
  ctx.beginPath(); ctx.ellipse(0, -88, 11, 7, 0, Math.PI, 0); ctx.fill();
  ellipse(ctx, -8, -94, 5, 5);

  // The pour: arm up to the lamp, oil running down.
  if (state.pouring > 0) {
    ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(9, -66); ctx.lineTo(22, -86); ctx.stroke();
    ctx.strokeStyle = '#3a2a12'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(22, -86); ctx.lineTo(22, -64); ctx.stroke();
  }
  // The strike: a star of sparks at the lamp.
  if (state.striking > 0) {
    ctx.fillStyle = `rgba(255, 240, 180, ${state.striking})`;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + state.time * 4;
      ellipse(ctx, 28 + Math.cos(a) * 12, -86 + Math.sin(a) * 12, 3, 3);
    }
  }
  ctx.restore();
}

// Elias, the old keeper, waits by the lighthouse door. Tall, bearded, in
// his yellow oilskin coat with his lantern: the silhouette the whole game
// is named after. He does not walk — he watches, and he remembers.
function drawElias(ctx, state) {
  const e = state.elias;
  const bob = Math.sin(state.time * 1.2) * 1.5;
  const x = e.x;
  const y = e.y - bob;
  const f = e.face;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(f, 1);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ellipse(ctx, 0, 2 + bob, 26, 6);

  // Legs, planted in the storm.
  ctx.strokeStyle = '#2a2620'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(-6, -2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(6, -2); ctx.stroke();
  ctx.fillStyle = '#1c1813';
  ellipse(ctx, -6, -1, 7, 4);
  ellipse(ctx, 6, -1, 7, 4);

  // The yellow oilskin coat — his silhouette, readable from across the scene.
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.moveTo(-14, -78); ctx.lineTo(14, -78); ctx.lineTo(20, -30); ctx.lineTo(-20, -30);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a8841c';
  ctx.fillRect(-20, -44, 40, 5);
  ctx.fillStyle = '#8a6d15';
  ctx.beginPath(); ctx.moveTo(-14, -78); ctx.lineTo(-8, -78); ctx.lineTo(-8, -30); ctx.lineTo(-14, -30); ctx.closePath(); ctx.fill();

  // The arm holding the lantern, swaying gently.
  const armSwing = Math.sin(state.time * 1.2) * 2;
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(10, -72); ctx.lineTo(22, -52 + armSwing); ctx.stroke();
  // The lantern, warm and steady.
  ctx.fillStyle = '#20242a';
  ctx.fillRect(18, -52 + armSwing, 12, 16);
  ctx.fillStyle = '#ffca6a';
  ctx.fillRect(21, -49 + armSwing, 6, 10);
  ctx.fillStyle = 'rgba(255, 200, 106, 0.25)';
  ellipse(ctx, 24, -44 + armSwing, 16, 14);

  // Head, white beard, and wide-brimmed hat.
  ctx.fillStyle = '#d9a986';
  ellipse(ctx, 0, -88, 11, 12);
  ctx.fillStyle = '#e8e2d4';
  ctx.beginPath();
  ctx.moveTo(-10, -84); ctx.lineTo(10, -84); ctx.lineTo(4, -62); ctx.lineTo(-4, -62);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a2c1c';
  ctx.beginPath(); ctx.ellipse(0, -96, 20, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -100, 11, 8, 0, Math.PI, 0); ctx.fill();
  ctx.fillRect(-11, -104, 22, 6);
  ctx.restore();
}

function drawRain(ctx, state) {
  ctx.strokeStyle = 'rgba(180, 200, 220, 0.35)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 90; i++) {
    const rx = (hash(i + 1) * 1400 + state.time * 90) % 1400 - 60;
    const ry = (hash(i + 50) * 800 + state.time * 520) % 800 - 40;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 6, ry + 16);
    ctx.stroke();
  }
}

// Paints one frame of the game. Called every animation frame by main.js.
export function drawScene(ctx, state) {
  drawSky(ctx, state);
  drawSea(ctx, state);
  drawShip(ctx, state);
  drawRocks(ctx, state);
  drawGround(ctx, state);
  drawLighthouse(ctx, state);
  drawCrateAndOil(ctx, state);
  drawRowboat(ctx, state);
  drawElias(ctx, state);
  drawMara(ctx, state);
  drawRain(ctx, state);

  // Lightning: a brief white wash over the whole scene.
  if (state.flash > 0) {
    ctx.fillStyle = `rgba(220, 230, 255, ${state.flash * 0.22})`;
    ctx.fillRect(0, 0, 1280, 720);
  }
}
