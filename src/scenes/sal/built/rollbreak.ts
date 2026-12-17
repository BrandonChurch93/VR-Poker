// SAL'S HAND ON A ROLL OF THE PLAYER'S THAT THE GAME BREAKS (his action "break a roll"; the lead's B8695,
// Dec 16, 2026: "you own the matching dealer hand for real seed 5 roll_break"). The shape was agreed with the
// table's builder (8:00 and 8:03 AM MT): the table stamps the roll as his move "roll_in" and each stack of its
// change as his move "change_out" (table/money.ts `breakRoll`, table/handsteps.ts), and this file gives the
// steps of his hand for both and lays his arm by them.
//
// MEASURED before (the table's builder, tests/table.awardride BYHANDS=1 SEED=5, the roll broken on tick 21476,
// his action 21480 to 21532): the roll went alone to his hold point, his nearest bone 127 mm from it at the
// least; the five stacks left one point in the air, 144 to 162 mm from his nearest bone. His built body has no
// part for the action (./PLAYED.md): it stands in its home pose.
//
// The ticks are his script's own for the action (puppet/actions.ts, "break a roll": the grab at 0.30 of it at
// the roll, 0.55 at his own money, the release at 0.82 before the player), D = the action's ticks:
//
//   since .. grab       his hold goes from where his body has it to the roll where it lies, his hooked fingers
//                       over it (THE REACH, below); his trunk leans as far as the place asks. A roll
//                       his arm does not reach has no steps: it goes alone, and his hand goes for the change
//   grab .. money       the roll is in his hand (the table has it ride his hold) and goes `inTowardMoneyM`
//                       toward his own money, over the felt; on the last tick of it the roll goes out of the game
//                       (the table's rule) and the stacks of its change are in his hand
//   money .. release    the stacks ride his hold, one over the other, back before the player; over the last
//                       `pushTicks` the hold goes `pushM` along the road to the player's money, from standing to
//                       the pace of the let go, so the stacks are moving when he lets go (the lead's B8625)
//   release .. + follow the stacks go on alone (the table's slide); the hold goes after them a short way
//   .. + home           the arm's weight and the lean go out
//
// A pure function of the table's stamps and the tick: nothing is kept from draw to draw, a seek to any tick
// finds the same plan. No tick of the game, of his action or of the table's is changed, and no count or owner.
// What it does not do: his fingers do not close on the roll or on the stacks (the hand is laid as the slide
// back's is); the roll is not seen going into a pocket; his trunk is not turned and he does not rise for it, so
// it reaches no further than his arm does from his seat.
import type { Thing, ThingsSlice, Vec3 } from "../../../core/world";
import { kindOf } from "../../table/kinds";
import { pathAt, pathEnd } from "../../table/cards";
import { clockNumbers, type ShowcaseConfig } from "../../../core/config";
import type { HandMove, HandSteps, StepsGiver } from "../../table/handsteps";
import { FINE_PIVOTS, fineAskOf, fineBendFor, fineHoldAt, fineOwn, fineRollArgs, fineRollStepsOf, fineRoom } from "./fine";
import { LINE, SEAT_NAMES, TABLE, pileSpots, placeOf } from "../../table/layout";
import { isPastLineOf, moneyOf, stacksWorth } from "../../table/money";
import { MAX_LEAN_RAD, type ServePlan } from "./serve";
import { SLIDE_BACK, slideBackEnd, slideBackShare, type SlideBack, type SlidingMan } from "./slideback";

export const ROLL_BREAK_ACTION = "break a roll";
/** The table's kinds for the roll and for a stack of its change (table/handsteps.ts, `HandMoveKind`). */
export const ROLL_IN = "roll_in";
export const CHANGE_OUT = "change_out";
/**
 * A COLLECTED PRICE GIVEN BACK (table/owedback.ts; the lead's B9436 and B9442, Dec 16, 2026: "cash out of a real
 * hold, remaining in the dealer's named gesture, no duplicate, no new payment or poker timing"). The table has the
 * stacks in his hand (where "man") as his move "refund" to the player's pile. His hand for it is this file's
 * "break a roll" with no roll: it goes to where the change is in it, carries the stacks out as a change's and lets
 * them go before the player. Only the action he began FOR it is its (its argument is `REFUND`, and it began no
 * earlier than the tick before the stamp's first), and that action is no roll's: a roll's break takes no stack
 * of a refund and a refund's gesture no piece of a roll (the lead's B9457: "an ordinary break cannot be consumed
 * as a refund or vice versa"). What the other is written on goes alone, as before this.
 */
export const REFUND = "refund";
const freshFor = (since: unknown, first: unknown): boolean => typeof since === "number" && typeof first === "number" && since >= first - 1;
/** Whether an action's arguments (a list, or the list as the stamp writes it) say the gesture that hands a price back. */
const isBackAsk = (args: unknown): boolean => {
  if (Array.isArray(args)) return args[0] === REFUND;
  if (typeof args !== "string" || args.length < 4) return false;
  try {
    const a: unknown = JSON.parse(args);
    return Array.isArray(a) && a[0] === REFUND;
  } catch {
    return false;
  }
};

