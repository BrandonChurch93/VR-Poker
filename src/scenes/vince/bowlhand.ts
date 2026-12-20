// VINCE'S HAND ON HIS OWN BOWL AT E4.08 (the lead's B8144 and B8227, Dec 15, 2026: "make his real hand meet this
// bowl before giving it"). The script: "Here." flat, quiet, a gift; he slides the peanut bowl over to you.
//
// The bowl is the table's (src/scenes/table/vincebowl.ts, the first table's builder): it is made below the rim
// at his right on the first tick of the line, comes up, is carried and pushed to a clear place at the player's
// left, or held out to him where none is clear, and taken back if he does not take it. Its clock is the
// table's alone. This file lays his right arm on it:
//   - from the tick the bowl is made his wrist goes from where his body's pose has it to the bowl's rim, over
//     `riseSteps` of his body's whole steps (eased);
//   - while the table says his hand is on it (`vinceBowlInHand`) the middle of his palm is asked to stand on
//     the table's palm point (`vinceBowlPalmAt`: on the rim, on the side away from where it goes) on EVERY
//     tick: the bowl goes on every tick and his hand goes with it, as Sal's does with what he serves;
//   - from the tick his hand is off it (the table's letGoTick; the end of the way back; `givenTick` where the
//     table writes one) the wrist goes back to his body's pose over `fallSteps` whole steps.
//   - A MOVE OF THE POKER TAKES HIS HAND (the lead's B8154: "no hand ... should steal a bet"): while his action
//     is one the game ordered, the wrist goes back to that action's own pose over `fallSteps` from its first
//     step, and comes to the bowl again over `returnSteps` from the last tick of the move (slower: what he does
//     after a move, his lean back, moves his arm as well; MEASURED at 6 steps: 61.8 mm in a tick, over the bar). The bowl
//     is then where the table has it, with no hand on it: that is told by `to` under 1 while `inHand` is true.
//     Where the table ends the offer at that move (its cc20ead5: `ended` "game", the bowl below the rim in 20
//     ticks) his hand does not follow the bowl down: it goes to the move from where the palm was on the tick
//     the bowl started back (MEASURED by the table's builder with the hand following: 90.7 mm in a step).
//   - TAKEN OUT OF HIS HAND by the player: the table keeps the release point at givenTick. The hand goes home
//     from there, never following the player's grip. Only this return samples the same ease between body keys.
// A closed form of the world and the tick but for two things kept by the world (a WeakMap, as ./still.ts keeps
// its own): the last tick a move of the game had his hand, and the last tick and place the bowl was in it. A world drawn from a later tick alone reads the
// action before his present one instead.
// It moves no thing and writes nothing in the world. The game's state is not read.
import * as THREE from "three";
import type { ShowcaseConfig } from "../../core/config";
import type { World } from "../../core/world";
import { solveArm } from "../men/reach";
import { ACTIONS } from "../sal/puppet/actions";
import { mayCarryOn } from "../table/glasshold";
import { TABLE } from "../table/layout";
import { vinceBowlInHand, vinceBowlPalmAt, vinceBowlWay } from "../table/vincebowl";

export const BOWL_HAND = {
  /** His body's whole steps the hand takes to the bowl and back from it. */
  riseSteps: 6,
  fallSteps: 6,
  /** His body's whole steps the hand takes back to the bowl after a move of the game. */
  returnSteps: 10,
  /** The middle of his palm is asked to stand this far over the rim's top. */
  palmOverM: 0.012,
  /** The most of his arm's length the wrist is asked to (the elbow never locks). */
  armMost: 0.985,
  /** Room outside the rail for the open hand before turning down.
   * The film fingertips projected 194 mm inward from the wrist at the turn. */
  openHandM: 0.202,
} as const;

export interface BowlHanded {
  /** 0 to 1: how much of the way from his pose's wrist to the bowl. */
  to: number;
  /** The table says his hand is on it on this tick. */
  inHand: boolean;
  /** The table's palm point and where the middle of his palm stands, room, metres; and how far apart, metres. */
  asked: [number, number, number];
  palm: [number, number, number];
  off: number;
}

