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
//   touch .. letGo      the hold stays on the stacks
//   letGo .. + follow   the stacks go; the hold goes after them a short way along their road
//   .. + home           the arm's weight and the lean go out; his performance has him again
//
// An action of the game that starts after the let go takes his arm at once (`yieldTicks`).
import type { Thing, Vec3 } from "../../../core/world";
import { kindOf } from "../../table/kinds";
import { TABLE } from "../../table/layout";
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
  /** Then the arm goes home over this many ticks. */
  homeTicks: 44,
  /** An action of the game started after the let go has his arm within this many ticks. */
  yieldTicks: 12,
  /** The hold stands this far behind the top stack's middle (against its road) and this far over its top. */
  behindM: 0.012,
  overM: 0.012,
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
} as const;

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
  const touch = given >= least && given <= letGo ? given : Math.max(least, letGo - SLIDE_BACK.touchBeforeEndTicks);
  const to: Vec3 = asked ? [asked.move.to[0], asked.move.to[1], asked.move.to[2]] : [top.p[0], top.p[1], top.p[2]];
  const half = kindOf(top.kind).size[1] * 0.5;
  const b: SlideBack = { since, until, touch, letGo: Math.max(touch, letGo), top: [from[0], from[1] + half, from[2]], to, side: from[0] < 0 ? "R" : "L", count };
  return tick < slideBackEnd(b) ? b : null;
};

/** The way the stacks go, flat, a unit; toward the player's seat when they go nowhere. */
const roadOf = (b: Readonly<SlideBack>): [number, number] => {
  const x = b.to[0] - b.top[0];
  const z = b.to[2] - b.top[2];
  const d = Math.hypot(x, z);
  return d > 1e-6 ? [x / d, z / d] : [0, 1];
};

/** Where the hold stands on the stacks: behind the top stack's middle against its road, a little over its top. */
export const slideBackHoldOn = (b: Readonly<SlideBack>): Vec3 => {
  const [rx, rz] = roadOf(b);
  return [b.top[0] - rx * SLIDE_BACK.behindM, Math.max(b.top[1] + SLIDE_BACK.overM, TABLE.feltY + 0.022), b.top[2] - rz * SLIDE_BACK.behindM];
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
  const on = slideBackHoldOn(b);
  const sh = shoulder[b.side];
  const d = Math.hypot(on[0] - sh[0], on[1] - sh[1], on[2] - sh[2]);
  return clamp((d - palmReachM - SLIDE_BACK.shoulderForwardM) / SLIDE_BACK.leanSpanM, 0, 1) * SLIDE_BACK.leanMostRad * share;
};

/**
 * The plan for his arm on a tick. `holdNow` is where his performance has the hold of the plan's side on this
 * tick, before the plan; the target goes from there to the stacks and back to there, so the hand never steps
 * at either end.
 */
export const slideBackPlanAt = (b: Readonly<SlideBack> | null, tick: number, holdNow: Record<ServeSide, Vec3>, leanRad: number, man?: Readonly<SlidingMan> | null): ServePlan | null => {
  if (!b) return null;
  const share = slideBackShare(b, tick, man);
  if (share <= 0) return null;
  const on = slideBackHoldOn(b);
  const [rx, rz] = roadOf(b);
  // After the let go: a short way after the stacks, eased out.
  const f = tick <= b.letGo ? 0 : clamp((tick - b.letGo) / SLIDE_BACK.followTicks, 0, 1);
  const way = SLIDE_BACK.followM * (1 - (1 - f) * (1 - f));
  const at: Vec3 = [on[0] + rx * way, on[1], on[2] + rz * way];
  const from = holdNow[b.side];
  // On the reach the hold comes over the stacks from above: a low arc, gone at the touch.
  const arc = tick < b.touch ? 0.03 * Math.sin(Math.PI * share) : 0;
  const target: Vec3 = [from[0] + (at[0] - from[0]) * share, from[1] + (at[1] - from[1]) * share + arc, from[2] + (at[2] - from[2]) * share];
  // The arm's weight over his performance: in and out three times as fast as the target goes, so the hand is
  // the plan's whole from a third of the way and the two ends are the performance's own.
  const armWeight = smooth(clamp(share * 3, 0, 1));
  return { phase: "sliding", side: b.side, target, armWeight, leanRad, carrying: false, underTable: false };
};
