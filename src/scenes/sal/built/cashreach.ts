// SAL'S RIGHT HAND ON THE MONEY THROWN AT HIM, INSIDE HIS OWN ANSWER (the lead's B8596, Dec 16, 2026: "ensure
// Sal's cash hit gives a specific directed reaction and changes no ownership").
//
// The table makes the thrown stack his on the game's spend and holds it at his hold point until it leaves for his
// pile (table/cashkept.ts). The men's cashplay.ts says where a man's right index pad is for that (cashPoseAt): onto
// the stack's top from the tick it is his, on it while it waits, off it on the tick it leaves. The line play lays
// that pose on a man who is free (men/gesture.ts, gestureFree); in his own answer, "answer" with hands.cash.sal,
// Sal is not, and the performance's own hand passes 77 mm from the stack at the nearest (MEASURED, night.later,
// seed 1987, both tiers). So here the same pose is laid on the same arm while that answer plays: the body's
// flinch and the look are the performance's, the hand is on the real stack.
//
// No memory: every reading is from the world given and the tick (his action, its args and start, the state's
// `before` with its `span`, and the caught stack's own data). It moves no thing, starts no action, sets no
// busy tick. It reads the target and timing from cashplay.ts.
import * as THREE from "three";

import type { HandsSlice, ManState, ThingsSlice } from "../../../core/world";
import { CASH_ARM, cashPoseAt } from "../../men/cashplay";
import { gestureFree, handFree } from "../../men/gesture";
import { SEATS } from "../../table/layout";
import type { LinePose } from "../../men/lineplay";
import { solveArm } from "../../men/reach";

/** The thing done to him that this answers. */
export const CASH_EVENT = "hands.cash.sal";

interface CashWorld {
  readonly men: { readonly Sal: { readonly action: string; readonly args?: readonly (string | number)[]; readonly actionSince: number; readonly before?: { readonly action: string; readonly since: number; readonly span?: number } | null } };
  readonly things?: Readonly<ThingsSlice>;
}

/**
 * Puppet steps for his hand to come onto the stack where the answer cut an action that had not run out. The
 * men's pose comes on in CASH_ARM.inSteps (9), from a hand at rest; where a game action was cut his hand may be
 * far from the stack. MEASURED (night.later, seed 1987, both tiers), his right wrist's longest puppet step inside
 * the answer, the throw that finds him idle / the one that reaches him 68 ticks into his call for the antes:
 * 9 steps 58.3 / 74.0 mm; 11: 58.3 / 65.1; 12: 60.5 / 61.6; 13: 66.2 / 58.8; 14: 71.3 / 57.8. So 9 from rest and
 * 13 after a cut (the state's own `before`: an action, not an idle, whose span had not run out). The stack waits in his hand 87 ticks, 21 steps.
 */
export const CASH_IN_STEPS_AFTER_CUT = 13;
const ease = (v: number) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));

type ReachWorld = { readonly men: { readonly Sal: ManState }; readonly things?: Readonly<ThingsSlice>; readonly hands?: Readonly<HandsSlice> };

