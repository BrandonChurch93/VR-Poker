// Measures for a second cut of a kept take (kit/addenda/007, section 3.3).
// Nothing here cuts a file, moves a number of the config or says how a take sounds.
// It answers two questions with numbers: which stretches of sound does the take
// hold at a shorter silence, and where inside a stretch does the level rise again
// after its loudest point (a "bump").
import { cutPerfAll, sliceLevels, peak, db, rms } from "../../../tools/lib/audiochecks.mjs";

// Every stretch of sound at one silence, with its level against the take's peak.
export function stretchesAt(mono, rate, checks, gapSeconds) {
  const top = peak(mono) || 1;
  return cutPerfAll(mono, rate, checks, gapSeconds).map((p) => {
    const a = Math.round(p.start * rate), b = Math.round(p.end * rate);
    const part = mono.subarray(a, b);
    let at = 0, most = 0;
    for (let i = 0; i < part.length; i++) { const v = Math.abs(part[i]); if (v > most) { most = v; at = i; } }
    return {
      start: p.start, end: p.end, seconds: p.seconds, blip: Boolean(p.blip),
      peakUnderTakeDb: db(most / top), peakAt: p.start + at / rate, rmsDb: db(rms(part)),
    };
  });
}

// The loudest points of a stretch, by slices: a slice counts where it is the loudest
// between two dips that lie at least `dipDb` under it. `dipDb` is a way to look,
// not a pass mark: nothing passes or fails on it.
export function bumps(mono, rate, checks, start, end, dipDb = 6) {
  const top = peak(mono);
  if (!top) return []; // a take with no sound has no loudest point
  const { levels } = sliceLevels(mono, rate, checks.levelWindowSeconds);
  const w = checks.levelWindowSeconds;
  const a = Math.max(0, Math.round(start / w)), b = Math.min(levels.length, Math.round(end / w));
  const under = [];
  for (let i = a; i < b; i++) under.push(db((levels[i] || 1e-9) / top));
  const out = [];
  for (let i = 0; i < under.length; i++) {
    const v = under[i];
    let left = false, right = false, ok = true;
    for (let j = i - 1; j >= 0; j--) { if (under[j] >= v) { ok = false; break; } if (under[j] <= v - dipDb) { left = true; break; } }
    if (!ok) continue;
    if (!left) left = true; // the stretch begins in silence
    for (let j = i + 1; j < under.length; j++) { if (under[j] > v) { ok = false; break; } if (under[j] <= v - dipDb) { right = true; break; } }
    if (!ok) continue;
    if (!right) right = true; // the stretch ends in silence
    out.push({ at: (a + i) * w, underTakeDb: v });
  }
  return out;
}

// For each piece of the first cut: its loudest point, and every later bump with
// how long after and how far under the loudest point it lies.
export function mainAndBumps(mono, rate, checks, pieces, dipDb = 6) {
  return pieces.map((p, n) => {
    const all = bumps(mono, rate, checks, p.start, p.end, dipDb);
    if (!all.length) return { piece: n + 1, main: null, later: [] };
    const main = all.reduce((x, y) => (y.underTakeDb > x.underTakeDb ? y : x));
    const later = all.filter((x) => x.at > main.at).map((x) => ({ at: x.at, underTakeDb: x.underTakeDb, afterMain: x.at - main.at, underMainDb: main.underTakeDb - x.underTakeDb }));
    return { piece: n + 1, main, later };
  });
}
