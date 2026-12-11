// SAL'S HAND AT THE KEYS (the lead's B5479 (5), Dec 9, 2026; a SCRATCH build, not named).
//
// On a night the player loses with his keys staked, the dealer takes the keys: the puppet's action "take the
// keys" (src/scenes/sal/puppet/actions.ts: 1.2 s, the right hand at the pot with the mark "grab" at 0.4 and
// at his money with the mark "release" at 0.8). Built Sal had no part for it (PLAYED.md: NONE), so the keys
// would have gone with no hand at them. This is the part: a closed form of the move and the tick, as the
// take-off is (./takeoff.ts). Nothing is kept from one drawing to the next.
//
//   age 0..28   the right hold goes from where it rests to over the keys (the touch at age 28);
//   age 28..56  it carries them to over their landing place (the let go at age 56);
//   age 56..84  it goes home (the action ends at age 72; the hand is at rest 12 ticks after).
//
// ON WHOLE STEPS ALONE (the lead's B6013 (3), Dec 10, 2026; a SCRATCH build, not named): the whole-step rule
// (B2864) stands for this move as for every other of his. The drawer (./man.ts) and the table's giver
// (./handsteps.ts) read the way at his body's LAST WHOLE STEP (`keysStepTick`), so his hold is placed and his arm
// steered on whole-step ticks alone, and the touch and the let go stand on whole steps of the action (28 and 56,
// each within a tick or two of the puppet's marks at 0.4 and 0.8 of its 72).
//
// NINE EVEN STEPS (the lead's B6020 (3), Dec 10, 2026; a TRIAL on scratch alone, named to no one): the touch at
// age 32 and the let go at age 60 (the puppet's marks at 29 and 58 are not moved). The reach has its first move on
// the action's own first tick and goes on 9 whole steps; the right hold moves EVENLY along its way (no ease); the
// lean comes in evenly over the whole reach; the elbow comes in by the weight (`keysHandOver`, the clip's elbow);
// from one whole step before the touch to the let go the plan is marked CARRYING, so the drawer leaves out the
// serving hand's lift over the felt (./man.ts) and the hold comes down to KEYS_HOLD_OVER_M over the keys.
//
// The same way is given to the table (./handsteps.ts, kind "keys") and to the drawer (./man.ts, a ServePlan
// for the right arm), so the keys ride where the hand is drawn.
import * as THREE from "three";
import type { Thing, Vec3 } from "../../../core/world";
import type { ServePlan, ServeSide } from "./serve";

/** The puppet's action this part is for. */
export const KEYS_ACTION = "take the keys";
/** The part's ticks from the action's first (60 a second): the whole steps next under 0.4 and 0.8 of its 72, and 12 ticks home after it. */
export const KEYS_TICKS = { touch: 32, letGo: 60, end: 72, rest: 84 } as const;
/** B6020 (3): the ticks of one whole step of his body (clock.tickHz / clock.puppetStepHz); the reach's first move is on age 0. */
export const KEYS_STEP_TICKS = 4;
/**
 * B6013 (3): the tick of his body's last whole step at `tick`, the steps counted from `actionSince` with `k` ticks
 * to a step (src/scenes/men/lookhold.ts `sinceBodyStep`, the same sum). The part's way is read at this tick.
 */
