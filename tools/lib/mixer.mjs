// The arithmetic of the offline mix (kit/05-ARCHITECTURE.md, The helper commands; kit/12-SOUND.md):
// a take's sound event log (src/core/CONTRACT.md, section E) becomes two channels of samples, by the
// numbers of `mix` in config/showcase.json. Pure: no file, no clock, no random number; the same log and
// the same sounds give the same samples. Nobody in the build can hear: everything here is measured.

import { gainDbOf } from "./levels.mjs";

export const RATE = 48000;
// Numbers the config does not hold; each is a starting number of this command and is written in every record.
export const OWN = {
  edgeFadeSeconds: 0.005, // the least fade at a start, a stop and a loop's cut, so that nothing clicks
  endFadeSeconds: 0.01, // the fade at the end of the take
};

/** A row of the log with the plain values filled in: play, sound, no place, gain 1, take 0, rate 1. */
export const plainRow = (row) => ({
  tick: row.tick,
  action: row.action ?? "play",
  id: row.id,
  kind: row.kind ?? "sound",
  at: row.at ?? null,
  source: row.source ?? null,
  gain: row.gain ?? 1,
  take: row.take ?? 0,
  rate: row.rate ?? 1,
  loop: row.loop ?? false,
  key: row.key ?? null,
  offsetTicks: row.offsetTicks ?? 0,
  fadeTicks: row.fadeTicks ?? 0,
});

// ---- Loudness (ITU-R BS.1770-4) at 48 kHz ----
const SHELF = { b: [1.53512485958697, -2.69169618940638, 1.19839281085285], a: [-1.69065929318241, 0.73248077421585] };
const HIGH = { b: [1, -2, 1], a: [-1.99004745483398, 0.99007225036621] };
const biquad = (x, { b, a }) => {
  const y = new Float64Array(x.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = b[0] * x[i] + b[1] * x1 + b[2] * x2 - a[0] * y1 - a[1] * y2;
    x2 = x1;
    x1 = x[i];
    y2 = y1;
    y1 = v;
    y[i] = v;
  }
  return y;
};
export const kWeighted = (samples) => biquad(biquad(samples, SHELF), HIGH);

// ---- The one small speaker of the radio: a narrow band ----
/**
 * The two filters src/sound/player.ts puts after a row of the radio: a `highpass` at the low number and a
 * `lowpass` at the high one, each a BiquadFilterNode left at its plain Q of 1 (for these two kinds the Web
 * Audio API reads Q in decibels). The numbers of the band are given by the caller, never kept here.
 */
export const bandFilter = (kind, hz, rate = RATE, q = 1) => {
  const w = (2 * Math.PI * hz) / rate;
  const cos = Math.cos(w);
  const alpha = Math.sin(w) / (2 * Math.pow(10, q / 20));
  const a0 = 1 + alpha;
  const b = kind === "highpass" ? [(1 + cos) / 2, -(1 + cos), (1 + cos) / 2] : [(1 - cos) / 2, 1 - cos, (1 - cos) / 2];
  return { b: b.map((v) => v / a0), a: [(-2 * cos) / a0, (1 - alpha) / a0] };
};
/** One channel through the band [low, high] in hertz. */
export const narrowBand = (samples, [low, high], rate = RATE) => biquad(biquad(samples, bandFilter("highpass", low, rate)), bandFilter("lowpass", high, rate));

/** The energy of each 0.4 s block, hopping 0.1 s, summed over the channels (each already K-weighted). */
export const blockEnergies = (weighted, rate = RATE) => {
  const size = Math.round(0.4 * rate);
  const hop = Math.round(0.1 * rate);
  const n = weighted[0].length;
  const out = [];
  for (let start = 0; start + size <= n; start += hop) {
    let e = 0;
    for (const ch of weighted) {
      let s = 0;
      for (let i = start; i < start + size; i++) s += ch[i] * ch[i];
      e += s / size;
    }
    out.push(e);
  }
  return out;
};
const lufsOf = (energy) => (energy > 0 ? -0.691 + 10 * Math.log10(energy) : -Infinity);
const meanOf = (list) => list.reduce((n, v) => n + v, 0) / list.length;

