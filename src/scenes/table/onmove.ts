// WHERE A THING ON A MAN'S MOVE IS DRAWN (the lead's rulings B528 and B572): the reader's use.
//
// The world moves a stack or a card on its own way from the rules' tick (cards.ts, startPath); that does
// not change, and world.things says what it always said. A thing that carries a stamp (handsteps.ts) and
// whose man's scene gives steps for the move is DRAWN elsewhere on the ticks between: it stands where it
// lay until the hand is at it, rides at the hold, and goes on to its landing place. `drawnOnMove` is that
// place and turn for a tick, or null: the thing is drawn where the world has it, as before.
//
// A closed form of the world and the tick: nothing is kept between two drawings but what can be made again.
import { config } from "../../core/config";
import type { Pose, Quat, Thing, Vec3, World } from "../../core/world";
import { pathAt, pathEnd, wayLeftOf, wayShareOf } from "./cards";
import { hyp2 } from "./hyp";
import { kindOf, qLying, yawOf } from "./kinds";
import type { ManName } from "../../game/events";
import { aloneSteps, handStepsOf, hasGiver, landingTickOf, moveOf, placeOnMove, namedTouchOf, waitingForHisAction, STEPS, type HandMove, type HandSteps, type MovePart } from "./handsteps";

const fin = (v: unknown, fallback = 0): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

/** The landing place of a stamped thing: its way's end while the world still moves it, where it lies once it has landed. */
const landingOf = (list: readonly Thing[], t: Thing): Vec3 => (t.data.path ? pathAt(list, t, pathEnd(t)).p : [t.p[0], t.p[1], t.p[2]]);

/**
 * A thing on a move, with the steps of the hand: null when it has no stamp, the player holds it, or no steps
 * were given. A move with no steps whose man's action was written late, at a seat with a giver, goes alone
 * (`aloneSteps`): `alone` says so.
 */
export const stepsOnMove = (list: readonly Thing[], t: Thing): { move: HandMove; steps: HandSteps; alone?: true } | null => {
  if (!t.data || typeof t.data.mvSeat !== "string" || t.heldBy !== null) return null;
  const move = moveOf(t, landingOf(list, t));
  if (!move) return null;
  const steps = handStepsOf(move, t.data.mvAlone !== true);
  if (steps) return { move, steps };
  const alone = hasGiver(move.seat) ? aloneSteps(move, Number(t.data.mvKnown)) : null;
  return alone ? { ...alone, alone: true } : null;
};

const isPlace = (v: Vec3 | undefined): boolean => !!v && v.length === 3 && Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2]);

/** A move that goes alone from where the thing lay, from `at` on (as `aloneSteps`): it stands until then. */
const aloneFrom = (move: HandMove, at: number): { move: HandMove; steps: HandSteps; alone: true } => ({
  move: { ...move, cutAt: at },
  steps: { touch: Number.MAX_SAFE_INTEGER, letGo: Number.MAX_SAFE_INTEGER, holdAt: () => [move.from[0], move.from[1], move.from[2]] },
  alone: true,
});

/**
 * THE DRAWN STACK WAITS FOR THE TICK ITS MAN'S SCENE NAMES (the lead's B2817 (1); handsteps.ts,
 * `registerTouchTick`). `on` is what the stack is drawn by with no tick named (the giver's steps, a move that
 * goes alone, or null: drawn where the world has it). With no tick named, or one at or before the tick the
 * stack first moves by `on`, `on` is given back as it is: the draw is as it was, to the last bit.
 * With a later tick named the stack stands where it lay until that tick, and then:
 *   - the giver's hand still has it by its own steps (the named tick is at or before its let go, and his
 *     action is not cut before it): it rides at the giver's hold from the named tick, as it sits in the hold
 *     at that tick (no jump), and is let go as the giver says;
 *   - else (the giver's hand has let go, his action was cut, or there are no steps): it goes alone from
 *     where it lay to its landing place, as a move cut before the touch does, in 0.2 s or more.
 * While `Infinity` is named it stands. Its first step away from where it lay is after the named tick.
 *
 * THE NAMER SAYS MORE (`NamedTouch`: its own let go, its own hold, or where the drawn clip is cut), at a seat
 * whose giver has steps for the move: the stack stands until the named tick and then
 *   - rides the hold named (else the giver's) from the named tick to the let go named (else the giver's), as
 *     it sits in that hold at the named tick, and goes on to its landing place from the let go;
 *   - with the drawn clip cut while it rides, it goes alone from where it is at the cut;
 *   - with the drawn clip cut before the named tick, with a let go that is before the named tick and not the
 *     namer's own, or with a hold that is no place: it goes alone from where it lay, from the named tick.
 * The cut is the namer's when it says one (null: not cut) and the table's own when it says none.
 * Only the drawing: nothing of the world is read but the move, and nothing is written.
 */
