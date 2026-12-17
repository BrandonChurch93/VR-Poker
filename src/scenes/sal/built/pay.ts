// HIS HAND IS AT THE MONEY HE PAYS WITH (the lead's B8339 and B8342, Dec 16, 2026: "own Sal payment touch,
// including his ante"; "no relaxation of the contact bar").
//
// MEASURED before this (tests/table.topuppay of the table's builder, night.first, seed 1987, rough): the hold
// his giver said at the touch was one place whatever stack he paid with, 56.9 to 119.2 mm from the stack (the
// bar is 30), and his drawn hand's nearest bone 90 to 203 mm from it: the clip's grab is over no pile of his.
//
// Two halves that say the same thing:
//   the giver (./handsteps.ts)  the hold at the touch is over the stack where it lies, `PAY.cupM` above its
//                               middle, and from there follows the carry of the clip. Long leaps in a
//                               short payment are spread over the carry, with both endpoints unchanged;
//   the drawer (./man.ts)       his right arm turned at its own length (`solveArm`, no bone made longer) so
//                               the ENDS OF HIS FINGERS are on that place (`makePayTips` says why not his hold):
//                               they come in from the action's first step, stay on the stack through the carry,
//                               and go back to the pose after the let go (or the cut) over `PAY.outTicks`. On
//                               his body's whole steps alone; no lower than the top of any stack standing under
//                               his fingers (a higher pile beside the one he takes from: `liftOver`); and before
//                               the clear of his standing money, which has the last word.
// The drawer asks the table for the steps of the highest stack of the move (`stepsOnMove`): the giver's own
// answer, so the two cannot differ. With no giver registered he is drawn as the pose has him.
import * as THREE from "three";
import type { Thing, Vec3 } from "../../../core/world";
import { solveArm } from "../../men/reach";
import type { HandMove, HandSteps } from "../../table/handsteps";
import { kindOf } from "../../table/kinds";
import { stepsOnMove } from "../../table/onmove";
import { RIGHT_CLEAR_CUSHION_M } from "./sip";
import { salOwnRollHand } from "./ownroll";

/** TUNING. */
export const PAY = {
  /**
   * The place his giver says above the middle of the stack he takes up, metres (under the table's 30 mm at the
   * touch): 3 mm over the top of a stack 6 mm high. The ends of his fingers are drawn there.
   */
  cupM: 0.006,
  /** Leave headroom for the turn of the palm under the 60 mm bound on a four-tick wrist step. */
  carryPerTickM: 0.011,
  /** The ticks his hand goes back to the pose in, after it let the stack go or his action was cut. */
  outTicks: 24,
  /** How far round the place a stack is asked whether it stands under his hand and forearm, metres (0.2 m and 0.25 m long). */
  underM: 0.45,
  /** The most askings of his arm in one draw: it is turned, read, and lifted by what is still under a top. */
  liftTurns: 4,
  /**
   * The room left between his hand and a stack it would stand in, over its top and round its sides, metres: the
   * clear's own cushion (sip.ts, `RIGHT_CLEAR_CUSHION_M`, 2.5 mm) and 0.5 mm, so the clear after it finds his
   * hand clear and does not swivel it off the place.
   */
  overM: RIGHT_CLEAR_CUSHION_M + 0.0005,
} as const;

const KINDS = new Set(["ante", "bet", "call", "raise"]);

/** A payment of stacks that lay on the table (one he pulls out for the push is in his hand already). */
export const isPayMove = (move: Readonly<HandMove>): boolean => KINDS.has(move.kind) && move.thingKind === "stack" && move.fromHand !== true;

/** Re-time only carries with a leap. The keys are read once per registered move, never from the
 * live rig. Share the path by distance, not by how long the clip dwells in its grab and set poses.
 * Both the pile and the arm read this same path, including after seeking straight to a tick. */
const paidTrack = (base: HandSteps): HandSteps["holdAt"] => {
  const { touch, letGo, holdAt } = base;
  const span = letGo - touch;
  if (!Number.isSafeInteger(span) || span < 2 || span > 600) return holdAt;
  const path = [holdAt(touch)];
  const travel = [0];
  let longest = 0;
  for (let t = 1; t <= span; t++) {
    const a = path[t - 1]!, b = holdAt(touch + t);
    const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    longest = Math.max(longest, d);
    travel.push(travel[t - 1]! + d);
    path.push(b);
  }
  if (!(longest > PAY.carryPerTickM)) return holdAt;
  return (tick): Vec3 => {
    if (tick <= touch || tick >= letGo) return holdAt(tick);
    const at = travel[span]! * (tick - touch) / span;
    let i = 1;
    while (i < span && travel[i]! < at) i++;
    const a = path[i - 1]!, b = path[i]!;
    const fraction = (at - travel[i - 1]!) / Math.max(1e-12, travel[i]! - travel[i - 1]!);
    return [a[0] + fraction * (b[0] - a[0]), a[1] + fraction * (b[1] - a[1]), a[2] + fraction * (b[2] - a[2])];
  };
};