/** Integrated loudness in LUFS of one or two channels, gated as the standard says. -Infinity for silence. */
export const integratedLufs = (channels, rate = RATE) => {
  if (rate !== RATE) throw new Error(`Loudness is measured at ${RATE} Hz, not ${rate}.`);
  const blocks = blockEnergies(channels.map(kWeighted), rate);
  const loud = blocks.filter((e) => lufsOf(e) > -70);
  if (!loud.length) return -Infinity;
  const gate = lufsOf(meanOf(loud)) - 10;
  const kept = loud.filter((e) => lufsOf(e) > gate);
  return kept.length ? lufsOf(meanOf(kept)) : -Infinity;
};

/** The two ways a file's loudness is measured for its level, as the record's `levels` names them. */
export const MEASURES = { gated: "integrated, gated (BS.1770)", whole: "whole file, under one block" };

/**
 * The loudness a file's level is set by: { lufs, measure }. A file of one 0.4 s block or more is measured as
 * `integratedLufs` does. A shorter one has no block to gate: its loudness is the same K-weighted formula over
 * its whole length as one block, with no gate (-0.691 + 10 log10 of the mean square, summed over the channels),
 * so a short bed, voice or piece of music is set by its class like any other (kit/12-SOUND.md, section 8).
 * Silence gives -Infinity either way.
 */
export const levelLufs = (channels, rate = RATE) => {
  if (rate !== RATE) throw new Error(`Loudness is measured at ${RATE} Hz, not ${rate}.`);
  const n = channels[0].length;
  if (n >= Math.round(0.4 * rate)) return { lufs: integratedLufs(channels, rate), measure: MEASURES.gated };
  if (!n) return { lufs: -Infinity, measure: MEASURES.whole };
  let e = 0;
  for (const ch of channels.map(kWeighted)) {
    let sum = 0;
    for (let i = 0; i < n; i++) sum += ch[i] * ch[i];
    e += sum / n;
  }
  return { lufs: lufsOf(e), measure: MEASURES.whole };
};

const TAPS = 6;
const PHASES = [1, 2, 3].map((p) => {
  const h = [];
  for (let k = -TAPS + 1; k <= TAPS; k++) {
    const t = k - p / 4;
    const sinc = Math.sin(Math.PI * t) / (Math.PI * t);
    h.push(sinc * (0.5 + 0.5 * Math.cos((Math.PI * t) / TAPS)));
  }
  return h;
});
/** The true peak in dB of full scale: the samples and three points between each pair, by a short sinc. */
export const truePeakDb = (channels) => {
  let top = 0;
  for (const x of channels) {
    for (let i = 0; i < x.length; i++) {
      const v = Math.abs(x[i]);
      if (v > top) top = v;
    }
  }
  if (top === 0) return -Infinity;
  let peak = top;
  for (const x of channels) {
    for (let i = TAPS; i < x.length - TAPS; i++) {
      if (Math.abs(x[i]) < 0.25 * peak && Math.abs(x[i + 1]) < 0.25 * peak) continue;
      for (const h of PHASES) {
        let s = 0;
        for (let k = 0; k < 2 * TAPS; k++) s += x[i + k - TAPS + 1] * h[k];
        if (Math.abs(s) > peak) peak = Math.abs(s);
      }
    }
  }
  return 20 * Math.log10(peak);
};

// ---- The room ----
const COMBS = [1687, 1601, 2053, 2251];
const ALLPASS = [347, 113];
/** A small fixed room: four combs and two all-passes, dying away by 60 dB in `seconds`. One channel in, one out. */
export const reverbOf = (x, seconds, rate = RATE) => {
  const out = new Float32Array(x.length);
  if (!(seconds > 0)) return out;
  for (const d of COMBS) {
    const g = 10 ** ((-3 * d) / (seconds * rate));
    const line = new Float32Array(d);
    let p = 0;
    for (let i = 0; i < x.length; i++) {
      const y = line[p];
      line[p] = x[i] + y * g;
      p = p + 1 === d ? 0 : p + 1;
      out[i] += y / COMBS.length;
    }
  }
  for (const d of ALLPASS) {
    const g = 0.7;
    const line = new Float32Array(d);
    let p = 0;
    for (let i = 0; i < out.length; i++) {
      const delayed = line[p];
      const v = out[i] + delayed * g;
      line[p] = v;
      p = p + 1 === d ? 0 : p + 1;
      out[i] = delayed - v * g;
    }
  }
  return out;
};

