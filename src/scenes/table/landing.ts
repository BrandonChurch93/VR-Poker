// Where a thing that Sal sends across the table comes to rest (ruling B357).
//
// The place is chosen on the tick the thing leaves Sal, on a grid, for the thing's own footprint: a
// rectangle in its best turn for a box, a circle for a round thing. The whole footprint lies inside the
// dashed reach line of T and on the felt, clear of both resting hands, of every thing on the felt, of the
// places where each seat's five cards are laid, and of the pot's disc.
//
// A sliding thing never pushes another thing. MEASURED on the table as T sets it (136 outlines, a 1 cm
// grid): a circle 6 cm across has no clear way over the felt from Sal's side to any place inside the reach
// line; one 4 cm across has. So nothing wider than a die can be slid the whole way without touching
// something. The way taken instead: the thing leaves Sal's hand, is carried over what lies between in a
// low arc, comes down `config.table.serve.comeDownShortM` short of its place and is pushed that last stretch, which is tested clear
// here (what the footprint sweeps on it touches nothing). A thing with no such place on the felt goes by
// the floor: it comes out upright beside the player's chair, on his right.
//
// Everything here is a plain function of the things and a kind. It writes nothing.
import type { Quat, Thing, Vec3 } from "../../core/world";
import { hasKind, kindOf, qTurn, qUnit, type Kind } from "./kinds";
import { config } from "../../core/config";
import { PATH } from "./cards";
import { LINE, ROWS, SEAT_NAMES, SIDE_TABLE, TABLE, insideReach, rowPlace, type Flat } from "./layout";

export const LANDING = {
  /**
   * The grids the places are tried on: the coarse one first, then the fine one. The fine grid's place is
   * taken unless its arc is higher than the coarse grid's (ruling B361, 2: the 1 cm grid wherever it lowers
   * the arc; MEASURED on T's table: the camera's arc is 0.345 m on the 2 cm grid and 0.19 m on the 1 cm one).
   */
  gridM: 0.02,
  fineGridM: 0.01,
  /**
   * The gap wanted between the thing's footprint and anything else. The upright gap its arc keeps over what
   * it is carried over is this too.
   */
  clearM: 0.01,
  /**
   * The least gap a place may have, at rest and on its last stretch: a thing with no place this clear goes
   * by the floor (ruling B357: the camera is wanted on the felt if any turn fits). MEASURED on the table as
   * T sets it: a 0.12 by 0.134 m box has no place 5 mm clear and has one 2.8 mm from the whiskey bottle.
   */
  clearLeastM: 0.002,
  /** A box is tried in each of these turns about the upright axis, degrees. */
  turnsDegrees: [0, 90, 45, 135, 15, 30, 60, 75, 105, 120, 150, 165],
  /**
   * The player's two hands at rest, seen from above, each as a box. Read from the hands' rest pose
   * (src/hands/poses.ts, `restPose`: wrists at x +-0.14, z 0.52, fingers toward the middle of the table):
   * x 0.07 to 0.21 either side, z 0.30 out to the rail. A test holds the two together.
   */
  handBox: { x0: 0.07, x1: 0.21, z0: 0.3, z1: 0.62 },
  /** The most the middle of the arc is lifted; a place that needs more is not taken. */
  arcMostM: 0.45,
  /** Things of one size whose middles lie within this of the first of them are one pile. */
  pileM: 0.012,
  /** The finer grid of the field that says, before anything is measured, which places are too tight. */
  fieldM: 0.005,
  /** The most discs a long thing's length is filled with when the field is read for it. */
  discsMost: 12,
  /** A round footprint is tested as a polygon of this many sides drawn around it. */
  roundSides: 16,
  /**
   * The floor place: the middle of the strip of boards between the player's chair and the side table,
   * beside the chair, where a seated right hand reaches down. `chairSideX` is the chair's right side (a
   * chair 0.45 m wide under the seat at x 0; no unit gives the chair as a solid yet: this unit's number);
   * the side table's near side is `SIDE_TABLE.x0`, 0.469. A long box is laid with its length along the strip.
   */
  chairSideX: 0.235,
  floorAt: [0.352, 0.86] as Flat,
} as const;

type Poly = Flat[];

