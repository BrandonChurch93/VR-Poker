// A HAND'S OWN ANSWER TO A THING DONE TO VINCE OR DONNIE (the lead's B8070, B8089, Dec 15, 2026: "turn the
// blanket reactions into specific timed physical answers with distinct motion, target, release and recovery";
// "Distinguish catch, give or return, cover, hair, duck").
//
// Their body files hold no performance of a hand to the face, the hair or the air, so the two base moves of
// respond.ts (`bodyAnswerOf`: his "lean back", his turn to the player) stay under every answer, and for the
// events of the table below one more move is laid ON the base move's pose, made here and not played from a file:
//   cover  his right hand goes up between his face and the player, fingers up, and is held there;
//   hair   his right hand goes to the top of his head, fingers back over it;
//   guard  his right hand goes over the thing of his that was touched (his lapel, his toothpick, his chain: the
//          room place the puppet writes each step, ManState.own), or over his mouth;
//   catch  his right hand goes out in front of his chest toward the player, open, and is held (the catch); then
//          it goes on forward and down (the give back), and is let go;
//   duck   his chest and neck pitch forward and down; both hands are solved back to where the base pose has them,
//          so that the pitch does not carry them down into the table.
// Each has a rise, a hold and a fall counted in whole steps of his body from the tick his base move began
// (ManState.actionSince; the event's name rides in ManState.args[0]), so it moves on his body's whole steps alone
// and is a closed form of the world: nothing is kept between two drawings. The arm is solved by the reach's
// two-bone solve (reach.ts, `solveArm`) to a place between where the base pose has his wrist and the target, by
// the share of the step. The poker state is not read and not written. The left hand (his cards) is not moved.
// A row `<man>.answer.*` of the register is NOT made built by this: it is a made move, a fallback for a clip.
import * as THREE from "three";
import type { ManState, ThingsSlice } from "../../core/world";
import { HIT_PITCH, HIT_ROLL, wagerHit } from "./wagerhit";
import { directionFor } from "./physicals";
import type { ShowcaseConfig } from "../../core/config";
import type { ManName } from "../../game/events";
import { frameOf } from "../sal/puppet/pose";
import { solveArm } from "./reach";

export type HandMove = "cover" | "hair" | "guard" | "catch" | "duck";
/** Whole steps of his body: the way there, the hold, (a catch: the way on to the give and its hold,) the way back. */
export interface HandAnswer {
  move: HandMove;
  rise: number;
  hold: number;
  give?: number;
  giveHold?: number;
  fall: number;
  /** A guard's place: a point of ManState.own, or his mouth. */
  at?: "toothpick" | "chain" | "jacket" | "mouth";
}

const COVER: HandAnswer = { move: "cover", rise: 3, hold: 7, fall: 6 };
const HAIR: HandAnswer = { move: "hair", rise: 4, hold: 6, fall: 6 };
const CATCH: HandAnswer = { move: "catch", rise: 3, hold: 2, give: 3, giveHold: 2, fall: 6 };
const DUCK: HandAnswer = { move: "duck", rise: 2, hold: 6, fall: 6 };
const guard = (at: NonNullable<HandAnswer["at"]>): HandAnswer => ({ move: "guard", rise: 3, hold: 8, fall: 5, at });

/** By the event's name (script/shop_events.json), the man's own ending left off: the first stem that begins it. */
export const HAND_ANSWERS: readonly (readonly [string, HandAnswer])[] = [
  ["use.lighter.flame.", COVER],
  ["use.hairspray.spray.", COVER],
  ["use.hairspray.fire.", COVER],
  ["use.extinguisher.blast.", COVER],
  ["use.camera.shot.", COVER],
  ["use.firecrackers.single.", COVER],
  ["use.clippers.mustache.", guard("mouth")],
  ["use.clippers.", HAIR],
  ["use.tonic.", HAIR],
  ["hands.hair.", HAIR],
  ["hands.jacket.", guard("jacket")],
  ["hands.grab.toothpick.", guard("toothpick")],
  ["hands.grab.chain.", guard("chain")],
  ["use.ball.catch.", CATCH],
  ["hands.throw.", DUCK],
];
export const handAnswerOf = (event: unknown): HandAnswer | null => {
  if (typeof event !== "string") return null;
  for (const [stem, a] of HAND_ANSWERS) if (event.startsWith(stem)) return a;
  return null;
};
export const handAnswerSteps = (a: HandAnswer): number => a.rise + a.hold + (a.give ?? 0) + (a.giveHold ?? 0) + a.fall;

const ease = (t: number): number => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
/**
 * The shares on whole step `n` of the base move: `to`, how far the hand is on its way to the first place (0 at
 * the base pose, 1 there); `on`, how far from the first place to the second (a catch's give; else 0). Step 0 is
 * the base pose: the move begins one step after his body began the base move.
 */