const withNamedTouch = (world: Readonly<World>, t: Thing, on: { move: HandMove; steps: HandSteps; alone?: true } | null, tick: number): { move: HandMove; steps: HandSteps; alone?: true } | null => {
  if (t.kind !== "stack" || typeof t.data.mvSeat !== "string" || t.heldBy !== null) return on;
  const move = on ? on.move : moveOf(t, landingOf(world.things.list, t));
  if (!move) return on;
  const answer = namedTouchOf(move, tick, world);
  if (answer === null) return on;
  const named = typeof answer === "number" ? answer : answer.touch;
  if (typeof answer !== "number" && on && !on.alone && Number.isFinite(named) && (answer.letGo !== undefined || answer.holdAt !== undefined || answer.cutAt !== undefined)) {
    const touch = Math.max(named, move.first);
    const cutAt = answer.cutAt === undefined ? move.cutAt : answer.cutAt;
    const ownLetGo = typeof answer.letGo === "number" && !Number.isNaN(answer.letGo);
    const letGo = ownLetGo ? Math.max(answer.letGo!, touch) : on.steps.letGo;
    const holdAt = typeof answer.holdAt === "function" ? answer.holdAt : on.steps.holdAt;
    if ((cutAt !== null && cutAt < touch) || letGo < touch || !isPlace(holdAt(touch)) || !isPlace(holdAt(Math.min(letGo, cutAt === null ? letGo : cutAt)))) return aloneFrom(move, touch);
    // A let go later than the giver's: the slide after it is shortened toward the tick the stack comes to rest
    // on the push's own clock (handsteps.ts, `arriveBy`; the lead's B2813 (2)(c), B2901 (3), B2921 (1)). Said
    // from the let go on only: before it the stack stands or rides, and nothing reads it.
    if (ownLetGo && letGo > on.steps.letGo && tick > letGo) {
      const arriveBy = landingTickOf(move.cutAt === null ? move : { ...move, cutAt: null }, on.steps, config.clock.tickHz);
      return { move: cutAt === move.cutAt ? move : { ...move, cutAt }, steps: { touch, letGo, holdAt, arriveBy } };
    }
    return { move: cutAt === move.cutAt ? move : { ...move, cutAt }, steps: { touch, letGo, holdAt } };
  }
  if (!on) return named <= move.first ? on : aloneFrom(move, named);
  const { steps } = on;
  const cut = move.cutAt !== null && move.cutAt < steps.letGo ? move.cutAt : null;
  const movesFirst = cut !== null && cut < steps.touch ? cut : steps.touch;
  if (named <= movesFirst) return on;
  const ridesUntil = cut === null ? steps.letGo : cut;
  if (named <= ridesUntil) return { move, steps: { touch: named, letGo: steps.letGo, holdAt: steps.holdAt } };
  return aloneFrom(move, named);
};

/** What `drawnOnMove` says: the place and the turn, what the thing is doing, and whether it is drawn at all. */
export interface DrawnOnMove extends Pose {
  part: MovePart;
  /** A stack a man tops up with is not there before his hand brings it up (B567, 2). */
  hidden: boolean;
  /** A card that left a man's hand onto its path: the share of its way from that hand that is on `p` (cards.ts, wayShareOf). */
  way?: number;
}

/**
 * Where a thing on a man's move is drawn on a tick, or null for a thing drawn where the world has it: one
 * with no stamp or no steps, one the player holds, and one that has landed and that the world has laid to
 * rest too.
 */
