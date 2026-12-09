// Where a thing that Sal sends across the table comes to rest (ruling B357).
//
// The place is chosen on the tick the thing leaves Sal, for the thing's own footprint: a rectangle in a
// turn for a box, a circle for a round thing. The whole footprint lies inside the dashed reach line of T and
// on the felt, clear of both resting hands, of every thing on the felt, of the places where each seat's five
// cards are laid, and of the pot's disc.
//
// Two parts (ruling B371, 4). THE SEARCH (`landingFor`) finds, on a grid, the place with the most room on a
// table as it lies: it is the tool that makes each order's list of places ahead of time and is not run
// while the game plays. THE CHOICE (`firstClear`) is what the game runs on the tick a serve begins to slide:
// the first place of the order's list that is clear of everything as the world lies on that tick. It looks
// at no more places than the list holds, and it reads the world of that tick and nothing else.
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
import { PATH, pathAt } from "./cards";
import { CRATE, LINE, ROWS, SEATS, SEAT_NAMES, SIDE_TABLE, TABLE, insideReach, rowPlace, type Flat } from "./layout";
import { hyp2, hyp3 } from "./hyp";
import { stitchPieces } from "./line";

export const LANDING = {
  /**
   * The grids the places are tried on: the coarse one first, then the fine one. The fine grid's place is
   * taken unless its arc is higher than the coarse grid's (ruling B361, 2: the 1 cm grid wherever it lowers
   * the arc; MEASURED on T's table: the camera's arc is 0.345 m on the 2 cm grid and 0.19 m on the 1 cm one).
   */
  gridM: 0.02,
  fineGridM: 0.01,
  /**
   * The last grid, tried only when neither grid above holds a place. MEASURED with the betting line a thing
   * of the table (the lead's B4526, Dec 8, 2026): on T's table the bottle rocket, 0.28 m long, has no place
   * on the 1 cm grid (the strip between the line and the player's glass is 6 mm wider than the rocket: at
   * x 0.19 its room is 0.39 mm) and has one on this grid, (0.185, 0.155) turned 90, 4.88 mm clear; with 36
   * turns on the 1 cm grid it has none. Ruling B361 (3) wants the rocket on the felt.
   */
  lastGridM: 0.005,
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
  /**
   * How far over the top of the tallest thing it passes over a carried thing's underside may rise when the
   * arc has to be lifted for what lies between (ruling B411, 5: an arc rises no higher than the top of what
   * it clears plus 50 mm; a place that can only be reached by a higher arc is out for that thing). The arc
   * every way of its length has with nothing to pass over is not lifted, and is not weighed by this.
   */
  overTopMostM: 0.05,
  /** Things of one size whose middles lie within this of the first of them are one pile. */
  pileM: 0.012,
  /** The finer grid of the field that says, before anything is measured, which places are too tight. */
  fieldM: 0.005,
  /** Places are put in order in shelves this deep of the room the field gives them. */
  shelfM: 0.0005,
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
/**
 * The two lists hullOf works in, kept from call to call (plain lists, no map: B1768, 1): the points in order,
 * and the outline as it is walked. Neither is given out; what hullOf gives is a list of its own each time. A
 * place in them past the last call's count still names a point of an earlier call.
 */
const HULL_ORDER: Flat[] = [];
const HULL_WALK: Flat[] = [];
/**
 * The outline around a set of points seen from above, counter-clockwise.
 *
 * The steps are those of the lines that stood here before (the points copied and sorted by x, then by z; the
 * lower half walked, then the upper; the two joined without their last points), done without the lists those
 * lines made on every call: a copy, the engine's sort with its own work, two halves grown push by push, the
 * join. The order is the one the engine's sort gives: a point goes behind every point that does not come after
 * it, so points that are equal stay in the order they were handed in. The two halves are walked in one list;
 * the upper half begins on the lower half's last point and may not eat into the lower half (`least`). MEASURED
 * (tests/table.landing.test.ts): 20,000 drawn sets of 0 to 128 points, the same points in the same order as
 * the lines before. Sets with a NaN are not read.
 */
export const hullOf = (points: Flat[], into?: Flat[]): Poly => {
  const n = points.length;
  const p = HULL_ORDER;
  for (let i = 0; i < n; i++) {
    const q = points[i];
    let lo = 0;
    let hi = i;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      const m = p[mid];
      if ((m[0] - q[0] || m[1] - q[1]) > 0) hi = mid;
      else lo = mid + 1;
    }
    for (let j = i; j > lo; j--) p[j] = p[j - 1];
    p[lo] = q;
  }
  if (n < 3) {
    if (!into) return p.slice(0, n);
    into.length = n;
    for (let i = 0; i < n; i++) into[i] = p[i];
    return into;
  }
  const h = HULL_WALK;
  let k = 0;
  for (let i = 0; i < n; i++) {
    const q = p[i];
    while (k >= 2 && cross(h[k - 2], h[k - 1], q) <= 0) k--;
    h[k++] = q;
  }
  const least = k + 1;
  for (let i = n - 2; i >= 0; i--) {
    const q = p[i];
    while (k >= least && cross(h[k - 2], h[k - 1], q) <= 0) k--;
    h[k++] = q;
  }
  if (!into) return h.slice(0, k - 1);
  into.length = k - 1;
  for (let i = 0; i < k - 1; i++) into[i] = h[i];
  return into;
};
/**
 * LISTS A CALLER KEEPS FOR ONE OUTLINE AT A TIME. footprintOf asked through footprintInto with these writes the outline's numbers into
 * `pts` and gives back `out`, and makes no list; the next asking with the same lists writes over the outline
 * given before. So they are for an outline that is read and dropped before the next is asked (the laid thing
 * at each place the ring search reads, letgo.ts), never for one that is kept. No map (B1768, 1).
 */
