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
// THE TICKS ARE NO CLIP'S KEYS AND NO LAG'S. The touch: the first step of his body by which his hand can be at
// the stack going no more than `BACK.stepM` a step (the bar on his wrist is 60 mm a step) with what the clip
// itself takes it (`backStepsOf`), counted from the action's first tick. The let go: the last whole step of his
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
    /** How much of the way to the stack his hand has gone on each step of his body from that tick; 1 on the step of the touch. */
    shares: readonly number[];
    /** The ticks the pose takes his hand over in, after the let go (`backStepsOf`). */
    outTicks: number;
  };
}

const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);

/**
 * The giver's half. `holds`: his right hold's place on each step of the clip that plays; `seated`: where the ends
 * of his fingers are in the pose he sits in. Null: the move has no
 * action's end (made by hand), and goes by the clip's keys.
 *
 * THE WAY IN. On a step of his body the clip takes his hand `v` on its own and the stack is `d` from where the
 * clip has it; with the share `s` of the way to the stack his arm has gone, his hand's step is no more than
 * (1 - s) v + (s' - s) d. So the next share is s' = s + (stepM - (1 - s) v) / d, and no less than s: his arm
 * adds nothing to a step the clip itself takes over `stepM`. The touch is the first step with the share whole.
 */
export const backStepsOf = (move: Readonly<HandMove>, k: number, holds: readonly Vec3[], reach: BackReach | null, seated: Vec3 | null = null): BackSteps | null => {
  if (move.kind !== "take_back" || move.thingKind !== "stack" || move.fromHand === true) return null;
  // The player's extra he slides back (script row B5.01) is ./slideback.ts's, by its mark in the args: not this file's.
  if (move.args?.[1] === "extra") return null;
  const a = move.actionSince;
  const until = move.actionUntil;
  if (!holds[0] || typeof until !== "number" || !(until > a) || !(k >= 1)) return null;
  const at: Vec3 = [move.from[0], move.from[1] + BACK.cupM, move.from[2]];
  if (!at.every(Number.isFinite)) return null;
  // His body's last whole step inside the action, and the first on which the stack may be touched.
  const lastStep = Math.floor((until - 1 - a) / k);
  const firstStep = Math.ceil(Math.max(0, move.first - a) / k);
  if (firstStep > lastStep) return null;
  // Where the pose has the ends of his fingers on a step: read off the body (`reach`), else his hold's own track.
  const posed = reach && reach.tips.length > 0 ? reach.tips : holds;
  const holdOn = (n: number): Vec3 => posed[Math.min(posed.length - 1, Math.max(0, n))]!;
  const shares: number[] = [0];
  let share = 0;
  for (let n = 1; n <= lastStep && (share < 1 || n <= firstStep); n++) {
    const d = far(at, holdOn(n));
    const room = BACK.stepM - (1 - share) * far(holdOn(n), holdOn(n - 1));
    share = d > 1e-6 ? Math.min(1, share + Math.max(0, room) / d) : 1;
    shares.push(share);
  }
  // An action too short for the way (two orders of the game on one step, each by its share of the time): his hand
  // is at the stack on its last whole step all the same, and the step it takes to be there is read (tests/men.salback).
  shares[shares.length - 1] = 1;
  const touchStep = shares.length - 1;
  // A stack his fingers' ends cannot be on at the touch (the player's side of the felt) is not his arm's: it goes by the clip's keys.
  if (reach && reach.mid.length > 0 && far(at, reach.mid[Math.min(reach.mid.length - 1, touchStep)]!) > reach.arm * REACH.stretchMost - BACK.insideM) return null;
  const touch = a + touchStep * k;
  const letGo = a + lastStep * k;
  const dx = move.to[0] - at[0], dz = move.to[2] - at[2];
  const way = Math.hypot(dx, dz);
  const ux = way > 0 ? dx / way : 0, uz = way > 0 ? dz / way : 0;
  // How far along the way to its pile the place may be on a step of the clip: no further than his fingers' ends can be.
  const most = (step: number, asked: number): number => {
    if (!reach || reach.mid.length === 0) return asked;
    const c = reach.mid[Math.min(reach.mid.length - 1, Math.max(0, step))]!;
    const r = reach.arm * REACH.stretchMost - BACK.insideM;
    let s = asked;
    for (let i = 0; i < 8 && s > 0 && far([at[0] + ux * s, at[1], at[2] + uz * s], c) > r; i++) s = Math.max(0, s - BACK.stepM / 4);
    return s;
  };
  // `stepM` a step from the touch; the place never goes back along the way.
  const on: number[] = [0];
  for (let n = 1; n <= lastStep - touchStep; n++) on.push(Math.max(on[n - 1]!, most(touchStep + n, Math.min(way, on[n - 1]! + BACK.stepM))));
  const holdAt = (tick: number): Vec3 => {
    const s = on[Math.min(on.length - 1, Math.max(0, Math.floor((tick - touch) / k)))]!;
    return [at[0] + ux * s, at[1], at[2] + uz * s];
  };
  // THE WAY BACK. His hold stays where it let go and the pose takes his hand over evenly, 1 / n a step of his
  // body. On a step the pose takes his hand `v` on its own and his hold is `d` from where the pose has it: his
  // hand's step is no more than d / n + (the share the pose has by then) v. The pose goes from the clip's last
  // place to the one he sits in (`seated`) over PLAN_BLEND_STEPS steps by smoothstep (man.ts): v is at most 3/2 of
  // that way a step, and the pose has at most PLAN_BLEND_STEPS / n of his hand while it goes. So with
  // n = (d + PLAN_BLEND_STEPS v) / stepM no step of his hand is over `stepM`. (MEASURED seed 11 with n = 15: 64 mm
  // on the pose's 8th step. Tried and not kept: his hold going home itself, where the lift over his standing
  // money and the clear of it turn his wrist 77 to 158 mm in a step.)
  const sits = seated ?? holdOn(0);
  const poseMost = (1.5 * far(holdOn(lastStep), sits)) / PLAN_BLEND_STEPS;
  const outTicks = Math.max(PAY.outTicks, Math.ceil((far(holdAt(letGo), sits) + PLAN_BLEND_STEPS * poseMost) / BACK.stepM) * k);
  return { touch, letGo, holdAt, back: { since: a, shares, outTicks } };
};

