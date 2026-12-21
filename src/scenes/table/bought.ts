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
//   world.shop.usedUp the ids of the things used up this tick with nothing made of them (a launched rocket):
//                     one of them that `gone` sends away leaves the hand that holds it too. Absent or empty
//                     on every tick but that one (the shop's word of Dec 8, 2026).
//   world.shop.retireQuarters  the subset of usedUp that must still qualify after both hands act.
//   world.shop.taken  the ids of the bought things a man takes and keeps this tick: each is let go by the hand
//                     that holds it and set away, alone of its order; `back` brings it back. Absent on every
//                     tick but that one (the shop's word of Dec 15, 2026, 10:38 PM MT).
//   world.shop.back   the bought things given back this tick, each `{ id, p, v }`: one that is away is set in
//                     the air at `p` with the speed `v` (a ball a man caught and throws back). Absent on
//                     every tick but that one (the shop's word of Dec 15, 2026).
//   world.shop.show   the shop's fixed view of all it sells, `{ bare, rows: { uid, item, p, yaw }[] }`, read for
//                     one tick as `back` is (the shop's word of Dec 15, 2026, 6:24 PM MT; `stepBought`). For a
//                     capture preset alone: with `bare` the money is set away too, and the night is no game after.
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
import { madeToRetire } from "../../shop/loose";
import { litLighterOf } from "../../shop/things";
import { CUTTER, heldCutter, keptCutter } from "../../shop/stockcutter";
import { BOUGHT, hasKind, kindOf, qTurn, qUnit, type Kind } from "./kinds";
import { insideReach, SEATS, TABLE, type Flat } from "./layout";
import { pathAt, startPath } from "./cards";
import { halfOf, letFly, makeThing, radiusOf, wake } from "./things";
import { comeBack } from "./queries";
import { forgetFloorPickup } from "./floor-pickup";
import { START_FILL } from "./setup";
import { comesOutAt, firstClear, floorLanding, landingQ, type Carry, type Landing, type ServePlace } from "./landing";
import serveList from "./serve-places.json";
import serveAhead from "./serve-ahead.json";
import { hyp2, hyp3 } from "./hyp";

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
  /** The things of one order (two dice, three darts) are set down side by side this far apart (ruling B380, 3: at least 5 mm). */
  besideM: 0.008,
  /** How full a bought glass, a bought bottle and a bought beer are (the beer: the lead's B2817 (5), Dec 7, 2026). */
  fill: { glass: START_FILL.glass, whiskey_bottle: 1, beer_bottle: 1 } as Record<string, number>,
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
    const off = hyp2(dx, dz);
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
  return { at: [x, y, z], far: hyp3(x - sh[0], y - sh[1], z - sh[2]), middle: hyp3(dx, TABLE.feltY + h / 2 - sh[1], dz) };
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
  const far = hyp2(sal.at[0], sal.at[1]);
  const out: Flat = [sal.at[0] / far, sal.at[1] / far];
  // Sal faces the middle of the table (+z); seen from above with x to the player's right, his left is +x.
  const a = (SERVE.roundTheRailDegrees * Math.PI) / 180;
  const left: Flat = [sal.facing[1], -sal.facing[0]];
  const r = (TABLE.feltRadius + TABLE.radius) / 2;
  const x = (out[0] * Math.cos(a) + side * left[0] * Math.sin(a)) * r;
  const z = (out[1] * Math.cos(a) + side * left[1] * Math.sin(a)) * r;
  return [x, TABLE.feltY + SERVE.undersideOverFeltM + kind.size[1] / 2, z];
};

// Where a thing that goes by the floor comes out from under the table is landing.ts's (`comesOutAt`): the
// floor's places are tested there with the way from it.
export { comesOutAt };

