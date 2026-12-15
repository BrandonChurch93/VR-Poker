// THE TAKE-OFF, THE TABLE'S PART (the lead's rulings B930 (2), B993, B1070 (2), B1396 (5)).
//
// When the table is full the shop names one bought thing in `world.shop.takeOff = { thing, since }`
// (src/shop/takeoff.ts) and Sal takes it off the table by hand (src/scenes/sal/built/takeoff.ts). The shop
// moves nothing and writes no thing (B357); what is written to world.things is written here.
//
//   mayTakeOff(list, thing)  the shop's question, asked of every bought thing on the table: may Sal take this
//                            one? It reads the list and writes nothing.
//   stepTakenOff(...)        one tick: from since + touchTicks the thing is Sal's and no hand takes it; it
//                            does not move before since + liftTicks, and stands there for what comes down
//                            around it as it stood before the touch (things.ts, standsYet); then it goes up, level over what stands
//                            between, out over the rail by Sal's hand, down outside the table and under its
//                            edge; at since + awayTicks its row says "away".
//
// The way is a closed form of the thing's age (tick - since), so a tick seen late changes nothing, and it is
// kept on the thing: it goes to its end whatever the field says after the touch. Nothing else is moved.
// The ticks are the shop's and Sal's own (TAKE_OFF, TAKE_OFF_TICKS): tests/table.takeoff.test.ts holds the
// three files to the same numbers.
import type { Thing, ThingsSlice, Vec3 } from "../../core/world";
import { hasKind, kindOf, qUnit, type Kind } from "./kinds";
import { TABLE, type Flat } from "./layout";
import { SAL_REACH, servePalm, serveSide, serveStart } from "./bought";
import { footprintOf, gapBetween } from "./landing";
import { halfOf, wake } from "./things";
import { unstampMove } from "./handsteps";
import { hyp2, hyp3 } from "./hyp";
import { atan2Of } from "./trig";

export const TAKE_WAY = {
  /** From since + this the thing is Sal's: no hand takes it. */
  touchTicks: 48,
  /** It does not move before since + this. */
  liftTicks: 60,
  /** It is up, at the level it is carried at, at since + this. */
  upTicks: 76,
  /** It is over the rail at Sal's edge, where a serve starts, at since + this. */
  railTicks: 136,
  /** It is clear of the table's edge, still at that level, at since + this. */
  clearTicks: 146,
  /** It is outside the table, in Sal's hand, at since + this. */
  outTicks: 156,
  /** It is down beside the table at since + this. */
  dropTicks: 176,
  /** It is under the table's edge and its row says "away" at since + this. */
  awayTicks: 196,
  /** Its underside is carried at least this far over the felt (the serve's own height, bought.ts SERVE.undersideOverFeltM). */
  underOverFeltM: 0.1,
  /** Its underside is carried this far over the top of whatever stands under its way. */
  overTopM: 0.02,
  /** What stands nearer its way than this, seen from above, is gone over. */
  besideM: 0.01,
  /** Sal's hand outside the rail, down beside the table and under its edge (his file's pOut, pDrop, pUnder), for his left hand (x mirrored for his right): x, metres over the felt, z. */
  out: [0.46, 0.04, -0.62] as Vec3,
  drop: [0.43, -0.17, -0.6] as Vec3,
  under: [0.31, -0.19, -0.49] as Vec3,
  /** Beside the table and under it, no part of it is nearer the table's edge than this, seen from above, while it is neither over the rail nor under the top. */
  edgeClearM: 0.01,
  /** Under the table its top is at least this far under the felt: the top of the table is taken as this thick. */
  underTopM: 0.08,
  /** No step of the way is longer than this in one tick (B528). */
  stepM: 0.06,
  /** How far past his fingertips' reach the nearest point of a thing may be and still be taken (a die of two is served as one outline). */
  reachSlackM: 0.01,
  /** A thing counts as at rest under this speed, metres a second. */
  restSpeed: 1e-6,
} as const;