const cross = (o: Flat, a: Flat, b: Flat) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
/** The outline around a set of points seen from above, counter-clockwise. */
const hullOf = (points: Flat[]): Poly => {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p;
  const lower: Flat[] = [];
  for (const q of p) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], q) <= 0) lower.pop();
    lower.push(q);
  }
  const upper: Flat[] = [];
  for (let i = p.length - 1; i >= 0; i--) {
    const q = p[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], q) <= 0) upper.pop();
    upper.push(q);
  }
  lower.pop();
  upper.pop();
  return lower.concat(upper);
};
const roundPoly = (x: number, z: number, r: number): Poly => {
  const n = LANDING.roundSides;
  const out = r / Math.cos(Math.PI / n); // drawn around the circle, so it never under-covers
  return Array.from({ length: n }, (_, i): Flat => [x + out * Math.cos((i / n) * Math.PI * 2), z + out * Math.sin((i / n) * Math.PI * 2)]);
};
const boxPoly = (x: number, z: number, w: number, d: number, yaw: number): Poly => {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  // A turn about the upright axis as kinds.ts turns a thing: x' = x cos + z sin, z' = -x sin + z cos.
  return ([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]] as Flat[]).map(([a, b]): Flat => [x + a * c + b * s, z - a * s + b * c]);
};

const segDist = (p: Flat, a: Flat, b: Flat): number => {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const len2 = dx * dx + dz * dz;
  const t = len2 > 0 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / len2)) : 0;
  return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t);
};
const inside = (p: Flat, poly: Poly): boolean => {
  let sign = 0;
  for (let i = 0; i < poly.length; i++) {
    const c = cross(poly[i], poly[(i + 1) % poly.length], p);
    if (c === 0) continue;
    if (sign === 0) sign = Math.sign(c);
    else if (Math.sign(c) !== sign) return false;
  }
  return true;
};
/** The gap between two outlines seen from above; 0 when they touch or overlap. */
export const gapBetween = (a: Poly, b: Poly): number => {
  if (a.length === 0 || b.length === 0) return Infinity;
  if (inside(a[0], b) || inside(b[0], a)) return 0;
  // Two outlines that neither hold a corner of the other nor cross are apart by the least way from a corner
  // of one to an edge of the other. They cross when an edge of each has its ends on the two sides of the other.
  let least = Infinity;
  for (let i = 0; i < a.length; i++) {
    const a0 = a[i];
    const a1 = a[(i + 1) % a.length];
    for (let j = 0; j < b.length; j++) {
      const b0 = b[j];
      const b1 = b[(j + 1) % b.length];
      if (cross(a0, a1, b0) * cross(a0, a1, b1) < 0 && cross(b0, b1, a0) * cross(b0, b1, a1) < 0) return 0;
      const d = segDist(a0, b0, b1);
      if (d < least) least = d;
      const e = segDist(b0, a0, a1);
      if (e < least) least = e;
    }
  }
  return least;
};

/** A thing's outline seen from above, as it lies or stands now. */
export const footprintOf = (t: Thing): Poly => {
  const kind = kindOf(t.kind);
  const q = qUnit(t.q);
  const up = qTurn(q, [0, 1, 0]);
  if (kind.shape === "disc" && Math.abs(up[1]) > 0.99) return roundPoly(t.p[0], t.p[2], kind.size[0] / 2);
  const [w, h, d] = kind.size;
  const corners: Flat[] = [];
  for (const sx of [-0.5, 0.5]) for (const sy of [-0.5, 0.5]) for (const sz of [-0.5, 0.5]) {
    const c = qTurn(q, [sx * w, sy * h, sz * d]);
    corners.push([t.p[0] + c[0], t.p[2] + c[2]]);
  }
  return hullOf(corners);
};

export interface Blocker {
  what: string;
  poly: Poly;
  /** A circle around the outline, for a quick first answer: its middle and radius. */
  c: Flat;
  r: number;
}
const blocker = (what: string, poly: Poly): Blocker => {
  const c: Flat = [poly.reduce((a, p) => a + p[0], 0) / poly.length, poly.reduce((a, p) => a + p[1], 0) / poly.length];
  return { what, poly, c, r: Math.max(...poly.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1]))) };
};
/**
 * Everything a sliding thing must stay clear of on the felt: each thing that lies or stands on the table
 * (a thing on a computed way counts where it will stop), the pot's disc, and each seat's five card places.
 * `withHands` adds the player's two resting hands: they bar a resting place, not the way.
 */
