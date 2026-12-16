// HIS HAND IS ON A STACK THAT COMES BACK OUT OF THE POT (the lead's B8426 and B8454, Dec 16, 2026: "get real
// hands under the returned stacks: choose Sal to slide for all seats if the receiver cannot reach"; "cover any
// stacks returned to Sal himself as well").
//
// MEASURED before this (tests/table.awardride of the table's builder, night.first, seed 11, stack.Vince.36 sent
// 35,561, his "slide stacks back" 35,564 to 35,616): the clip's touch is its step 11 (+44) and its let go its
// step 16 (+64, after the action's end); his hold 246.8 mm from the stack at the touch, his nearest bone 123.3 mm;
// the stack let go 9 ticks into the ride, 330 to 430 mm from the pile it goes to.
//
// Two halves, as ./pay.ts has them for his payments:
//   the giver (./handsteps.ts)  the touch is on the stack where it lies (`BACK.cupM` over its middle); from there
//                               his hold goes toward the pile it comes back to, `BACK.stepM` a step of his body,
//                               on his body's whole steps, no further than his arm is long; he lets it go on the
//                               last whole step of his action and the table slides it on from there.
//   the drawer (./man.ts)       his right arm turned at its own length (pay.ts, `makePayArm`) so the ends of his
//                               fingers are on that place: in from the action's first step; on the stack from
//                               the touch to the let go; back to the pose evenly after it.
// THE TICKS ARE NO CLIP'S KEYS AND NO LAG'S. The touch: the step of his body by which his hold has gone the way
// in from where he sits, over his own money and down on the stack, `BACK.stepInM` a step (the bar on his wrist
// is 60 mm a step; `backStepsOf`, `wayIn`), counted from the action's first tick. The let go: the last whole step of his
// body inside the action as the move has it (`actionUntil`). The way back: his hold stays where it let go and
// the pose takes his hand over evenly, in the steps that keep his hand's step under `BACK.stepM` (`backStepsOf`).
// A move with no `actionUntil` (made by hand) has none of this and goes by the clip's own keys, as it did.
import * as THREE from "three";
import type { Thing, Vec3 } from "../../../core/world";
import { REACH } from "../../men/reach";
import type { HandMove, HandSteps } from "../../table/handsteps";
import { stepsOnMove } from "../../table/onmove";
import { makePayTips, PAY, type PayBox, type PayHold } from "./pay";
import { PLAN_BLEND_STEPS } from "./plan";

/** TUNING. */
export const BACK = {
  /** His hold's way in a step of his body, in, with the stack and back, metres (under the 60 mm of a step). */
  stepM: 0.055,
  /** The steps of his body his arm takes his hand over from the pose in, on the way in. */
  easeSteps: 3,
  /** His hold's way in a step of his body on the way in, metres: his wrist goes a little more than his fingers' ends as his hand turns. */
  stepInM: 0.052,
  /** How far over the top of the money standing in his place his fingers' ends go on the way in, metres (MEASURED seed 11: the clear has them 55 mm over it as he sits). */
  overM: 0.055,
  /** The giver's reckoning of that height over where his fingers' ends are in the baked pose he sits in, metres (it has no list; MEASURED seed 11: 122 mm). */
  riseM: 0.125,
  /** The share of the way over the felt his hold stays that high; from there it comes down on the stack. */
  overShare: 0.55,
  /** A stack's height, metres: the stacks his hand has already lie on the next one it comes over. */
  thickM: 0.006,
  /** The most steps of his body from one stack of a return to the next (system.ts gives a return that many steps a further stack). */
  hopSteps: 3,
  /** The most stacks of one return under his hand (the lowest is 6 mm a stack further from his fingers). */
  most: 5,
  /** The place over the stack's middle, metres (pay.ts, `PAY.cupM`). */
  cupM: PAY.cupM,
  /** What his arm keeps of its length, metres: the place asked is this much inside where it ends. */
  insideM: 0.004,
} as const;