export const keysStepTick = (tick: number, actionSince: number, k: number): number => {
  if (!Number.isFinite(tick) || !Number.isFinite(actionSince) || !(k > 1)) return tick;
  return tick - ((((tick - actionSince) % k) + k) % k);
};
/** How far over the keys' own place the hold stands at the touch and at the let go, metres (under the table's 30 mm). */
export const KEYS_HOLD_OVER_M = 0.008;
/** How far the hold rises over the straight way at the middle of the carry, and of the ways in and home, metres. */
export const KEYS_CARRY_RISE_M = 0.03;
export const KEYS_WAY_RISE_M = 0.04;
/** B6020 (3), the trial: no rise on the reach. Read on scratch before the commit, seed 3: with the 40 mm rise the hold's whole steps grew from 52.62 to 68.90 mm along the reach (the arc's share); the straight way is 9 even steps. */
export const KEYS_REACH_RISE_M = 0;
/** The ticks over which the arm comes in over the clip's pose and goes out again. */
export const KEYS_BLEND_TICKS = 10;
/** B5551 (1): turns of the arm alone after the wrist's guard has held, so the hold stands on the place again. */
export const KEYS_ARM_ALONE_TURNS = 2;
/** How far beyond the hold the knuckle `middle_1_R` stands with the hand level (measured 53.8 mm on the built body). */
export const KEYS_KNUCKLE_M = 0.055;
/** The most he leans for it (the take-off's own most for a carry, ./takeoff.ts). */
export const KEYS_LEAN_MOST_RAD = (25 * Math.PI) / 180;

/** The keys' move as the part reads it: the action's first tick, where the keys lay, and where they land (null: not known yet). */
export interface KeysMove {
  readonly since: number;
  readonly from: Vec3;
  readonly to: Vec3 | null;
}

const way = (a: Vec3, b: Vec3, u: number, riseM: number): Vec3 => {
  // B6020 (3): evenly along the way (no ease), so each whole step is the same share of it.
  const e = u <= 0 ? 0 : u >= 1 ? 1 : u;
  return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e + Math.sin(Math.PI * e) * riseM, a[2] + (b[2] - a[2]) * e];
};

/** Where the right hold is `age` ticks into the action: from `rest`, over `from` at the touch, over `to` at the let go, at `rest` again. */
export const keysHoldAt = (from: Vec3, to: Vec3, rest: Vec3, age: number): Vec3 => {
  const a: Vec3 = [from[0], from[1] + KEYS_HOLD_OVER_M, from[2]];
  const b: Vec3 = [to[0], to[1] + KEYS_HOLD_OVER_M, to[2]];
  if (!(age >= 0) || age >= KEYS_TICKS.rest) return [rest[0], rest[1], rest[2]];
  if (age < KEYS_TICKS.touch) return way(rest, a, (age + KEYS_STEP_TICKS) / (KEYS_TICKS.touch + KEYS_STEP_TICKS), KEYS_REACH_RISE_M);
  if (age <= KEYS_TICKS.letGo) return way(a, b, (age - KEYS_TICKS.touch) / (KEYS_TICKS.letGo - KEYS_TICKS.touch), KEYS_CARRY_RISE_M);
  return way(b, rest, (age - KEYS_TICKS.letGo) / (KEYS_TICKS.rest - KEYS_TICKS.letGo), KEYS_WAY_RISE_M);
};

/**
 * The keys' move on this tick, or null. Read from the table's stamp on the keys where there is one (seat
 * "Sal", kind "keys": written on the tick before the grab mark and kept after the action is over), and before
 * that from his own action and where the keys lie.
 */