export const blockersOf = (list: readonly Thing[], withHands: boolean, except: ReadonlySet<string> = new Set()): Blocker[] => {
  const out: Blocker[] = [];
  // Things piled on one another (a pile of stacks, the deck) count once: the outline around the pile, under
  // the name of the first of them in the list.
  const piles: { first: Blocker; points: Flat[]; many: boolean }[] = [];
  for (const t of list) {
    if (!t || !hasKind(t.kind) || except.has(t.id)) continue;
    if (t.where === "away" || t.where === "man" || t.where === "hand" || t.where === "floor" || t.heldBy !== null) continue;
    const onWay = t.data?.path === true && Number.isFinite(Number(t.data.toX)) && Number.isFinite(Number(t.data.toZ));
    const at: Vec3 = onWay ? [Number(t.data.toX), t.p[1], Number(t.data.toZ)] : t.p;
    if (Math.hypot(at[0], at[2]) > TABLE.radius + 0.2) continue;
    const b = blocker(t.id, footprintOf(onWay ? { ...t, p: at } : t));
    const pile = piles.find((p) => Math.abs(p.first.r - b.r) <= LANDING.pileM / 4 && Math.hypot(p.first.c[0] - b.c[0], p.first.c[1] - b.c[1]) <= LANDING.pileM);
    if (pile) {
      pile.points.push(...b.poly);
      pile.many = true;
    } else piles.push({ first: b, points: [...b.poly], many: false });
  }
  for (const p of piles) out.push(p.many ? blocker(p.first.what, hullOf(p.points)) : p.first);
  out.push(blocker("the pot's disc", roundPoly(0, 0, LINE.potDiscRadius)));
  const card = kindOf("card").size;
  for (const seat of SEAT_NAMES) for (let slot = 0; slot < 5; slot++) {
    const at = rowPlace(seat, slot);
    out.push(blocker(`${seat}'s card place ${slot}`, boxPoly(at[0], at[1], card[0], card[2], ROWS[seat].yaw)));
  }
  if (withHands) {
    const h = LANDING.handBox;
    for (const side of [1, -1]) {
      const xa = side * h.x0;
      const xb = side * h.x1;
      out.push(blocker(side === 1 ? "the right hand at rest" : "the left hand at rest", hullOf([[xa, h.z0], [xb, h.z0], [xb, h.z1], [xa, h.z1]])));
    }
  }
  return out;
};

/**
 * The least gap from an outline to the blockers, and which blocker. `atMost` is a gap already known to be
 * no less than the truth (the field's reading, or none): a blocker whose circle is farther off than the
 * least gap found so far is skipped. It stops as soon as the gap is `stopAt` or less (the caller wants no
 * such place).
 */
const leastGap = (poly: Poly, blockers: readonly Blocker[], stopAt: number, atMost = Infinity): { gap: number; what: string } => {
  // The circle around the outline: its middle and radius.
  let cx = 0;
  let cz = 0;
  for (const p of poly) { cx += p[0]; cz += p[1]; }
  cx /= poly.length;
  cz /= poly.length;
  let r = 0;
  for (const p of poly) r = Math.max(r, Math.hypot(p[0] - cx, p[1] - cz));
  // The blockers whose circles are nearer than the gap known, nearest circle first: the first measured is
  // most often the nearest, and the rest are then skipped by their circles.
  const near: { b: Blocker; from: number }[] = [];
  for (const b of blockers) {
    const from = Math.hypot(cx - b.c[0], cz - b.c[1]) - r - b.r;
    if (from < atMost) near.push({ b, from });
  }
  near.sort((a, b) => a.from - b.from);
  let gap = atMost;
  let what = "the felt's edge";
  for (const { b, from } of near) {
    if (from >= gap) break;
    const g = gapBetween(poly, b.poly);
    if (g < gap) { gap = g; what = b.what; }
    if (gap <= stopAt) break;
  }
  return { gap, what };
};

const shapeAt = (kind: Kind, x: number, z: number, yaw: number): Poly =>
  kind.shape === "disc" ? roundPoly(x, z, kind.size[0] / 2) : boxPoly(x, z, kind.size[0], kind.size[2], yaw);