export const handSharesAt = (a: HandAnswer, n: number): { to: number; on: number } => {
  if (n <= 0) return { to: 0, on: 0 };
  if (n <= a.rise) return { to: ease(n / a.rise), on: 0 };
  let at = a.rise + a.hold;
  if (n <= at) return { to: 1, on: 0 };
  const give = a.give ?? 0;
  if (give > 0) {
    if (n <= at + give) return { to: 1, on: ease((n - at) / give) };
    at += give + (a.giveHold ?? 0);
    if (n <= at) return { to: 1, on: 1 };
  }
  if (n < at + a.fall) return { to: 1 - ease((n - at) / a.fall), on: give > 0 ? 1 : 0 };
  return { to: 0, on: 0 };
};

/** The measures of the places, metres. */
export const HAND_ANSWER_M = {
  /** The head's middle over the bone `head`. */
  headUp: 0.095,
  /** cover: the wrist in front of the head's middle toward the player, and below it (the palm is over the wrist). */
  coverOut: 0.2,
  coverDown: 0.07,
  /** hair: the wrist over the head's middle and a little to the player's side. */
  hairUp: 0.12,
  hairOut: 0.09,
  /** guard: the wrist this far to the player's side of the thing, and below it. */
  guardOut: 0.06,
  guardDown: 0.03,
  /** catch: the wrist out from the chest toward the player and up; the give: further out and lower. */
  catchOut: 0.25,
  catchUp: 0.16,
  giveOut: 0.4,
  giveUp: 0.04,
  /** guard of his mouth: the mouth from the head's middle, toward the player and down. */
  mouthOut: 0.1,
  mouthDown: 0.06,
  /** The way there and back bows out toward the player by this much at its middle, so the hand goes round his face and not through it. */
  bow: 0.14,
  /** No place is asked further from his shoulder than this share of his arm's length (the catch of a shorter arm). */
  armMost: 0.94,
} as const;
/** duck: the pitch of the chest and of the neck, radians, forward and down toward the table. */
export const DUCK_RAD = { chest: 0.42, neck: 0.25 } as const;
/** The player's eyes over the floor at his seat, metres (the place the hand is put toward; a measure, not the headset's). */
const PLAYER_EYES_M = 1.2;

export interface HandAnswered {
  move: HandMove;
  step: number;
  to: number;
  on: number;
  /** Where the wrist was asked to stand, room; null for a duck. */
  wrist: [number, number, number] | null;
  /** How far the solved wrist stands from there, metres. */
  off: number;
}
interface StateLike extends Pick<ManState, "startledAt" | "startledBefore"> {
  action: string;
  actionSince: number;
  catchMotion?: { kind: string };
  replies?: { seen: Record<string, number> };
  args?: readonly (string | number)[];
  own?: Partial<Record<"toothpick" | "chain" | "jacket", readonly number[]>>;
}

const UP = new THREE.Vector3(0, 1, 0);

/**
 * The maker, for one built man on his seat. `apply` is called by his `drawAt` after his body's pose, his look's
 * turn, his breath and his reach, and before his props; it answers null where nothing was laid.
 */
