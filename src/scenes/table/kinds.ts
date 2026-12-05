// Every kind of loose thing: its stand-in shape, a believable weight, and how it rests and slides.
// The sizes that picture T shows are read from T (src/scenes/table/layout.ts says how); the weights and the
// sliding numbers are the builder's, from the real things. None of them is a number of the config.
import type { Quat, Vec3 } from "../../core/world";

export interface Kind {
  /** The row of parts/PARTS.json this kind is the stand-in of. */
  part: string;
  shape: "disc" | "box";
  /** Full size in metres: across (x), tall (y), deep (z), standing as it rests. */
  size: Vec3;
  /** Kilograms. */
  mass: number;
  /** Flat things (cards, bills, stacks, caps, the two cards of words) lie on what is under them, by rule. */
  flat: boolean;
  /** Stands tall and can be knocked onto its side. */
  tips: boolean;
  /** How hard the surface holds it back as it slides: its slowing is this times gravity. */
  drag: number;
  /** How much of a fall's speed it keeps when it bounces. */
  bounce: number;
  /** How much the air slows it, per second. Paper is slowed a lot. */
  air: number;
  /** The grip of config.hands the player's hand uses on it. */
  grip: string;
  /** The stand-in's flat colour. */
  colour: number;
}

const k = (part: string, shape: Kind["shape"], size: Vec3, mass: number, grip: string, colour: number, more: Partial<Kind> = {}): Kind => ({
  part, shape, size, mass, grip, colour, flat: false, tips: false, drag: 0.5, bounce: 0.3, air: 0.02, ...more,
});

export const KINDS: Record<string, Kind> = {
  // A poker card: 63.5 by 89 mm (T draws 60.5 by 87), 0.3 mm thick, 1.8 g.
  card: k("table.thing.cards", "box", [0.0635, 0.0003, 0.089], 0.0018, "single card", 0xe9e6f0, { flat: true, drag: 0.45, bounce: 0, air: 1.2 }),
  // A banded stack as T draws it: 134 by 63 mm; how thick follows the pictures, not arithmetic (settled S10).
  stack: k("table.thing.banded-stack", "box", [0.134, 0.006, 0.063], 0.02, "banded stack", 0xb6c9a0, { flat: true, drag: 0.9, bounce: 0, air: 0.8 }),
  // One loose bill, for the pot and for thrown money.
  bill: k("table.thing.banded-stack", "box", [0.134, 0.0001, 0.063], 0.001, "pinch", 0xb6c9a0, { flat: true, drag: 0.9, bounce: 0, air: 4 }),
  // A bill roll lying on its side: 66 mm long, 27 mm in radius (matches built GLB dimensions).
  roll: k("table.thing.roll", "disc", [0.066, 0.054, 0.054], 0.05, "roll", 0xa9bf92, { drag: 0.7, bounce: 0.1, tips: true }),
  glass: k("table.thing.whiskey-glass", "disc", [0.078, 0.085, 0.078], 0.25, "whiskey glass", 0xf2c46b, { tips: true, bounce: 0.15 }),
  whiskey_bottle: k("table.thing.whiskey-bottle", "disc", [0.092, 0.28, 0.092], 1.2, "whiskey bottle", 0xb86a2e, { tips: true, bounce: 0.1 }),
  beer_bottle: k("table.thing.beer-bottle", "disc", [0.06, 0.23, 0.06], 0.55, "beer bottle", 0x6b4a2a, { tips: true, bounce: 0.1 }),
  ashtray: k("table.thing.ashtray", "disc", [0.138, 0.03, 0.138], 0.45, "fist", 0xd7dce2, { bounce: 0.1 }),
  // A Zippo-style lighter standing upright with its hinged lid open (matches built GLB dimensions).
  lighter: k("table.thing.lighter", "box", [0.0684, 0.0694, 0.013], 0.06, "lighter", 0xe2b53e, { bounce: 0.2 }),
  die: k("table.thing.dice", "box", [0.016, 0.016, 0.016], 0.005, "dice", 0xf7f4ea, { drag: 0.35, bounce: 0.45 }),
  keys: k("table.thing.car-keys", "disc", [0.09, 0.008, 0.09], 0.06, "car keys", 0xc9c6c0, { drag: 0.55, bounce: 0.15 }),
  ranking_card: k("table.words.ranking-card", "box", [0.12, 0.0008, 0.1127], 0.005, "ranking card", 0xeee4ce, { flat: true, drag: 0.5, bounce: 0, air: 1.2 }),
  house_card: k("shop.house-card", "box", [0.19, 0.001, 0.125], 0.03, "house card", 0xe8dfc4, { flat: true, drag: 0.5, bounce: 0, air: 0.8 }),
  cigar_box: k("table.thing.cigars", "box", [0.218, 0.05, 0.142], 0.4, "fist", 0x8a5a36, { bounce: 0.05 }),
  cigar: k("table.thing.cigars", "box", [0.018, 0.018, 0.13], 0.012, "cigar", 0x7a4a24, { bounce: 0.1 }),
  cigar_cutter: k("table.thing.cigar-cutter", "box", [0.06, 0.006, 0.03], 0.05, "cigar cutter", 0xbfc3cc, { bounce: 0.15 }),
  matchbook: k("table.thing.matchbook", "box", [0.04, 0.005, 0.05], 0.005, "pinch", 0xece6d6, { flat: true, bounce: 0, air: 0.6 }),
  peanut_bowl: k("table.thing.peanut-bowl", "disc", [0.128, 0.05, 0.128], 0.35, "fist", 0xe9e0cc, { bounce: 0.1 }),
  peanut: k("table.thing.peanut", "disc", [0.016, 0.012, 0.016], 0.001, "peanut", 0xd2aa72, { drag: 0.4, bounce: 0.35 }),
  beer_case: k("table.thing.beer-bottle", "box", [0.267, 0.24, 0.2], 9, "fist", 0xc09a6b, { bounce: 0 }),
  bottle_opener: k("table.thing.bottle-opener", "box", [0.09, 0.004, 0.03], 0.05, "bottle opener", 0xc3c7d0, { bounce: 0.15 }),
  cap: k("table.thing.bottle-caps", "disc", [0.026, 0.006, 0.026], 0.002, "pinch", 0xe0b84e, { flat: true, drag: 0.4, bounce: 0, air: 0.3 }),
  // A dart of the buy menu (kit/13-SHOP.md): thin and fast, so it is here for the sweep and its test.
  dart: k("shop.item.darts", "box", [0.012, 0.012, 0.14], 0.022, "pinch", 0xcc3333, { bounce: 0.05 }),
};

