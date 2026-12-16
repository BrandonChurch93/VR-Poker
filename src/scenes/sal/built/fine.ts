// SAL STANDS AND REACHES ACROSS THE TABLE FOR MONEY HE IS OWED (the lead's B8259, B8265 and B8272, Dec 16, 2026:
// "Sal can half-rise and lean; a seated pull-in-pot clip reach is not his physical limit. Build a new reach
// with pelvis/root leading, spine lean, shoulder to intact arm (no stretching)").
//
// BEFORE (MEASURED on lead/gameplay 0fb961bf5, the gag temper.sal.3): `money_spent` to Sal on tick 543, his
// "take the money" on ticks 544 to 596, and his right wrist moved 0.0 mm in it; the player's nearest top stack
// lay at (-0.330, 0.785, 0.286), 1,075 mm from his seated right shoulder, his arm 545 mm.
//
// NOW. Under his action "take the money" (src/scenes/sal/puppet/system.ts starts it for the oldest row of
// world.things.owed with his hand, src/scenes/table/owed.ts) his body does one move, read from his state alone:
//   the pelvis leads: up to his standing height and to the rail, his feet where they stand (the legs are solved);
//   the spine bends forward over the felt and the chest turns its right shoulder to the money;
//   the right arm, at its own length, lays the palm's hold on the top stack at the touch, carries it to his
//   pile (a fine) or to his hold point (the house's price) at the let go, and comes home as he sits.
// This file is the move's numbers and nothing of three.js: the drawer (./finerig.ts in ./man.ts), his hand's
// steps for the table (./handsteps.ts) and where his head is drawn (./headdrawn.ts) all read it, so the three
// say the same place on the same tick.
import { clockNumbers, type ShowcaseConfig } from "../../../core/config";
import type { Vec3 } from "../../../core/world";
import type { HandMove, HandSteps, StepsGiver } from "../../table/handsteps";

/** The puppet's action of the take. One name: the table reads it in TAKE_ACTIONS (src/scenes/table/handsteps.ts). */
export const TAKE_ACTION = "take the money";
/**
 * His action on a roll of the player's that the game breaks (./rollbreak.ts has its seated plan). Where the roll
 * lies further than his seated arm reaches and a price is owed (puppet/system.ts), the action is laid by THIS
 * move: he stands and bends as for a take, his hand on the roll, the roll to his in place, the change out before
 * the player (`FineAsk.kind` "roll"). The lead's B8773, B8783 and B8790, Dec 16, 2026.
 */
export const ROLL_ACTION = "break a roll";