export interface KeptFoot { pts: Flat[]; box: Flat[]; out: Flat[] }
export const keptFoot = (): KeptFoot => {
  const pts = Array.from({ length: Math.max(8, LANDING.roundSides) }, (): Flat => [0, 0]);
  return { pts, box: pts.slice(0, 8), out: [] };
};
/** The headings of a round outline's corners, read once: the same numbers each outline had from Math.cos and Math.sin (B1768, 2). */
const ROUND_COS: readonly number[] = Array.from({ length: LANDING.roundSides }, (_, i) => Math.cos((i / LANDING.roundSides) * Math.PI * 2));
const ROUND_SIN: readonly number[] = Array.from({ length: LANDING.roundSides }, (_, i) => Math.sin((i / LANDING.roundSides) * Math.PI * 2));
const roundPoly = (x: number, z: number, r: number, kept: KeptFoot | undefined): Poly => {
  const n = LANDING.roundSides;
  const out = r / Math.cos(Math.PI / n); // drawn around the circle, so it never under-covers
  if (kept) {
    const poly = kept.out;
    poly.length = n;
    for (let i = 0; i < n; i++) {
      const p = kept.pts[i]!;
      p[0] = x + out * ROUND_COS[i]!;
      p[1] = z + out * ROUND_SIN[i]!;
      poly[i] = p;
    }
    return poly;
  }
  const poly: Poly = new Array<Flat>(n);
  for (let i = 0; i < n; i++) poly[i] = [x + out * ROUND_COS[i]!, z + out * ROUND_SIN[i]!];
  return poly;
};
const boxPoly = (x: number, z: number, w: number, d: number, yaw: number): Poly => {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  // A turn about the upright axis as kinds.ts turns a thing: x' = x cos + z sin, z' = -x sin + z cos.
  return ([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]] as Flat[]).map(([a, b]): Flat => [x + a * c + b * s, z - a * s + b * c]);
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
/**
 * The gap between two outlines seen from above; 0 when they touch or overlap.
 *
 * The least way from a corner of one to an edge of the other is worked out where the edges are walked: the
 * steps of the function that stood here for it (segDist: the corner's nearest point on the edge, then
 * hyp.ts's hyp2 of the way to it), written out twice, so that no function is asked for a pair of edges
 * (tests/table.steady-alloc.test.ts, the tenth row). With the function asked, a pass of the warm calls made
 * again read two ways on the same code. MEASURED, Dec 7, 2026: in Node (that file's third row run alone, 13
 * reads each, turn about) the pass made 11.57 to 13.12 MB on ten and 18.23 to 20.95 MB on three; with the
 * steps here 11.34 to 12.10 MB on all thirteen. On the page's built bundle (a probe; not in the repo;
 * headless Chrome for Testing 159.0.8154.6) the function's own frame read 2.15 and 2.25 MB on 2 of 114
 * reads and 0.00 MB on the 112; with the steps here, 0 of 90 reads. Neither count proves the second way
 * gone; what is held is that the function is asked no more. The page's own set-up is not lowered by it (five
 * reads each, turn about: 49.70 to 55.35 MB under the warm pass before, 51.85 to 56.67 MB after): on code
 * the engine has not yet made fast, what the function made is made by gapBetween instead. That the gaps
 * are the same to the last bit is held by tests/table.landing.test.ts against the steps as they stood.
 * Headset: UNKNOWN.
 */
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
      // The way from a0 to the edge b0-b1.
      let d = 0;
      {
        const dx = b1[0] - b0[0];
        const dz = b1[1] - b0[1];
        const len2 = dx * dx + dz * dz;
        const t = len2 > 0 ? Math.max(0, Math.min(1, ((a0[0] - b0[0]) * dx + (a0[1] - b0[1]) * dz) / len2)) : 0;
        const u = a0[0] - b0[0] - dx * t;
        const v = a0[1] - b0[1] - dz * t;
        const x = u < 0 ? -u : u;
        const y = v < 0 ? -v : v;
        if (x === Infinity) d = x;
        else if (y === Infinity) d = y;
        else if (x !== x) d = x;
        else if (y !== y) d = y;
        else {
          const max = x > y ? x : y;
          if (max !== 0) {
            const n0 = x / max;
            const n1 = y / max;
            d = Math.sqrt(n0 * n0 + n1 * n1) * max;
          }
        }
      }
      if (d < least) least = d;
      // The way from b0 to the edge a0-a1.
      let e = 0;
      {
        const dx = a1[0] - a0[0];
        const dz = a1[1] - a0[1];
        const len2 = dx * dx + dz * dz;
        const t = len2 > 0 ? Math.max(0, Math.min(1, ((b0[0] - a0[0]) * dx + (b0[1] - a0[1]) * dz) / len2)) : 0;
        const u = b0[0] - a0[0] - dx * t;
        const v = b0[1] - a0[1] - dz * t;
        const x = u < 0 ? -u : u;
        const y = v < 0 ? -v : v;
        if (x === Infinity) e = x;
        else if (y === Infinity) e = y;
        else if (x !== x) e = x;
        else if (y !== y) e = y;
        else {
          const max = x > y ? x : y;
          if (max !== 0) {
            const n0 = x / max;
            const n1 = y / max;
            e = Math.sqrt(n0 * n0 + n1 * n1) * max;
          }
        }
      }
      if (e < least) least = e;
    }
  }
  return least;
};

/**
 * How deep two convex outlines that touch or overlap lie in one another: the least way one is moved for the
 * two only to touch. Read along the normals of the edges of both, where the least way of two convex outlines
 * lies. 0 when one of those normals parts them.
 */
export const depthBetween = (a: Poly, b: Poly): number => {
  let least = Infinity;
  for (const poly of [a, b]) {
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i];
      const q = poly[(i + 1) % poly.length];
      const len = hyp2(q[0] - p[0], q[1] - p[1]);
      if (!(len > 0)) continue;
      const nx = (q[1] - p[1]) / len;
      const nz = -(q[0] - p[0]) / len;
      let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
      for (const v of a) { const s = v[0] * nx + v[1] * nz; if (s < a0) a0 = s; if (s > a1) a1 = s; }
      for (const v of b) { const s = v[0] * nx + v[1] * nz; if (s < b0) b0 = s; if (s > b1) b1 = s; }
      const over = Math.min(a1 - b0, b1 - a0);
      if (over <= 0) return 0;
      if (over < least) least = over;
    }
  }
  return Number.isFinite(least) ? least : 0;
};

/** The lists the next asking of footprintOf writes into; set by footprintInto alone and taken at once. */
let footKept: KeptFoot | undefined;
/**
 * A thing's outline seen from above, as it lies or stands now. A list of its own each time, but when asked
 * through footprintInto below: then it is written into the caller's kept lists and no list is made. The
 * numbers are the same either way (tests/table.landing.test.ts). The kept lists are not a second thing
 * handed in, so that a walk that hands a place in a list as a second thing (`.map`) cannot hand it lists to
 * write into; they are taken and forgotten on the first line, before anything can fail.
 */
export const footprintOf = (t: Thing): Poly => {
  const kept = footKept;
  footKept = undefined;
  const kind = kindOf(t.kind);
  const q = qUnit(t.q);
  // The turn of kinds.ts's qTurn, worked out here number by number in qTurn's own order, so that the outline is
  // the same to the last bit (tests/table.landing.test.ts) and no list is made but the corners themselves (the
  // lead's B2278, 5; tests/table.steady-alloc.test.ts, the fourth row). Before, a call made 24 lists for a box:
  // seven of the two signs, eight corners of the box before the turn, eight after it and the way up, and each
  // was walked or taken apart by name, which makes more.
  const x = q[0];
  const y = q[1];
  const z = q[2];
  const qw = q[3];
  // The way up, turned: qTurn(q, [0, 1, 0])[1].
  const upX = 2 * (y * 0 - z * 1);
  const upY = 2 * (z * 0 - x * 0);
  const upZ = 2 * (x * 1 - y * 0);
  const up1 = 1 + qw * upY + (z * upX - x * upZ);
  if (kind.shape === "disc" && Math.abs(up1) > 0.99) return roundPoly(t.p[0], t.p[2], kind.size[0] / 2, kept);
  const w = kind.size[0];
  const h = kind.size[1];
  const d = kind.size[2];
  const corners: Flat[] = kept ? kept.box : [];
  let n = 0;
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) {
    const v0 = (i === 0 ? -0.5 : 0.5) * w;
    const v1 = (j === 0 ? -0.5 : 0.5) * h;
    const v2 = (k === 0 ? -0.5 : 0.5) * d;
    const tx = 2 * (y * v2 - z * v1);
    const ty = 2 * (z * v0 - x * v2);
    const tz = 2 * (x * v1 - y * v0);
    const cx = t.p[0] + (v0 + qw * tx + (y * tz - z * ty));
    const cz = t.p[2] + (v2 + qw * tz + (x * ty - y * tx));
    if (kept) {
      const c = corners[n++]!;
      c[0] = cx;
      c[1] = cz;
    } else corners.push([cx, cz]);
  }
  return hullOf(corners, kept?.out);
};
/** The same outline written into `kept` (see KeptFoot): no list is made; the next asking with `kept` writes over it. */
export const footprintInto = (t: Thing, kept: KeptFoot): Poly => {
  footKept = kept;
  return footprintOf(t);
};

export interface Blocker {
  what: string;
  poly: Poly;
  /** A circle around the outline, for a quick first answer: its middle and radius. */
  c: Flat;
  r: number;
}
const blocker = (what: string, poly: Poly): Blocker => {
  let sx = 0;
  let sz = 0;
  for (const p of poly) { sx += p[0]; sz += p[1]; }
  const c: Flat = [sx / poly.length, sz / poly.length];
  let r = -Infinity;
  for (const p of poly) r = Math.max(r, hyp2(p[0] - c[0], p[1] - c[1]));
  return { what, poly, c, r };
};
/**
 * THE FIXED PLACES: the pot's disc and each seat's five card places. They are kept clear whether anything
 * lies in them or not, so a thing that lies wholly inside one (a chip bet into the pot, a card dealt to its
 * place) takes no room the place had not already taken: it is no nearer anything outside the place than
 * the place is. Such things count only for the arc over them (`arcOver`), and the arc does not choose among
 * the places unless it turns one away or tips the choice between the two grids.
 */