/** The giver's half: the hold over the stack at the touch and the same release in space and time. */
export const payStepsOf = (base: HandSteps, move: Readonly<HandMove>): HandSteps => {
  if (!isPayMove(move)) return base;
  const at = base.holdAt(base.touch);
  const off: Vec3 = [move.from[0] - at[0], move.from[1] + PAY.cupM - at[1], move.from[2] - at[2]];
  if (!off.every(Number.isFinite)) return base;
  const carry = paidTrack(base);
  return {
    ...base,
    holdAt: (tick: number): Vec3 => {
      const p = carry(tick);
      return [p[0] + off[0], p[1] + off[1], p[2] + off[2]];
    },
  };
};

const smooth = (x: number): number => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

/** Where his hold is asked to be on a tick, and by what share from the pose's own (0 to 1). */
export interface PayHold {
  hold: Vec3;
  share: number;
  /** The stacks that stand (or lie, drawn, till his touch) near the place: his fingers come down on the highest under them, into none. */
  under: readonly PayBox[];
  /** The ids of the stacks of this payment: the table draws them under his hand, wherever the world has them on their way. */
  ids: readonly string[];
}

/** A stack's box where it stands: its middle and its turn. */
export interface PayBox {
  p: readonly number[];
  q: readonly number[];
}

/**
 * The drawer's half, as numbers: the payment of his the tick is in (the latest begun), by its highest stack.
 * `tick`: the tick of his body's last whole step. His body moves on its whole puppet steps and on no tick
 * between (the lead's B2864; tests/scene.sal.body-wholestep), and so does this hand; the stack in it goes by
 * ticks, as it did. `k`: the ticks of a puppet step.
 */
