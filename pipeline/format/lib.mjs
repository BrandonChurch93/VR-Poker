// Pure helpers for the sound format measurement (pipeline/format/measure.mjs). No file, no browser.
// Samples are Float32Arrays, -1 to 1, one array a channel.

/** Reads a 16-bit PCM WAV buffer into its channels. */
export const readWav16 = (buf) => {
  if (buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WAVE") throw new Error("not a WAV file");
  let at = 12;
  let fmt = null;
  let data = null;
  while (at + 8 <= buf.length) {
    const id = buf.toString("ascii", at, at + 4);
    const size = buf.readUInt32LE(at + 4);
    if (id === "fmt ") fmt = { format: buf.readUInt16LE(at + 8), channels: buf.readUInt16LE(at + 10), rate: buf.readUInt32LE(at + 12), bits: buf.readUInt16LE(at + 22) };
    if (id === "data") data = buf.subarray(at + 8, Math.min(buf.length, at + 8 + size));
    at += 8 + size + (size % 2);
  }
  if (!fmt || !data) throw new Error("WAV file without a fmt or data part");
  if (fmt.format !== 1 || fmt.bits !== 16) throw new Error(`only 16-bit PCM is read here (format ${fmt.format}, ${fmt.bits} bits)`);
  const n = Math.floor(data.length / 2 / fmt.channels);
  const chans = Array.from({ length: fmt.channels }, () => new Float32Array(n));
  for (let i = 0; i < n; i++) for (let c = 0; c < fmt.channels; c++) chans[c][i] = data.readInt16LE((i * fmt.channels + c) * 2) / 32768;
  return { rate: fmt.rate, channels: fmt.channels, chans, length: n };
};

/** Writes channels as a 16-bit PCM WAV buffer. */
export const writeWav16 = (chans, rate) => {
  const channels = chans.length;
  const n = chans[0].length;
  const out = Buffer.alloc(44 + n * channels * 2);
  out.write("RIFF", 0, "ascii");
  out.writeUInt32LE(36 + n * channels * 2, 4);
  out.write("WAVEfmt ", 8, "ascii");
  out.writeUInt32LE(16, 16);
  out.writeUInt16LE(1, 20);
  out.writeUInt16LE(channels, 22);
  out.writeUInt32LE(rate, 24);
  out.writeUInt32LE(rate * channels * 2, 28);
  out.writeUInt16LE(channels * 2, 32);
  out.writeUInt16LE(16, 34);
  out.write("data", 36, "ascii");
  out.writeUInt32LE(n * channels * 2, 40);
  for (let i = 0; i < n; i++)
    for (let c = 0; c < channels; c++) out.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(chans[c][i] * 32768))), 44 + (i * channels + c) * 2);
  return out;
};

/** The channels averaged into one, as pipeline/sound/sound.mjs does before its checks. */
export const mono = (chans) => {
  if (chans.length === 1) return chans[0];
  const n = chans[0].length;
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let s = 0;
    for (let c = 0; c < chans.length; c++) s += chans[c][i];
    out[i] = s / chans.length;
  }
  return out;
};

/**
 * How many samples late the decoded sound starts against the source: the shift, from -maxLag to
 * maxLag, at which a stretch of the source lines up best with the decoded samples. A positive
 * number is padding in front of the decoded sound; a negative one means its start was cut.
 * `match` is 1 for a perfect copy and near 0 for no likeness.
 */
export const bestLag = (source, decoded, maxLag, from, count) => {
  let best = { lag: 0, match: -Infinity };
  let es = 0;
  for (let i = 0; i < count; i++) es += source[from + i] * source[from + i];
  for (let lag = -maxLag; lag <= maxLag; lag++) {
    if (from + lag < 0 || from + lag + count > decoded.length) continue;
    let dot = 0;
    let ed = 0;
    for (let i = 0; i < count; i++) {
      const d = decoded[from + lag + i];
      dot += source[from + i] * d;
      ed += d * d;
    }
    const match = es > 0 && ed > 0 ? dot / Math.sqrt(es * ed) : 0;
    if (match > best.match) best = { lag, match };
  }
  return best;
};

/** `length` samples starting at `start`; samples the sound does not have are silence. */
export const cut = (samples, start, length) => {
  const out = new Float32Array(length);
  for (let i = 0; i < length; i++) {
    const j = start + i;
    out[i] = j >= 0 && j < samples.length ? samples[j] : 0;
  }
  return out;
};

/** A small seeded generator (mulberry32), so the test loop is the same on every machine. */
export const seeded = (seed) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/**
 * A test loop made at no cost: steady noise built from sine waves that each fit a whole number of
 * times into the length, so the last sample runs into the first exactly as any sample runs into the next.
 */
export const makeLoop = ({ seed, seconds, rate, channels = 2, partials = 160, lowHz = 60, highHz = 9000, peakDb = -6 }) => {
  const n = Math.round(seconds * rate);
  const next = seeded(seed);
  const chans = Array.from({ length: channels }, () => new Float32Array(n));
  for (let p = 0; p < partials; p++) {
    const hz = lowHz * Math.pow(highHz / lowHz, next());
    const cycles = Math.max(1, Math.round(hz * seconds));
    const gain = 1 / Math.sqrt(cycles);
    for (let c = 0; c < channels; c++) {
      const phase = next() * 2 * Math.PI;
      const step = (2 * Math.PI * cycles) / n;
      const ch = chans[c];
      for (let i = 0; i < n; i++) ch[i] += gain * Math.sin(step * i + phase);
    }
  }
  let top = 0;
  for (const ch of chans) for (let i = 0; i < n; i++) top = Math.max(top, Math.abs(ch[i]));
  const scale = Math.pow(10, peakDb / 20) / top;
  for (const ch of chans) for (let i = 0; i < n; i++) ch[i] *= scale;
  return { rate, channels, chans, length: n };
};

/**
 * The seconds of sound the game would load, from sound/sounds.json and script/lines.json.
 * Sounds: a `loop` or `one` row loads `keep` files of `seconds` each; a `perf` row's kept pieces are
 * cut out of its takes, so together they are no longer than seconds x takes.
 * Talk: every row's spoken characters over charactersPerSecond; `floored` gives every row at least minimumSeconds.
 */
export const projectSeconds = (sounds, lines, charactersPerSecond, minimumSeconds) => {
  let loaded = 0;
  let secondsTimesTakes = 0;
  let secondsTimesKeep = 0;
  let longest = 0;
  const byOrder = {};
  for (const r of sounds) {
    const s = r.kind === "perf" ? r.seconds * r.takes : r.seconds * r.keep;
    loaded += s;
    secondsTimesTakes += r.seconds * r.takes;
    secondsTimesKeep += r.seconds * r.keep;
    longest = Math.max(longest, r.seconds);
    byOrder[r.order] = (byOrder[r.order] ?? 0) + s;
  }
  let characters = 0;
  let plain = 0;
  let floored = 0;
  let longestLine = 0;
  for (const r of lines) {
    const chars = (r.spoken ?? "").length;
    characters += chars;
    const s = chars / charactersPerSecond;
    plain += s;
    floored += Math.max(minimumSeconds, s);
    longestLine = Math.max(longestLine, s);
  }
  return {
    sounds: { rows: sounds.length, loaded, secondsTimesTakes, secondsTimesKeep, longest, byOrder },
    talk: { rows: lines.length, characters, plain, floored, longestLine },
  };
};