// A small preparation, not possession. Require a real release with time
// to see it. A short throw may already have hit on its first air frame.
// World N shows step N-1: two pictures of rebound before the kept path.
function preparation(world: ReachWorld, tick: number, k: number, pose: LinePose | null) {
  const state = world.men.Sal, more = world.hands?.more;
  if (!more || !world.things?.list || (pose ? state.before?.action !== "idle" || pose.step >= 4
    : state.action !== "idle" || !gestureFree(state, tick))) return 0;
  for (const h of [more.left, more.right]) {
    if (!h?.lastHeld || !(h.letGoAt >= 0 && tick - h.letGoAt >= 3 * k && tick - h.letGoAt <= 15 * k)) continue;
    const t = world.things.list.find(x => x?.id === h.lastHeld);
    if (!t || t.kind !== "stack" || t.heldBy !== null || t.data?.spot !== "pile") continue;
    const d = t.data, hit = d.lastHitTick;
    if (typeof hit === "number" && hit >= h.letGoAt) {
      if (d.lastHitOn !== "Sal" || hit - h.letGoAt < 3 * k || !(Number(d.headZ) < -.94)) continue;
      if (pose) {
        if (t.owner === "Sal" && t.where === "man" && d.keptBy === "Sal" && d.path === true &&
            d.keptTick === hit + 2 && state.actionSince === hit + 3)
          return 1 - ease((tick - state.actionSince) / (4 * k));
      } else if (t.owner === "You" && t.where === "air" && !d.path && tick > hit && tick <= hit + 2 &&
                 Math.abs(t.p[0]) < .08 && t.v[1] < 0) return 1;
      continue;
    }
    if (pose || t.owner !== "You" || t.where !== "air" || d.path || d.keptBy) continue;
    // Project only the current descending flight to the front of his
    // seat. Ignore lateral passes and throws falling short of the rail.
    const [x,y,z] = t.p, [vx,vy,vz] = t.v;
    if (!(vz < -1 && vy < 0 && Math.abs(vx) < -.3 * vz)) continue;
    const seconds = (SEATS.Sal.at[1] + SEATS.Sal.solidRadius + .03 - z) / vz;
    const height = y + vy * seconds - 4.905 * seconds * seconds;
    if (seconds > 0 && seconds < .24 && Math.abs(x + vx * seconds) < .07 && height > .84 && height < 1.03)
      return ease((.24 - seconds) / .19);
  }
  return 0;
}

/** The pose of his right hand for the stack he caught while his answer to it plays, or null. */
export const salCashPoseAt = (world: CashWorld, tick: number, k: number): LinePose | null => {
  const s = world.men.Sal;
  if (s.action !== "answer" || !s.args || s.args[0] !== CASH_EVENT) return null;
  const pose = cashPoseAt(world, "Sal", tick, k);
  // Cut: the action before it had not run its span when the answer began (the state's own `before`).
  const b = s.before;
  if (!pose || !b || b.action === "idle" || typeof b.span !== "number" || !(b.since + b.span > s.actionSince)) return pose;
  // The same pose, its way on laid over more steps: the share the men's pose has, less on the way on only.
  const on = ease((pose.step + 1) / CASH_ARM.inSteps);
  const slow = on > 0 ? Math.min(1, ease((pose.step + 1) / CASH_IN_STEPS_AFTER_CUT) / on) : 0;
  return { ...pose, R: { ...pose.R, share: pose.R.share * slow } };
};