export const keysMoveOf = (things: readonly Thing[] | undefined, slice: { action?: string; actionSince?: number } | null | undefined, tick: number): KeysMove | null => {
  if (!things) return null;
  let keys: Thing | null = null;
  for (const t of things) if (t && t.kind === "keys") { keys = t; break; }
  if (!keys) return null;
  const d = (keys.data ?? {}) as Record<string, unknown>;
  if (d.mvSeat === "Sal" && d.mvKind === "keys" && typeof d.mvSince === "number") {
    const age = tick - d.mvSince;
    if (age < 0 || age >= KEYS_TICKS.rest) return null;
    const from: Vec3 = [Number(d.mvFx), Number(d.mvFy), Number(d.mvFz)];
    if (!from.every(Number.isFinite)) return null;
    // Where they land: the way's end while the world still moves them, where they lie once they have landed
    // (the table's own reading, ../../table/onmove.ts `landingOf`).
    const onWay = d.path === true && Number.isFinite(Number(d.toX)) && Number.isFinite(Number(d.toZ));
    const to: Vec3 = onWay ? [Number(d.toX), from[1], Number(d.toZ)] : [keys.p[0], keys.p[1], keys.p[2]];
    return { since: d.mvSince, from, to };
  }
  // Before the stamp: only keys the table has made the dealer's where they lie (../../table/keysend.ts,
  // `keysLost`: lying as staked, on the table, in no hand). Keys in the player's hand are not reached for.
  if (slice && slice.action === KEYS_ACTION && typeof slice.actionSince === "number" && keys.owner === "Sal" && keys.where === "table" && keys.heldBy === null) {
    const age = tick - slice.actionSince;
    if (age < 0 || age >= KEYS_TICKS.rest) return null;
    return { since: slice.actionSince, from: [keys.p[0], keys.p[1], keys.p[2]], to: null };
  }
  return null;
};

/** The right arm's plan for the keys on this tick, or null: outside the part. `restHold` is where his right hold is in the clip's pose now. */
export const keysPlanAt = (move: Readonly<KeysMove>, tick: number, restShoulder: Record<ServeSide, Vec3>, restHold: Vec3, palmReachM: number): ServePlan | null => {
  const age = tick - move.since;
  if (!(age >= 0) || age >= KEYS_TICKS.rest) return null;
  const to = move.to ?? move.from;
  const target = keysHoldAt(move.from, to, restHold, age);
  const sh = restShoulder.R;
  // The take-off's own sum (./takeoff.ts, `leanForTarget`): none while the place is 140 mm inside his palm's reach, the most at the reach.
  // The place is the hold's; the knuckle the arm's rig reaches with stands KEYS_KNUCKLE_M further out (./man.ts).
  const needAt = (x: number, y: number, z: number): number => {
    const d = Math.hypot(x - sh[0], y - sh[1], z - sh[2]);
    return z <= sh[2] ? 0 : Math.max(0, Math.min(1, (d + KEYS_KNUCKLE_M - (palmReachM - 0.14)) / 0.14)) * KEYS_LEAN_MOST_RAD;
  };
  // B6020 (3): the sum is read once for the place over the keys and once for the place over their landing. The lean
  // goes evenly from none to the first over the reach, evenly to the second over the carry, evenly to none on the
  // way home; the arm's weight evenly from one step's share to 1 over the reach, 1 on the carry, evenly out.
  const needA = needAt(move.from[0], move.from[1] + KEYS_HOLD_OVER_M, move.from[2]);
  const needB = needAt(to[0], to[1] + KEYS_HOLD_OVER_M, to[2]);
  let armWeight: number;
  let leanRad: number;
  if (age <= KEYS_TICKS.touch) {
    armWeight = (age + KEYS_STEP_TICKS) / (KEYS_TICKS.touch + KEYS_STEP_TICKS);
    leanRad = needA * armWeight;
  } else if (age <= KEYS_TICKS.letGo) {
    armWeight = 1;
    leanRad = needA + (needB - needA) * ((age - KEYS_TICKS.touch) / (KEYS_TICKS.letGo - KEYS_TICKS.touch));
  } else {
    armWeight = 1 - (age - KEYS_TICKS.letGo) / (KEYS_TICKS.rest - KEYS_TICKS.letGo);
    leanRad = needB * armWeight;
  }
  // B6020 (4): CARRYING from one whole step before the touch to the let go (the drawer's lift of the serving hand is left out).
  const carrying = age >= KEYS_TICKS.touch - KEYS_STEP_TICKS && age <= KEYS_TICKS.letGo;
  return { phase: "sliding", side: "R", target, armWeight, leanRad, carrying, underTable: false };
};

