// SAL'S HAND ON THE EXTRA HE SLIDES BACK (script row B5.01, "he slides the extra back"; the lead's B8305).
//
// The player pushes more than the round allows. The game says so on his move (`stacksSlidBack`), the table sends
// what still lies past the line back to his pile under the dealer's name (table/money.ts `backWhereItLies`), and
// Sal answers with his action "slide stacks back" (puppet/respond.ts), whose args name it: [seat, "extra"].
// MEASURED before this file, seed 1, rough: the stacks lay 620 mm from his right hold, his performance
// (sal.action.push-the-pot.1) brought the hold no nearer than 236 mm, and the stacks went alone.
//
// What is here is a plan for his existing serve rig (./serve.ts `applyLean`, `applyArm`; as his take-off's is,
// ./takeoff.ts), a pure function of the table's stamps on the things and the tick. Nothing is kept from draw
// to draw: a seek to any tick finds the same plan. No tick of the game, of his action or of the table's move
// is changed: the stacks stand, ride and go on the ticks they did.
//
//   since .. touch      the hold goes from where his performance has it to the top stack, and his trunk leans as far
//                       as the place asks
//   touch .. letGo      the hold PUSHES the stacks: it goes `pushM` along their road, from standing to the pace
//                       its follow begins at, and the stacks go with it (the table has them ride the hold the
//                       giver says, ./handsteps.ts: `slideBackStepsOf` here, the same place on every tick). The
//                       lead's B8625: "the pile must start moving during a real touch, on or before release".
//                       MEASURED before, seed 1, the player's own hands, action 11220 to 11272: the hold on the
//                       pile from +44, the pile standing to +52 and going alone at +53 by 55.4 mm.
//   letGo .. + follow   the stacks go on alone; the hold goes after them a short way along their road
//   .. + home           the arm's weight and the lean go out; his performance has him again
//
// An action of the game that starts after the let go takes his arm at once (`yieldTicks`).
import type { Thing, Vec3 } from "../../../core/world";
import { kindOf } from "../../table/kinds";
import type { HandMove, HandSteps } from "../../table/handsteps";
import { SEAT_NAMES, TABLE, placeOf } from "../../table/layout";
import { stepsOnMove } from "../../table/onmove";
import type { ServePlan, ServeSide } from "./serve";

/** The action and the mark in its args (puppet/respond.ts, the row of a move with `stacksSlidBack`). */
export const SLIDE_BACK_ACTION = "slide stacks back";
export const SLIDE_BACK_MARK = "extra";

/** Ticks and metres of the plan. A design choice of this file, no ruling's number. */
export const SLIDE_BACK = {
  /** With no touch from the table's giver: the hold is on the stacks this many ticks before the action ends. */
  touchBeforeEndTicks: 8,
  /** The reach is never shorter than this. */
  reachLeastTicks: 24,
  /** After the let go the hold follows the stacks this long and this far. */
  followTicks: 12,
  followM: 0.09,
  /**
   * From the touch to the let go the hold pushes the stacks this far along their road, by the square of the
   * time: with 8 ticks of it the last step in his hand is 14.1 mm and the follow's first is 14.4.
   */
  pushM: 0.06,
  /** Then the arm goes home over this many ticks. */
  homeTicks: 44,
  /** An action of the game started after the let go has his arm within this many ticks. */
  yieldTicks: 12,
  /**
   * The hold (the middle of his grip, under his palm) stands this far behind the top stack's middle, against its
   * road, and this far over its top face: a little under it. MEASURED seeds 1 and 2, three stacks in one pillar
   * (18 and 24 mm of it): at 12 mm behind and 12 mm over, his nearest bone was 63.1 to 69.5 mm from the lowest
   * stack's middle and the hold 35.1 mm; so: the bone 47.7 to 53.3 mm, the hold 26.2 mm (the table's bars 60 and 30).
   */
  behindM: 0.018,
  overM: -0.002,
  /**
   * The lean: none while the place is within the palm's reach of his shoulder as his performance has it; all
   * of `leanMostRad` at `leanSpanM` further. MEASURED on the rough body: the shoulder stands 0.50 m over the bone
   * the lean turns (spine_1), so a degree brings it about 7 mm nearer a place before him: 25 degrees, 0.175 m.
   * No more is leaned than the place asks: his performance leans him too (22 degrees at its step 11).
   */
  leanSpanM: 0.175,
  /** How far forward the serve's rig brings his shoulder by itself on a far reach, counted off the way (MEASURED 139 mm at the touch, no lean). */
  shoulderForwardM: 0.11,
  leanMostRad: (25 * Math.PI) / 180,
  /** His other wrist on its way to rest goes over an arc this high at the most, metres: over his glass's rim, not through it. */
  otherLiftM: 0.06,
  /**
   * Where the way of his hold starts and ends once his arm is the plan's whole: his hold at rest, from his
   * shoulder as the rig measures it at rest, metres (x toward his middle). MEASURED seed 1 by hands, the tick
   * after the move: his right hold drawn -278.9, 898.3, -502.2 mm, that shoulder -334.7, 1013.2, -815.2 mm.
   */
  restFromShoulderM: [0.056, -0.115, 0.313],
  /**
   * On the reach his arm is the plan's whole this many ticks after his action starts, by the time alone, and
   * the way's far end has gone from his performance's hold to his hold at rest after `anchorTicks`: both inside
   * `reachLeastTicks`. So the plan takes his hand where his performance has it, whatever it was doing (MEASURED
   * seed 1 by hands: a sip cut by the slide back on 18120, his right hold 283 mm from its rest), and its target
   * no longer goes by his body's whole steps from +20. MEASURED with both by the plan's share (weight whole a
   * third of the way, about +17), that slide back: 84.5 mm in a tick at +12; before either, 63.9, 92.6 and
   * 67.4 mm (+12, +16, +20; the men's bar 60).
   */
  handTicks: 8,
  anchorTicks: 20,
} as const;