interface FixedPlace { what: string; poly: Poly; c: Flat; r: number; round: boolean; yaw: number; w: number; d: number }
let fixedPlaces: FixedPlace[] | null = null;
const fixedPlacesOf = (): FixedPlace[] => {
  if (fixedPlaces) return fixedPlaces;
  const out: FixedPlace[] = [{ what: "the pot's disc", poly: roundPoly(0, 0, LINE.potDiscRadius, undefined), c: [0, 0], r: LINE.potDiscRadius, round: true, yaw: 0, w: 0, d: 0 }];
  const card = kindOf("card").size;
  for (const seat of SEAT_NAMES) for (let slot = 0; slot < 5; slot++) {
    const at = rowPlace(seat, slot);
    out.push({ what: `${seat}'s card place ${slot}`, poly: boxPoly(at[0], at[1], card[0], card[2], ROWS[seat].yaw), c: [at[0], at[1]], r: hyp2(card[0], card[2]) / 2, round: false, yaw: ROWS[seat].yaw, w: card[0], d: card[2] });
  }
  fixedPlaces = out;
  return out;
};
/**
 * The fixed places as blockers, made once with the places themselves. blockersOf made each of the 21 anew in
 * every call: the middle of its outline and the circle around it, a hyp2 for every corner (MEASURED,
 * tests/table.steady-alloc, the fifteenth row: 30.0 askings of blocker a call, 21 of them these). The places
 * do not move and nothing writes into a blocker, so the same 21 are given to every call; their numbers are
 * the ones blocker made each time.
 */
let fixedBlockers: Blocker[] | null = null;
const fixedBlockersOf = (): Blocker[] => {
  if (fixedBlockers) return fixedBlockers;
  const places = fixedPlacesOf();
  const out: Blocker[] = new Array<Blocker>(places.length);
  for (let n = 0; n < places.length; n++) out[n] = blocker(places[n]!.what, places[n]!.poly);
  fixedBlockers = out;
  return out;
};
/** Which fixed place a thing (as counted) lies wholly inside, or -1. */
const fixedPlaceOf = (t: Thing, outline?: Poly): number => {
  const places = fixedPlacesOf();
  for (let n = 0; n < places.length; n++) {
    const f = places[n];
    if (hyp2(t.p[0] - f.c[0], t.p[2] - f.c[1]) > f.r) continue;
    // The thing's outline is made once for all the places and for the caller (B1768, 2), not once for each.
    const poly = outline ?? (outline = footprintOf(t));
    let inside = true;
    if (f.round) {
      for (const q of poly) if (hyp2(q[0] - f.c[0], q[1] - f.c[1]) > f.r + 1e-9) { inside = false; break; }
    } else {
      const c = Math.cos(f.yaw);
      const sn = Math.sin(f.yaw);
      for (const q of poly) {
        // Into the place's own axes (boxPoly turned back).
        const dx = q[0] - f.c[0];
        const dz = q[1] - f.c[1];
        const a = dx * c - dz * sn;
        const b = dx * sn + dz * c;
        if (Math.abs(a) > f.w / 2 + 1e-6 || Math.abs(b) > f.d / 2 + 1e-6) { inside = false; break; }
      }
    }
    if (inside) return n;
  }
  return -1;
};
/**
 * THE KEPT OUTLINES (the lead's B1849, 4, Dec 6, 2026: "builds the cheapest cut he sees (a coarse grid of the
 * standing things kept from tick to tick is one)"; and B1881, 1: "The kept outlines: ALLOWED, one map by name
 * ... No second map without a ruling.").
 * What is kept of a thing as it lies: its outline seen from above, the circle about the outline's middle
 * (`b`, as blockersOf reads it), the circle about the thing's own middle (`stand`, as the let-go's reading of
 * what stands reads it) and the fixed place it lies wholly inside (-1: none). The four are made from the
 * thing's kind, its id, where its middle is seen from above and how it is turned, and from nothing else
 * (footprintOf, fixedPlaceOf); they are kept under exactly those, so what is read is what would be made anew,
 * and a thing that has moved or turned is made anew. Nothing that reads a kept outline writes to it. No
 * cooldown, no sound and nothing of the game is in it: it holds nothing the list does not say.
 * MEASURED before this (0b28f0af): of a call of freePlaceNear for the keys asked (0.44, 0), 2.2 ms, the
 * outlines of the table's things made anew in each call were about 0.5 ms.
 * The rows: tests/table.keptoutlines (the kept equal to the fresh on every reading of the four seeds' whole
 * nights; the answers the same with the map emptied in the middle of a night).
 */
export interface KeptOutline { kind: string; id: string; x: number; z: number; q0: number; q1: number; q2: number; q3: number; epoch: number; fixed: number; b: Blocker; stand: Blocker; pile: KeptPile | null }
/**
 * The outline around a pile, kept on the kept outline of the first thing of the pile (blockersOf): `rest` are
 * the others' blockers in the list's order, each one the kept blocker of a thing as it lies. A thing that has
 * moved has a new kept outline and a new blocker, so a pile with the same first and the same rest, each the
 * very same blocker, has the same outline around it.
 */
export interface KeptPile { rest: Blocker[]; b: Blocker }
const keptOutlines = new WeakMap<Thing, KeptOutline>();
/**
 * For the rows alone: `check`, when set, is given every kept outline as it is read (kept or just made);
 * `epoch` up by one empties the map (what was kept before is made anew at its next reading).
 */
export const KEPT_OUTLINES: { epoch: number; check: ((t: Thing, kept: KeptOutline, wasKept: boolean) => void) | null } = { epoch: 0, check: null };
export const keptOutlineOf = (t: Thing): KeptOutline => {
  const k = keptOutlines.get(t);
  if (k && k.epoch === KEPT_OUTLINES.epoch && k.kind === t.kind && k.id === t.id && k.x === t.p[0] && k.z === t.p[2] && k.q0 === t.q[0] && k.q1 === t.q[1] && k.q2 === t.q[2] && k.q3 === t.q[3]) {
    if (KEPT_OUTLINES.check) KEPT_OUTLINES.check(t, k, true);
    return k;
  }
  const outline = footprintOf(t);
  const c: Flat = [t.p[0], t.p[2]];
  let r = -Infinity;
  for (const p of outline) r = Math.max(r, hyp2(p[0] - c[0], p[1] - c[1]));
  const made: KeptOutline = { kind: t.kind, id: t.id, x: t.p[0], z: t.p[2], q0: t.q[0], q1: t.q[1], q2: t.q[2], q3: t.q[3], epoch: KEPT_OUTLINES.epoch, fixed: fixedPlaceOf(t, outline), b: blocker(t.id, outline), stand: { what: t.id, poly: outline, c, r }, pile: null };
  keptOutlines.set(t, made);
  if (KEPT_OUTLINES.check) KEPT_OUTLINES.check(t, made, false);
  return made;
};
/**
 * blockersOf's working lists, kept between its calls (it calls nothing that calls it): for the pile at an
 * index its first thing's blocker, that thing's kept outline or null, the others' blockers and how many of
 * them. They are written by their index and counted, not emptied, and read only up to the count of the call
 * that wrote them: what lies beyond is of an earlier call and is not read. They were a list of objects made
 * anew in every call, one object and one function for each thing asked (the function to find its pile), an
 * empty list for each pile's others, and two walks with `for ... of` (MEASURED, Dec 7, 2026,
 * tests/table.steady-alloc, the nineteenth row: 39 calls in the pass, 133.5 lists and objects a call, 78
 * walks, 0.15 to 0.25 MB in its own frame).
 */
const pileFirst: Blocker[] = [];
const pileKept: (KeptOutline | null)[] = [];
const pileRest: Blocker[][] = [];
const pileRestN: number[] = [];
/**
 * Everything a sliding thing must stay clear of on the felt: each thing that lies or stands on the table
 * (a thing on a computed way counts where it will stop), the pot's disc, and each seat's five card places.
 * `withHands` adds the player's two resting hands: they bar a resting place, not the way.
 */
