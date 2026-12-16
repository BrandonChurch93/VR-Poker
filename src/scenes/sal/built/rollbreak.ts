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
import { FINE_PIVOTS, fineAskOf, fineBendFor, fineHoldAt, fineOwn, fineRollArgs, fineRollPotSteps, fineRollStepsOf, fineRoom } from "./fine";
import { LINE, SEAT_NAMES, TABLE, pileSpots, placeOf } from "../../table/layout";
import { isPastLineOf, moneyOf, stacksWorth } from "../../table/money";
import { MAX_LEAN_RAD, type ServePlan } from "./serve";
import { SLIDE_BACK, slideBackEnd, slideBackShare, type SlideBack, type SlidingMan } from "./slideback";

export const ROLL_BREAK_ACTION = "break a roll";
/** The table's kinds for the roll and for a stack of its change (table/handsteps.ts, `HandMoveKind`). */
export const ROLL_IN = "roll_in";
export const CHANGE_OUT = "change_out";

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
  /**
   * HIS HAND GOES BY HIS BODY'S WHOLE STEPS (the lead's B8825, B8829, B8877 and B8879, Dec 16, 2026: "Target holds,
   * elbows and driven hands stepping together with release"; "64 ticks for the seated break only ... Aim +40/+52/+64
   * with the carry toward the player and the hold at every whole 4-tick step"; "Last go must be strictly before
   * the exclusive actionUntil"). The plan is read at his body's last whole step and the things in his hand stand
   * with it. MEASURED before (the plan moved on every tick; wrist_guide_builder, tests/scene.sal.body-wholestep,
   * seeds 2, 1987, 3): his holds 1.45 to 13.39 mm and his elbow 3.10 to 3.70 mm on the first off-step tick.
   * No step of the hold is over 60 mm: MEASURED, the way from his rest to a roll pushed to -115, 40 mm is 538 mm
   * (the 16 ticks it had are 4 steps of 134 mm), so the reach is `grabStep` steps; the roll is in his hand to
   * `moneyStep`, the change to `releaseStep`; the action is `seatedSteps` steps, the release a step before its
   * end. An action shorter than that (one stamped by hand) has his script's shares, each at a whole step.
   */
  stepTicks: 4,
  seatedSteps: 17,
  grabStep: 10,
  moneyStep: 13,
  releaseStep: 16,
  /** The last step before the release the hold pushes this far along the road. */
  pushM: 0.055,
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
  /** The ticks of one whole step of his body (the plan stands between them). */
  k?: number;
  /**
   * True where the roll was sent before his action began: his hand's first step is on the action's own first tick
   * (the lead's B8905), one step more to the grab. The stamps say it on every tick of the plan alike.
   */
  begun?: boolean;
}

const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);
const smooth = (t: number): number => {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
};
const num = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) ? v : NaN);

/** The grab, the tick at his money and the release of an action from `since` to `until`: his script's shares of it, whole ticks, in order. */
export const rollBreakTicks = (since: number, until: number, k: number = ROLL_BREAK.stepTicks): { grab: number; money: number; release: number } => {
  const kk = Math.max(1, Math.trunc(Number.isFinite(k) ? k : ROLL_BREAK.stepTicks));
  const n = Math.floor(Math.max(0, until - since) / kk);
  if (n >= ROLL_BREAK.seatedSteps) return { grab: since + ROLL_BREAK.grabStep * kk, money: since + ROLL_BREAK.moneyStep * kk, release: since + ROLL_BREAK.releaseStep * kk };
  const grab = Math.max(1, Math.round(ROLL_BREAK.grabAt * n));
  const money = Math.max(grab + 1, Math.round(ROLL_BREAK.moneyAt * n));
  const release = Math.max(money + 1, Math.round(ROLL_BREAK.releaseAt * n));
  return { grab: since + grab * kk, money: since + money * kk, release: since + release * kk };
};

/** How many ticks his seated break lasts: `seatedSteps` of his body's steps (./puppet/system.ts gives the action this length). */
export const rollBreakSeatedTicks = (k: number = ROLL_BREAK.stepTicks): number => ROLL_BREAK.seatedSteps * Math.max(1, Math.trunc(Number.isFinite(k) ? k : ROLL_BREAK.stepTicks));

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

type Way = Pick<RollBreak, "touch" | "money" | "letGo" | "lay" | "of" | "road" | "k">;