/** Where a placed sound sits between the ears of a listener facing -z, and how far it is. Equal power. */
export const placeOf = (at, listener, referenceM = null) => {
  if (!at) return { left: Math.SQRT1_2, right: Math.SQRT1_2, distanceM: null, fall: 1 };
  // A placed sound is as loud as its file at the reference distance and falls as 1/distance beyond it. The
  // distance is the game's own, TUNING.pannerRefDistanceM of src/sound/tuning.ts: never a number of tools/.
  if (!Number.isFinite(referenceM)) throw new Error("A placed sound needs its reference distance: referenceDistanceM, the game's own TUNING.pannerRefDistanceM of src/sound/tuning.ts. It is never a number of tools/.");
  const dx = at[0] - listener[0];
  const dy = at[1] - listener[1];
  const dz = at[2] - listener[2];
  const distanceM = Math.hypot(dx, dy, dz);
  const flat = Math.hypot(dx, dz);
  const pan = flat > 1e-9 ? dx / flat : 0; // -1 hard left, +1 hard right
  const angle = ((pan + 1) * Math.PI) / 4;
  return { left: Math.cos(angle), right: Math.sin(angle), distanceM, fall: Math.min(1, referenceM / Math.max(distanceM, 1e-9)) };
};

/** The test click the room is measured with: a tone of `hz` for `seconds` at `db` dBFS. A starting choice of this command. */
export const CLICK = { hz: 1000, seconds: 0.005, db: -6 };

/** The energy of the room's tail against the dry click's, in decibels, for a room of `seconds` fed at `sendDb`. Pure. */
export const roomTailOverDryDb = (seconds, sendDb, rate = RATE) => {
  const x = new Float32Array(Math.round((seconds * 3 + 1) * rate));
  const n = Math.round(CLICK.seconds * rate);
  const a = 10 ** (CLICK.db / 20);
  for (let i = 0; i < n; i++) x[i] = a * Math.sin((2 * Math.PI * CLICK.hz * i) / rate);
  const tail = reverbOf(x, seconds, rate);
  const g = 10 ** (sendDb / 20);
  let dry = 0, wet = 0;
  for (let i = 0; i < x.length; i++) {
    dry += x[i] * x[i];
    wet += tail[i] * g * tail[i] * g;
  }
  return 10 * Math.log10(wet / dry);
};

/** Where a number of a row's level came from, for the record. */
export const FROM = { listed: "listed", measured: "measured, not listed" };

/**
 * The level of one piece, without mixing anything: its loudness and (for a voice) its peak from the list of
 * what ships where the list has them (`piece`: { lufs?, peakDb?, measure? }), else measured on the samples
 * `samplesOf()` gives (asked for only then); and the gain `gainOf(cls, { lufs, peakDb }, mix)` gives.
 * Returns { class, fileLufs, measure, lufsFrom, filePeakDb, peakFrom, targetLufs, gainDbExact, gain, heldDb }.
 * `heldDb` is how far under its level a voice is kept by its own peak (0 when it is not).
 */
export const levelOf = (cls, piece, samplesOf, mix, gainOf = gainDbOf) => {
  const target = cls === "voice" ? mix.voiceLufs : cls === "bed" ? mix.voiceLufs - mix.bedsBelowVoiceDb : cls === "radio" ? mix.voiceLufs - mix.radioBelowVoiceDb : null;
  let lufs = null, measure = null, lufsFrom = null, peakDb = null, peakFrom = null;
  if (cls !== "sound") {
    if (Number.isFinite(piece?.lufs)) {
      lufs = piece.lufs;
      measure = piece.measure ?? null;
      lufsFrom = FROM.listed;
    } else {
      const m = levelLufs([samplesOf()]);
      lufs = m.lufs;
      measure = m.measure;
      lufsFrom = FROM.measured;
    }
  }
  if (cls === "voice") {
    if (Number.isFinite(piece?.peakDb)) {
      peakDb = piece.peakDb;
      peakFrom = FROM.listed;
    } else {
      peakDb = truePeakDb([samplesOf()]);
      peakFrom = FROM.measured;
    }
  }
  // The rule answers with a number (tools/lib/levels.mjs) or with { gainDb, ... } (src/sound/levels.ts): both are read.
  const answer = gainOf(cls, { lufs: Number.isFinite(lufs) ? lufs : undefined, peakDb: Number.isFinite(peakDb) ? peakDb : undefined }, mix);
  const db = typeof answer === "number" ? answer : answer.gainDb;
  const heldDb = cls === "voice" && Number.isFinite(lufs) ? Math.max(0, mix.voiceLufs - lufs - db) : 0;
  return { class: cls, fileLufs: lufs, measure, lufsFrom, filePeakDb: peakDb, peakFrom, targetLufs: target, gainDbExact: db, gain: gainDb(db), heldDb };
};