export const drawnOnMove = (world: Readonly<World>, t: Thing, tick: number): DrawnOnMove | null => drawnBy(world, t, tick, true);
/**
 * The same on THE STRAIGHT ROAD: a stack that goes is at its place on the line from the hold to where it
 * lands, whatever lies under that line. What `drawnOnMove` says differs from this only in the height of a
 * stack while it goes (`liftOnRoad`). For a reader that asks how far the drawn road left the straight one.
 */
export const bareOnMove = (world: Readonly<World>, t: Thing, tick: number): DrawnOnMove | null => drawnBy(world, t, tick, false);
const drawnBy = (world: Readonly<World>, t: Thing, tick: number, rises: boolean): DrawnOnMove | null => {
  const drawn = onMoveOf(world, t, tick, rises);
  // A card put on a path from a man's hand (a fold, a discard, a gather): it is not at the path's start at
  // once. What is left of its way from the hand rides on the place (cards.ts, wayLeftOf).
  const ride = drawn ? wayLeftOf(t) : null;
  if (!drawn || !ride) return drawn;
  const whole = wayShareOf(t);
  // With a hand's steps it has come down to where it lies by the tick that hand is at it: from the tick his
  // action was written the share goes evenly to nothing at the touch, and is never more than the world's.
  // A move that goes alone (no steps of a hand: `aloneSteps`) has no touch: the world's share rides on it to
  // its end, whatever part of the move it is in.
  let way = whole;
  const on = t.heldBy === null && !waitingForHisAction(t) ? stepsOnMove(world.things.list, t) : null;
  if (on && !on.alone && Number.isFinite(on.steps.touch) && on.steps.touch < Number.MAX_SAFE_INTEGER) {
    if (drawn.part !== "stands") way = 0;
    else {
      const known = Number.isFinite(Number(t.data.mvKnown)) ? Math.max(on.move.first, Number(t.data.mvKnown)) : on.move.first;
      const of = whole > 0 ? Number(t.data.fanUp) / whole : 1;
      const atKnown = Math.min(1, whole + Math.max(0, tick - known) / Math.max(1, of));
      way = Math.min(whole, atKnown * Math.max(0, (on.steps.touch - tick) / Math.max(1, on.steps.touch - known)));
    }
  }
  const k = whole > 0 ? way / whole : 0;
  return { ...drawn, p: [drawn.p[0] + ride[0] * k, drawn.p[1] + ride[1] * k, drawn.p[2] + ride[2] * k], way };
};
/**
 * A stack that is not on the table before a hand brings it: one he tops up with (B567, 2), and one he pulls
 * out for a push of his (an ante, a call, a bet, a raise he has too few stacks for: `mvFromHand`). It is made
 * at his hand's place in the air, and is not drawn standing there (B844, 2).
 */