const stepOf = (b: Readonly<Way>): number => Math.max(1, Math.trunc(typeof b.k === "number" && Number.isFinite(b.k) ? b.k : ROLL_BREAK.stepTicks));

/** The tick of the push's start: the last whole step before the release. */
const pushFrom = (b: Readonly<Way>): number => Math.max(b.money, b.letGo - stepOf(b));

/**
 * Where the hold is on a tick from the grab on: on the roll; with it to the in place; with the change back to
 * `pushM` short of the out place; along the road to it in the last step; then a short way on, eased out.
 * A closed form of the tick, read at the last whole step of his body (the grab is one): it does not move between.
 * Each leg at an even pace, so its steps are as long as each other.
 */
export const rollBreakHoldAt = (b: Readonly<Way>, at: number): Vec3 => {
  const kk = stepOf(b);
  const tick = Number.isFinite(at) ? at - ((((at - b.touch) % kk) + kk) % kk) : at;
  const road = b.road ?? rollBreakRoad(null);
  const out = rollBreakHoldOut(b.of);
  const inAt = rollBreakHoldIn();
  if (tick <= b.money) {
    // A roll he does not reach goes alone: his hand goes to where the change is in it.
    if (!b.lay) return inAt;
    const on = rollBreakHoldOnRoll(b.lay);
    if (!(tick > b.touch)) return on;
    const u = clamp((tick - b.touch) / Math.max(1, b.money - b.touch), 0, 1);
    return [on[0] + (inAt[0] - on[0]) * u, on[1] + (inAt[1] - on[1]) * u, on[2] + (inAt[2] - on[2]) * u];
  }
  const from = pushFrom(b);
  const start: Vec3 = [out[0] - road[0] * ROLL_BREAK.pushM, out[1], out[2] - road[1] * ROLL_BREAK.pushM];
  if (tick <= from) {
    const u = clamp((tick - b.money) / Math.max(1, from - b.money), 0, 1);
    return [inAt[0] + (start[0] - inAt[0]) * u, inAt[1] + (start[1] - inAt[1]) * u, inAt[2] + (start[2] - inAt[2]) * u];
  }
  if (tick <= b.letGo) {
    const w = (tick - from) / Math.max(1, b.letGo - from);
    const way = ROLL_BREAK.pushM * w;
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
export const rollBreakStepsOf = (move: Readonly<HandMove>, k: number = ROLL_BREAK.stepTicks): HandSteps | null => {
  const kind = move.kind as string;
  if ((kind !== ROLL_IN && kind !== CHANGE_OUT) || move.action !== ROLL_BREAK_ACTION) return null;
  const since = move.actionSince;
  const until = move.actionUntil;
  if (typeof until !== "number" || !Number.isFinite(since) || !(until > since)) return null;
  // A break he stands for is laid by his standing body (`makeSalRollHomeGiver`): this seated plan has no step of it.
  if (fineAskOf(move.args)?.kind === "roll") return null;
  const { grab, money, release } = rollBreakTicks(since, until, k);
  const road = rollBreakRoad(null);
  if (kind === ROLL_IN) {
    if (move.thingKind !== "roll" || !rollBreakReaches(move.from)) return null;
    const touch = Math.max(move.first, grab);
    if (touch >= money) return null;
    const b: Way = { touch: grab, money, letGo: release, lay: [move.from[0], move.from[1], move.from[2]], of: 1, road, k };
    return { touch, letGo: money, holdAt: (tick: number) => rollBreakHoldAt(b, clamp(tick, touch, money)) };
  }
  if (move.thingKind !== "stack") return null;
  const touch = Math.max(move.first, money);
  if (touch >= release) return null;
  const b: Way = { touch: grab, money, letGo: release, lay: null, of: move.of, road, k };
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
  /**
   * THE POT'S PART (./fine.ts `fineRollPotSteps`): the stacks that land in the pot hang under the player's part
   * in his hand, the first he sets down the lowest, the highest of them `potClearM` under the lowest face of the
   * player's part; a landing counts as one named in the arguments within `potSameM`, flat.
   * `potFanM`: each stack of the pot's part lies that far further to his right than the one over it. MEASURED
   * with none (night.first seed 2, the break of tick 63841, three for the pot under two for the player): the
   * lowest, 33 mm under his hold, was 62.9 mm from the nearest joint of his hand (ring_1_R, 28 mm over the hold),
   * over the 60 mm bar; his hand is rolled, the little finger's side the lower (little_1_R 14 mm over the hold,
   * 43 mm to his right of the pile's middle).
   */
  potClearM: 0.002,
  potSameM: 0.001,
  potFanM: 0.008,
};

/**
 * Where his hold stands at the let go of a home break's change of `n` stacks, or null when it cannot be told.
 * `sent`: the table has sent the change (the end of each stack's way, table/cards.ts). Not yet (the
 * game's own tick): by the table's rule (table/money.ts `nextPile`: the lower of the player's two piles, the
 * first when they are level), counted on the stacks that lie at his two spots.
 */
/**
 * Where the stacks of a change the table has sent will lie once his hand has let them go in the order `order`:
 * each one's way's end (the world's own `pathAt`) with those before it lying at their own landings. The table
 * reads a landing the same way (table/onmove.ts `landingOf`: the stacks of one change whose ways end sooner, or
 * on the same tick and earlier in the world's list, lie first), and it ends each way on the tick his hand lays
 * the stack (table/rollways.ts `endChangeWaysWithHand`): so the order of his let goes is the order here.
 */
const changeLandsOf = (list: readonly Thing[], order: readonly Thing[]): Vec3[] => {
  const laid = new Map<Thing, Thing>();
  return order.map((t) => {
    const p = pathAt(laid.size > 0 ? list.map((g) => laid.get(g) ?? g) : list, t, pathEnd(t)).p;
    const at: Vec3 = [p[0], p[1], p[2]];
    laid.set(t, { ...t, p: at, v: [0, 0, 0], where: "table", data: { ...t.data, path: false } } as Thing);
    return at;
  });
};

const rollHomeHoldOut = (things: ThingsSlice, n: number, sent: boolean, seat?: { at: Vec3; forward: Vec3 }): { out: Vec3; pots: { nth: number; hold: Vec3; land: Vec3 }[] } | null => {
  let lands: Vec3[] = [];
  /**
   * Every stack of the change with its way's end (sent only), in the world's list's order: those in his hand,
   * and one whose way has begun (the first leaves a tick after the break; the table puts it back in his hand
   * when his action is written: table/rollways.ts). `lands` has those in his hand, as before.
   */
  const stacks: { t: Thing; to: Vec3 }[] = [];
  if (sent) {
    for (const t of things.list) {
      if (!t || t.kind !== "stack" || (t.where !== "man" && t.where !== "air") || !t.data || t.data.mvSeat !== "Sal" || t.data.mvKind !== CHANGE_OUT || t.data.mvAlone === true || typeof t.data.mvSince === "number") continue;
      if (t.data.path !== true) continue;
      const to = pathAt(things.list, t, pathEnd(t)).p;
      if (!to.every((v) => Number.isFinite(v))) continue;
      stacks.push({ t, to: [to[0], to[1], to[2]] });
      if (t.where === "man") lands.push([to[0], to[1], to[2]]);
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
  // THE POT'S PART is not the player's: his hold at the let go is over the stacks that land at the player's place
  // (MEASURED before, night.first seed 2, the break of tick 63841, three of five in the pot: the middle of all
  // five lay by the pot, his hand went there and the player's two went alone). With none at the player's place
  // the middle is of all, as before.
  const pot = placeOf("pot").at;
  const inPot = (p: Vec3): boolean => Math.hypot(p[0] - pot[0], p[2] - pot[1]) <= LINE.potDiscRadius;
  const split = sent && stacks.some((g) => !inPot(g.to)) && stacks.some((g) => inPot(g.to));
  let potLands: Vec3[] = [];
  let potNth: number[] = [];
  // The lowest face of the player's part in his hand.
  let low = Infinity;
  if (split) {
    // He sets the pot's stacks down in the order of the way from his in place (the world's list's order where
    // two are as far), then lets the player's go on one tick (the world's list's order): what lies under what
    // follows from that order, for the world and for him.
    const from = rollBreakHoldIn();
    const far = (p: Vec3): number => Math.hypot(p[0] - ROLL_HOME.knuckles[0] - from[0], p[2] - ROLL_HOME.knuckles[1] - from[2]);
    const at = stacks.map((_, i) => i);
    const potAt = at.filter((i) => inPot(stacks[i]!.to)).sort((a, b) => far(stacks[a]!.to) - far(stacks[b]!.to) || a - b);
    const railAt = at.filter((i) => !inPot(stacks[i]!.to));
    const lie = changeLandsOf(things.list, [...potAt, ...railAt].map((i) => stacks[i]!.t));
    potLands = lie.slice(0, potAt.length);
    potNth = potAt.map((i) => Number(stacks[i]!.t.data.mvNth));
    lands = lie.slice(potAt.length);
    for (const p of lands) low = Math.min(low, p[1] - STACK_HIGH * 0.5);
  }
  let x = 0;
  let z = 0;
  let top = -Infinity;
  for (const p of lands) {
    x += p[0] / lands.length;
    z += p[2] / lands.length;
    top = Math.max(top, p[1] + STACK_HIGH * 0.5);
  }
  const out: Vec3 = [x - ROLL_HOME.knuckles[0], top + ROLL_HOME.overM, z - ROLL_HOME.knuckles[1]];
  // Each of the pot's hangs under the player's part, the first he sets down the lowest; each lower one lies
  // `potFanM` further to his right, under the low side of his hand (`ROLL_HOME`).
  const m = potLands.length;
  const right: readonly [number, number] = seat ? [-seat.forward[2], seat.forward[0]] : [-1, 0];
  const pots = potLands.map((land, i) => {
    const under = out[1] - low + ROLL_HOME.potClearM + (m - 1 - i + 0.5) * STACK_HIGH;
    const fan = (m - 1 - i) * ROLL_HOME.potFanM;
    return { nth: potNth[i]!, hold: [land[0] - ROLL_HOME.knuckles[0] - right[0] * fan, land[1] + under, land[2] - ROLL_HOME.knuckles[1] - right[1] * fan] as Vec3, land };
  });
  if (pots.some((p) => !Number.isFinite(p.nth))) return { out, pots: [] };
  // A set-down no bend of his reaches: none is named, and the giver lets each go as it did (nearest its landing).
  if (seat && pots.some((p) => fineBendFor(fineOwn(p.hold, seat.at, seat.forward), 1, 1) === null)) return { out, pots: [] };
  return { out, pots };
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
  const home = rollHomeHoldOut(things, n, roll !== null, seat);
  if (!home || fineBendFor(fineOwn(home.out, seat.at, seat.forward), 1, 1) === null) return null;
  const out = home.out;
  const out0: Vec3 = [out[0], out[1] + ROLL_HOME.downM, out[2]];
  return fineRollArgs(n, on, rollBreakHoldIn(), out0, out, home.pots) as (string | number)[];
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
 */
export const rollBreakAgainWaits = (things: ThingsSlice | undefined): boolean =>
  !!things &&
  Array.isArray(things.list) &&
  things.list.some((t) => !!t && t.kind === "roll" && t.where !== "away" && !!t.data && t.data.mvAgain === true && typeof t.data.handOffAgain === "number" && t.data.mvSeat === "Sal" && t.data.mvKind === ROLL_IN && t.data.mvAlone !== true && typeof t.data.mvSince !== "number");

/** Whether the table has given his hand any stack of a broken roll's change that no action is written on yet, or that his action of `since` is written on. */
export const rollBreakChangeIsHis = (things: ThingsSlice | undefined, since: number): boolean =>
  !!things &&
  Array.isArray(things.list) &&
  things.list.some((t) => !!t && t.kind === "stack" && !!t.data && t.data.mvSeat === "Sal" && t.data.mvKind === CHANGE_OUT && t.data.mvAlone !== true && (typeof t.data.mvSince !== "number" || t.data.mvSince === since));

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
      // NAMED IN THE ARGUMENTS (./fine.ts `fineRollPotSteps`): he sets it down. It hangs under the player's part
      // by how far his hold stands from its landing at its set-down, and is let go on that step, lying.
      const stops = fineRollPotSteps(ticks, k, ask);
      // It is known by its count in the change and by where it lands, flat (`potSameM`). How high it lands is
      // his own reading (`changeLandsOf`): the table ends its way on the tick he lays it, and what lies under
      // it follows from the order he lays them in, which the table's landing has only once it has read his steps.
      const nth = stops.length > 0 ? (ask.pots ?? []).findIndex((p) => p.nth === move.nth && Math.hypot(p.land[0] - to[0], p.land[2] - to[2]) <= ROLL_HOME.potSameM) : -1;
      if (nth >= 0) {
        const down = since + stops[nth]! * k;
        const stand = ask.pots![nth]!.hold;
        const land = ask.pots![nth]!.land;
        if (touch >= down) return null;
        return {
          touch,
          letGo: down,
          holdAt: (tick: number) => {
            const h = hold(clamp(tick, touch, down));
            return [land[0] + h[0] - stand[0], land[1] + h[1] - stand[1], land[2] + h[2] - stand[2]];
          },
        };
      }
      const over = Math.max(0, move.of - 1 - move.nth);
      const at = (tick: number): Vec3 => {
        const h = hold(clamp(tick, touch, letGo));
        return [h[0] + ROLL_HOME.knuckles[0], h[1] - ROLL_HOME.overM + (over + 0.5) * STACK_HIGH, h[2] + ROLL_HOME.knuckles[1]];
      };
      let far = letGo;
      let least = Infinity;
      for (let t = touch + 1; t <= letGo; t++) {
        if ((t - since) % k !== 0) continue;
        const p = at(t);
        const d = Math.hypot(p[0] - to[0], p[2] - to[2]);
        if (d < least - 1e-9) {
          least = d;
          far = t;
        }
      }
      return { touch, letGo: far, holdAt: (tick: number) => at(Math.min(tick, far)) };
    }
    return {
      touch,
      letGo,
      holdAt: (tick: number) => {
        const h = hold(clamp(tick, touch, letGo));
        return [to[0] + h[0] - out[0], to[1] + h[1] - out[1], to[2] + h[2] - out[2]];
      },
    };
  };
};

const isPiece = (t: Readonly<Thing>): boolean => {
  const d = t.data;
  if (!d || d.mvSeat !== "Sal" || d.mvAction !== ROLL_BREAK_ACTION || d.mvAlone === true || standsFor(d.mvArgs)) return false;
  if (!((d.mvKind === ROLL_IN && t.kind === "roll") || (d.mvKind === CHANGE_OUT && t.kind === "stack"))) return false;
  return Number.isFinite(num(d.mvSince)) && Number.isFinite(num(d.mvUntil)) && num(d.mvUntil) > num(d.mvSince);
};

/**
 * The roll break that is on at `tick`, read from the things alone: the latest whose plan has not run out. Null
 * when there is none. After the roll has gone out of the game the stacks of its change still say it.
 */
export const rollBreakIn = (things: readonly Thing[] | undefined, tick: number, k: number = ROLL_BREAK.stepTicks): RollBreak | null => {
  if (!things || !Number.isFinite(tick)) return null;
  let since = -Infinity;
  for (const t of things) if (t && isPiece(t) && num(t.data.mvSince) <= tick && num(t.data.mvSince) > since) since = num(t.data.mvSince);
  if (!Number.isFinite(since)) return null;
  let until = NaN;
  let cut = Infinity;
  let lay: Vec3 | null = null;
  let of = 0;
  let stacks = 0;
  let begun = false;
  for (const t of things) {
    if (!t || !isPiece(t) || num(t.data.mvSince) !== since) continue;
    const d = t.data;
    until = num(d.mvUntil);
    if (typeof d.mvCut === "number" && Number.isFinite(d.mvCut)) cut = Math.min(cut, d.mvCut);
    if (d.mvKind === ROLL_IN) {
      const from: Vec3 = [num(d.mvFx), num(d.mvFy), num(d.mvFz)];
      if (num(d.mvFirst) <= since) begun = true;
      if (rollBreakReaches(from)) lay = from;
    } else {
      stacks++;
      if (Number.isFinite(num(d.mvOf))) of = Math.max(of, num(d.mvOf));
    }
  }
  if (!Number.isFinite(until)) return null;
  const { grab, money, release } = rollBreakTicks(since, until, k);
  const road = rollBreakRoad(null);
  const count = Math.max(1, of, stacks);
  const out = rollBreakHoldOut(count);
  // An action cut before the release: his hand lets go there (the table has the pieces go alone from the cut).
  const letGo = Math.max(grab, Math.min(release, cut));
  const b: RollBreak = { since, until, touch: grab, money: Math.min(money, letGo), letGo, top: lay ?? out, to: out, road, side: ROLL_BREAK.outAt[0] < 0 ? "R" : "L", count, lay, of: count, k, begun };
  return tick < slideBackEnd(b) ? b : null;
};

/**
 * The plan on the FIRST tick of his action, before the table has stamped it on the roll (the table runs before
 * him in a tick): from his own state and the roll as the table sent it for his hand. The same roll, the same
 * place and the same ticks as the stamps say from the next tick on (`begun` there). Null on every other tick,
 * for a break he stands for, and where no roll was sent for his hand.
 */
export const rollBreakBegun = (things: readonly Thing[] | undefined, man: Readonly<{ action: string; actionSince: number; actionUntil: number; args?: readonly unknown[] }> | null | undefined, tick: number, k: number = ROLL_BREAK.stepTicks): RollBreak | null => {
  if (!things || !man || man.action !== ROLL_BREAK_ACTION || man.actionSince !== tick || !(man.actionUntil > tick) || standsFor(man.args)) return null;
  let roll: Thing | null = null;
  for (const t of things) {
    const d = t?.data;
    if (!t || !d || t.kind !== "roll" || d.mvSeat !== "Sal" || d.mvKind !== ROLL_IN || d.mvAlone === true || !(num(d.mvFirst) <= tick)) continue;
    // Not a roll of a break before this one: one whose stamps say an action already over.
    if (Number.isFinite(num(d.mvUntil)) && num(d.mvUntil) <= tick) continue;
    if (!roll || num(d.mvFirst) > num(roll.data.mvFirst)) roll = t;
  }
  if (!roll) return null;
  const from: Vec3 = [num(roll.data.mvFx), num(roll.data.mvFy), num(roll.data.mvFz)];
  const lay = rollBreakReaches(from) ? from : null;
  const { grab, money, release } = rollBreakTicks(tick, man.actionUntil, k);
  const out = rollBreakHoldOut(1);
  return { since: tick, until: man.actionUntil, touch: grab, money, letGo: release, top: lay ?? out, to: out, road: rollBreakRoad(null), side: ROLL_BREAK.outAt[0] < 0 ? "R" : "L", count: 1, lay, of: 1, k, begun: true };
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

/**
 * The plan's share on a tick, 0 to 1: the slide back's, but on his hand's way home the even pace of the reach
 * (`rollBreakReachWay`) and not an ease in and out, whose middle step is 1.5 of the mean (MEASURED by the plan:
 * 452 mm home in 11 steps, 61.5 mm at the most with the ease, 51.4 mm with the even pace).
 */
export const rollBreakShare = (b: Readonly<RollBreak>, tick: number, man?: Readonly<SlidingMan> | null): number => {
  if (b.begun && tick === b.since) return rollBreakReachShare(b, tick);
  const share = slideBackShare(b, tick, man);
  const homeFrom = b.letGo + SLIDE_BACK.followTicks;
  if (share <= 0) return share;
  // The reach: the even share of its steps, so his trunk's lean is never behind the place of his hand (MEASURED
  // with the slide back's ease, 10 steps: the place 20 % of the way out of his arm's reach, a step of 105.4 mm).
  if (tick < b.touch) return rollBreakReachShare(b, tick);
  if (tick < homeFrom) return share;
  return Math.min(share, clamp(1 - rollBreakReachWay((tick - homeFrom) / SLIDE_BACK.homeTicks), 0, 1));
};

/**
 * How much of the reach is done on a tick before the grab, 0 to 1: the even share of its whole steps. Where his
 * hand began on the action's first tick (`begun`) that tick is a step of the reach, so one step more.
 */
export const rollBreakReachShare = (b: Readonly<RollBreak>, tick: number): number => {
  const first = b.begun ? Math.max(1, Math.trunc(typeof b.k === "number" && Number.isFinite(b.k) ? b.k : ROLL_BREAK.stepTicks)) : 0;
  return clamp((tick - b.since + first) / Math.max(1, b.touch - b.since + first), 0, 1);
};

/**
 * The hold's place at `u` of the reach from `from` to `at`, over the low arc (`reachArcM`), at an even pace ALONG
 * THE WAY: each step of the reach as long as the others (MEASURED at an even pace of the straight line, 10 steps:
 * 52.8 mm at the first, 61.3 mm at the ninth, the arc's fall in the late ones). A closed form: the way's length
 * summed over 64 pieces.
 */
export const rollBreakReachPlace = (from: Readonly<Vec3>, at: Readonly<Vec3>, u: number): Vec3 => {
  const place = (w: number): Vec3 => [from[0] + (at[0] - from[0]) * w, from[1] + (at[1] - from[1]) * w + ROLL_BREAK.reachArcM * Math.sin(Math.PI * w), from[2] + (at[2] - from[2]) * w];
  const x = clamp(u, 0, 1);
  if (x <= 0) return place(0);
  if (x >= 1) return place(1);
  const N = 64;
  const sums: number[] = [0];
  let was = place(0);
  for (let i = 1; i <= N; i++) {
    const p = place(i / N);
    sums.push(sums[i - 1]! + Math.hypot(p[0] - was[0], p[1] - was[1], p[2] - was[2]));
    was = p;
  }
  const want = sums[N]! * x;
  let i = 1;
  while (i < N && sums[i]! < want) i++;
  const span = sums[i]! - sums[i - 1]!;
  return place((i - 1 + (span > 0 ? (want - sums[i - 1]!) / span : 0)) / N);
};

/** The lean of his trunk for the roll break, radians: what the hold's place of the tick asks of his shoulder (the roll's until the grab, the let go's after it), by the plan's share. */
export const rollBreakLeanAt = (b: Readonly<RollBreak> | null, tick: number, shoulder: Record<"L" | "R", Vec3>, _palmReachM: number, man?: Readonly<SlidingMan> | null): number => {
  if (!b) return 0;
  const share = rollBreakShare(b, tick, man);
  if (share <= 0) return 0;
  return rollBreakLeanFor(shoulder[b.side], b.side, rollBreakHoldAt(b, clamp(tick, b.touch, b.letGo))) * share;
};

/**
 * How much of a turn of his chest AWAY from the arm that is out is taken off on a tick, 0 to 1: the plan's share.
 * The look's turn of his shoulders is the faces'; one that takes the reaching shoulder back from the roll is
 * eased out over the reach and in again on the way home (./man.ts lays it on his eyes, as his sip's hold does).
 */
export const rollBreakSquareAt = (b: Readonly<RollBreak> | null, tick: number, man?: Readonly<SlidingMan> | null): number => (b ? rollBreakShare(b, tick, man) : 0);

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
export const rollBreakMendAt = (b: Readonly<RollBreak> | null, tick: number, man?: Readonly<SlidingMan> | null): number => (b && rollBreakShare(b, tick, man) > 0 ? 1 : 0);

/**
 * The plan for his arm on a tick (his serve's rig lays it, as the slide back's). `holdNow` is where his body has
 * the hold of the plan's side on this tick, before the plan: the target goes from there to the roll and back to
 * there, so the hand steps at neither end.
 */
export const rollBreakPlanAt = (b: Readonly<RollBreak> | null, tick: number, holdNow: Record<"L" | "R", Vec3>, leanRad: number, man?: Readonly<SlidingMan> | null): ServePlan | null => {
  if (!b) return null;
  const share = rollBreakShare(b, tick, man);
  if (share <= 0) return null;
  const at = rollBreakHoldAt(b, tick);
  const from = holdNow[b.side];
  // The arm is the plan's alone on every step of it and the miss of the hold is mended whole: a part weight
  // and a part mend each lay a step of their own on the hold's (MEASURED with them, 10 steps of 53.8 mm by the
  // plan: 14.2, 105.4, 70.4, 50.2, 61.4, 66.3 mm drawn).
  const armWeight = 1;
  let target: Vec3;
  if (tick < b.touch) {
    // THE REACH: the hold is at the reach's share of the way from where his body has it to the roll, over a
    // low arc, each step as long as the others. The arm's weight is whole, so the hold is laid on the place.
    target = rollBreakReachPlace(from, at, rollBreakReachShare(b, tick));
  } else {
    // On the way home the arm's weight goes out over the last third: the target is asked that much further, as on the reach.
    const k = share < 1 && armWeight > 1e-4 ? 1 / armWeight : 1;
    target = [from[0] + (at[0] - from[0]) * share * k, from[1] + (at[1] - from[1]) * share * k, from[2] + (at[2] - from[2]) * share * k];
  }
  return { phase: "sliding", side: b.side, target, armWeight, leanRad, carrying: false, underTable: false };
};
