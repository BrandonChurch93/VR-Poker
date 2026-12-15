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
import { kindOf, qLying } from "./kinds";
import { halfOf, tipped } from "./things";
import type { ManName } from "../../game/events";
import { aloneSteps, handStepsOf, hasGiver, landingTickOf, moveOf, placeOnMove, namedTouchOf, waitingForHisAction, type HandMove, type HandSteps, type MovePart } from "./handsteps";

const fin = (v: unknown, fallback = 0): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

/**
 * How far a thing turns on its way, in radians, from the turn `d` its two turns are apart straight in the
 * numbers (toYaw + turns x 360 - fromYaw). A way that asks whole turns (`turns` not 0) keeps them as they are.
 * One that asks none goes the shorter way round to the same end (the lead's B5233 (4)): more than a half turn
 * is brought under it. Two turns a half turn apart have no shorter way and go as the numbers have it.
 */
const turnOnWay = (d: number, turns: number): number => (turns !== 0 || Math.abs(d) <= Math.PI + 1e-9 ? d : d - Math.PI * 2 * Math.round(d / (Math.PI * 2)));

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

/**
 * A CARD THAT GOES ON FROM A HAND GOES OVER WHAT STANDS ON THE FELT (the lead's B8026 item 4 (i), Dec 15, 2026:
 * "no dealt card passes through the ashtray or any thing on the felt"). The way after a let go is a straight
 * line from the hold to the landing place (handsteps.ts, placeOnMove), and a dealer's hand lets go low: MEASURED
 * on 07307998, night.first of seed 2 with the three men built, as drawn (a probe, not in the repo): 35 of the
 * cards Sal dealt went through the player's ashtray, to 14.99 mm deep, 66 through his own glass, 74 through his
 * roll. `clearM` over the top of each thing at rest whose outline the card's can reach, and `riseMPerM` of
 * height for a metre across the felt up to it and down from it: with the longest step across (STEPS.goFirstStepM,
 * 50 mm) a step is under 56 mm. Never higher than that rise from where the hand let it go, so it leaves the
 * hand with no step up in one tick. And it comes down to its place in time: a card slows as it goes (goAt: its
 * step across is its first step times the root of the share of the way left), so the height
 * 2 x `fallShare` x root(way left x whole way) over its landing place falls `fallShare` of a first step a tick
 * at the most (20 mm; with the step across, under 54 mm), and is nothing at the landing place itself. A thing
 * that stands nearer its landing place than that (MEASURED here: the player's roll, 54 mm high, its outline
 * 50 mm from his first card's) is still gone over.
 */
export const OVER = { clearM: 0.004, riseMPerM: 0.5, fallShare: 0.4 } as const;
const CARD_REACH_M = hyp2(kindOf("card").size[0], kindOf("card").size[2]) / 2;
/** How far a thing's outline reaches from its middle, seen from above: a round thing standing by its radius, any other by half its box's diagonal. */
const reachOf = (g: Readonly<Thing>): number => {
  const kind = kindOf(g.kind);
  return kind.shape === "disc" && !tipped(g as Thing) ? kind.size[0] / 2 : hyp2(kind.size[0], kind.size[2]) / 2;
};
/** The height a card that goes from `from` to `to` is drawn at when the straight way has it at `p`: `p`'s own, or over what stands there. */
const overWhatStands = (list: readonly Thing[], t: Thing, from: Vec3, to: Vec3, p: Vec3): number => {
  const half = halfOf(t);
  let need = p[1];
  for (const g of list) {
    if (g === t || g.heldBy !== null || g.where !== "table" || g.data.path) continue;
    const kind = kindOf(g.kind);
    // A card, a bill, a card of words: a card comes to lie on those, it does not go over them.
    if (kind.flat && kind.size[1] < 0.002) continue;
    const over = g.p[1] + halfOf(g) + OVER.clearM + half;
    if (!(over > need)) continue;
    const y = over - OVER.riseMPerM * Math.max(0, hyp2(p[0] - g.p[0], p[2] - g.p[2]) - reachOf(g) - CARD_REACH_M);
    if (y > need) need = y;
  }
  if (!(need > p[1])) return p[1];
  const left = hyp2(to[0] - p[0], to[2] - p[2]);
  const whole = hyp2(to[0] - from[0], to[2] - from[2]);
  const most = Math.min(from[1] + OVER.riseMPerM * hyp2(p[0] - from[0], p[2] - from[2]), to[1] + 2 * OVER.fallShare * Math.sqrt(left * whole));
  return Math.max(p[1], Math.min(need, most));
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
export const drawnOnMove = (world: Readonly<World>, t: Thing, tick: number): DrawnOnMove | null => {
  const drawn = onMoveOf(world, t, tick);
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
const onMoveOf = (world: Readonly<World>, t: Thing, tick: number): DrawnOnMove | null => {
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
    q = qLying(fromYaw + turnOnWay(toYaw + fin(t.data.turns, 0) * Math.PI * 2 - fromYaw, fin(t.data.turns, 0)) * e, isCard ? t.data.toFaceUp === true : true);
  }
  // A card that goes on from the hand goes over what stands on the felt (`overWhatStands`).
  if (isCard && at.part === "goes") {
    const leaves = move.cutAt !== null && move.cutAt < steps.letGo ? move.cutAt : steps.letGo;
    at.p[1] = overWhatStands(list, t, placeOnMove(move, steps, leaves, tickHz).p, move.to, at.p);
  }
  return { p: at.p, q, part: at.part, hidden: notOutYet(t) && at.part === "stands" };
};
