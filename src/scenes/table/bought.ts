// THE BOUGHT THINGS: the table makes, carries over and takes away every thing the shop sells (the lead's
// ruling B357, Dec 4, 2026). world.things keeps one writer; the shop writes world.shop and nothing else.
//
// What is read, and when (the shop steps after the things, so this reads what it wrote a tick ago):
//   world.shop.serve  the one serve under way. Nothing is made while Sal takes the price or reaches under.
//                     On the first tick its phase is seen as "sliding" the thing is made, with `id` = the
//                     serve's `uid` (a buy of several: `<uid>.2`, `<uid>.3`; kinds.ts, BOUGHT), owned by the
//                     player, and started on a way that ends on the tick the phase ends: `since` + the ticks
//                     of shop.slideAcrossSeconds. From then it is a plain loose thing the hands can take.
//   world.shop.gone   what the shop sends away this tick, each an order's `uid` or a `made` row's `id`:
//                     every thing of each is set `away`.
//   world.shop.made   what a use of a bought thing made this tick: the things are made (`makeMade`).
//
// Where it lands is landing.ts: on the felt if its footprint has a clear place there, else by the floor.
//   On the felt: it leaves Sal over the rail beside his left hand (`serveStart`), is carried over what lies
//   between in a low arc, comes down a short slide before its place and slides on, slowing, to stop there.
//   By the floor: Sal shoves it under the table. It is not drawn (`where: "away"`) until it comes out from
//   under the table's edge on the player's right, and it slides on over the boards to stand beside the
//   chair. The whole shove slows evenly from Sal to its place (the way gone is 1 - (1 - t)^2, the shop's own
//   rule for a slide), so the part that is seen is the last of it, at the speed it would then have.
// The arc is Sal's hand's path (ruling B361, 2): `serveWayOf` gives the whole way of a thing being served and
// `servePoseAt` its pose at any tick of it, so his scene can put his hand on the thing from the first
// `sliding` tick to the come-down, and push it the last stretch. Until his scene plays that hand the thing
// moves with NO HAND ON IT (B357, A4: a known gap, not waited on). How far before its place it comes down,
// and how long the push takes, are config.table.serve's numbers: the lead rules them again if the come-down
// lies beyond his reach.
import type { Quat, Thing, ThingsSlice, Vec3, World } from "../../core/world";
import type { ClockNumbers } from "../../core/tick";
import { config } from "../../core/config";
import { BOUGHT, hasKind, kindOf, qTurn, qUnit, type Kind } from "./kinds";
import { SEATS, TABLE, type Flat } from "./layout";
import { pathAt, startPath } from "./cards";
import { halfOf, makeThing, radiusOf, wake } from "./things";
import { START_FILL } from "./setup";
import { footprintOf, foundSteps, insideGrew, insideHolds, landingAgain, landingQ, tableState, type Carry, type Found, type Landing, type TableState } from "./landing";

export const SERVE = {
  /**
   * Where a served thing leaves Sal: over the rail, this far round it from his seat toward his left hand.
   * His left is the player's right: the side the free place on the felt is found on as T sets the table
   * (landing.ts, MEASURED) and the side of the floor place, so the way is short and crosses no pot.
   */
  roundTheRailDegrees: 20,
  /** Its underside is this far over the felt there: over the rail and over a stack of fourteen. */
  undersideOverFeltM: 0.1,
  /** The least ticks a way is given, when the serve is first seen late. */
  leastTicks: 2,
  /** How full a bought glass and a bought bottle are. */
  fill: { glass: START_FILL.glass, whiskey_bottle: 1 } as Record<string, number>,
} as const;

/** The ids of the things one order is made as: the first is the order's own name. */
export const boughtIds = (uid: string, count: number): string[] => Array.from({ length: Math.max(1, Math.floor(count)) }, (_, n) => (n === 0 ? uid : `${uid}.${n + 1}`));