/** Shares of the action, ticks and metres of the plan. The three shares are his script's; the rest a design choice of this file. */
export const ROLL_BREAK = {
  /** The shares of the action at which his script's hand grabs the roll, is at his own money, and releases (puppet/actions.ts). */
  grabAt: 0.3,
  moneyAt: 0.55,
  releaseAt: 0.82,
  /**
   * His right shoulder as he sits in his home pose (he has no part for the action), his chest not turned, in
   * the room. MEASURED seed 4, tick 28464, the rough body: his upper arm's root at -335, 1008, -815 mm (seed 5,
   * tick 21480, his chest turned 9 degrees by his look at Vince: -333, 1007, -870 mm).
   */
  restShoulder: [-0.335, 1.008, -0.815] as Vec3,
  /**
   * THE REACH. His hand comes down over the roll: the hold (the cup of his palm, MEASURED 20 to 38 mm under the
   * bones of his palm) stands `gripBeforeM` short of the roll's middle on the line from his shoulder and
   * `gripOverM` over it, so his knuckles are over its far side and his fingers go down behind it. MEASURED
   * before this (889fdf2a9f, seed 5 by hands, the roll past the line at -115, 40 mm): the hold was asked 125 mm
   * from the roll's middle, his fingertips at its near side, because his arm reached no further: the look he
   * was in (at Vince) had his chest turned 9 to 17 degrees from the roll and his right shoulder about 100 mm
   * back (the drawer now turns that out for the reach, ./man.ts). A roll whose hold is over `reachMostM` from
   * his shoulder at rest is not reached: no steps are given for it (the table then has it go alone and says
   * so). MEASURED, his trunk leaned all the rig allows (27 degrees), his arm not stretched: the roll at
   * -115, 91 mm (0.940 m) is reached with 30 of his arm's 545 mm to spare; the player's own rolls where they
   * lie at home (-165, 292 mm: 1.124 m) are not.
   */
  gripBeforeM: 0.02,
  gripOverM: 0.008,
  reachMostM: 0.95,
  /** The furthest place before the player his fingers have the change at, flat: the hold stands `outBeforeM` short of it (MEASURED seeds 1, 2, 5 by hands: the extra and the roll lay there, at -115, 40 mm). */
  outAt: [-0.115, 0.04] as readonly [number, number],
  outBeforeM: 0.12,
  /** With the roll in his hand the hold goes this far toward his own money, and this high over the felt. */
  inTowardMoneyM: 0.15,
  carryOverFeltM: 0.08,
  /** The last ticks before the release the hold pushes this far along the road, by the square of the time (the slide back's push). */
  pushTicks: 8,
  pushM: SLIDE_BACK.pushM,
  /** After the let go the hold follows the change this far along the road (the slide back's ticks). */
  followM: 0.02,
  /**
   * The change in his hand: its pillar's top face stands this far under the hold, its middle this far before
   * the hold on the line from his shoulder: under his knuckles, his fingertips over its far edge.
   */
  pillarTopUnderM: 0.03,
  pillarBeforeM: 0.09,
  /**
   * At the let go the lowest stack's underside is this far over the felt; the hold no lower over the felt than
   * `holdLeastOverFeltM` (MEASURED: his fingertips' last bones hang 53 mm under the hold).
   */
  outClearM: 0.001,
  holdLeastOverFeltM: 0.085,
  /**
   * HIS TRUNK'S LEAN is what the hold's place asks on the tick and no more: the least lean, up to the rig's most,
   * that brings his shoulder within `holdReachM` of the hold. MEASURED on the rough body (seed 4, tick 28480):
   * his trunk leans about spine_1 at y 513, z -859 mm (`leanPivot`); with his arm out the rig brings his
   * shoulder 30 mm in and 135 mm forward by his collarbone (`collarM`); at full stretch (544 of 545 mm to the
   * wrist) the hold stands 599 mm from his shoulder. MEASURED with more lean than that (the slide back's rule,
   * the same lean on every tick): with his shoulder near the hold his arm is bent (shoulder to wrist 365 to
   * 450 mm) and the hold stepped 61 to 112 mm in a tick.
   */
  /**
   * THE REACH'S PACE. The hold goes the way to the roll at an even pace: it gathers it over the first
   * `reachRampShare` of the reach and loses it over the last, so its most in a tick is 1.25 of the mean and not
   * the 1.5 of an ease in and out. MEASURED with the slide back's ease (the plan's share, and the rig's own
   * weight of the arm on top of it), the roll 570 to 620 mm from where his hand lay: 61 to 71 mm in a tick on
   * 3 ticks of the reach. `reachArcM`: the hold comes over the roll from above, this high at the middle of the way.
   */
  reachRampShare: 0.2,
  reachArcM: 0.03,
  leanPivot: [0.513, -0.859] as readonly [number, number],
  collarM: [0.03, 0.135] as readonly [number, number],
  holdReachM: 0.585,
} as const;

/** One roll break, as the stamps on its things say it. A slide back's ticks and side, and its own. */
export interface RollBreak extends SlideBack {
  /** The tick the roll goes out of his hand and the change is in it. `touch` is the grab, `letGo` the release. */
  money: number;
  /** The middle of the roll where it lay, or null when the roll is no longer among the things. */
  lay: Vec3 | null;
  /** How many stacks its change is. */
  of: number;
}

const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);
const smooth = (t: number): number => {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
};
const num = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) ? v : NaN);

/** The grab, the tick at his money and the release of an action from `since` to `until`: his script's shares of it, whole ticks, in order. */
export const rollBreakTicks = (since: number, until: number): { grab: number; money: number; release: number } => {
  const d = Math.max(0, until - since);
  const grab = since + Math.round(ROLL_BREAK.grabAt * d);
  const money = Math.max(grab + 1, since + Math.round(ROLL_BREAK.moneyAt * d));
  const release = Math.max(money + 1, since + Math.round(ROLL_BREAK.releaseAt * d));
  return { grab, money, release };
};

/** The road the change is let go on, flat, a unit: from the out place toward the money of the seat it is for (the player's when none is named). */
export const rollBreakRoad = (seat?: string | null): [number, number] => {
  const name = typeof seat === "string" && (SEAT_NAMES as readonly string[]).includes(seat) && seat !== "Sal" ? seat : "You";
  const at = placeOf(`money.${name}`).at;
  const x = at[0] - ROLL_BREAK.outAt[0];
  const z = at[1] - ROLL_BREAK.outAt[1];
  const d = Math.hypot(x, z);
  return d > 1e-6 ? [x / d, z / d] : [0, 1];
};

const STACK_HIGH = kindOf("stack").size[1];

/** The line his arm goes out on to a place, flat, a unit: from his shoulder at rest. */
export const rollBreakArmLine = (x: number, z: number): [number, number] => {
  const dx = x - ROLL_BREAK.restShoulder[0];
  const dz = z - ROLL_BREAK.restShoulder[2];
  const d = Math.hypot(dx, dz);
  return d > 1e-6 ? [dx / d, dz / d] : [0, 1];
};

/** Where the hold stands with his fingers on the roll as it lies: short of its middle on his arm's line, over it. */
export const rollBreakHoldOnRoll = (lay: Readonly<Vec3>): Vec3 => {
  const u = rollBreakArmLine(lay[0], lay[2]);
  return [lay[0] - u[0] * ROLL_BREAK.gripBeforeM, lay[1] + ROLL_BREAK.gripOverM, lay[2] - u[1] * ROLL_BREAK.gripBeforeM];
};

/** Whether his arm reaches a roll that lies at `lay`: its hold within `reachMostM` of his shoulder at rest. */
export const rollBreakReaches = (lay: Readonly<Vec3> | null | undefined): boolean => {
  if (!lay || !lay.every((v) => Number.isFinite(v))) return false;
  const h = rollBreakHoldOnRoll(lay);
  const sh = ROLL_BREAK.restShoulder;
  return Math.hypot(h[0] - sh[0], h[1] - sh[1], h[2] - sh[2]) <= ROLL_BREAK.reachMostM;
};

/** His arm's line to the out place: the change stands on it in his hand. */
const OUT_LINE = rollBreakArmLine(ROLL_BREAK.outAt[0], ROLL_BREAK.outAt[1]);

/** Where the hold stands at the release with `of` stacks in it: short of the out place, their pillar's underside just over the felt. */
export const rollBreakHoldOut = (of: number): Vec3 => {
  const n = Math.max(1, Math.trunc(Number.isFinite(of) ? of : 1));
  const y = Math.max(TABLE.feltY + ROLL_BREAK.holdLeastOverFeltM, TABLE.feltY + ROLL_BREAK.outClearM + n * STACK_HIGH + ROLL_BREAK.pillarTopUnderM);
  return [ROLL_BREAK.outAt[0] - OUT_LINE[0] * ROLL_BREAK.outBeforeM, y, ROLL_BREAK.outAt[1] - OUT_LINE[1] * ROLL_BREAK.outBeforeM];
};