export const payHoldAt = (list: readonly Thing[] | undefined, tick: number, k: number): PayHold | null => {
  if (!list) return null;
  let top: Thing | null = null;
  for (let i = 0; i < list.length; i++) {
    const t = list[i];
    const d = t?.data;
    if (!t || !d || t.kind !== "stack" || d.mvSeat !== "Sal" || typeof d.mvSince !== "number" || d.mvSince > tick) continue;
    if (!KINDS.has(String(d.mvKind)) || d.mvFromHand === true || t.heldBy !== null) continue;
    const isTop = d.mvFx === d.mvTx && d.mvFy === d.mvTy && d.mvFz === d.mvTz;
    if (!top || d.mvSince > Number(top.data.mvSince) || (d.mvSince === top.data.mvSince && isTop && !(top.data.mvFx === top.data.mvTx && top.data.mvFy === top.data.mvTy && top.data.mvFz === top.data.mvTz))) top = t;
  }
  // HIS RAISE OUT OF HIS OWN ROLL WITH NONE OF HIS LYING (./ownroll.ts; the lead's B9616): every stack of it is out of
  // his hand, so the loop above finds none of it; the lowest of the raise stands for the payment, if it is the latest begun.
  for (let i = 0; i < list.length; i++) {
    const t = list[i];
    const d = t?.data;
    if (!t || !d || t.kind !== "stack" || d.mvSeat !== "Sal" || typeof d.mvSince !== "number" || d.mvSince > tick || t.heldBy !== null) continue;
    // (His ante out of his own roll, the lead's B9725: the same, its one stack.)
    // (His call of two out of his own roll, the lead's B9885 and B9903: the same, the lower of its two. A call that is
    // not of his own roll's break has no `mvOwn` and is not found here, as before.)
    if ((d.mvKind !== "raise" && d.mvKind !== "ante" && d.mvKind !== "call") || d.mvFromHand !== true || typeof d.mvOwn !== "number" || d.mvOwnLying !== 0 || d.mvNth !== 0) continue;
    if (!top || d.mvSince > Number(top.data.mvSince)) top = t;
  }
  if (!top) return null;
  const sm = stepsOnMove(list, top);
  if (!sm || sm.alone) return null;
  const { move, steps } = sm;
  const a = move.actionSince;
  // His hand is off the stack on the let go, or on the cut if that is first, and no later than his action's last tick
  // (a let go the clip has after its action's end is the table's to cut; his body is the next action's by then).
  // HIS OWN ROLL, BROKEN FOR THIS CALL (./ownroll.ts; the lead's B9582 and B9595): his fingers are on the roll first,
  // then on the stacks out of it, and on this stack that lies after those. Null for every other payment.
  const own = salOwnRollHand(move, steps, k);
  // (`until`: his raise with one lying, the far way, B9708: his hand is kept at the place while the last of his change
  // stands in his fingers, past this stack's let go. Absent for every other payment: as before.)
  const off = move.cutAt !== null && move.cutAt < steps.letGo ? move.cutAt : Math.max(steps.letGo, own?.until ?? steps.letGo);
  const end = Math.max(steps.touch, Math.min(off, (move.actionUntil ?? off + 1) - 1));
  if (tick < a || tick > end + PAY.outTicks) return null;
  const first = own ? own.since : steps.touch;
  // In: from the action's first step, on the stack a step before the touch and still on it at the touch.
  const arrive = Math.max(a + 1, first - k);
  // The short ante reach has only four body steps. A full ease puts 69% of
  // the travel into the middle pair (67 mm in a step from "call the ante").
  // Blend toward even travel, keeping the start, touch and release unchanged.
  const inShare = (t: number): number => {
    const u = Math.min(1, Math.max(0, (t - a) / (arrive - a)));
    return move.kind === "ante" && arrive - a <= 4 * k ? (smooth(u) + 2 * u) / 3 : smooth(u);
  };
  const share = tick <= end ? inShare(tick) : inShare(end) * (1 - smooth((tick - end) / PAY.outTicks));
  if (!(share > 0)) return null;
  // The place on his body's last whole step of the action, from the touch on (before it: the place at the touch).
  const on = Math.min(tick, end);
  const step = Math.max(first, a + Math.floor((on - a) / k) * k);
  const hold = own ? own.at(step) : steps.holdAt(step);
  if (!hold.every(Number.isFinite)) return null;
  // Stacks of the one payment from more than one pile of his (MEASURED: call.2 since 7624, night.first, seed 1987,
  // two stacks 75 mm apart): his fingers are over the middle of where they lie, at the highest.
  let n = 0, cx = 0, cz = 0;
  const ids: string[] = [];
  for (let i = 0; i < list.length; i++) {
    const t = list[i];
    const d = t?.data;
    if (!t || !d || t.kind !== "stack" || d.mvSeat !== "Sal" || d.mvSince !== top.data.mvSince || !KINDS.has(String(d.mvKind))) continue;
    ids.push(t.id);
    if (d.mvFromHand === true) continue;
    if (typeof d.mvFx !== "number" || typeof d.mvFz !== "number") continue;
    n++;
    cx += d.mvFx;
    cz += d.mvFz;
  }
  if (n > 1) {
    hold[0] += cx / n - move.from[0];
    hold[2] += cz / n - move.from[2];
  }
  // What stands under his fingers there: every stack on the table near the place, whoever's, and the other stacks
  // of this payment where they lie until his touch (the table draws them lying; the world has them gone).
  const under: PayBox[] = [];
  for (let i = 0; i < list.length; i++) {
    const t = list[i];
    if (!t || t.kind !== "stack") continue;
    const d = t.data;
    if (t.where === "table") {
      if (Math.hypot(t.p[0] - hold[0], t.p[2] - hold[2]) < PAY.underM) under.push({ p: t.p, q: t.q });
    } else if (tick < steps.touch && t !== top && d && d.mvSeat === "Sal" && d.mvSince === top.data.mvSince && d.mvFromHand !== true && typeof d.mvFx === "number" && typeof d.mvFy === "number" && typeof d.mvFz === "number") {
      under.push({ p: [d.mvFx, d.mvFy, d.mvFz], q: t.q });
    }
  }
  return { hold, share, under, ids };
};

const FINGERS = /^(thumb|index|middle|ring|little)_[123]_R$/;
/** The skin asked clear of the stacks under it: his fingers', his hand's and his forearm's (his cuff rides it). */
const HAND = /^(forearm|hand|thumb|index|middle|ring|little)(_[123])?_R$/;
const TIPS = ["index_3_R", "middle_3_R", "ring_3_R", "little_3_R"] as const;

interface TipSkin {
  mesh: THREE.SkinnedMesh;
  count: number;
  pos: Float32Array;
  idx: Uint16Array;
  wt: Float32Array;
  /** 1 where the point is his fingers' (the place's height is read from these alone). */
  finger: Uint8Array;
}