/** His hold at rest in the room, from his shoulder at rest (`SLIDE_BACK.restFromShoulderM`). */
export const slideBackRestOf = (side: ServeSide, shoulder: Readonly<Vec3>): Vec3 => [
  shoulder[0] + (side === "R" ? 1 : -1) * SLIDE_BACK.restFromShoulderM[0],
  shoulder[1] + SLIDE_BACK.restFromShoulderM[1],
  shoulder[2] + SLIDE_BACK.restFromShoulderM[2],
];

/** One slide back of the extra, as the stamps on its things say it. */
export interface SlideBack {
  /** His action's first tick and the tick it ends (`mvSince`, `mvUntil`). */
  since: number;
  until: number;
  /** The tick the hold is on the stacks, and the tick the stacks go. */
  touch: number;
  letGo: number;
  /** The middle of the highest stack's top face as it lay, room metres. */
  top: Vec3;
  /** Where that stack lands. */
  to: Vec3;
  /** The way his hand pushes them, flat, a unit: the same for every stack of the move (`slideBackRoad`). Absent (a plan made by hand): toward `to`. */
  road?: readonly [number, number];
  returnLift?: number;
  side: ServeSide;
  /** How many things go. */
  count: number;
}

const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);
const smooth = (t: number): number => {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
};
const num = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) ? v : NaN);

const isExtra = (t: Readonly<Thing>): boolean => {
  const d = t.data;
  if (!d || d.mvSeat !== "Sal" || d.mvKind !== "take_back" || d.mvAction !== SLIDE_BACK_ACTION) return false;
  if (t.kind !== "stack" && t.kind !== "roll") return false;
  if (typeof d.mvArgs !== "string" || !d.mvArgs.includes(`"${SLIDE_BACK_MARK}"`)) return false;
  return Number.isFinite(num(d.mvSince)) && Number.isFinite(num(d.mvUntil)) && num(d.mvUntil) > num(d.mvSince);
};

/** The plan's last tick (exclusive) for a slide back. */
export const slideBackEnd = (b: Readonly<SlideBack>): number => b.letGo + SLIDE_BACK.followTicks + SLIDE_BACK.homeTicks;

/**
 * The slide back that is on at `tick`, read from the things alone: the latest whose plan has not run out.
 * Null when there is none.
 */
