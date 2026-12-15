// Pure measures of a render, for the tools of this folder and their tests. Nothing here plays or
// hears a sound: every answer is a number read off samples.
//   truePeakPlaces  every place where the true peak is over a line, as the mixer's own measure reads it
//   gateRead        the loudness with the standard's gate, without it, and what the gate dropped
//   takepeakVerdict what `npm run sound:takepeak` faults (the manager's call M41, points 3 and 4)
import { blockEnergies, kWeighted } from "../../../tools/lib/mixer.mjs";

// The same short sinc as truePeakDb of tools/lib/mixer.mjs: three points between each pair of samples.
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
const dbOf = (v) => (v > 0 ? 20 * Math.log10(v) : -Infinity);

/**
 * Every place where the true peak of `channels` is over `lineDb`. A POINT is a sample or one of the
 * three points between two samples (the mixer's measure). A PLACE is a run of points over the line
 * with no gap of `joinSeconds` or more. For each place: its first and last frame, how many points
 * and how many plain samples are over the line, its highest point in dB with the frame and the ear,
 * and its highest plain sample in dB. `truePeakDb` is the highest point of the whole (the same
 * number as the mixer's truePeakDb when a place is found).
 */
export const truePeakPlaces = (channels, lineDb, rate = 48000, joinSeconds = 0.05) => {
  const line = Math.pow(10, lineDb / 20);
  const join = Math.round(joinSeconds * rate);
  const places = [];
  const n = channels[0]?.length ?? 0;
  let now = null;
  let top = 0;
  let pointsOver = 0;
  let samplesOver = 0;
  const close = () => {
    if (now) places.push({ firstFrame: now.firstFrame, lastFrame: now.lastFrame, points: now.points, samples: now.samples, topDb: dbOf(now.top), topFrame: now.topFrame, ear: now.ear, between: now.between, topSampleDb: dbOf(now.topSample) });
    now = null;
  };
  for (let i = 0; i < n; i++) {
    for (let ear = 0; ear < channels.length; ear++) {
      const x = channels[ear];
      const own = Math.abs(x[i]);
      if (own > top) top = own;
      // A point between two samples under a quarter of the line is not read (the mixer skips the same).
      const read = i >= TAPS && i < n - TAPS && (own >= 0.25 * line || Math.abs(x[i + 1]) >= 0.25 * line);
      const points = [own];
      if (read) {
        for (const h of PHASES) {
          let s = 0;
          for (let k = 0; k < 2 * TAPS; k++) s += x[i + k - TAPS + 1] * h[k];
          points.push(Math.abs(s));
        }
      }
      for (let p = 0; p < points.length; p++) {
        const v = points[p];
        if (v > top) top = v;
        if (!(v > line)) continue;
        pointsOver++;
        if (p === 0) samplesOver++;
        if (now && i - now.lastFrame >= join) close();
        if (!now) now = { firstFrame: i, lastFrame: i, points: 0, samples: 0, top: 0, topFrame: i, ear, between: false, topSample: 0 };
        now.lastFrame = i;
        now.points++;
        if (p === 0) {
          now.samples++;
          if (v > now.topSample) now.topSample = v;
        }
        if (v > now.top) {
          now.top = v;
          now.topFrame = i;
          now.ear = ear;
          now.between = p > 0;
        }
      }
    }
  }
  close();
  return { lineDb, truePeakDb: dbOf(top), pointsOver, samplesOver, places };
};

const lufsOf = (energy) => (energy > 0 ? -0.691 + 10 * Math.log10(energy) : -Infinity);
const meanOf = (list) => (list.length ? list.reduce((n, v) => n + v, 0) / list.length : 0);

/**
 * The loudness of `channels` (48000 Hz) three ways, on the standard's own blocks (0.4 s, every 0.1 s):
 * `gatedLufs` is the tool's number (BS.1770: blocks under -70 LUFS dropped, then blocks more than
 * 10 LU under the mean of the rest dropped). `noGateLufs` is the mean of every block, none dropped.
 * `gateLufs` is where the second gate stood; `dropped` is how many blocks it dropped of `blocks`.
 */
export const gateRead = (channels) => {
  const all = blockEnergies(channels.map(kWeighted));
  const loud = all.filter((e) => lufsOf(e) > -70);
  const gateLufs = loud.length ? lufsOf(meanOf(loud)) - 10 : -Infinity;
  const kept = loud.filter((e) => lufsOf(e) > gateLufs);
  return { blocks: all.length, underMinus70: all.length - loud.length, gateLufs, kept: kept.length, dropped: loud.length - kept.length, gatedLufs: kept.length ? lufsOf(meanOf(kept)) : -Infinity, noGateLufs: lufsOf(meanOf(all)), droppedMeanLufs: lufsOf(meanOf(loud.filter((e) => !(lufsOf(e) > gateLufs)))) };
};

