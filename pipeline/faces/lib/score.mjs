// Scores a performance file on a man's head, with no camera (kit/14-FACES.md, sections 7 and 9;
// the numbers of `faces.checks`). Everything is found on the head by shape NAME, so the same code
// scores a new head: run it again when the head changes.
import { decodeCurve } from "./format.mjs";
import { loadHead, findMouth, measurePose, lipToTeethDistance } from "./mouth.mjs";

const UP = 1;

/** Load a head and find what the measures need on it. */
export function prepareHead(file) {
  const head = loadHead(file);
  const mouth = findMouth(head);
  // the open gap: the lips with the widest speech shape full on
  const openGap = measurePose(head, mouth, { viseme_aa: 1 }).lipGap;
  // a point of the chin: the point of the middle column that jawOpen moves most
  const jaw = head.shapes.get("jawOpen");
  let chin = -1, most = 0;
  for (let i = 0; i < head.positions.length / 3; i++) {
    if (Math.abs(head.positions[i * 3] - mouth.mid) > 0.004) continue;
    const m = Math.hypot(jaw[i * 3], jaw[i * 3 + 1], jaw[i * 3 + 2]);
    if (m > most) { most = m; chin = i; }
  }
  const d = (w) => { const v = lipToTeethDistance(head, mouth, w); return v === null ? null : Math.round(v * 1e5) / 100; };
  // point to point, lower lip to upper teeth, at rest and with the F shape alone (mm), for knowing
  const lipToTeethMm = { rest: d({}), visemeFF: head.shapes.has("viseme_FF") ? d({ viseme_FF: 1 }) : null };
  // for knowing, never a check: where that point lies and what else moves it. On a head whose jawOpen
  // moves the fold under the lower lip more than the chin's tip, the point lands in the fold, and the
  // lips' own shapes push it up and down: the jaw's number then reads lower on the same files.
  const r2 = (m) => Math.round(m * 1e5) / 100;
  let lipLow = Infinity; for (const i of mouth.lower) lipLow = Math.min(lipLow, head.positions[i * 3 + UP]);
  let other = null;
  if (chin >= 0) for (const [n, s] of head.shapes) { const up = s[chin * 3 + UP]; if (n !== "jawOpen" && up > 0 && (!other || up > other.upMm / 1000)) other = { shape: n, upMm: r2(up) }; }
  const chinAt = chin < 0 ? null : { point: chin, underTheLowerLipMm: r2(lipLow - head.positions[chin * 3 + UP]), jawOpenMovesItMm: r2(most), jawOpenDropsItMm: r2(-jaw[chin * 3 + UP]), theShapeThatLiftsItMost: other };
  return { file, head, mouth, openGap, chin, chinAt, lipToTeethMm, names: new Set(head.names) };
}

const pearson = (a, b) => {
  const n = Math.min(a.length, b.length);
  let sa = 0, sb = 0;
  for (let i = 0; i < n; i++) { sa += a[i]; sb += b[i]; }
  const ma = sa / n, mb = sb / n;
  let num = 0, da = 0, db = 0;
  for (let i = 0; i < n; i++) { num += (a[i] - ma) * (b[i] - mb); da += (a[i] - ma) ** 2; db += (b[i] - mb) ** 2; }
  return da > 0 && db > 0 ? num / Math.sqrt(da * db) : 0;
};

/**
 * Score one file. `sounds` is the row's sounds with their times (the bake's record: the dictionary
 * and the timing, the same truth for every candidate). `loud` is the loudness of the sound on every
 * frame, or null for a silent row. Lengths in the result are millimetres.
 */