export const slideBackIn = (things: readonly Thing[] | undefined, tick: number): SlideBack | null => {
  if (!things || !Number.isFinite(tick)) return null;
  let since = -Infinity;
  for (const t of things) if (t && isExtra(t) && num(t.data.mvSince) <= tick && num(t.data.mvSince) > since) since = num(t.data.mvSince);
  if (!Number.isFinite(since)) return null;
  let top: Thing | null = null;
  let count = 0;
  for (const t of things) {
    if (!t || !isExtra(t) || num(t.data.mvSince) !== since) continue;
    count++;
    if (!top || num(t.data.mvFy) > num(top.data.mvFy) || (num(t.data.mvFy) === num(top.data.mvFy) && t.id < top.id)) top = t;
  }
  if (!top) return null;
  const d = top.data;
  const until = num(d.mvUntil);
  const from: Vec3 = [num(d.mvFx), num(d.mvFy), num(d.mvFz)];
  if (!from.every((v) => Number.isFinite(v))) return null;
  // The table's own touch for this move (his giver's, from the performance his body plays), when it has one
  // inside the action; else a fixed way before the action's end. The stacks go on the tick after the action
  // ends or is cut: the table's rule (onmove.ts), not this file's.
  const cut = typeof d.mvCut === "number" && Number.isFinite(d.mvCut) ? d.mvCut : until;
  const letGo = Math.min(until, cut);
  const asked = top.heldBy === null ? stepsOnMove(things, top) : null;
  const given = asked && !asked.alone && Number.isFinite(asked.steps.touch) ? asked.steps.touch : NaN;
  const least = since + SLIDE_BACK.reachLeastTicks;
  const touch = given >= least && given <= letGo ? given : slideBackTouch(since, letGo);
  const to: Vec3 = asked ? [asked.move.to[0], asked.move.to[1], asked.move.to[2]] : [top.p[0], top.p[1], top.p[2]];
  const half = kindOf(top.kind).size[1] * 0.5;
  const b: SlideBack = { since, until, touch, letGo: Math.max(touch, letGo), top: [from[0], from[1] + half, from[2]], to, road: slideBackRoad(from, seatIn(d.mvArgs), to), side: from[0] < 0 ? "R" : "L", count, returnLift: num(d.mvReturnLift) || 0 };
  return tick < slideBackEnd(b) ? b : null;
};

/** The touch with none from the table's giver: a fixed way before the let go, and never a shorter reach than `reachLeastTicks`. */
export const slideBackTouch = (since: number, letGo: number): number => Math.max(since + SLIDE_BACK.reachLeastTicks, letGo - SLIDE_BACK.touchBeforeEndTicks);

/** The seat named first in the action's args as the table stamps them (a string of JSON), or null. */
const seatIn = (args: unknown): string | null => {
  if (typeof args !== "string") return null;
  const m = /^\["([^"]+)"/.exec(args);
  return m ? m[1]! : null;
};

/**
 * The way his hand pushes the stacks, flat, a unit: from the highest stack toward the place the money of the
 * seat they go back to stands in (the table's layout), so every stack of the move has the same road whatever
 * its own landing is; with no such seat toward `to`; toward the player's seat when they go nowhere.
 */
export const slideBackRoad = (top: Readonly<Vec3>, seat: string | null | undefined, to?: Readonly<Vec3> | null): [number, number] => {
  let x = NaN, z = NaN;
  if (typeof seat === "string" && (SEAT_NAMES as readonly string[]).includes(seat)) {
    const at = placeOf(`money.${seat}`).at;
    x = at[0] - top[0];
    z = at[1] - top[2];
  } else if (to) {
    x = to[0] - top[0];
    z = to[2] - top[2];
  }
  const d = Math.hypot(x, z);
  return d > 1e-6 ? [x / d, z / d] : [0, 1];
};

const roadOf = (b: Readonly<Pick<SlideBack, "top" | "road"> & Partial<Pick<SlideBack, "to">>>): readonly [number, number] => b.road ?? slideBackRoad(b.top, null, b.to);

/**
 * How far along the road the hold is from where it touched, metres: none to the touch; `pushM` by the square
 * of the time from the touch to the let go (the stacks in his hand go with it); then the follow, eased out.
 */
export const slideBackWayAt = (touch: number, letGo: number, tick: number): number => {
  if (!(tick > touch)) return 0;
  const pushed = letGo > touch ? SLIDE_BACK.pushM : 0;
  if (tick <= letGo) {
    const u = (tick - touch) / (letGo - touch);
    return pushed * u * u;
  }
  const f = clamp((tick - letGo) / SLIDE_BACK.followTicks, 0, 1);
  return pushed + SLIDE_BACK.followM * (1 - (1 - f) * (1 - f));
};