/** Where his right arm ends, a step of the clip: the middle of the ball the ends of his fingers can be in, and its size. */
export interface BackReach {
  /** His shoulder and what his fingers' ends are from his wrist, a step of the clip (the hand keeps the pose's turn). */
  mid: readonly Vec3[];
  /** Where the ends of his fingers are (pay.ts, `makePayTips`), a step of the clip. */
  tips: readonly Vec3[];
  /** His two arm bones' length, metres. */
  arm: number;
}

/** Reads `BackReach` off the body for the clip `name`. Leaves him posed there: the caller poses him home again. */
export const bakeBackReach = (man: { root: THREE.Object3D; clips: ReadonlyMap<string, { steps: number }>; pose(name: string, step: number): void }, name: string): BackReach | null => {
  const clip = man.clips.get(name);
  const upper = man.root.getObjectByName("upper_arm_R");
  const fore = man.root.getObjectByName("forearm_R");
  const hand = man.root.getObjectByName("hand_R");
  const tips = makePayTips(man.root);
  if (!clip || !upper || !fore || !hand || !tips) return null;
  const s = new THREE.Vector3(), e = new THREE.Vector3(), w = new THREE.Vector3(), t = new THREE.Vector3();
  const mid: Vec3[] = [];
  const ends: Vec3[] = [];
  let arm = 0;
  for (let i = 0; i < Math.max(1, clip.steps); i++) {
    man.pose(name, i);
    man.root.updateMatrixWorld(true);
    upper.getWorldPosition(s);
    fore.getWorldPosition(e);
    hand.getWorldPosition(w);
    if (!tips.at(t)) return null;
    arm = s.distanceTo(e) + e.distanceTo(w);
    mid.push([s.x + t.x - w.x, s.y + t.y - w.y, s.z + t.z - w.z]);
    ends.push([t.x, t.y, t.z]);
  }
  return { mid, tips: ends, arm };
};

/** The giver's answer for a stack that comes back, with what the drawer reads of it. */
export interface BackSteps extends HandSteps {
  back: {
    /** The action's first tick. */
    since: number;
    /** Where the ends of his fingers are as he sits: the way in starts there (or where his hand let the stack before go). */
    home: Vec3;
    /** The tick his hand is over the first stack of the return: his way in ends there (this stack's own touch is no earlier). */
    first: number;
    /** The tick his hand lets the last stack of the return go (this stack's own let go is no later): his hand's way back begins there. */
    last: number;
    /** The ticks the pose takes his hand over in, after the let go (`backStepsOf`). */
    outTicks: number;
  };
}

const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);

/**
 * THE WAY IN, a line of two legs: from `from` at the height `over` (never under `from`) level over the felt for
 * `overShare` of the way, then straight down on `at`. His own roll and piles stand between where his hand sits
 * and the pot (MEASURED seed 11: on the straight way his hand ran through the roll and the lift over it jumped
 * his wrist 94 mm in a step). Returns the place the share `g` of the line's length along it, and the length.
 */
const wayIn = (from: Vec3, at: Vec3, over: number): { len: number; on: (g: number) => Vec3 } => {
  const y = Math.max(from[1], over);
  const p0: Vec3 = [from[0], y, from[2]];
  const p1: Vec3 = [from[0] + (at[0] - from[0]) * BACK.overShare, Math.max(y, at[1]), from[2] + (at[2] - from[2]) * BACK.overShare];
  const l1 = far(p0, p1), l2 = far(p1, at);
  const len = l1 + l2;
  const on = (g: number): Vec3 => {
    const d = Math.min(1, Math.max(0, g)) * len;
    if (d <= l1) { const f = l1 > 0 ? d / l1 : 1; return [p0[0] + (p1[0] - p0[0]) * f, p0[1] + (p1[1] - p0[1]) * f, p0[2] + (p1[2] - p0[2]) * f]; }
    const f = l2 > 0 ? (d - l1) / l2 : 1;
    return [p1[0] + (at[0] - p1[0]) * f, p1[1] + (at[1] - p1[1]) * f, p1[2] + (at[2] - p1[2]) * f];
  };
  return { len, on };
};