/**
 * WHERE HIS FINGERS END. The grab of his push clips is a claw: MEASURED on the body file
 * (public/assets/men/sal-body.rough.glb, night.first, seed 1987, the touch ticks 3592, 5361 and 7644) the ends of
 * his fingers hang 59 to 77 mm under his right hold and 62 to 89 mm in front of it. So the hold cannot be on a
 * stack with his fingers out of the pile beside it and out of the table; the ends of his fingers can. The place
 * read here: the middle of his four last finger joints, at the height of the lowest point of the skin his
 * fingers carry (the skin as it is drawn: the bones' weighted sum on the bound point).
 */
export interface PayTips {
  /** The place, read from the pose as it stands. False where there is no skin to read. */
  at(out: THREE.Vector3): boolean;
  /**
   * How far up his hand has to go, metres, so that no point of his fingers', hand's or forearm's skin (as `at`
   * last read it, moved by `by`) is under the top of a stack of `under` it stands over. `half`: half a stack's size.
   */
  liftOver(under: readonly PayBox[], half: readonly number[], by: THREE.Vector3): number;
}

export const makePayTips = (root: THREE.Object3D): PayTips | null => {
  const tips = TIPS.map((n) => root.getObjectByName(n));
  if (tips.some((t) => !t)) return null;
  const groups: TipSkin[] = [];
  const p = new THREE.Vector3();
  root.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (!m.isSkinnedMesh || !m.skeleton) return;
    const si = m.geometry.getAttribute("skinIndex"), sw = m.geometry.getAttribute("skinWeight"), gp = m.geometry.getAttribute("position");
    if (!si || !sw || !gp) return;
    const picked: number[] = [];
    const fingers: number[] = [];
    for (let i = 0; i < si.count; i++) {
      let sum = 0, all = 0;
      for (let j = 0; j < 4; j++) {
        const name = m.skeleton.bones[si.getComponent(i, j)]?.name ?? "";
        if (FINGERS.test(name)) sum += sw.getComponent(i, j);
        if (HAND.test(name)) all += sw.getComponent(i, j);
      }
      if (all > 0.5) {
        picked.push(i);
        fingers.push(sum > 0.5 ? 1 : 0);
      }
    }
    if (picked.length === 0) return;
    const n = picked.length;
    const pos = new Float32Array(n * 3), idx = new Uint16Array(n * 4), wt = new Float32Array(n * 4);
    for (let v = 0; v < n; v++) {
      const vi = picked[v]!;
      p.fromBufferAttribute(gp, vi).applyMatrix4(m.bindMatrix);
      pos[v * 3] = p.x;
      pos[v * 3 + 1] = p.y;
      pos[v * 3 + 2] = p.z;
      for (let j = 0; j < 4; j++) {
        idx[v * 4 + j] = si.getComponent(vi, j);
        wt[v * 4 + j] = sw.getComponent(vi, j);
      }
    }
    groups.push({ mesh: m, count: n, pos, idx, wt, finger: Uint8Array.from(fingers) });
  });
  if (groups.length === 0) return null;
  const skin = new THREE.Matrix4();
  const at = new THREE.Vector3();
  const total = groups.reduce((n, g) => n + g.count, 0);
  const pts = new Float32Array(total * 3);
  let read = 0;
  const liftOver = (under: readonly PayBox[], half: readonly number[], by: THREE.Vector3): number => {
    let lift = 0;
    const hx = half[0]! + PAY.overM, hy = half[1]! + PAY.overM, hz = half[2]! + PAY.overM;
    const reach = Math.hypot(hx, hz);
    for (const b of under) {
      const cx = b.p[0]!, top = b.p[1]! + hy, cz = b.p[2]!;
      // The box's turn about the up axis alone (a stack stands or lies flat): the point into the box's own frame.
      const qy = b.q[1] ?? 0, qw = b.q[3] ?? 1;
      const cos = qw * qw - qy * qy, sin = 2 * qw * qy;
      for (let v = 0; v < read; v++) {
        const y = pts[v * 3 + 1]! + by.y;
        if (y >= top - lift) continue;
        const dx = pts[v * 3]! + by.x - cx, dz = pts[v * 3 + 2]! + by.z - cz;
        if (dx > reach || dx < -reach || dz > reach || dz < -reach) continue;
        const lx = cos * dx - sin * dz, lz = sin * dx + cos * dz;
        if (lx > hx || lx < -hx || lz > hz || lz < -hz) continue;
        lift = top - y;
      }
    }
    return lift;
  };
  const tipsAt = (out: THREE.Vector3): boolean => {
    root.updateMatrixWorld(true);
    let low = Infinity;
    read = 0;
    for (const g of groups) {
      g.mesh.skeleton.update();
      const bm = g.mesh.skeleton.boneMatrices;
      if (!bm) continue;
      skin.multiplyMatrices(g.mesh.matrixWorld, g.mesh.bindMatrixInverse);
      const e = skin.elements;
      for (let v = 0; v < g.count; v++) {
        const bx = g.pos[v * 3]!, by = g.pos[v * 3 + 1]!, bz = g.pos[v * 3 + 2]!;
        let sx = 0, sy = 0, sz = 0;
        for (let j = 0; j < 4; j++) {
          const w = g.wt[v * 4 + j]!;
          if (w === 0) continue;
          const o = g.idx[v * 4 + j]! * 16;
          sx += w * (bm[o]! * bx + bm[o + 4]! * by + bm[o + 8]! * bz + bm[o + 12]!);
          sy += w * (bm[o + 1]! * bx + bm[o + 5]! * by + bm[o + 9]! * bz + bm[o + 13]!);
          sz += w * (bm[o + 2]! * bx + bm[o + 6]! * by + bm[o + 10]! * bz + bm[o + 14]!);
        }
        const y = e[1]! * sx + e[5]! * sy + e[9]! * sz + e[13]!;
        pts[read * 3] = e[0]! * sx + e[4]! * sy + e[8]! * sz + e[12]!;
        pts[read * 3 + 1] = y;
        pts[read * 3 + 2] = e[2]! * sx + e[6]! * sy + e[10]! * sz + e[14]!;
        read++;
        if (y < low && g.finger[v] === 1) low = y;
      }
    }
    if (!Number.isFinite(low)) return false;
    out.set(0, 0, 0);
    for (const t of tips) out.add(t!.getWorldPosition(at));
    out.multiplyScalar(1 / tips.length);
    out.y = low;
    return true;
  };
  return { at: tipsAt, liftOver };
};

