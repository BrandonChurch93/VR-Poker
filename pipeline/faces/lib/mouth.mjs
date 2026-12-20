// Measures a mouth on a head's mesh, with no camera (kit/14-FACES.md, sections 7 and 9).
// It finds the lips and the upper teeth from the shapes' NAMES and from where the points lie, every
// time it is run, so it holds when the head's builder moves points: nothing here is a point number.
//
// The gap between the lips: at the middle of the mouth (a narrow column on the head's mid-plane,
// away from Sal's cigar, which sits at one corner), the height of the lowest point of the upper
// lip above the highest point of the lower lip. Lips that touch or overlap give 0.
import { loadHead } from "./glb.mjs";

const UP = 1; // glTF: +Y is up, +X is the man's left, +Z is his front.

function components(head) {
  const n = head.points;
  const parent = new Int32Array(n).map((_, i) => i);
  const find = (x) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
  const seen = new Map(); // points doubled along a seam of the picture map count as one
  for (let i = 0; i < n; i++) {
    const key = `${Math.round(head.positions[i * 3] * 1e5)},${Math.round(head.positions[i * 3 + 1] * 1e5)},${Math.round(head.positions[i * 3 + 2] * 1e5)}`;
    if (seen.has(key)) parent[find(i)] = find(seen.get(key)); else seen.set(key, i);
  }
  for (let t = 0; t < head.indices.length; t += 3) {
    const a = find(head.indices[t]);
    parent[find(head.indices[t + 1])] = a;
    parent[find(head.indices[t + 2])] = a;
  }
  const groups = new Map();
  for (let i = 0; i < n; i++) { const r = find(i); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(i); }
  return [...groups.values()].sort((a, b) => b.length - a.length);
}

const moveOf = (shape, i) => Math.hypot(shape[i * 3], shape[i * 3 + 1], shape[i * 3 + 2]);

/** Find the parts the measures need. Throws with a plain reason if the head lacks a shape it leans on. */
export function findMouth(head, { columnHalfM = 0.004, lipShare = 0.3 } = {}) {
  for (const need of ["jawOpen", "mouthRollUpper", "mouthRollLower"]) if (!head.shapes.has(need)) throw new Error(`the head has no shape named ${need}; the mouth cannot be found`);
  const parts = components(head);
  const skin = parts[0];
  let mid = 0;
  for (const i of skin) mid += head.positions[i * 3];
  mid /= skin.length;
  const inColumn = (i) => Math.abs(head.positions[i * 3] - mid) <= columnHalfM;
  // A lip is where its own roll shape moves the skin most, inside the column.
  const lip = (name) => {
    const shape = head.shapes.get(name);
    let top = 0;
    for (const i of skin) if (inColumn(i)) top = Math.max(top, moveOf(shape, i));
    return skin.filter((i) => inColumn(i) && moveOf(shape, i) >= lipShare * top);
  };
  let upper = lip("mouthRollUpper");
  let lower = lip("mouthRollLower");
  // A point both rolls move goes to the lip whose roll moves it more.
  const ru = head.shapes.get("mouthRollUpper"), rl = head.shapes.get("mouthRollLower");
  const both = new Set(upper.filter((i) => lower.includes(i)));
  upper = upper.filter((i) => !both.has(i) || moveOf(ru, i) >= moveOf(rl, i));
  lower = lower.filter((i) => !both.has(i) || moveOf(rl, i) > moveOf(ru, i));
  // The upper teeth: small parts in front of the mouth that the jaw does not move, nearest the lips.
  const jaw = head.shapes.get("jawOpen");
  const lipY = (upper.reduce((s, i) => s + head.positions[i * 3 + UP], 0) + lower.reduce((s, i) => s + head.positions[i * 3 + UP], 0)) / (upper.length + lower.length);
  const lipZ = (upper.reduce((s, i) => s + head.positions[i * 3 + 2], 0) + lower.reduce((s, i) => s + head.positions[i * 3 + 2], 0)) / (upper.length + lower.length);
  let upperTeeth = [];
  let bestDistance = Infinity;
  for (const part of parts.slice(1)) {
    // A split row has an explicit identity; never substitute a nearby gum or
    // cheek. Keep the same mid-column, size, motion and distance tests.
    if (head.upperTeethStart !== undefined && !part.every(i => i >= head.upperTeethStart)) continue;
    if (part.length > 2000) continue; // the inside of the mouth, not a row of teeth
    const column = part.filter(inColumn);
    if (!column.length) continue;
    const moved = part.reduce((s, i) => s + moveOf(jaw, i), 0) / part.length;
    if (moved > 0.001) continue; // lower teeth and tongue ride the jaw
    const cy = column.reduce((s, i) => s + head.positions[i * 3 + UP], 0) / column.length;
    const cz = column.reduce((s, i) => s + head.positions[i * 3 + 2], 0) / column.length;
    const d = Math.hypot(cy - lipY, cz - lipZ);
    if (d < bestDistance && d < 0.03) { bestDistance = d; upperTeeth = column; }
  }
  if (head.upperTeethStart !== undefined && !upperTeeth.length)
    throw new Error(`${head.file}: teeth_upper: no eligible upper teeth in the mouth's middle column`);
  return { mid, upper, lower, upperTeeth, counts: { parts: parts.length, skin: skin.length, upperLip: upper.length, lowerLip: lower.length, upperTeeth: upperTeeth.length } };
}

/** The measures of one pose. `weights` is { shape name: value }. Lengths are metres. */
export function measurePose(head, mouth, weights) {
  const names = Object.keys(weights).filter((n) => weights[n] !== 0);
  for (const n of names) if (!head.shapes.has(n)) throw new Error(`the head has no shape named ${n}`);
  const y = (i) => { let v = head.positions[i * 3 + UP]; for (const n of names) v += weights[n] * head.shapes.get(n)[i * 3 + UP]; return v; };
  let upperLow = Infinity, lowerHigh = -Infinity, teethLow = Infinity;
  for (const i of mouth.upper) upperLow = Math.min(upperLow, y(i));
  for (const i of mouth.lower) lowerHigh = Math.max(lowerHigh, y(i));
  for (const i of mouth.upperTeeth) teethLow = Math.min(teethLow, y(i));
  return {
    lipGap: Math.max(0, upperLow - lowerHigh),
    // how far the top of the lower lip stands under the edge of the upper teeth (0: at or over it)
    lipUnderTeeth: mouth.upperTeeth.length ? Math.max(0, teethLow - lowerHigh) : null,
    raw: { upperLow, lowerHigh, teethLow },
  };
}

/** The smallest distance, point to point, from the lower lip to the upper teeth in a pose (metres), or null with no teeth. Points only: a true touch of two surfaces reads a little over 0. */
export function lipToTeethDistance(head, mouth, weights) {
  if (!mouth.upperTeeth.length) return null;
  const names = Object.keys(weights).filter((n) => weights[n] !== 0 && head.shapes.has(n));
  const at = (i) => { const p = [head.positions[i * 3], head.positions[i * 3 + 1], head.positions[i * 3 + 2]]; for (const n of names) { const sh = head.shapes.get(n); for (let k = 0; k < 3; k++) p[k] += weights[n] * sh[i * 3 + k]; } return p; };
  const teeth = mouth.upperTeeth.map(at);
  let best = Infinity;
  for (const i of mouth.lower) { const p = at(i); for (const t of teeth) best = Math.min(best, Math.hypot(p[0] - t[0], p[1] - t[1], p[2] - t[2])); }
  return best;
}

export { loadHead };
