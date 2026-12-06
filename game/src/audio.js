// audio.js — the game's sounds, made with the Web Audio oscillator and
// noise, so the game ships no sound files and loads nothing over the
// network. The context starts on the first click, as browsers require.

let ctx = null;

function audio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, when = 0) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ac.currentTime + when);
  amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + dur);
  osc.connect(amp);
  amp.connect(ac.destination);
  osc.start(ac.currentTime + when);
  osc.stop(ac.currentTime + when + dur);
}

function noiseBurst(dur, gain, filterFreq) {
  const ac = audio();
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter);
  filter.connect(amp);
  amp.connect(ac.destination);
  src.start();
}

// A soft click for walking and selecting.
export function blip() {
  tone(620, 0.07, 'sine', 0.08);
}

// Two rising notes when Mara picks something up.
export function chime() {
  tone(523, 0.12, 'sine', 0.1);
  tone(784, 0.18, 'sine', 0.1, 0.09);
}

// A low glug as the oil pours into the lamp.
export function pour() {
  tone(180, 0.3, 'triangle', 0.1);
  tone(140, 0.35, 'triangle', 0.08, 0.12);
}

// The crack of the flint striking.
export function spark() {
  noiseBurst(0.12, 0.25, 3200);
  tone(1200, 0.05, 'square', 0.05);
}

// A warm little chord when the lamp catches and the ship turns away.
export function chimeWin() {
  tone(392, 0.4, 'sine', 0.1, 0.15);
  tone(523, 0.4, 'sine', 0.1, 0.3);
  tone(659, 0.6, 'sine', 0.12, 0.45);
}