/** The keys the way is kept in on the thing (plain numbers, as every way of the table). */
export const TAKE_WAY_KEYS = ["takeSince", "takeX", "takeY", "takeZ", "takeLevel", "takeSide"] as const;

const smooth = (u: number): number => {
  const x = u <= 0 ? 0 : u >= 1 ? 1 : u;
  return x * x * (3 - 2 * x);
};
const mix = (a: Vec3, b: Vec3, u: number): Vec3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];

/**
 * How far Sal's palm is from the middle of a thing he holds, in the air (his file's holdTargetFor): beside it
 * toward his own side and toward him. `side` 1: his left hand (the player's right).
 */
export const takeHoldOffset = (kind: Kind, side: 1 | -1): Vec3 => {
  const half = kind.size[0] / 2;
  const off = half + (half >= 0.029 ? 0.02 : 0.015);
  return [side * off * 0.85, 0, -off * 0.5];
};

/**
 * The points of a thing's way off the table, from where it rests: [age, place]. Up to `level`; level to over
 * the rail where a serve starts; on, level, to clear of the table's edge; down to Sal's hand outside the rail;
 * down beside the table; in under its edge. `reach`: how far its outline is from its middle, seen from above; `half`: half its height.
 * Outside the rail and beside the table its place is Sal's palm's (his file's pOut and pDrop) less the hold,
 * and never nearer the table's edge than TAKE_WAY.edgeClearM; it goes in under the edge only when its top is
 * TAKE_WAY.underTopM under the felt.
 */
export const takeWayPoints = (kind: Kind, rest: Vec3, level: number, side: 1 | -1, reach = kind.size[0] / 2, half = kind.size[1] / 2): [number, Vec3][] => {
  const start = serveStart(kind, side);
  const off = takeHoldOffset(kind, side);
  const flat = (p: Vec3): Flat => [side * p[0] - off[0], p[2] - off[2]];
  const beside = (p: Vec3): Flat => {
    const c = flat(p);
    const far = hyp2(c[0], c[1]);
    const least = TABLE.radius + reach + TAKE_WAY.edgeClearM;
    return far >= least || far < 1e-9 ? c : [(c[0] * least) / far, (c[1] * least) / far];
  };
  const out = beside(TAKE_WAY.out);
  const drop = beside(TAKE_WAY.drop);
  const under = flat(TAKE_WAY.under);
  const low = (y: number): number => Math.min(TABLE.feltY + y, TABLE.feltY - TAKE_WAY.underTopM - half);
  return [
    [TAKE_WAY.liftTicks, [rest[0], rest[1], rest[2]]],
    [TAKE_WAY.upTicks, [rest[0], level, rest[2]]],
    [TAKE_WAY.railTicks, [start[0], level, start[2]]],
    [TAKE_WAY.clearTicks, [out[0], level, out[1]]],
    [TAKE_WAY.outTicks, [out[0], Math.min(level, TABLE.feltY + TAKE_WAY.out[1]), out[1]]],
    [TAKE_WAY.dropTicks, [drop[0], low(TAKE_WAY.drop[1]), drop[1]]],
    [TAKE_WAY.awayTicks, [under[0], low(TAKE_WAY.under[1]), under[1]]],
  ];
};

/** Where a thing on that way is at an age: each leg eased at both ends. */
export const takeWayAt = (pts: readonly [number, Vec3][], age: number): Vec3 => {
  const first = pts[0];
  if (!(age > first[0])) return [first[1][0], first[1][1], first[1][2]];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    if (age <= b[0]) return mix(a[1], b[1], smooth((age - a[0]) / (b[0] - a[0])));
  }
  const last = pts[pts.length - 1][1];
  return [last[0], last[1], last[2]];
};

const lies = (g: Thing | null | undefined): g is Thing =>
  Boolean(g && typeof g === "object" && hasKind(g.kind) && Array.isArray(g.p) && g.where === "table" && g.heldBy === null && !g.data?.path);