/** Which level rule a row falls under: a voice, a bed, the radio or tape, or a plain sound. */
export const classOf = (row, bedIds = new Set()) => (row.kind === "line" ? "voice" : row.kind === "music" ? "radio" : bedIds.has(row.id) ? "bed" : "sound");

/**
 * The playing sounds of a log: every `play` with where it ends and how its gain and place change.
 * Returns { voices, notes }. A `stop` or `set` whose key names nothing playing is a note, never a failure.
 */
export const voicesOf = (events, ticks) => {
  const rows = events.map(plainRow).map((r, i) => ({ ...r, order: i })).sort((a, b) => a.tick - b.tick || a.order - b.order);
  const voices = [];
  const notes = [];
  const playing = new Map();
  for (const r of rows) {
    // A row before tick 0 began before the stretch being mixed (a take of the game starts inside a night):
    // it is followed like any other, and what is left of its sound at tick 0 is heard.
    if (r.tick > ticks) {
      notes.push({ tick: r.tick, id: r.id, note: "after the take's end; left out" });
      continue;
    }
    if (r.action === "play") {
      if (r.key && playing.has(r.key)) playing.get(r.key).endTick = r.tick;
      const v = { row: r, startTick: r.tick, endTick: null, fadeOutTicks: 0, changes: [{ tick: r.tick, gain: r.gain, at: r.at }] };
      voices.push(v);
      if (r.key) playing.set(r.key, v);
    } else if (r.action === "stop" || r.action === "set") {
      const v = r.key ? playing.get(r.key) : null;
      if (!v) {
        notes.push({ tick: r.tick, id: r.id, note: `${r.action} with ${r.key ? `key ${r.key}` : "no key"}: nothing is playing under it` });
        continue;
      }
      if (r.action === "stop") {
        v.endTick = r.tick;
        v.fadeOutTicks = r.fadeTicks;
        playing.delete(r.key);
      } else {
        const last = v.changes[v.changes.length - 1];
        v.changes.push({ tick: r.tick, gain: r.gain ?? last.gain, at: r.at ?? last.at });
      }
    } else notes.push({ tick: r.tick, id: r.id, note: `action ${r.action} is not play, stop or set; left out` });
  }
  return { voices, notes };
};

const gainDb = (dbValue) => 10 ** (dbValue / 20);

/**
 * The mix. `load(row)` gives one channel of samples at RATE for a row, or null when its file is not there:
 * the row is then logged and skipped. `listener(tick)` is where the player's head is.
 */