/**
 * The giver's half. `holds`: his right hold's place on each step of the clip that plays; `seated`: where the ends
 * of his fingers are in the pose he sits in. Null: the move has no
 * action's end (made by hand), and goes by the clip's keys.
 *
 * THE WAY IN (the lead's B8509: the later touch, no step over the bar). His hold goes the way (`wayIn`) from where
 * his hand sits to the stack in even steps of no more than `stepInM`, so the touch is that many steps into the
 * action and the carry is what is left of it; it is never later than the action's last step but one (an action
 * too short for the way: his hand is at the stack on that step all the same, and the test reads the step).
 * His arm takes his hand over from the pose in `easeSteps` while the place waits that many steps along the
 * way; from then his fingers' ends are ON the place, whatever the pose does (`backHoldAt`).
 */
export const backStepsOf = (move: Readonly<HandMove>, k: number, holds: readonly Vec3[], reach: BackReach | null, seated: Vec3 | null = null): BackSteps | null => {
  if (move.kind !== "take_back" || move.thingKind !== "stack" || move.fromHand === true) return null;
  // The player's extra he slides back (script row B5.01) is ./slideback.ts's, by its mark in the args: not this file's.
  if (move.args?.[1] === "extra") return null;
  const a = move.actionSince;
  const until = move.actionUntil;
  if (!holds[0] || typeof until !== "number" || !(until > a) || !(k >= 1)) return null;
  // His body's last whole step inside the action, and the first on which this stack may be touched.
  const lastStep = Math.floor((until - 1 - a) / k);
  const firstStep = Math.ceil(Math.max(0, move.first - a) / k);
  if (firstStep > lastStep) return null;
  // Where the pose has the ends of his fingers on a step: read off the body (`reach`), else his hold's own track.
  const posed = reach && reach.tips.length > 0 ? reach.tips : holds;
  const holdOn = (n: number): Vec3 => posed[Math.min(posed.length - 1, Math.max(0, n))]!;
  const home = seated ?? holdOn(0);
  // Whether the ends of his fingers can be on a place on a step of the clip.
  const inArm = (at: Vec3, step: number): boolean => !reach || reach.mid.length === 0 || far(at, reach.mid[Math.min(reach.mid.length - 1, Math.max(0, step))]!) <= reach.arm * REACH.stretchMost - BACK.insideM;
  // THE WHOLE RETURN UNDER ONE HAND (`group`: the table's list of where every stack of the return lies, the same
  // on each of them; a return of one has none). His hand's stops, in the order the stacks go: the step of his
  // body it is over each, and its place there. A stack it cannot be over in time or at arm's length is left out.
  const group = move.group && move.group.length > 0 ? move.group : [move.from];
  const stops: { n: number; step: number; at: Vec3 }[] = [];
  for (let n = 0; n < group.length; n++) {
    const g = group[n]!;
    const at: Vec3 = [g[0], g[1] + BACK.cupM + BACK.thickM * stops.length, g[2]];
    if (!at.every(Number.isFinite)) continue;
    const prev = stops[stops.length - 1];
    if (!prev) {
      const step = Math.max(1, Math.ceil(wayIn(home, at, home[1] + BACK.riseM).len / BACK.stepInM));
      // An action too short for the way: his hand is at the first stack on the last step but one of the action
      // as it is for one stack all the same (system.ts gives 4 steps more a further stack, `backMoreTicks`: 3 to
      // come over it and 1 for its let go), and the test reads its step.
      const on = Math.min(step, Math.max(1, lastStep - 1 - (BACK.hopSteps + 1) * (Math.min(group.length, BACK.most) - 1)));
      if (on <= lastStep - 1 && inArm(at, on)) stops.push({ n, step: on, at });
      continue;
    }
    const hop = Math.max(1, Math.ceil(far(prev.at, at) / BACK.stepInM));
    const step = prev.step + hop;
    if (hop <= BACK.hopSteps && stops.length < BACK.most && step <= lastStep - 1 && inArm(at, step)) stops.push({ n, step, at });
  }
  // This stack among them: by its place in the list.
  let mine = -1;
  for (let n = 0; n < group.length && mine < 0; n++) if (far(group[n]!, move.from) < 1e-6) mine = n;
  const own = stops.find((x) => x.n === mine);
  if (!own || own.step < firstStep) return null;
  const head = stops[0]!, tail = stops[stops.length - 1]!;
  // From the last of them toward the pile the first lands on (`groupTo`; a return of one: its own), `stepM` a
  // step, no further than his fingers' ends can be; the let go on the last whole step of the action.
  const to = move.groupTo ?? [move.to[0], move.to[2]];
  const dx = to[0] - tail.at[0], dz = to[1] - tail.at[2];
  const way = Math.hypot(dx, dz);
  const ux = way > 0 ? dx / way : 0, uz = way > 0 ? dz / way : 0;
  // And no further than the edge of the place his own money stands in (`inHisPlace`): the clear of his standing
  // money (man.ts) has the last word on his arm there, and takes his hand off the stack. (MEASURED seed 11, a made
  // hand 4, two stacks to himself, sent 29828, rough: with his hold going on into his place the nearest bone
  // 62.7 and 67.6 mm from the stacks on his last step, his fingers' ends 60 mm aside of his hold and 32 mm over it.)
  const most = (step: number, asked: number): number => {
    let s = asked;
    const ok = (d: number): boolean => { const p: Vec3 = [tail.at[0] + ux * d, tail.at[1], tail.at[2] + uz * d]; return inArm(p, step) && (!inHisPlace(p) || inHisPlace(tail.at)); };
    for (let i = 0; i < 8 && s > 0 && !ok(s); i++) s = Math.max(0, s - BACK.stepM / 4);
    return s;
  };
  const on: number[] = [0];
  for (let n = 1; n <= lastStep - tail.step; n++) on.push(Math.max(on[n - 1]!, most(tail.step + n, Math.min(way, on[n - 1]! + BACK.stepM))));
  // His hand's place on a tick from its first touch: stop to stop in even steps, then the carry.
  const handAt = (tick: number): Vec3 => {
    const n = Math.max(head.step, Math.floor((tick - a) / k));
    if (n >= tail.step) {
      const s = on[Math.min(on.length - 1, n - tail.step)]!;
      return [tail.at[0] + ux * s, tail.at[1], tail.at[2] + uz * s];
    }
    let i = 0;
    while (i + 1 < stops.length && stops[i + 1]!.step <= n) i++;
    const p = stops[i]!, q = stops[i + 1]!;
    const f = (n - p.step) / (q.step - p.step);
    return [p.at[0] + (q.at[0] - p.at[0]) * f, p.at[1] + (q.at[1] - p.at[1]) * f, p.at[2] + (q.at[2] - p.at[2]) * f];
  };
  const touch = a + own.step * k;
  // THE LET GO, THE FIRST TAKEN FIRST (the table's ask, Dec 16, 2026: on a pile the first of a return lands
  // lowest, and under his hand it rides highest; let go on one tick, two that go to one pile pass through each
  // other): the last taken on the action's last whole step, each one before it a step of his body earlier,
  // never before the step after its own touch. His hand goes on toward the pile with what it still has.
  const last = a + lastStep * k;
  const letGo = Math.max(touch + k, last - (stops.length - 1 - stops.indexOf(own)) * k);
  // THE WAY BACK. His hold stays where it let go and the pose takes his hand over evenly, 1 / n a step of his
  // body. On a step the pose takes his hand `v` on its own and his hold is `d` from where the pose has it: his
  // hand's step is no more than d / n + (the share the pose has by then) v. The pose goes from the clip's last
  // place to the one he sits in (`seated`) over PLAN_BLEND_STEPS steps by smoothstep (man.ts): v is at most 3/2 of
  // that way a step, and the pose has at most PLAN_BLEND_STEPS / n of his hand while it goes. So with
  // n = (d + PLAN_BLEND_STEPS v) / stepM no step of his hand is over `stepM`. (MEASURED seed 11 with n = 15: 64 mm
  // on the pose's 8th step. Tried and not kept: his hold going home itself, where the lift over his standing
  // money and the clear of it turn his wrist 77 to 158 mm in a step.)
  const poseMost = (1.5 * far(holdOn(lastStep), home)) / PLAN_BLEND_STEPS;
  const outTicks = Math.max(PAY.outTicks, Math.ceil((far(handAt(last), home) + PLAN_BLEND_STEPS * poseMost) / BACK.stepM) * k);
  return { touch, letGo, holdAt: handAt, back: { since: a, first: a + head.step * k, last, home: [home[0], home[1], home[2]], outTicks } };
};