const reachOf = (t: Thing): number => {
  let r = 0;
  for (const p of footprintOf(t)) r = Math.max(r, hyp2(p[0] - t.p[0], p[1] - t.p[2]));
  return r;
};
const farFromLeg = (c: Flat, a: Flat, b: Flat): number => {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const len2 = dx * dx + dz * dz;
  const u = len2 > 0 ? Math.max(0, Math.min(1, ((c[0] - a[0]) * dx + (c[1] - a[1]) * dz) / len2)) : 0;
  return hyp2(a[0] + dx * u - c[0], a[1] + dz * u - c[1]);
};

/**
 * The height of a thing's middle as it is carried from where it rests to Sal's edge: its underside
 * TAKE_WAY.underOverFeltM over the felt, and TAKE_WAY.overTopM over the top of every thing that lies or
 * stands nearer its way than TAKE_WAY.besideM, seen from above. Reads only.
 */
export const takeLevel = (list: readonly Thing[], t: Thing, side: 1 | -1): number => {
  const kind = kindOf(t.kind);
  const half = halfOf(t);
  const r = reachOf(t);
  const start = serveStart(kind, side);
  const a: Flat = [t.p[0], t.p[2]];
  const b: Flat = [start[0], start[2]];
  let top = TABLE.feltY + TAKE_WAY.underOverFeltM - TAKE_WAY.overTopM;
  for (const g of list) {
    if (!lies(g) || g === t || g.id === t.id) continue;
    const gTop = g.p[1] + halfOf(g);
    if (gTop <= top) continue;
    if (farFromLeg([g.p[0], g.p[2]], a, b) - reachOf(g) - r < TAKE_WAY.besideM) top = gTop;
  }
  return top + TAKE_WAY.overTopM + half;
};

/** Which of Sal's hands takes a thing that rests at `x`: as it serves (bought.ts, serveSide). */
export const takeSide = (x: number): 1 | -1 => serveSide(x);

/**
 * The shop's question (src/shop/takeoff.ts, MayTakeOff): may Sal take this thing off the table by hand?
 * Yes only for a bought thing that lies at rest on the felt, in no hand and on no way, upright, with nothing
 * lying on it or over its outline, and within Sal's fingertips' reach as the serve leaves a thing (SAL_REACH).
 * It reads the list and writes nothing.
 */
export const mayTakeOff = (list: readonly Thing[], thing: Thing): boolean => {
  if (!Array.isArray(list) || !lies(thing)) return false;
  if (typeof thing.data.bought !== "string" || thing.data.bought.length === 0) return false;
  if (typeof thing.data.takeSince === "number" || thing.data.tip === true) return false;
  if (thing.asleep !== true && hyp3(thing.v[0], thing.v[1], thing.v[2]) > TAKE_WAY.restSpeed) return false;
  if (![thing.p[0], thing.p[1], thing.p[2]].every(Number.isFinite)) return false;
  const kind = kindOf(thing.kind);
  const poly = footprintOf(thing);
  // On the felt, the whole of it.
  for (const p of poly) if (hyp2(p[0], p[1]) > TABLE.feltRadius) return false;
  // Within Sal's reach as a served thing is left at rest (bought.ts, SAL_REACH): the point of it nearest his
  // shoulder is within his fingertips' reach, and TAKE_WAY.reachSlackM more for a thing of an order of several.
  const q = qUnit(thing.q);
  const palm = servePalm(kind, takeSide(thing.p[0]), [thing.p[0], thing.p[2]], 2 * atan2Of(q[1], q[3]));
  if (!(palm.far <= SAL_REACH.fingertipM + TAKE_WAY.reachSlackM)) return false;
  // Nothing on it or over its outline: a card, a stack, a thing in a hand over it, a thing on its way.
  for (const g of list) {
    if (!g || g === thing || g.id === thing.id || !hasKind(g.kind) || !Array.isArray(g.p) || g.where === "away") continue;
    if (!(g.p[1] > thing.p[1])) continue;
    if (hyp2(g.p[0] - thing.p[0], g.p[2] - thing.p[2]) > 0.6) continue;
    if (gapBetween(poly, footprintOf(g)) <= 0) return false;
  }
  return true;
};

