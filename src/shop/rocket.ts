// The bottle rocket's flight, FIRST STEP (the lead's B3662 (2), Dec 8, 2026). kit/13-SHOP.md, section 5: "A whistle,
// a pop, and it runs around the room knocking into things". Before this file nothing flew: the bought rocket lay
// where it was served and two sounds played on the tick of the launch.
//
// WHAT THIS STEP IS. The shop says the launch in its own slice of the world (`world.shop.rocket`: which thing,
// the tick it leaves, the tick its flight ends, the pose it left from); one pure function gives the rocket's pose
// on any tick from that; the shop's drawer puts the rocket's model on that path in place of at the thing's pose.
// Because the word rides in the world, any one frame of a take draws it with no history.
//
// WHAT IT IS NOT, each a named gap:
// - The thing itself does not move. By the lead's B357 the table's system alone writes world.things, so the
//   rocket's row there stays where it lay: a hand can still take what is no longer drawn there. Flying the thing
//   by this file's path is the table's owner's step. Once the thing is somewhere else than where it left from
//   (the table has moved it, or a hand has), the drawer draws it at the thing's pose again.
// - `rocket` is not yet a field of ShopSlice in src/core/world.ts (the engine's owner's file). Until it is, the
//   shop types it here, and it is absent from the slice on every tick before a launch, so no take without a
//   launch changes by a byte.
// - The room is not read: the path is laid from where the rocket lay, into the gap between Sal and Donnie, by
//   the numbers below, whatever stands in its way. On the gag's take tests/shop.rocketflight.test.ts keeps it
//   0.15 m clear of each man's head and 0.10 m clear of the lamp, the fan, the ceiling, the walls and the room's
//   big solids; a rocket lit from another place on the table is held by no row. Nothing is knocked into, no
//   flame, no streak, no pop and no light is drawn, and the two sound rows stay on the launch tick until the
//   sound's owner fits them.
import type { Quat, Thing, Vec3, World } from "../core/world";
import { KINDS } from "../scenes/table/kinds";
import { SEATS } from "../scenes/table/layout";
import { groundAt } from "../scenes/table/things";
import { MAX_DRAWN_THINGS } from "./things";

/** The shop's word of a launched rocket. */
export interface ShopRocket {
  /** The id in world.things of the rocket that was lit. */
  thing: string;
  /** A stick seated in an empty bottle lifts vertically before it turns. */
  mounted?: boolean;
  /** The tick of the launch: the last tick it is drawn where it lay. */
  since: number;
  /** The tick the flight ends: from then it is drawn at rest at the path's end. */
  until: number;
  /** The thing's pose on the tick of the launch. */
  from: { p: Vec3; q: Quat };
}

/**
 * STARTING numbers, STATED by the shop's builder and no one's ruling: the lead's to change.
 * - seconds 3: the length of the bought sound rocket.skitter (public/audio/manifest.json, "seconds": 3), so the
 *   sound's cut and the picture can end together.
 * - skitterSeconds 0.4, skitterM 0.35: it runs along the felt first, a little more than its own length (0.28 m).
 * - runM 1.9: how far from where it lay it comes down, measured along the floor (the gag's rocket lies 0.14 m on
 *   the seat's side of the table's middle; the room's back wall is 2.0 m behind the middle).
 * - topM 1.3: how far above the straight line from start to end the path stands at its top.
 * NOT the shop's number:
 * - popSeconds 1.777: the pop in rocket.launch as it ships, MEASURED by the sound's owner Dec 8, 2026 on his
 *   8f1fa9b8 (a burst, 32 dB in 4 ms, the loudest sample at 1.7769 s). By the lead's B3725 (4) the top of the
 *   path is on that tick, launch + 107: it climbs under its own fire to the pop and falls from there. If the
 *   sound's cut is taken back, this time goes with it.
 */
export const ROCKET_FLIGHT = { seconds: 3, skitterSeconds: 0.4, skitterM: 0.35, runM: 1.9, topM: 1.3, popSeconds: 1.777 } as const;

/** The rocket's nose in the thing's own frame: the long side of its box, +x (src/shop/props3d.ts, THING_TURN). */
const NOSE: Vec3 = [1, 0, 0];
/** The floor's height in the room. */
const FLOOR_Y = 0;
/** Moved: farther than this from where it left, the thing is someone else's to place again. */
const MOVED_M = 0.001;