/** The radius of the circle a kind sweeps as it slides, whatever its turn. */
const sweepOf = (kind: Kind): number => (kind.shape === "disc" ? kind.size[0] / 2 : Math.hypot(kind.size[0], kind.size[2]) / 2);

export interface Landing {
  on: "felt" | "floor";
  at: Flat;
  yaw: number;
  /** The gap to the nearest other thing at rest there, and what that is. */
  gap: number;
  nearest: string;
  /**
   * The room this place has: the least of its gap at rest, its gap on its last stretch and its gap to the
   * felt's edge. The place chosen is the one with the most room. 0 on the floor.
   */
  room: number;
  /** Where it comes down, a short slide before `at`. */
  down: Flat;
  /** The lift at the middle of its arc from Sal's hand (cards.ts, `pathAt`), so it passes over what lies between. */
  arc: number;
}

/**
 * How far each node of the grid is from the nearest outline or from the felt's edge, never less than the
 * truth: the nodes inside an outline or off the felt are marked, and the way to the nearest marked node is
 * summed along the grid (straight steps and diagonal ones), which is never shorter than the straight way.
 * So a place the field says is too tight is too tight, and only the places it leaves are measured exactly.
 */
const fieldOf = (blockers: readonly Blocker[], h: number): { at: (x: number, z: number) => number } => {
  const half = Math.ceil(TABLE.feltRadius / h) + 1;
  const n = half * 2 + 1;
  const far = new Float32Array(n * n).fill(1e9);
  const edge2 = (TABLE.feltRadius / h) ** 2;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if ((i - half) * (i - half) + (j - half) * (j - half) > edge2) far[j * n + i] = 0;
  for (const b of blockers) {
    const i0 = Math.max(0, Math.ceil((b.c[0] - b.r) / h) + half);
    const i1 = Math.min(n - 1, Math.floor((b.c[0] + b.r) / h) + half);
    const j0 = Math.max(0, Math.ceil((b.c[1] - b.r) / h) + half);
    const j1 = Math.min(n - 1, Math.floor((b.c[1] + b.r) / h) + half);
    const poly = b.poly;
    const m = poly.length;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      if (far[j * n + i] === 0) continue;
      // The node is inside a convex outline when it lies on the same side of every edge.
      const x = (i - half) * h;
      const z = (j - half) * h;
      let sign = 0;
      let k = 0;
      for (; k < m; k++) {
        const p0 = poly[k];
        const p1 = poly[k + 1 === m ? 0 : k + 1];
        const c = (p1[0] - p0[0]) * (z - p0[1]) - (p1[1] - p0[1]) * (x - p0[0]);
        if (c === 0) continue;
        if (sign === 0) sign = c > 0 ? 1 : -1;
        else if (c > 0 !== sign > 0) break;
      }
      if (k === m) far[j * n + i] = 0;
    }
  }
  const d = h * Math.SQRT2;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    let v = far[j * n + i];
    if (i > 0) v = Math.min(v, far[j * n + i - 1] + h);
    if (j > 0) {
      v = Math.min(v, far[(j - 1) * n + i] + h);
      if (i > 0) v = Math.min(v, far[(j - 1) * n + i - 1] + d);
      if (i < n - 1) v = Math.min(v, far[(j - 1) * n + i + 1] + d);
    }
    far[j * n + i] = v;
  }
  for (let j = n - 1; j >= 0; j--) for (let i = n - 1; i >= 0; i--) {
    let v = far[j * n + i];
    if (i < n - 1) v = Math.min(v, far[j * n + i + 1] + h);
    if (j < n - 1) {
      v = Math.min(v, far[(j + 1) * n + i] + h);
      if (i < n - 1) v = Math.min(v, far[(j + 1) * n + i + 1] + d);
      if (i > 0) v = Math.min(v, far[(j + 1) * n + i - 1] + d);
    }
    far[j * n + i] = v;
  }
  // A point between nodes is read at its nearest node, which is at most half a diagonal off.
  const slack = h * Math.SQRT1_2;
  return {
    at: (x, z) => {
      const i = Math.round(x / h) + half;
      const j = Math.round(z / h) + half;
      return i < 0 || j < 0 || i >= n || j >= n ? 0 : far[j * n + i] + slack;
    },
  };
};