const dropTakeWay = (t: Thing): void => {
  for (const key of TAKE_WAY_KEYS) if (key in t.data) delete t.data[key];
};

/** Is this thing Sal's now (touched, or on its way off the table)? No hand takes it. */
export const isTakenOff = (t: Readonly<Thing> | null | undefined): boolean => Boolean(t && typeof t.data?.takeSince === "number");

/**
 * One tick of the take-off: the named thing becomes Sal's at the touch, and every thing that is his goes its
 * way by its age. Called before the hands of the tick, so that a hand closing on the thing on the tick of the
 * touch does not take it.
 */
export const stepTakenOff = (things: ThingsSlice, takeOff: { thing: string; since: number } | null | undefined, tick: number): void => {
  if (!Number.isFinite(tick)) return;
  if (takeOff && typeof takeOff.thing === "string" && Number.isFinite(takeOff.since)) {
    const age = tick - takeOff.since;
    // The touch, to the tick the lift begins: after that it would be behind Sal's hand, and is left (the shop gives it up).
    if (age >= TAKE_WAY.touchTicks && age <= TAKE_WAY.liftTicks) {
      const t = things.list.find((g) => g && g.id === takeOff.thing);
      if (t && lies(t) && typeof t.data.bought === "string" && !isTakenOff(t)) {
        const side = takeSide(t.p[0]);
        unstampMove(t);
        t.data.takeSince = takeOff.since;
        t.data.takeX = t.p[0];
        t.data.takeY = t.p[1];
        t.data.takeZ = t.p[2];
        t.data.takeLevel = takeLevel(things.list, t, side);
        t.data.takeSide = side;
        t.data.path = true;
        t.v = [0, 0, 0];
        t.w = [0, 0, 0];
        wake(t);
      }
    }
  }
  for (const t of things.list) {
    const d = t?.data;
    if (!d || typeof d.takeSince !== "number") continue;
    const age = tick - d.takeSince;
    const rest: Vec3 = [Number(d.takeX), Number(d.takeY), Number(d.takeZ)];
    const level = Number(d.takeLevel);
    const ok = hasKind(t.kind) && Number.isFinite(age) && rest.every(Number.isFinite) && Number.isFinite(level) && t.where !== "away";
    if (!ok || age >= TAKE_WAY.awayTicks) {
      // Away: out of the room, as what the shop's cap sends away (bought.ts, stepBought).
      dropTakeWay(t);
      t.where = "away";
      t.heldBy = null;
      t.v = [0, 0, 0];
      t.w = [0, 0, 0];
      d.path = false;
      wake(t);
      continue;
    }
    d.path = true;
    t.heldBy = null;
    t.v = [0, 0, 0];
    t.w = [0, 0, 0];
    if (age <= TAKE_WAY.liftTicks) continue;
    // The lift: what came to lie on it while it stood (things.ts, standsYet; B1428, 2 e) wakes, and comes down
    // by the table's own rule.
    if (t.where === "table") {
      for (const g of things.list) {
        if (!g || g === t || g.asleep !== true || g.where !== "table" || g.heldBy !== null || g.data?.path) continue;
        if (g.p[1] > t.p[1] && Math.abs(g.p[0] - t.p[0]) <= 0.13 && Math.abs(g.p[2] - t.p[2]) <= 0.13) wake(g);
      }
    }
    t.p = takeWayAt(takeWayPoints(kindOf(t.kind), rest, level, d.takeSide === -1 ? -1 : 1, reachOf(t), halfOf(t)), age);
    t.where = "air";
  }
};