/** Where the hold has the roll go in: `inTowardMoneyM` from the out place toward his own money, `carryOverFeltM` over the felt. */
export const rollBreakHoldIn = (): Vec3 => {
  const his = placeOf("money.Sal").at;
  const x = his[0] - ROLL_BREAK.outAt[0];
  const z = his[1] - ROLL_BREAK.outAt[1];
  const d = Math.max(1e-6, Math.hypot(x, z));
  return [ROLL_BREAK.outAt[0] + (x / d) * ROLL_BREAK.inTowardMoneyM, TABLE.feltY + ROLL_BREAK.carryOverFeltM, ROLL_BREAK.outAt[1] + (z / d) * ROLL_BREAK.inTowardMoneyM];
};

/** Where stack `nth` of `of` stands against the hold while it is in his hand: `nth` 0 the lowest (the first to go, the table's order). */
export const rollBreakInHand = (nth: number, of: number): Vec3 => {
  const n = Math.max(1, Math.trunc(Number.isFinite(of) ? of : 1));
  const i = clamp(Math.trunc(Number.isFinite(nth) ? nth : 0), 0, n - 1);
  return [OUT_LINE[0] * ROLL_BREAK.pillarBeforeM, -ROLL_BREAK.pillarTopUnderM - STACK_HIGH * 0.5 - (n - 1 - i) * STACK_HIGH, OUT_LINE[1] * ROLL_BREAK.pillarBeforeM];
};

type Way = Pick<RollBreak, "touch" | "money" | "letGo" | "lay" | "of" | "road">;

/** The first tick of the push before the release. */
const pushFrom = (b: Readonly<Way>): number => Math.max(b.money + 1, b.letGo - ROLL_BREAK.pushTicks);

/**
 * Where the hold is on a tick from the grab on: on the roll; with it to the in place; with the change back to
 * `pushM` short of the out place; along the road to it by the square of the time; then a short way on, eased out.
 * A closed form of the tick.
 */
export const rollBreakHoldAt = (b: Readonly<Way>, tick: number): Vec3 => {
  const road = b.road ?? rollBreakRoad(null);
  const out = rollBreakHoldOut(b.of);
  const inAt = rollBreakHoldIn();
  if (tick <= b.money) {
    // A roll he does not reach goes alone: his hand goes to where the change is in it.
    if (!b.lay) return inAt;
    const on = rollBreakHoldOnRoll(b.lay);
    if (!(tick > b.touch)) return on;
    const u = smooth((tick - b.touch) / Math.max(1, b.money - b.touch));
    return [on[0] + (inAt[0] - on[0]) * u, on[1] + (inAt[1] - on[1]) * u, on[2] + (inAt[2] - on[2]) * u];
  }
  const from = pushFrom(b);
  const start: Vec3 = [out[0] - road[0] * ROLL_BREAK.pushM, out[1], out[2] - road[1] * ROLL_BREAK.pushM];
  if (tick <= from) {
    const u = smooth((tick - b.money) / Math.max(1, from - b.money));
    return [inAt[0] + (start[0] - inAt[0]) * u, inAt[1] + (start[1] - inAt[1]) * u, inAt[2] + (start[2] - inAt[2]) * u];
  }
  if (tick <= b.letGo) {
    const w = (tick - from) / Math.max(1, b.letGo - from);
    const way = ROLL_BREAK.pushM * w * w;
    return [start[0] + road[0] * way, start[1], start[2] + road[1] * way];
  }
  const f = clamp((tick - b.letGo) / SLIDE_BACK.followTicks, 0, 1);
  const way = ROLL_BREAK.followM * (1 - (1 - f) * (1 - f));
  return [out[0] + road[0] * way, out[1], out[2] + road[1] * way];
};

/**
 * THE GIVER'S HALF (./handsteps.ts asks it for the roll and for each stack of its change): the touch, the let go
 * and the hold's place as this plan lays his hand, from the move alone. The roll: from the grab to the tick at
 * his money, riding as it lay under the hold. A stack of the change: from that tick to the release, at its own
 * place in his hand's pillar (the move says it is out of his hand: the table has it ride AT the place given).
 * Null: another move, or one with no action's end.
 */
export const rollBreakStepsOf = (move: Readonly<HandMove>): HandSteps | null => {
  const kind = move.kind as string;
  if ((kind !== ROLL_IN && kind !== CHANGE_OUT && kind !== REFUND) || move.action !== ROLL_BREAK_ACTION) return null;
  const since = move.actionSince;
  if ((kind === REFUND) !== isBackAsk(move.args) || (kind === REFUND && !freshFor(since, move.first))) return null;
  const until = move.actionUntil;
  if (typeof until !== "number" || !Number.isFinite(since) || !(until > since)) return null;
  // A break he stands for is laid by his standing body (`makeSalRollHomeGiver`): this seated plan has no step of it.
  if (fineAskOf(move.args)?.kind === "roll") return null;
  const { grab, money, release } = rollBreakTicks(since, until);
  const road = rollBreakRoad(null);
  if (kind === ROLL_IN) {
    if (move.thingKind !== "roll" || !rollBreakReaches(move.from)) return null;
    const touch = Math.max(move.first, grab);
    if (touch >= money) return null;
    const b: Way = { touch: grab, money, letGo: release, lay: [move.from[0], move.from[1], move.from[2]], of: 1, road };
    return { touch, letGo: money, holdAt: (tick: number) => rollBreakHoldAt(b, clamp(tick, touch, money)) };
  }
  if (move.thingKind !== "stack") return null;
  const touch = Math.max(move.first, money);
  if (touch >= release) return null;
  const b: Way = { touch: grab, money, letGo: release, lay: null, of: move.of, road };
  const inHand = rollBreakInHand(move.nth, move.of);
  const at = (tick: number): Vec3 => {
    const h = rollBreakHoldAt(b, clamp(tick, touch, release));
    return [h[0] + inHand[0], h[1] + inHand[1], h[2] + inHand[2]];
  };
  const letGo = rollBreakLetGoOf(at, touch, release, move.to);
  return { touch, letGo, holdAt: (tick: number) => at(Math.min(tick, letGo)) };
};

/**
 * THE LET GO OF ONE STACK OF THE CHANGE (the lead's B8845, Dec 16, 2026: "the paid piles move directly toward the
 * pot, the refund directly to You from actual release, all supported until actual let-go"). A stack whose own
 * landing his hand is closing on at the release is let go there, with the push, as ever (the player's). One it
 * is then going away from (the part of the price the pot gets: its landing lies behind the push) is let go on
 * the tick of its ride on which his hand closes on that landing the most, flat: it leaves his hand going toward
 * where it lands. MEASURED before (wrist_guide_builder's cases on 1a6ed23a4, f310f46457): all five were let go on
 * the one tick of the push toward the player, the pot's 117.7 to 192.9 mm from their landings and going away
 * (to 130.1 and 202.9 mm). A stack his hand closes on at no tick of its ride: the release, as before.
 */