export const blockersOf = (list: readonly Thing[], withHands: boolean, except: ReadonlySet<string> = new Set()): Blocker[] => {
  const out: Blocker[] = [];
  // Things piled on one another (a pile of stacks, the deck) count once: the outline around the pile, under
  // the name of the first of them in the list.
  // A pile is its first thing's blocker, that thing's kept outline when it has one, and the others' blockers:
  // pileFirst, pileKept and pileRest at one index, `piles` of them in this call.
  let piles = 0;
  for (let i = 0; i < list.length; i++) {
    const t = list[i];
    if (!t || !hasKind(t.kind) || except.has(t.id)) continue;
    if (t.where === "away" || t.where === "man" || t.where === "hand" || t.where === "floor" || t.heldBy !== null) continue;
    const counted = asCounted(list, t);
    if (hyp2(counted.p[0], counted.p[2]) > TABLE.radius + 0.2) continue;
    let b: Blocker;
    let k: KeptOutline | null = null;
    if (counted === t) {
      // As it lies: its outline, its circle and the place it lies in are kept while it lies so (keptOutlineOf).
      k = keptOutlineOf(t);
      if (k.fixed >= 0) continue; // the place it lies in is kept clear below
      b = k.b;
    } else {
      const outline = footprintOf(counted);
      if (fixedPlaceOf(counted, outline) >= 0) continue; // the place it lies in is kept clear below
      b = blocker(t.id, outline);
    }
    // The first pile in the list's order that it lies on, as before.
    let on = -1;
    for (let n = 0; n < piles; n++) {
      const first = pileFirst[n]!;
      if (Math.abs(first.r - b.r) <= LANDING.pileM / 4 && hyp2(first.c[0] - b.c[0], first.c[1] - b.c[1]) <= LANDING.pileM) {
        on = n;
        break;
      }
    }
    if (on >= 0) {
      pileRest[on]![pileRestN[on]!] = b;
      pileRestN[on] = pileRestN[on]! + 1;
    } else {
      pileFirst[piles] = b;
      pileKept[piles] = k;
      if (piles === pileRest.length) pileRest[piles] = [];
      pileRestN[piles] = 0;
      piles++;
    }
  }
  for (let i = 0; i < piles; i++) {
    const first = pileFirst[i]!;
    const kept = pileKept[i]!;
    const rest = pileRest[i]!;
    const restN = pileRestN[i]!;
    if (restN === 0) {
      out.push(first);
      continue;
    }
    // The outline around a pile is kept while the pile is the same things lying the same (KeptPile). It was
    // made anew in every call: the corners of all of them in one list, the outline around those, its middle
    // and its circle (MEASURED, tests/table.steady-alloc, the fifteenth row: 9.0 of the 30.0 askings of
    // blocker a call). Made anew it is made of the same corners in the same order, so the kept is the same.
    const was = kept ? kept.pile : null;
    let same = was !== null && was.rest.length === restN;
    for (let n = 0; same && n < restN; n++) same = was!.rest[n] === rest[n];
    if (same) {
      out.push(was!.b);
      continue;
    }
    const points: Flat[] = [...first.poly];
    for (let n = 0; n < restN; n++) points.push(...rest[n]!.poly);
    const around = blocker(first.what, hullOf(points));
    // The kept pile holds a list of its own: `rest` is this function's working list and is written over by the next call.
    if (kept) kept.pile = { rest: rest.slice(0, restN), b: around };
    out.push(around);
  }
  // The fixed places' blockers are kept (fixedBlockersOf): the places do not move.
  const fixed = fixedBlockersOf();
  for (let n = 0; n < fixed.length; n++) out.push(fixed[n]!);
  if (withHands) {
    const h = LANDING.handBox;
    for (let s = 0; s < 2; s++) {
      const side = s === 0 ? 1 : -1;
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
  for (const p of poly) r = Math.max(r, hyp2(p[0] - cx, p[1] - cz));
  // The blockers whose circles are nearer than the gap known, nearest circle first: the first measured is
  // most often the nearest, and the rest are then skipped by their circles.
  const near: { b: Blocker; from: number }[] = [];
  for (const b of blockers) {
    const from = hyp2(cx - b.c[0], cz - b.c[1]) - r - b.r;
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

/** The outline of a kind standing at a place in a turn, seen from above. */
/**
 * THE BETTING LINE (the lead's B4526, Dec 8, 2026: "The betting line is a thing of the table from now: no
 * place of a bought or served thing may have an outline over a stitch or its middle past the line."). Is an
 * outline resting with its middle at `at` ON THE LINE: over a stitch of either tier's line as drawn
 * (line.ts; the outlines touch), or its middle nearer the table's middle than LINE.radius (money.ts's
 * `isPastTheLine`)? An order of several is asked by its one outline: the gaps between its things are part
 * of it. MEASURED before it (tests/table.linestitch.test.ts on 6db6d172): 46 of the 223 places of the lists
 * lay on the line, in 13 of the 18 orders (on 9b6eac12: 48 of 230, in 14).
 */
export const onTheLine = (outline: Poly, at: Flat): boolean => {
  if (hyp2(at[0], at[1]) < LINE.radius) return true;
  let reach = 0;
  for (const p of outline) reach = Math.max(reach, hyp2(p[0] - at[0], p[1] - at[1]));
  for (const piece of stitchPieces()) {
    if (hyp2(piece.c[0] - at[0], piece.c[1] - at[1]) > reach + piece.r) continue;
    if (gapBetween(outline, piece.poly) <= 0) return true;
  }
  return false;
};

export const shapeAt = (kind: Kind, x: number, z: number, yaw: number): Poly =>
  kind.shape === "disc" ? roundPoly(x, z, kind.size[0] / 2, undefined) : boxPoly(x, z, kind.size[0], kind.size[2], yaw);
/** The radius of the circle a kind sweeps as it slides, whatever its turn. */
const sweepOf = (kind: Kind): number => (kind.shape === "disc" ? kind.size[0] / 2 : hyp2(kind.size[0], kind.size[2]) / 2);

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
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) if ((i - half) * (i - half) + (j - half) * (j - half) > edge2) far[j * n + i] = 0;
  }
  for (const b of blockers) {
    const i0 = Math.max(0, Math.ceil((b.c[0] - b.r) / h) + half);
    const i1 = Math.min(n - 1, Math.floor((b.c[0] + b.r) / h) + half);
    const j0 = Math.max(0, Math.ceil((b.c[1] - b.r) / h) + half);
    const j1 = Math.min(n - 1, Math.floor((b.c[1] + b.r) / h) + half);
    const poly = b.poly;
    const count = poly.length;
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        if (far[j * n + i] === 0) continue;
        // The node is inside a convex outline when it lies on the same side of every edge.
        const x = (i - half) * h;
        const z = (j - half) * h;
        let sign = 0;
        let k = 0;
        for (; k < count; k++) {
          const p0 = poly[k];
          const p1 = poly[k + 1 === count ? 0 : k + 1];
          const c = (p1[0] - p0[0]) * (z - p0[1]) - (p1[1] - p0[1]) * (x - p0[0]);
          if (c === 0) continue;
          if (sign === 0) sign = c > 0 ? 1 : -1;
          else if (c > 0 !== sign > 0) break;
        }
        if (k === count) far[j * n + i] = 0;
      }
    }
  }
  const d = h * Math.SQRT2;
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      let v = far[j * n + i];
      if (i > 0) v = Math.min(v, far[j * n + i - 1] + h);
      if (j > 0) {
        v = Math.min(v, far[(j - 1) * n + i] + h);
        if (i > 0) v = Math.min(v, far[(j - 1) * n + i - 1] + d);
        if (i < n - 1) v = Math.min(v, far[(j - 1) * n + i + 1] + d);
      }
      far[j * n + i] = v;
    }
  }
  for (let j = n - 1; j >= 0; j--) {
    for (let i = n - 1; i >= 0; i--) {
      let v = far[j * n + i];
      if (i < n - 1) v = Math.min(v, far[j * n + i + 1] + h);
      if (j < n - 1) {
        v = Math.min(v, far[(j + 1) * n + i] + h);
        if (i < n - 1) v = Math.min(v, far[(j + 1) * n + i + 1] + d);
        if (i > 0) v = Math.min(v, far[(j + 1) * n + i - 1] + d);
      }
      far[j * n + i] = v;
    }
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
 * Who carries the thing over (ruling B368): where it leaves him for a place (`from`: Sal's left hand for a
 * place on the player's right, his right hand for one on the player's left), and whether his palm can be
 * on it as far as its come-down point (`reaches`). A place whose come-down point he cannot reach is no place.
 * A bare point is a carrier that starts there and reaches everywhere.
 */
export interface Carry {
  from(at: Flat): Vec3;
  reaches?(at: Flat, down: Flat, yaw: number): boolean;
}
/** Where a thing carried from `from` to rest at `at` comes down: config.table.serve.comeDownShortM short of the place, on the line from where it leaves the carrier. */
export const comeDownOf = (from: Vec3, at: Flat): Flat => {
  const far = hyp2(at[0] - from[0], at[1] - from[2]);
  const slide = Math.min(config.table.serve.comeDownShortM, far * 0.4);
  return far > 1e-9 ? [at[0] - ((at[0] - from[0]) / far) * slide, at[1] - ((at[1] - from[2]) / far) * slide] : at;
};
const carryOf = (from: Vec3 | Carry): Carry => (Array.isArray(from) ? { from: () => from as Vec3 } : (from as Carry));
/** The arc every way of this length has, with nothing to pass over. */
const plainArc = (far: number): number => PATH.arcPerMetre * far + 0.02;
/**
 * How much of a landing's arc is forced by what it passes over: its arc less the plain arc of a way as long.
 * The finer grid's place, which has at least the coarse one's room, is taken when this is no more than the
 * coarse place's (ruling B361, 2: the finer grid where it lowers the arc, and never raises it). The plain
 * arc itself grows by a millimetre with each centimetre of way and is not what that rule weighs.
 */
const liftOf = (l: Landing, carry: Carry): number => {
  const from = carry.from(l.at);
  return l.arc - plainArc(hyp2(l.down[0] - from[0], l.down[1] - from[2]));
};

/**
 * THE SEARCH. It is not run while the game plays (ruling B371, 4): it costs 3 to 40 ms a thing on the build
 * machine. It makes the lists of places the game chooses from (`serve-list.ts`, kept in
 * `serve-places.json`), and tests and benches measure with it.
 *
 * The place a thing of this kind would land if Sal sent it over from `from` (where it leaves him), as the
 * table lies now: the place and turn with the most room (the least of its gap at rest, its gap on its last
 * stretch and its gap to the felt's edge), if that is `clearLeastM` or more and the arc that carries it
 * there is no higher than `arcMostM`. Of places with the same room: the first tried, and they are tried
 * roomiest by the field first, then nearest the player's edge, then nearest the middle line, then by turn.
 * Otherwise the floor at the player's right.
 * `also` are footprints to stay clear of besides the things: the places already given to the other things
 * of the same order (the second die, the second and third dart).
 * NO PLACE ON THE LINE (the lead's B4526): a place whose outline is over a stitch of the betting line, or
 * whose middle is past the line, is no place (`onTheLine`), and the next roomiest is looked at.
 */
export const landingFor = (list: readonly Thing[], kind: Kind, carrier: Vec3 | Carry, also: readonly Poly[] = [], except: ReadonlySet<string> = new Set()): Landing =>
  landingOnGrids(list, kind, carrier, also, except, true);

/**
 * The search itself, with or without its LAST GRID (the lead's B4654 (1)). The grid of `lastGridM` is tried
 * only where the grids of `gridM` and `fineGridM` hold no place at all; `last` false never tries it, so a
 * row can read what the two grids alone give (tests/table.lineplaces.test.ts). The game and the maker ask
 * `landingFor`.
 */
export const landingOnGrids = (list: readonly Thing[], kind: Kind, carrier: Vec3 | Carry, also: readonly Poly[], except: ReadonlySet<string>, last: boolean): Landing => {
  const carry = carryOf(carrier);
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
  // A square thing a quarter turn on is the same outline: the turns under a quarter are all of them.
  const turns = round ? [0] : kind.size[0] === kind.size[2] ? LANDING.turnsDegrees.filter((d) => d < 90) : LANDING.turnsDegrees;
  interface Try { at: Flat; turn: number; most: number }
  const points = shapeAt(kind, 0, 0, 0).length;
  const byOrder = (a: Try, b: Try) => b.most - a.most || b.at[1] - a.at[1] || Math.abs(a.at[0]) - Math.abs(b.at[0]) || a.at[0] - b.at[0] || a.turn - b.turn;
  /** The best place on a grid of step `g`, or null. */
  const search = (g: number, atLeast: number): Landing | null => {
    // No place the field says is tighter than this is worth measuring.
    const least = Math.max(LANDING.clearLeastM, atLeast);
    const discs = reach <= 1e-9 ? 1 : Math.min(LANDING.discsMost, Math.ceil((2 * reach) / Math.max(narrow / 2, g)) + 1);
    const n = Math.ceil(TABLE.feltRadius / g);
    // The places are kept in shelves by the room the field gives them, so that the roomiest are put in
    // order and measured first and the rest are most often never put in order at all.
    const shelves = new Map<number, Try[]>();
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        const at: Flat = [i * g, j * g];
        if (field.at(at[0], at[1]) - narrow / 2 < least || !insideReach(at)) continue;
        for (let turn = 0; turn < turns.length; turn++) {
          const yaw = (turns[turn] * Math.PI) / 180;
          // The thing's long way, as boxPoly turns it.
          const ux = alongX ? Math.cos(yaw) : Math.sin(yaw);
          const uz = alongX ? -Math.sin(yaw) : Math.cos(yaw);
          let most = Infinity;
          let k = 0;
          for (; k < discs && most >= least; k++) {
            const off = discs === 1 ? 0 : -reach + (2 * reach * k) / (discs - 1);
            most = Math.min(most, field.at(at[0] + ux * off, at[1] + uz * off) - narrow / 2);
          }
          // No corner of a box is nearer anything than the field says the corner is.
          if (!round && most >= least) {
            const c = Math.cos(yaw);
            const sn = Math.sin(yaw);
            for (let q = 0; q < 4 && most >= least; q++) {
              const a = ((q & 1) === 0 ? -1 : 1) * (kind.size[0] / 2);
              const b = (q < 2 ? -1 : 1) * (kind.size[2] / 2);
              most = Math.min(most, field.at(at[0] + a * c + b * sn, at[1] - a * sn + b * c));
            }
          }
          if (most >= least) {
            const shelf = Math.floor(most / LANDING.shelfM);
            const row = shelves.get(shelf);
            if (row) row.push({ at, turn, most });
            else shelves.set(shelf, [{ at, turn, most }]);
          }
        }
      }
    }
    let best: Landing | null = null;
    // A higher shelf holds only roomier places than a lower one, so shelf by shelf is the one order.
    for (const shelf of [...shelves.keys()].sort((a, b) => b - a)) {
      const tries = shelves.get(shelf)!;
      if (best && (shelf + 1) * LANDING.shelfM <= best.room) break; // nothing on it or below has more room
      tries.sort(byOrder);
      for (const t of tries) {
        if (best && t.most <= best.room) return best; // nothing later has more room
        const yaw = (turns[t.turn] * Math.PI) / 180;
        // Where it comes down: short of the place on the line from where it leaves Sal, and within his reach.
        const from = carry.from(t.at);
        const down = comeDownOf(from, t.at);
        if (carry.reaches && !carry.reaches(t.at, down, yaw)) continue;
        const floor: number = best ? best.room : LANDING.clearLeastM - 1e-12;
        const poly = shapeAt(kind, t.at[0], t.at[1], yaw);
        let edge = Infinity;
        let within = true;
        for (const p of poly) {
          if (!insideReach(p)) { within = false; break; }
          edge = Math.min(edge, TABLE.feltRadius - hyp2(p[0], p[1]));
        }
        if (!within || edge <= floor) continue;
        const rest = leastGap(poly, restBlockers, floor, t.most);
        if (rest.gap <= floor) continue;
        // The last stretch: from where it comes down, straight to the place, already in its turn. What the
        // footprint sweeps on a straight stretch is the outline around its two ends.
        const swept = leastGap(hullOf([...shapeAt(kind, down[0], down[1], yaw), ...poly]), wayBlockers, floor, rest.gap).gap;
        const room = Math.min(edge, rest.gap, swept);
        if (room <= floor) continue;
        if (onTheLine(poly, t.at)) continue;
        const arc = arcOver(list, kind, from, down, except, yaw);
        if (arc > LANDING.arcMostM) continue;
        best = { on: "felt", at: t.at, yaw, gap: rest.gap, nearest: rest.what, room, down, arc };
      }
    }
    return best;
  };
  const coarse = search(LANDING.gridM, 0);
  // The fine grid holds every place of the coarse one, so its best has at least the coarse best's room.
  const fine = search(LANDING.fineGridM, coarse ? coarse.room : 0);
  if (fine && (!coarse || liftOf(fine, carry) <= liftOf(coarse, carry) + 1e-9)) return fine;
  if (coarse) return coarse;
  if (!fine && last) {
    const found = search(LANDING.lastGridM, 0);
    if (found) return found;
  }
  return floorLanding(kind, list);
};