interface MadeRow { id: string; kind: string; count: number; from: string }
interface ShopFeed {
  serve: { uid: string; item: string; phase: string; since: number } | null;
  /** The orders that wait for Sal, oldest first (the shop's queue). */
  orders?: readonly { item: string }[];
  gone: readonly string[];
  made?: readonly MadeRow[];
  /** The ids of the bought things a man takes and keeps on this tick, out of a hand or not (the shop's word of Dec 15, 2026; see `stepBought`). */
  taken?: readonly string[];
  /** The things given back on this tick, each with the place and the speed it comes back with (see `stepBought`). */
  back?: readonly BackRow[];
  /** The shop's fixed view on this tick: the felt bared, and bought things made at rest at their rows' places (see `stepBought`). */
  show?: { bare?: boolean; rows?: readonly ShowRow[] } | null;
}
interface BackRow { id: string; p: Vec3; v: Vec3 }
interface ShowRow { uid: string; item: string; p: Vec3; yaw: number; at?: readonly Vec3[] }
const finite3 = (v: unknown): v is Vec3 => Array.isArray(v) && v.length === 3 && Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2]);
/** No thing: what a list of the shop's that is absent reads as, made once. */
const NONE: readonly string[] = [];
const NO_ROWS: readonly ShowRow[] = [];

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
  const flatLength = hyp2(off[0], off[2]);
  off = flatLength > 0.3 ? [off[0] / flatLength, 0, off[2] / flatLength] : [0, 0, 1];
  if (off[2] < 0) off = [-off[0], 0, -off[2]];
  // OUT OF THE CIGAR BOX (the shop's ask, Dec 15, 2026, 9:38 PM MT: "beside the box on the side table where a
  // hand can take it"): off the end of the box that is nearer the player's seat, not the far one.
  if (from.kind === "cigar_box" && off[0] * (SEATS.You.at[0] - from.p[0]) + off[2] * (SEATS.You.at[1] - from.p[2]) < 0) off = [-off[0], 0, -off[2]];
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

/**
 * ONE ORDER IS ONE GROUP (ruling B380, 3). Sal carries the things of one order in one hand, in one carry,
 * and sets them down side by side: two dice, three darts. For the choice of a place the order is one
 * outline (`orderKind`): the kind itself for an order of one thing; for several, a box as wide as all of
 * them side by side, `SERVE.besideM` apart, as deep and as high as one. Each thing keeps its step from the
 * middle of that box (`memberStep`) from the tick it is made to the tick it rests: the same start tick, the
 * same come-down, the same arc. So no two things of an order are in one another on any tick, and at rest
 * they are loose things `SERVE.besideM` apart, in one turn.
 */
export const orderKind = (item: string): Kind | null => {
  const row = BOUGHT[item];
  if (!row || !hasKind(row.kind)) return null;
  const kind = kindOf(row.kind);
  const count = Math.max(1, Math.floor(row.count));
  if (count === 1) return kind;
  return { ...kind, shape: "box", size: [count * kind.size[0] + (count - 1) * SERVE.besideM, kind.size[1], kind.size[2]] };
};
/** The step, seen from above, from the middle of an order's outline to the middle of its thing `n` (0 the first) when the outline stands in the turn `yaw`. */
export const memberStep = (item: string, n: number, yaw: number): Flat => {
  const row = BOUGHT[item];
  if (!row || !hasKind(row.kind)) return [0, 0];
  const count = Math.max(1, Math.floor(row.count));
  const a = (n - (count - 1) / 2) * (kindOf(row.kind).size[0] + SERVE.besideM);
  // As landing.ts turns a box (boxPoly): the box's own (a, 0) in the room.
  return [a * Math.cos(yaw), -a * Math.sin(yaw)];
};

/**
 * THE LIST OF PLACES of each order (ruling B371, 4): `serve-places.json`, made ahead of time by
 * `serve-list.ts` with the search (`npx tsx pipeline/table/make_serve_places.ts`) and held by a test. The
 * order of a list depends on the order's outline, the table's fixed layout and T's key as `setPictureT` sets
 * it: the places with the most room on that table come first. No more than
 * `config.table.serve.placesTriedMost` of a list are ever read.
 */
const listed = serveList.places as Record<string, readonly (readonly number[])[]>;
const placesOf = new Map<string, readonly ServePlace[]>();
export const servePlacesOf = (item: string): readonly ServePlace[] => {
  let places = placesOf.get(item);
  if (!places) {
    places = (listed[item] ?? []).slice(0, config.table.serve.placesTriedMost).map((row) => ({ at: [row[0], row[1]] as Flat, yaw: (row[2] * Math.PI) / 180, room: row[3] / 1000 }));
    placesOf.set(item, places);
  }
  return places;
};

/**
 * Where one order lands as the world lies: the first place of its list that is clear (landing.ts,
 * `firstClear`), or the floor. The next order can change that choice only as described below.
 * Nothing is kept from one tick to the next. `tried` includes every probe, even for the next order.
 */