const notOutYet = (t: Readonly<Thing>): boolean => t.data.mvKind === "top_up" || t.data.mvFromHand === true;
// ---- THE DRAWN ROAD RISES CLEAR OVER WHAT LIES (the lead's B4985 (2), B5001) ----
// The world lays a called stack to rest at once; it is DRAWN going from the hold to where it lands on a
// straight line (handsteps.ts, `placeOnMove`), and that line went through pot stacks at rest. A stack that
// goes is drawn higher than the line by `liftOnRoad`: at every tick of its way it is over each pot stack that
// lies under its outline, and it is on the line again at the let go and where it lands. Across the table it is
// where the line has it, and it lands where and when it did: only the height is changed, only while it goes.
//   - What it rises over: a pot stack drawn at rest, from the tick it is at rest as drawn. A stack of the pot
//     that is itself still on a move (it stands in the man's pile, rides or goes) is passed over from its own
//     landing tick on, where it lands; before that it is not there.
//   - How fast: no step of the stack as drawn is over `ROAD.stepM`, so the rise begins before what lies and
//     the stack comes down after it (the two passes below). Where the steps of its way leave too little room
//     to be clear of a lying stack and down again where it lands, it is as high as they allow.
// A closed form of the world and the tick, as the rest of this file: nothing is kept between two drawings
// (the lists below are scratch, filled anew on every call).
const STACK_SIZE = kindOf("stack").size;
/** TUNING of the rise, metres but for `ticksMost`. */
const ROAD = {
  halfLong: STACK_SIZE[0] / 2,
  halfTall: STACK_SIZE[1] / 2,
  halfWide: STACK_SIZE[2] / 2,
  /** The going stack's underside passes this far over a lying stack's top. */
  clearM: 0.0005,
  /** A lying stack this near the going stack's outline is passed over too. */
  besideM: 0.001,
  /**
   * No step of the going stack as drawn is longer than this: the slide's own longest step
   * (handsteps' `STEPS.goFirstStepM`, held as drawn by tests/table.touchlate.test.ts). Where the slide goes
   * at that pace it does not rise at all; it rises as the slide slows.
   */
  stepM: STEPS.goFirstStepM,
  /** A way of more ticks than this is left on the line. */
  ticksMost: 600,
};
/** Scratch: the pot stacks at rest near the road (where, how turned, how high, from which tick). */
const lyX: number[] = [];
const lyZ: number[] = [];
const lyCos: number[] = [];
const lySin: number[] = [];
const lyTop: number[] = [];
const lySince: number[] = [];
/** Scratch: the line at each whole tick of the way, the rise asked there, and the most it may change in the step after. */
let roadRoom = 0;
let rdX = new Float64Array(0);
let rdY = new Float64Array(0);
let rdZ = new Float64Array(0);
let rdYaw = new Float64Array(0);
let rdAsk = new Float64Array(0);
let rdUp = new Float64Array(0);
let rdDown = new Float64Array(0);
let rdLift = new Float64Array(0);
const roadRoomFor = (n: number) => {
  if (roadRoom >= n) return;
  roadRoom = Math.max(64, n * 2);
  rdX = new Float64Array(roadRoom);
  rdY = new Float64Array(roadRoom);
  rdZ = new Float64Array(roadRoom);
  rdYaw = new Float64Array(roadRoom);
  rdAsk = new Float64Array(roadRoom);
  rdUp = new Float64Array(roadRoom);
  rdDown = new Float64Array(roadRoom);
  rdLift = new Float64Array(roadRoom);
};
/** The rise asked of a stack lying at (x, y, z), turned `yaw`, at tick `at` of the clock: over every lying stack its outline crosses. */
const riseAsked = (x: number, y: number, z: number, yaw: number, at: number): number => {
  const ac = Math.cos(yaw);
  const as = Math.sin(yaw);
  const hl = ROAD.halfLong;
  const hw = ROAD.halfWide;
  let most = 0;
  for (let i = 0; i < lyX.length; i++) {
    if (lySince[i]! > at) continue;
    const ask = lyTop[i]! + ROAD.halfTall + ROAD.clearM - y;
    if (!(ask > most)) continue;
    // The two outlines, as rectangles on the table: apart if apart along a side of either.
    const dx = lyX[i]! - x;
    const dz = lyZ[i]! - z;
    const bc = lyCos[i]!;
    const bs = lySin[i]!;
    const c = Math.abs(ac * bc + as * bs);
    const s = Math.abs(ac * bs - as * bc);
    const along = hl * c + hw * s;
    const across = hl * s + hw * c;
    if (Math.abs(dx * ac - dz * as) >= hl + along + ROAD.besideM) continue;
    if (Math.abs(dx * as + dz * ac) >= hw + across + ROAD.besideM) continue;
    if (Math.abs(dx * bc - dz * bs) >= hl + along + ROAD.besideM) continue;
    if (Math.abs(dx * bs + dz * bc) >= hw + across + ROAD.besideM) continue;
    most = ask;
  }
  return most;
};
/**
 * How far over the line a stack that goes is drawn on `tick`, metres: 0 at the let go (`leaves`) and where it
 * lands (`lands`), and 0 with nothing lying under its road. `fromYaw` to `endYaw` is its turn over the way.
 */