/**
 * Sal's reach as he leans to serve (ruling B368), MEASURED by Sal's scene on his seated film skeleton
 * (`src/scenes/sal/built/places.json`, `reach`, at `fd0c73de` on `agent/scene-sal-body`; the numbers are
 * copied here until that file is on this branch): his two shoulders at a lean of 25 degrees, in the room,
 * and how far his palm and his fingertips reach from them. His left is the player's right (+x).
 *
 * What a place must give him: at the come-down his palm is on the thing (the point of the thing nearest
 * his shoulder is within the palm's reach) and his fingertips reach its middle, so the hand is on it the
 * whole carried part. With the come-down config.table.serve.comeDownShortM (0.07) short of the place, the
 * same point of the thing is still within his fingertips' reach at rest (0.6577 + 0.07 < 0.7369): the last
 * stretch is a push with the fingers that never leave it.
 */
export const SAL_REACH = {
  leanDegrees: 25,
  shoulder: { left: [0.3313, 0.9484, -0.6092] as Vec3, right: [-0.3347, 0.9478, -0.6079] as Vec3 },
  palmM: 0.6577,
  fingertipM: 0.7369,
} as const;

/** Which of Sal's hands carries a thing to a place: his left (1) to the player's right, his right (-1) to the player's left. */
export const serveSide = (restX: number): 1 | -1 => (restX < 0 ? -1 : 1);

/**
 * Where on a thing of this kind Sal's palm is as it comes down at `down` on the felt in the turn `yaw`,
 * and how far that is from the carrying shoulder: the point of the thing nearest that shoulder (of its
 * box, or of its round side and its top when it is a disc). `middle` is how far the thing's middle is.
 */
export const servePalm = (kind: Kind, side: 1 | -1, down: Flat, yaw = 0): { at: Vec3; far: number; middle: number } => {
  const sh = side === 1 ? SAL_REACH.shoulder.left : SAL_REACH.shoulder.right;
  const [w, h, d] = kind.size;
  const dx = sh[0] - down[0];
  const dz = sh[2] - down[1];
  const y = Math.min(TABLE.feltY + h, Math.max(TABLE.feltY, sh[1]));
  let x: number;
  let z: number;
  if (kind.shape === "disc") {
    const off = Math.hypot(dx, dz);
    const k = off > w / 2 ? w / 2 / off : 1;
    x = down[0] + dx * k;
    z = down[1] + dz * k;
  } else {
    // The shoulder in the box's own frame (landingQ: a turn of `yaw` about +y), held to the box, and back.
    const c = Math.cos(yaw);
    const s = Math.sin(yaw);
    const lx = Math.min(w / 2, Math.max(-w / 2, dx * c - dz * s));
    const lz = Math.min(d / 2, Math.max(-d / 2, dx * s + dz * c));
    x = down[0] + lx * c + lz * s;
    z = down[1] - lx * s + lz * c;
  }
  return { at: [x, y, z], far: Math.hypot(x - sh[0], y - sh[1], z - sh[2]), middle: Math.hypot(dx, TABLE.feltY + h / 2 - sh[1], dz) };
};

/** Sal as the carrier of a thing of this kind (landing.ts, `Carry`). */
export const serveCarry = (kind: Kind): Carry => ({
  from: (at) => serveStart(kind, serveSide(at[0])),
  reaches: (at, down, yaw) => {
    const palm = servePalm(kind, serveSide(at[0]), down, yaw);
    return palm.far <= SAL_REACH.palmM && palm.middle <= SAL_REACH.fingertipM;
  },
});

/**
 * Where a thing of this kind leaves Sal for the felt: over the rail at his edge, beside his left hand
 * (`side` 1) or, the same place mirrored, beside his right (`side` -1).
 */
export const serveStart = (kind: Kind, side: 1 | -1 = 1): Vec3 => {
  const sal = SEATS.Sal;
  const far = Math.hypot(sal.at[0], sal.at[1]);
  const out: Flat = [sal.at[0] / far, sal.at[1] / far];
  // Sal faces the middle of the table (+z); seen from above with x to the player's right, his left is +x.
  const a = (SERVE.roundTheRailDegrees * Math.PI) / 180;
  const left: Flat = [sal.facing[1], -sal.facing[0]];
  const r = (TABLE.feltRadius + TABLE.radius) / 2;
  const x = (out[0] * Math.cos(a) + side * left[0] * Math.sin(a)) * r;
  const z = (out[1] * Math.cos(a) + side * left[1] * Math.sin(a)) * r;
  return [x, TABLE.feltY + SERVE.undersideOverFeltM + kind.size[1] / 2, z];
};