const finite3 = (v: unknown): v is Vec3 => Array.isArray(v) && v.length >= 3 && Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2]);
const finite4 = (v: unknown): v is Quat => Array.isArray(v) && v.length >= 4 && Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2]) && Number.isFinite(v[3]);

/** A live part of a launch, not a duplicate, unpaid order or pending removal. */
export const launchPartAvailable = (world: Readonly<World>, t: Readonly<Thing>): boolean => {
  const { shop, things } = world;
  if (!t.id || !t.data || t.where === "away" || t.data.broken || t.data.path || !finite3(t.p) || !finite4(t.q) ||
      Math.abs(Math.hypot(...t.q) - 1) > 1e-5 || things.list.filter(x => x?.id === t.id).length !== 1) return false;
  const order = t.data.bought;
  if (t.kind === "bottle_rocket" && (order !== t.id || t.owner !== "You" || t.data.item !== t.kind)) return false;
  if (typeof order === "string") {
    const rows = shop.bought.filter(x => x.uid === order);
    if (rows.length !== 1 || rows[0]!.item !== t.data.item || shop.held.some(x => x.uid === order) ||
        things.list.some(x => x !== t && x?.data?.bought === order)) return false;
  }
  const leaving = (id: string) => shop.gone.includes(id) || shop.usedUp?.includes(id) ||
    shop.taken?.includes(id) || shop.takeOff?.thing === id;
  return !leaving(t.id) && !(typeof order === "string" && order !== t.id && leaving(order));
};

/** Let the last flight register its spent tick before reusing the drawing slot. */
export const rocketBusy = (world: Readonly<World>): boolean => {
  const flight = shopRocketOf(world);
  return flight !== null && world.tick <= flight.until;
};

/**
 * THE GUARD ON A PRESS (the lead's B4028 (1), Dec 8, 2026: "a press is not taken unless the rocket lies on the
 * felt"). True when the thing `id` is in the room, on the table as the table says it (`where`), in no hand, and
 * over the felt as the table's own ground says (not the rail). Found: with the flare on the felt Sal serves the
 * rocket to the floor by the seat; launched from there its path ran under the table and came up through the top
 * (38 ticks, the lowest 752.0 mm under the rail's top; tests/shop.rocketflight.test.ts).
 * A PRESS is a script's or a gag's (src/shop/system.ts, handlePress). The hands' own launch is no press: a rocket
 * held in the lit lighter's flame (src/shop/hears.ts, worksHeard) is not read by this guard; it has its own,
 * flightStaysOverTheTop below.
 */
export const rocketLiesOnTheFelt = (world: Readonly<World> | null | undefined, id: string | null): boolean => {
  const list = world?.things?.list;
  if (!world || !id || !Array.isArray(list) || rocketBusy(world)) return false;
  const t = list.find(x => x?.id === id);
  // An approaching palm can wake a flat rocket without lifting it. The felt
  // press needs contact, not sleep; only a stick in a bottle must settle first.
  if (!t || t.kind !== "bottle_rocket" || t.where !== "table" || t.heldBy !== null ||
      t.data?.on !== "felt" || t.data.rocketBottle !== undefined || !launchPartAvailable(world, t) ||
      world.hands.left.holds === id || world.hands.right.holds === id) return false;
  const ground = groundAt(t.p[0], t.p[2]);
  return ground.name === "felt" && Math.abs(turned(t.q, NOSE)[1]) < 1e-6 &&
    Math.abs(t.p[1] - ground.y - KINDS.bottle_rocket.size[1] / 2) < 1e-6;
};

/** The world's word of a launched rocket, or null: none tonight, or a row that is not whole. */
export const shopRocketOf = (world: Readonly<World> | null | undefined): ShopRocket | null => {
  const r = (world?.shop as { rocket?: ShopRocket | null } | undefined)?.rocket;
  if (!r || typeof r !== "object" || typeof r.thing !== "string" || !r.thing) return null;
  if (!Number.isFinite(r.since) || !Number.isFinite(r.until) || r.until <= r.since) return null;
  if (!r.from || !finite3(r.from.p) || !finite4(r.from.q)) return null;
  return r;
};