export const rollBreakLetGoOf = (at: (tick: number) => Vec3, touch: number, release: number, to: Readonly<Vec3> | null | undefined): number => {
  if (!to || !to.every((v) => Number.isFinite(v))) return release;
  const far = (tick: number): number => {
    const p = at(tick);
    return Math.hypot(p[0] - to[0], p[2] - to[2]);
  };
  if (far(release) < far(release - 1)) return release;
  // The stacks of one price go together, the top with what is under it: the tick of his hand's longest step, where
  // it closes on this landing then (one tick for every stack, whatever its own landing).
  let fast = release;
  let long = 0;
  for (let t = touch + 1; t < release; t++) {
    const a = at(t);
    const b = at(t - 1);
    const d = Math.hypot(a[0] - b[0], a[2] - b[2]);
    if (d > long) {
      long = d;
      fast = t;
    }
  }
  if (fast < release && far(fast) < far(fast - 1)) return fast;
  let best = release;
  let most = 0;
  for (let t = touch + 1; t < release; t++) {
    const closes = far(t - 1) - far(t);
    if (closes > most) {
      most = closes;
      best = t;
    }
  }
  return best;
};

/** Whether a stamp's action is the one laid by his standing body (./fine.ts, a roll at the player's place): then this file's seated plan is not its. */
const standsFor = (args: unknown): boolean => {
  if (typeof args !== "string" || args.length < 8) return false;
  try {
    const a: unknown = JSON.parse(args);
    return Array.isArray(a) && fineAskOf(a)?.kind === "roll";
  } catch {
    return false;
  }
};

// A ROLL THAT LIES AT THE PLAYER'S PLACE, FOR A PRICE (the lead's B8773, B8783 and B8790, Dec 16, 2026: "give Sal
// a real break at the start of the purchase"; "build reach without violating arm length"; the table may wait
// past the 52 ticks). MEASURED: seated, his hold on the home roll (-165, 292) is 1.124 m from his shoulder at
// rest and no bend of his brings his arm to it; he must rise 200 mm at the least. His take of a price is that
// move (./fine.ts), so the break is laid by it: the puppet writes the hold's places below as the action's
// arguments and gives it the take's pace; the drawer, his head's reading and this giver read the same step.

/**
 * THE CHANGE OF A BREAK HE STANDS FOR IS SET DOWN WHERE IT LIES. His hand carries it back to the player's piles
 * and lets each stack go at its own place: nothing slides on after his let go. `overM` is how far over the
 * highest stack's top face his hold stands at the let go; `knuckles` is where the roots of his middle and ring
 * fingers stand from his hold, flat, in the room, his hand turned as it rests (MEASURED on the rough body, night
 * seed 1987, steps 30 to 82 of the break: middle_1_R at 9, 42, 33 mm and ring_1_R at -20, 27, 42 mm from the
 * hold, the same on every step): the stacks' middle is set under them. `downM`: his hold comes down this far
 * on them in the last steps. `apartMostM`: a stack that lands further than this from that middle, flat, is not
 * his hand's (a reserve pile on the rail): the giver answers nothing for it.
 */
export const ROLL_HOME = {
  overM: 0.004,
  knuckles: [-0.0055, 0.0375] as readonly [number, number],
  downM: 0.03,
  apartMostM: 0.09,
  /** A wad with the pot's part on it (`rollHomeHoldOut`): how far in the highest stack of the pillar his hold stands. */
  wadInM: 0.002,
  /**
   * A STACK OF THE PLAYER'S THAT RIDES OUT OF HIS GRIP (the lead's B9942, Dec 17, 2026: "the lonely fifth stack in
   * column two of change stack.You.16, seed 6, 61.2 vs 60 mm ... a fit without disturbing any other stack or the
   * existing two-in-column case ... no bar changes"). MEASURED (night seed 6, the break of tick 68928, rough,
   * every tick of its 109 in his hand): two of the player's three stacks land in one pile, the third alone in the
   * other; that one rode 45.6 mm under the tip of his ring finger and 40.9 mm from it flat, 61.2 mm from the
   * nearest bone. `bones`: the bones of his right hand from his hold on that carry, the same on every tick of it.
   * A stack whose middle rides further than `barM` from every one of them (the table's own bar,
   * tests/table.awardride) rides flat toward the one that needs the least, as far as brings it within `gripM` of
   * it (5.0 mm that one), and goes from there to its place when he lets it go. None that rides within the bar is
   * moved. (Lifted to him instead, MEASURED: the table's way of the pot's two stacks went that much higher over it.)
   */
  barM: 0.06,
  gripM: 0.058,
  bones: [
    [-0.0289, 0.0056, -0.0702], [0.0366, 0.0588, 0.0181], [0.0534, 0.0636, 0.0561], [0.0685, 0.0584, 0.0812],
    [-0.0486, 0.0168, 0.0499], [-0.041, 0.0175, 0.0843], [-0.0324, 0.011, 0.1072], [0.0082, 0.0448, 0.0287],
    [0.0242, 0.0488, 0.0719], [0.0392, 0.0422, 0.1005], [-0.0202, 0.0308, 0.0393], [-0.0078, 0.0333, 0.0803],
    [0.0042, 0.0266, 0.1066], [0.03, 0.0322, -0.0503], [0.0633, 0.0442, -0.0331], [0.0893, 0.0508, -0.016],
  ] as readonly (readonly [number, number, number])[],
};
/**
 * How far, flat (x, z), a stack of the player's rides from its place under his hold toward a bone of his hand
 * (`ROLL_HOME.bones`): `from` is its middle from his hold. [0, 0] for one within the bar, and for one no bone is over.
 */
export const rollHomeIn = (from: Readonly<Vec3>): readonly [number, number] => {
  let near = Infinity;
  let least = Infinity;
  let by: readonly [number, number] = [0, 0];
  for (const b of ROLL_HOME.bones) {
    const flat = Math.hypot(b[0] - from[0], b[2] - from[2]);
    const up = Math.abs(b[1] - from[1]);
    near = Math.min(near, Math.hypot(flat, up));
    if (up >= ROLL_HOME.gripM || flat <= 0) continue;
    const shift = Math.max(0, flat - Math.sqrt(ROLL_HOME.gripM * ROLL_HOME.gripM - up * up));
    if (shift >= least) continue;
    least = shift;
    by = [((b[0] - from[0]) / flat) * shift, ((b[2] - from[2]) / flat) * shift];
  }
  return near <= ROLL_HOME.barM ? [0, 0] : by;
};

/**
 * Where his hold stands at the let go of a home break's change of `n` stacks, or null when it cannot be told.
 * `sent`: the table has sent the change (the end of each stack's way, table/cards.ts). Not yet (the
 * game's own tick): by the table's rule (table/money.ts `nextPile`: the lower of the player's two piles, the
 * first when they are level), counted on the stacks that lie at his two spots.
 */