const _wrist = new THREE.Vector3();
const _tips = new THREE.Vector3();
const _turn = new THREE.Quaternion();
const _to = new THREE.Vector3();
const _by = new THREE.Vector3();
const _none = new THREE.Vector3();

/**
 * His right arm turned at its own length (`solveArm`: no bone made longer, the elbow on the side the pose has it)
 * so the ends of his fingers are on the place asked; his hand keeps the turn the pose gives it. Returns how far
 * they are left from it, metres. Null where the body has no skin to read (he is drawn as the pose has him).
 */
export const makePayArm = (root: THREE.Object3D): ((pay: Readonly<PayHold>) => number) | null => {
  const half = kindOf("stack").size.map((v) => v / 2);
  const upper = root.getObjectByName("upper_arm_R");
  const fore = root.getObjectByName("forearm_R");
  const hand = root.getObjectByName("hand_R");
  const tips = makePayTips(root);
  if (!upper || !fore || !hand || !tips) return null;
  return (pay) => {
    if (!tips.at(_tips)) return 0;
    hand.getWorldPosition(_wrist);
    hand.getWorldQuaternion(_turn);
    // The wrist goes as far as the ends of his fingers have to: the hand keeps its turn, so they keep their place in it.
    _by.set(pay.hold[0], pay.hold[1], pay.hold[2]).sub(_tips).multiplyScalar(pay.share);
    // And no further down than the highest stack standing under his hand (a pile beside the one he takes from,
    // higher than it): his hand goes with its turn, so it is read before his arm is turned.
    _by.y += tips.liftOver(pay.under, half, _by);
    // His forearm turns as his wrist goes, so it is read as it stands turned and his wrist lifted by what of it is
    // still under a top, a few times over. The clear after this then finds his arm clear and leaves it here.
    let read = false;
    for (let turn = 0; turn <= PAY.liftTurns; turn++) {
      _to.copy(_wrist).add(_by);
      solveArm(upper, fore, hand, _to, _turn);
      root.updateMatrixWorld(true);
      read = tips.at(_tips);
      if (!read || turn === PAY.liftTurns) break;
      const more = tips.liftOver(pay.under, half, _none);
      if (more <= 0) break;
      _by.y += more;
    }
    if (pay.share < 1 || !read) return 0;
    return _tips.distanceTo(_to.set(pay.hold[0], pay.hold[1], pay.hold[2]));
  };
};