// The room-facing direction of the money is not a realistic finger direction
// for Sal. Forcing both at once bent his right wrist by 145 degrees. The
// next bilateral wrist guard (even one requested by his LEFT glass) then
// took the pad 305 mm off the money. Aim the joint chain at the actual pad
// instead, leaving the guard in charge of both hands.
export const makeCashReach = (root: THREE.Object3D, k: number) => {
  const node = (name: string) => root.getObjectByName(name);
  const upper = node("upper_arm_R"), fore = node("forearm_R"), hand = node("hand_R"), pad = node("index_3_R");
  const left = node("hand_L"), leftUpper = node("upper_arm_L"), leftFore = node("forearm_L");
  const shoulder = new THREE.Vector3(), elbow = new THREE.Vector3(), goal = new THREE.Vector3();
  const axis = new THREE.Vector3(), pole = new THREE.Vector3(), bend = new THREE.Vector3();
  const from = new THREE.Vector3(), local = new THREE.Vector3(), turn = new THREE.Quaternion();
  const parent = new THREE.Quaternion(), room = new THREE.Quaternion();
  const aim = (bone: THREE.Object3D, origin: THREE.Vector3, end: THREE.Object3D, target: THREE.Vector3) => {
    end.getWorldPosition(from).sub(origin).normalize();
    turn.setFromUnitVectors(from, local.subVectors(target, origin).normalize());
    bone.parent!.getWorldQuaternion(parent);
    bone.getWorldQuaternion(room);
    bone.quaternion.copy(parent.invert()).multiply(turn).multiply(room);
    bone.updateMatrixWorld(true);
  };
  return (world: ReachWorld, tick: number): boolean => {
    const pose = salCashPoseAt(world, tick, k);
    const state = world.men.Sal;
    if (!upper?.parent || !fore?.parent || !hand || !pad || !handFree(state, "R")) return false;
    const ready = preparation(world, tick, k, pose);
    const share = pose?.R.share ?? 0;
    if (!(share > 0 || ready > 0)) return false;

    // His other hand's inward flourish (answer keys 19–30) crosses
    // the catch, then retreats 98 mm in a step. Keep a quarter of that
    // excursion from its resting side. The glass still gets the last say.
    const step = Math.floor((tick - state.actionSince) / k);
    if (pose && left && leftUpper && leftFore && handFree(state, "L") && step >= 19 && step <= 30) {
      root.worldToLocal(left.getWorldPosition(goal));
      const inward = Math.max(0, .34 - goal.x) * .75;
      if (inward > 0) {
        goal.addScaledVector(local.set(1, -.6, .28), inward);
        solveArm(leftUpper, leftFore, left, root.localToWorld(goal), left.getWorldQuaternion(turn));
      }
    }

    // As the finger approaches, straighten the wrist along the forearm.
    // The posed finger's own offset, not a fixed hand length, sets the turn.
    pad.getWorldPosition(goal);
    hand.worldToLocal(local.copy(goal)).normalize();
    turn.setFromUnitVectors(local, from.copy(hand.position).normalize());
    hand.quaternion.slerp(turn, share);
    hand.updateMatrixWorld(true);
    if (pose) {
      goal.lerp(from.fromArray(pose.R.at), share);
      goal.y += (pose.R.lift ?? 0) * 4 * share * (1 - share);
    }
    if (ready) goal.addScaledVector(local.set(.048, 0, -.012), ready);

    // The answer holds the arm still on keys 23–28, then takes the
    // empty index 69 mm sideways and 76 mm forward on key 29. Lead
    // that stroke over the four preceding keys, before the same arm
    // solve and guards. Key 29 itself already contains the whole move.
    // Only the matching stack in flight: never anticipate a release
    // while it waits at the palm, or reach for an older catch.
    if (pose && step >= 25 && step < 29 && share < 1 && world.things?.list.some(t =>
      t?.kind === "stack" && t.where === "air" && t.owner === "Sal" && t.data?.keptBy === "Sal" &&
      t.data.path === true && t.data.pathT0 === t.data.keptLeaves && typeof t.data.keptLeaves === "number" &&
      tick > t.data.keptLeaves + 1 && typeof t.data.keptTick === "number" && Math.floor((tick - t.data.keptTick) / k) === pose.step
    )) {
      const lead = ease((step - 24) / 5) * .76;
      goal.addScaledVector(local.set(-.069, .008, .076).applyQuaternion(root.getWorldQuaternion(turn)), lead);
    }

    // The forearm and hand together are the second link. Locate the
    // elbow on the circle shared by the two links, easing out to the
    // side instead of flipping across the chest as the flinch reverses.
    upper.getWorldPosition(shoulder);
    fore.getWorldPosition(elbow);
    const a = shoulder.distanceTo(elbow), b = elbow.distanceTo(pad.getWorldPosition(from));
    axis.subVectors(goal, shoulder);
    const d = THREE.MathUtils.clamp(axis.length(), Math.abs(a - b) + .0001, (a + b) * .999);
    axis.normalize();
    const along = (a * a + d * d - b * b) / (2 * d);
    bend.subVectors(elbow, shoulder);
    bend.addScaledVector(axis, -axis.dot(bend)).normalize();
    pole.set(-axis.z, -.25, axis.x);
    pole.addScaledVector(axis, -axis.dot(pole)).normalize();
    bend.lerp(pole, share).normalize();
    elbow.copy(shoulder).addScaledVector(axis, along).addScaledVector(bend, Math.sqrt(Math.max(0, a * a - along * along)));
    aim(upper, shoulder, fore, elbow);
    aim(fore, elbow, pad, goal);
    return true;
  };
};