export const hasKind = (name: unknown): name is string =>
  typeof name === "string" && Object.prototype.hasOwnProperty.call(KINDS, name);

export const kindOf = (name: string): Kind => {
  const kind = hasKind(name) ? KINDS[name] : undefined;
  if (!kind) throw new Error(`No kind of loose thing named ${name}.`);
  return kind;
};

/** The radius the solver uses for a thing seen from above: half of its smaller side. */
export const plainRadius = (kind: Kind): number => Math.min(kind.size[0], kind.size[2]) / 2;

// ---- the small sums of turning ----
export const qMul = (a: Quat, b: Quat): Quat => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
export const qAxis = (axis: Vec3, angle: number): Quat => {
  const a = Number.isFinite(angle) ? angle : 0;
  const s = Math.sin(a / 2);
  return [axis[0] * s, axis[1] * s, axis[2] * s, Math.cos(a / 2)];
};
export const qTurn = (q: Quat, v: Vec3): Vec3 => {
  const [x, y, z, w] = q;
  const tx = 2 * (y * v[2] - z * v[1]);
  const ty = 2 * (z * v[0] - x * v[2]);
  const tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
};
export const qUnit = (q: Quat): Quat => {
  if (!Array.isArray(q) || q.length < 4 || !Number.isFinite(q[0]) || !Number.isFinite(q[1]) || !Number.isFinite(q[2]) || !Number.isFinite(q[3])) return [0, 0, 0, 1];
  const n = Math.hypot(q[0], q[1], q[2], q[3]);
  if (!Number.isFinite(n) || n < 1e-12) return [0, 0, 0, 1];
  return [q[0] / n, q[1] / n, q[2] / n, q[3] / n];
};
/** The turn about the upright axis that a rotation holds. */
export const yawOf = (q: Quat): number => {
  const f = qTurn(q, [0, 0, 1]);
  const y = Math.atan2(f[0], f[2]);
  return Number.isFinite(y) ? y : 0;
};
/** Lying as it rests: turned about the upright axis, and for a card either face up or face down. */
export const qLying = (yaw: number, faceUp = true): Quat => {
  const turn = qAxis([0, 1, 0], yaw);
  return faceUp ? turn : qMul(turn, qAxis([0, 0, 1], Math.PI));
};
/** On its side: a glass, a bottle or a roll that has gone over. */
export const qOnItsSide = (yaw: number): Quat => qMul(qAxis([0, 1, 0], yaw), qAxis([1, 0, 0], Math.PI / 2));
/** A rotation from three unit axes at right angles: where the thing's own x, y and z point. */
export const qFromAxes = (x: Vec3, y: Vec3, z: Vec3): Quat => {
  const m00 = x[0], m01 = y[0], m02 = z[0], m10 = x[1], m11 = y[1], m12 = z[1], m20 = x[2], m21 = y[2], m22 = z[2];
  const trace = m00 + m11 + m22;
  let q: Quat;
  if (trace > 0) {
    const s = Math.sqrt(trace + 1) * 2;
    q = [(m21 - m12) / s, (m02 - m20) / s, (m10 - m01) / s, s / 4];
  } else if (m00 > m11 && m00 > m22) {
    const s = Math.sqrt(1 + m00 - m11 - m22) * 2;
    q = [s / 4, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s];
  } else if (m11 > m22) {
    const s = Math.sqrt(1 + m11 - m00 - m22) * 2;
    q = [(m01 + m10) / s, s / 4, (m12 + m21) / s, (m02 - m20) / s];
  } else {
    const s = Math.sqrt(1 + m22 - m00 - m11) * 2;
    q = [(m02 + m20) / s, (m12 + m21) / s, s / 4, (m10 - m01) / s];
  }
  return qUnit(q);
};
export const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = (a: Vec3): Vec3 => {
  const n = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / n, a[1] / n, a[2] / n];
};