export const FINE = {
  /** TUNING. The whole take, ticks: 5 seconds. The touch is the action's `grab` mark (0.4), the let go its `release` (0.8). */
  ticks: 300,
  touchShare: 0.4,
  letGoShare: 0.8,
  /** His hold stands this far over the top stack's middle at the touch, metres (the table asks 30 mm at the most). */
  cupM: 0.012,
  /** TUNING. The palm's way rises this much at its middle over the straight line, metres: over the pot's edge and his own piles. */
  liftOutM: 0.06,
  liftCarryM: 0.05,
  liftHomeM: 0.03,
  /** Standing: his pelvis up and toward the table, metres, in his own axes (y up, z the way he faces). His legs are then straight but for 2 mm. */
  upM: 0.25,
  forwardM: 0.19,
  /** The bend at its most, radians: the pelvis, spine_1 and spine_2 forward; the chest's turn about its own line; the right collar forward. */
  hipRad: (11 * Math.PI) / 180,
  spine1Rad: (9 * Math.PI) / 180,
  spine2Rad: (35 * Math.PI) / 180,
  chestYawRad: (30 * Math.PI) / 180,
  collarRad: (20 * Math.PI) / 180,
  /** The neck and the head turn back by these shares of the forward bend, so his face is not laid on the felt. */
  neckBack: 0.45,
  headBack: 0.4,
  /**
   * TUNING. The pelvis leads: on the way out he is up by `upBy` of it and his hand leaves `outLag` of it late;
   * he sits from `sitFrom` of the carry to `sitHome` of the hand's way home, so he is still well up while his
   * hand is far and bent only while his belly is over the rail (MEASURED: a bend under 0.75 of his height
   * lays his belly into the rail's edge).
   */
  upBy: 0.55,
  outLag: 0.15,
  sitFrom: 0.4,
  sitHome: 0.6,
  /** His bend on a step is the least that brings his shoulder within this share of his arm's length of the wrist. */
  armShare: 0.96,
  /**
   * A ROLL BROKEN WHERE IT LIES AT THE PLAYER'S PLACE. The action's ticks: its touch (the script's 0.30 of it)
   * falls on tick 120, the take's own touch, so he rises at the take's pace (MEASURED on the take, rough body:
   * his head 51.7 mm a tick at the most, his hold 48.3; in the action's own 52 ticks the same rise would be 7.5
   * times that). The roll is at his in place at 0.55, the change let go at 0.82: the script's shares of the action.
   */
  rollTicks: 400,
  rollTouchShare: 0.3,
  rollMoneyShare: 0.55,
  rollLetGoShare: 0.82,
  /** Before the let go of the change his hold goes from `out0` to `out` over this many steps, by the square of the time: the stacks are moving when he lets go (B8625). */
  rollPushSteps: 2,
  /** TUNING. Between two set-downs of the pot's part of the change his hold is lifted by this share of the way between them, flat (`liftCarryM` at the most). */
  rollPotLiftShare: 0.25,
  /** TUNING. His arm comes to the break's hold from where his pose has it over this many steps (MEASURED at 2, a break that cut "call the ante": his hold went 137.3 and 125.6 mm in its first two steps). */
  rollArmSteps: 8,
  /** TUNING. His hand's way home after the change is down: this share of it is eased, the rest at an even pace (the way is the longest of the action and has the fewest steps). */
  rollHomeEase: 0.3,
  /** TUNING. He sits from this share of his hand's way home to its end. */
  rollSitFrom: 0,
} as const;

/**
 * His bones' places on step 0 of his rest (sal.action.idle-at-the-table.1) in his own axes (his root's: y up, z
 * the way he faces), metres, the same on both tiers: what the bend turns about, and what it carries. `holdFromWrist`
 * is from his right wrist to his right hold as he rests, `armM` his upper arm and forearm. Held to the body's
 * file by tests/men.salfine.
 */
export const FINE_PIVOTS = {
  hips: [0, 0.473, 0] as Vec3,
  spine1: [0, 0.513, -0.0002] as Vec3,
  spine2: [0, 0.693, 0.004] as Vec3,
  chest: [0, 0.872, 0.0263] as Vec3,
  neck: [0, 1.0347, 0.0713] as Vec3,
  collarR: [-0.04, 1.0329, 0.0466] as Vec3,
  upperArmR: [-0.333, 1.0132, 0.0431] as Vec3,
  holdFromWrist: [0.0279, -0.0271, 0.0654] as Vec3,
  /** His right hold as he rests. */
  holdRest: [-0.2318, 0.8135, 0.3547] as Vec3,
  armM: 0.545,
} as const;

const clamp01 = (v: number): number => (v <= 0 ? 0 : v >= 1 ? 1 : v);
const smooth = (v: number): number => {
  const x = clamp01(v);
  return x * x * (3 - 2 * x);
};
const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/**
 * How far to the rail his pelvis is for how far he stands. MEASURED on the rough body (tests/men.salfine has the
 * walk): seated, his belly stands at the rail's edge from 0.56 to 0.82 m up, and a pelvis moved to the table
 * before he is up carries it into the rail (31 mm at 30 mm forward, half up); a pelvis that is up before it
 * is forward leaves his ankles behind (65 mm at his whole height, none forward). So: none to 0.7 of his
 * height, then evenly to the whole.
 */