const rollHomeHoldOut = (things: ThingsSlice, n: number, sent: boolean): { at: Vec3; wad: number | null } | null => {
  const lands: Vec3[] = [];
  if (sent) {
    for (const t of things.list) {
      if (!t || t.kind !== "stack" || t.where !== "man" || !t.data || t.data.mvSeat !== "Sal" || t.data.mvKind !== CHANGE_OUT || t.data.mvAlone === true || typeof t.data.mvSince === "number") continue;
      if (t.data.path !== true) continue;
      const to = pathAt(things.list, t, pathEnd(t)).p;
      if (to.every((v) => Number.isFinite(v))) lands.push([to[0], to[1], to[2]]);
    }
  } else {
    const spots = pileSpots("You").slice(0, 2);
    if (spots.length < 2) return null;
    const counts = spots.map((sp) => things.list.filter((t) => t && t.kind === "stack" && t.where === "table" && Math.hypot(t.p[0] - sp.at[0], t.p[2] - sp.at[1]) <= 0.03).length);
    for (let i = 0; i < n; i++) {
      const pile = counts[1]! < counts[0]! ? 1 : 0;
      lands.push([spots[pile]!.at[0], TABLE.feltY + (counts[pile]! + 0.5) * STACK_HIGH, spots[pile]!.at[1]]);
      counts[pile] = counts[pile]! + 1;
    }
  }
  if (lands.length === 0) return null;
  const middle = (of: readonly Vec3[]): [number, number, number] => {
    let x = 0;
    let z = 0;
    let top = -Infinity;
    for (const p of of) {
      x += p[0] / of.length;
      z += p[2] / of.length;
      top = Math.max(top, p[1] + STACK_HIGH * 0.5);
    }
    return [x, top, z];
  };
  const [x, top, z] = middle(lands);
  // A CHANGE MOST OF WHICH IS THE POT'S (a bet of 4 out of a roll of 5; the lead's B9425 and B9442, the case found by
  // its input: tests/table.awardride LATEBUY=lighter SEED=2, the break of tick 67342). MEASURED before: the middle
  // of all five landings stood by the pot, 1 part in 5 toward the player; his one stack of change landed far from
  // it, the giver answered nothing for it and the table laid it in his pile 45 ticks after the break, 76 ticks
  // before his hand touched the roll; the four of the pot were let go on four ticks, three pairs drawn through
  // one another, one with no bone within 60 mm (69.8 mm). NOW, where a stack of the player's lands further from
  // that middle than his hand holds (`apartMostM`), his hold goes out to the player's stacks alone: they are the
  // wad he sets down (`wad`, their number, written last in the action's arguments), the pot's part rides on
  // them under his hold and is let go on the way (the giver below). The wad's top is counted by the table's rule
  // (the stacks that lie where it lands) and his hold stands the pot's part over it, `wadInM` in the highest
  // stack, so that five stacks hang within his hand (the pot's part is counted from the roll's worth: MEASURED
  // in the case, four of the five landings were written when he began). Every other change (all of it within
  // his hand of the one middle) is as it was.
  const pot = placeOf("pot").at;
  const his = lands.filter((p) => Math.hypot(p[0] - pot[0], p[2] - pot[1]) > LINE.potDiscRadius);
  if (his.length > 0 && his.length < lands.length && his.some((p) => Math.hypot(p[0] - x, p[2] - z) > ROLL_HOME.apartMostM)) {
    const [hx, , hz] = middle(his);
    let high = -Infinity;
    his.forEach((p, i) => {
      const lie = things.list.filter((t) => t && t.kind === "stack" && t.where === "table" && t.data?.path !== true && Math.hypot(t.p[0] - p[0], t.p[2] - p[2]) <= 0.03).length;
      const before = his.slice(0, i).filter((q) => Math.hypot(q[0] - p[0], q[2] - p[2]) <= 0.03).length;
      high = Math.max(high, TABLE.feltY + (lie + before + 1) * STACK_HIGH);
    });
    return { at: [hx - ROLL_HOME.knuckles[0], high + (Math.max(n, lands.length) - his.length) * STACK_HIGH - ROLL_HOME.wadInM, hz - ROLL_HOME.knuckles[1]], wad: his.length };
  }
  return { at: [x - ROLL_HOME.knuckles[0], top + ROLL_HOME.overM, z - ROLL_HOME.knuckles[1]], wad: null };
};

/**
 * The arguments of a break he stands for, or null. The roll is the one the table has sent him and no action of
 * his is written on yet; on the game's own tick, before the table has sent it (the table steps before the game),
 * the one the table will send: its own rule (table/money.ts `breakRoll`: one that lies past the player's line
 * before one that lies at his place; one in his hand is not the dealer's hand's). Null where the roll lies
 * within his seated reach (this file's seated plan) or out of his standing one. `seat` is his root's place and
 * the way it faces. The giver below answers only for a roll that lies where these arguments have his hold.
 */
export const rollBreakHomeArgs = (things: ThingsSlice | undefined, seat: { at: Vec3; forward: Vec3 }): (string | number)[] | null => {
  if (!things || !Array.isArray(things.list)) return null;
  let roll: Thing | null = null;
  for (const t of things.list) {
    if (!t || t.kind !== "roll" || t.where === "away" || !t.data || t.data.mvSeat !== "Sal" || t.data.mvKind !== ROLL_IN || t.data.mvAlone === true) continue;
    if (typeof t.data.mvSince === "number") continue;
    if (!roll || num(t.data.mvFirst) > num(roll.data.mvFirst)) roll = t;
  }
  let lay: Vec3;
  let of: number;
  if (roll) {
    const from: Vec3 = [num(roll.data.mvFx), num(roll.data.mvFy), num(roll.data.mvFz)];
    lay = from.every((v) => Number.isFinite(v)) ? from : [roll.p[0], roll.p[1], roll.p[2]];
    of = stacksWorth(roll);
  } else {
    const rolls = moneyOf(things, "You").filter((t) => t.kind === "roll");
    const lies = (t: Thing): boolean => t.where === "table" && t.heldBy === null && t.data.path !== true;
    const next = rolls.find((t) => lies(t) && isPastLineOf("You", [t.p[0], t.p[2]])) ?? rolls.find(lies) ?? rolls[0];
    if (!next || !lies(next)) return null;
    lay = [next.p[0], next.p[1], next.p[2]];
    of = stacksWorth(next);
  }
  if (!lay.every((v) => Number.isFinite(v)) || rollBreakReaches(lay)) return null;
  const on = rollBreakHoldOnRoll(lay);
  if (fineBendFor(fineOwn(on, seat.at, seat.forward), 1, 1) === null) return null;
  const n = Math.max(1, Math.round(Number.isFinite(of) ? of : 1));
  // A TAKE ONLY: a roll stamped anew for a fresh reach (`rollBreakAgainWaits`) whose change is not waiting on
  // his hand (it is out already) has nothing to carry to the player: his hold stays at his in place to the let
  // go's step and goes home from there.
  const takeOnly = roll !== null && roll.data.mvAgain === true && typeof roll.data.handOffAgain === "number" && !rollBreakChangeIsHis(things, NaN);
  if (takeOnly) {
    const at = rollBreakHoldIn();
    return fineRollArgs(n, on, at, at, at) as (string | number)[];
  }
  const held = rollHomeHoldOut(things, n, roll !== null);
  if (!held || fineBendFor(fineOwn(held.at, seat.at, seat.forward), 1, 1) === null) return null;
  const out = held.at;
  const out0: Vec3 = [out[0], out[1] + ROLL_HOME.downM, out[2]];
  const args = fineRollArgs(n, on, rollBreakHoldIn(), out0, out) as (string | number)[];
  return held.wad === null ? args : [...args, held.wad];
};