export const orderChoice = (list: readonly Thing[], item: string, waiting: readonly string[] = NONE_WAIT): { landing: Landing; tried: number } | null => {
  const kind = orderKind(item);
  if (!kind) return null;
  const choice = firstClear(list, kind, servePlacesOf(item), (at) => serveStart(kind, serveSide(at[0])));
  if (choice.landing && waiting.length > 0) {
    const ahead = aheadOf(list, item, kind, choice.landing, waiting[0], choice.tried);
    if (ahead) return ahead;
  }
  return { landing: choice.landing ?? floorLanding(kind, list), tried: choice.tried };
};
const NONE_WAIT: readonly string[] = [];
/**
 * THE PLACE AHEAD OF THE NEXT ORDER (serve-list.ts, G). Read only if the next order
 * in the queue is named for this one in serve-ahead.json and replaces a missing usable
 * bottle (kit/13-SHOP, Buy it again). An extra bottle with whiskey already to hand has no
 * priority over the lighter, even when both have been ordered. This order's own choice from
 * its list stands unless all three hold: with it lying there the waiting order finds no clear place of its own
 * list (it would go by the floor), the written place is clear as the things lie, and with this order lying on
 * the written place the waiting order does find a clear place of its list. A function of the things and the
 * queue of this tick and of nothing else; with nothing waiting no line of it is run.
 */
const aheadRows = serveAhead.ahead as Record<string, { when: readonly string[]; place: readonly number[] } | undefined>;
const lying = (item: string, l: { at: Flat; yaw: number }): Thing[] =>
  boughtIds("ahead", BOUGHT[item].count).map((id, n) => {
    const step = memberStep(item, n, l.yaw);
    const t: Thing = { id, kind: BOUGHT[item].kind, p: [l.at[0] + step[0], TABLE.feltY, l.at[1] + step[1]], q: landingQ(l.yaw), v: [0, 0, 0], w: [0, 0, 0], asleep: true, heldBy: null, where: "table", owner: "You", data: { item } };
    t.p[1] = TABLE.feltY + halfOf(t);
    return t;
  });
const aheadOf = (list: readonly Thing[], item: string, kind: Kind, own: Landing, next: string, tried: number): { landing: Landing; tried: number } | null => {
  const row = aheadRows[item];
  if (!row?.when.includes(next)) return null;
  if (next === "whiskey_bottle" && list.some((t) =>
    t.kind === next && t.owner === "You" && t.data.broken !== true && Number(t.data.fill) > 0 &&
    (t.heldBy !== null || (t.where === "table" && insideReach([t.p[0], t.p[2]])))
  )) return null;
  const nextKind = orderKind(next);
  if (!nextKind) return null;
  const places = servePlacesOf(next);
  // Reserve enough for both complete lists plus the alternative. Never take an
  // unfinished search as evidence that the next order would go by the floor.
  if (!places.length || tried + 2 * places.length + 1 > config.table.serve.placesTriedMost) return null;
  const finds = (l: Landing): boolean => {
    const choice = firstClear([...list, ...lying(item, l)], nextKind, places, (at) => serveStart(nextKind, serveSide(at[0])));
    tried += choice.tried;
    return choice.landing !== null;
  };
  if (finds(own)) return { landing: own, tried };
  const place: ServePlace = { at: [row.place[0], row.place[1]] as Flat, yaw: (row.place[2] * Math.PI) / 180, room: row.place[3] / 1000 };
  const there = firstClear(list, kind, [place], (at) => serveStart(kind, serveSide(at[0])));
  tried += there.tried;
  const landing = there.landing && finds(there.landing) ? there.landing : own;
  return { landing, tried };
};

/**
 * The landing of each thing of one order, first to last, as the world lies: the order's one landing
 * (`orderChoice`), stepped to each thing's own middle. `gap`, `room` and `arc` are the whole order's.
 * For the serve itself, and for tests, benches and the shop's own tests.
 */
export const orderLandings = (list: readonly Thing[], item: string): Landing[] => {
  const choice = orderChoice(list, item);
  return choice ? landingsOf(item, choice.landing) : [];
};
const landingsOf = (item: string, l: Landing): Landing[] =>
  boughtIds("", BOUGHT[item].count).map((_, n) => {
    const step = memberStep(item, n, l.yaw);
    return { ...l, at: [l.at[0] + step[0], l.at[1] + step[1]] as Flat, down: [l.down[0] + step[0], l.down[1] + step[1]] as Flat };
  });

/**
 * Makes the things of one order and starts each on its way, on the tick the serve begins to slide. The
 * place is chosen here, on this tick, from the world as it lies (`orderChoice`).
 */