const _hB = new THREE.Vector3();
const _hC = new THREE.Vector3();
const _hH = new THREE.Vector3();
const _hAx = new THREE.Vector3();
const _hN = new THREE.Vector3();
const _hS = new THREE.Vector3();
const _hE = new THREE.Vector3();
const _hP = new THREE.Vector3();
const _hU = new THREE.Vector3();
const _hV = new THREE.Vector3();
const _hM1 = new THREE.Matrix4();
const _hM2 = new THREE.Matrix4();
const _hQ = new THREE.Quaternion();
const _hNow = new THREE.Quaternion();
const _hWant = new THREE.Quaternion();
const _hPar = new THREE.Quaternion();

/** Turns `bone` by `dq` as the room sees it, and brings its own and its children's places up to date. */
const turnInRoom = (bone: THREE.Object3D, dq: THREE.Quaternion): void => {
  bone.getWorldQuaternion(_hNow);
  _hNow.premultiply(dq);
  bone.parent!.getWorldQuaternion(_hPar);
  bone.quaternion.copy(_hPar.invert()).multiply(_hNow);
  bone.updateMatrixWorld(true);
};

/** Turns the hand level by `weight`: its length (wrist to knuckle) along (`headX`, `headZ`) seen from above, the palm's face (the hold) straight down. */
const levelHand = (hand: THREE.Object3D, cup: THREE.Object3D, hold: THREE.Object3D, headX: number, headZ: number, weight: number): void => {
  hand.getWorldPosition(_hB);
  cup.getWorldPosition(_hC);
  hold.getWorldPosition(_hH);
  _hAx.subVectors(_hC, _hB);
  if (_hAx.lengthSq() < 1e-10) return;
  _hAx.normalize();
  _hN.subVectors(_hH, _hB);
  _hN.addScaledVector(_hAx, -_hN.dot(_hAx));
  if (_hN.lengthSq() < 1e-10) return;
  _hN.normalize();
  _hS.crossVectors(_hAx, _hN);
  _hM1.makeBasis(_hAx, _hN, _hS);
  const l = Math.hypot(headX, headZ);
  if (l > 1e-6) _hAx.set(headX / l, 0, headZ / l);
  else _hAx.set(0, 0, 1);
  _hN.set(0, -1, 0);
  _hS.crossVectors(_hAx, _hN);
  _hM2.makeBasis(_hAx, _hN, _hS);
  _hM2.multiply(_hM1.transpose());
  _hQ.setFromRotationMatrix(_hM2);
  hand.getWorldQuaternion(_hNow);
  _hWant.copy(_hQ).multiply(_hNow);
  _hNow.slerp(_hWant, weight);
  hand.parent!.getWorldQuaternion(_hPar);
  hand.quaternion.copy(_hPar.invert()).multiply(_hNow);
  hand.updateMatrixWorld(true);
};

/**
 * After the arm's rig: turns his right hand level over the felt and turns the arm's two bones so the body's hold
 * stands on (`wx`, `wy`, `wz`), or as near it as the arm is long. The elbow keeps the side the rig gave it. The
 * bones' parents must be up to date; nothing is kept.
 *
 * THE WRIST (the lead's B5551 (1), scratch; the row's bar (e)): with `guard` (his scene's own wrist guard,
 * ./wrist.ts) the hand is levelled, THEN the guard clamps the wrist to its three limits, and only the arm's two
 * bones are turned after that, so the wrist the guard left is the wrist that is drawn: the hand is as level as
 * the wrist may bend, no more. Two more turns of the arm alone bring the hold onto the place again (the hand
 * rides on the forearm's turn). Without `guard` the form of 6d94b5d7 stands (the hand levelled last, no clamp).
 */