export const forwardOf = (up: number): number => clamp01((up - 0.7) / 0.3);

/** The take's arguments in his state: the row's kind and number, the top stack's middle, where the money goes. */
export const fineArgs = (kind: "fine" | "purchase", n: number, top: Vec3, to: Vec3): unknown[] => [kind, n, top[0], top[1], top[2], to[0], to[1], to[2]];

/** The arguments of a roll broken at the player's place: the hold's own places, on the roll, at his in place, where the push of the change begins and where it is let go. */
export const fineRollArgs = (n: number, on: Vec3, inAt: Vec3, out0: Vec3, out: Vec3, pots: readonly { nth: number; hold: Vec3; land: Vec3 }[] = []): unknown[] => ["roll", n, ...on, ...inAt, ...out0, ...out, ...pots.flatMap((p) => [p.nth, ...p.hold, ...p.land])];

export interface FineAsk {
  kind: "fine" | "purchase" | "roll";
  n: number;
  /** A take: the top stack's middle and where the money goes. A roll: his hold's place on the roll and at his in place. */
  top: Vec3;
  to: Vec3;
  /** A roll only: his hold where the push of the change begins and where it is let go. */
  out0?: Vec3;
  out?: Vec3;
  /**
   * A roll only: the stacks of the change that land in the pot, in the order he sets them down on his way to the
   * player: which of the change it is (`nth`, the table's count), his hold as it is set down (`hold`) and where
   * it lands (`land`). ./rollbreak.ts names them.
   */
  pots?: { nth: number; hold: Vec3; land: Vec3 }[];
}

/** Reads `fineArgs` back; null where the arguments are not a take's. */
export const fineAskOf = (args: readonly unknown[] | undefined): FineAsk | null => {
  if (!args || args.length < 8) return null;
  const kind = args[0];
  if (kind === "roll") {
    if (args.length < 14) return null;
    const r = args.slice(1, 14).map(Number);
    if (!r.every(Number.isFinite)) return null;
    const pots: { nth: number; hold: Vec3; land: Vec3 }[] = [];
    for (let i = 14; i + 7 <= args.length; i += 7) {
      const p = args.slice(i, i + 7).map(Number);
      if (!p.every(Number.isFinite)) return null;
      pots.push({ nth: p[0]!, hold: [p[1]!, p[2]!, p[3]!], land: [p[4]!, p[5]!, p[6]!] });
    }
    return { kind, n: r[0]!, top: [r[1]!, r[2]!, r[3]!], to: [r[4]!, r[5]!, r[6]!], out0: [r[7]!, r[8]!, r[9]!], out: [r[10]!, r[11]!, r[12]!], ...(pots.length > 0 ? { pots } : {}) };
  }
  if (kind !== "fine" && kind !== "purchase") return null;
  const nums = args.slice(1, 8).map(Number);
  if (!nums.every(Number.isFinite)) return null;
  return { kind, n: nums[0]!, top: [nums[1]!, nums[2]!, nums[3]!], to: [nums[4]!, nums[5]!, nums[6]!] };
};

/** The steps of a roll broken at the player's place, of `ticks` ticks at `k` a step: the whole, the touch on the roll, the step it is at his in place and the change in his hand, the let go of the change. */
export const fineRollStepsOf = (ticks: number, k: number): { steps: number; touch: number; money: number; letGo: number } => {
  const steps = Math.max(12, Math.floor(ticks / k));
  const touch = Math.max(2, Math.round((ticks * FINE.rollTouchShare) / k));
  const money = Math.max(touch + 2, Math.round((ticks * FINE.rollMoneyShare) / k));
  const letGo = Math.max(money + FINE.rollPushSteps + 1, Math.round((ticks * FINE.rollLetGoShare) / k));
  return { steps: Math.max(steps, letGo + 3), touch, money, letGo };
};