export const serveOrder = (things: ThingsSlice, uid: string, item: string, since: number, tick: number, clock: ClockNumbers, waiting: readonly string[] = NONE_WAIT): Thing[] => {
  const row = BOUGHT[item];
  const group = orderKind(item);
  if (!row || !group) return [];
  const kind = kindOf(row.kind);
  const end = Math.max(tick + SERVE.leastTicks, (Number.isFinite(since) ? since : tick) + slideTicksOf(clock));
  const total = end - tick;
  const made: Thing[] = [];
  const ids = boughtIds(uid, row.count);
  // The whole order leaves Sal from one place, in the hand on the side its place is on.
  const whole = orderChoice(things.list, item, waiting)!.landing;
  const found = landingsOf(item, whole);
  const start = serveStart(group, serveSide(whole.at[0]));
  for (let n = 0; n < ids.length; n++) {
    const id = ids[n];
    const landing: Landing = found[n];
    let q = landingQ(landing.yaw);
    if (row.kind === "clippers") {
      // Offer the handle to the buyer. The planner chose the axis of a
      // rectangular box, not which end leads. Its teeth point along +Z.
      // Reverse that axis before the carry, never partway through it.
      const teeth = qTurn(q, [0, 0, 1]);
      const [x, z] = SEATS.You.at;
      if (teeth[0] * (x - landing.at[0]) + teeth[2] * (z - landing.at[1]) > 0) {
        q = [0, q[3], 0, -q[1]]; // landingQ multiplied by a half turn about Y
      }
    }
    const step = memberStep(item, n, landing.yaw);
    const data: Thing["data"] = { bought: uid, item, orderN: n, orderOf: ids.length, stepX: step[0], stepZ: step[1] };
    if (row.kind in SERVE.fill) data.fill = SERVE.fill[row.kind];
    // (A bought beer is served with its cap off: Sal opens what he sells. The beers of the case are sealed, beer.ts.)
    if (landing.on === "felt") {
      // Sal's hand on that side of him carries it: his left to the player's right, his right to the player's left.
      const t = makeThing(things, row.kind, [start[0] + step[0], start[1], start[2] + step[1]], { id, q, owner: "You", where: "air", data });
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
      const far = hyp2(landing.at[0] - SEATS.Sal.at[0], landing.at[1] - SEATS.Sal.at[1]);
      const seen = hyp2(landing.at[0] - out[0], landing.at[1] - out[1]);
      // The whole shove slows evenly, so the last `seen` of its length takes sqrt(seen / far) of its time.
      const seenTicks = Math.min(total - 1, Math.max(1, Math.round(total * Math.sqrt(far > 1e-9 ? seen / far : 1))));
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
  /**
   * The order as Sal's one group (ruling B380, 3): the menu's name of it, how many things it is (two dice,
   * three darts, one of anything else) and which of them this is (0 the first). The things of one order
   * have the same ticks, the same arc, the same side and the same palm point in the room.
   */
  item: string;
  count: number;
  index: number;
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
   * Where his palm is, as a step from this thing's middle in the room's axes, the same the whole way
   * (`servePalm` of the order's one outline at the come-down): his palm is at `servePoseAt(...).p` plus
   * this, and that is one point in the room for every thing of the order. For an order of several things
   * the point is on the box around them, so it can be over the gap between two. Null by the floor.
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
  // The order it is of, and its own step from the middle of the order's outline.
  const item = typeof t.data.item === "string" ? t.data.item : "";
  const group = orderKind(item) ?? (hasKind(t.kind) ? kindOf(t.kind) : null);
  const stepX = Number.isFinite(Number(t.data.stepX)) ? Number(t.data.stepX) : 0;
  const stepZ = Number.isFinite(Number(t.data.stepZ)) ? Number(t.data.stepZ) : 0;
  const side = byFloor ? 0 : serveSide(end.p[0] - stepX);
  let palm: Vec3 | null = null;
  if (side !== 0 && group) {
    const q = end.q;
    // The turn about the upright axis of a thing that stands upright (landingQ).
    const yaw = 2 * Math.atan2(q[1], q[3]);
    // One palm for the whole order: on the order's outline as it comes down, the same point in the room for each of its things.
    const at = servePalm(group, side, [down[0] - stepX, down[2] - stepZ], yaw).at;
    palm = [at[0] - down[0], at[1] - down[1], at[2] - down[2]];
  }
  const count = Number.isFinite(Number(t.data.orderOf)) ? Number(t.data.orderOf) : 1;
  const index = Number.isFinite(Number(t.data.orderN)) ? Number(t.data.orderN) : 0;
  return { id: t.id, uid: t.data.bought, item, count, index, byFloor, from, fromTick: t0, down, downTick: t0 + fly, rest: end.p, restTick: t0 + fly + slide, arc: byFloor ? 0 : Number(t.data.arc) || 0, q: end.q, side, palm };
};

/** Where a thing being served is at a tick of its way (cards.ts, `pathAt`): the pose Sal's hand goes with. */
export const servePoseAt = (list: readonly Thing[], t: Thing, tick: number): { p: Vec3; q: Quat } => {
  const at = pathAt(list, t, tick);
  return { p: at.p, q: at.q };
};

/**
 * A BANG MAKES WHAT LIES NEAR IT JUMP (the shop's builder's ask, Dec 15, 2026, 9:18 PM MT; the lead's B8045,
 * B8048 and the type of 5444f1c76). `world.shop.jolt` is read as `back` is, for one tick: rows { p, reachM,
 * mps }. Every loose thing that lies on the table, in no hand and on no way, whose middle is within reachM of p
 * across the table (level; the heights are not read) is woken and leaves with the speed mps x (1 - d / reachM)
 * away from p across the table and half of that upward, with no spin. A thing right at p goes straight up.
 * Bought things too. Left as they are: the house card, what a hand holds, what Sal is taking off, what is on a
 * way. A row whose place or numbers are not finite, or whose reach or speed is not above 0, is not read.
 * WHAT COMES BACK: a jolted card of a row, of the deck or of the discards and a jolted stack or roll of a
 * seat's piles is put back at its own place by `comeBack` (a man's hand, as a knocked thing is) on the first
 * tick it lies still again, on the table or the floor. The pot's money, the dice and every other loose thing
 * stay where they come to lie; what goes off the table says "left_table" as ever. A die that jumps so is no
 * throw: it carries no throwTick and says no "die.rest".
 */
const JOLT_HOUSE_CARD = "house_card";
const comesBackAfterJolt = (t: Thing): boolean => {
  if (t.kind === "card") return t.data.spot === "row" || t.data.spot === "deck" || t.data.spot === "discards";
  if (t.kind === "stack" || t.kind === "roll") return t.data.spot === "pile" && typeof t.owner === "string";
  return false;
};
/**
 * WHAT THE SHOP SAYS OF A THING, COPIED ONTO THE THING (the shop's ask, Dec 15, 2026, 9:38 PM MT; the lead's
 * B8063: "single cigar geometry/ember/cut and table lighter open/shut lid (functional changes only)").
 *   THE PLAYER'S CIGAR: `world.shop.cigar = { thing, cut, lit, ... }` names one thing; its `data.cut` and
 *     `data.lit` are the shop's. The cigar's own frame: the lit end at +z (0, 0, +half its length), the cut end,
 *     the mouth's, at -z.
 *   THE LIGHTER'S LID: open exactly where the flame is drawn. A scripted flame may be on the felt;
 *     a hand's flame never moves to a spare when its own lighter is released.
 * Written only when it changes.
 */
const stepShopSaid = (world: World, lidsOnly = false): void => {
  const shop = world.shop;
  if (!shop) return;
  const shown = litLighterOf(world);
  const cigar = !lidsOnly && shop.cigar && typeof shop.cigar.thing === "string" ? shop.cigar : null;
  for (const t of world.things.list) {
    if (!t || !t.data) continue;
    if (t.kind === "lighter") {
      const mine = t === shown;
      if (mine && t.data.open !== true) t.data.open = true;
      if (!mine && "open" in t.data) delete t.data.open;
    } else if (cigar && t.id === cigar.thing) {
      const cut = cigar.cut === true;
      const burns = cigar.lit === true;
      if (t.data.cut !== cut) t.data.cut = cut;
      if (t.data.lit !== burns) t.data.lit = burns;
    }
  }
};
/** On ignition or release after the table's step, keep the lid on the flame's tick. */
export const syncLighterLids = (world: World): void => stepShopSaid(world, true);
const stepJolts = (world: World, tick: number, clock: ClockNumbers): void => {
  const things = world.things;
  const jolts = (world.shop as { jolt?: readonly { p: Vec3; reachM: number; mps: number }[] }).jolt;
  if (Array.isArray(jolts)) {
    for (const row of jolts) {
      if (!row || !finite3(row.p) || !(row.reachM > 0) || !(row.mps > 0) || !Number.isFinite(row.reachM) || !Number.isFinite(row.mps)) continue;
      for (const t of things.list) {
        if (!t || t.where !== "table" || t.heldBy !== null || t.data?.path === true || !hasKind(t.kind)) continue;
        if (t.kind === JOLT_HOUSE_CARD || typeof t.data.takeSince === "number") continue;
        const dx = t.p[0] - row.p[0];
        const dz = t.p[2] - row.p[2];
        const d = hyp2(dx, dz);
        if (!(d < row.reachM)) continue;
        const speed = row.mps * (1 - d / row.reachM);
        if (!(speed > 0)) continue;
        const ux = d > 1e-6 ? dx / d : 0;
        const uz = d > 1e-6 ? dz / d : 0;
        letFly(t, [ux * speed, speed / 2 + (d > 1e-6 ? 0 : speed / 2), uz * speed]);
        wake(t);
        if (comesBackAfterJolt(t)) t.data.jolt = tick;
      }
    }
  }
  for (const t of things.list) {
    if (!t || typeof t.data?.jolt !== "number") continue;
    if (t.heldBy !== null || t.where === "away" || t.where === "hand" || t.where === "man" || t.data.path === true || !comesBackAfterJolt(t)) { delete t.data.jolt; continue; }
    if (!t.asleep || tick <= t.data.jolt) continue;
    delete t.data.jolt;
    comeBack(things, t, tick, clock);
  }
};

/**
 * A bought thing is taken away, out of a hand if one holds it: in no hand, away, still, off its path, awake. These
 * are stepBought's own lines for a thing the shop's `gone` names, in a function so that the shop can call them on
 * the step it launches a rocket out of a hand (the lead's B9158 and B9184; src/shop/engine.ts, syncWorld): the shop
 * steps after the table, and the table would take that thing only on its next step.
 */
export const takeAway = (t: Thing): void => {
  forgetFloorPickup(t);
  t.heldBy = null;
  t.where = "away";
  t.v = [0, 0, 0];
  t.w = [0, 0, 0];
  if (t.data.path) t.data.path = false;
  wake(t);
};

/** A request made one tick ago cannot take a new hold, a scoop mate, or a coin now in sight.
 * Recount the loose change, but do not substitute a different coin the shop never requested. */
export const retireLooseQuarters = (world: World, cap: number): void => {
  const requested = world.shop?.retireQuarters;
  if (!Array.isArray(requested) || !requested.length || !Array.isArray(world.shop.usedUp)) return;
  const list = world.things.list;
  const reserved = world.shop.reservedQuarters?.length ? new Set(world.shop.reservedQuarters) : undefined;
  for (const id of madeToRetire(list, world.hands?.head, "quarter", cap, reserved)) {
    if (!requested.includes(id) || !world.shop.usedUp.includes(id)) continue;
    const coin = list.find(t => t && t.id === id);
    if (coin) takeAway(coin);
  }
};

/** One tick of the bought things: what the shop sent away is taken away, and a serve that has begun to slide is made. */
export const stepBought = (world: World, tick: number, clock: ClockNumbers): void => {
  const things = world.things;
  const feed: ShopFeed = world.shop;
  if (!feed) return;
  // What a use made, and whether what it came out of is used up on this same tick.
  const made = Array.isArray(feed.made) ? feed.made : [];
  const gone: readonly string[] = Array.isArray(feed.gone) ? feed.gone : [];
  const requested = world.shop.retireQuarters;
  const named = Array.isArray(world.shop.usedUp) ? world.shop.usedUp : NONE;
  const usedUp = Array.isArray(requested) && requested.length ? named.filter(id => !requested.includes(id)) : named;
  for (const row of made) makeMade(things, row, Boolean(row) && gone.includes(row.from));
  for (const uid of gone) {
    if (uid === CUTTER) continue; // A stock id is neither an order nor the result of a use.
    for (const t of things.list) {
      // `gone` names an order (every thing of it goes) or a row of `made` (every thing it made goes).
      if (!t || t.id === CUTTER || t.kind === CUTTER || (t.data?.bought !== uid && t.data?.made !== uid)) continue;
      // The slide for a floor delivery starts under the table, still marked away. When the order
      // is refunded before handoff, cancel this path too or the item will emerge later (B11374).
      if (t.where === "away" && !(t.data.path === true && t.data.bought === uid)) continue;
      // An evicted order can leave a visible spill and shards; stepBroken owns their cleanup.
      if (t.data.broken === true) continue;
      // A thing in a hand is never taken out of it: the shop's rule sends away only what is out of view.
      // But what a use was made out of on this tick is used up, in a hand or not (a roll of quarters cracked),
      // and so is a thing the shop names in `usedUp` on this tick (a launched rocket: nothing is made of it).
      if (t.heldBy !== null && !made.some((row) => row && row.from === t.id) && !usedUp.includes(t.id)) continue;
      takeAway(t);
    }
  }
  // A BOUGHT THING THE SHOP NAMES IN `usedUp` BY ITSELF, WHERE NO HAND HOLDS IT, IS TAKEN AWAY (the shop's
  // builder's ask, Dec 15, 2026, 10:19 and 11:18 AM MT: a dart that sticks in the board is the shop's to show
  // from then, src/shop/stuck.ts; its order's other darts stay). Before, a named thing went only when its whole
  // order was in `gone` on that tick too. One in a hand named so stays in the hand (tests/table.usedup).
  // A THING MADE OUT OF A BOUGHT ONE (`data.made`: a loose quarter out of the cracked roll) goes the same way,
  // one by one (the shop's builder's ask, Dec 15, 2026, 11:57 PM MT, by the lead's B8185 and B8211: Donnie
  // gathers thrown quarters). `gone` with the made row's id would take all the roll's quarters, held ones too.
  for (const id of usedUp) {
    if (typeof id !== "string" || id === CUTTER) continue;
    const t = things.list.find((x) => x && x.id === id);
    if (!t || t.kind === CUTTER || t.data?.bought === CUTTER || t.data?.made === CUTTER || t.where === "away" ||
        t.heldBy !== null || (typeof t.data?.bought !== "string" && typeof t.data?.made !== "string")) continue;
    takeAway(t);
  }
  // A BOUGHT THING A MAN TAKES OUT OF THE PLAYER'S HAND AND KEEPS (the shop's builder's ask, Dec 15, 2026, 10:38 PM
  // MT, by the lead's B8161; kit/13: "Vince takes the thing out of the player's hand and keeps it until the hand
  // is over"). `world.shop.taken` is read as `usedUp` is, for one tick: each bought thing named that is not away
  // is let go by the hand that holds it and set away, in a hand or not; its order's other things stay, and its
  // order is not `gone`, so `world.shop.back` brings it back as it brings the ball.
  const taken: readonly string[] = Array.isArray(feed.taken) ? feed.taken : NONE;
  for (const id of taken) {
    if (typeof id !== "string") continue;
    if (id === CUTTER) {
      // Stock only: require Vince's fresh, unacknowledged request AND the
      // same player's physical grip. Never manufacture an order for this.
      if (!Array.isArray(world.shop.kept) || !Number.isSafeInteger(tick) || tick < 1) continue;
      const rows = world.shop.kept.filter(k => k?.id === CUTTER);
      const row = rows[0];
      if (rows.length !== 1 || row.man !== "Vince" || row.away !== false || row.since !== tick - 1 ||
          !finite3(row.source) || !finite3(row.p)) continue;
      const cutter = heldCutter(world);
      if (cutter) {
        takeAway(cutter);
        cutter.data.vinceCutterSince = row.since;
      }
      continue;
    }
    const t = things.list.find((x) => x && x.id === id);
    if (!t || t.kind === CUTTER || t.where === "away" || typeof t.data?.bought !== "string" || t.data.bought === CUTTER) continue;
    takeAway(t);
  }
  // A BOUGHT THING THE SHOP GIVES BACK COMES BACK INTO THE WORLD (the shop's builder's ask, Dec 15, 2026, 1:17 and
  // 1:55 PM MT: the ball a man caught, src/shop/ballback.ts). `world.shop.back` is read as `usedUp` is, for one
  // tick: each named thing that is bought and away is in the air at the row's place with its speed, with no
  // spin, awake, in no hand, the player's. A row whose thing is not away, or whose place or speed is no three
  // finite numbers, is not read. It is before the hands and the things' own step, so it goes on from this tick.
  const back = Array.isArray(feed.back) ? feed.back : null;
  if (back) {
    for (let i = 0; i < back.length; i++) {
      const row = back[i];
      if (!row || typeof row.id !== "string" || !finite3(row.p) || !finite3(row.v)) continue;
      const t = things.list.find((x) => x && x.id === row.id);
      if (!t || t.where !== "away") continue;
      if (row.id === CUTTER) {
        if (keptCutter(world) !== t || world.shop.kept?.some(k => k?.id === CUTTER)) continue;
        delete t.data.vinceCutterSince;
      } else if (t.kind === CUTTER || typeof t.data?.bought !== "string" || t.data.bought === CUTTER) continue;
      t.where = "air";
      t.p = [row.p[0], row.p[1], row.p[2]];
      t.v = [row.v[0], row.v[1], row.v[2]];
      t.w = [0, 0, 0];
      t.heldBy = null;
      t.owner = "You";
      if (t.data.path) t.data.path = false;
      wake(t);
    }
  }
  stepJolts(world, tick, clock);
  stepShopSaid(world);
  // THE SHOP'S FIXED VIEW OF ALL IT SELLS (the shop's builder's ask, Dec 15, 2026, 6:24 PM MT: the view
  // `shop.things`, "all eighteen things in rows on the felt"; the eighteen at true size fit only a bare felt).
  // `world.shop.show` is read as `back` is, for one tick. With `bare` true every thing of the table's own that
  // lies on the felt in no hand is set away, the money too, and the house card is kept: so it is for a capture
  // preset alone, the night is no game after it. Then for each row the things of BOUGHT[item] are made as a serve
  // makes them (the ids of `boughtIds`, the player's, `bought` and `item` and its step in the order), but at
  // rest, on no way, turned `yaw` about +y. WHERE EACH THING LIES: at the row's `at[n]`, the shop's own middle
  // of each thing of the buy, where `at` names as many places as the buy has things, each three finite numbers
  // (the shop's word of 6:27 PM MT: `p` is the first thing's middle and `at` every thing's); with no such `at`,
  // `p` is the order's middle as a serve's landing is and each thing lies `memberStep` from it. A row whose uid
  // has things already, whose item is not sold, or whose place or turn is no finite number is not read. The
  // places are the shop's: nothing here tests them clear.
  const show = feed.show;
  if (show && typeof show === "object") {
    if (show.bare === true) {
      for (const t of things.list) {
        if (!t || t.where !== "table" || t.heldBy !== null || t.kind === "house_card") continue;
        if (typeof t.data?.bought === "string" || typeof t.data?.made === "string") continue;
        if (hyp2(t.p[0], t.p[2]) > TABLE.feltRadius) continue;
        t.where = "away";
        t.v = [0, 0, 0];
        t.w = [0, 0, 0];
        if (t.data.path) t.data.path = false;
        wake(t);
      }
    }
    const rows = Array.isArray(show.rows) ? show.rows : NO_ROWS;
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      if (!r || typeof r.uid !== "string" || r.uid === "" || typeof r.item !== "string" || !finite3(r.p) || !Number.isFinite(r.yaw)) continue;
      const sold = BOUGHT[r.item];
      if (!sold || !hasKind(sold.kind)) continue;
      if (things.list.some((t) => t && (t.id === r.uid || t.data?.bought === r.uid))) continue;
      const ids = boughtIds(r.uid, sold.count);
      const q = landingQ(r.yaw);
      const each = Array.isArray(r.at) && r.at.length === ids.length && r.at.every(finite3) ? r.at : null;
      // The order's middle, from which each thing's step is said as a serve says it.
      let midX = r.p[0];
      let midZ = r.p[2];
      if (each) {
        midX = 0;
        midZ = 0;
        for (let n = 0; n < each.length; n++) {
          midX += each[n][0] / each.length;
          midZ += each[n][2] / each.length;
        }
      }
      for (let n = 0; n < ids.length; n++) {
        const step = memberStep(r.item, n, r.yaw);
        const at: Vec3 = each ? [each[n][0], each[n][1], each[n][2]] : [r.p[0] + step[0], r.p[1], r.p[2] + step[1]];
        const data: Thing["data"] = { bought: r.uid, item: r.item, orderN: n, orderOf: ids.length, stepX: at[0] - midX, stepZ: at[2] - midZ };
        if (sold.kind in SERVE.fill) data.fill = SERVE.fill[sold.kind];
        makeThing(things, sold.kind, at, { id: ids[n], q, owner: "You", where: "table", data });
      }
    }
  }
  const serve = feed.serve;
  const row = serve && typeof serve.uid === "string" ? BOUGHT[serve.item] : undefined;
  // No serve, a serve of nothing on the menu, or its things made already: nothing to do.
  if (!serve || !row || things.list.some((t) => t && (t.id === serve.uid || t.data?.bought === serve.uid))) return;
  // Nothing is done, and nothing is kept, on the ticks before the slide (ruling B371, 4): the place is
  // chosen on the tick the slide starts, from the world of that tick.
  if (serve.phase !== "sliding") return;
  // Only the very next order can matter. Do not look past intervening orders.
  const waiting = feed.orders?.length ? [feed.orders[0].item] : NONE_WAIT;
  serveOrder(things, serve.uid, serve.item, serve.since, tick, clock, waiting);
};