/** A thing as the search counts it: where it is, or, on a computed way, where and how it will stop. */
const asCounted = (list: readonly Thing[], t: Thing): Thing => {
  if (t.data?.path !== true || !Number.isFinite(Number(t.data.toX)) || !Number.isFinite(Number(t.data.toZ))) return t;
  const end = pathAt(list, t, Number.NaN);
  return { ...t, p: end.p, q: end.q };
};

/**
 * For how much of a straight way an outline is over another: `a` is the moving outline as it stands at the
 * way's start, (ux, uz) the way's direction, and the answer the stretch of the way, in metres from its start,
 * on which `a` is within `clear` of `b` seen from above; null when it never is. Both outlines bulge
 * everywhere, so the stretch is one piece and its two ends are found exactly: on every edge's normal the two
 * shadows must overlap.
 */
const overStretch = (a: Poly, b: Poly, ux: number, uz: number, clear: number): [number, number] | null => {
  let lo = -Infinity;
  let hi = Infinity;
  for (const poly of [a, b]) {
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i];
      const q = poly[(i + 1) % poly.length];
      const len = hyp2(q[0] - p[0], q[1] - p[1]);
      if (len < 1e-12) continue;
      const nx = (q[1] - p[1]) / len;
      const nz = -(q[0] - p[0]) / len;
      let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
      for (const c of a) { const d = c[0] * nx + c[1] * nz; if (d < a0) a0 = d; if (d > a1) a1 = d; }
      for (const c of b) { const d = c[0] * nx + c[1] * nz; if (d < b0) b0 = d; if (d > b1) b1 = d; }
      const v = ux * nx + uz * nz;
      if (Math.abs(v) < 1e-12) {
        if (a0 >= b1 + clear || a1 <= b0 - clear) return null;
        continue;
      }
      const d1 = (b0 - clear - a1) / v;
      const d2 = (b1 + clear - a0) / v;
      lo = Math.max(lo, Math.min(d1, d2));
      hi = Math.min(hi, Math.max(d1, d2));
      if (lo >= hi) return null;
    }
  }
  return [lo, hi];
};

