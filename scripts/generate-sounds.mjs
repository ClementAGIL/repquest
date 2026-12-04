// Synthesises the workout beeps (our own sounds, no third-party audio):
//   node scripts/generate-sounds.mjs   → assets/sounds/*.wav (16-bit mono, 22.05 kHz)
import { writeFileSync } from 'node:fs';

const RATE = 22050;

/** Tones: [frequency Hz, duration s, gap after s]. */
const SOUNDS = {
  tick: [[880, 0.09, 0]],
  go: [[1320, 0.45, 0]],
  double: [
    [1320, 0.12, 0.08],
    [1320, 0.12, 0],
  ],
  rep: [[660, 0.06, 0]],
  warn: [[990, 0.2, 0]],
  nudge: [[520, 0.15, 0]],
  victory: [
    [784, 0.14, 0.02],
    [988, 0.14, 0.02],
    [1175, 0.14, 0.02],
    [1568, 0.45, 0],
  ],
};

function render(tones) {
  const samples = [];
  for (const [freq, dur, gap] of tones) {
    const n = Math.round(dur * RATE);
    for (let i = 0; i < n; i++) {
      // 5 ms attack, exponential-ish release: no clicks.
      const env = Math.min(1, i / (0.005 * RATE)) * Math.min(1, (n - i) / (0.03 * RATE));
      samples.push(0.6 * env * Math.sin((2 * Math.PI * freq * i) / RATE));
    }
    for (let i = 0; i < Math.round(gap * RATE); i++) samples.push(0);
  }
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((s, i) => data.writeInt16LE(Math.round(s * 32767), i * 2));
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVEfmt ', 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(1, 22); // mono
  header.writeUInt32LE(RATE, 24);
  header.writeUInt32LE(RATE * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(data.length, 40);
  return Buffer.concat([header, data]);
}

for (const [name, tones] of Object.entries(SOUNDS)) {
  writeFileSync(new URL(`../assets/sounds/${name}.wav`, import.meta.url), render(tones));
}
console.log(`Wrote ${Object.keys(SOUNDS).length} sounds to assets/sounds/`);