export function scoreFile(file, sounds, loud, prepared, checks, { alsoEarlierBy = 0 } = {}) {
  // `alsoEarlierBy`: seconds, for knowing only. A mouth made from the sound alone may shut the lips
  // before the time the dictionary and the tool give a sound. Each closure is looked for a second
  // time in a span that starts this much earlier; the count is given beside the check, never as it.
  const { head, mouth, openGap, chin } = prepared;
  const frames = file.frames, per = file.steps.per, last = frames - 1;
  const missing = Object.keys(file.curves).filter((n) => !prepared.names.has(n));
  const curves = Object.entries(file.curves).filter(([n]) => prepared.names.has(n)).map(([n, v]) => [n, decodeCurve(v, frames)]);
  let top = 0;
  for (const [, c] of curves) for (const v of c) if (v > top) top = v;
  const gap = new Float64Array(frames), under = new Float64Array(frames), drop = new Float64Array(frames);
  const jawShapes = curves.filter(([n]) => head.shapes.get(n)[chin * 3 + UP] !== 0);
  for (let f = 0; f < frames; f++) {
    const w = {};
    for (const [n, c] of curves) if (c[f] !== 0) w[n] = c[f];
    const m = measurePose(head, mouth, w);
    gap[f] = m.lipGap; under[f] = m.lipUnderTeeth ?? 0;
    let d = 0;
    for (const [n, c] of jawShapes) d -= c[f] * head.shapes.get(n)[chin * 3 + UP];
    drop[f] = d;
  }
  const tolerance = checks.closedGapShareOfOpen * openGap;
  const frameOf = (t) => Math.max(0, Math.min(last, Math.round(t * file.hz)));
  const closures = [], teeth = [];
  for (const s of sounds) {
    if (!s.closed && !s.teeth) continue;
    // the sound's own span, widened by one step each side: the stepped face shows one frame a step
    const a = Math.max(0, frameOf(s.start) - per), b = Math.min(last, frameOf(s.end) + per);
    let best = Infinity, at = a;
    const series = s.closed ? gap : under;
    for (let f = a; f <= b; f++) if (series[f] < best) { best = series[f]; at = f; }
    const item = { sound: s.sound, word: s.word, frame: at, mm: Math.round(best * 1e5) / 100, reached: best <= tolerance };
    if (!s.closed) { const w = {}; for (const [n, c] of curves) if (c[at] !== 0) w[n] = c[at]; const d = lipToTeethDistance(head, mouth, w); item.pointDistanceMm = d === null ? null : Math.round(d * 1e5) / 100; }
    if (s.closed) { let wide = best; for (let f = Math.max(0, frameOf(s.start - alsoEarlierBy) - per); f < a; f++) if (gap[f] < wide) wide = gap[f]; item.reachedIfLookedEarlier = wide <= tolerance; closures.push(item); } else { item.lipsAlsoShut = gap[at] <= tolerance; teeth.push(item); }
  }
  let jaw = null;
  if (loud) {
    const at = (lag) => { const a = [], b = []; for (let f = 0; f < frames; f++) { const g = f + lag; if (g >= 0 && g < frames) { a.push(drop[g]); b.push(loud[f]); } } return pearson(a, b); };
    let bestLag = 0, best = -2;
    for (let lag = -per; lag <= per; lag++) { const r = at(lag); if (r > best) { best = r; bestLag = lag; } }
    // for knowing only: the best match anywhere within a third of a second, to tell a late jaw from a jaw that does not follow
    let wide = -2, wideLag = 0;
    for (let lag = -20; lag <= 20; lag++) { const r = at(lag); if (r > wide) { wide = r; wideLag = lag; } }
    let far = 0; for (const v of drop) if (v > far) far = v;
    jaw = { correlation: Math.round(at(0) * 1000) / 1000, bestWithinAStep: Math.round(best * 1000) / 1000, atLagFrames: bestLag, bestWithin20Frames: Math.round(wide * 1000) / 1000, at20LagFrames: wideLag, chinDropMaxMm: Math.round(far * 1e5) / 100 };
  }
  return {
    id: file.id, route: file.made.route, timing: file.timing.from, timingChecked: file.timing.checked,
    openGapMm: Math.round(openGap * 1e5) / 100, toleranceMm: Math.round(tolerance * 1e5) / 100,
    closures: { wanted: closures.length, reached: closures.filter((c) => c.reached).length, reachedIfLookedEarlier: closures.filter((c) => c.reachedIfLookedEarlier).length, list: closures },
    lipGapMaxMm: Math.round(Math.max(...gap) * 1e5) / 100,
    lipToTeeth: { wanted: teeth.length, reached: teeth.filter((c) => c.reached).length, lipsAlsoShut: teeth.filter((c) => c.lipsAlsoShut).length, list: teeth },
    jaw, topValue: Math.round(top * 1000) / 1000, pastTop: top > checks.maxShapeValue, shapesNotOnHead: missing,
    series: { gap, under, drop },
  };
}