/** Whether a place on the felt is in the place his own money stands in (man.ts, `moneyTopInSalsPlace`: the same box). */
const inHisPlace = (p: Readonly<Vec3>): boolean => p[0] >= -0.45 && p[0] <= -0.04 && p[2] >= -0.46 && p[2] <= -0.12;

const isBack = (s: HandSteps): s is BackSteps => typeof (s as Partial<BackSteps>).back?.outTicks === "number";

interface Leg {
  t: Thing;
  move: HandMove;
  steps: BackSteps;
  /** The last tick his hand is this stack's: its let go, or the cut before it, inside the action. */
  own: number;
  /** The last tick his hand is on the return: the let go of the last stack of it, or the cut before it, inside the action. */
  end: number;
}

/** A stack of his that comes back, with a hand's steps of this file's; null for any other thing. */
const legOf = (list: readonly Thing[], t: Thing | undefined, tick: number): Leg | null => {
  const d = t?.data;
  if (!t || !d || t.kind !== "stack" || d.mvSeat !== "Sal" || d.mvKind !== "take_back" || typeof d.mvSince !== "number" || d.mvSince > tick) return null;
  if (d.mvFromHand === true || t.heldBy !== null) return null;
  const sm = stepsOnMove(list, t);
  if (!sm || sm.alone || !isBack(sm.steps)) return null;
  const offAt = (letGo: number): number => { const off = sm.move.cutAt !== null && sm.move.cutAt < letGo ? sm.move.cutAt : letGo; return Math.min(off, (sm.move.actionUntil ?? off + 1) - 1); };
  return { t, move: sm.move, steps: sm.steps, own: offAt(sm.steps.letGo), end: offAt(sm.steps.back.last) };
};

