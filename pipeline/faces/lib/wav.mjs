// Reads a plain WAV file (what the sound's owner keeps under audio/) and measures its loudness
// frame by frame. No tool is called: the same file gives the same numbers on any machine.
import fs from "node:fs";

/** { rate, samples: Float32Array (one channel, -1 to 1), seconds } */
export function readWav(file) {
  const b = fs.readFileSync(file);
  if (b.toString("ascii", 0, 4) !== "RIFF" || b.toString("ascii", 8, 12) !== "WAVE") throw new Error(`${file}: not a WAV file`);
  let at = 12, fmt = null, data = null;
  while (at + 8 <= b.length) {
    const id = b.toString("ascii", at, at + 4), size = b.readUInt32LE(at + 4);
    if (id === "fmt ") fmt = { tag: b.readUInt16LE(at + 8), channels: b.readUInt16LE(at + 10), rate: b.readUInt32LE(at + 12), bits: b.readUInt16LE(at + 22) };
    if (id === "data") { data = b.subarray(at + 8, Math.min(b.length, at + 8 + size)); break; }
    at += 8 + size + (size % 2);
  }
  if (!fmt || !data) throw new Error(`${file}: no sound data found`);
  const bytes = fmt.bits / 8, frames = Math.floor(data.length / (bytes * fmt.channels));
  const samples = new Float32Array(frames);
  for (let i = 0; i < frames; i++) {
    let sum = 0;
    for (let c = 0; c < fmt.channels; c++) {
      const o = (i * fmt.channels + c) * bytes;
      if (fmt.tag === 3 && bytes === 4) sum += data.readFloatLE(o);
      else if (bytes === 2) sum += data.readInt16LE(o) / 32768;
      else if (bytes === 3) sum += data.readIntLE(o, 3) / 8388608;
      else if (bytes === 4) sum += data.readInt32LE(o) / 2147483648;
      else throw new Error(`${file}: ${fmt.bits}-bit samples are not read`);
    }
    samples[i] = sum / fmt.channels;
  }
  return { rate: fmt.rate, samples, seconds: frames / fmt.rate };
}

/** Loudness (root mean square) around every frame time i / hz, in a window of `windowSeconds`. */
export function loudness(wav, hz, frames, windowSeconds = 0.04) {
  const out = new Float64Array(frames);
  const half = Math.round((windowSeconds * wav.rate) / 2);
  // running sums of squares so each window costs nothing
  const sq = new Float64Array(wav.samples.length + 1);
  for (let i = 0; i < wav.samples.length; i++) sq[i + 1] = sq[i] + wav.samples[i] * wav.samples[i];
  for (let f = 0; f < frames; f++) {
    const c = Math.round((f / hz) * wav.rate);
    const a = Math.max(0, c - half), b = Math.min(wav.samples.length, c + half);
    out[f] = b > a ? Math.sqrt((sq[b] - sq[a]) / (b - a)) : 0;
  }
  return out;
}

/** The same curve as a share of the line's own loud level (its 95th percentile), 0 to 1. Quiet under `floorDb` of that level counts as silence. */
export function relativeLoudness(rms, floorDb = -40) {
  const sorted = Float64Array.from(rms).sort();
  const top = sorted[Math.floor(0.95 * (sorted.length - 1))] || 1e-9;
  const floor = top * Math.pow(10, floorDb / 20);
  return Float64Array.from(rms, (v) => (v <= floor ? 0 : Math.min(1, v / top)));
}