/** `v` turned by the quaternion `q`. */
const turned = (q: Quat, v: Vec3): Vec3 => {
  const [x, y, z, w] = q;
  const cx = y * v[2] - z * v[1];
  const cy = z * v[0] - x * v[2];
  const cz = x * v[1] - y * v[0];
  return [v[0] + 2 * (w * cx + y * cz - z * cy), v[1] + 2 * (w * cy + z * cx - x * cz), v[2] + 2 * (w * cz + x * cy - y * cx)];
};
/** The shortest turn that takes the nose (+x) to the unit vector `b`. */
const noseTo = (b: Vec3): Quat => {
  if (b[0] < -0.999999) return [0, 1, 0, 0];
  const q: Quat = [0, -b[2], b[1], 1 + b[0]];
  const n = Math.hypot(q[1], q[2], q[3]);
  return [0, q[1] / n, q[2] / n, q[3] / n];
};
const slerp = (a: Quat, b: Quat, k: number): Quat => {
  let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  const s = d < 0 ? -1 : 1;
  d = Math.abs(d);
  if (d > 0.9995) {
    const q: Quat = [a[0] + (s * b[0] - a[0]) * k, a[1] + (s * b[1] - a[1]) * k, a[2] + (s * b[2] - a[2]) * k, a[3] + (s * b[3] - a[3]) * k];
    const n = Math.hypot(q[0], q[1], q[2], q[3]);
    return [q[0] / n, q[1] / n, q[2] / n, q[3] / n];
  }
  const th = Math.acos(d);
  const wa = Math.sin((1 - k) * th) / Math.sin(th);
  const wb = (s * Math.sin(k * th)) / Math.sin(th);
  return [a[0] * wa + b[0] * wb, a[1] * wa + b[1] * wb, a[2] * wa + b[2] * wb, a[3] * wa + b[3] * wb];
};

/**
 * The way it goes along the floor: INTO THE GAP BETWEEN SAL AND DONNIE, toward the doorway (the lead's B3812
 * (1), a TRIAL), from where it lay toward the place halfway between their two seats (the table's layout).
 * Before: (a) along its own long side, away from the seat: on the gag's take it climbed past Sal's face with
 * nothing between its skin and his head's (0.0 mm on launch + 62); (b) into the gap between Sal and Vince (the
 * lead's B3774 (3)): clear of the heads, and then through the kegs and the crates of the back left corner from
 * launch + 153 and 32.8 mm into the left wall at its end (the room's row of the test). It turns from how it lay
 * to this way over its run along the felt. A rocket that lies on that halfway place goes straight away from the
 * seat (the seat is on +z).
 */
export const rocketHeading = (r: ShopRocket): Vec3 => {
  const x = (SEATS.Sal.at[0] + SEATS.Donnie.at[0]) / 2 - r.from.p[0];
  const z = (SEATS.Sal.at[1] + SEATS.Donnie.at[1]) / 2 - r.from.p[2];
  const flat = Math.hypot(x, z);
  if (!(flat > 0.05)) return [0, 0, -1];
  return [x / flat, 0, z / flat];
};

/** The place on the path at `u`, 0 at the launch and 1 at the flight's end. */
const placeAt = (r: ShopRocket, u: number): Vec3 => {
  const F = ROCKET_FLIGHT;
  const h = rocketHeading(r);
  const p0 = r.from.p;
  const edge = F.skitterSeconds / F.seconds;
  // Climb clear of the neck first. Keep the pop and landing on their old ticks.
  const lift = r.mounted ? 0.24 : 0;
  if (u <= edge) {
    // From rest, faster and faster, up the neck or along the felt.
    const k = u / edge;
    if (r.mounted) return [p0[0], p0[1] + lift * k * k, p0[2]];
    const d = F.skitterM * k * k;
    return [p0[0] + h[0] * d, p0[1], p0[2] + h[2] * d];
  }
  const v = (u - edge) / (1 - edge);
  const d = r.mounted ? F.runM * v * v * (2 - v) : F.skitterM + (F.runM - F.skitterM) * v;
  const endY = FLOOR_Y + Math.min(...KINDS.bottle_rocket.size) / 2;
  // Up to the pop it climbs, quick off the felt and slower toward the top; from the pop it falls, slow at the
  // top and faster toward the floor. The top stands topM over the straight line from start to end.
  const vTop = (F.popSeconds - F.skitterSeconds) / (F.seconds - F.skitterSeconds);
  const topY = p0[1] + (endY - p0[1]) * vTop + F.topM;
  const up = 1 - v / vTop;
  const down = (v - vTop) / (1 - vTop);
  const y = v <= vTop ? topY - (topY - p0[1] - lift) * up * up : topY - (topY - endY) * down * down;
  return [p0[0] + h[0] * d, y, p0[2] + h[2] * d];
};