/**
 * THE POT'S PART OF THE CHANGE IS SET DOWN ON THE WAY (the lead's B8845 and B8863: "the paid piles move directly
 * toward the pot ... all supported until actual let-go"; "any case where ... pot move without a hand actually
 * reaching them"). The steps of the action on which his hold stands at each set-down (`ask.pots`, in order),
 * between the step the change is in his hand and the step its push to the player begins: the steps between are
 * shared by the lengths of the ways, two at the least for each. None where there is no such stack or the steps
 * are too few for two a way.
 */
export const fineRollPotSteps = (ticks: number, k: number, ask: FineAsk): number[] => {
  const pots = ask.pots ?? [];
  if (pots.length === 0) return [];
  const { money, letGo } = fineRollStepsOf(ticks, k);
  const from = letGo - FINE.rollPushSteps;
  const m = pots.length;
  if (from - money < 2 * (m + 1)) return [];
  const way: Vec3[] = [ask.to, ...pots.map((p) => p.hold), ask.out0 ?? ask.out ?? ask.to];
  const lens = way.slice(1).map((p, i) => Math.hypot(p[0] - way[i]![0], p[1] - way[i]![1], p[2] - way[i]![2]));
  const whole = lens.reduce((a, b) => a + b, 0);
  const at: number[] = [];
  let sum = 0;
  for (let i = 0; i < m; i++) {
    sum += lens[i]!;
    const least = (i === 0 ? money : at[i - 1]!) + 2;
    const most = from - 2 * (m - i);
    at.push(Math.min(most, Math.max(least, money + Math.round(((from - money) * sum) / Math.max(1e-9, whole)))));
  }
  return at;
};

/** The steps of a take of `ticks` ticks at `k` ticks a step: the whole, the step of the touch, the step of the let go. */
export const fineStepsOf = (ticks: number, k: number): { steps: number; touch: number; letGo: number } => {
  const steps = Math.max(8, Math.floor(ticks / k));
  return { steps, touch: Math.round((ticks * FINE.touchShare) / k), letGo: Math.round((ticks * FINE.letGoShare) / k) };
};

/** Where he sits, in the room: his root's place and the way he faces (level). */
export interface FineSeat {
  at: Vec3;
  forward: readonly [number, number, number];
}

export interface FineStep {
  /** How far he stands, 0 seated to 1 standing; how far of that he has come to the rail. */
  up: number;
  forward: number;
  /** How much of his whole bend he has, 0 to 1. */
  bend: number;
  /** His right hand's hold, in the room. */
  hold: Vec3;
  /** How much the arm is the take's: 0 the pose's own, 1 the hold above. */
  arm: number;
}

const lifted = (p: Vec3, share: number, lift: number): Vec3 => [p[0], p[1] + lift * Math.sin(Math.PI * clamp01(share)), p[2]];

/**
 * A ROLL BROKEN AT THE PLAYER'S PLACE, his right hold on step `j`: out to the roll (on it one step before the
 * touch), with it to his in place, with the change to where its push begins, along the push to the let go, home.
 * `ask.top` and the rest are the hold's own places (./rollbreak.ts names them), so nothing is laid over them.
 */