const liftOnRoad = (world: Readonly<World>, t: Thing, move: HandMove, steps: HandSteps, tick: number, leaves: number, lands: number, fromYaw: number, endYaw: number): number => {
  const ticks = lands - leaves;
  const n = tick - leaves;
  if (!(ticks >= 2) || !(ticks <= ROAD.ticksMost) || ticks !== Math.floor(ticks) || !(n > 0) || !(n < ticks)) return 0;
  const tickHz = config.clock.tickHz;
  const list = world.things.list;
  const from = placeOnMove(move, steps, leaves, tickHz).p;
  const to = move.to;
  const rx = to[0] - from[0];
  const rz = to[2] - from[2];
  const rr = rx * rx + rz * rz;
  const reach = 2 * hyp2(ROAD.halfLong, ROAD.halfWide) + ROAD.besideM;
  lyX.length = 0;
  lyZ.length = 0;
  lyCos.length = 0;
  lySin.length = 0;
  lyTop.length = 0;
  lySince.length = 0;
  for (const o of list) {
    if (!o || o === t || o.kind !== "stack" || o.heldBy !== null || o.where !== "table" || !o.data || o.data.spot !== "pot") continue;
    const stamped = typeof o.data.mvSeat === "string";
    const waits = stamped && waitingForHisAction(o) !== null;
    // It stands in its man's pile until his action is written: not in the pot as drawn.
    if (waits && hasGiver(o.data.mvSeat as ManName)) continue;
    // One the world still moves with no man's move on it is not at rest.
    if (o.data.path && (!stamped || waits)) continue;
    const lies = o.data.path ? pathAt(list, o, pathEnd(o)).p : o.p;
    // Near the road at all?
    const u = rr > 0 ? Math.min(1, Math.max(0, ((lies[0] - from[0]) * rx + (lies[2] - from[2]) * rz) / rr)) : 0;
    const ox = lies[0] - (from[0] + rx * u);
    const oz = lies[2] - (from[2] + rz * u);
    if (ox * ox + oz * oz > reach * reach) continue;
    let since = -Infinity;
    let yaw = yawOf(o.q);
    if (stamped && !waits) {
      const on = withNamedTouch(world, o, stepsOnMove(list, o), tick);
      if (on) {
        since = landingTickOf(on.move, on.steps, tickHz);
        yaw = fin(o.data.toYaw, yaw);
      } else if (o.data.path) continue;
    }
    lyX.push(lies[0]);
    lyZ.push(lies[2]);
    lyCos.push(Math.cos(yaw));
    lySin.push(Math.sin(yaw));
    lyTop.push(lies[1] + ROAD.halfTall);
    lySince.push(since);
  }
  if (lyX.length === 0) return 0;
  roadRoomFor(ticks + 1);
  // The line at each whole tick of the way, with the stack's turn there.
  for (let j = 0; j <= ticks; j++) {
    const p = j === 0 ? from : j === ticks ? to : placeOnMove(move, steps, leaves + j, tickHz).p;
    rdX[j] = p[0];
    rdY[j] = p[1];
    rdZ[j] = p[2];
    const u = j / ticks;
    rdYaw[j] = fromYaw + (endYaw - fromYaw) * (1 - (1 - u) * (1 - u));
    rdAsk[j] = 0;
  }
  // What is asked at each whole tick: there, and half a tick before and after (a drawing between two ticks).
  let any = false;
  for (let j = 0; j <= ticks; j++) {
    const here = riseAsked(rdX[j]!, rdY[j]!, rdZ[j]!, rdYaw[j]!, leaves + j);
    if (here > rdAsk[j]!) rdAsk[j] = here;
    if (j < ticks) {
      const half = riseAsked((rdX[j]! + rdX[j + 1]!) / 2, (rdY[j]! + rdY[j + 1]!) / 2, (rdZ[j]! + rdZ[j + 1]!) / 2, (rdYaw[j]! + rdYaw[j + 1]!) / 2, leaves + j + 1);
      if (half > rdAsk[j]!) rdAsk[j] = half;
      if (half > rdAsk[j + 1]!) rdAsk[j + 1] = half;
    }
    if (rdAsk[j]! > 0) any = true;
  }
  if (!any) return 0;
  // The most the rise may grow and fall in the step after each tick, so that the step as drawn is no longer than `stepM`.
  for (let j = 0; j < ticks; j++) {
    const flat = hyp2(rdX[j + 1]! - rdX[j]!, rdZ[j + 1]! - rdZ[j]!);
    const dy = rdY[j + 1]! - rdY[j]!;
    const room = flat < ROAD.stepM ? Math.sqrt(ROAD.stepM * ROAD.stepM - flat * flat) : 0;
    rdUp[j] = Math.max(0, room - dy);
    rdDown[j] = Math.max(0, room + dy);
  }
  // The least rise that is what is asked at every tick: begun early enough before, come down no faster than allowed after.
  rdLift[ticks] = 0;
  for (let j = ticks - 1; j >= 0; j--) rdLift[j] = Math.max(rdAsk[j]!, rdLift[j + 1]! - rdUp[j]!);
  for (let j = 1; j <= ticks; j++) rdLift[j] = Math.max(rdLift[j]!, rdLift[j - 1]! - rdDown[j - 1]!);
  // And no more than can be risen to from the let go and come down from by the landing: 0 at both.
  let most = 0;
  for (let j = 0; j <= ticks; j++) {
    if (rdLift[j]! > most) rdLift[j] = most;
    if (j < ticks) most += rdUp[j]!;
  }
  most = 0;
  for (let j = ticks; j >= 0; j--) {
    if (rdLift[j]! > most) rdLift[j] = most;
    if (j > 0) most += rdDown[j - 1]!;
  }
  const j0 = Math.floor(n);
  const part = n - j0;
  return part > 0 ? rdLift[j0]! + (rdLift[j0 + 1]! - rdLift[j0]!) * part : rdLift[j0]!;
};
const onMoveOf = (world: Readonly<World>, t: Thing, tick: number, rises: boolean): DrawnOnMove | null => {
  const list = world.things.list;
  // His action for the move is not written yet (a puppet step at most): at a seat with a giver the thing waits where it lay.
  const waits = t.heldBy === null ? waitingForHisAction(t) : null;
  if (waits) return hasGiver(t.data.mvSeat as ManName) ? { p: waits, q: qLying(fin(t.data.fromYaw, 0), t.kind === "card" ? t.data.mvFace === true : true), part: "stands", hidden: notOutYet(t) } : null;
  const on = withNamedTouch(world, t, stepsOnMove(list, t), tick);
  if (!on) return null;
  const { move, steps } = on;
  const tickHz = config.clock.tickHz;
  const lands = landingTickOf(move, steps, tickHz);
  const worldDone = !t.data.path;
  if (tick >= lands && worldDone) return null;
  const at = placeOnMove(move, steps, tick, tickHz);
  const isCard = t.kind === "card";
  const fromYaw = fin(t.data.fromYaw, 0);
  const toYaw = fin(t.data.toYaw, 0);
  let q: Quat;
  if (at.part === "stands" || at.part === "rides") q = qLying(fromYaw, isCard ? t.data.mvFace === true : true);
  else if (at.part === "landed") q = qLying(toYaw, isCard ? t.data.toFaceUp === true : true);
  else {
    // It turns as it goes, the turns of its way with it, and a card shows the face it lands on.
    const leaves = move.cutAt !== null && move.cutAt < steps.letGo ? move.cutAt : steps.letGo;
    const u = Math.min(1, Math.max(0, (tick - leaves) / Math.max(1, lands - leaves)));
    const e = 1 - (1 - u) * (1 - u);
    const endYaw = toYaw + fin(t.data.turns, 0) * Math.PI * 2;
    q = qLying(fromYaw + (endYaw - fromYaw) * e, isCard ? t.data.toFaceUp === true : true);
    // A stack rises clear over the pot stacks that lie under its road, and is down again where it lands.
    if (rises && t.kind === "stack") {
      const up = liftOnRoad(world, t, move, steps, tick, leaves, lands, fromYaw, endYaw);
      if (up > 0) return { p: [at.p[0], at.p[1] + up, at.p[2]], q, part: at.part, hidden: false };
    }
  }
  return { p: at.p, q, part: at.part, hidden: notOutYet(t) && at.part === "stands" };
};