/** The latest of his stacks that come back whose action began before `before` and on or before `tick`. */
const latestLeg = (list: readonly Thing[], tick: number, before: number): Leg | null => {
  let best: Leg | null = null;
  for (let i = 0; i < list.length; i++) {
    const since = list[i]?.data?.mvSince;
    if (typeof since !== "number" || since >= before || (best && since <= best.move.actionSince)) continue;
    const leg = legOf(list, list[i], tick);
    if (leg) best = leg;
  }
  return best;
};

/** His arm's share and his hold's place on a tick of a leg, by itself: the way in from `from`, the carry, and the share going out after its end. */
const legAt = (leg: Leg, tick: number, k: number, from: Vec3, over: number): { share: number; hold: Vec3 } | null => {
  const { steps } = leg;
  const a = steps.back.since;
  if (tick < a || tick > leg.end + steps.back.outTicks) return null;
  const t = Math.min(tick, leg.end);
  let share = 1;
  let hold: Vec3;
  const first = steps.back.first;
  if (t >= first) hold = steps.holdAt(t);
  else {
    const steps_ = Math.max(1, Math.round((first - a) / k));
    const ease = Math.min(BACK.easeSteps, steps_);
    const n = Math.max(0, Math.floor((t - a) / k));
    share = Math.min(1, n / ease);
    hold = wayIn(from, steps.holdAt(first), over).on(Math.max(ease, n) / steps_);
  }
  if (tick > leg.end) share *= 1 - (tick - leg.end) / steps.back.outTicks;
  return share > 0 && hold.every(Number.isFinite) ? { share, hold } : null;
};