const rollHoldAt = (j: number, ticks: number, k: number, ask: FineAsk, rest: Vec3): { hold: Vec3; arm: number; phase: "rest" | "out" | "carry" | "home"; f: number } => {
  const { steps, touch, money, letGo } = fineRollStepsOf(ticks, k);
  if (j <= 0 || j >= steps) return { hold: rest, arm: 0, phase: "rest", f: 0 };
  const out = ask.out ?? ask.to;
  const out0 = ask.out0 ?? out;
  const arm = Math.min(1, j / FINE.rollArmSteps, (steps - j) / 2);
  if (j <= touch) {
    const f = clamp01(j / (touch - 1));
    const g = (f - FINE.outLag) / (1 - FINE.outLag);
    return { hold: lifted(lerp3(rest, ask.top, smooth(g)), g, FINE.liftOutM), arm, phase: "out", f };
  }
  if (j <= money) {
    const f = clamp01((j - touch) / (money - 1 - touch));
    return { hold: lifted(lerp3(ask.top, ask.to, smooth(f)), f, FINE.liftCarryM), arm, phase: "carry", f };
  }
  if (j <= letGo) {
    const from = letGo - FINE.rollPushSteps;
    const stops = j <= from ? fineRollPotSteps(ticks, k, ask) : [];
    if (stops.length > 0) {
      // By the pot's set-downs: from one place to the next eased, at rest on each, lifted between by a share of the way.
      let a = money;
      let A = ask.to;
      for (let i = 0; i <= stops.length; i++) {
        const b = i < stops.length ? stops[i]! : from;
        const B = i < stops.length ? ask.pots![i]!.hold : out0;
        if (j <= b) {
          const g = clamp01((j - a) / Math.max(1, b - a));
          const lift = Math.min(FINE.liftCarryM, FINE.rollPotLiftShare * Math.hypot(B[0] - A[0], B[2] - A[2]));
          return { hold: lifted(lerp3(A, B, smooth(g)), g, lift), arm, phase: "carry", f: 1 };
        }
        a = b;
        A = B;
      }
    }
    if (j <= from) {
      const g = clamp01((j - money) / Math.max(1, from - money));
      return { hold: lifted(lerp3(ask.to, out0, smooth(g)), g, FINE.liftCarryM), arm, phase: "carry", f: 1 };
    }
    const w = (j - from) / FINE.rollPushSteps;
    return { hold: lerp3(out0, out, w * w), arm, phase: "carry", f: 1 };
  }
  const f = clamp01((j - letGo) / (steps - 1 - letGo));
  return { hold: lifted(lerp3(out, rest, f + FINE.rollHomeEase * (smooth(f) - f)), f, FINE.liftHomeM), arm, phase: "home", f };
};

/**
 * His right hold on step `j` of the take (0 the first of the action), in the room, and how much the arm is the
 * take's. `rest` is where his hold lies at rest. This is what his hand's steps tell the table (./handsteps.ts)
 * and what his arm is solved to (./finerig.ts): one place.
 */
export const fineHoldAt = (j: number, ticks: number, k: number, ask: FineAsk, rest: Vec3): { hold: Vec3; arm: number; phase: "rest" | "out" | "carry" | "home"; f: number } => {
  if (ask.kind === "roll") return rollHoldAt(j, ticks, k, ask, rest);
  const { steps, touch, letGo } = fineStepsOf(ticks, k);
  if (j <= 0 || j >= steps) return { hold: rest, arm: 0, phase: "rest", f: 0 };
  const at: Vec3 = [ask.top[0], ask.top[1] + FINE.cupM, ask.top[2]];
  const over: Vec3 = [ask.to[0], ask.to[1] + FINE.cupM, ask.to[2]];
  // The arm is the take's from its second step to the one before its last: the first and last ease the pose's own hold in and out.
  const arm = Math.min(1, j / 2, (steps - j) / 2);
  if (j <= touch) {
    // Out: the hold is on the stack one step before the touch and lies there on it.
    const f = clamp01(j / (touch - 1));
    const g = (f - FINE.outLag) / (1 - FINE.outLag);
    return { hold: lifted(lerp3(rest, at, smooth(g)), g, FINE.liftOutM), arm, phase: "out", f };
  }
  if (j <= letGo) {
    // The carry: the hold is over the place one step before the let go.
    const f = clamp01((j - touch) / (letGo - 1 - touch));
    return { hold: lifted(lerp3(at, over, smooth(f)), f, FINE.liftCarryM), arm, phase: "carry", f };
  }
  const f = clamp01((j - letGo) / (steps - 1 - letGo));
  return { hold: lifted(lerp3(over, rest, smooth(f)), f, FINE.liftHomeM), arm, phase: "home", f };
};