/**
 * The place a thing of this kind lands when Sal sends it over from `from` (where it leaves him), as the
 * table lies now: the place and turn with the most room (the least of its gap at rest, its gap on its last
 * stretch and its gap to the felt's edge), if that is `clearLeastM` or more and the arc that carries it
 * there is no higher than `arcMostM`. Of places with the same room: the first tried, and they are tried
 * roomiest by the field first, then nearest the player's edge, then nearest the middle line, then by turn.
 * Otherwise the floor at the player's right.
 * `also` are footprints to stay clear of besides the things: the places already given to the other things
 * of the same order (the second die, the second and third dart).
 */
export const landingFor = (list: readonly Thing[], kind: Kind, from: Vec3, also: readonly Poly[] = [], except: ReadonlySet<string> = new Set()): Landing => {
  const extra: Blocker[] = also.map((poly, n) => blocker(`thing ${n + 1} of the same order`, poly));
  const restBlockers = [...blockersOf(list, true, except), ...extra];
  const wayBlockers = restBlockers.filter((b) => !b.what.endsWith("hand at rest"));
  const field = fieldOf(restBlockers, LANDING.fieldM);
  const round = kind.shape === "disc";
  const wide = round ? kind.size[0] : Math.max(kind.size[0], kind.size[2]);
  const narrow = round ? kind.size[0] : Math.min(kind.size[0], kind.size[2]);
  const alongX = kind.size[0] >= kind.size[2];
  // The discs of the thing's narrow width that fill its length: the field is read at their middles.
  const reach = (wide - narrow) / 2;
  const turns = round ? [0] : LANDING.turnsDegrees;
  /** The best place on a grid of step `g`, or null. */
  const search = (g: number, atLeast: number): Landing | null => {
    // No place the field says is tighter than this is worth measuring.
    const least = Math.max(LANDING.clearLeastM, atLeast);
    const discs = reach <= 1e-9 ? 1 : Math.min(LANDING.discsMost, Math.ceil((2 * reach) / Math.max(narrow / 2, g)) + 1);
    const n = Math.ceil(TABLE.feltRadius / g);
    const tries: { at: Flat; turn: number; most: number }[] = [];
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
      const at: Flat = [i * g, j * g];
      if (field.at(at[0], at[1]) - narrow / 2 < least || !insideReach(at)) continue;
      for (let turn = 0; turn < turns.length; turn++) {
        const yaw = (turns[turn] * Math.PI) / 180;
        // The thing's long way, as boxPoly turns it.
        const ux = alongX ? Math.cos(yaw) : Math.sin(yaw);
        const uz = alongX ? -Math.sin(yaw) : Math.cos(yaw);
        let most = Infinity;
        for (let k = 0; k < discs && most >= least; k++) {
          const off = discs === 1 ? 0 : -reach + (2 * reach * k) / (discs - 1);
          most = Math.min(most, field.at(at[0] + ux * off, at[1] + uz * off) - narrow / 2);
        }
        // No corner of a box is nearer anything than the field says the corner is.
        if (!round && most >= least) {
          const c = Math.cos(yaw);
          const sn = Math.sin(yaw);
          for (let k = 0; k < 4 && most >= least; k++) {
            const a = ((k & 1) === 0 ? -1 : 1) * (kind.size[0] / 2);
            const b = (k < 2 ? -1 : 1) * (kind.size[2] / 2);
            most = Math.min(most, field.at(at[0] + a * c + b * sn, at[1] - a * sn + b * c));
          }
        }
        if (most >= least) tries.push({ at, turn, most });
      }
    }
    tries.sort((a, b) => b.most - a.most || b.at[1] - a.at[1] || Math.abs(a.at[0]) - Math.abs(b.at[0]) || a.at[0] - b.at[0] || a.turn - b.turn);
    let best: Landing | null = null;
    for (const t of tries) {
      if (best && t.most <= best.room) break; // nothing later has more room
      const floor = best ? best.room : LANDING.clearLeastM - 1e-12;
      const yaw = (turns[t.turn] * Math.PI) / 180;
      const poly = shapeAt(kind, t.at[0], t.at[1], yaw);
      let edge = Infinity;
      let within = true;
      for (const p of poly) {
        if (!insideReach(p)) { within = false; break; }
        edge = Math.min(edge, TABLE.feltRadius - Math.hypot(p[0], p[1]));
      }
      if (!within || edge <= floor) continue;
      const rest = leastGap(poly, restBlockers, floor, t.most);
      if (rest.gap <= floor) continue;
      // The last stretch: from where it comes down, straight to the place, already in its turn. What the
      // footprint sweeps on a straight stretch is the outline around its two ends.
      const far = Math.hypot(t.at[0] - from[0], t.at[1] - from[2]);
      const slide = Math.min(config.table.serve.comeDownShortM, far * 0.4);
      const down: Flat = far > 1e-9 ? [t.at[0] - ((t.at[0] - from[0]) / far) * slide, t.at[1] - ((t.at[1] - from[2]) / far) * slide] : t.at;
      const swept = leastGap(hullOf([...shapeAt(kind, down[0], down[1], yaw), ...poly]), wayBlockers, floor, rest.gap).gap;
      const room = Math.min(edge, rest.gap, swept);
      if (room <= floor) continue;
      const arc = arcOver(list, kind, from, down, except);
      if (arc > LANDING.arcMostM) continue;
      best = { on: "felt", at: t.at, yaw, gap: rest.gap, nearest: rest.what, room, down, arc };
    }
    return best;
  };
  const coarse = search(LANDING.gridM, 0);
  // The fine grid holds every place of the coarse one, so its best has at least the coarse best's room.
  const fine = search(LANDING.fineGridM, coarse ? coarse.room : 0);
  if (fine && (!coarse || fine.arc <= coarse.arc + 1e-9)) return fine;
  if (coarse) return coarse;
  const long = kind.shape === "box" && kind.size[0] > kind.size[2];
  const across = kind.shape === "disc" ? kind.size[0] : Math.min(kind.size[0], kind.size[2]);
  const at: Flat = [LANDING.floorAt[0], LANDING.floorAt[1]];
  return { on: "floor", at, yaw: long ? Math.PI / 2 : 0, gap: Math.min(SIDE_TABLE.x0 - at[0], at[0] - LANDING.chairSideX) - across / 2, nearest: "the side table and the chair", room: 0, down: at, arc: 0 };
};

