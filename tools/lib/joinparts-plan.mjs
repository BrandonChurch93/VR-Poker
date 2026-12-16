// The plan and the faults of a picture drawn in parts on several machines and joined (tools/joinparts.mjs,
// the lead's B8440). Pure: no file is read here.

/** The bounds of the join. A frame drawn twice (once at the end of a part, once at the start of the next) goes
 *  twice through the coder, in chunks of unlike length, so it never reads as the same bytes. MEASURED by
 *  pictureDiff on five places of a clip of the game (1280x720, coded as the clip tool codes a chunk, a 3 frame
 *  chunk against a 15 frame one): the same frame 39.0 to 40.6 dB, the frame after it 24.1 to 34.8 dB.
 *  minPsnrDb stands between the two; the frame must also read nearer to itself than to its neighbour. */
export const JOIN = { minOverlap: 2, minPsnrDb: 37, holeDbfs: -80, soundDbfs: -60, windowMs: 10 };

/**
 * Which frames of each part are kept. `cuts`: the first frame of each part, in frames of the whole; `frames`:
 * the length of the whole; `has`: the frames each part's file holds. A part that is not the last must hold at
 * least `minOverlap` frames past its cut, to be compared with the first frames of the next before they are
 * dropped; the last holds exactly its own.
 */
export const joinPlanOf = ({ cuts, frames, has, minOverlap = JOIN.minOverlap }) => {
  const faults = [];
  if (!Array.isArray(cuts) || cuts.length < 1 || cuts[0] !== 0) faults.push("the first part begins at frame 0");
  if (has.length !== cuts.length) faults.push(`${cuts.length} cuts and ${has.length} parts`);
  const rows = [];
  for (let i = 0; i < cuts.length; i++) {
    const end = i + 1 < cuts.length ? cuts[i + 1] : frames;
    const keep = end - cuts[i];
    const last = i + 1 === cuts.length;
    const row = { index: i, from: cuts[i], keep, has: has[i] ?? 0, overlap: Math.max(0, (has[i] ?? 0) - keep), last };
    if (!(keep > 0)) faults.push(`part ${i + 1}: frames ${cuts[i]} to ${end} are not a stretch`);
    else if (row.has < keep) faults.push(`part ${i + 1} holds ${row.has} frames, where frames ${cuts[i]} to ${end - 1} are ${keep}`);
    else if (!last && row.overlap < minOverlap) faults.push(`part ${i + 1} runs ${row.overlap} frames into part ${i + 2}, where at least ${minOverlap} are compared before they are dropped`);
    else if (!last && row.overlap > (has[i + 1] ?? 0)) faults.push(`part ${i + 1} runs ${row.overlap} frames into part ${i + 2}, which holds ${has[i + 1] ?? 0}`);
    else if (last && row.overlap > 0) faults.push(`the last part holds ${row.has} frames, where the whole ends after ${keep} of them`);
    rows.push(row);
  }
  return { rows, frames, faults };
};

/** What must be the same in every part for the pictures to be joined without coding them again. */
export const sameMakeFaults = (probes) => {
  const faults = [];
  const key = (p) => `${p?.codec} ${p?.width}x${p?.height} ${p?.pixFmt} ${p?.fps}`;
  probes.forEach((p, i) => {
    if (!p) faults.push(`part ${i + 1} has no picture`);
    else if (key(p) !== key(probes[0])) faults.push(`part ${i + 1} is ${key(p)}, part 1 is ${key(probes[0])}`);
  });
  return faults;
};

/** Two pictures of the same size as bytes: how far apart they are. */
export const pictureDiff = (a, b) => {
  if (a.length !== b.length || a.length === 0) return { psnrDb: 0, mean: 255, most: 255, same: false };
  let sq = 0;
  let sum = 0;
  let most = 0;
  for (let i = 0; i < a.length; i++) {
    const d = Math.abs(a[i] - b[i]);
    sq += d * d;
    sum += d;
    if (d > most) most = d;
  }
  const mse = sq / a.length;
  return { psnrDb: mse === 0 ? Infinity : 10 * Math.log10((255 * 255) / mse), mean: sum / a.length, most, same: mse === 0 };
};

/**
 * The faults of one cut. `pairs[k][j]`: the difference of the earlier part's frame k past the cut and the later
 * part's frame j. The same frame must read at least `minPsnrDb`, and no nearer to a neighbour than to itself
 * (a part begun a frame early or late reads nearer to the neighbour).
 */
export const overlapFaultsOf = (cut, pairs, { minPsnrDb = JOIN.minPsnrDb } = {}) => {
  const faults = [];
  for (let k = 0; k < pairs.length; k++) {
    const own = pairs[k][k].psnrDb;
    if (own < minPsnrDb) faults.push(`cut ${cut}: frame ${cut + k} reads ${own.toFixed(1)} dB between the two parts, under ${minPsnrDb}`);
    for (let j = 0; j < pairs[k].length; j++) if (j !== k && pairs[k][j].psnrDb > own) faults.push(`cut ${cut}: frame ${cut + k} of the earlier part is nearer to frame ${cut + j} of the later (${pairs[k][j].psnrDb.toFixed(1)} dB) than to its own (${own.toFixed(1)} dB)`);
  }
  return faults;
};

/**
 * Holes in the laid sound: windows in which the finished file is silent (under `holeDbfs`) where the mix handed
 * to it sounds (over `soundDbfs`). `handed`, `coded`: one channel each, same rate; the coder's own delay is
 * taken off by the caller. Returns the windows' start seconds.
 */
export const soundHolesOf = (handed, coded, rate, { windowMs = JOIN.windowMs, holeDbfs = JOIN.holeDbfs, soundDbfs = JOIN.soundDbfs } = {}) => {
  const n = Math.round((rate * windowMs) / 1000);
  const db = (x, from) => {
    let s = 0;
    for (let i = from; i < from + n; i++) s += x[i] * x[i];
    return 10 * Math.log10(s / n + 1e-20);
  };
  const holes = [];
  for (let from = 0; from + n <= Math.min(handed.length, coded.length); from += n) if (db(handed, from) > soundDbfs && db(coded, from) < holeDbfs) holes.push(from / rate);
  return holes;
};