/**
 * IT LEAVES THE FELT TAIL-LAST (the lead's B3834 (2)). `along` is the way the path goes at `p`; the rod's middle
 * is at `p` and its tail half its length behind. While it climbs to the pop, the nose is let no further up than
 * keeps the tail as high as it lay: the middle rises off the felt, the nose lifts about the tail, and the tail
 * comes off last, when the middle is high enough over where it lay for the rod to point along the path. Before:
 * the rod turned along the path about its middle on the tick it left the felt, the middle still 20 mm over it,
 * and its tail went down through the table for six ticks (at the worst the end of the rod's axis 85.3 mm under
 * the felt's top and its skin 105.5 mm under; the test's row measures the skin).
 *
 * AND AT ONE RATE (the lead's B3935 (1)). The rule alone let the nose up faster each tick (9.0, 9.1, 9.5, 10.2,
 * 11.8, 14.4 degrees) and then stopped it in one tick, on the path. The nose now goes up no faster than the rule
 * lets it on its first tick off the felt, that same turn each tick, until it points along the path. That rate is
 * read from the path (the rise of the middle in one tick over half the rod's length); it is no number of its own.
 * Slower than the rule, never faster: the tail stays as high as it lay or higher.
 */
const tailLast = (r: ShopRocket, u: number, p: Vec3, along: Vec3): Vec3 => {
  if (u > ROCKET_FLIGHT.popSeconds / ROCKET_FLIGHT.seconds || !(along[1] > 0)) return along;
  const half = Math.max(...KINDS.bottle_rocket.size) / 2;
  const lets = (y: number): number => Math.max(0, Math.min(1, (y - r.from.p[1]) / half));
  const span = r.until - r.since;
  const edge = ROCKET_FLIGHT.skitterSeconds / ROCKET_FLIGHT.seconds;
  // What the rule lets on the first tick off the felt, as an angle; that much for each tick since the felt.
  const first = Math.asin(lets(placeAt(r, edge + 1 / span)[1]));
  const even = Math.sin(Math.max(0, Math.min(Math.PI / 2, first * (u - edge) * span)));
  const most = Math.min(lets(p[1]), even);
  if (along[1] <= most) return along;
  const flat = Math.hypot(along[0], along[2]);
  const h: Vec3 = flat > 1e-9 ? [along[0] / flat, 0, along[2] / flat] : rocketHeading(r);
  const level = Math.sqrt(1 - most * most);
  return [h[0] * level, most, h[2] * level];
};

export type RocketPhase = "before" | "flight" | "ended";
export interface RocketPose {
  phase: RocketPhase;
  p: Vec3;
  q: Quat;
}

/**
 * Where the rocket is on `tick`, by the shop's word alone. Before the launch and on its tick: where it lay. From
 * the tick after to `until`: on the path, its nose turned from how it lay to the way it goes over the run along
 * the felt, then along the path. From `until`: at rest at the path's end, flat, its nose the way it went.
 */
export const rocketPoseAt = (r: ShopRocket, tick: number): RocketPose => {
  if (!(tick > r.since)) return { phase: "before", p: [r.from.p[0], r.from.p[1], r.from.p[2]], q: [r.from.q[0], r.from.q[1], r.from.q[2], r.from.q[3]] };
  const span = r.until - r.since;
  const u = Math.min(1, (tick - r.since) / span);
  const p = placeAt(r, u);
  const step = 0.5 / span;
  const a = placeAt(r, Math.max(0, Math.min(u, 1 - step) - step));
  const b = placeAt(r, Math.min(1, Math.min(u, 1 - step) + step));
  const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const along: Vec3 = len > 1e-9 ? [(b[0] - a[0]) / len, (b[1] - a[1]) / len, (b[2] - a[2]) / len] : rocketHeading(r);
  const edge = ROCKET_FLIGHT.skitterSeconds / ROCKET_FLIGHT.seconds;
  const flying = noseTo(r.mounted ? (u <= edge ? [0, 1, 0] : along) : tailLast(r, u, p, along));
  // Come down, it lies flat, its nose the way it went.
  const q = tick >= r.until ? noseTo(rocketHeading(r)) : u < edge && !r.mounted ? slerp(r.from.q, flying, u / edge) : flying;
  return { phase: tick >= r.until ? "ended" : "flight", p, q };
};