const isBack = (s: HandSteps): s is BackSteps => typeof (s as Partial<BackSteps>).back?.outTicks === "number";

/** A stack of his that comes back, with a hand's steps of this file's; null for any other thing. */
const backOf = (list: readonly Thing[], t: Thing | undefined, tick: number): { t: Thing; move: HandMove; steps: BackSteps } | null => {
  const d = t?.data;
  if (!t || !d || t.kind !== "stack" || d.mvSeat !== "Sal" || d.mvKind !== "take_back" || typeof d.mvSince !== "number" || d.mvSince > tick) return null;
  if (d.mvFromHand === true || t.heldBy !== null) return null;
  const sm = stepsOnMove(list, t);
  return sm && !sm.alone && isBack(sm.steps) ? { t, move: sm.move, steps: sm.steps } : null;
};

/**
 * The drawer's half, as numbers (pay.ts, `PayHold`): the stack of his that comes back on `tick`, the latest sent.
 * `tick`: the tick of his body's last whole step. Null with none, or one that goes by the clip's keys.
 */
export const backHoldAt = (list: readonly Thing[] | undefined, tick: number, k: number): PayHold | null => {
  if (!list) return null;
  let top: Thing | null = null;
  for (let i = 0; i < list.length; i++) {
    const t = list[i];
    const d = t?.data;
    if (!t || !d || t.kind !== "stack" || d.mvSeat !== "Sal" || d.mvKind !== "take_back" || typeof d.mvSince !== "number" || d.mvSince > tick) continue;
    if (d.mvFromHand === true || t.heldBy !== null) continue;
    if (!top || d.mvSince > Number(top.data.mvSince)) top = t;
  }
  const his = top ? backOf(list, top, tick) : null;
  if (!top || !his) return null;
  const { move, steps } = his;
  const a = steps.back.since;
  const off = move.cutAt !== null && move.cutAt < steps.letGo ? move.cutAt : steps.letGo;
  const end = Math.min(off, (move.actionUntil ?? off + 1) - 1);
  const { outTicks, shares: sh } = steps.back;
  if (tick < a || tick > end + outTicks) return null;
  // Cut before his touch: his hand was not at the stack yet, and goes back to the pose from as far as it had come.
  const inShare = (t: number): number => (t >= steps.touch ? 1 : (sh[Math.min(sh.length - 1, Math.max(0, Math.floor((t - a) / k)))] ?? 0));
  const went = tick - end;
  const share = went <= 0 ? inShare(tick) : inShare(end) * (1 - went / outTicks);
  if (!(share > 0)) return null;
  const hold = steps.holdAt(Math.max(steps.touch, Math.min(tick, end)));
  if (!hold.every(Number.isFinite)) return null;
  // The stacks that come back by this one action of his: his fingers are over the middle of where they lay, at the
  // highest; each goes the same way from where it lay (the giver), so they keep their places under his hand.
  const ids: string[] = [];
  const under: PayBox[] = [];
  let n = 0, cx = 0, cz = 0, high = move.from[1];
  for (let i = 0; i < list.length; i++) {
    const t = list[i];
    if (!t || t.kind !== "stack") continue;
    const d = t.data;
    if (d && d.mvSeat === "Sal" && d.mvKind === "take_back" && d.mvSince === top.data.mvSince) {
      if (went <= 0) ids.push(t.id);
      if (typeof d.mvFx !== "number" || typeof d.mvFy !== "number" || typeof d.mvFz !== "number") continue;
      n++;
      cx += d.mvFx;
      cz += d.mvFz;
      if (d.mvFy > high) high = d.mvFy;
    } else if (t.where === "table" && Math.hypot(t.p[0] - hold[0], t.p[2] - hold[2]) < PAY.underM) under.push({ p: t.p, q: t.q });
  }
  if (n > 1) {
    hold[0] += cx / n - move.from[0];
    hold[1] += high - move.from[1];
    hold[2] += cz / n - move.from[2];
  }
  return { hold, share, under, ids };
};