/**
 * How high the middle of the arc must be lifted (cards.ts, `pathAt`: the lift at the middle is `arc`) for a
 * thing carried from `from` (a point in the room) to come down at `down` without touching anything it
 * passes over: its own outline in the turn `yaw` (its round sweep when no turn is given) against every
 * outline it comes over, at that outline's own height, for exactly the stretch it is over it. A thing it is
 * still beside as it comes down (within `LANDING.clearM` of it at `down`, as a place with less room allows)
 * is cleared for the stretch it is truly over it. A thing on a computed way counts where it will stop, as
 * in `blockersOf`.
 *
 * Infinity when the lift that clears them would carry its underside more than `LANDING.overTopMostM` over
 * the top of the tallest of them (ruling B411, 5): no arc is allowed, and the place is out for this thing.
 */
export const arcOver = (list: readonly Thing[], kind: Kind, from: Vec3, down: Flat, except: ReadonlySet<string> = new Set(), yaw?: number): number => {
  const half = kind.size[1] / 2;
  const sweep = sweepOf(kind);
  const far = hyp2(down[0] - from[0], down[1] - from[2]);
  const endY = TABLE.feltY + half;
  const plain = plainArc(far);
  let arc = plain;
  let topMost = -Infinity;
  if (far < 1e-9) return arc;
  const ux = (down[0] - from[0]) / far;
  const uz = (down[1] - from[2]) / far;
  const own = yaw === undefined ? roundPoly(from[0], from[2], sweep, undefined) : shapeAt(kind, from[0], from[2], yaw);
  for (const thing of list) {
    if (!thing || !hasKind(thing.kind) || except.has(thing.id) || thing.heldBy !== null || (thing.where !== "table" && thing.where !== "air")) continue;
    const t = asCounted(list, thing);
    const k = kindOf(t.kind);
    const upright = Math.abs(qTurn(qUnit(t.q), [0, 1, 0])[1]) > 0.99;
    const r = upright ? (k.shape === "disc" ? k.size[0] / 2 : hyp2(k.size[0], k.size[2]) / 2) : hyp3(k.size[0], k.size[1], k.size[2]) / 2;
    const off = Math.abs((t.p[0] - from[0]) * -uz + (t.p[2] - from[2]) * ux);
    if (off > sweep + r + LANDING.clearM) continue;
    const other = footprintOf(t);
    let over = overStretch(own, other, ux, uz, LANDING.clearM);
    // Beside it still as it comes down: what counts is the stretch it is truly over it.
    if (over && over[1] >= far) over = overStretch(own, other, ux, uz, 0);
    if (!over) continue;
    const top = t.p[1] + (upright ? k.size[1] : Math.max(k.size[0], k.size[1], k.size[2])) / 2;
    // The thing's underside must be over this top for as long as it is over the outline: at both ends of it.
    for (const at of over) {
      const s = at / far;
      if (s <= 0 || s >= 1) continue;
      const straight = from[1] + (endY - from[1]) * s;
      const need = (top + LANDING.clearM + half - straight) / (4 * s * (1 - s));
      if (need > arc) arc = need;
      if (top > topMost) topMost = top;
    }
  }
  // Lifted for what lies between: the underside rises no higher than the tallest of them plus `overTopMostM`.
  if (arc > plain + 1e-12 && riseOf(from[1] - half - TABLE.feltY, arc) > topMost - TABLE.feltY + LANDING.overTopMostM + 1e-12) return Infinity;
  return arc;
};
/**
 * The most a carried thing's underside is over the felt on its way (cards.ts, `pathAt`): it leaves `start`
 * over the felt, comes down onto it, and the middle of its way is lifted by `arc`.
 */
export const riseOf = (start: number, arc: number): number => {
  if (arc <= 0 || 4 * arc <= start) return Math.max(0, start);
  const s = (1 - start / (4 * arc)) / 2;
  return start * (1 - s) + 4 * arc * s * (1 - s);
};

/**
 * THE CHOICE (ruling B371, 4). One place of an order's list: where the middle of its outline rests, its turn,
 * and `room`, the room it has on the felt with nothing loose on it (to the felt's edge, the pot's disc, the
 * card places and the resting hands, and on its last stretch): a number of the list, not of the world.
 */
export interface ServePlace { at: Flat; yaw: number; room: number }
/** What `firstClear` chose, and how many places of the list it looked at to choose it. */
export interface Choice { landing: Landing | null; tried: number }
const aroundOf = new Map<string, number>();
/** The radius of a ball around a kind however it lies. */
const aroundKind = (name: string): number => {
  let r = aroundOf.get(name);
  if (r === undefined) {
    const size = kindOf(name).size;
    r = hyp3(size[0], size[1], size[2]) / 2;
    aroundOf.set(name, r);
  }
  return r;
};
/**
 * The first place of `places` that a thing of this kind, carried from `from(place)`, can take as the things
 * lie: what its outline sweeps from its come-down to its rest is `LANDING.clearLeastM` or more from the
 * outline of every thing on or over the table that no hand holds (a thing on a computed way counts where it
 * will stop, as in `blockersOf`), and the arc that carries it there over what lies between is no higher
 * than `LANDING.arcMostM`. Null when no place of the list is: the thing goes by the floor.
 *
 * It measures against the things themselves, one by one, so a pile counts as each thing in it. The things
 * that lie inside the pot's disc or a card place need no rule of their own here: every place of a list is
 * already `clearLeastM` clear of those places (its `room`), so a thing wholly inside one is at least as far.
 * The work: one pass over the things, then for each place looked at one distance a thing, an outline made
 * only for a thing near enough to matter (each made once), and for the place taken one arc.
 */