/**
 * The drawer's half, as numbers (pay.ts, `PayHold`): the stack of his that comes back on `tick`, the latest sent.
 * `tick`: the tick of his body's last whole step. Null with none, or one that goes by the clip's keys.
 *
 * TWO RETURNS, ONE AFTER THE OTHER (the game sends money back to two men on a tick): while the pose is still
 * taking his hand over from the first (its share going out), the second starts where his hand let the first go,
 * and his hand is the second's share of the way from where the first's share has it: with the shares s1 and s2
 * and the places R1 and X2, the place (s2 X2 + (1 - s2) s1 R1) / S by the share S = s2 + (1 - s2) s1. Nothing
 * of his hand's way is skipped between the two.
 */
export const backHoldAt = (list: readonly Thing[] | undefined, tick: number, k: number, standingTop = 0): PayHold | null => {
  if (!list) return null;
  const leg = latestLeg(list, tick, Infinity);
  if (!leg) return null;
  // The return before it, where the pose had not taken his hand back when this one began.
  const before = latestLeg(list, tick, leg.move.actionSince);
  // From where he sits the way goes over the money standing in his place; from the pot's heap it goes straight.
  const over = standingTop > 0 ? standingTop + BACK.overM : 0;
  const was = before && leg.steps.back.since <= before.end + before.steps.back.outTicks ? legAt(before, before.end, k, before.steps.back.home, over) : null;
  const now = legAt(leg, tick, k, was ? was.hold : leg.steps.back.home, was ? 0 : over);
  const old = before && was ? legAt(before, tick, k, before.steps.back.home, over) : null;
  if (!now && !old) return null;
  const s2 = now ? now.share : 0;
  const s1 = old ? old.share : 0;
  const share = s2 + (1 - s2) * s1;
  if (!(share > 0)) return null;
  const x = now ? now.hold : old!.hold;
  const r = old ? old.hold : x;
  const hold: Vec3 = [(s2 * x[0] + (1 - s2) * s1 * r[0]) / share, (s2 * x[1] + (1 - s2) * s1 * r[1]) / share, (s2 * x[2] + (1 - s2) * s1 * r[2]) / share];
  if (!hold.every(Number.isFinite)) return null;
  // What stands under his hand there (pay.ts, `liftOver`), and the one stack that is his hand's until its end.
  const under: PayBox[] = [];
  // The stacks of this return that ride under his hand: his arm keeps clear of none of them where the world has them meanwhile.
  const ids: string[] = [];
  for (let i = 0; i < list.length; i++) {
    const t = list[i];
    if (!t || t.kind !== "stack") continue;
    if (t === leg.t || t.data?.mvSince === leg.move.actionSince) {
      const one = t === leg.t ? leg : legOf(list, t, tick);
      if (one && one.move.actionSince === leg.move.actionSince) {
        if (tick <= one.own) ids.push(t.id);
        continue;
      }
    }
    // Not the money standing in his own place (the box of man.ts, `moneyTopInSalsPlace`): the clear of it is
    // man.ts's, after his arm, and swings his elbow by his body's steps. (MEASURED seed 11, film, with those
    // piles here: a pile ten stacks high under his forearm by his elbow lifted his wrist 153 mm in one step.)
    if (inHisPlace(t.p)) continue;
    if (t.where === "table" && Math.hypot(t.p[0] - hold[0], t.p[2] - hold[2]) < PAY.underM) under.push({ p: t.p, q: t.q });
  }
  return { hold, share, under, ids };
};