/** Where a thing that goes by the floor comes out from under the table: on the line from Sal to its place, clear of the table's edge. */
export const comesOutAt = (kind: Kind, place: Flat): Flat => {
  const from = SEATS.Sal.at;
  const dx = place[0] - from[0];
  const dz = place[1] - from[1];
  const sweep = kind.shape === "disc" ? kind.size[0] / 2 : Math.hypot(kind.size[0], kind.size[2]) / 2;
  // The first point of the line, going back from the place toward Sal, that is still outside the table.
  const edge = TABLE.radius + sweep;
  let s = 1;
  for (let n = 0; n <= 200; n++) {
    const t = 1 - n / 200;
    if (Math.hypot(from[0] + dx * t, from[1] + dz * t) < edge) break;
    s = t;
  }
  return [from[0] + dx * s, from[1] + dz * s];
};

interface MadeRow { id: string; kind: string; count: number; from: string }
interface ShopFeed {
  serve: { uid: string; item: string; phase: string; since: number } | null;
  gone: readonly string[];
  made?: readonly MadeRow[];
}

/**
 * WHAT A USE MAKES (rulings B367, 4 and B380, 7; the names settled with the shop's builder): the shop names
 * for one tick, in `world.shop.made`, what a use of a bought thing made: the loose quarters out of a cracked
 * roll, a print out of the camera, one cracker off the string. The table makes the things here, on the tick
 * after: `count` things of `kind`, with the ids `<id>`, `<id>.2` ... (`madeIds`), owned by the player, each
 * marked `data.made` (the row's id) and `data.from` (the thing they come out of).
 *
 * Where, when what they come out of is used up on the same tick (the row's `from` is in `world.shop.gone`: a
 * roll cracked): where it was. A lone thing is made at its middle; several are laid in a row along its
 * longest side, inside its length, each one its own thickness higher than the one before, so no two are made
 * in one another.
 * Where, when it stays (a print out of the camera, one cracker off the string): beside it, off the end of its
 * longest side that is nearer the player, `MADE.besideM` clear of it, at its height, so nothing is made
 * inside a thing that is still there and nothing is pushed out of it.
 * Either way they are let go there with no speed, wherever `from` is (on the felt or in a hand): from then
 * they are plain loose things, and the things' own rules let them fall and come to rest.
 * A row that names no kind of the table's, no thing in the world, or an id already made, makes nothing.
 */
export const MADE = {
  /** The most things one row makes (the shop's own rule is 9: shop.maxLooseOfAKind). */
  countMost: 9,
  /** How far clear of the thing it came out of a thing is made, when that thing stays, in metres. */
  besideM: 0.005,
} as const;
export const madeIds = (id: string, count: number): string[] => boughtIds(id, count);