/**
 * The take on its step `j`: his body's shares and his hold. The pelvis leads by the clock (up on the way out,
 * down in the carry); the bend follows the hand: on every step it is the least that leaves his arm its length.
 * Past the last step: seated, the hold at rest, the arm the pose's own.
 */
export const fineStepAt = (j: number, ticks: number, k: number, ask: FineAsk, rest: Vec3, seat: FineSeat): FineStep => {
  const h = fineHoldAt(j, ticks, k, ask, rest);
  if (h.phase === "rest") return { up: 0, forward: 0, bend: 0, hold: h.hold, arm: 0 };
  // A roll: he stands from the touch to the let go of the change (it is set down where it lies, at the player's
  // place) and sits on his hand's way home.
  const roll = ask.kind === "roll" ? fineRollStepsOf(ticks, k) : null;
  const { steps, touch, letGo } = roll ? { steps: roll.steps, touch: roll.touch, letGo: roll.letGo } : fineStepsOf(ticks, k);
  const sitFrom = roll ? roll.letGo + FINE.rollSitFrom * (steps - 1 - roll.letGo) : touch + FINE.sitFrom * (letGo - 1 - touch);
  const sitTo = roll ? steps - 1 : letGo + FINE.sitHome * (steps - 1 - letGo);
  const up = h.phase === "out" ? smooth(h.f / FINE.upBy) : 1 - smooth((j - sitFrom) / (sitTo - sitFrom));
  const forward = forwardOf(up);
  return { up, forward, bend: fineBendFor(fineOwn(h.hold, seat.at, seat.forward), up, forward) ?? 1, hold: h.hold, arm: h.arm };
};

/** The take a man's state names on `tick`: its step and its ask; null where his action is not a take with a place. */
export const fineOn = (
  s: { readonly action: string; readonly actionSince: number; readonly actionUntil: number; readonly args?: readonly unknown[] },
  tick: number,
  k: number,
): { ask: FineAsk; j: number; ticks: number } | null => {
  if (s.action !== TAKE_ACTION && s.action !== ROLL_ACTION) return null;
  const ask = fineAskOf(s.args);
  if (!ask || (ask.kind === "roll") !== (s.action === ROLL_ACTION)) return null;
  const ticks = s.actionUntil - s.actionSince;
  if (!(ticks > 0) || tick < s.actionSince) return null;
  return { ask, j: Math.floor((tick - s.actionSince) / k), ticks };
};

// THE BEND ON A POINT OF HIS, in his own axes: what ./headdrawn.ts lays on his chest's, neck's and head's places,
// and what ./finerig.ts turns his bones by. One list of turns, in this order, each about a place that the
// turns before it have carried.
type Q = [number, number, number, number];
const qAbout = (axis: Vec3, rad: number): Q => {
  const n = Math.hypot(axis[0], axis[1], axis[2]) || 1;
  const s = Math.sin(rad / 2) / n;
  return [axis[0] * s, axis[1] * s, axis[2] * s, Math.cos(rad / 2)];
};
const qMul = (a: Q, b: Q): Q => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
const qTurn = (q: Q, v: Vec3): Vec3 => {
  const [x, y, z, w] = q;
  const tx = 2 * (y * v[2] - z * v[1]);
  const ty = 2 * (z * v[0] - x * v[2]);
  const tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
};
const about = (pivot: Vec3, q: Q, p: Vec3): Vec3 => {
  const t = qTurn(q, [p[0] - pivot[0], p[1] - pivot[1], p[2] - pivot[2]]);
  return [pivot[0] + t[0], pivot[1] + t[1], pivot[2] + t[2]];
};