export const renderMix = ({ events, ticks, tickHz, mix, load, listener = () => [0, 0, 0], bedIds = new Set(), reverb = true, speakerBand = () => null, listed = () => null, gainOf = gainDbOf, roomSendDb = null, referenceDistanceM = null, classOfRow = classOf, fallsWithDistance = (cls) => cls === "sound" }) => {
  if (reverb && mix.roomReverbSeconds > 0 && !Number.isFinite(roomSendDb)) throw new Error("The room needs its send: roomSendDb, the game's own TUNING.roomSendDb of src/sound/tuning.ts. It is never a number of tools/.");
  const perTick = RATE / tickHz;
  if (!Number.isInteger(perTick)) throw new Error(`${RATE} samples a second do not divide evenly by ${tickHz} ticks.`);
  const length = ticks * perTick;
  const bus = { voice: [new Float32Array(length), new Float32Array(length)], rest: [new Float32Array(length), new Float32Array(length)] };
  const send = { voice: new Float32Array(length), rest: new Float32Array(length) };
  const { voices, notes } = voicesOf(events, ticks);
  const edge = Math.max(1, Math.round(OWN.edgeFadeSeconds * RATE));
  const played = [];
  const skipped = [];
  const levels = new Map();
  for (const v of voices) {
    const r = v.row;
    // Stopped before the stretch begins: nothing of it is heard, and its file is not asked for.
    if (v.endTick !== null && v.endTick * perTick + Math.max(edge, v.fadeOutTicks * perTick) <= 0) continue;
    const samples = load(r);
    if (!samples || !samples.length) {
      skipped.push({ tick: r.tick, id: r.id, kind: r.kind, take: r.take, why: samples ? "its file is empty" : "its file is not there" });
      continue;
    }
    const cls = classOfRow(r, bedIds);
    const levelKey = `${r.kind}|${r.id}|${r.take}`;
    if (!levels.has(levelKey)) {
      levels.set(levelKey, levelOf(cls, listed(r), () => samples, mix, gainOf));
    }
    const fileGain = levels.get(levelKey).gain;
    const band = speakerBand(r);
    const start = v.startTick * perTick;
    const natural = r.loop ? Infinity : Math.floor((samples.length - r.offsetTicks * perTick) / r.rate);
    const end = Math.min(length, v.endTick !== null ? v.endTick * perTick + Math.max(edge, v.fadeOutTicks * perTick) : start + natural);
    const fadeIn = Math.max(edge, r.fadeTicks * perTick);
    const fadeOut = v.endTick !== null || end === length ? Math.max(edge, v.fadeOutTicks * perTick) : edge;
    const out = cls === "voice" ? bus.voice : bus.rest;
    // The room: the voices, the placed sounds and everything out of the radio's speaker (kit/12, section 8).
    const wet = cls === "voice" ? send.voice : cls === "sound" || cls === "radio" || band ? send.rest : null;
    // A row out of the speaker is laid down alone first, so that the band can be put on it before its place.
    const n0 = Math.max(0, start);
    const alone = band && end > n0 ? { s: new Float64Array(end - n0), left: new Float32Array(end - n0), right: new Float32Array(end - n0) } : null;
    let change = 0;
    let place = placeOf(v.changes[0].at, listener(v.changes[0].tick), referenceDistanceM);
    let level = v.changes[0].gain * (fallsWithDistance(cls) ? place.fall : 1);
    if (end <= 0) continue; // it ran out before the stretch began
    for (let n = Math.max(0, start); n < end; n++) {
      while (change + 1 < v.changes.length && v.changes[change + 1].tick * perTick <= n) {
        change++;
        place = placeOf(v.changes[change].at, listener(v.changes[change].tick), referenceDistanceM);
        level = v.changes[change].gain * (fallsWithDistance(cls) ? place.fall : 1);
      }
      let pos = r.offsetTicks * perTick + (n - start) * r.rate;
      if (r.loop) pos %= samples.length;
      const i = Math.floor(pos);
      if (i >= samples.length) break;
      const next = i + 1 < samples.length ? samples[i + 1] : r.loop ? samples[0] : 0;
      const f = pos - i;
      let s = (samples[i] * (1 - f) + next * f) * fileGain * level;
      if (n - start < fadeIn) s *= (n - start) / fadeIn;
      if (end - n <= fadeOut) s *= (end - n) / fadeOut;
      if (alone) {
        alone.s[n - n0] = s;
        alone.left[n - n0] = place.left;
        alone.right[n - n0] = place.right;
        continue;
      }
      out[0][n] += s * place.left;
      out[1][n] += s * place.right;
      if (wet) wet[n] += s;
    }
    if (alone) {
      const narrow = narrowBand(alone.s, band);
      for (let i = 0; i < narrow.length; i++) {
        out[0][n0 + i] += narrow[i] * alone.left[i];
        out[1][n0 + i] += narrow[i] * alone.right[i];
        if (wet) wet[n0 + i] += narrow[i];
      }
    }
    played.push({ tick: r.tick, id: r.id, kind: r.kind, class: cls, take: r.take, key: r.key, seconds: Number(((end - Math.max(0, start)) / RATE).toFixed(4)), fileGainDb: Number((20 * Math.log10(fileGain)).toFixed(2)), gain: v.changes[0].gain, distanceM: place.distanceM === null ? null : Number(place.distanceM.toFixed(3)), ...(band ? { bandHz: band } : {}) });
  }
  if (reverb && mix.roomReverbSeconds > 0) {
    const g = gainDb(roomSendDb) * Math.SQRT1_2;
    for (const name of ["voice", "rest"]) {
      const room = reverbOf(send[name], mix.roomReverbSeconds);
      for (let n = 0; n < length; n++) {
        bus[name][0][n] += room[n] * g;
        bus[name][1][n] += room[n] * g;
      }
    }
  }
  // The voices over everything else, where a voice sounds.
  let voiceOverRestDb = null;
  if (length >= 0.4 * RATE) {
    const ve = blockEnergies(bus.voice.map(kWeighted));
    const re = blockEnergies(bus.rest.map(kWeighted));
    const where = ve.map((e, i) => i).filter((i) => lufsOf(ve[i]) > -70);
    if (where.length) {
      const voice = meanOf(where.map((i) => ve[i]));
      const rest = meanOf(where.map((i) => re[i]));
      voiceOverRestDb = rest > 0 ? Number((10 * Math.log10(voice / rest)).toFixed(2)) : Infinity;
    }
  }
  const left = new Float32Array(length);
  const right = new Float32Array(length);
  const endFade = Math.min(length, Math.round(OWN.endFadeSeconds * RATE));
  for (let n = 0; n < length; n++) {
    const fade = length - n <= endFade ? (length - n) / endFade : 1;
    left[n] = (bus.voice[0][n] + bus.rest[0][n]) * fade;
    right[n] = (bus.voice[1][n] + bus.rest[1][n]) * fade;
  }
  // The program: brought to mix.programLufs, then held under mix.truePeakMaxDb.
  const before = { lufs: integratedLufs([left, right]), truePeakDb: truePeakDb([left, right]) };
  let programGainDb = 0;
  let heldByPeak = false;
  if (Number.isFinite(before.lufs)) programGainDb = mix.programLufs - before.lufs;
  if (Number.isFinite(before.truePeakDb) && before.truePeakDb + programGainDb > mix.truePeakMaxDb) {
    // Without a loudness to aim at (a take shorter than one 0.4 s block) the level is left alone unless it peaks.
    programGainDb = mix.truePeakMaxDb - before.truePeakDb - 0.01;
    heldByPeak = true;
  }
  const g = gainDb(programGainDb);
  if (g !== 1) {
    for (let n = 0; n < length; n++) {
      left[n] *= g;
      right[n] *= g;
    }
  }
  const lufs = integratedLufs([left, right]);
  const peak = truePeakDb([left, right]);
  const num = (v) => (Number.isFinite(v) ? Number(v.toFixed(2)) : null);
  return {
    left,
    right,
    stats: {
      rate: RATE,
      samples: length,
      seconds: length / RATE,
      events: events.length,
      played: played.length,
      skipped: skipped.length,
      silent: !Number.isFinite(peak),
      beforeProgram: { lufs: num(before.lufs), truePeakDb: num(before.truePeakDb) },
      programGainDb: num(programGainDb),
      heldByPeak,
      lufs: num(lufs),
      truePeakDb: num(peak),
      voiceOverRestDb: voiceOverRestDb === Infinity ? "no other sound under the voices" : voiceOverRestDb,
      levels: Object.fromEntries([...levels].map(([k, v]) => [k, { class: v.class, fileLufs: num(v.fileLufs), measure: v.measure, ...(v.lufsFrom ? { lufsFrom: v.lufsFrom } : {}), targetLufs: v.targetLufs, gainDb: num(v.gainDbExact), ...(v.class === "voice" ? { filePeakDb: num(v.filePeakDb), peakFrom: v.peakFrom, heldByItsPeakDb: num(v.heldDb) } : {}) }])),
    },
    played,
    skipped,
    notes,
  };
};

/** 16-bit stereo WAV bytes. Rounded, never dithered: the same samples give the same file. */
export const wavBytes = (left, right, rate = RATE) => {
  const n = left.length;
  const data = Buffer.alloc(44 + n * 4);
  data.write("RIFF", 0, "ascii");
  data.writeUInt32LE(36 + n * 4, 4);
  data.write("WAVEfmt ", 8, "ascii");
  data.writeUInt32LE(16, 16);
  data.writeUInt16LE(1, 20);
  data.writeUInt16LE(2, 22);
  data.writeUInt32LE(rate, 24);
  data.writeUInt32LE(rate * 4, 28);
  data.writeUInt16LE(4, 32);
  data.writeUInt16LE(16, 34);
  data.write("data", 36, "ascii");
  data.writeUInt32LE(n * 4, 40);
  const to16 = (v) => Math.max(-32768, Math.min(32767, Math.round(v * 32767)));
  for (let i = 0; i < n; i++) {
    data.writeInt16LE(to16(left[i]), 44 + i * 4);
    data.writeInt16LE(to16(right[i]), 46 + i * 4);
  }
  return data;
};