/**
 * Whether the table has sent him the roll the arguments of a break he stands for were made for: a roll that is
 * his hand's to bring in ("roll_in"), not gone alone, lying where the arguments have his hold. Asked by his
 * puppet one step into the action: with no such roll (a table that does not give him the roll, or another roll
 * than the one foreseen) he does not stand for it.
 */
export const rollBreakHomeHolds = (things: ThingsSlice | undefined, args: readonly unknown[] | undefined): boolean => {
  const ask = fineAskOf(args);
  if (!ask || ask.kind !== "roll" || !things || !Array.isArray(things.list)) return false;
  for (const t of things.list) {
    if (!t || t.kind !== "roll" || t.where === "away" || !t.data || t.data.mvSeat !== "Sal" || t.data.mvKind !== ROLL_IN || t.data.mvAlone === true) continue;
    const from: Vec3 = [num(t.data.mvFx), num(t.data.mvFy), num(t.data.mvFz)];
    if (!from.every((v) => Number.isFinite(v))) continue;
    const on = rollBreakHoldOnRoll(from);
    if (Math.hypot(on[0] - ask.top[0], on[1] - ask.top[1], on[2] - ask.top[2]) <= 0.001) return true;
  }
  return false;
};

/**
 * Whether a roll the table stamped anew for a fresh reach of his waits for his "break a roll" (table/rollways.ts,
 * `handOffAgain` and `mvAgain`; the lead's B8982: the player carried it away from his touch, let it go, and it
 * lies): stamped for his hand, no action written on it, not gone alone.
 * WITH `seat` (his root's place and the way it faces): only one HIS HAND REACHES AS IT LIES (the lead's B9348, Dec
 * 16, 2026: "own the actual dealer reach when released/outside standing reach ... must be collected once
 * physically available ... without putting a roll across the room in a tick"): within his seated reach
 * (`rollBreakReaches`), or one he stands for (`rollBreakHomeArgs`). A roll that lies out of both is asked no
 * action: nothing is written on it, it lies where it lies and the change stays in his hand; the read is made anew
 * on each step of his, so the action is asked once the roll lies where his hand reaches.
 */
export const rollBreakAgainWaits = (things: ThingsSlice | undefined, seat?: { at: Vec3; forward: Vec3 }): boolean => {
  if (!things || !Array.isArray(things.list)) return false;
  const waits = things.list.filter((t) => !!t && t.kind === "roll" && t.where !== "away" && !!t.data && t.data.mvAgain === true && typeof t.data.handOffAgain === "number" && t.data.mvSeat === "Sal" && t.data.mvKind === ROLL_IN && t.data.mvAlone !== true && typeof t.data.mvSince !== "number");
  if (waits.length === 0) return false;
  if (!seat) return true;
  const layOf = (t: Thing): Vec3 => {
    const from: Vec3 = [num(t.data.mvFx), num(t.data.mvFy), num(t.data.mvFz)];
    return from.every((v) => Number.isFinite(v)) ? from : [t.p[0], t.p[1], t.p[2]];
  };
  return waits.some((t) => rollBreakReaches(layOf(t))) || rollBreakHomeArgs(things, seat) !== null;
};

/**
 * THE SAME READING BY PLACE, for the table to ask before it stamps a roll anew (asked for by the table's builder,
 * Dec 16, 2026, 4:52 PM MT, on the lead's B9355: "ensure the two sides agree on the reachable target"): whether his
 * fresh "break a roll" would take a roll that lies at rest with its middle at `lay` (room metres): within his
 * seated reach, or where he stands for it (his hold on the roll there, and, while the change is still his hand's,
 * his hold at its let go over the player's piles). As `rollBreakAgainWaits` with `seat` answers for a roll stamped
 * there. Nothing is written.
 */
export const rollBreakReachAt = (things: ThingsSlice | undefined, lay: Readonly<Vec3>, seat: { at: Vec3; forward: Vec3 }): boolean => {
  if (!things || !Array.isArray(things.list) || !lay.every((v) => Number.isFinite(v))) return false;
  const at: Vec3 = [lay[0], lay[1], lay[2]];
  if (rollBreakReaches(at)) return true;
  if (fineBendFor(fineOwn(rollBreakHoldOnRoll(at), seat.at, seat.forward), 1, 1) === null) return false;
  if (!rollBreakChangeIsHis(things, NaN)) return true;
  const out = rollHomeHoldOut(things, 1, true);
  return !!out && fineBendFor(fineOwn(out.at, seat.at, seat.forward), 1, 1) !== null;
};

/** Whether the table has given his hand any stack of a broken roll's change that no action is written on yet, or that his action of `since` is written on. */
export const rollBreakChangeIsHis = (things: ThingsSlice | undefined, since: number): boolean =>
  !!things &&
  Array.isArray(things.list) &&
  things.list.some((t) => !!t && t.kind === "stack" && !!t.data && t.data.mvSeat === "Sal" && t.data.mvKind === CHANGE_OUT && t.data.mvAlone !== true && (typeof t.data.mvSince !== "number" || t.data.mvSince === since));

/**
 * Whether a price given back stands in his hand, its way not ended, with no action written on it yet (`REFUND`):
 * what he reads on each step to begin the gesture that hands it back (system.ts). False once the table has written
 * the stamp (with his action or alone), once it has left his hand, and once its way is ended (a night settled).
 */
export const rollBreakRefundWaits = (things: ThingsSlice | undefined): boolean =>
  !!things &&
  Array.isArray(things.list) &&
  things.list.some((t) => !!t && t.kind === "stack" && t.where === "man" && !!t.data && t.data.path === true && t.data.mvSeat === "Sal" && t.data.mvKind === REFUND && t.data.mvAlone !== true && typeof t.data.mvSince !== "number");

/**
 * Whether a broken roll stamped for his hand still waits for his action: no action is written on it, the table has
 * not sent it alone and it is not away. What he reads to keep a "break a roll" he could not begin (system.ts: one
 * asked while he serves).
 */
export const rollBreakStampWaits = (things: ThingsSlice | undefined): boolean =>
  !!things &&
  Array.isArray(things.list) &&
  things.list.some((t) => !!t && t.kind === "roll" && t.where !== "away" && !!t.data && t.data.mvSeat === "Sal" && t.data.mvKind === ROLL_IN && t.data.mvAlone !== true && typeof t.data.mvSince !== "number");