/** The angles of a step, radians: `bend` is the step's share times the place's. */
export const fineAnglesOf = (bend: number): { hip: number; spine1: number; spine2: number; yaw: number; collar: number; neck: number; head: number } => {
  const hip = FINE.hipRad * bend;
  const spine1 = FINE.spine1Rad * bend;
  const spine2 = FINE.spine2Rad * bend;
  const sum = hip + spine1 + spine2;
  return { hip, spine1, spine2, yaw: FINE.chestYawRad * bend, collar: FINE.collarRad * bend, neck: -sum * FINE.neckBack, head: -sum * FINE.headBack };
};

/**
 * His chest's, neck's and head's places and his head's turn under the take, all in his own axes: `C`, `N`, `H`,
 * `Qh` as the pose has them, `up` and `forward` and `bend` the step's (bend already times the place's).
 */
export const fineOnHead = (C: Vec3, N: Vec3, H: Vec3, Qh: Q, up: number, forward: number, bend: number): { C: Vec3; N: Vec3; H: Vec3; Qh: Q } => {
  if (up <= 0 && forward <= 0 && bend <= 0) return { C, N, H, Qh };
  const d: Vec3 = [0, FINE.upM * up, FINE.forwardM * forward];
  const moved = (p: Vec3): Vec3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
  const a = fineAnglesOf(bend);
  const X: Vec3 = [1, 0, 0];
  let pts: Vec3[] = [moved(FINE_PIVOTS.hips), moved(FINE_PIVOTS.spine1), moved(FINE_PIVOTS.spine2), moved(C), moved(N), moved(H)];
  let q = Qh;
  const turnFrom = (i: number, t: Q) => {
    const pivot = pts[i]!;
    pts = pts.map((p, n) => (n > i ? about(pivot, t, p) : p));
    q = qMul(t, q);
  };
  turnFrom(0, qAbout(X, a.hip));
  turnFrom(1, qAbout(X, a.spine1));
  turnFrom(2, qAbout(X, a.spine2));
  const c = pts[3]!;
  const n = pts[4]!;
  turnFrom(3, qAbout([n[0] - c[0], n[1] - c[1], n[2] - c[2]], a.yaw));
  turnFrom(4, qAbout(X, a.neck));
  turnFrom(5, qAbout(X, a.head));
  return { C: pts[3]!, N: pts[4]!, H: pts[5]!, Qh: q };
};

/** Where his right shoulder (the bone upper_arm_R) is with him `up` and `forward` and bent by `bend`, in his own axes. */
export const fineShoulderAt = (bend: number, up = 1, forward = 1): Vec3 => {
  const d: Vec3 = [0, FINE.upM * up, FINE.forwardM * forward];
  const moved = (p: Vec3): Vec3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
  const a = fineAnglesOf(bend);
  const X: Vec3 = [1, 0, 0];
  let pts: Vec3[] = [moved(FINE_PIVOTS.hips), moved(FINE_PIVOTS.spine1), moved(FINE_PIVOTS.spine2), moved(FINE_PIVOTS.chest), moved(FINE_PIVOTS.neck), moved(FINE_PIVOTS.collarR), moved(FINE_PIVOTS.upperArmR)];
  const turnFrom = (i: number, t: Q, only?: number) => {
    const pivot = pts[i]!;
    pts = pts.map((p, n) => (n > i && (only === undefined || n === only) ? about(pivot, t, p) : p));
  };
  turnFrom(0, qAbout(X, a.hip));
  turnFrom(1, qAbout(X, a.spine1));
  turnFrom(2, qAbout(X, a.spine2));
  const c = pts[3]!;
  const n = pts[4]!;
  turnFrom(3, qAbout([n[0] - c[0], n[1] - c[1], n[2] - c[2]], a.yaw));
  turnFrom(5, qAbout([0, 1, 0], a.collar), 6);
  return pts[6]!;
};