/**
 * WHAT `npm run sound:takepeak` FAULTS (the lead's ruling of 2:32 PM MT, Dec 2, 2026, on the
 * manager's call M41). The tool plays a take through the page's player, so with the page's guard it
 * is held to the page's two limits:
 *   point 3: the true peak at or under `pageTruePeakMaxDb`. Since the lead's B8041 (2)(b) (Dec 15,
 *     2026) that is the kit's number, mix.truePeakMaxDb (-1.0 dB), the take's and the finished
 *     video's; until then it was -0.1 dB (decision B74) and a true peak between the two was no fault.
 *   point 4: no sample over mix.truePeakMaxDb after the guard. A sample over it by no more than
 *     `hairDb` is counted and named and is no fault (decision B199: the fixed curve's own filters
 *     behind the limiter move a sample by about one step of a float; the largest seen is 1e-6 dB).
 * With any other guard (none, the curve alone, the limiter alone) the tool is a measure of that
 * guard, and it faults as it always did: a true peak over mix.truePeakMaxDb.
 */
export const takepeakVerdict = ({ guard, truePeakDb, topSampleDb, takeMaxDb, pageTruePeakMaxDb, hairDb }) => {
  const faults = [];
  const overTakeDb = truePeakDb - takeMaxDb;
  if (guard !== true) {
    if (truePeakDb > takeMaxDb) faults.push(`true peak ${truePeakDb.toFixed(3)} dB is over mix.truePeakMaxDb (${takeMaxDb} dB) by ${overTakeDb.toFixed(3)} dB`);
    return { rule: "a measure of one guard: the true peak against mix.truePeakMaxDb", faults, overTakeDb, sampleOverDb: topSampleDb - takeMaxDb, hair: false, exit: faults.length ? 1 : 0 };
  }
  if (truePeakDb > pageTruePeakMaxDb) faults.push(`true peak ${truePeakDb.toFixed(3)} dB is over the page's limit (${pageTruePeakMaxDb} dB, M41 point 3) by ${(truePeakDb - pageTruePeakMaxDb).toFixed(3)} dB`);
  const sampleOverDb = topSampleDb - takeMaxDb;
  if (sampleOverDb > hairDb) faults.push(`the highest sample ${topSampleDb.toFixed(6)} dB is over mix.truePeakMaxDb (${takeMaxDb} dB, M41 point 4) by ${sampleOverDb.toExponential(2)} dB, more than the hair of ${hairDb} dB (B199)`);
  return { rule: "the page's guard: the true peak against the page's limit, the highest sample against mix.truePeakMaxDb", faults, overTakeDb, sampleOverDb, hair: sampleOverDb > 0 && sampleOverDb <= hairDb, exit: faults.length ? 1 : 0 };
};

/** Which part of the mix a sound row is: a voice, the radio, a bed, the fan's tick, or another one-shot. */
export const partOf = (r) => (r.kind === "line" ? "voice" : r.kind === "music" || r.id === "bed.radio_static" || r.id.startsWith("tape.") ? "radio" : r.id.startsWith("bed.") ? "bed" : r.id.startsWith("fan.") ? "fan" : "one-shot");

/** The rows that sound in tick `t` of the take, by the list's lengths: a loop until its key is stopped or taken again. */
export const soundingAt = (take, manifest, hz, t) => {
  const out = [];
  const tick = take.startTick + t;
  take.sound.forEach((r, i) => {
    if (r.action !== "play" || r.tick > tick) return;
    const item = manifest.items[r.id];
    if (!item) return;
    const piece = item.pieces[((r.take % item.pieces.length) + item.pieces.length) % item.pieces.length];
    let end = r.loop ? Infinity : r.tick + Math.ceil(((piece.seconds ?? 0) / (r.rate || 1)) * hz);
    if (r.key !== null) for (let j = i + 1; j < take.sound.length && take.sound[j].tick <= tick; j++) if (take.sound[j].key === r.key) end = Math.min(end, take.sound[j].tick + (take.sound[j].fadeTicks ?? 0));
    if (tick < end) out.push({ id: r.id, part: partOf(r) });
  });
  return out;
};