/**
 * THE GIVER OF A BREAK HE STANDS FOR: the roll from the touch to the step it is at his in place, riding as it lay
 * under his hold; a stack of the change from that step to the let go, where it will lie, carried by his hold (ROLL_HOME).
 * The hold is the one his body is drawn with (./fine.ts `fineHoldAt`, on his puppet's steps). Null: another
 * move, an action with no such arguments, or a roll that does not lie where the arguments have his hold.
 */
export const makeSalRollHomeGiver = (cfg: ShowcaseConfig, seat: { at: Vec3; forward: Vec3 }): StepsGiver => {
  const clk = clockNumbers(cfg);
  const k = Math.max(1, Math.round(clk.tickHz / clk.puppetStepHz));
  return (move: Readonly<HandMove>): HandSteps | null => {
    const kind = move.kind as string;
    if (move.seat !== "Sal" || (kind !== ROLL_IN && kind !== CHANGE_OUT) || move.action !== ROLL_BREAK_ACTION) return null;
    const ask = fineAskOf(move.args);
    const since = move.actionSince;
    const until = move.actionUntil;
    if (!ask || ask.kind !== "roll" || typeof until !== "number" || !Number.isFinite(since) || !(until > since)) return null;
    const ticks = until - since;
    const st = fineRollStepsOf(ticks, k);
    const rest = fineRoom(FINE_PIVOTS.holdRest, seat.at, seat.forward);
    const hold = (tick: number): Vec3 => fineHoldAt(Math.max(0, Math.floor((tick - since) / k)), ticks, k, ask, rest).hold;
    if (kind === ROLL_IN) {
      const touch = since + st.touch * k;
      const letGo = since + st.money * k;
      const on = rollBreakHoldOnRoll(move.from);
      if (move.thingKind !== "roll" || move.first > touch || Math.hypot(on[0] - ask.top[0], on[1] - ask.top[1], on[2] - ask.top[2]) > 0.001) return null;
      return { touch, letGo, holdAt: (tick: number) => hold(clamp(tick, touch, letGo)) };
    }
    if (move.thingKind !== "stack") return null;
    const touch = Math.max(move.first, since + st.money * k);
    const letGo = since + st.letGo * k;
    if (touch >= letGo) return null;
    // THE WAD: each stack rides where it will lie, carried by how far his hold is from its place at the let go.
    const out = ask.out ?? ask.to;
    const to = move.to;
    if (Math.hypot(to[0] - (out[0] + ROLL_HOME.knuckles[0]), to[2] - (out[2] + ROLL_HOME.knuckles[1])) > ROLL_HOME.apartMostM) {
      // A stack that lands off his hand and not on the pot's disc (a reserve pile on the rail) is not his hand's.
      const pot = placeOf("pot").at;
      if (Math.hypot(to[0] - pot[0], to[2] - pot[1]) > LINE.potDiscRadius) return null;
      // A STACK OF THE CHANGE THAT LANDS ELSEWHERE (the pot's part of a bet the roll was broken for, in play: the
      // lead's B8953 and B8845, "the paid piles move directly toward the pot ... supported until actual let-go"):
      // it rides over the wad under his hold, the last of the move the lowest, and is let go on the whole step of
      // the carry on which his hand is the nearest its landing, flat: up to there his hand closes on it, after it
      // it goes away. (Not `rollBreakLetGoOf`: MEASURED with it, seed 1987, the stack was carried 399.4 mm to the
      // player's place and let go on +326, the short push there being the tick his hand closed the most.)
      // THE POT'S PART ON A WAD OF THE PLAYER'S (`rollHomeHoldOut`: the wad's number is the arguments' last): it
      // rides on the wad under his hold in the table's order, the last of the move the highest (the table draws a
      // stack let go over the ones before it and over what is still held), and all of it is let go on ONE step,
      // the one on which his hand is the nearest the pot's middle. MEASURED with each let go by its own landing
      // and the last the lowest (the case above): let go on +265, +289, +321 and +329; with one let go and the
      // last the lowest, all six pairs turned over on the tick after it; with the pot's part under the wad, the
      // wad and each of the four. With no wad written: by its own landing, the last the lowest, as before.
      const wad = Array.isArray(move.args) && typeof move.args[14] === "number" && Number.isFinite(move.args[14]) ? move.args[14] : null;
      const over = Math.max(0, move.of - 1 - move.nth);
      const at = (tick: number): Vec3 => {
        const h = hold(clamp(tick, touch, letGo));
        const y = wad === null ? h[1] - ROLL_HOME.overM + (over + 0.5) * STACK_HIGH : h[1] + ROLL_HOME.wadInM - (over + 0.5) * STACK_HIGH;
        return [h[0] + ROLL_HOME.knuckles[0], y, h[2] + ROLL_HOME.knuckles[1]];
      };
      const toward: readonly [number, number] = wad === null ? [to[0], to[2]] : [pot[0], pot[1]];
      let far = letGo;
      let least = Infinity;
      for (let t = touch + 1; t <= letGo; t++) {
        if ((t - since) % k !== 0) continue;
        const p = at(t);
        const d = Math.hypot(p[0] - toward[0], p[2] - toward[1]);
        if (d < least - 1e-9) {
          least = d;
          far = t;
        }
      }
      return { touch, letGo: far, holdAt: (tick: number) => at(Math.min(tick, far)) };
    }
    // (one that would ride out of his grip rides that much nearer a bone of his hand, flat: `ROLL_HOME.bones`)
    const side = rollHomeIn([to[0] - out[0], to[1] - out[1], to[2] - out[2]]);
    return {
      touch,
      letGo,
      holdAt: (tick: number) => {
        const h = hold(clamp(tick, touch, letGo));
        return [to[0] + side[0] + h[0] - out[0], to[1] + h[1] - out[1], to[2] + side[1] + h[2] - out[2]];
      },
    };
  };
};

const isPiece = (t: Readonly<Thing>): boolean => {
  const d = t.data;
  if (!d || d.mvSeat !== "Sal" || d.mvAction !== ROLL_BREAK_ACTION || d.mvAlone === true || standsFor(d.mvArgs)) return false;
  const back = d.mvKind === REFUND && t.kind === "stack" && freshFor(d.mvSince, d.mvFirst);
  if (back !== isBackAsk(d.mvArgs)) return false;
  if (!back && !((d.mvKind === ROLL_IN && t.kind === "roll") || (d.mvKind === CHANGE_OUT && t.kind === "stack"))) return false;
  return Number.isFinite(num(d.mvSince)) && Number.isFinite(num(d.mvUntil)) && num(d.mvUntil) > num(d.mvSince);
};

/**
 * The roll break that is on at `tick`, read from the things alone: the latest whose plan has not run out. Null
 * when there is none. After the roll has gone out of the game the stacks of its change still say it.
 */
