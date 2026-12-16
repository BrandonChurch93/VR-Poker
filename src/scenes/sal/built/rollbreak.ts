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
import type { Thing, Vec3 } from "../../../core/world";
import { kindOf } from "../../table/kinds";
import type { HandMove, HandSteps } from "../../table/handsteps";
import { SEAT_NAMES, TABLE, placeOf } from "../../table/layout";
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
  if ((kind !== ROLL_IN && kind !== CHANGE_OUT) || move.action !== ROLL_BREAK_ACTION) return null;
  const since = move.actionSince;
  const until = move.actionUntil;
  if (typeof until !== "number" || !Number.isFinite(since) || !(until > since)) return null;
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
  return {
    touch,
    letGo: release,
    holdAt: (tick: number) => {
      const h = rollBreakHoldAt(b, clamp(tick, touch, release));
      return [h[0] + inHand[0], h[1] + inHand[1], h[2] + inHand[2]];
    },
  };
};

const isPiece = (t: Readonly<Thing>): boolean => {
  const d = t.data;
  if (!d || d.mvSeat !== "Sal" || d.mvAction !== ROLL_BREAK_ACTION || d.mvAlone === true) return false;
  if (!((d.mvKind === ROLL_IN && t.kind === "roll") || (d.mvKind === CHANGE_OUT && t.kind === "stack"))) return false;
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