export const firstClear = (list: readonly Thing[], kind: Kind, places: readonly ServePlace[], from: (at: Flat) => Vec3): Choice => {
  const things: { t: Thing; x: number; z: number; r: number; poly: Poly | null }[] = [];
  for (const thing of list) {
    if (!thing || !hasKind(thing.kind)) continue;
    if (thing.where === "away" || thing.where === "man" || thing.where === "hand" || thing.where === "floor" || thing.heldBy !== null) continue;
    const t = asCounted(list, thing);
    if (!Number.isFinite(t.p[0]) || !Number.isFinite(t.p[2]) || hyp2(t.p[0], t.p[2]) > TABLE.radius + 0.2) continue;
    things.push({ t, x: t.p[0], z: t.p[2], r: aroundKind(t.kind), poly: null });
  }
  const least = LANDING.clearLeastM - 1e-12;
  let tried = 0;
  for (const place of places) {
    tried++;
    const start = from(place.at);
    const down = comeDownOf(start, place.at);
    const swept = hullOf([...shapeAt(kind, down[0], down[1], place.yaw), ...shapeAt(kind, place.at[0], place.at[1], place.yaw)]);
    let cx = 0;
    let cz = 0;
    for (const p of swept) { cx += p[0]; cz += p[1]; }
    cx /= swept.length;
    cz /= swept.length;
    let r = 0;
    for (const p of swept) r = Math.max(r, hyp2(p[0] - cx, p[1] - cz));
    let gap = place.room;
    let nearest = "the felt's edge, a fixed place or a resting hand";
    for (const b of things) {
      if (hyp2(b.x - cx, b.z - cz) - r - b.r >= gap) continue;
      if (!b.poly) b.poly = footprintOf(b.t);
      const g = gapBetween(swept, b.poly);
      if (g < gap) { gap = g; nearest = b.t.id; }
      if (gap <= least) break;
    }
    if (gap <= least) continue;
    const arc = arcOver(list, kind, start, down, new Set(), place.yaw);
    if (arc > LANDING.arcMostM) continue;
    return { landing: { on: "felt", at: place.at, yaw: place.yaw, gap, nearest, room: gap, down, arc }, tried };
  }
  return { landing: null, tried };
};

/**
 * The room a place has on a table as it lies, as the search measures it: the least of its outline's gap to
 * the felt's edge, its gap at rest to everything `blockersOf` gives (the resting hands among them) and the
 * gap of what it sweeps on its last stretch (the hands not among them).
 */
export const roomAt = (list: readonly Thing[], kind: Kind, at: Flat, yaw: number, from: Vec3): number => {
  const poly = shapeAt(kind, at[0], at[1], yaw);
  let room = Infinity;
  for (const p of poly) room = Math.min(room, insideReach(p) ? TABLE.feltRadius - hyp2(p[0], p[1]) : 0);
  const down = comeDownOf(from, at);
  const swept = hullOf([...shapeAt(kind, down[0], down[1], yaw), ...poly]);
  for (const b of blockersOf(list, true)) {
    room = Math.min(room, gapBetween(poly, b.poly));
    if (!b.what.endsWith("hand at rest")) room = Math.min(room, gapBetween(swept, b.poly));
  }
  return room;
};

/**
 * THE FLOOR'S PLACES (ruling B719, 4). Every thing that goes by the floor used to come to rest at the one
 * point `LANDING.floorAt`, so the second stood inside the first. Now each has a place of its own: the
 * first is `LANDING.floorAt` as before; the next is the nearest node to it of a grid over the boards on the
 * player's side of the room where the thing's whole outline is `LANDING.clearM` clear of everything that
 * stands or lies there.
 *
 * What stands there, MEASURED on the built room from above (rough tier, every shape lower than 0.5 m, a 1 cm
 * grid, Dec 5, 2026): the player's chair x -0.22 to 0.22, z 0.68 to 1.11; the side table x 0.48 to 0.91,
 * z 0.60 to 1.02 and the crate x -0.97 to -0.43, z 0.61 to 1.02 (both inside layout.ts's boxes to 6 mm);
 * Donnie's legs and chair x 0.29 to 1.07 and Vince's x -1.07 to -0.26, both no nearer the player than
 * z 0.26; the table's leg within 0.42 m of the middle; the left wall's foot at x -1.27 and the foot of the
 * wall behind the player at z 1.90. The player's own legs are not drawn: the boards before his chair are
 * kept free for them all the same.
 */
export const FLOOR = {
  /** The boards a place may be on: right of the left wall, this side of the men's legs and chairs, before the wall behind the player. */
  x0: -1.25,
  x1: 1.5,
  z0: 0.3,
  z1: 1.88,
  /** The player's chair with the boards before it where his legs are, as one box. */
  chair: { x0: -LANDING.chairSideX, x1: LANDING.chairSideX, z0: 0.45, z1: 1.12 },
  /** The chair as it is built (measured above): what a thing on its way over the floor may not cross. */
  chairBuilt: { x0: -0.22, x1: 0.22, z0: 0.68, z1: 1.11 },
  /** The grid of the places. */
  gridM: 0.03,
} as const;

/** Where a thing that goes by the floor comes out from under the table: on the line from Sal to its place, clear of the table's edge. */
export const comesOutAt = (kind: Kind, place: Flat): Flat => {
  const from = SEATS.Sal.at;
  const dx = place[0] - from[0];
  const dz = place[1] - from[1];
  const edge = TABLE.radius + sweepOf(kind);
  // The first point of the line, going back from the place toward Sal, that is still outside the table.
  let s = 1;
  for (let n = 0; n <= 200; n++) {
    const t = 1 - n / 200;
    if (hyp2(from[0] + dx * t, from[1] + dz * t) < edge) break;
    s = t;
  }
  return [from[0] + dx * s, from[1] + dz * s];
};

interface Rect { x0: number; x1: number; z0: number; z1: number }
const rectPoly = (b: Rect): Poly => [[b.x0, b.z0], [b.x1, b.z0], [b.x1, b.z1], [b.x0, b.z1]];
const rectOf = (poly: Poly): Rect => {
  const r = { x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity };
  for (const p of poly) {
    if (p[0] < r.x0) r.x0 = p[0];
    if (p[0] > r.x1) r.x1 = p[0];
    if (p[1] < r.z0) r.z0 = p[1];
    if (p[1] > r.z1) r.z1 = p[1];
  }
  return r;
};
/**
 * What stands on the floor for good: the chair with the legs' room before it, the side table, the crate.
 * Every one stands square to the room, and a thing on the floor stands in a quarter turn, so the floor is
 * reckoned in boxes square to the room: a round thing or one that lies askew is given the box around it
 * (never less than its outline). That keeps the choice to a few comparisons a place: it is run on the tick a
 * serve begins to slide (config.table.serve.searchTickMsMost).
 */