const ease = (t: number): number => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const UP = new THREE.Vector3(0, 1, 0);

const gameEnded = (way: object): boolean => (way as { ended?: string | null }).ended === "game" && (way as { back?: boolean }).back === true;

/** Is his hand on it on this tick: the table's word, but not on the way back a move of the game began. */
export const bowlHandOn = (world: Readonly<World>, tick: number): boolean => {
  const way = vinceBowlWay(world as World);
  return !!way && !gameEnded(way) && vinceBowlInHand(world as World, tick);
};

/** The tick his hand is off the bowl for good, or null while it is on it or not known. */
export const bowlHandOffTick = (world: Readonly<World>, tick: number): number | null => {
  const way = vinceBowlWay(world as World);
  if (!way) return null;
  const given = (way as { givenTick?: number }).givenTick;
  if (typeof given === "number" && Number.isFinite(given)) return given;
  // A MOVE OF THE GAME ENDED THE OFFER (the table's cc20ead5, `ended` "game"): the bowl goes below the rim in 20
  // ticks, 44.5 mm a tick. His hand does not follow it: it is off from the tick the bowl starts back.
  if (gameEnded(way)) return way.restTick;
  if (way.back) {
    // The table's own tick it is put away (`awayTick`); a tree before that field: the way up, run back.
    const away = (way as { awayTick?: number | null }).awayTick;
    const end = typeof away === "number" && Number.isFinite(away) ? away : way.restTick + (way.downTick - way.madeTick);
    return tick >= end ? end : null;
  }
  if (way.held) return null;
  return tick >= way.letGoTick ? way.letGoTick : null;
};

const afterSip = (world: Readonly<World>, made: number) => {
  const man = world.men?.Vince;
  return man && (man.action === "sip" || (man.action === "idle" && man.cutOf?.action === "sip" && mayCarryOn(world, "Vince", made)));
};

/** How much of the way to the bowl his hand is on a tick: up from the tick it is made, whole while it is in his hand, down after. */
export const bowlHandShareAt = (world: Readonly<World>, tick: number, k: number): number => {
  const way = vinceBowlWay(world as World);
  if (!way || tick < way.madeTick) return 0;
  // The returning sip wrist is still moving. Preserve the same approach keys
  // and lift, sharing the distance between them on non-body ticks. If the
  // keys themselves coincide with body ticks, sample the ease continuously.
  const man = world.men?.Vince;
  const elapsed = tick - way.madeTick;
  const step = Math.floor(elapsed / k);
  let up = ease((step + 1) / BOWL_HAND.riseSteps);
  if (step < BOWL_HAND.riseSteps - 1 && elapsed % k !== 0 && man && afterSip(world, way.madeTick)) {
    if ((way.madeTick - man.actionSince) % k === 0 || k <= 2) {
      up = ease((elapsed / k + 1) / BOWL_HAND.riseSteps);
    } else {
      // First visible tick is made + 1. Don't skip the initial key.
      const start = way.madeTick + step * k + (step === 0 ? 1 : 0);
      const next = way.madeTick + (step + 1) * k;
      const bodyStep = (t: number) => Math.floor((t - man.actionSince) / k);
      const free = (end: number) => end - start - (bodyStep(end) - bodyStep(start));
      up += (ease((step + 2) / BOWL_HAND.riseSteps) - up) * free(tick) / free(next);
    }
  }
  if (bowlHandOn(world, tick)) return up;
  const kept = lastIn.get(world);
  const off = bowlHandOffTick(world, tick) ?? (kept && kept.tick < tick ? kept.tick + 1 : null);
  if (off === null) return 0;
  // A handoff can fall between body steps. Keep the same keys and end tick,
  // distributing the wrist's travel between them only on a player catch.
  const fall = (tick - off) / k;
  const caught = way.given && way.givenTick === off && off < way.letGoTick && !gameEnded(way);
  return Math.min(up, 1 - ease(((caught ? fall : Math.floor(fall)) + 1) / BOWL_HAND.fallSteps));
};