export const keysHandOver = (
  upper: THREE.Object3D,
  fore: THREE.Object3D,
  hand: THREE.Object3D,
  cup: THREE.Object3D,
  hold: THREE.Object3D,
  wx: number,
  wy: number,
  wz: number,
  headX: number,
  headZ: number,
  weight: number,
  guard?: () => void,
  clipElbow?: readonly [number, number, number],
): void => {
  if (!(weight > 1e-4)) return;
  // B6020 (3): THE ELBOW COMES IN BY THE WEIGHT. `clipElbow` is the clip's elbow from the clip's shoulder. The whole
  // arm is turned about the line shoulder to wrist from the side the rig gave the elbow toward the clip's side, by
  // (1 - weight) of the angle between them (the wrist stands on that line and does not move).
  if (clipElbow && weight < 1 - 1e-6) {
    upper.getWorldPosition(_hS);
    fore.getWorldPosition(_hE);
    hand.getWorldPosition(_hB);
    _hAx.subVectors(_hB, _hS);
    if (_hAx.lengthSq() > 1e-12) {
      _hAx.normalize();
      _hU.subVectors(_hE, _hS);
      _hU.addScaledVector(_hAx, -_hU.dot(_hAx));
      _hV.set(clipElbow[0], clipElbow[1], clipElbow[2]);
      _hV.addScaledVector(_hAx, -_hV.dot(_hAx));
      if (_hU.lengthSq() > 1e-10 && _hV.lengthSq() > 1e-10) {
        _hU.normalize();
        _hV.normalize();
        const ang = Math.atan2(_hN.crossVectors(_hU, _hV).dot(_hAx), _hU.dot(_hV));
        _hQ.setFromAxisAngle(_hAx, ang * (1 - weight));
        turnInRoom(upper, _hQ);
      }
    }
  }
  /** Turns the arm's two bones so the hold stands on the place, the hand held as it stands to the room. False: no arm to turn. */
  const armToPlace = (): boolean => {
    // Where the wrist must stand for the hold to stand on the place.
    hold.getWorldPosition(_hH);
    hand.getWorldPosition(_hB);
    _hP.set(_hB.x + wx - _hH.x, _hB.y + wy - _hH.y, _hB.z + wz - _hH.z);
    upper.getWorldPosition(_hS);
    fore.getWorldPosition(_hE);
    const a = _hE.distanceTo(_hS);
    const b = _hB.distanceTo(_hE);
    if (!(a > 1e-6) || !(b > 1e-6)) return false;
    const d = Math.max(Math.abs(a - b) + 1e-4, Math.min(a + b - 1e-4, _hP.distanceTo(_hS)));
    // The elbow's bend for that distance, about the axis it bends on now.
    _hU.subVectors(_hS, _hE);
    _hV.subVectors(_hB, _hE);
    _hN.crossVectors(_hU, _hV);
    if (_hN.lengthSq() > 1e-12) {
      _hN.normalize();
      const now = _hU.angleTo(_hV);
      const want = Math.acos(Math.max(-1, Math.min(1, (a * a + b * b - d * d) / (2 * a * b))));
      _hQ.setFromAxisAngle(_hN, want - now);
      turnInRoom(fore, _hQ);
    }
    // The whole arm about the shoulder, so the wrist stands on the way to its place.
    hand.getWorldPosition(_hB);
    _hU.subVectors(_hB, _hS);
    _hV.subVectors(_hP, _hS);
    if (_hU.lengthSq() > 1e-12 && _hV.lengthSq() > 1e-12) {
      _hQ.setFromUnitVectors(_hU.normalize(), _hV.normalize());
      turnInRoom(upper, _hQ);
    }
    return true;
  };
  for (let round = 0; round < 2; round++) {
    levelHand(hand, cup, hold, headX, headZ, weight);
    if (guard) {
      guard();
      upper.updateMatrixWorld(true);
    }
    if (!armToPlace()) return;
  }
  if (!guard) {
    levelHand(hand, cup, hold, headX, headZ, weight);
    return;
  }
  for (let more = 0; more < KEYS_ARM_ALONE_TURNS; more++) if (!armToPlace()) return;
};