const makeMade = (things: ThingsSlice, row: MadeRow, usedUp: boolean): Thing[] => {
  if (!row || typeof row.id !== "string" || row.id === "" || typeof row.kind !== "string" || !hasKind(row.kind) || typeof row.from !== "string") return [];
  const count = Math.min(MADE.countMost, Math.floor(Number(row.count)));
  if (!(count >= 1)) return [];
  const from = things.list.find((t) => t && t.id === row.from);
  if (!from || !hasKind(from.kind) || !from.p.every(Number.isFinite)) return [];
  const ids = madeIds(row.id, count);
  if (things.list.some((t) => t && (ids.includes(t.id) || t.data?.made === row.id))) return [];
  const kind = kindOf(row.kind);
  const size = kindOf(from.kind).size;
  // The longest side of what they come out of, in the room.
  const axis = size[0] >= size[1] && size[0] >= size[2] ? 0 : size[2] >= size[1] ? 2 : 1;
  const unit: Vec3 = [0, 0, 0];
  unit[axis] = 1;
  const q = qUnit(from.q);
  const along = qTurn(q, unit);
  // Each keeps the turn of what it comes out of about the upright axis, and stands as its kind stands.
  const ahead = qTurn(q, [1, 0, 0]);
  const yaw = Math.atan2(-ahead[2], ahead[0]);
  // Off its end: level, toward the player (who sits at +z); an axis that stands upright gives no end, so straight toward the player.
  let off: Vec3 = [along[0], 0, along[2]];
  const flatLength = Math.hypot(off[0], off[2]);
  off = flatLength > 0.3 ? [off[0] / flatLength, 0, off[2] / flatLength] : [0, 0, 1];
  if (off[2] < 0) off = [-off[0], 0, -off[2]];
  const out: Thing[] = [];
  for (let n = 0; n < count; n++) {
    const step = count === 1 ? 0 : ((n + 0.5) / count - 0.5) * size[axis];
    const at: Vec3 = [from.p[0] + along[0] * step, from.p[1] + along[1] * step + n * kind.size[1], from.p[2] + along[2] * step];
    const t = makeThing(things, row.kind, at, { id: ids[n], q: landingQ(Number.isFinite(yaw) ? yaw : 0), owner: "You", where: "air", data: { made: row.id, from: row.from } });
    if (!usedUp) {
      // Clear of it by their outlines seen from above, and by the rounds the things push apart by.
      const ownHalf = Math.max(kind.size[0], kind.size[2]) / 2;
      const far = Math.max(size[axis] / 2 + ownHalf, kind.flat ? 0 : radiusOf(from) + radiusOf(t)) + MADE.besideM;
      const row2 = (n - (count - 1) / 2) * (Math.min(kind.size[0], kind.size[2]) + MADE.besideM);
      t.p = [from.p[0] + off[0] * far + off[2] * row2, from.p[1], from.p[2] + off[2] * far - off[0] * row2];
    }
    wake(t);
    out.push(t);
  }
  return out;
};

const slideTicksOf = (clock: ClockNumbers): number => Math.max(1, Math.round(config.shop.slideAcrossSeconds * clock.tickHz));

/** A thing of an order standing where it will land, before it is made: later things of the order stay clear of it and are lifted over it. */
const toCome = (kindName: string, kind: Kind, n: number, landing: Landing): Thing => {
  const onFelt = landing.on === "felt";
  return {
    id: `${kindName}.to-come.${n + 1}`, kind: kindName, p: [landing.at[0], (onFelt ? TABLE.feltY : 0) + kind.size[1] / 2, landing.at[1]], q: landingQ(landing.yaw),
    v: [0, 0, 0], w: [0, 0, 0], asleep: true, heldBy: null, owner: "You", where: onFelt ? "table" : "floor", data: {},
  };
};

/**
 * What the search finds for each thing of one order, first to last, as the table lies: each after the first
 * stays clear of the places given to those before it, which count as if they already stood there. In steps
 * (landing.ts, the search in slices): one slice between stops.
 */
export function* orderFoundSteps(list: readonly Thing[], kindName: string, count: number): Generator<void, Found[], void> {
  const kind = kindOf(kindName);
  const from = serveCarry(kind);
  const meter = { spent: 0 };
  const out: Found[] = [];
  const given: Flat[][] = [];
  const standing: Thing[] = [];
  for (let n = 0; n < Math.max(1, Math.floor(count)); n++) {
    const found: Found = yield* foundSteps(standing.length > 0 ? [...list, ...standing] : list, kind, from, given, undefined, meter);
    out.push(found);
    const there = toCome(kindName, kind, n, found.landing);
    given.push(footprintOf({ ...there, where: "table" }));
    if (found.landing.on === "felt") standing.push(there);
  }
  return out;
}

/** The landings alone (`orderFoundSteps`). */
export function* orderLandingSteps(list: readonly Thing[], kindName: string, count: number): Generator<void, Landing[], void> {
  return (yield* orderFoundSteps(list, kindName, count)).map((f) => f.landing);
}