/** Where the hold stands on the stacks: behind the top stack's middle against its road, a little over its top. */
export const slideBackHoldOn = (b: Readonly<Pick<SlideBack, "top" | "road"> & Partial<Pick<SlideBack, "to">>>): Vec3 => {
  const [rx, rz] = roadOf(b);
  return [b.top[0] - rx * SLIDE_BACK.behindM, Math.max(b.top[1] + SLIDE_BACK.overM, TABLE.feltY + 0.022), b.top[2] - rz * SLIDE_BACK.behindM];
};

/** Where the hold is on a tick from the touch on: on the stacks, then along their road by `slideBackWayAt`. */
export const slideBackHoldAt = (b: Readonly<Pick<SlideBack, "top" | "road" | "touch" | "letGo" | "returnLift"> & Partial<Pick<SlideBack, "to">>>, tick: number): Vec3 => {
  const on = slideBackHoldOn(b);
  const [rx, rz] = roadOf(b);
  const way = slideBackWayAt(b.touch, b.letGo, tick);
  const up = smooth((tick - b.touch) / Math.max(1, (b.letGo - b.touch) * 0.6));
  const down = smooth((tick - b.letGo) / SLIDE_BACK.followTicks);
  return [on[0] + rx * way, on[1] + (b.returnLift ?? 0) * up * (1 - down), on[2] + rz * way];
};

/**
 * THE GIVER'S HALF (./handsteps.ts asks it for a stack of the extra): the touch, the let go and the hold's place
 * as this plan lays his hand, from the move alone, so the table has the stacks ride the hand that is drawn.
 * The touch is the plan's own (`slideBackTouch`), the let go the action's last tick, and the place the same
 * for every stack of the move (`move.top`, the highest; the road by the seat in the args). Null: not the extra,
 * or a move with no action's end or no top.
 */
export const slideBackStepsOf = (move: Readonly<HandMove>): HandSteps | null => {
  if (move.kind !== "take_back" || move.action !== SLIDE_BACK_ACTION || move.args?.[1] !== SLIDE_BACK_MARK) return null;
  if (move.thingKind !== "stack" && move.thingKind !== "roll") return null;
  const since = move.actionSince;
  const until = move.actionUntil;
  const highest = move.top ?? move.from;
  if (typeof until !== "number" || !(until > since) || !highest.every((v) => Number.isFinite(v))) return null;
  const letGo = until;
  const touch = Math.max(move.first, slideBackTouch(since, letGo));
  if (touch > letGo) return null;
  const seat = typeof move.args?.[0] === "string" ? move.args[0] : null;
  const half = kindOf(move.thingKind).size[1] * 0.5;
  const b = { top: [highest[0], highest[1] + half, highest[2]] as Vec3, road: slideBackRoad(highest, seat, move.to), touch, letGo, returnLift: move.returnLift };
  return { touch, letGo, holdAt: (tick: number) => slideBackHoldAt(b, Math.min(Math.max(tick, touch), letGo)) };
};

/** The man's state as the plan reads it: an action of the game started after the let go takes his arm. */
export interface SlidingMan {
  action: string;
  actionSince: number;
  busyUntil: number | null;
}

/**
 * How much of the plan there is on a tick, 0 to 1: in over the reach, whole on the stacks and after them, out
 * on the way home; and out within `yieldTicks` of an action of the game that starts after the let go.
 */
export const slideBackShare = (b: Readonly<SlideBack>, tick: number, man?: Readonly<SlidingMan> | null): number => {
  if (tick < b.since || tick >= slideBackEnd(b)) return 0;
  const homeFrom = b.letGo + SLIDE_BACK.followTicks;
  let share = tick < b.touch ? smooth((tick - b.since) / Math.max(1, b.touch - b.since)) : tick < homeFrom ? 1 : 1 - smooth((tick - homeFrom) / SLIDE_BACK.homeTicks);
  if (man && man.busyUntil !== null && man.action !== SLIDE_BACK_ACTION && man.actionSince >= b.letGo) {
    share = Math.min(share, 1 - smooth((tick - man.actionSince + 1) / SLIDE_BACK.yieldTicks));
  }
  return clamp(share, 0, 1);
};