/** A place of the room in his own axes: `seat` his root's place, `forward` the way he faces (level). */
export const fineOwn = (p: Vec3, seat: Vec3, forward: readonly [number, number, number]): Vec3 => {
  const n = Math.hypot(forward[0], forward[2]) || 1;
  const fx = forward[0] / n;
  const fz = forward[2] / n;
  const dx = p[0] - seat[0];
  const dz = p[2] - seat[2];
  // His own x is to the left of his forward as the room's x is to the left of the room's z.
  return [dx * fz - dz * fx, p[1] - seat[1], dx * fx + dz * fz];
};

/**
 * The least bend, 0 to 1, that brings his shoulder within his arm of the wrist that lays his hold at `holdOwn`
 * (his own axes), him `up` and `forward`. Null where his whole bend does not.
 */
export const fineBendFor = (holdOwn: Vec3, up: number, forward: number): number | null => {
  const w = FINE_PIVOTS.holdFromWrist;
  const wrist: Vec3 = [holdOwn[0] - w[0], holdOwn[1] - w[1], holdOwn[2] - w[2]];
  const most = FINE_PIVOTS.armM * FINE.armShare;
  const far = (u: number): number => {
    const s = fineShoulderAt(u, up, forward);
    return Math.hypot(wrist[0] - s[0], wrist[1] - s[1], wrist[2] - s[2]);
  };
  if (far(0) <= most) return 0;
  if (far(1) > most) return null;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 14; i++) {
    const mid = (lo + hi) / 2;
    if (far(mid) <= most) hi = mid;
    else lo = mid;
  }
  return hi;
};

/**
 * The bend the top stack at `topOwn` (his own axes) asks of him standing at the rail. Null where his whole bend
 * does not bring his hand there: no take is begun for such a place.
 */
export const fineBendOf = (topOwn: Vec3): number | null => fineBendFor([topOwn[0], topOwn[1] + FINE.cupM, topOwn[2]], 1, 1);

/** A place of his own axes in the room: the other way of `fineOwn`. */
export const fineRoom = (p: Vec3, seat: Vec3, forward: readonly [number, number, number]): Vec3 => {
  const n = Math.hypot(forward[0], forward[2]) || 1;
  const fx = forward[0] / n;
  const fz = forward[2] / n;
  return [seat[0] + p[0] * fz + p[2] * fx, seat[1] + p[1], seat[2] - p[0] * fx + p[2] * fz];
};

/**
 * THE TAKE OF MONEY OWED ("take the money"; src/scenes/table/owed.ts; the lead's B8265). His hold is
 * the one his body is drawn with: the place his action's arguments name (the top stack and where it goes, as
 * his puppet read them on the action's first tick), on his puppet's step as his body is drawn: it stands
 * between two steps. The touch and the let go are the action's own steps, the same for every stack of the
 * take. Where the action names no place nothing is answered. `seat` is his root's place and the way it faces.
 */
export const makeSalFineGiver = (cfg: ShowcaseConfig, seat: { at: Vec3; forward: Vec3 }): StepsGiver => {
  const clk = clockNumbers(cfg);
  const k = Math.max(1, Math.round(clk.tickHz / clk.puppetStepHz));
  return (move: Readonly<HandMove>): HandSteps | null => {
    if (move.seat !== "Sal" || (move.kind !== "fine" && move.kind !== "purchase")) return null;
    const m = move as Readonly<HandMove> & { actionUntil?: number; args?: readonly unknown[] };
    const ask = fineAskOf(m.args);
    if (!ask || typeof m.actionUntil !== "number" || !(m.actionUntil > m.actionSince)) return null;
    const ticks = m.actionUntil - m.actionSince;
    const st = fineStepsOf(ticks, k);
    const rest = fineRoom(FINE_PIVOTS.holdRest, seat.at, seat.forward);
    return {
      touch: m.actionSince + st.touch * k,
      letGo: m.actionSince + st.letGo * k,
      holdAt: (tick: number): Vec3 => fineHoldAt(Math.max(0, Math.floor((tick - m.actionSince) / k)), ticks, k, ask, rest).hold,
    };
  };
};