/**
 * The landings of a search done earlier, for the table as it lies now (landing.ts, `landingAgain`): good
 * when things have only come to lie inside the fixed places since. Null when the whole search is owed: a
 * place found is no longer allowed, or a thing with others after it in the order would land elsewhere now.
 */
const landingsAgain = (list: readonly Thing[], kindName: string, founds: readonly Found[]): Landing[] | null => {
  const kind = kindOf(kindName);
  const from = serveCarry(kind);
  const out: Landing[] = [];
  const standing: Thing[] = [];
  for (let n = 0; n < founds.length; n++) {
    const was = founds[n].landing;
    const now = landingAgain(standing.length > 0 ? [...list, ...standing] : list, kind, from, founds[n]);
    if (!now) return null;
    // The things after it were searched for around the place it had then.
    if (n < founds.length - 1 && (now.on !== was.on || now.at[0] !== was.at[0] || now.at[1] !== was.at[1] || now.yaw !== was.yaw)) return null;
    out.push(now);
    if (now.on === "felt") standing.push(toCome(kindName, kind, n, now));
  }
  return out;
};

/** The landings of one order of the menu, as the table lies: the whole search at once. For tests, benches and the shop's own tests. */
export const orderLandings = (list: readonly Thing[], item: string): Landing[] => {
  const row = BOUGHT[item];
  if (!row) return [];
  const steps = orderLandingSteps(list, row.kind, row.count);
  for (;;) {
    const r = steps.next();
    if (r.done) return r.value;
  }
};

/**
 * The search of the serve under way, kept beside the world and not in it: it is only work done early. The
 * world of any tick gives the same landings with or without it (`tableState` says whether the table is
 * still the table the search was begun on), so a take cut anywhere in a serve plays on the same.
 */
interface Plan {
  uid: string;
  item: string;
  /** landing.ts, `tableState`, of the table the search was begun on. */
  table: number;
  inside: TableState["inside"];
  /** True once a thing has come to lie inside a fixed place since (a bet, a card dealt): the arcs are owed again. */
  grew: boolean;
  steps: Generator<void, Found[], void>;
  founds: Found[] | null;
  /** How many slices have been run, and how many searches this serve has begun. */
  slices: number;
  begun: number;
}
const servePlans = new WeakMap<ThingsSlice, Plan>();

/** For the tests and the bench: the search of the serve under way, or null. */
export const servePlanOf = (things: ThingsSlice): { uid: string; ready: boolean; slices: number; begun: number } | null => {
  const plan = servePlans.get(things);
  return plan ? { uid: plan.uid, ready: plan.founds !== null, slices: plan.slices, begun: plan.begun } : null;
};

/** Makes the things of one order and starts each on its way. Returns them. `landings` are the places already found for them, if any. */
export const serveOrder = (things: ThingsSlice, uid: string, item: string, since: number, tick: number, clock: ClockNumbers, landings?: readonly Landing[]): Thing[] => {
  const row = BOUGHT[item];
  if (!row) return [];
  const kind = kindOf(row.kind);
  const end = Math.max(tick + SERVE.leastTicks, (Number.isFinite(since) ? since : tick) + slideTicksOf(clock));
  const total = end - tick;
  const made: Thing[] = [];
  const ids = boughtIds(uid, row.count);
  let found = landings;
  if (!found || found.length !== ids.length) found = orderLandings(things.list, item);
  for (let n = 0; n < ids.length; n++) {
    const id = ids[n];
    const landing: Landing = found[n];
    const q = landingQ(landing.yaw);
    const data: Thing["data"] = { bought: uid, item };
    if (row.kind in SERVE.fill) data.fill = SERVE.fill[row.kind];
    if (landing.on === "felt") {
      // Sal's hand on that side of him carries it: his left to the player's right, his right to the player's left.
      const t = makeThing(things, row.kind, serveStart(kind, serveSide(landing.at[0])), { id, q, owner: "You", where: "air", data });
      startPath(t, landing.at, q, tick, clock);
      // The way ends on the tick the shop's phase ends; its last stretch is the slide landing.ts tested clear.
      const slide = Math.min(Math.max(1, Math.round(config.table.serve.pushSeconds * clock.tickHz)), total - 1);
      t.data.pathSlide = slide;
      t.data.pathFly = total - slide;
      t.data.landX = landing.down[0];
      t.data.landZ = landing.down[1];
      t.data.arc = landing.arc;
      made.push(t);
    } else {
      // By the floor: unseen under the table, then out from under its edge and on to its place.
      const out = comesOutAt(kind, landing.at);
      const whole = Math.hypot(landing.at[0] - SEATS.Sal.at[0], landing.at[1] - SEATS.Sal.at[1]);
      const seen = Math.hypot(landing.at[0] - out[0], landing.at[1] - out[1]);
      // The whole shove slows evenly, so the last `seen` of its length takes sqrt(seen / whole) of its time.
      const seenTicks = Math.min(total - 1, Math.max(1, Math.round(total * Math.sqrt(whole > 1e-9 ? seen / whole : 1))));
      const t = makeThing(things, row.kind, [out[0], 0, out[1]], { id, q, owner: "You", where: "away", data });
      t.p[1] = halfOf(t);
      startPath(t, landing.at, q, tick, clock, { slideOnly: true, delayTicks: total - seenTicks, waitsWith: "away" });
      t.data.pathSlide = seenTicks;
      t.data.pathFly = 0;
      made.push(t);
    }
  }
  return made;
};