export const rollBreakIn = (things: readonly Thing[] | undefined, tick: number): RollBreak | null => {
  if (!things || !Number.isFinite(tick)) return null;
  let since = -Infinity;
  for (const t of things) if (t && isPiece(t) && num(t.data.mvSince) <= tick && num(t.data.mvSince) > since) since = num(t.data.mvSince);
  if (!Number.isFinite(since)) return null;
  let until = NaN;
  let cut = Infinity;
  let lay: Vec3 | null = null;
  let of = 0;
  let stacks = 0;
  for (const t of things) {
    if (!t || !isPiece(t) || num(t.data.mvSince) !== since) continue;
    const d = t.data;
    until = num(d.mvUntil);
    if (typeof d.mvCut === "number" && Number.isFinite(d.mvCut)) cut = Math.min(cut, d.mvCut);
    if (d.mvKind === ROLL_IN) {
      const from: Vec3 = [num(d.mvFx), num(d.mvFy), num(d.mvFz)];
      if (rollBreakReaches(from)) lay = from;
    } else {
      stacks++;
      if (Number.isFinite(num(d.mvOf))) of = Math.max(of, num(d.mvOf));
    }
  }
  if (!Number.isFinite(until)) return null;
  const { grab, money, release } = rollBreakTicks(since, until);
  const road = rollBreakRoad(null);
  const count = Math.max(1, of, stacks);
  const out = rollBreakHoldOut(count);
  // An action cut before the release: his hand lets go there (the table has the pieces go alone from the cut).
  const letGo = Math.max(grab, Math.min(release, cut));
  const b: RollBreak = { since, until, touch: grab, money: Math.min(money, letGo), letGo, top: lay ?? out, to: out, road, side: ROLL_BREAK.outAt[0] < 0 ? "R" : "L", count, lay, of: count };
  return tick < slideBackEnd(b) ? b : null;
};

/** How far the hold at `at` is from his shoulder `sh` (at rest, side `side`) with his trunk leaned `rad` and his arm out. */
const leanedReach = (sh: Readonly<Vec3>, side: "L" | "R", at: Readonly<Vec3>, rad: number): number => {
  const [py, pz] = ROLL_BREAK.leanPivot;
  const c = Math.cos(rad);
  const n = Math.sin(rad);
  const x = sh[0] + (side === "R" ? ROLL_BREAK.collarM[0] : -ROLL_BREAK.collarM[0]);
  const y = py + (sh[1] - py) * c - (sh[2] - pz) * n;
  const z = pz + (sh[1] - py) * n + (sh[2] - pz) * c + ROLL_BREAK.collarM[1];
  return Math.hypot(at[0] - x, at[1] - y, at[2] - z);
};

/** The least lean, radians, 0 to the rig's most, with which the hold at `at` is within `holdReachM` of his shoulder. A closed form: 24 halvings. */
export const rollBreakLeanFor = (sh: Readonly<Vec3>, side: "L" | "R", at: Readonly<Vec3>): number => {
  if (!(leanedReach(sh, side, at, 0) > ROLL_BREAK.holdReachM)) return 0;
  if (leanedReach(sh, side, at, MAX_LEAN_RAD) >= ROLL_BREAK.holdReachM) return MAX_LEAN_RAD;
  let lo = 0;
  let hi = MAX_LEAN_RAD;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (leanedReach(sh, side, at, mid) > ROLL_BREAK.holdReachM) lo = mid;
    else hi = mid;
  }
  return hi;
};

/** The lean of his trunk for the roll break, radians: what the hold's place of the tick asks of his shoulder (the roll's until the grab, the let go's after it), by the plan's share. */
export const rollBreakLeanAt = (b: Readonly<RollBreak> | null, tick: number, shoulder: Record<"L" | "R", Vec3>, _palmReachM: number, man?: Readonly<SlidingMan> | null): number => {
  if (!b) return 0;
  const share = slideBackShare(b, tick, man);
  if (share <= 0) return 0;
  return rollBreakLeanFor(shoulder[b.side], b.side, rollBreakHoldAt(b, clamp(tick, b.touch, b.letGo))) * share;
};

/**
 * How much of a turn of his chest AWAY from the arm that is out is taken off on a tick, 0 to 1: the plan's share.
 * The look's turn of his shoulders is the faces'; one that takes the reaching shoulder back from the roll is
 * eased out over the reach and in again on the way home (./man.ts lays it on his eyes, as his sip's hold does).
 */
export const rollBreakSquareAt = (b: Readonly<RollBreak> | null, tick: number, man?: Readonly<SlidingMan> | null): number => (b ? slideBackShare(b, tick, man) : 0);

/** How much of the way to the roll the hold has gone at `u` of the reach, 0 to 1: an even pace, gathered and lost over `reachRampShare` at each end. */
export const rollBreakReachWay = (u: number): number => {
  const x = clamp(u, 0, 1);
  const r = ROLL_BREAK.reachRampShare;
  const most = 1 / (1 - r);
  if (x < r) return (most * x * x) / (2 * r);
  if (x > 1 - r) return 1 - (most * (1 - x) * (1 - x)) / (2 * r);
  return most * (x - r / 2);
};

/**
 * How much of what the hold misses is mended on a tick, 0 to 1 (./man.ts asks the rig again with the target
 * moved by the miss): none until the arm's weight is whole (a third of the plan's share), all at the grab.
 * The slide back's comes in over a third of the share; MEASURED so here: 10 mm more in a tick at +8.
 */
export const rollBreakMendAt = (b: Readonly<RollBreak> | null, tick: number, man?: Readonly<SlidingMan> | null): number => (b ? smooth((slideBackShare(b, tick, man) - 1 / 3) * 1.5) : 0);

/**
 * The plan for his arm on a tick (his serve's rig lays it, as the slide back's). `holdNow` is where his body has
 * the hold of the plan's side on this tick, before the plan: the target goes from there to the roll and back to
 * there, so the hand steps at neither end.
 */
export const rollBreakPlanAt = (b: Readonly<RollBreak> | null, tick: number, holdNow: Record<"L" | "R", Vec3>, leanRad: number, man?: Readonly<SlidingMan> | null): ServePlan | null => {
  if (!b) return null;
  const share = slideBackShare(b, tick, man);
  if (share <= 0) return null;
  const at = rollBreakHoldAt(b, tick);
  const from = holdNow[b.side];
  const armWeight = smooth(clamp(share * 3, 0, 1));
  let target: Vec3;
  if (tick < b.touch) {
    // THE REACH: the hold is at `rollBreakReachWay` of the way, over a low arc. The rig lays the hold at
    // `armWeight` of the way from where his body has it to the target it is given, so the target is asked that
    // much further: the hold comes out on the way itself.
    const u = (tick - b.since) / Math.max(1, b.touch - b.since);
    const way = rollBreakReachWay(u);
    const arc = ROLL_BREAK.reachArcM * Math.sin(Math.PI * clamp(u, 0, 1));
    const k = armWeight > 1e-4 ? 1 / armWeight : 0;
    target = [from[0] + (at[0] - from[0]) * way * k, from[1] + ((at[1] - from[1]) * way + arc) * k, from[2] + (at[2] - from[2]) * way * k];
  } else {
    target = [from[0] + (at[0] - from[0]) * share, from[1] + (at[1] - from[1]) * share, from[2] + (at[2] - from[2]) * share];
  }
  return { phase: "sliding", side: b.side, target, armWeight, leanRad, carrying: false, underTable: false };
};
