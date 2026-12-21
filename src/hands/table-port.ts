// THE REAL TABLE BEHIND THE HANDS' PORT: src/scenes/table's own functions over world.things, fitted to
// TablePort (src/hands/port.ts) in this one place. Nothing here writes a thing.
//
// Two conventions meet here.
//   1. The player's five cards. The table has 52 card things and a name, FAN_ID, for the player's row
//      taken up as one fan; the hands hold "the fan" as one flat thing whose face is its +y and whose
//      cards stand out along its -z. `fanThing` and `holdOf` turn one into the other.
//   2. Where a held thing is. The hands own the grips: world.hands.more[side].thing is where the grip
//      puts the thing. The table (Dec 2, 2026) carries a held thing at a stand-in point in front of
//      the wrist instead (queries.ts, HAND.gripOffset), "until the hands give the grip point of each
//      grip". `tableGripOf` is that grip point, in the table's own terms; `tableFollowingHands` makes
//      the table's system use it without a change to the table's files. The table's own line for it:
//      in src/scenes/table/index.ts, `const grip = tableGripOf(world, side) ?? gripPoseOf(hand.wrist)`.
import { clockNumbers, config } from "../core/config";
import type { HandSide, Pose, Quat, System, Thing, Vec3, World } from "../core/world";
import { HAND_SIDES } from "../core/world";
// Only what src/scenes/table/index.ts exports is read here.
import { FAN as TABLE_FAN, FAN_ID, FAN_PLATE_BELOW_MIDDLES_M, HAND as TABLE_HAND, LINE, ROOM, ROWS, TABLE, eyesOf, faceOf, gripPointOf, gripPoseOf, halfOf, isBrokenRoll, isFlat, isFree, isMoney, isPastLineOf, kindOf, moneySpotOf, radiusOf, spotOf, stacksWorth } from "../scenes/table";
import * as table from "../scenes/table";
import { fanAimIn } from "../scenes/table/fanhold";
import { carriedGlassOf } from "../scenes/table/glasshold";
import { rocketMouth } from "../scenes/table/rocket-bottle";
import { glassArms } from "./glass-arms";
import { WRAP_GRIPS } from "./grips";
import { notYetThere } from "../scenes/table/notyet";
import { isLeavingPrice } from "../scenes/table/owed";
import { workingEnd } from "../shop/things";
import { PRINT_PICTURE } from "../shop/printpicture";
import { HEAD_BALL_MEN, HEAD_BALL_R, HEAD_GATE_LEAN, HEAD_GATE_M, readHeadDrawn, type HeadRead } from "./head-ball";
import { CARD_HEIGHT_M, CARD_WIDTH_M, cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../shop/touch";
import { hitTestHouseCardUv } from "../shop/card";
import { timing as roomTiming } from "../scenes/room/layout";
import { CHAIN_THING, lampPlaces } from "../scenes/room/room";
import { add, dist, qAxis, qMul, rot, scale, sub } from "./math";
import { isSightPlate } from "./port";
import type { PastTheLine, PlayerCard, Solid, TableLayout, TablePort, ThingShape, Upright } from "./port";
import { moreOf } from "./system";
import { exposedPrint } from "./print-pile";
import { exposedStack, pileFloor, type LainAt } from "./stack-pile";

/** The hands' fan thing lies this far below the middles of its cards (as in the hands' own fake table). */
const FAN_OUT_M = FAN_PLATE_BELOW_MIDDLES_M;
/** The stand-in size of the fan as the hand grips it: the same numbers the grips were tested with. */
/** Half the long side of a card (the table's own number for the kind). */
const CARD_HALF_LONG_M = kindOf("card").size[2] / 2;
const FAN_SIZE = { radius: 0.06, halfHeight: 0.002 } as const;
/** The most ticks a thing let go is played ahead for restOf (10 s: no slide or toss on the table lasts as long). */
const REST_MOST_TICKS = 600;
/** From the table's frame of a held fan (z the faces' way, y up the cards) to the hands' fan thing (y the face, -z up the cards), and back. */
const TO_THING: Quat = qAxis([1, 0, 0], Math.PI / 2);
const TO_HOLD: Quat = qAxis([1, 0, 0], -Math.PI / 2);

/** The opening of the bowl of peanuts, metres: the table's own numbers (peanut.ts, PEANUT.inBowlM and overBowlM; the bowl's radius is 0.064). */
const OPENING = { inM: 0.06, overM: 0.04 } as const;

const side = (t: Thing): HandSide | null => (t.heldBy === "left" || t.heldBy === "right" ? t.heldBy : null);
const mine = (t: Thing) => t.kind === "card" && t.data.seat === "You" && !table.dealersPile(t);
/**
 * WHAT THE PORT THROWS AWAY (ruling B2090, 3; the row tests/hands.table-port-alloc.test.ts). MEASURED with the page's
 * garbage harness on a merge with next20, night.first seed 2, 7,200 ticks: 82.45 and 85.90 MB in two reads were made
 * under this file, 33.0 MB of it by pastTheLine, 30.1 MB by solids, 18.1 MB by playerCards and 2.5 MB by layout, all
 * of them asked on every tick (moves.ts and system.ts). What was thrown away: an array of all 52 cards and two more
 * arrays to find his five, twice a tick; a card's whole answer for each of his five to keep those past the line; two
 * numbers in an array for every question of the line; and the men's bodies and the table's sizes, written out anew
 * each time though they do not move; and the table's question of the line, which makes numbers on the heap, asked
 * for every thing of his that lay asleep. By the row's own count the file made 90.14 and 89.05 MB before and makes
 * 2.85 to 3.09 MB now. The answers are the same as before, value for value (the same row).
 */
/** His cards by place: one pass over the things and no array but the answer's. A later thing of the same place stands after an earlier one, as a stable sort leaves them. */
const playersCards = (world: Readonly<World>): Thing[] => {
  const out: Thing[] = [];
  const list = world.things.list;
  // (by number and not `for … of`: before the engine has made the loop fast, each turn of `of` makes an object)
  for (let n = 0; n < list.length; n++) {
    const t = list[n];
    if (!mine(t)) continue;
    const place = Number(t.data.slot);
    let at = out.length;
    while (at > 0 && Number(out[at - 1].data.slot) > place) at--;
    out.push(t);
    for (let i = out.length - 1; i > at; i--) out[i] = out[i - 1];
    out[at] = t;
  }
  return out;
};
const lyingRow = (world: Readonly<World>) => playersCards(world).filter((t) => spotOf(t) === "row" && !t.data.path && t.heldBy === null);
const heldFan = (world: Readonly<World>) => playersCards(world).filter((t) => spotOf(t) === "fan" && side(t) !== null);
const lies = (t: Thing) => t.where === "table" && t.heldBy === null && !t.data.path;
// B8974: staked keys belong to the pot, including during a tied hand's re-deal.
// The win gives them back where they lie. A loose set is never locked by location.
const stakedKeys = (world: Readonly<World>, t: Thing) => t.kind === "keys" && world.game.view?.player?.hasKeys === false;
// Hands run before stepBought. A coin already gathered will leave on this
// step, even though it is still drawn on the felt. A cleanup request is
// different: it must still yield to a new grip, a scoop or a turn of the head.
const gatheredQuarter = (world: Readonly<World>, t: Thing): boolean =>
  t.kind === "quarter" && t.heldBy === null &&
  Array.isArray(world.shop.usedUp) && world.shop.usedUp.includes(t.id) &&
  !(Array.isArray(world.shop.retireQuarters) && world.shop.retireQuarters.includes(t.id)) &&
  (typeof t.data?.made === "string" || typeof t.data?.bought === "string");
// A named bet can use the last stack even while the inactive hand is latched
// around it. The table already processed that grip, then took the money. Invalidate
// only the old receipt, not the piece: a NEW grab of the pot must still trigger B9.
// On a new grip the hands ask for a shape before the table has seen the grip.
// A single card pinched from the fan can also be reclaimed by a draw, show
// or fold. Its flight is still visible, but the old pinch must open.
const reclaimedHold = (world: Readonly<World>, t: Thing) => (isMoney(t) || (t.kind === "card" && t.data.path === true)) && t.heldBy === null && (
  (world.hands.left.holds === t.id && world.things.handWas.left.holds === t.id) ||
  (world.hands.right.holds === t.id && world.things.handWas.right.holds === t.id)
);
/**
 * Is this thing past the player's line? The table is asked once for a place: its question makes numbers on the heap
 * each time (it takes a square root by Math.hypot), and a thing that lies asleep was asked on every tick. The answer
 * is kept by the thing, with the place and the line it was asked for, and asked again when either differs. The two
 * numbers the table's question takes are kept here and written over: the table reads them and keeps nothing.
 */
const AT: [number, number] = [0.5, 0.5];
const asked = new WeakMap<Thing, { x: number; z: number; line: number; past: boolean }>();
const pastLine = (t: Thing): boolean => {
  const x = t.p[0];
  const z = t.p[2];
  const was = asked.get(t);
  if (was !== undefined && was.x === x && was.z === z && was.line === LINE.radius) return was.past;
  AT[0] = x;
  AT[1] = z;
  const past = isPastLineOf("You", AT);
  if (was === undefined) asked.set(t, { x, z, line: LINE.radius, past });
  else {
    was.x = x;
    was.z = z;
    was.line = LINE.radius;
    was.past = past;
  }
  return past;
};
/** His money in his pile: what the table's moneyOf(things, "You") keeps, asked of one thing. */
const inHisPile = (t: Thing): boolean => isMoney(t) && t.owner === "You" && moneySpotOf(t) === "pile";
/** A motionless prop on our side can stay awake due to sub-nanometre contact between props. */
const busyThing = (t: Thing): boolean => {
  if (t.heldBy === "left" || t.heldBy === "right" || t.where === "air" || t.data.path === true) return true;
  if (t.where !== "table" || t.asleep) return false;
  return Math.hypot(t.v[0], t.v[1], t.v[2]) > 1e-4 || Math.hypot(t.w[0], t.w[1], t.w[2]) > 1e-3 ||
    Number(t.data.rest ?? 0) < 1 || pastLine(t);
};
/** Sets a card's answer into a list kept by place. */
const setIn = (out: PlayerCard[], card: PlayerCard): void => {
  let at = out.length;
  while (at > 0 && out[at - 1].place > card.place) at--;
  out.push(card);
  for (let i = out.length - 1; i > at; i--) out[i] = out[i - 1];
  out[at] = card;
};
/** The men's names and the radius of each man's head's ball: src/hands/head-ball.ts. */
const MEN_NAMES = HEAD_BALL_MEN;
const HEAD_R = HEAD_BALL_R;
const deepFrozen = <T>(x: T): T => {
  if (typeof x === "object" && x !== null && !Object.isFrozen(x)) {
    Object.freeze(x);
    for (const v of Object.values(x)) deepFrozen(v);
  }
  return x;
};
/** The table's slide played backward (letgo.ts, slideBack), where the table in this tree has it. */
type SlideBackCall = (things: World["things"], t: Thing, to: [number, number], round?: boolean) => { ticks: number; ends: [number, number]; arrives: boolean; stoppedBy: string; shortM: number } | null;
const tableSlideBack = (table as unknown as { slideBack?: SlideBackCall }).slideBack;
/** The table's own play ahead of a let-go (src/scenes/table/ahead.ts, restOfLetGo), where the table in this tree has it (the lead's B1408, 3). */
type RestOfLetGoCall = (things: World["things"], id: string, from: Vec3, v: Vec3, tick?: number) => { at: Vec3; flew: boolean; ticks: number; atRest: boolean; where: string } | null;
const tableRestOfLetGo = (table as unknown as { restOfLetGo?: RestOfLetGoCall }).restOfLetGo;
/** The table's nearest free place for a thing laid down (its call freePlaceNear, the lead's B1545, 3), where the table in this tree has it. */
type FreePlaceNearCall = (things: World["things"], id: string, at: [number, number]) => [number, number] | null;
const tableFreePlaceNear = (table as unknown as { freePlaceNear?: FreePlaceNearCall }).freePlaceNear;

/** The table's hold of a fan or of a single card, from where the hands' grip has the thing. */
const holdOf = (thing: Pose, up: number): Pose => ({ p: add(thing.p, rot(thing.q, [0, 0, up])), q: qMul(thing.q, TO_HOLD) });
/** The hands' fan thing from the table's hold of the fan. */
const fanThing = (hold: Pose): Pose => {
  const q = qMul(hold.q, TO_THING);
  return { p: add(hold.p, rot(q, [0, 0, FAN_OUT_M - TABLE_FAN.pivotM])), q };
};

/** Where the table is to hold what this hand holds, by the hand's grip: the pose the table's carry() takes. Null: the hand holds nothing. */
export const tableGripOf = (world: Readonly<World>, hand: HandSide): Pose | null => {
  const holds = world.hands[hand].holds;
  const thing = moreOf(world)[hand]?.thing;
  if (holds === null || !thing) return null;
  if (holds === FAN_ID) return holdOf(thing, TABLE_FAN.pivotM - FAN_OUT_M);
  const t = world.things.list.find((x) => x.id === holds);
  if (t?.kind === "card") return holdOf(thing, TABLE_FAN.pivotM);
  return thing;
};

/**
 * The table's system, carrying what a hand holds where the hand's grip has it. For each hand that holds
 * (or lets go this tick) the wrist the table reads is set, for the length of the table's own step, to the
 * wrist whose stand-in grip point is the hands' grip; then it is put back. On the tick a hand lets go the
 * table throws the thing with the speed the real hand had (world.hands.more[side].v).
 *
 * NOT NEEDED from the table of agent/scenes-table 7474a82 on: its own step reads
 * world.hands.more[side].thing, .v and .w. Kept one round for a caller that still wraps; the bench and the
 * tests step the table's system as it is.
 */
export const tableFollowingHands = (table: System): System => ({
  ...table,
  step(world, inputs, tick, ctx) {
    const real: Record<HandSide, Pose> = { left: world.hands.left.wrist, right: world.hands.right.wrist };
    const moved: HandSide[] = [];
    for (const hand of HAND_SIDES) {
      const grip = tableGripOf(world, hand);
      const was = world.things.handWas[hand];
      if (grip) world.hands[hand].wrist = { p: sub(grip.p, rot(grip.q, TABLE_HAND.gripOffset)), q: grip.q };
      else if (was.holds !== null) {
        const at = add(was.p, scale(moreOf(world)[hand].v, 1 / ctx.clock.tickHz));
        world.hands[hand].wrist = { p: sub(at, rot(real[hand].q, TABLE_HAND.gripOffset)), q: real[hand].q };
        moved.push(hand);
      }
    }
    table.step?.(world, inputs, tick, ctx);
    for (const hand of HAND_SIDES) world.hands[hand].wrist = real[hand];
    // the empty hand is where it really is again: no knock and no push is read from the step between the two
    for (const hand of moved) world.things.handWas[hand] = { p: gripPointOf(real[hand]), holds: null };
  },
});

/**
 * The turn from one card to the next in the player's own fan as the table draws it (rulings B1271, 1 and B1286, 6):
 * the table's `fanStepOf("You")` from its commit f9dd156c on, and a man's step on a table that has no such name yet.
 * The fan's hold is chosen by it (grips.ts, fanHold). The lookup goes when f9dd156c is on main.
 */
export const PLAYER_FAN_STEP: number = (table as unknown as { fanStepOf?: (seat: string) => number }).fanStepOf?.("You") ?? TABLE_FAN.step;

// In grip coordinates. The same card poses, order and thickness the table uses on the following step.
// A fan only changes its local outline when the other hand takes a card out of it.
const outlines = new Map<number, readonly Vec3[]>();
const fanCorners = (count: number): readonly Vec3[] => {
  const cached = outlines.get(count);
  if (cached) return cached;
  const hold = holdOf({ p: [0, 0, 0], q: [0, 0, 0, 1] }, TABLE_FAN.pivotM - FAN_OUT_M);
  const [w, h, l] = kindOf("card").size;
  const points: Vec3[] = [];
  for (let i = 0; i < count; i++) {
    const c = table.fanCardPose(hold, i, count, PLAYER_FAN_STEP);
    for (const x of [-w / 2, w / 2]) for (const y of [-h / 2, h / 2]) for (const z of [-l / 2, l / 2]) {
      points.push(add(c.p, rot(c.q, [x, y, z])));
    }
  }
  outlines.set(count, points);
  return points;
};

/** Read the true dimensions of non-square things without changing how the hand grips them. */
const nonFlatSizeOf = (t: Thing): Pick<ThingShape, "boxHalf" | "rollHalf"> => {
  const k = kindOf(t.kind);
  if (t.kind === "roll") return { rollHalf: [k.size[0] / 2, k.size[2] / 2] };
  return !k.flat && k.shape === "box" && k.size[0] !== k.size[2] ? { boxHalf: [k.size[0] / 2, k.size[1] / 2, k.size[2] / 2] } : {};
};

// B9759: at the seam between two stacks the nearer centre can be underneath.
// The left pinch at 11017 was 18.956 mm from pot #11 and 18.993 mm from #8
// resting directly on it. Resolve only the winning pile, not the distance
// order of the other things. Keep all ids available to an explicitly named grip.
const exposedFirst = (world: Readonly<World>, hand: HandSide, point: Vec3, near: ThingShape[], lain?: (s: ThingShape) => LainAt | undefined): ThingShape[] => {
  const base = near[0];
  if (!base || near.length < 2) return near;
  if (base.kind === "print" && point[1] >= base.p[1] - base.halfHeight) {
    // A pinch can close partway into a stack of half-millimetre sheets.
    // Use its vertical projection only when the wrist is above the paper.
    const from: Vec3 = [point[0], world.hands[hand].wrist.p[1], point[2]];
    const print = exposedPrint(base, near, from, [0, -1, 0], s =>
      (s.owner === "You" || s.owner === null) && world.things.list.some(t => t.id === s.id && lies(t) && t.asleep));
    if (print !== base) near.unshift(...near.splice(near.indexOf(print), 1));
    return near;
  }
  if (base.kind !== "stack") return near;
  // B10380 (Dec 17, 2026): the stack the pinch comes down on, by the stacks' own outlines as they are turned and
  // by what rests on what (stack-pile.ts), not by a 17 mm column about the lower stack's middle (B10187: there the
  // closing hand had shifted a resting stack 11.83 to 16.05 mm; MEASURED since, the table's pile rule lays a stack
  // on another up to 67 mm off along its long side and 31.5 mm along its short, and from 17 mm on the reach
  // offered the stack under it). The pinch's point is carried straight down from the wrist's height, as for the
  // photographs above. B10419: a hand that comes from above sinks its pinch into a pile as easily as it stops on
  // it (MEASURED, a controller in the night: asked 5.8 mm under the top of the stack under the upper, 11.8 mm
  // under the pile's top, the wrist 29.6 mm over the point; it took the stack from under), so a point anywhere
  // in the pile, down to the underside of the lowest stack the reached one rests on, takes the top over it. A
  // point under the whole pile, a wrist not over the tops, a point beside the outlines, a stack that moves or
  // is a man's keep the reach's own order, and nothing is read from the things' names.
  if (point[1] < pileFloor(base, near)) return near;
  const from: Vec3 = [point[0], world.hands[hand].wrist.p[1], point[2]];
  // B10440, B10483: a stack this same hand's flat shoved on its way down is asked by the outline it had before
  // the shove as well (`lain`, the port's own memory below; stack-pile.ts).
  const top = exposedStack(base, near, from, [0, -1, 0], s =>
    (s.owner === "You" || s.owner === null) && world.things.list.some(t => t.id === s.id && lies(t) && t.asleep), lain);
  if (top !== base) {
    near.splice(near.indexOf(top), 1);
    near.unshift(top);
  }
  return near;
};

/**
 * THE FURNITURE BY THE PLAYER'S CHAIR (the lead's B9891, B9918; port.ts, Upright), from the table's own numbers:
 * SIDE_TABLE and CRATE (layout.ts) and the chair as it is built (landing.ts, FLOOR.chairBuilt). Three numbers are
 * the build's, measured from the model and held by tests/hands.mouse-boombox-legs.test.ts with every drawn piece:
 * the crate's two lips (30 mm wide, 12 mm over its top), the seat's board (its top 10 mm over SEAT_HEIGHT_M) and
 * the chair's back (the last 43 mm of the chair, to 0.896). The back is its own solid: nothing stands over the
 * seat, or before the chair where his legs are (FLOOR.chair is not read). Made once, frozen, never written.
 */
const BUILT = { crateLipWideM: 0.03, crateLipRiseM: 0.012, seatBoardRiseM: 0.01, chairBackDeepM: 0.043, chairBackTopM: 0.896 } as const;
const FURNITURE: readonly Upright[] = Object.freeze(
  [
    { name: "side table", x0: table.SIDE_TABLE.x0, x1: table.SIDE_TABLE.x1, z0: table.SIDE_TABLE.z0, z1: table.SIDE_TABLE.z1, top: table.SIDE_TABLE.top },
    { name: "crate", x0: table.CRATE.x0, x1: table.CRATE.x1, z0: table.CRATE.z0, z1: table.CRATE.z1, top: table.CRATE.top },
    { name: "crate, far lip", x0: table.CRATE.x0, x1: table.CRATE.x0 + BUILT.crateLipWideM, z0: table.CRATE.z0, z1: table.CRATE.z1, top: table.CRATE.top + BUILT.crateLipRiseM },
    { name: "crate, near lip", x0: table.CRATE.x1 - BUILT.crateLipWideM, x1: table.CRATE.x1, z0: table.CRATE.z0, z1: table.CRATE.z1, top: table.CRATE.top + BUILT.crateLipRiseM },
    { name: "chair, seat", ...table.FLOOR.chairBuilt, top: table.SEAT_HEIGHT_M + BUILT.seatBoardRiseM },
    { name: "chair, back", x0: table.FLOOR.chairBuilt.x0, x1: table.FLOOR.chairBuilt.x1, z0: table.FLOOR.chairBuilt.z1 - BUILT.chairBackDeepM, z1: table.FLOOR.chairBuilt.z1, top: BUILT.chairBackTopM },
  ].map((one) => Object.freeze(one)),
);
export const realTablePort = (): TablePort => {
  const noPlates: readonly ThingShape[] = Object.freeze([]);
  const shapeOf = (t: Thing): ThingShape => ({ id: t.id, kind: t.kind, p: t.p, q: t.q, radius: radiusOf(t), halfHeight: isFlat(t) ? Math.min(halfOf(t), 0.004) : halfOf(t), ...(isFlat(t) ? { flatHalf: [kindOf(t.kind).size[0] / 2, kindOf(t.kind).size[2] / 2] as [number, number] } : {}), ...(t.kind === "card" ? { halfLength: CARD_HALF_LONG_M } : {}), ...nonFlatSizeOf(t), flat: isFlat(t), where: t.where, owner: t.owner });
  // One pose per glass. Its rest is not a second target while he sips.
  const seenShapeOf = (world: Readonly<World>, t: Thing): ThingShape => {
    const carried = t.kind === "glass" ? carriedGlassOf(world, t, world.tick) : null;
    return carried ? { ...shapeOf(t), p: carried.p, q: carried.q } : shapeOf(t);
  };
  const fanShape = (world: Readonly<World>): ThingShape | null => {
    const held = heldFan(world);
    if (held.length > 0) {
      const hand = side(held[0])!;
      const thing = world.hands[hand].holds === FAN_ID ? moreOf(world)[hand]?.thing : null;
      const pose = thing ?? fanThing(gripPoseOf(world.hands[hand].wrist));
      return { id: FAN_ID, kind: "fan", p: pose.p, q: pose.q, ...FAN_SIZE, flat: true, where: "hand", count: held.length, step: PLAYER_FAN_STEP, floorCorners: fanCorners(held.length) };
    }
    const row = lyingRow(world);
    // the row is taken up when every card dealt to him has landed
    if (row.length === 0 || playersCards(world).some((t) => t.data.path)) return null;
    const q = row[Math.floor(row.length / 2)].q;
    const mid: Vec3 = [0, 0, 0];
    for (const t of row) for (let a = 0; a < 3; a++) mid[a] += t.p[a] / row.length;
    return { id: FAN_ID, kind: "fan", p: add(mid, rot(q, [0, 0, FAN_OUT_M])), q, ...FAN_SIZE, flat: true, where: "table", count: row.length, step: PLAYER_FAN_STEP, floorCorners: fanCorners(row.length) };
  };
  const cardOf = (t: Thing): PlayerCard => ({
    id: t.id,
    place: Number(t.data.slot),
    faceUp: t.data.faceUp === true,
    faceNormal: faceOf(t),
    heldBy: side(t),
    inFan: spotOf(t) === "fan" || spotOf(t) === "row",
    onFelt: lies(t),
    pastLine: pastLine(t),
    atRest: t.asleep && !t.data.path,
  });
  // The table's sizes and the men's bodies do not move: each is written out once and handed out again, frozen, so
  // a caller that wrote into one would be stopped and not change it for the next. The five numbers of the table
  // are looked at on each call and the answer made anew if one has changed.
  let laid: TableLayout | null = null;
  let solid: Solid[] | null = null;
  // The gate of the men's heads (HEAD_GATE_M, src/hands/head-ball.ts): the men's eyes of the layout, written out once,
  // and the world and the tick of the call before, so that a head's last place is never carried from one night into
  // another or back over a night's reset.
  let eyes: Vec3[] | null = null;
  // a man out of his chair (HEAD_GATE_LEAN): the gate's second middle, and the action that opens it
  let leans: ({ action: string; at: Vec3 } | null)[] | null = null;
  let seenWorld: WeakRef<object> | null = null;
  let seenTick = 0;
  // ---- THE STACK A HAND'S OWN FLAT SHOVED ASIDE ON ITS WAY DOWN (the lead's B10440, B10483, Dec 17, 2026) ----
  // "First genuine contact wins during one uninterrupted downward close." MEASURED (tests/table.award-early-pickup,
  // YC0 and YE130, a controller in the night): the open hand, trigger 0.00, still travelling in and down, shoved
  // the top stack of his pile 16.7 and 28.6 mm with its flat (queries.ts, pushWith) four and five ticks before
  // it stopped and 16 and 14 ticks before the trigger moved; the pinch then closed where the top stack had lain,
  // 4 mm beside its outline as it lay by then, and the reach gave the stack from under it.
  //
  // What is kept, per hand: where a lying stack at rest lay on the tick before this hand's flat shoved it (the
  // table's own mark of the shove on the stack, data.byX and byZ, is the place the table had this hand at:
  // things.handWas). Nothing is measured anew and no number is new. At the pinch that stack is asked by the
  // outline it had there as well as by its own (exposedFirst); it must lie at rest in the pile under the pinch
  // as the stacks lie NOW, and the hands unit measures its reach to it where it lies NOW.
  //
  // It is forgotten as soon as any of these is seen (each asking of the reach looks, once a tick, for both hands):
  // the hand is not tracked, holds or has let go a thing; the hand's grip point is higher than it was when last
  // looked at on this reach (it goes back up, B10525); the hand is no longer at the stack by the table's own shove
  // (pushWith's circle and heights); the other hand shoves it, or the mark is at the place of both hands (B10525:
  // which of them shoved it is not known); it does not lie, or is another's; the fingers close a second
  // time (the first closing took nothing); another world, or a tick before the last (a new night, a reset).
  interface Shoved extends LainAt { owner: string | null; gripY: number; closedAt: number; close: number | null }
  const lay = new Map<string, LainAt & { owner: string | null; tick: number }>();
  const shoved: Record<HandSide, Map<string, Shoved>> = { left: new Map(), right: new Map() };
  let shovedWorld: WeakRef<object> | null = null;
  let shovedTick = -1;
  const handAt = (g: Readonly<Vec3>, t: Thing): boolean => {
    const size = kindOf(t.kind).size;
    const half = halfOf(t);
    return Math.hypot(t.p[0] - g[0], t.p[2] - g[2]) <= TABLE_HAND.pushRadiusM + Math.min(size[0], size[2]) / 2
      && t.p[1] + half >= g[1] - TABLE_HAND.palmBelowM && t.p[1] - half <= g[1] + TABLE_HAND.palmBelowM;
  };
  const followShoves = (world: Readonly<World>): void => {
    const tick = world.tick;
    if (shovedWorld?.deref() !== world || tick < shovedTick) {
      shovedWorld = new WeakRef(world as object);
      lay.clear();
      shoved.left.clear();
      shoved.right.clear();
      shovedTick = -1;
    }
    if (tick === shovedTick) return;
    const more = world.hands.more;
    for (const hand of HAND_SIDES) {
      if (shoved[hand].size === 0) continue;
      const h = world.hands[hand];
      const m = more?.[hand];
      if (!m || h.tracked === false || h.holds !== null || world.things.handWas[hand].holds !== null || m.letGoAt >= shovedTick) shoved[hand].clear();
    }
    for (const t of world.things.list) {
      if (!t || t.kind !== "stack") continue;
      const bx = t.data.byX, bz = t.data.byZ;
      // (B10525: the mark at the place of BOTH hands says which of them shoved it to neither: "both". No hand is
      // chosen by the order they are read in; neither is given it, and a hand that had it loses it.)
      let by: HandSide | "both" | null = null;
      if (typeof bx === "number" && typeof bz === "number") for (const hand of HAND_SIDES) {
        const was = world.things.handWas[hand];
        if (was.holds === null && was.p[0] === bx && was.p[2] === bz) by = by === null ? hand : "both";
      }
      const l = lay.get(t.id);
      for (const hand of HAND_SIDES) {
        const g = world.things.handWas[hand].p;
        const m = more?.[hand];
        const e = shoved[hand].get(t.id);
        if (!e) {
          // first seen shoved by this hand: where it lay at rest on the tick before, if the reach was asked then
          if (by === hand && m && l && l.tick === tick - 1 && l.owner === t.owner && lies(t) && world.hands[hand].tracked !== false && world.hands[hand].holds === null)
            shoved[hand].set(t.id, { x: l.x, z: l.z, q: [l.q[0], l.q[1], l.q[2], l.q[3]], owner: t.owner, gripY: g[1], closedAt: m.closedAt, close: null });
          continue;
        }
        if (m && m.closedAt !== e.closedAt && e.close === null) e.close = m.closedAt;
        if (!m || (by !== null && by !== hand) || !lies(t) || t.owner !== e.owner || g[1] > e.gripY || !handAt(g, t) || (e.close !== null && m.closedAt !== e.close)) shoved[hand].delete(t.id);
        // (B10525: "compare to the last sampled grip height on that reach": any rise ends it, also one that stays
        // under where the shove was first seen.)
        else e.gripY = g[1];
      }
      if (by === null && lies(t) && t.asleep) {
        if (l) { l.x = t.p[0]; l.z = t.p[2]; l.q[0] = t.q[0]; l.q[1] = t.q[1]; l.q[2] = t.q[2]; l.q[3] = t.q[3]; l.owner = t.owner; l.tick = tick; }
        else lay.set(t.id, { x: t.p[0], z: t.p[2], q: [t.q[0], t.q[1], t.q[2], t.q[3]], owner: t.owner, tick });
      } else if (l) lay.delete(t.id);
    }
    shovedTick = tick;
  };
  const lainFor: Record<HandSide, (s: ThingShape) => LainAt | undefined> = { left: (s) => shoved.left.get(s.id), right: (s) => shoved.right.get(s.id) };
  const read: HeadRead = { kind: null, p: undefined, q: undefined, halfM: undefined, radiusM: NaN };
  const near = (wrist: Readonly<Vec3> | undefined, e: Readonly<Vec3>): boolean => {
    if (!wrist) return false;
    const dx = wrist[0] - e[0];
    const dy = wrist[1] - e[1];
    const dz = wrist[2] - e[2];
    return dx * dx + dy * dy + dz * dz <= HEAD_GATE_M * HEAD_GATE_M;
  };
  // A named reverse stroke and an ordinary reach must agree. A surrendered
  // roll, staked keys and money still on its way are not available to either.
  const unavailable = (world: Readonly<World>, t: Thing): boolean =>
    t.data?.broken === true || isBrokenRoll(t) || table.collectedCash(t) || stakedKeys(world, t) || notYetThere(world, t) || gatheredQuarter(world, t);
  const grabbableBy = (world: Readonly<World>, hand: HandSide | null, intent?: "aim" | "wrap"): ThingShape[] => {
    const other: HandSide | null = hand === null ? null : hand === "left" ? "right" : "left";
    const out: ThingShape[] = [];
    const fan = intent === "wrap" ? null : fanShape(world);
    if (fan && fan.where === "table") out.push(fan);
    // B9872: only a settled fifth card beside a held four is a separate target.
    // Do not expose the rest of a deal, a discarded card or a second fan.
    const view = world.game.view;
    const empty = world.hands.left.holds === FAN_ID ? "right" : world.hands.right.holds === FAN_ID ? "left" : null;
    const split = empty !== null && (hand === null || hand === empty) && world.hands[empty].holds === null &&
      fan?.where === "hand" && fan.count === 4 && view?.seats.You.inHand && !view.seats.You.folded &&
      (view.stage === "before_draw" || view.stage === "draw" || view.stage === "after_draw");
    for (const t of world.things.list) {
      // Neither the synthetic fan nor individual cards can take a whole-hand grip.
      if (intent === "wrap" && (!(t.kind in WRAP_GRIPS) || isFlat(t))) continue;
      if (mine(t) && (spotOf(t) === "row" || spotOf(t) === "fan")) {
        // a single card is pinched out of a fan the other hand holds; the row lying down is the fan above
        if (spotOf(t) === "fan" && side(t) !== null && (other === null || side(t) === other)) out.push(shapeOf(t));
        if (split && spotOf(t) === "row" && lies(t) && t.asleep && !pastLine(t)) out.push(shapeOf(t));
        continue;
      }
      if (unavailable(world, t)) continue;
      if (isFree(t) || (t.data.path && t.where === "air")) {
        if (!table.reservedForDealer(world.things, t)) out.push(seenShapeOf(world, t));
        else if (intent === "aim") out.push({ ...seenShapeOf(world, t), reserved: true });
      }
    }
    return out;
  };
  const nearby = (world: Readonly<World>, point: Vec3, reach: number, hand: HandSide, intent?: "aim" | "wrap") => {
    followShoves(world);
    return exposedFirst(world, hand, point, grabbableBy(world, hand, intent)
      .map((s) => ({ s, d: dist(point, s.p) - s.radius }))
      .filter((x) => x.d <= reach)
      .sort((a, b) => a.d - b.d || b.s.p[1] - a.s.p[1] || (a.s.id < b.s.id ? -1 : 1))
      .map((x) => x.s), lainFor[hand]);
  };
  const port: TablePort = {
    layout: (): TableLayout => {
      if (laid === null || laid.feltY !== TABLE.feltY || laid.tableRadius !== TABLE.radius || laid.lineRadius !== LINE.radius || laid.feltRadius !== TABLE.feltRadius || laid.railRise !== TABLE.railRise)
        laid = deepFrozen<TableLayout>({
          feltY: TABLE.feltY, tableRadius: TABLE.radius, lineRadius: LINE.radius, feltRadius: TABLE.feltRadius, railRise: TABLE.railRise,
          knock: { nearM: table.KNOCK.nearM, minSpeed: table.KNOCK.minSpeed },
          menEyes: { Sal: eyesOf("Sal"), Vince: eyesOf("Vince"), Donnie: eyesOf("Donnie") },
        });
      return laid;
    },
    shape: (world, id) => {
      if (id === FAN_ID) return fanShape(world);
      const t = world.things.list.find((x) => x.id === id);
      // A roll the game has broken is no hand's to keep once the table has taken its hold: a hand that still says
      // it holds it then lets it go on its next step, no ghost in the hand while the roll goes to the dealer
      // (isBrokenRoll; the lead's B8733, B8758). While the table still has it held by the player (the lead's B8953
      // and B8958, Dec 16, 2026: "no detaching cash from someone still holding it"; rollways.ts, handOffHeldRolls)
      // the hand keeps it: it leaves that hand by the dealer's hand at it or by the player's own let go.
      return t && t.data?.broken !== true && t.where !== "away" && t.where !== "man" && (!isBrokenRoll(t) || t.heldBy !== null) && !stakedKeys(world, t) && !reclaimedHold(world, t) && !gatheredQuarter(world, t) ? seenShapeOf(world, t) : null;
    },
    near: nearby,
    nearWrapped(world, point, reach, hand) {
      if (this !== port || this.near !== nearby) return undefined;
      return nearby(world, point, reach, hand, "wrap");
    },
    all: (world, intent) => grabbableBy(world, null, intent),
    settledOnTable: (world, id) => world.things.list.some(t => t.id === id && t.asleep && lies(t)),
    settledDice(world) {
      // A spread port may supply different shapes or a different definition of rest.
      if (this !== port || this.all !== all || this.settledOnTable !== settledOnTable) return undefined;
      const dice: ThingShape[] = [];
      for (const t of world.things.list) {
        // Only the free branch of grabbableBy can contribute a table die.
        // Keep the ID lookup (not t.asleep), list order and aim's reservation marker.
        if (t.kind !== "die" || t.where !== "table" || unavailable(world, t) || !isFree(t) ||
            !settledOnTable!(world, t.id)) continue;
        const shape = seenShapeOf(world, t);
        dice.push(table.reservedForDealer(world.things, t) ? { ...shape, reserved: true } : shape);
      }
      return dice;
    },
    airbornePlates: (world) => {
      // Same eligibility as all("aim") for these kinds, including reserved paths.
      let plates: ThingShape[] | undefined;
      const list = world.things.list;
      for (let i = 0; i < list.length; i++) {
        const t = list[i];
        if (t.where !== "air" || !isSightPlate(t.kind) || unavailable(world, t)) continue;
        if (isFree(t) || t.data.path) (plates ??= []).push(shapeOf(t));
      }
      return plates ?? noPlates;
    },
    theirs: (world) => {
      const out: ThingShape[] = [];
      // A card of a man's fan stands where it is drawn in his hand (src/scenes/table/fanhold.ts, the lead's B8309):
      // the place the table measures a closing from, so the pointer and the hand go to the card that is seen.
      const aim = fanAimIn(world, world.tick);
      for (const t of world.things.list) {
        if (!(t.where === "man" && t.owner !== "You" && Number.isFinite(t.p[0] + t.p[1] + t.p[2]))) continue;
        const drawn = aim(t);
        out.push(drawn ? { ...shapeOf(t), p: drawn } : shapeOf(t));
      }
      return out;
    },
    pulls: (world) => {
      const room = (world as { room?: World["room"] }).room;
      if (!room?.lamp) return [];
      const T = roomTiming.lamp;
      return [{ id: CHAIN_THING, p: lampPlaces(room).handle, grabM: T.grabM, pinchOn: T.pinchOn, pullM: T.pullM, pinchOff: T.pinchOff, maxPullM: T.maxPullM, heldBy: room.lamp.chainHeldBy ?? null }];
    },
    pastTheLine: (world): PastTheLine => {
      const money: PastTheLine["money"] = [];
      const cards: PlayerCard[] = [];
      let keys = false;
      const list = world.things.list;
      for (let n = 0; n < list.length; n++) {
        const t = list[n];
        // what lies asleep past his line; a card of his is answered for only when it is one of them
        const his = inHisPile(t);
        if (!his && t.kind !== "keys" && !mine(t)) continue;
        if (!lies(t) || !t.asleep || !pastLine(t)) continue;
        if (his) money.push({ id: t.id, units: stacksWorth(t) });
        else if (t.kind === "keys") keys = true;
        else if (side(t) === null) setIn(cards, cardOf(t));
      }
      return { money, cards, keys };
    },
    playerMoney: (world) => {
      const out: { id: string; units: number; pastLine: boolean; p: Vec3 }[] = [];
      const list = world.things.list;
      for (let n = 0; n < list.length; n++) {
        const t = list[n];
        if (inHisPile(t) && lies(t) && t.asleep) out.push({ id: t.id, units: stacksWorth(t), pastLine: pastLine(t), p: t.p });
      }
      return out;
    },
    playerCards: (world) => {
      const out: PlayerCard[] = [];
      const list = world.things.list;
      for (let n = 0; n < list.length; n++) if (mine(list[n])) setIn(out, cardOf(list[n]));
      return out;
    },
    keysOverLine: (world) => {
      const list = world.things.list;
      for (let n = 0; n < list.length; n++) {
        const t = list[n];
        if (t.kind === "keys" && t.heldBy === null && t.where !== "away" && t.where !== "man" && pastLine(t)) return true;
      }
      return false;
    },
    playerThingsBusy: (world, what) => {
      const list = world.things.list;
      for (let n = 0; n < list.length; n++) {
        const t = list[n];
        const is = what === "money" ? isMoney(t) && t.owner === "You" : what === "cards" ? mine(t) : t.kind === "keys";
        if (is && busyThing(t) && !(what === "money" && isLeavingPrice(world, t))) return true;
      }
      return false;
    },
    onlyDealerChangeMoving: (world) => {
      let exchange: number | undefined;
      let returning = false, withdrawing = false;
      for (const t of world.things.list) {
        if (t.owner !== "You" || !isMoney(t) || !busyThing(t) || isLeavingPrice(world, t)) continue;
        const d = t.data;
        // The spent roll may still be on its way out when the next turn opens.
        // It must belong to this very change, never to another payment or a missed handoff.
        if (t.heldBy !== null || d.path !== true || d.mvSeat !== config.game.dealer ||
            typeof d.brokeAt !== "number" || !Number.isFinite(d.brokeAt) ||
            d.homeN !== undefined || d.goN !== undefined || d.takeSince !== undefined ||
            d.handOff !== undefined || d.handOffMissed !== undefined || d.mvHold !== undefined || d.mvAgain === true) return false;
        exchange ??= d.brokeAt;
        if (exchange !== d.brokeAt) return false;
        if (isBrokenRoll(t)) {
          if (withdrawing || (t.where !== "table" && t.where !== "air") ||
              d.mvKind !== "roll_in" || d.pathThen !== "away") return false;
          withdrawing = true;
          continue;
        }
        if (t.kind !== "stack" || !inHisPile(t) || (t.where !== "man" && t.where !== "air") ||
            d.mvFromHand !== true || d.mvKind !== "change_out" || d.pathThen === "away") return false;
        returning = true;
      }
      return returning;
    },
    // B12083. MEASURED before it (scratch T7, night.first of seed 1987 by hands, hand 7, a live night): his last stack lay
    // on the floor (tick 42174; the men bring it back from tick 42183), the call key was pressed on tick 42175 and was
    // taken, and the stack went from the floor to the pot through the air alone, 1.6 m in 77 ticks; no man had it.
    // A stack on the floor is not `busyThing` (that is the reader's, and a hand may still go for what lies there),
    // so this is asked for a KEY's payment alone, and only of the money that payment would take: the table takes
    // his loose stacks first, those that lie on it before any other (money.ts, pushToPot), and breaks a roll only
    // when he has too few loose stacks, a roll that lies on the table before any other (money.ts, breakRoll).
    keyPaymentAway: (world, stacks) => {
      let loose = 0, lying = 0, rolls = 0, rollsLying = 0;
      for (const t of world.things.list) {
        if (t.owner !== "You" || !isMoney(t) || t.data.spot !== "pile" || isBrokenRoll(t)) continue;
        // stepPaths lays a return down between input and moves. Its receipt lasts
        // just this step. Sal's ordinary change has its own stamp and may finish
        // a deferred payment; comeBack starts an unstamped path, even for a
        // stack that was once change.
        const returned = t.data.mvKind === undefined && world.things.happened.some(
          h => h.what === "landed" && h.id === t.id && h.speed === 0);
        const change = t.data.path === true && t.data.mvKind === "change_out" && t.data.mvSeat === config.game.dealer;
        const away = returned || t.where === "floor" || (t.where === "man" && !change);
        if (t.kind === "stack") { loose++; if (!away) lying++; }
        else { rolls++; if (!away) rollsLying++; }
      }
      if (lying < Math.min(stacks, loose)) return true;
      const rollsNeeded = Math.ceil(Math.max(0, stacks - loose) / (config.game.rollValue / config.game.stackValue));
      return rollsLying < Math.min(rollsNeeded, rolls);
    },
    // A throw is already read by the hands. Don't let Y commit it mid-flight,
    // or stake keys that a man is tossing back, even after he lets go.
    keyStakeAway: (world) =>
      world.things.list.some((t) => t.kind === "keys" && !stakedKeys(world, t) && t.heldBy === null &&
        (t.where === "floor" || t.where === "man" || t.where === "air")),
    // the table's own steps on a copy of its things (things.ts, stepFreeThings; queries.ts, release): nothing of the world is written
    // the table's own slide played backward: read first on a copy, straight and then round what stands between,
    // and asked of the table the way that ends nearer the place
    ...(typeof tableSlideBack === "function"
      ? {
          slideBack: (world: World, id: string, to: [number, number]) => {
            const t = world.things.list.find((x) => x.id === id);
            if (!t) return null;
            const read = (round: boolean) => {
              const copy = structuredClone(world.things);
              return tableSlideBack(copy, copy.list.find((x) => x.id === id)!, to, round);
            };
            const straight = read(false);
            if (!straight) return null;
            const round = straight.arrives ? null : read(true);
            const r = tableSlideBack(world.things, t, to, round !== null && round.ticks > 0 && round.shortM < straight.shortM - 1e-6);
            return r ? { ticks: r.ticks, ends: [r.ends[0], r.ends[1]] as [number, number], arrives: r.arrives, stoppedBy: r.stoppedBy } : null;
          },
          // the same two reads on a copy and the same choice between them, and the world left as it is
          slideBackAhead: (world: Readonly<World>, id: string, to: [number, number]) => {
            if (!world.things.list.some((x) => x.id === id)) return null;
            const read = (round: boolean) => {
              const copy = structuredClone(world.things);
              return tableSlideBack(copy, copy.list.find((x) => x.id === id)!, to, round);
            };
            const straight = read(false);
            if (!straight) return null;
            const round = straight.arrives ? null : read(true);
            const r = round !== null && round.ticks > 0 && round.shortM < straight.shortM - 1e-6 ? round : straight;
            return { ticks: r.ticks, ends: [r.ends[0], r.ends[1]] as [number, number], arrives: r.arrives };
          },
        }
      : {}),
    // the table's free place, asked of the table itself (a table without the call: left out, the hand lays the thing where the pointer stands)
    // the table's let-go takes a named place (the lead's B1908, 2), where the table in this tree says so
    ...((table as unknown as { LET_GO_TAKES_PLACE?: boolean }).LET_GO_TAKES_PLACE === true ? { letGoTakesPlace: true } : {}),
    ...(typeof tableFreePlaceNear === "function" ? { freePlace: (world: Readonly<World>, id: string, at: [number, number]) => tableFreePlaceNear(world.things as World["things"], id, at) } : {}),
    standingLayTest: (world, id) => table.standingLayTest(world.things, id),
    clearStackLay: (world, id, at, turn) => {
      const stack = world.things.list.find(t => t?.id === id);
      if (!stack || stack.kind !== "stack" || stack.owner !== "You" || stack.where !== "hand" || !stack.heldBy) return false;
      if (!at.every(Number.isFinite) || !turn.every(Number.isFinite) || Math.abs(Math.hypot(...turn) - 1) > 1e-5) return false;
      const [x, y, z] = at;
      const kind = kindOf("stack");
      const bottom = y - kind.size[1] / 2 - TABLE.feltY;
      const gap = table.REST_CLEAR_M;
      const reach = Math.hypot(...kind.size) / 2 + gap;
      const r = Math.hypot(x, z);
      if (bottom < -table.SIM.eps || bottom > gap || z <= reach || r <= LINE.radius + reach || r >= TABLE.feltRadius - reach) return false;
      // Use the same upright yaw as the table's release. A card in a row,
      // a spent prop or another player's cash need not be an aim target.
      const yaw = table.yawOf(turn);
      const band = table.shapeAt(kind, x, z, yaw);
      for (const other of world.things.list) {
        if (other === stack || other?.where === "away") continue;
        if (!other || !table.hasKind(other.kind) || other.data.path || other.where === "air" ||
            (other.where === "table" && !other.asleep) || !other.p.every(Number.isFinite) || !other.q.every(Number.isFinite)) return false;
        const { c, r: radius, poly } = table.keptOutlineOf(other).stand;
        if (!poly.length || !Number.isFinite(radius)) return false;
        if (Math.hypot(c[0] - x, c[1] - z) > reach + radius) continue;
        if (table.gapBetween(band, poly) > gap) continue;
        // The landing search uses a polygon drawn OUTSIDE a disc. For
        // this stationary descent only, a corner of that polygon can be
        // inside the margin while the entire upright cylinder is clear.
        // Measure from the true centre to the nearest point of the band
        // in its own axes. Keep the full margin and fail closed on tilt.
        const fixed = kindOf(other.kind);
        if (other.where !== "table" || other.heldBy || fixed.shape !== "disc" || fixed.size[0] !== fixed.size[2] ||
            table.tipped(other) || other.q[0] !== 0 || other.q[2] !== 0 || Math.abs(Math.hypot(...other.q) - 1) > 1e-5) return false;
        const dx = c[0] - x, dz = c[1] - z;
        const cos = Math.cos(yaw), sin = Math.sin(yaw);
        const u = Math.abs(dx * cos - dz * sin) - kind.size[0] / 2;
        const v = Math.abs(dx * sin + dz * cos) - kind.size[2] / 2;
        if (!(Math.hypot(Math.max(0, u), Math.max(0, v)) > fixed.size[0] / 2 + gap)) return false;
      }
      return true;
    },
    rocketMouth,
    boughtGlassPlace: (world, id, near, reaches) => {
      const side = world.things.list.find(t => t.id === id)?.heldBy;
      return side && table.boughtGlassPlace(world.things.list, id, near, reaches, table.headsOf(world.men),
        "felt-first", glassArms(world, side, true)) || null;
    },
    rowOfFan: (world) => {
      const held = heldFan(world);
      if (held.length === 0) return null;
      const mid: Vec3 = [0, 0, 0];
      for (const t of held) for (let a = 0; a < 3; a++) mid[a] += t.p[a] / held.length;
      return { own: [ROWS.You.at[0], ROWS.You.at[1]], mid, past: (x, z) => isPastLineOf("You", [x, z]) };
    },
    playersLying: (world, id) =>
      world.things.list.some((t) => t.id === id && lies(t) && !unavailable(world, t) && !table.cashNotForAHand(world.things, t) && (t.kind === "keys" || (isMoney(t) && t.owner === "You") || (mine(t) && spotOf(t) !== "fan"))),
    // the table's own play ahead where this tree's table has it (B1408, 3): none of the table's steps are kept here
    ...(typeof tableRestOfLetGo === "function"
      ? {
          letGoAhead: (world: Readonly<World>, id: string, from: Vec3, v: Vec3) => {
            const r = tableRestOfLetGo(world.things as World["things"], id, from, v, world.tick);
            return r ? { at: [r.at[0], r.at[1], r.at[2]] as Vec3, flew: r.flew } : null;
          },
        }
      : {}),
    restOf: (world, id, from, v, turn) => {
      if (typeof tableRestOfLetGo === "function") {
        // Forecast a placement at its planned turn. The table runs its
        // own simulation on a copy; never turn the real held thing here.
        const things = turn ? { ...world.things, list: world.things.list.map(t =>
          t?.id === id ? { ...t, q: turn } : t) } : world.things;
        const r = tableRestOfLetGo(things as World["things"], id, from, v, world.tick);
        return r ? [r.at[0], r.at[1], r.at[2]] : null;
      }
      // a tree whose table has no such call: the let-go's fall and slide by the free things' step alone
      if (!world.things.list.some((t) => t.id === id && t.heldBy !== null)) return null;
      const copy = structuredClone(world.things);
      const t = copy.list.find((x) => x.id === id)!;
      t.p = [from[0], from[1], from[2]];
      if (turn) t.q = [...turn];
      table.release(copy, id, [v[0], v[1], v[2]]);
      const clock = clockNumbers();
      let still = 0;
      for (let i = 0; i < REST_MOST_TICKS && still < 3; i++) {
        const was = [t.p[0], t.p[1], t.p[2]];
        table.stepFreeThings(copy, clock, world.tick + i);
        still = t.asleep || (t.p[0] === was[0] && t.p[1] === was[1] && t.p[2] === was[2]) ? still + 1 : 0;
      }
      return [t.p[0], t.p[1], t.p[2]];
    },
    // The bowl's opening as the table reads it where it makes a peanut (src/scenes/table/peanut.ts on
    // agent/blender-table, peanutBowlAt and PEANUT; STATED by the table's builder, Dec 7, 2026, 2:50 PM MT): the
    // table's grip point, in the bowl's own frame no farther than OPENING.inM from its axis, from its underside up
    // to OPENING.overM over its rim; the bowl on a ground, in no hand, on no way, not taken off, not on its side.
    // The house card's print as the shop reads a fingertip on it (src/shop/touch.ts, cardPoseOfWorld and fingerOnCard).
    pressFace: (world) => {
      const pose = cardPoseOfWorld(world);
      if (!pose || pose.how !== "held" || pose.heldBy === null) return null;
      return { p: cardPointOfUv(pose, 0.5, 0.5), q: pose.q, half: [(CARD_WIDTH_M * pose.scale) / 2, (CARD_HEIGHT_M * pose.scale) / 2], heldBy: pose.heldBy };
    },
    feltFace: (world) => {
      const card = world.things.list.find(t => t.kind === "house_card");
      if (!card || !lies(card) || !card.asleep || card.data.on !== "felt" || rot(card.q, [0, 1, 0])[1] < 0.99) return null;
      const pose = cardPoseOfWorld(world);
      if (!pose || pose.heldBy !== null) return null;
      return { id: card.id, p: cardPointOfUv(pose, 0.5, 0.5), q: pose.q,
        half: [CARD_WIDTH_M * pose.scale / 2, CARD_HEIGHT_M * pose.scale / 2], open: pose.how === "open on the felt" };
    },
    cardTarget: (world, u, v) => {
      const state = cardStateOfWorld(world);
      const hit = hitTestHouseCardUv(u, v, state);
      return hit.kind === "buy" ? `buy:${state.selectedItemId}` : hit.press;
    },
    openingAt: (world, wrist) => {
      const at = gripPointOf(wrist);
      for (const b of world.things.list) {
        if (!b || b.kind !== "peanut_bowl" || b.where !== "table" || b.heldBy !== null) continue;
        if (b.data.path || typeof b.data.takeSince === "number" || b.data.tip === true || rot(b.q, [0, 1, 0])[1] < 0.99) continue;
        const off = rot([-b.q[0], -b.q[1], -b.q[2], b.q[3]], sub(at, b.p));
        const half = halfOf(b);
        if (Math.hypot(off[0], off[2]) <= OPENING.inM && off[1] >= -half && off[1] <= half + OPENING.overM) return b.id;
      }
      // THE BEER CASE'S OPEN TOP (the lead's B8053, batch 4, Dec 15, 2026; written by the table's builder for the
      // hands' review): the same rule as the bowl. The table makes a beer at the grip point of an empty hand that
      // closes in the top of the standing case (src/scenes/table/beer.ts, beerCaseAt, the one reading of where
      // that is); the hand is not given the case, and its close window takes the beer a tick later.
      // VINCE'S BOWL HELD OUT (the lead's B8241, Dec 15, 2026; written by the table's builder for the hands' review):
      // the same rule again. While Vince holds his bowl out over the felt (src/scenes/table/vincebowl.ts) a hand that
      // closes in its opening is given a peanut by the table (peanut.ts, offeredBowlAt, the one reading), not the
      // bowl; a closing on its wall or rim from outside takes the bowl out of his hand as any closing does.
      return table.beerCaseAt(world.things, at)?.id ?? table.offeredBowlAt(world.things, at)?.id ?? null;
    },
    emptyBowlAt: (world, at, side) => {
      const bowl = table.peanutBowlAt(world.things, Array.isArray(at) ? at : gripPointOf(at), side);
      return bowl?.data.peanutsLeft === 0 ? bowl.id : null;
    },
    aimOf: (world, id) => {
      const t = world.things.list.find((x) => x.id === id);
      if (t?.kind === "camera") return { from: PRINT_PICTURE.lensAt, along: [0, 0, 1] };
      const end = t ? workingEnd({ ...t, p: [0, 0, 0], q: [0, 0, 0, 1] }) : null;
      return end ? { from: end.at, along: end.toward } : null;
    },
    headOf: (world, man): Vec3 | null => {
      const drawn = readHeadDrawn(world?.men?.[man], read);
      return drawn.p ? [drawn.p[0], drawn.p[1], drawn.p[2]] : null;
    },
    clearClippers: (world, shape, at) =>
      table.keepOut(at, shape.halfHeight, shape.radius, table.headsOf(world.men)),
    clearTonic: (world, shape, at, wrist) => {
      const { size } = kindOf(shape.kind);
      const half = Math.max(size[0], size[1]) / 2, heads = table.headsOf(world.men);
      const t = world.things.list.find(item => item.id === shape.id);
      const was = t?.heldBy && world.things.handWas[t.heldBy];
      const near = was && wrist && dist(gripPointOf(wrist), was.p) < table.HELD_AT_AXIS.stillStepM;
      const out = table.keepOut(at, half, shape.radius, heads, near ? t?.p : undefined);
      if (!t?.heldBy) return out;
      // carry() sweeps from the PREVIOUS height, not the proposed one.
      // heldRound writes only its output vector here. The table alone
      // advances roundSide, the last grip centre and the lagging flag.
      const d = t.data, rule = table.HELD_ROUND;
      const lag = d.roundX === t.p[0] && d.roundZ === t.p[2];
      const ran = lag ? rule.gain * dist(at, [Number(d.roundHx), Number(d.roundHy), Number(d.roundHz)]) : 0;
      table.heldRound(heads, t.p, out, half, shape.radius, lag, ran > rule.stepM ? ran : rule.stepM,
        null, at, lag ? Number(d.roundSide ?? 0) : 0);
      return out;
    },
    tonicOverPost: (world, shape, y) => {
      // heldRound takes a short horizontal step directly. At the lip
      // even that step can cut the corner between two clear endpoints.
      const [x, , z] = shape.p;
      const post = table.MEN_SOLIDS.find(m => Math.hypot(x - m.x, z - m.z) < m.r + shape.radius - 1e-6);
      if (!post) return false;
      const { size } = kindOf(shape.kind);
      const out = table.keepOut([x, y, z], Math.max(size[0], size[1]) / 2, shape.radius, table.headsOf(world.men));
      return Math.hypot(out[0] - post.x, out[2] - post.z) >= post.r + shape.radius - 1e-6;
    },
    clearThrowArc: (world, shape, from, velocity, dt, substeps) =>
      table.clearThrowArc(table.headsOf(world.men), from, velocity, kindOf(shape.kind), shape.halfHeight, shape.radius, dt, substeps),
    headEggOf: (world, man) => {
      const drawn = readHeadDrawn(world?.men?.[man], read);
      if (!drawn.p || drawn.kind === null) return null;
      const p: Vec3 = [drawn.p[0], drawn.p[1], drawn.p[2]];
      if (drawn.kind === "egg") return { p, q: [drawn.q![0], drawn.q![1], drawn.q![2], drawn.q![3]], half: [drawn.halfM![0], drawn.halfM![1], drawn.halfM![2]] };
      return { p, q: [0, 0, 0, 1], half: [drawn.radiusM, drawn.radiusM, drawn.radiusM] };
    },
    solids: (world): Solid[] => {
      // THE HEAD'S SOLID STANDS AT THE MAN'S HEAD AS IT IS DRAWN (the lead's B2867, B2928, B2942, B2948): it reads
      // world.men.<man>.headDrawn { p, q, halfM } by that name, with radiusM beside them as the least half size:
      // the middle, the turn and the half sizes of his head as the built man is drawn, written by the man's own
      // system. Then the solid is that ellipsoid (the ball carries q and half; src/hands/egg.ts). A row that
      // carries p and radiusM alone gives a ball of that radius there. While a man's row carries no headDrawn the
      // ball stands at world.men.<man>.head with HEAD_R (src/hands/head-ball.ts), and a man with no row keeps it at
      // the layout's eyes. The body's ball stands as before, 0.35 m under the layout's eyes. The same seven solids
      // are handed out on every call and a head's solid is moved in place when its man's row has moved: nothing is
      // made anew but, once, the turn and the half sizes of a head that shows them first.
      //
      // ONLY WHERE A HAND CAN REACH IT (the lead's B3099): a man's row is read on a call on which one of the two
      // wrists, as it stands in the world, is within HEAD_GATE_M of his eyes of the layout (or, while his row names
      // the action of HEAD_GATE_LEAN, of that second middle: B8392). On any other call
      // neither headDrawn (it may be a sum made when it is read) nor head is read of his row, and his
      // head's solid stays at its last place. headDrawn is asked once on such a call and its next once, p and q only
      // where next does not carry them (readHeadDrawn, src/hands/head-ball.ts). On the first
      // call of a night (another world, or the same world at an earlier tick) the three heads' solids stand as they
      // are first made, balls of HEAD_R at the layout's eyes: a night does not begin with the last one's places.
      solid ??= [
        ...MEN_NAMES.flatMap((name): Solid[] => {
          const e = eyesOf(name);
          return [
            { kind: "ball", name: `${name}.head`, c: [e[0], e[1], e[2]], r: HEAD_R[name] },
            { kind: "ball", name: `${name}.body`, c: [e[0], e[1] - 0.35, e[2]], r: 0.22 },
          ];
        }),
        { kind: "room", name: "walls", min: [ROOM.x0, 0, ROOM.z0], max: [ROOM.x1, ROOM.ceiling, ROOM.z1] },
      ];
      eyes ??= MEN_NAMES.map((name) => eyesOf(name));
      leans ??= MEN_NAMES.map((name, i) => {
        const lean = HEAD_GATE_LEAN[name];
        const e = eyes![i]!;
        return lean ? { action: lean.action, at: [e[0] + lean.fromEyes[0], e[1] + lean.fromEyes[1], e[2] + lean.fromEyes[2]] } : null;
      });
      const tick = world?.tick ?? 0;
      const another = world ? seenWorld?.deref() !== world : false;
      if (another || tick < seenTick) {
        if (another) seenWorld = new WeakRef(world as object);
        for (let i = 0; i < MEN_NAMES.length; i++) {
          const ball = solid[2 * i]!;
          if (ball.kind !== "ball") continue;
          const e = eyes[i]!;
          ball.c[0] = e[0];
          ball.c[1] = e[1];
          ball.c[2] = e[2];
          ball.r = HEAD_R[MEN_NAMES[i]!];
          if (ball.q) ball.q = undefined;
          if (ball.half) ball.half = undefined;
        }
      }
      seenTick = tick;
      const left = world?.hands?.left?.wrist?.p;
      const right = world?.hands?.right?.wrist?.p;
      for (let i = 0; i < MEN_NAMES.length; i++) {
        const ball = solid[2 * i]!;
        const e = eyes[i]!;
        if (!near(left, e) && !near(right, e)) {
          // out of his chair (HEAD_GATE_LEAN): the wrists are asked first, then the name of what he does, a string
          const lean = leans[i];
          if (!lean || (!near(left, lean.at) && !near(right, lean.at))) continue;
          if (world?.men?.[MEN_NAMES[i]!]?.action !== lean.action) continue;
        }
        const row = world?.men?.[MEN_NAMES[i]!];
        // headDrawn.next (B2972, 2), where it is written: the head as drawn one tick on, which the hands' step meets
        const drawn = readHeadDrawn(row, read);
        const at = drawn.p ?? row?.head ?? e;
        if (ball.kind !== "ball" || !Number.isFinite(at[0]) || !Number.isFinite(at[1]) || !Number.isFinite(at[2])) continue;
        if (drawn.kind === "egg") {
          const q = (ball.q ??= [0, 0, 0, 1]);
          const half = (ball.half ??= [0, 0, 0]);
          const dq = drawn.q!;
          const dh = drawn.halfM!;
          // a unit turn, whatever length it was written with
          const ql = Math.hypot(dq[0], dq[1], dq[2], dq[3]);
          q[0] = ql > 1e-9 ? dq[0] / ql : 0;
          q[1] = ql > 1e-9 ? dq[1] / ql : 0;
          q[2] = ql > 1e-9 ? dq[2] / ql : 0;
          q[3] = ql > 1e-9 ? dq[3] / ql : 1;
          half[0] = dh[0];
          half[1] = dh[1];
          half[2] = dh[2];
          const least = Math.min(dh[0], dh[1], dh[2]);
          if (ball.r !== least) ball.r = least;
        } else {
          if (ball.q) ball.q = undefined;
          if (ball.half) ball.half = undefined;
          const r = drawn.kind === "ball" ? drawn.radiusM : HEAD_R[MEN_NAMES[i]!];
          if (ball.r !== r) ball.r = r;
        }
        if (ball.c[0] !== at[0] || ball.c[1] !== at[1] || ball.c[2] !== at[2]) {
          ball.c[0] = at[0];
          ball.c[1] = at[1];
          ball.c[2] = at[2];
        }
      }
      return solid;
    },
    furniture: () => FURNITURE,
  };
  const { all, settledOnTable } = port;
  return port;
};

/** The one port over the real table: `handsSystem(tablePort)`, `movesSystem(tablePort)`. It keeps nothing of its own. */
export const tablePort: TablePort = realTablePort();