const lastGame = new WeakMap<object, number>();
const lastIn = new WeakMap<object, { tick: number; at: [number, number, number] }>();

/** The share his hand keeps of the way while the game has it: 1 where the game has not. */
export const bowlHandGameShare = (world: Readonly<World>, tick: number, k: number): number => {
  const man = world.men?.Vince as { action: string; actionSince: number; before?: { action: string } | null } | undefined;
  if (!man) return 1;
  if (ACTIONS[man.action]?.kind === "game") {
    lastGame.set(world, tick);
    return 1 - ease((Math.floor((tick - man.actionSince) / k) + 1) / BOWL_HAND.fallSteps);
  }
  const last = lastGame.get(world);
  if (last !== undefined && last < tick) return ease((Math.floor((tick - last - 1) / k) + 1) / BOWL_HAND.returnSteps);
  if (man.before && ACTIONS[man.before.action]?.kind === "game") return ease((Math.floor((tick - man.actionSince) / k) + 1) / BOWL_HAND.returnSteps);
  return 1;
};

export const makeBowlHand = (root: THREE.Object3D, c: ShowcaseConfig): { apply(world: Readonly<World>, tick: number): BowlHanded | null } => {
  const bone = (name: string): THREE.Object3D | null => {
    let found: THREE.Object3D | null = null;
    root.traverse((o) => {
      if (!found && (o as THREE.Bone).isBone && o.name === name) found = o;
    });
    return found;
  };
  const upper = bone("upper_arm_R"), fore = bone("forearm_R"), hand = bone("hand_R"), finger = bone("middle_1_R");
  const k = Math.max(1, Math.round(c.clock.tickHz / c.clock.puppetStepHz));
  const _w = new THREE.Vector3(), _f = new THREE.Vector3(), _s = new THREE.Vector3(), _e = new THREE.Vector3(), _a = new THREE.Vector3(), _u = new THREE.Vector3(), _want = new THREE.Vector3(), _p = new THREE.Vector3();
  const _q = new THREE.Quaternion(), _now = new THREE.Quaternion(), _parent = new THREE.Quaternion(), _turn = new THREE.Quaternion(), _local = new THREE.Quaternion();
  const turnInRoom = (b: THREE.Object3D, q: THREE.Quaternion): void => {
    b.getWorldQuaternion(_now);
    if (b.parent) b.parent.getWorldQuaternion(_parent);
    else _parent.identity();
    b.quaternion.copy(_parent.invert()).multiply(_turn.copy(q).multiply(_now));
    b.updateMatrixWorld(true);
  };
  const apply = (world: Readonly<World>, tick: number): BowlHanded | null => {
    if (!upper || !fore || !hand || !finger) return null;
    const way = vinceBowlWay(world as World);
    if (!way || way.hand !== "right") return null;
    // Ended by a move of the game: the two falls are the one fall (both begin at the move), not their product.
    const share = bowlHandShareAt(world, tick, k), game = bowlHandGameShare(world, tick, k);
    const to = gameEnded(way) ? Math.min(share, game) : share * game;
    if (!(to > 0)) return null;
    const inHand = bowlHandOn(world, tick);
    // Where the palm is asked: the table's point on this tick; once his hand is off it, where it was on the tick it left.
    const off = bowlHandOffTick(world, tick);
    const kept = lastIn.get(world);
    const at = inHand ? vinceBowlPalmAt(world as World, tick) : off !== null ? vinceBowlPalmAt(world as World, Math.min(tick, off)) ?? kept?.at ?? null : kept?.at ?? null;
    if (!at) return null;
    if (inHand) lastIn.set(world, { tick, at: [at[0], at[1], at[2]] });
    root.updateMatrixWorld(true);
    // The way it goes, level: his fingers lie over the bowl along it.
    _u.set(way.rest[0] - way.from[0], 0, way.rest[2] - way.from[2]);
    if (_u.lengthSq() < 1e-12) _u.set(1, 0, 0);
    _u.normalize();
    _want.copy(_u).addScaledVector(UP, -0.25).normalize();
    // The hand as the pose has it, and how far the middle of the palm is from the wrist.
    hand.getWorldPosition(_w);
    finger.getWorldPosition(_f);
    const half = _f.distanceTo(_w) / 2;
    // The wrist that puts the palm's middle over the rim, by the share.
    _a.set(at[0], at[1] + BOWL_HAND.palmOverM, at[2]).addScaledVector(_want, -half);
    // The guarded pose can have its fingertips resting on the leather.
    // A chord to the low bowl cuts through it. Retract at the pose's height
    // until the open hand clears the edge, then descend onto the grip. The
    // empty hand retraces those legs; neither the bowl nor the arm stretches.
    const around = to < 1 && _a.y < TABLE.feltY && Math.hypot(_a.x, _a.z) > TABLE.radius && _w.y > _a.y;
    let turn = 1;
    if (around) {
      _p.set(_a.x, 0, _a.z).clampLength(TABLE.radius + BOWL_HAND.openHandM, Infinity);
      _p.y = _w.y;
      const across = _w.distanceTo(_p), down = _w.y - _a.y;
      // Put a whole body key on the corner, three steps on each leg.
      // Ease only part of the travel to keep the middle step under 60 mm.
      // From a sip the hand starts much farther in: divide its interleaved
      // keys by distance instead, using the same end tick as the bowl.
      const sip = off === null && afterSip(world, way.madeTick);
      const elapsed = tick - way.madeTick;
      const phase = off !== null ? 1 - (Math.floor((tick - off) / k) + 1) / BOWL_HAND.fallSteps
        : sip ? elapsed / (way.riseTick - way.madeTick)
        : (Math.floor(elapsed / k) + 1) / BOWL_HAND.riseSteps;
      const travel = THREE.MathUtils.clamp(THREE.MathUtils.lerp(phase, to, sip ? 0.5 : 1 / 3), 0, 1);
      const corner = sip && across > 0 ? across / (across + down) : 0.5;
      if (travel <= corner) {
        _w.lerp(_p, travel / corner);
        turn = 0;
      } else {
        const drop = (travel - corner) / (1 - corner);
        turn = ease(drop);
        _w.lerpVectors(_p, _a, turn);
        _w.y = _p.y - down * drop;
      }
    } else _w.lerp(_a, to);
    upper.getWorldPosition(_s);
    fore.getWorldPosition(_e);
    const most = (_e.distanceTo(_s) + hand.getWorldPosition(_p).distanceTo(_e)) * BOWL_HAND.armMost;
    if (_w.distanceTo(_s) > most) _w.sub(_s).setLength(most).add(_s);
    _local.copy(hand.quaternion);
    hand.getWorldQuaternion(_q);
    solveArm(upper, fore, hand, _w, _q);
    // The hand hangs on the forearm as the pose had it, then its fingers are turned along the bowl's way.
    // Keep the guarded hand's world turn over the leather. Only once the
    // fingers are outside can the hand hang and turn down onto the rim.
    hand.quaternion.slerp(_local, turn);
    hand.updateMatrixWorld(true);
    hand.getWorldPosition(_p);
    finger.getWorldPosition(_f).sub(_p).normalize();
    turnInRoom(hand, _q.identity().slerp(new THREE.Quaternion().setFromUnitVectors(_f, _want), around ? turn : ease(to * 2 - 1)));
    root.updateMatrixWorld(true);
    hand.getWorldPosition(_p);
    finger.getWorldPosition(_f);
    _p.add(_f).multiplyScalar(0.5);
    const asked: [number, number, number] = [at[0], at[1] + BOWL_HAND.palmOverM, at[2]];
    return { to, inHand, asked, palm: [_p.x, _p.y, _p.z], off: Math.hypot(_p.x - asked[0], _p.y - asked[1], _p.z - asked[2]) };
  };
  return { apply };
};