const floorSolids: readonly Rect[] = [FLOOR.chair, SIDE_TABLE, CRATE];
/** What a thing on its way over the floor may not cross: the same, with the chair as it stands (the legs' room is kept free only at rest). */
const floorWaySolids: readonly Rect[] = [FLOOR.chairBuilt, SIDE_TABLE, CRATE];
const floorNames = ["the chair", "the side table", "the crate"];
/** The gap between two boxes square to the room (0 or less: they meet). */
const rectGap = (a: Rect, b: Rect): number => {
  const dx = Math.max(b.x0 - a.x1, a.x0 - b.x1);
  const dz = Math.max(b.z0 - a.z1, a.z0 - b.z1);
  return dx > 0 && dz > 0 ? hyp2(dx, dz) : Math.max(dx, dz);
};
/** Does a box of the half sizes `hx`, `hz`, slid with its middle from `a` to `b`, come nearer than `clear` to the box `r`? Exact: the middle's line against the box grown by the half sizes. */
const wayMeets = (a: Flat, b: Flat, hx: number, hz: number, r: Rect, clear: number): boolean => {
  let t0 = 0;
  let t1 = 1;
  const lo = [r.x0 - hx - clear, r.z0 - hz - clear];
  const hi = [r.x1 + hx + clear, r.z1 + hz + clear];
  for (let i = 0; i < 2; i++) {
    const d = b[i] - a[i];
    if (Math.abs(d) < 1e-12) {
      if (a[i] <= lo[i] || a[i] >= hi[i]) return false;
      continue;
    }
    const u = (lo[i] - a[i]) / d;
    const v = (hi[i] - a[i]) / d;
    t0 = Math.max(t0, Math.min(u, v));
    t1 = Math.min(t1, Math.max(u, v));
    if (t0 >= t1) return false;
  }
  return true;
};

let floorNodes: readonly Flat[] | null = null;
/** The nodes of the floor's grid, nearest `LANDING.floorAt` first, with `LANDING.floorAt` itself before them. Made once. */
const nodesOfFloor = (): readonly Flat[] => {
  if (floorNodes) return floorNodes;
  const nodes: Flat[] = [];
  const nx = Math.floor((FLOOR.x1 - FLOOR.x0) / FLOOR.gridM + 1e-9);
  const nz = Math.floor((FLOOR.z1 - FLOOR.z0) / FLOOR.gridM + 1e-9);
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) nodes.push([Math.round((FLOOR.x0 + i * FLOOR.gridM) * 1000) / 1000, Math.round((FLOOR.z0 + j * FLOOR.gridM) * 1000) / 1000]);
  const far = (p: Flat) => hyp2(p[0] - LANDING.floorAt[0], p[1] - LANDING.floorAt[1]);
  nodes.sort((a, b) => far(a) - far(b) || a[0] - b[0] || a[1] - b[1]);
  floorNodes = [[LANDING.floorAt[0], LANDING.floorAt[1]], ...nodes];
  return floorNodes;
};

/** The boxes around the things that lie on the floor, and around those on their way to it by the floor (where each will lie). */
const onFloor = (list: readonly Thing[]): { what: string; rect: Rect }[] => {
  const out: { what: string; rect: Rect }[] = [];
  for (const t of list) {
    if (!hasKind(t.kind) || t.heldBy !== null) continue;
    if (t.where === "floor") out.push({ what: t.id, rect: rectOf(footprintOf(t)) });
    else if (t.where === "away" && t.data?.path === true && typeof t.data.bought === "string" && typeof t.data.toX === "number" && typeof t.data.toZ === "number") out.push({ what: t.id, rect: rectOf(footprintOf({ ...t, p: [t.data.toX, t.p[1], t.data.toZ] })) });
  }
  return out;
};

/**
 * The floor place of a kind as the world lies: where a thing with no place on the felt comes to rest.
 *
 * The places are looked at nearest `LANDING.floorAt` first. A place is CLEAR AT REST when the box around the
 * thing there is on the floor's boards (`FLOOR`), not under the table's top, and `LANDING.clearM` from the
 * chair (with the legs' room), the side table, the crate and every thing on the floor. Its WAY IS CLEAR when
 * what the thing sweeps from where it comes out from under the table (`comesOutAt`) to the place stays on
 * the boards and `LANDING.clearLeastM` from all of those (as the last stretch on the felt is). The first
 * place with both is taken; with none, the first that is clear at rest (its way then crosses something);
 * with none at all (a floor with no room left), `LANDING.floorAt` as before.
 *
 * A function of the things of this tick and of nothing else. With no list it is the first place.
 */
export const floorLanding = (kind: Kind, list: readonly Thing[] = []): Landing => {
  const lying = onFloor(list);
  const long = kind.shape === "box" && kind.size[0] > kind.size[2];
  const first = long ? Math.PI / 2 : 0;
  // A box is tried with its length along the strip, then across it; a round thing or a square one has one turn.
  const turns: { yaw: number; hx: number; hz: number }[] = [{ yaw: first, hx: (long ? kind.size[2] : kind.size[0]) / 2, hz: (long ? kind.size[0] : kind.size[2]) / 2 }];
  if (kind.shape === "box" && kind.size[0] !== kind.size[2]) turns.push({ yaw: long ? 0 : Math.PI / 2, hx: turns[0].hz, hz: turns[0].hx });
  if (kind.shape === "disc") turns[0].hx = turns[0].hz = (kind.size[0] / 2) / Math.cos(Math.PI / LANDING.roundSides);
  const sal = SEATS.Sal.at;
  const edge = TABLE.radius + sweepOf(kind);
  let found: { at: Flat; yaw: number; rect: Rect } | null = null;
  let rest: { at: Flat; yaw: number; rect: Rect } | null = null;
  search: for (const at of nodesOfFloor()) {
    for (const { yaw, hx, hz } of turns) {
      const rect: Rect = { x0: at[0] - hx, x1: at[0] + hx, z0: at[1] - hz, z1: at[1] + hz };
      if (rect.x0 < FLOOR.x0 || rect.x1 > FLOOR.x1 || rect.z0 < FLOOR.z0 || rect.z1 > FLOOR.z1) continue;
      // Not under the table's top: the box's nearest point to the middle of the room is outside it.
      if (hyp2(Math.max(rect.x0, 0, -rect.x1), Math.max(rect.z0, 0, -rect.z1)) < TABLE.radius + LANDING.clearM) continue;
      if (floorSolids.some((b) => rectGap(rect, b) < LANDING.clearM) || lying.some((b) => rectGap(rect, b.rect) < LANDING.clearM)) continue;
      if (!rest) rest = { at, yaw, rect };
      // Where it comes out: the last point of the line from Sal to the place that is `edge` from the table's middle.
      const dx = at[0] - sal[0];
      const dz = at[1] - sal[1];
      const qa = dx * dx + dz * dz;
      const qb = 2 * (sal[0] * dx + sal[1] * dz);
      const disc = qb * qb - 4 * qa * (sal[0] * sal[0] + sal[1] * sal[1] - edge * edge);
      const s = disc > 0 ? Math.min(1, Math.max(0, (-qb + Math.sqrt(disc)) / (2 * qa))) : 0;
      const from: Flat = [sal[0] + dx * s, sal[1] + dz * s];
      if (Math.min(from[0], at[0]) - hx < FLOOR.x0 || Math.max(from[0], at[0]) + hx > FLOOR.x1 || Math.min(from[1], at[1]) - hz < FLOOR.z0 || Math.max(from[1], at[1]) + hz > FLOOR.z1) continue;
      if (floorWaySolids.some((b) => wayMeets(from, at, hx, hz, b, LANDING.clearLeastM)) || lying.some((b) => wayMeets(from, at, hx, hz, b.rect, LANDING.clearLeastM))) continue;
      found = { at, yaw, rect };
      break search;
    }
  }
  found = found ?? rest;
  if (!found) {
    const at: Flat = [LANDING.floorAt[0], LANDING.floorAt[1]];
    return { on: "floor", at, yaw: first, gap: 0, nearest: "no clear place on the floor", room: 0, down: at, arc: 0 };
  }
  let gap = Infinity;
  let nearest = "";
  floorSolids.forEach((b, i) => { const g = rectGap(found!.rect, b); if (g < gap) { gap = g; nearest = floorNames[i]; } });
  for (const b of lying) { const g = rectGap(found.rect, b.rect); if (g < gap) { gap = g; nearest = b.what; } }
  return { on: "floor", at: [found.at[0], found.at[1]], yaw: found.yaw, gap, nearest, room: 0, down: [found.at[0], found.at[1]], arc: 0 };
};

/** The turn of a landing as a thing's turn: upright, turned about the upright axis. */
export const landingQ = (yaw: number): Quat => [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)];
