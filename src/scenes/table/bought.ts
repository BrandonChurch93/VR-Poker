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
import { LINE, REST_CLEAR_M, SEATS, TABLE, type Flat } from "./layout";
import { pathAt, startPath } from "./cards";
import { halfOf, makeThing, radiusOf, wake } from "./things";
import { START_FILL } from "./setup";
import { comesOutAt, firstClear, fixedBlockersOf, floorLanding, footprintOf, gapBetween, landingQ, type Carry, type Landing, type ServePlace } from "./landing";
import serveList from "./serve-places.json";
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
  gone: readonly string[];
  made?: readonly MadeRow[];
  /** The ids of the things used up on this tick (the shop's word of Dec 8, 2026; see `stepBought`). */
  usedUp?: readonly string[];
}
/** No thing: what a list of the shop's that is absent reads as, made once. */
const NONE: readonly string[] = [];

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
 * WHERE THAT PLACE IS NOT CLEAR (a TRIAL, Dec 9, 2026; the row tests/table.madeplace): the place was taken
 * whatever stood there. MEASURED on 26d2d379, the camera at the first place of its served list, (0.21, 0.13):
 * each print was made at (0.210, 0.2555) with its outline 20 mm inside the outline of glass.You, and lay
 * there (first MEASURED by the shop's builder in a whole night, 7 of 7 prints). Now `clearBeside` reads the
 * place (the lead's bar, B5187 (10): a made thing comes to rest on the felt and no nearer than REST_CLEAR_M
 * to any standing thing, wherever a clear place lies on the grid; where none lies, the place as before).
 * The grid: `MADE.stepM` along the four sides of what it comes out of, `MADE.rowsMost` rows outward. Of its
 * places the nearest to the place as before is taken that is clear of every thing, of the pot's disc and
 * the seats' card places, and not past the line; where there is none such, the nearest that is clear of
 * every thing; where there is none such either, the place as before. A flat thing may still be made over
 * the flat things of its kind made out of the same thing before it (the prints pile); a thing that is not
 * flat is made clear of those too, so the crackers push none of themselves into a standing thing.
 * Either way they are let go there with no speed, wherever `from` is (on the felt or in a hand): from then
 * they are plain loose things, and the things' own rules let them fall and come to rest.
 * A row that names no kind of the table's, no thing in the world, or an id already made, makes nothing.
 */
export const MADE = {
  /** The most things one row makes (the shop's own rule is 9: shop.maxLooseOfAKind). */
  countMost: 9,
  /** How far clear of the thing it came out of a thing is made, when that thing stays, in metres. */
  besideM: 0.005,
  /** The search for a clear place beside it (`clearBeside`): the step along a side and outward, in metres. */
  stepM: 0.01,
  /** The search: steps along a side, either way of its middle. */
  slidesMost: 15,
  /** The search: rows outward from each side, the first `besideM` clear of it, each two steps further. */
  rowsMost: 4,
} as const;
export const madeIds = (id: string, count: number): string[] => boughtIds(id, count);

/**
 * The place beside `from` where the made thing `t` is made: `wanted` when it is clear, else the nearest clear
 * place to it of the search (see the note above). `off` is the level direction off the end nearer the player,
 * `farEnd` and `farSide` how far from `from`'s middle the made thing's middle lies off an end and off a side.
 * `t` is left at the place it returns.
 */
const clearBeside = (things: ThingsSlice, t: Thing, from: Thing, wanted: Flat, off: Vec3, farEnd: number, farSide: number): Flat => {
  const y = from.p[1];
  const piles = kindOf(t.kind).flat === true;
  const fromOutline = footprintOf(from);
  // Every thing on or over the table that no hand holds, one by one, near enough to matter: but not what it
  // comes out of, which has its own gap below, and, for a flat thing, not the flat things of its kind made
  // out of the same thing before it.
  const others: Flat[][] = [];
  // A circle about each outline (its middle and how far its farthest corner lies), so that a place far from
  // an outline is known clear of it with no walk of the two outlines' edges: [x, z, r] for each.
  const rounds: number[] = [];
  const roundOf = (poly: readonly Flat[]): void => {
    let cx = 0;
    let cz = 0;
    for (const c of poly) {
      cx += c[0];
      cz += c[1];
    }
    cx /= poly.length || 1;
    cz /= poly.length || 1;
    let r = 0;
    for (const c of poly) r = Math.max(r, hyp2(c[0] - cx, c[1] - cz));
    rounds.push(cx, cz, r);
  };
  const reach = farEnd + farSide + (MADE.slidesMost + 2 * MADE.rowsMost) * MADE.stepM + 0.3;
  for (const g of things.list) {
    if (!g || g === t || g === from || !hasKind(g.kind) || g.heldBy !== null) continue;
    if (g.where !== "table" && g.where !== "air") continue;
    if (!Number.isFinite(g.p[0]) || !Number.isFinite(g.p[2]) || hyp2(g.p[0] - from.p[0], g.p[2] - from.p[2]) > reach) continue;
    if (piles && g.kind === t.kind && g.data?.from === from.id) continue;
    const outline = footprintOf(g);
    others.push(outline);
    roundOf(outline);
  }
  // The pot's disc and the seats' card places (landing.ts, the fixed places): kept clear when a place can be.
  const fixed = fixedBlockersOf();
  const fixedFrom = rounds.length;
  for (const place of fixed) roundOf(place.poly);
  const fromFrom = rounds.length;
  roundOf(fromOutline);
  // The made thing's own circle about its middle, the same at every place (it is not turned by the search).
  let mine = 0;
  for (const c of footprintOf(t)) mine = Math.max(mine, hyp2(c[0] - t.p[0], c[1] - t.p[2]));
  /** Whether the made thing at `at` may lie nearer than `gap` to the outline whose circle starts at `n`. */
  const near = (at: Flat, n: number, gap: number): boolean => hyp2(at[0] - rounds[n]!, at[1] - rounds[n + 1]!) - rounds[n + 2]! - mine < gap + 1e-6;
  /**
   * 2: clear of every thing, of the fixed places and not past the line. 1: clear of every thing. 0: not clear.
   * With `onlyTwo` (a place farther than the nearest 1 found, where only a 2 is of use) the line and the fixed
   * places, which are few, are asked first, and 0 is said at once where they stand in the way.
   */
  const clearAt = (at: Flat, onlyTwo = false): 0 | 1 | 2 => {
    t.p = [at[0], y, at[1]];
    // Its middle on the players' side of the line (layout.ts, LINE).
    const pastLine = hyp2(at[0], at[1]) < LINE.radius;
    if (onlyTwo && pastLine) return 0;
    const outline = footprintOf(t);
    const onFixed = (): boolean => {
      for (let n = 0; n < fixed.length; n++) if (near(at, fixedFrom + 3 * n, REST_CLEAR_M) && gapBetween(outline, fixed[n]!.poly) < REST_CLEAR_M) return true;
      return false;
    };
    if (onlyTwo && onFixed()) return 0;
    if (hyp2(at[0], at[1]) + mine > TABLE.feltRadius - REST_CLEAR_M - 1e-6) for (const c of outline) if (hyp2(c[0], c[1]) > TABLE.feltRadius - REST_CLEAR_M) return 0;
    if (near(at, fromFrom, MADE.besideM) && gapBetween(outline, fromOutline) < MADE.besideM - 1e-9) return 0;
    for (let n = 0; n < others.length; n++) if (near(at, 3 * n, REST_CLEAR_M) && gapBetween(outline, others[n]!) < REST_CLEAR_M) return 0;
    if (pastLine || (!onlyTwo && onFixed())) return 1;
    return 2;
  };
  if (clearAt(wanted) === 2) return wanted;
  let best: Flat | null = null;
  let bestFar = Infinity;
  let second: Flat | null = null;
  let secondFar = Infinity;
  const sides: [number, number, number][] = [[off[0], off[2], farEnd], [-off[0], -off[2], farEnd], [off[2], -off[0], farSide], [-off[2], off[0], farSide]];
  for (let row = 0; row < MADE.rowsMost; row++) {
    for (const [dx, dz, far] of sides) {
      const out = far + row * 2 * MADE.stepM;
      for (let k = -MADE.slidesMost; k <= MADE.slidesMost; k++) {
        const slide = k * MADE.stepM;
        const at: Flat = [from.p[0] + dx * out + dz * slide, from.p[2] + dz * out - dx * slide];
        const d = hyp2(at[0] - wanted[0], at[1] - wanted[1]);
        if (d >= bestFar - 1e-9) continue;
        const clear = clearAt(at, d >= secondFar - 1e-9);
        if (clear === 2) {
          best = at;
          bestFar = d;
        } else if (clear === 1 && d < secondFar - 1e-9) {
          second = at;
          secondFar = d;
        }
      }
    }
  }
  const at = best ?? second ?? wanted;
  t.p = [at[0], y, at[1]];
  return at;
};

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
  const out: Thing[] = [];
  for (let n = 0; n < count; n++) {
    const step = count === 1 ? 0 : ((n + 0.5) / count - 0.5) * size[axis];
    const at: Vec3 = [from.p[0] + along[0] * step, from.p[1] + along[1] * step + n * kind.size[1], from.p[2] + along[2] * step];
    const t = makeThing(things, row.kind, at, { id: ids[n], q: landingQ(Number.isFinite(yaw) ? yaw : 0), owner: "You", where: "air", data: { made: row.id, from: row.from } });
    if (!usedUp) {
      // Clear of it by their outlines seen from above, and by the rounds the things push apart by.
      const ownHalf = Math.max(kind.size[0], kind.size[2]) / 2;
      const round = kind.flat ? 0 : radiusOf(from) + radiusOf(t);
      const far = Math.max(size[axis] / 2 + ownHalf, round) + MADE.besideM;
      const farSide = Math.max((axis === 0 ? size[2] : size[0]) / 2 + ownHalf, round) + MADE.besideM;
      const row2 = (n - (count - 1) / 2) * (Math.min(kind.size[0], kind.size[2]) + MADE.besideM);
      clearBeside(things, t, from, [from.p[0] + off[0] * far + off[2] * row2, from.p[2] + off[2] * far - off[0] * row2], off, far, farSide);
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
 * `firstClear`), or the floor. A function of the things of this tick and of nothing else: nothing is kept
 * from one tick to the next, so a world cut at any tick and played on lands the same. `tried` is how many
 * places of the list were looked at: never more than `config.table.serve.placesTriedMost`.
 */
export const orderChoice = (list: readonly Thing[], item: string): { landing: Landing; tried: number } | null => {
  const kind = orderKind(item);
  if (!kind) return null;
  const choice = firstClear(list, kind, servePlacesOf(item), (at) => serveStart(kind, serveSide(at[0])));
  return { landing: choice.landing ?? floorLanding(kind, list), tried: choice.tried };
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
export const serveOrder = (things: ThingsSlice, uid: string, item: string, since: number, tick: number, clock: ClockNumbers): Thing[] => {
  const row = BOUGHT[item];
  const group = orderKind(item);
  if (!row || !group) return [];
  const kind = kindOf(row.kind);
  const end = Math.max(tick + SERVE.leastTicks, (Number.isFinite(since) ? since : tick) + slideTicksOf(clock));
  const total = end - tick;
  const made: Thing[] = [];
  const ids = boughtIds(uid, row.count);
  // The whole order leaves Sal from one place, in the hand on the side its place is on.
  const whole = orderChoice(things.list, item)!.landing;
  const found = landingsOf(item, whole);
  const start = serveStart(group, serveSide(whole.at[0]));
  for (let n = 0; n < ids.length; n++) {
    const id = ids[n];
    const landing: Landing = found[n];
    const q = landingQ(landing.yaw);
    const step = memberStep(item, n, landing.yaw);
    const data: Thing["data"] = { bought: uid, item, orderN: n, orderOf: ids.length, stepX: step[0], stepZ: step[1] };
    if (row.kind in SERVE.fill) data.fill = SERVE.fill[row.kind];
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

/** One tick of the bought things: what the shop sent away is taken away, and a serve that has begun to slide is made. */
export const stepBought = (world: World, tick: number, clock: ClockNumbers): void => {
  const things = world.things;
  const feed: ShopFeed = world.shop;
  if (!feed) return;
  // What a use made, and whether what it came out of is used up on this same tick.
  const made = Array.isArray(feed.made) ? feed.made : [];
  const gone: readonly string[] = Array.isArray(feed.gone) ? feed.gone : [];
  const usedUp: readonly string[] = Array.isArray(feed.usedUp) ? feed.usedUp : NONE;
  for (const row of made) makeMade(things, row, Boolean(row) && gone.includes(row.from));
  for (const uid of gone) {
    for (const t of things.list) {
      // `gone` names an order (every thing of it goes) or a row of `made` (every thing it made goes).
      if (!t || (t.data?.bought !== uid && t.data?.made !== uid) || t.where === "away") continue;
      // A thing in a hand is never taken out of it: the shop's rule sends away only what is out of view.
      // But what a use was made out of on this tick is used up, in a hand or not (a roll of quarters cracked),
      // and so is a thing the shop names in `usedUp` on this tick (a launched rocket: nothing is made of it).
      if (t.heldBy !== null) {
        if (!made.some((row) => row && row.from === t.id) && !usedUp.includes(t.id)) continue;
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
  // No serve, a serve of nothing on the menu, or its things made already: nothing to do.
  if (!serve || !row || things.list.some((t) => t && (t.id === serve.uid || t.data?.bought === serve.uid))) return;
  // Nothing is done, and nothing is kept, on the ticks before the slide (ruling B371, 4): the place is
  // chosen on the tick the slide starts, from the world of that tick.
  if (serve.phase !== "sliding") return;
  serveOrder(things, serve.uid, serve.item, serve.since, tick, clock);
};
