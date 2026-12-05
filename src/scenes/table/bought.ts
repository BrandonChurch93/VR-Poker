// THE BOUGHT THINGS: the table makes, carries over and takes away every thing the shop sells (the lead's
// ruling B357, Dec 4, 2026). world.things keeps one writer; the shop writes world.shop and nothing else.
//
// What is read, and when (the shop steps after the things, so this reads what it wrote a tick ago):
//   world.shop.serve  the one serve under way. Nothing is made while Sal takes the price or reaches under.
//                     On the first tick its phase is seen as "sliding" the thing is made, with `id` = the
//                     serve's `uid` (a buy of several: `<uid>.2`, `<uid>.3`; kinds.ts, BOUGHT), owned by the
//                     player, and started on a way that ends on the tick the phase ends: `since` + the ticks
//                     of shop.slideAcrossSeconds. From then it is a plain loose thing the hands can take.
//   world.shop.gone   the orders the shop's rule sends away this tick: every thing of each is set `away`.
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
import { BOUGHT, kindOf, type Kind } from "./kinds";
import { SEATS, TABLE, type Flat } from "./layout";
import { pathAt, startPath } from "./cards";
import { halfOf, makeThing, wake } from "./things";
import { START_FILL } from "./setup";
import { footprintOf, landingFor, landingQ, type Landing } from "./landing";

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

/** Where a thing of this kind leaves Sal for the felt: over the rail at his edge, beside his left hand. */
export const serveStart = (kind: Kind): Vec3 => {
  const sal = SEATS.Sal;
  const far = Math.hypot(sal.at[0], sal.at[1]);
  const out: Flat = [sal.at[0] / far, sal.at[1] / far];
  // Sal faces the middle of the table (+z); seen from above with x to the player's right, his left is +x.
  const a = (SERVE.roundTheRailDegrees * Math.PI) / 180;
  const left: Flat = [sal.facing[1], -sal.facing[0]];
  const r = (TABLE.feltRadius + TABLE.radius) / 2;
  const x = (out[0] * Math.cos(a) + left[0] * Math.sin(a)) * r;
  const z = (out[1] * Math.cos(a) + left[1] * Math.sin(a)) * r;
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

interface ShopFeed {
  serve: { uid: string; item: string; phase: string; since: number } | null;
  gone: readonly string[];
}

const slideTicksOf = (clock: ClockNumbers): number => Math.max(1, Math.round(config.shop.slideAcrossSeconds * clock.tickHz));

/** Makes the things of one order and starts each on its way. Returns them. */
export const serveOrder = (things: ThingsSlice, uid: string, item: string, since: number, tick: number, clock: ClockNumbers): Thing[] => {
  const row = BOUGHT[item];
  if (!row) return [];
  const kind = kindOf(row.kind);
  const end = Math.max(tick + SERVE.leastTicks, (Number.isFinite(since) ? since : tick) + slideTicksOf(clock));
  const total = end - tick;
  const from = serveStart(kind);
  const made: Thing[] = [];
  const given: Flat[][] = [];
  for (const id of boughtIds(uid, row.count)) {
    const landing: Landing = landingFor(things.list, kind, from, given);
    const q = landingQ(landing.yaw);
    const data: Thing["data"] = { bought: uid, item };
    if (row.kind in SERVE.fill) data.fill = SERVE.fill[row.kind];
    if (landing.on === "felt") {
      const t = makeThing(things, row.kind, from, { id, q, owner: "You", where: "air", data });
      startPath(t, landing.at, q, tick, clock);
      // The way ends on the tick the shop's phase ends; its last stretch is the slide landing.ts tested clear.
      const slide = Math.min(Math.max(1, Math.round(config.table.serve.pushSeconds * clock.tickHz)), total - 1);
      t.data.pathSlide = slide;
      t.data.pathFly = total - slide;
      t.data.landX = landing.down[0];
      t.data.landZ = landing.down[1];
      t.data.arc = landing.arc;
      given.push(footprintOf({ ...t, p: [landing.at[0], TABLE.feltY + kind.size[1] / 2, landing.at[1]], where: "table" }));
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
      given.push(footprintOf({ ...t, p: [landing.at[0], halfOf(t), landing.at[1]], where: "table" }));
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
  return { id: t.id, uid: t.data.bought, byFloor, from, fromTick: t0, down, downTick: t0 + fly, rest: end.p, restTick: t0 + fly + slide, arc: byFloor ? 0 : Number(t.data.arc) || 0, q: end.q };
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
  for (const uid of Array.isArray(feed.gone) ? feed.gone : []) {
    for (const t of things.list) {
      if (!t || t.data?.bought !== uid || t.where === "away") continue;
      // A thing in a hand is never taken out of it: the shop's rule sends away only what is out of view.
      if (t.heldBy !== null) continue;
      t.where = "away";
      t.v = [0, 0, 0];
      t.w = [0, 0, 0];
      if (t.data.path) t.data.path = false;
      wake(t);
    }
  }
  const serve = feed.serve;
  if (!serve || serve.phase !== "sliding" || typeof serve.uid !== "string") return;
  if (things.list.some((t) => t && (t.id === serve.uid || t.data?.bought === serve.uid))) return;
  serveOrder(things, serve.uid, serve.item, serve.since, tick, clock);
};