/** The whole way of a thing that is being served, as it was set on the tick it was made. */
export interface ServeWay {
  /** The thing's id and the order it is of. */
  id: string;
  uid: string;
  /** True for a thing that goes by the floor: it has no arc, and is not drawn before `fromTick`. */
  byFloor: boolean;
  /** Where its middle is as the way starts, and the tick: over the rail at Sal's edge, or out from under the table. */
  from: Vec3;
  fromTick: number;
  /** Where its middle comes down on the felt, and the tick: to here it is carried, from here it is pushed. */
  down: Vec3;
  downTick: number;
  /** Where its middle comes to rest, and the tick (the tick the shop's `sliding` phase ends). */
  rest: Vec3;
  restTick: number;
  /** How far the middle of the arc is lifted over the straight line from `from` to `down`. */
  arc: number;
  /** Its turn, the same the whole way. */
  q: Quat;
  /** Which of Sal's hands carries it: 1 his left (the player's right), -1 his right; 0 by the floor (no hand is on it in view). */
  side: 1 | -1 | 0;
  /**
   * Where on the thing his palm is, as a step from the thing's middle in the room's axes, the same the
   * whole way (`servePalm` at the come-down): his palm is at `servePoseAt(...).p` plus this. Null by the floor.
   */
  palm: Vec3 | null;
}

/** The way of a bought thing that is on its way, or null: a thing at rest, taken by a hand, or not bought. */
export const serveWayOf = (list: readonly Thing[], t: Thing): ServeWay | null => {
  if (!t || typeof t.data?.bought !== "string" || t.data.path !== true || t.heldBy !== null) return null;
  const t0 = Number(t.data.pathT0);
  const fly = Number(t.data.pathFly);
  const slide = Number(t.data.pathSlide);
  if (![t0, fly, slide].every(Number.isFinite)) return null;
  const end = pathAt(list, t, t0 + fly + slide);
  const byFloor = fly === 0;
  const from: Vec3 = [Number(t.data.fromX), Number(t.data.fromY), Number(t.data.fromZ)];
  const down = byFloor ? from : pathAt(list, t, t0 + fly).p;
  const side = byFloor ? 0 : serveSide(end.p[0]);
  let palm: Vec3 | null = null;
  if (side !== 0 && hasKind(t.kind)) {
    const q = end.q;
    // The turn about the upright axis of a thing that stands upright (landingQ).
    const yaw = 2 * Math.atan2(q[1], q[3]);
    const at = servePalm(kindOf(t.kind), side, [down[0], down[2]], yaw).at;
    palm = [at[0] - down[0], at[1] - down[1], at[2] - down[2]];
  }
  return { id: t.id, uid: t.data.bought, byFloor, from, fromTick: t0, down, downTick: t0 + fly, rest: end.p, restTick: t0 + fly + slide, arc: byFloor ? 0 : Number(t.data.arc) || 0, q: end.q, side, palm };
};