/**
 * THE GUARD ON A LAUNCH FROM THE HAND (the lead's B6040 (2), Dec 10, 2026: "not heard unless the flight it would
 * start stays over the top"). True when the flight a rocket would make from the pose `from` has, on every tick
 * from the one after the launch to the flight's end (`span` ticks), no point of its solid that is over the felt
 * or the rail under that top. It is the rows' own measure (tests/shop.rocketflight.test.ts,
 * tests/shop.rocketlow.test.ts) asked before the launch and not after it, with the rows' own numbers and none of
 * its own: the table's top is the table's word (groundAt), the solid is the rod along its middle line at 281
 * places less its half thickness, and 1e-6 m is given for the sums. The guard and the rows are one measure, so
 * the guard is never looser than they are.
 * Found (scratch nights, the wrists scripted): held to the flame beside the seat under the top, the rocket flew
 * up through the rail (35 ticks, the lowest 532.2 mm under); held above the top far behind the seat, it came
 * down through the table at the flight's end (23 ticks, the lowest 842.6 mm under), which a rule that asks only
 * where the launch starts does not stop.
 * A pose that is not whole is not let. src/shop/hears.ts (worksHeard) asks it of the thing's own pose in
 * world.things on the step of the launch, which is the pose the engine takes for its word on that same step.
 */
export const flightStaysOverTheTop = (from: { readonly p: Vec3; readonly q: Quat }, span: number, mounted = false): boolean => {
  if (!from || !finite3(from.p) || !finite4(from.q) || !Number.isFinite(span) || !(span > 0)) return false;
  const r: ShopRocket = { thing: "", since: 0, until: span, mounted, from: { p: from.p, q: from.q } };
  const half = Math.max(...KINDS.bottle_rocket.size) / 2;
  const thick = Math.min(...KINDS.bottle_rocket.size) / 2;
  for (let tick = 1; tick <= span; tick++) {
    const pose = rocketPoseAt(r, tick);
    const axis = turned(pose.q, NOSE);
    for (let i = 0; i <= 280; i++) {
      const s = -half + (2 * half * i) / 280;
      const ground = groundAt(pose.p[0] + axis[0] * s, pose.p[2] + axis[2] * s);
      if (ground.name !== "felt" && ground.name !== "rail") continue;
      if (pose.p[1] + axis[1] * s - thick - ground.y < -1e-6) return false;
    }
  }
  return true;
};

/**
 * The list the drawer draws, with the launched rocket where the picture has it. `list` is the drawer's own list
 * of this draw (it is written into; the thing in world.things is not); `all` is world.things.list.
 *
 * ONE SOURCE OF TRUTH (the lead's B4028 (2)): at the launch the shop names the rocket gone (world.shop.gone,
 * src/shop/engine.ts) and the table sets its row away. From then the rocket is the shop's picture alone: its row
 * is not in the drawer's list, and it is put there from the shop's word, in the air on its path through the
 * flight and at rest at the path's end from then on, for the rest of the night. No hand can take it.
 *
 * A row the table has NOT set away (on the launch's own step, before the table has read the word; or a rocket
 * that was in a hand at the launch, which the table's rule for `gone` leaves there) is drawn on the path in its
 * own place in the list, and after the flight at the path's end only for as long as it is still where it left
 * from. Returns true when the rocket was put in the list.
 */
export const placeRocketInList = (list: Thing[], rocket: ShopRocket | null, tick: number, all?: readonly Thing[] | null): boolean => {
  if (rocket === null || !(tick > rocket.since)) return false;
  const pose = rocketPoseAt(rocket, tick);
  const ended = pose.phase === "ended";
  const drawn = (t: Thing): Thing => ({ ...t, p: pose.p, q: pose.q, v: [0, 0, 0], heldBy: null, asleep: ended, where: ended ? "floor" : "air" }) as Thing;
  for (let i = 0; i < list.length; i++) {
    const t = list[i];
    if (t.id !== rocket.thing) continue;
    if (ended && Math.hypot(t.p[0] - rocket.from.p[0], t.p[1] - rocket.from.p[1], t.p[2] - rocket.from.p[2]) > MOVED_M) return false;
    list[i] = drawn(t);
    return true;
  }
  if (!Array.isArray(all)) return false;
  for (const t of all) {
    if (!t || t.id !== rocket.thing) continue;
    if (t.where !== "away") return false;
    // The cap on what the shop draws holds (MAX_DRAWN_THINGS): in a full list the rocket takes the last place.
    if (list.length >= MAX_DRAWN_THINGS) list[list.length - 1] = drawn(t);
    else list.push(drawn(t));
    return true;
  }
  return false;
};