export const makeHandAnswer = (root: THREE.Object3D, who: ManName, c: ShowcaseConfig) => {
  const bone = (name: string): THREE.Object3D | null => {
    let found: THREE.Object3D | null = null;
    root.traverse((o) => {
      if (!found && (o as THREE.Bone).isBone && o.name === name) found = o;
    });
    return found;
  };
  const upper = bone("upper_arm_R"), fore = bone("forearm_R"), hand = bone("hand_R"), finger = bone("middle_1_R");
  const upperL = bone("upper_arm_L"), foreL = bone("forearm_L"), handL = bone("hand_L");
  const head = bone("head"), neck = bone("neck"), chest = bone("chest");
  const k = Math.max(1, Math.round(c.clock.tickHz / c.clock.puppetStepHz));
  const you = frameOf("You", c);
  const eyes = new THREE.Vector3(you.seat[0], PLAYER_EYES_M, you.seat[2]);
  const mine = frameOf(who, c);
  const front = new THREE.Vector3(mine.f[0], 0, mine.f[2]);
  const side = new THREE.Vector3().crossVectors(UP, front).normalize();
  const _c = new THREE.Vector3(), _d = new THREE.Vector3(), _w = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _f = new THREE.Vector3(), _want = new THREE.Vector3();
  const _wl = new THREE.Vector3(), _ql = new THREE.Quaternion(), _qr = new THREE.Quaternion();
  const _q = new THREE.Quaternion(), _now = new THREE.Quaternion(), _parent = new THREE.Quaternion(), _local = new THREE.Quaternion(), _turn = new THREE.Quaternion();
  const turnInRoom = (b: THREE.Object3D, q: THREE.Quaternion): void => {
    b.getWorldQuaternion(_now);
    if (b.parent) b.parent.getWorldQuaternion(_parent);
    else _parent.identity();
    b.quaternion.copy(_parent.invert()).multiply(_turn.copy(q).multiply(_now));
    b.updateMatrixWorld(true);
  };
  const apply = (s: StateLike, tick: number, things?: Readonly<ThingsSlice>): HandAnswered | null => {
    const recoil = wagerHit(s, who, tick, k, things);
    if (head && recoil) head.rotateX(HIT_PITCH * recoil).rotateZ(HIT_ROLL * recoil);
    if (s.action !== "lean back" && s.action !== "lean in") return null;
    // His body may still recoil, but the marked event owns its arm from
    // approach through release. No second arm over it, even while queued.
    const direction = directionFor(s.args?.[0]);
    if (direction && s.replies?.seen[direction] != null) return null;
    const a = handAnswerOf(s.args?.[0]);
    if (!a || !upper || !fore || !hand || !finger || !head || !neck || !chest) return null;
    // Only a fallback when the event has no physical ball. A real catch
    // follows the object, not the clock of the accompanying lean.
    if (a.move === "catch" && s.catchMotion && s.catchMotion.kind !== "dart") return null;
    const step = Math.floor((tick - s.actionSince) / k);
    const { to, on } = handSharesAt(a, step);
    if (!(to > 0)) return null;
    root.updateMatrixWorld(true);
    if (a.move === "duck") {
      // Where the base pose has his hands: they stay there (the table is under them).
      hand.getWorldPosition(_w);
      hand.getWorldQuaternion(_qr);
      if (handL) {
        handL.getWorldPosition(_wl);
        handL.getWorldQuaternion(_ql);
      }
      // Forward and down: about his own side axis, in the room.
      turnInRoom(chest, _q.setFromAxisAngle(side, DUCK_RAD.chest * to));
      turnInRoom(neck, _q.setFromAxisAngle(side, DUCK_RAD.neck * to));
      root.updateMatrixWorld(true);
      let off = solveArm(upper, fore, hand, _w, _qr);
      if (upperL && foreL && handL) off = Math.max(off, solveArm(upperL, foreL, handL, _wl, _ql));
      root.updateMatrixWorld(true);
      return { move: a.move, step, to, on, wrist: null, off };
    }
    // The head's middle and the flat way from it to the player.
    head.getWorldPosition(_c).addScaledVector(UP, HAND_ANSWER_M.headUp);
    _d.copy(eyes).sub(_c).setY(0).normalize();
    const M = HAND_ANSWER_M;
    if (a.move === "cover") {
      _a.copy(_c).addScaledVector(_d, M.coverOut).addScaledVector(UP, -M.coverDown);
      _want.copy(UP);
    } else if (a.move === "hair") {
      _a.copy(_c).addScaledVector(UP, M.hairUp).addScaledVector(_d, M.hairOut);
      _want.copy(_d).multiplyScalar(-1).addScaledVector(UP, -0.2).normalize();
    } else if (a.move === "guard") {
      // His mouth from his head as it is drawn (the puppet's `mouth` steps with the pose's name, not with the bones).
      if (a.at === "mouth") _a.copy(_c).addScaledVector(_d, M.mouthOut).addScaledVector(UP, -M.mouthDown);
      else {
        const p = a.at ? s.own?.[a.at] : undefined;
        if (!p || p.length < 3) return null;
        _a.set(p[0]!, p[1]!, p[2]!);
      }
      _a.addScaledVector(_d, M.guardOut).addScaledVector(UP, -M.guardDown);
      _want.copy(UP).addScaledVector(_d, -0.4).normalize();
    } else {
      chest.getWorldPosition(_b);
      _a.copy(_b).addScaledVector(_d, M.catchOut).addScaledVector(UP, M.catchUp);
      if (on > 0) {
        _f.copy(_b).addScaledVector(_d, M.giveOut).addScaledVector(UP, M.giveUp);
        _a.lerp(_f, on);
      }
      // The open hand: fingers up and to the player for the catch, to the player for the give.
      _want.copy(_d).addScaledVector(UP, 1 - on).normalize();
    }
    // The wrist's place: from where the base pose has it to the target by the share.
    hand.getWorldPosition(_w);
    // To his hair the way bows up as well: the hand comes down on his head from over it.
    const bow = M.bow * 4 * to * (1 - to);
    _w.lerp(_a, to).addScaledVector(_d, bow);
    if (a.move === "hair") _w.addScaledVector(UP, bow);
    upper.getWorldPosition(_b);
    fore.getWorldPosition(_f);
    const most = (_f.distanceTo(_b) + hand.getWorldPosition(_c).distanceTo(_f)) * M.armMost;
    if (_w.distanceTo(_b) > most) _w.sub(_b).setLength(most).add(_b);
    _local.copy(hand.quaternion);
    hand.getWorldQuaternion(_q);
    const off = solveArm(upper, fore, hand, _w, _q);
    // The hand hangs on the forearm as the base pose had it, then its fingers are turned to the move's way.
    hand.quaternion.copy(_local);
    hand.updateMatrixWorld(true);
    hand.getWorldPosition(_b);
    finger.getWorldPosition(_f).sub(_b).normalize();
    // The turn of the fingers comes over the second half of the way (and goes over the first half of the way back).
    turnInRoom(hand, _q.identity().slerp(new THREE.Quaternion().setFromUnitVectors(_f, _want), ease(to * 2 - 1)));
    root.updateMatrixWorld(true);
    return { move: a.move, step, to, on, wrist: [_w.x, _w.y, _w.z], off };
  };
  return { apply };
};