/** Where a thing being served is at a tick of its way (cards.ts, `pathAt`): the pose Sal's hand goes with. */
export const servePoseAt = (list: readonly Thing[], t: Thing, tick: number): { p: Vec3; q: Quat } => {
  const at = pathAt(list, t, tick);
  return { p: at.p, q: at.q };
};

/** One tick of the bought things: what the shop sent away is taken away, and a serve that has begun to slide is made. */
export const stepBought = (world: World, tick: number, clock: ClockNumbers): void => {
  const things = world.things;
  const feed: ShopFeed = world.shop;
  if (!feed) return;
  // What a use made, and whether what it came out of is used up on this same tick.
  const made = Array.isArray(feed.made) ? feed.made : [];
  const gone: readonly string[] = Array.isArray(feed.gone) ? feed.gone : [];
  for (const row of made) makeMade(things, row, Boolean(row) && gone.includes(row.from));
  for (const uid of gone) {
    for (const t of things.list) {
      // `gone` names an order (every thing of it goes) or a row of `made` (every thing it made goes).
      if (!t || (t.data?.bought !== uid && t.data?.made !== uid) || t.where === "away") continue;
      // A thing in a hand is never taken out of it: the shop's rule sends away only what is out of view.
      // But what a use was made out of on this tick is used up, in a hand or not (a roll of quarters cracked).
      if (t.heldBy !== null) {
        if (!made.some((row) => row && row.from === t.id)) continue;
        t.heldBy = null;
      }
      t.where = "away";
      t.v = [0, 0, 0];
      t.w = [0, 0, 0];
      if (t.data.path) t.data.path = false;
      wake(t);
    }
  }
  const serve = feed.serve;
  const row = serve && typeof serve.uid === "string" ? BOUGHT[serve.item] : undefined;
  // No serve, or a serve cut short: the search is dropped and nothing lands.
  if (!serve || !row || things.list.some((t) => t && (t.id === serve.uid || t.data?.bought === serve.uid))) {
    servePlans.delete(things);
    return;
  }
  // The search is spread over the ticks before the slide, one slice a tick (ruling B365). It is begun again
  // if the table is no longer the table it was begun on.
  const state = tableState(things.list);
  let plan = servePlans.get(things);
  let good = plan !== undefined && plan.uid === serve.uid && plan.item === serve.item && plan.table === state.number;
  // Every thing that lay inside a fixed place then lies there still, the same and no lower.
  if (good && !insideHolds(plan!.inside, state.inside)) good = false;
  if (!plan || !good) {
    plan = { uid: serve.uid, item: serve.item, table: state.number, inside: state.inside, grew: false, steps: orderFoundSteps(things.list, row.kind, row.count), founds: null, slices: 0, begun: (plan && plan.uid === serve.uid ? plan.begun : 0) + 1 };
    servePlans.set(things, plan);
  } else if (!plan.grew && insideGrew(plan.inside, state.inside)) plan.grew = true;
  if (serve.phase !== "sliding") {
    if (plan.founds) return;
    const r = plan.steps.next();
    plan.slices++;
    if (r.done) plan.founds = r.value;
    return;
  }
  // The slide starts. A search not yet ended (the table was moved in the last ticks, or the world was set
  // to this tick from a take) is run to its end here, so the thing is made on this tick all the same.
  if (!plan.founds) for (let r = plan.steps.next(); ; r = plan.steps.next()) { plan.slices++; if (r.done) { plan.founds = r.value; break; } }
  servePlans.delete(things);
  // What has come to lie inside the pot or a card place since the search was begun (a bet, a card dealt)
  // changes no place's room and can only raise an arc: the arcs of the places found are measured again on
  // the table of this tick. If that would send a thing elsewhere, the whole search is done here.
  const landings = plan.grew ? landingsAgain(things.list, row.kind, plan.founds) : plan.founds.map((f) => f.landing);
  serveOrder(things, serve.uid, serve.item, serve.since, tick, clock, landings ?? undefined);
};