/**
 * How much of what the hold misses is mended on a tick, 0 to 1 (./man.ts asks the rig again with the target
 * moved by the miss): none until the arm's weight is whole (a third of the plan's share), all from two thirds.
 * So the mend starts and ends no step of its own.
 */
export const slideBackMendAt = (b: Readonly<SlideBack> | null, tick: number, man?: Readonly<SlidingMan> | null): number => (b ? smooth((slideBackShare(b, tick, man) - 1 / 3) * 3) : 0);

/**
 * The lean of his trunk for the slide back, radians: what the place asks of his shoulder as his performance
 * has it on this tick (before any lean of the plan's), by the plan's share. The drawer gives the shoulders it
 * measures and the sum of where his head is drawn (./headdrawn.ts) the ones it keeps: the same rule as his serve's.
 */
export const slideBackLeanAt = (b: Readonly<SlideBack> | null, tick: number, shoulder: Record<ServeSide, Vec3>, palmReachM: number, man?: Readonly<SlidingMan> | null): number => {
  if (!b) return 0;
  const share = slideBackShare(b, tick, man);
  if (share <= 0) return 0;
  // The furthest place the stacks are in his hand: the end of the push.
  const on = slideBackHoldAt(b, b.letGo);
  const sh = shoulder[b.side];
  const d = Math.hypot(on[0] - sh[0], on[1] - sh[1], on[2] - sh[2]);
  return clamp((d - palmReachM - SLIDE_BACK.shoulderForwardM) / SLIDE_BACK.leanSpanM, 0, 1) * SLIDE_BACK.leanMostRad * share;
};

/**
 * The plan for his arm on a tick. `holdNow` is where his performance has the hold of the plan's side on this
 * tick, before the plan; the target goes from there to the stacks and back to there, so the hand never steps
 * at either end.
 * `shoulder` (the rig's shoulders at rest on this tick), where given: on the reach by the time (`anchorTicks`), after it by the arm's weight, the way's far end goes
 * from his performance's hold to his hold at rest by that shoulder (`slideBackRestOf`), so once his arm is the
 * plan's whole the target does not ride his performance's hold, which goes by his body's whole steps. MEASURED
 * riding it, seed 1 by hands: his performance's hold stepped 55.8, 70.4 and 69.6 mm on three steps of his body
 * (+12, +16, +20), the target 57.6, 61.4 and 50.9 mm, his right hold 66.8 mm in a tick (+16; the men's bar 60).
 */
export const slideBackPlanAt = (b: Readonly<SlideBack> | null, tick: number, holdNow: Record<ServeSide, Vec3>, leanRad: number, man?: Readonly<SlidingMan> | null, shoulder?: Readonly<Record<ServeSide, Vec3>> | null): ServePlan | null => {
  if (!b) return null;
  const share = slideBackShare(b, tick, man);
  if (share <= 0) return null;
  // The arm's weight over his performance. From the touch on: three times as fast as the target goes, so on the
  // way home the hand is the plan's whole down to a third of it and the end is the performance's own.
  // On the reach the weight comes in by the time (`handTicks`), and so does the far end of the way (`anchorTicks`).
  const reaching = tick < b.touch;
  const armWeight = reaching ? smooth((tick - b.since) / SLIDE_BACK.handTicks) : smooth(clamp(share * 3, 0, 1));
  const anchor = reaching ? smooth((tick - b.since) / SLIDE_BACK.anchorTicks) : armWeight;
  // On the stacks at the touch; with them along their road to the let go; a short way after them, eased out.
  const at = slideBackHoldAt(b, tick);
  const now = holdNow[b.side];
  const rest = shoulder ? slideBackRestOf(b.side, shoulder[b.side]) : null;
  const from: Vec3 = rest ? [now[0] + (rest[0] - now[0]) * anchor, now[1] + (rest[1] - now[1]) * anchor, now[2] + (rest[2] - now[2]) * anchor] : now;
  // On the reach the hold comes over the stacks from above: a low arc, gone at the touch.
  const arc = tick < b.touch ? 0.03 * Math.sin(Math.PI * share) : 0;
  const target: Vec3 = [from[0] + (at[0] - from[0]) * share, from[1] + (at[1] - from[1]) * share + arc, from[2] + (at[2] - from[2]) * share];
  return { phase: "sliding", side: b.side, target, armWeight, leanRad, carrying: false, underTable: false };
};