/**
 * How high the middle of the arc must be lifted (cards.ts, `pathAt`: the lift at the middle is `arc`) for a
 * thing carried from `from` (a point in the room) to come down at `down` without touching anything it
 * passes over: every outline within the thing's sweep of the straight line, at its own height.
 */
export const arcOver = (list: readonly Thing[], kind: Kind, from: Vec3, down: Flat, except: ReadonlySet<string> = new Set()): number => {
  const half = kind.size[1] / 2;
  const sweep = sweepOf(kind);
  const far = Math.hypot(down[0] - from[0], down[1] - from[2]);
  const endY = TABLE.feltY + half;
  let arc = PATH.arcPerMetre * far + 0.02;
  if (far < 1e-9) return arc;
  const ux = (down[0] - from[0]) / far;
  const uz = (down[1] - from[2]) / far;
  for (const t of list) {
    if (!t || !hasKind(t.kind) || except.has(t.id) || t.heldBy !== null || (t.where !== "table" && t.where !== "air")) continue;
    const k = kindOf(t.kind);
    const upright = Math.abs(qTurn(qUnit(t.q), [0, 1, 0])[1]) > 0.99;
    const r = upright ? (k.shape === "disc" ? k.size[0] / 2 : Math.hypot(k.size[0], k.size[2]) / 2) : Math.hypot(k.size[0], k.size[1], k.size[2]) / 2;
    const along = (t.p[0] - from[0]) * ux + (t.p[2] - from[2]) * uz;
    const off = Math.abs((t.p[0] - from[0]) * -uz + (t.p[2] - from[2]) * ux);
    if (off > sweep + r + LANDING.clearM) continue;
    const top = t.p[1] + (upright ? k.size[1] : Math.max(k.size[0], k.size[1], k.size[2])) / 2;
    // The thing's underside must be over this top for as long as it is over the outline: at both ends of it.
    for (const at of [along - r - sweep, along + r + sweep]) {
      const s = Math.min(1, Math.max(0, at / far));
      if (s <= 0 || s >= 1) continue;
      const straight = from[1] + (endY - from[1]) * s;
      const need = (top + LANDING.clearM + half - straight) / (4 * s * (1 - s));
      if (need > arc) arc = need;
    }
  }
  return arc;
};

/** The turn of a landing as a thing's turn: upright, turned about the upright axis. */
export const landingQ = (yaw: number): Quat => [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)];
