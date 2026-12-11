// THE BUILT VINCE, POSED FOR ONE TICK: his body (skeleton, seated/table actions) and, when it is given, his built
// head hung on `vince_head_mount` with the faces' reader driving its shapes, its eyes and the turn of `neck` and
// `head` (the lead's ruling B480). Joined without a head (a test of the body alone), the body's stand-in ovoid stays.
// three.js and no drawing: both browser and Node tests run it.
import { lookTickBefore, makeReach, type Reach, type Reached } from "../../men/reach";
import * as THREE from "three";
import { clockNumbers, type ShowcaseConfig, type Tier } from "../../../core/config";
import type { ManState, World } from "../../../core/world";
import { applyBody, bodyOf, mountHead, type Body } from "../../../faces/body";
import { faceAt } from "../../../faces/face";
import { seatHeadYawBounds } from "../../../faces/live";
import { applyFace, type Head } from "../../../faces/head";
import type { Face, Performance } from "../../../faces/types";
import { VINCE } from "../character";
import { attachVinceProps, type VinceSeatProps } from "../puppet/props";
import { faceBodyOf, frameOf, poseOf } from "../../sal/puppet/pose";
import { enteredBeforeOf, enteredOf, drawnCutOfStart, HOME_PERFORMANCE, lateOfStart, performanceAt, playedFor, type Now } from "./played";
import { BREATH_ACT_CHEST_M, BREATH_ACT_DIP_RAD, breathActAt } from "../../men/breathact";
import { SHOULDERS_BAND_MOST_RAD, shouldersBandAt } from "../../men/drawn";
import { faceRowWorld, withBodyBreath } from "../../men/facerow";
import { makeWalkKept, walkIdOf, walkObjId, walkPlaceKey, walkShareKey, walkStateKey, walkWorldKey } from "../../men/walkkept";
import { sinceBodyStep, withShouldersHeld, yawKeptIn } from "../../men/lookhold";
import { makePoser } from "../../men/mix";
import { lookEased, lookOffAt, lookOffsAt, lookPaced, SIP_EASE_MINUS, SIP_EASE_PLUS, SIP_RELEASE, sipRowOf, type HoldPose, type LookOff, type SipRow } from "../../men/sip";

export const BREATH_M = VINCE.idle.breathM;
export const CHEST = "chest";
export const STANDIN_HEAD_NAME = "vince_standin_head";

interface Track {
  node: THREE.Object3D;
  to: "quaternion" | "position" | "scale";
  times: ArrayLike<number>;
  values: ArrayLike<number>;
}
export interface Clip {
  name: string;
  /** Puppet steps in it: the last step is the pose it ends in. */
  steps: number;
  tracks: Track[];
}

export interface JoinOptions {
  config: ShowcaseConfig;
  /** The body file's scene and its performances, as GLTFLoader gives them. */
  body: THREE.Object3D;
  animations: readonly THREE.AnimationClip[];
  /** The tier drawn. Given as "rough", his own glass (only with `ownGlass`) is made without three.js `transmission` (puppet/props.ts). */
  tier?: Tier;
  /** True: his own glass is built (a bench with no table). Left out, as in the game: no glass of his; the table's is the one (B510). */
  ownGlass?: boolean;
  /** True: his own fan of five is built (a bench with no table). Left out, as in the game: no fan of his; the table's cards are his hand (B505). */
  ownFan?: boolean;
  /** His built head (src/faces/head.ts). Left out (a test of the body alone), the stand-in ovoid stays on the mount. */
  head?: Head;
  /** The baked faces of his lines, by line id. Left out: every line plays with a resting mouth. */
  lines?: { get(id: string | null | undefined): Performance | null };
  /** False: the face moves smoothly. Left out or true: in steps of faces.stepHz. */
  stepped?: boolean;
}

export interface DrawOptions {
  /** For a bench or test: play this performance at this step, whatever world.men.Vince says. */
  play?: { name: string; step: number };
  /** For a bench or test: this face, whatever the reader would give. */
  face?: Face;
  /** False: the breath act is not laid (src/scenes/men/breathact.ts): the pose without it, for the tests (tests/men.breathact). */
  breathAct?: false;
  /** False: the look's turn of the shoulders is not paced after a change of action: the reader's own turn on this pose, for the tests (tests/men.secondturn). */
  paced?: false;
}

export interface Shown {
  /** The size of the breath act laid on this tick, over 0 to 1 (src/scenes/men/breathact.ts; the lead's B4069 (4)); absent: none. */
  breathAct?: number;
  now: Now;
  /** What he was posed as: `now`, or the same performance on another step of its clip where a push's first touch comes later (src/scenes/men/reach.ts, rule (a)). */
  drawn: Now;
  /** The face that was put on his head this tick; null when no head is mounted. */
  face: Face | null;
  /** What was done, in the order it was done: the tests read it. */
  order: string[];
  /** The breath's rise laid on the chest on this step, metres (eased off through a sip: src/scenes/men/sip.ts). */
  breathM: number;
  /** The share of the look's turn and of the breath's rise taken off on this step (0 outside a sip). */
  sipOff: number;
  /** What the reach did on this step (src/scenes/men/reach.ts); null: nothing. */
  reached: Reached | null;
}

export interface BuiltVince {
  /** Everything of his hangs under this; place it in the room with `seatVince`. */
  root: THREE.Group;
  /** The faces/body contract handles: neck, head, vince_head_mount, vince_hold_L, vince_hold_R. */
  body: Body;
  /** His built head, or null when he was joined without one. */
  head: Head | null;
  /** The body file's stand-in ovoid. With a built head it is taken off the mount (its `parent` is null). */
  standinHead: THREE.Object3D;
  /** True: the face in steps of faces.stepHz. The body's pose is on the puppet step either way. */
  stepped: boolean;
  /** His right hand's reach to his stacks; null until `reachVince` has read his clips on his seat. */
  reach: Reach | null;
  /** Seat-side table props (card fan in left hand, whiskey glass on table / in right hand during sip). */
  props: VinceSeatProps;
  /** Every performance name of the body's file. */
  names: ReadonlySet<string>;
  /** His sips' rows by the clip's name: the step the hand is at the glass and the step the glass is back (src/scenes/men/sip.ts). */
  sips: ReadonlyMap<string, SipRow>;
  clips: ReadonlyMap<string, Clip>;
  /** The bones the performance writes: every bone of the body's file. */
  bones: readonly THREE.Object3D[];
  drawAt(world: Readonly<World>, tick: number, options?: DrawOptions): Shown;
  /** Apply one performance's STEP pose to every bone from rest. */
  pose(name: string, step: number): void;
  /** Poses the bones for what `performanceAt` answers: a performance's step, or the going-over from the pose he was in (src/scenes/men/drawn.ts). The face and the breath are not laid on. */
  showNow(now: Readonly<Now>): void;
  /** Disposes every geometry and material under root. */
  dispose(): void;
}

const _man = new THREE.Quaternion();
const _parent = new THREE.Quaternion();
const _now = new THREE.Quaternion();
const _want = new THREE.Quaternion();
const _back = new THREE.Quaternion();
const _about = new THREE.Quaternion();
const _v = new THREE.Vector3();
const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);
const _keepNeck = new THREE.Quaternion();
const _keepHead = new THREE.Quaternion();
const _keepChest = new THREE.Quaternion();
const _turn = new THREE.Quaternion();
const _euler = new THREE.Euler();

const clipsOf = (root: THREE.Object3D, animations: readonly THREE.AnimationClip[], stepHz: number): Map<string, Clip> => {
  const clips = new Map<string, Clip>();
  for (const a of animations) {
    const tracks: Track[] = [];
    let last = 0;
    for (const t of a.tracks) {
      const dot = t.name.lastIndexOf(".");
      const node = root.getObjectByName(t.name.slice(0, dot));
      const to = t.name.slice(dot + 1);
      if (!node) throw new Error(`built Vince: the performance ${a.name} moves ${t.name}, which is not in the body's file`);
      if (to !== "quaternion" && to !== "position" && to !== "scale") {
        throw new Error(`built Vince: the performance ${a.name} has a channel this player does not read: ${t.name}`);
      }
      tracks.push({ node, to, times: t.times, values: t.values });
      if (t.times.length > 0) last = Math.max(last, t.times[t.times.length - 1]!);
    }
    clips.set(a.name, { name: a.name, steps: Math.round(last * stepHz) + 1, tracks });
  }
  return clips;
};

/** The key that holds at `time`: the last one at or before it (the file's samplers are STEP). */
const keyAt = (times: ArrayLike<number>, time: number): number => {
  let lo = 0;
  let hi = times.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (times[mid]! <= time) lo = mid;
    else hi = mid - 1;
  }
  return lo;
};

/** Joins a loaded Vince body GLB (preserving the clay stand-in head and headMount socket). */
export const joinVince = (options: JoinOptions): BuiltVince => {
  const c = options.config;
  const clock = clockNumbers(c);
  const k = clock.tickHz / clock.puppetStepHz;
  const root = new THREE.Group();
  root.name = "vince.built";
  root.add(options.body);

  const body = bodyOf("Vince", root, { config: c });
  const chest = options.body.getObjectByName(CHEST);
  if (!chest) throw new Error(`built Vince: the body's file holds no bone named ${CHEST}`);
  const standinHead = options.body.getObjectByName(STANDIN_HEAD_NAME);
  if (!standinHead) throw new Error(`built Vince: the body's file holds no stand-in head named ${STANDIN_HEAD_NAME}`);
  const props = attachVinceProps(root, body, c, options.tier, options.ownGlass === true, options.ownFan === true);
  const head = options.head ?? null;
  if (head) {
    // The built head takes the stand-in's place on the mount: the ovoid leaves the scene (B480), it is not hidden.
    standinHead.removeFromParent();
    mountHead(body, head);
  }
  // How the bone `head` stands in the man's own axes at rest: the reader is told his head's turn against it.
  const headRest = new THREE.Quaternion();
  root.updateMatrixWorld(true);
  root.getWorldQuaternion(_man);
  body.head.getWorldQuaternion(headRest).premultiply(_man.invert());

  const bones: THREE.Object3D[] = [];
  options.body.traverse((o) => void ((o as THREE.Bone).isBone && bones.push(o)));
  const rest = bones.map((o) => ({ p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone() }));
  const clips = clipsOf(options.body, options.animations, clock.puppetStepHz);
  const names: ReadonlySet<string> = new Set(clips.keys());

  const pose = (name: string, step: number): void => {
    for (let i = 0; i < bones.length; i++) {
      const o = bones[i]!;
      const r = rest[i]!;
      o.position.copy(r.p);
      o.quaternion.copy(r.q);
      o.scale.copy(r.s);
    }
    const clip = clips.get(name);
    if (!clip) return;
    const time = (Math.min(Math.max(step, 0), clip.steps - 1) + 0.25) / clock.puppetStepHz;
    for (const t of clip.tracks) {
      const at = keyAt(t.times, time);
      if (t.to === "quaternion") t.node.quaternion.fromArray(t.values as number[], at * 4);
      else t.node[t.to].fromArray(t.values as number[], at * 3);
    }
  };

  const yawOnTop = (bone: THREE.Object3D, yaw: number): void => {
    root.getWorldQuaternion(_man);
    _back.copy(_man).invert();
    _about.setFromAxisAngle(UP, yaw);
    bone.getWorldQuaternion(_now);
    _want.copy(_man).multiply(_about).multiply(_back).multiply(_now);
    if (bone.parent) bone.parent.getWorldQuaternion(_parent);
    else _parent.identity();
    bone.quaternion.copy(_parent.invert()).multiply(_want);
  };

  const riseOnTop = (bone: THREE.Object3D, m: number): void => {
    root.getWorldQuaternion(_man);
    _v.copy(UP).applyQuaternion(_man);
    if (bone.parent) {
      bone.parent.getWorldQuaternion(_parent);
      _v.applyQuaternion(_parent.invert());
      bone.parent.getWorldScale(_a);
      _v.divide(_a);
    }
    bone.position.addScaledVector(_v, m);
  };

  // His sips' rows (the step the hand is at the glass, the step the glass is back), read from the clips as
  // posed, and the look's turn taken off the head and the shoulders for those steps: src/scenes/men/sip.ts.
  const sips = new Map<string, SipRow>();
  for (const name of names) {
    if (!name.startsWith("vince.action.sip.")) continue;
    const held: HoldPose[] = [];
    for (let step = 0; step < clips.get(name)!.steps; step++) {
      pose(name, step);
      root.updateMatrixWorld(true);
      body.holds.R.getWorldPosition(_v);
      body.holds.R.getWorldQuaternion(_now);
      held.push({ p: [_v.x, _v.y, _v.z], q: [_now.x, _now.y, _now.z, _now.w] });
    }
    const row = sipRowOf(held);
    if (row) sips.set(name, row);
  }
  pose("", 0);
  root.updateMatrixWorld(true);

  const poseDrawn = makePoser(bones, pose);

  // THE WALK KEPT (a trial; the lead's B6137 (3); src/scenes/men/walkkept.ts): this man's store of walks.
  const walkKept = makeWalkKept();
  const drawAt = (world: Readonly<World>, tick: number, o: DrawOptions = {}): Shown => {
    const s = world.men.Vince;
    const rowWorld = faceRowWorld(world, "Vince");
    const order: string[] = [];
    const now: Now = o.play ? { name: o.play.name, step: o.play.step, as: "PLAYS" } : performanceAt(s, tick, k, names);

    // 1. Apply action pose cleanly from rest to every bone.
    // (the going-over from the pose he was in, for the first steps after a change: src/scenes/men/drawn.ts)
    // A push whose first touch comes later than its clip's (src/scenes/men/reach.ts, rule (a)): the clip's step for this step of the performance.
    const drawn: Now = man.reach && !o.play ? man.reach.drawnOf(world, s, now, (of) => enteredOf(of ?? s, k, names)) : now;
    poseDrawn(drawn);
    root.updateMatrixWorld(true);
    // While he drinks the head is the clip's: the share of the look's turn taken off on this step.
    const off = lookOffAt(sips, now, SIP_RELEASE.Vince);
    // THE BREATH ACT (the lead's B4063, B4069 (4), Dec 8, 2026; src/scenes/men/breathact.ts): under a row that is a
    // breath (D2.r04) one pulse of his body, by his body's whole step: the chest sinks and the head dips, 2. and 3.
    // below. Through a sip it is taken off with the look's turn and his idle breath, by the same share. Not on a
    // bench's own play of a clip.
    const breathAct = o.play || o.breathAct === false ? 0 : breathActAt(s.lineId, s.lineSince, tick, k, clock.tickHz) * (1 - Math.min(1, Math.max(0, off)));
    // His own ease on the plus side of the shoulders' yaw (src/scenes/men/sip.ts, SIP_EASE_PLUS): the two shares.
    const offs = lookOffsAt(sips, now, SIP_EASE_PLUS.Vince, SIP_EASE_MINUS.Vince, SIP_RELEASE.Vince);
    order.push("action");

    // 2. With his built head: the faces' reader gives the face of this tick (his line's shapes, the blink, where
    // the eyes go: the player's seat at rest), the head takes it, and `neck` and `head` are turned on top of the
    // action's pose. Without a head nothing of this runs and the body is posed as before.
    let face: Face | null = null;
    // The look's turn of the shoulders as it stood before the action's first step, on the pose `d` of that step
    // (the bones stand in it when this is called; they are left as they were). Null: no head, or a face given.
    let yawBefore: ((d: Readonly<Now>) => number) | null = null;
    // The state the reach read where he came in from: his own, or the push's whose late clip is drawn under his rest.
    let cameOf: Readonly<ManState> = s;
    if (head) {
      // The faces' reading of tick `at` from the bones as they stand now, with `offNow` of the look's turn taken
      // off. The bones are left as they were. Read for this drawing, and by the reach for the step before the
      // action's first (below).
      // The look's whole turn (the head's and the shoulders' yaw) kept inside `held`, the bound the faces' reader
      // gave on the sip's first step, by the reader's own sum (src/faces/live.ts, where the bound is used). The
      // bound moves the sum by a difference laid on the two parts and never by a quotient (the lead's B2369 (3),
      // Dec 7, 2026; `yawKeptIn` in src/scenes/men/lookhold.ts says why and how the shares go; the row is
      // tests/men.keptin).
      const keptIn = (f: Face, held: { lo: number; hi: number; weight: number } | null): Face => {
        if (!held) return f;
        const total = f.head.yaw + f.shoulders.yaw;
        if (total >= held.lo && total <= held.hi) return f;
        const kept = yawKeptIn(f.head.yaw, f.shoulders.yaw, held);
        return { ...f, head: { ...f.head, yaw: kept.head }, shoulders: { yaw: kept.shoulders } };
      };
      // `was`, `step`: the paced turn of the step before and what the band widens on this step (a trial, B6106 (4): `lookPaced`).
      type Pace = { before: number; band: number; sip: boolean; was?: number; was1?: number; step?: number };
      // The paced turn the last paced read laid, before a sip's taking-off (a trial, B6106 (4)): what the walk (`pacedTo`) hands on.
      // A drawing reads the look twice (first from where his eyes stand unturned, then from where the first reading's
      // turn leaves them: the one summed); each reading is paced from its own paced turn of the step before (`was1`, `was`).
      let pacedTurn = 0;
      let pacedTurn1 = 0;
      // THE WALK KEPT (a trial; the lead's B6137 (3); src/scenes/men/walkkept.ts): what this drawing lays on every walked
      // step beside the world, for a walk's key. Made once, and only where a pace is walked.
      let walkOn: string | null = null;
      const walkOnOf = (): string => {
        if (walkOn !== null) return walkOn;
        // The share is in the key only where the turn reads it (the second trial, B6170; `walkShareKey`).
        const file = (id: string | null | undefined): number => walkObjId(options.lines?.get(id) ?? null);
        walkOn = String(walkIdOf(`${walkWorldKey(world, "Vince")}|${walkShareKey("Vince", s.action === "laugh", () => faceBodyOf(s, tick, world.seed, VINCE, c, man.stepped))}|${man.stepped}|${walkObjId(man.reach)}|${walkPlaceKey(root)}|${file(s.lineId)},${file(s.lastLineId)},${file(s.faceLineId)}`));
        return walkOn;
      };
      const eased = (f: Face, offNow: number | LookOff, pace: Pace | null, second = false): Face => {
        if (!pace) return lookEased(f, offNow);
        const paced = lookPaced(pace.sip ? f : lookEased(f, offNow), pace.before, pace.band, second ? pace.was : pace.was1, pace.step);
        pacedTurn = paced.shoulders.yaw;
        if (!second) pacedTurn1 = pacedTurn;
        return pace.sip ? lookEased(paced, offNow) : paced;
      };
      // THE READS OF ONE DRAWING SETTLE ONCE (the lead's B2995 (1), the ms a second start; Dec 7, 2026). The pace of a
      // drawing reads the look on other steps' poses (`paceBeforeOf`, `walkOutPaceOf`, `joinedPaceOf`). Each read
      // posed its step and wrote every bone's place in the room, the look's reader did it twice more, and each read
      // then put the step being drawn back and wrote every bone again. Every one of these reads takes the eyes' and
      // the mount's place by three.js's own getWorldPosition and getWorldQuaternion, which write the bones above them
      // first, and `applyBody` writes all of them itself: so while the pace is read (`reading` over 0) the bones are
      // only posed, and the step being drawn is put back, and every bone written, once, when the pace is read.
      // Outside the pace's read everything is written as before.
      let reading = 0;
      let offDrawn = false;
      const settle = (): void => {
        if (reading > 0) offDrawn = true;
        else root.updateMatrixWorld(true);
      };
      const backToDrawn = (always = true): void => {
        if (reading > 0 || (!always && !offDrawn)) return;
        offDrawn = false;
        poseDrawn(drawn);
        root.updateMatrixWorld(true);
      };
      const faceOf = (at: number, offNow: number | LookOff, held: { lo: number; hi: number; weight: number } | null = null, pace: Pace | null = null): Face => {
        let face: Face;
        if (head.eyes.left && head.eyes.right) {
          _v.copy(head.eyes.left.getWorldPosition(_a)).add(head.eyes.right.getWorldPosition(_b)).multiplyScalar(0.5);
        } else {
          body.mount.getWorldPosition(_v);
        }
        // The seat's frame is the mount's own, as the action left it: the head's file hangs on the mount with no
        // turn, so its +z is where the face points before any look (the mount stands 2.08 degrees off the bone
        // `head` in his body's file; with the bone's frame the eyes came to rest that much off their aim).
        body.mount.getWorldQuaternion(_want);
        const forward = _a.set(0, 0, 1).applyQuaternion(_want).toArray();
        const up = _b.set(0, 1, 0).applyQuaternion(_want).toArray();
        const told = faceBodyOf(s, tick, world.seed, VINCE, c, man.stepped);
        let eyeHalfM: number | undefined;
        // The body's laugh goes to the face (the lead's B552 (1); src/faces reads `body.laugh` from the faces'
        // commit 0179ee56 on, as Sal's and Donnie's man.ts pass it there). Laid in by a spread so that this file
        // compiles before and after the face's type names it.
        const laugh = s.action === "laugh" ? { since: s.actionSince, until: s.actionUntil, open: told.mouthOpen } : undefined;
        const faceOf = (w: Readonly<typeof world>): Face =>
          faceAt({
            man: "Vince",
            world: w,
            tick: at,
            config: c,
            performance: options.lines?.get(w.men.Vince.lineId) ?? null,
            lastPerformance: options.lines?.get(w.men.Vince.lastLineId) ?? null,
            seat: { eyes: [_v.x, _v.y, _v.z], forward, up, eyeHalfM },
            body: { puff: told.puff, smile: told.smile, brow: told.brow, ...(laugh ? { laugh } : {}) },
            stepped: man.stepped,
            head: head.numbers,
          });
        // His face's row (src/scenes/men/facerow.ts; the lead's B2279 (2)): his face takes a row up on the tick his
        // step first reads it; his body's `s` keeps the puppet step, and so does the breath, which lifts his chest.
        const read = (): Face => (rowWorld === world ? faceOf(world) : withBodyBreath(faceOf(rowWorld), faceOf(world)));
        face = eased(keptIn(read(), held), offNow, pace);
        if (head.eyes.left && head.eyes.right) {
          // Read a second time from where his eyes stand once the neck, the head and the shoulders have taken
          // their turns: a turn of the head carries the eyes some centimetres to the side, and aimed from where
          // they stood before it the eyeballs came to rest 3 to 5 degrees off the point (MEASURED). The bones
          // are put back before the second reading is applied, so every turn is still made once.
          _keepNeck.copy(body.neck.quaternion);
          _keepHead.copy(body.head.quaternion);
          _keepChest.copy(chest.quaternion);
          applyBody(body, face);
          yawOnTop(chest, face.shoulders.yaw);
          settle();
          _v.copy(head.eyes.left.getWorldPosition(_a)).add(head.eyes.right.getWorldPosition(_b)).multiplyScalar(0.5);
          eyeHalfM = _a.distanceTo(_b) / 2;
          // The frame of the second reading: the one from which the reader's own turn of the head and the shoulders
          // lands on the mount as the bones really left it. (The bones turn about the man's upright; the mount
          // leans some degrees with the action's pose, and read from the leaning frame the eyes came out low.)
          _turn.setFromEuler(_euler.set(face.head.pitch, face.head.yaw + face.shoulders.yaw, 0, "YXZ")).invert();
          body.mount.getWorldQuaternion(_want).multiply(_turn);
          _a.set(0, 0, 1).applyQuaternion(_want).toArray(forward);
          _b.set(0, 1, 0).applyQuaternion(_want).toArray(up);
          body.neck.quaternion.copy(_keepNeck);
          body.head.quaternion.copy(_keepHead);
          chest.quaternion.copy(_keepChest);
          settle();
          face = eased(keptIn(read(), held), offNow, pace, true);
        }
        return face;
      };
      // Through a sip the look's whole turn stays inside the bound the faces' reader gave on the pose of the sip's
      // first step (the lead's B2010 (2)): the reader holds a look past the seat's bound by where the mount stands
      // (src/faces/live.ts, seatHeadYawBounds), and the sip's own steps turn the mount, so on the later steps the
      // reader let the look's turn out and drew it back in while the taking-off (src/scenes/men/sip.ts) was not on.
      // The look is still read on each step's pose; the clip's step is written again before anything is read.
      // (`boundOn`: the bound on the first step of the sip `name`; it leaves his bones in that step's pose.)
      const boundOn = (name: string): { lo: number; hi: number; weight: number } | null => {
        pose(name, 0);
        settle();
        if (head.eyes.left && head.eyes.right) {
          _v.copy(head.eyes.left.getWorldPosition(_a)).add(head.eyes.right.getWorldPosition(_b)).multiplyScalar(0.5);
        } else {
          body.mount.getWorldPosition(_v);
        }
        body.mount.getWorldQuaternion(_want);
        return seatHeadYawBounds({
          eyes: [_v.x, _v.y, _v.z],
          forward: _a.set(0, 0, 1).applyQuaternion(_want).toArray(),
          up: _b.set(0, 1, 0).applyQuaternion(_want).toArray(),
        });
      };
      let held: { lo: number; hi: number; weight: number } | null = null;
      if (!o.face && sips.has(now.name) && now.step > 0) {
        held = boundOn(now.name);
        poseDrawn(drawn);
        root.updateMatrixWorld(true);
      }
      // The look's turn of the shoulders paced after a change of action (src/scenes/men/drawn.ts, `shouldersBandAt`):
      // where it stood on the step before the action's first, read as that step was drawn (in a sip: before the
      // sip's taking-off, which is laid on the paced turn).
      // The turn an action's pace is paced from: where the look's turn of the shoulders stood on the step before the
      // action's first, read as that step was drawn (the comments in the block below). Leaves the bones on `drawn`.
      // AS THE STEP BEFORE WAS DRAWN, ONE START DEEPER (the lead's B3137 (3), Dec 7, 2026: "The chest's yaw at a second
      // start ...: name the line that sets it, write a red row, then mend"). The pace of the action BEFORE this one was
      // read here from its own `before` taken with no pace at all and, after a sip, with the sip's taking-off on it and
      // outside the sip's bound; and a step of a walk-out before the grab was not read by the walk-out's own pace
      // (`walkOutPaceOf`). So a second start (a sip cut by "call", "call" cut by "raise") was paced from a turn its
      // step before was never drawn with. MEASURED on ef31785a's files, rough (tests/men.secondturn, seen red there):
      // Vince, the turn -5.65 -> -11.81 degrees onto raise.1's step 0 (paced from -13.56; the walk's steps were drawn
      // paced from -5.15), 177 of 1,542 joins a sip over 1.50 degrees; Donnie 5.99 -> 1.75, 23 joins a sip. Now the
      // action before is read as it was drawn: its slice as it had it (from `beforesLong` where the slice holds it,
      // `befores` else), its own way in (`enteredOf`), the walk-out's pace where its step was a walked step below the
      // grab, else its own `before` by this same reading and no deeper (`deep`).
      const paceBeforeOf = (st: Readonly<ManState>, entered: { step: number; before: Now; from: Now }, sip: boolean, heldNow: { lo: number; hi: number; weight: number } | null, deep = 1): number => {
        const was = entered.from;
        const cameIn = enteredBeforeOf(st, k, names);
        let paceWas: Pace | null = null;
        const wasSip = was.as === "PLAYS" && sips.has(was.name);
        const heldWas = wasSip && was.step > 0 ? boundOn(was.name) : null;
        if (cameIn) {
          let exact = false;
          const prev = st.before;
          if (deep > 0 && prev && cameIn.known) {
            const long = st.beforesLong && st.beforesLong.length > 0 && st.beforesLong[0]!.since === prev.since && st.beforesLong[0]!.action === prev.action ? st.beforesLong : null;
            const under = long ? long.slice(1) : st.befores ? st.befores.slice(1) : [];
            if (under.length > 0) {
              const stPrev = { ...st, action: prev.action, variant: prev.variant, actionSince: prev.since, lineAtStart: prev.line, lineSinceAtStart: prev.lineSince, before: under[0]!, befores: under, beforesLong: long ? long.slice(1) : st.beforesLong } as Readonly<ManState>;
              const enteredPrev = enteredOf(stPrev, k, names);
              if (enteredPrev) {
                // (the action before on its own clip after a way: as it was drawn, `joinedPaceOf`)
                const stepsPrev = Math.floor((st.actionSince - 1 - prev.since) / k) + 1;
                paceWas = pacedTo(stPrev, enteredPrev, stepsPrev, deep - 1, { d: was, sip: wasSip, held: heldWas });
                exact = true;
              }
            }
          }
          if (!exact) {
            poseDrawn(cameIn.before);
            settle();
            const at = Math.min(lookTickBefore(st), lookTickBefore({ actionSince: cameIn.since, lookSince: st.lookSince }));
            paceWas = { before: faceOf(at, wasSip ? 0 : lookOffsAt(sips, cameIn.before, SIP_EASE_PLUS.Vince, SIP_EASE_MINUS.Vince, SIP_RELEASE.Vince), heldWas).shoulders.yaw, band: cameIn.band, sip: wasSip };
          }
        }
        poseDrawn(was);
        settle();
        // THE TURN BEFORE IS READ AS IT WAS DRAWN (the lead's B4690 (1), Dec 8, 2026; Donnie's man.ts says the
        // measure). `lookTickBefore` is a tick between two steps of his body; on it the drawing holds his shoulders
        // at his face's yaw of his body's last whole step (below, `sinceBodyStep`), and joined smooth this read took
        // the eased yaw of the tick itself, which was never drawn. MEASURED on 93d17924 (seed 3, rough, no list read,
        // ticks 60,000 to 64,000, every tick drawn): this read's answer differed between his two joins on 124 ticks
        // (60,376 to 60,499, most 0.000398 rad). Joined smooth it is now taken at his body's last whole step of
        // then; joined in steps it is the tick it was. The row: tests/men.pacejoin.
        const lookTick = lookTickBefore(st);
        const stepFrom = lookTick >= st.actionSince ? st.actionSince : st.before ? st.before.since : lookTick;
        const heldTick = man.stepped ? lookTick : lookTick - sinceBodyStep(lookTick, stepFrom, k);
        const before = faceOf(heldTick, sip || entered.step > 0 ? 0 : lookOffsAt(sips, was, SIP_EASE_PLUS.Vince, SIP_EASE_MINUS.Vince, SIP_RELEASE.Vince), heldNow ?? heldWas, paceWas).shoulders.yaw;
        backToDrawn();
        return before;
      };
      // A WALK-OUT BEFORE THE GRAB (the lead's B2978 (1), Dec 7, 2026: "on a walk-out before the grab the turn keeps
      // the sip's own taking-off by the clip's step it is walked back over, so the turn retraces its own way"). A
      // sip cut on its way up is walked back down its own steps (src/scenes/men/sip.ts, `wayHomeOf`); on a walked
      // step below the grab the look's turn of the shoulders is drawn as the sip going up drew that clip's step:
      // paced from the turn the SIP was paced from, by the band of that clip's step, the taking-off of that
      // clip's step laid on it. Before this the walk was paced from the cut's own turn before the taking-off,
      // which by then had gone as far as the sip's band let it, and each walked step gave a share of that turn
      // back: MEASURED on the trial 7fcdf94a, a lean back laid over his sip.1 on step 10 (tests/men.pacebefore),
      // rough: 1.843 degrees on the cut's tick against 1.065 the most on the sip's way up, and the turn went
      // from -3.46 to -10.73 degrees on the walk and came back to -4.44 after the join.
      // Answers undefined where `d` is no such step (the pace is then the action's own, as before); null where
      // the sip's own pace is not known (nothing is paced, as on the sip's step it was not). Leaves the bones on
      // `drawn`.
      const walkOutPaceOf = (st: Readonly<ManState>, entered: { step: number; before: Now; from: Now }, d: Readonly<Now>): Pace | null | undefined => {
        const was = entered.from;
        const row = d.as === "PLAYS" ? sips.get(d.name) : undefined;
        if (!row || entered.step <= 0 || was.as !== "PLAYS" || was.name !== d.name || !(d.step < was.step) || !(d.step < row.grab)) return undefined;
        // A SECOND START ON THE WALK (try 2 of B2978 (1), Dec 7, 2026): the sip's own pace is read from the slice as
        // the sip's FIRST cutter had it. Read from a later start's slice (try 1), `enteredBeforeOf` answered how he
        // came into the first CUTTER, not into the sip, and the walk's next step was paced from another turn:
        // MEASURED tests/men.sipcuts, Vince, sip.1 cut by "call" then "laugh": 67 second starts with a wrist step
        // over 60 mm, the longest 88.8 mm, against 26 and 75.8 mm without this mend.
        // Which start the walked sip is: the latest sip of `befores` that was drawn at all. A sip begun on another
        // sip's walk and cut before that walk's end was never drawn (its clip is joined after the walk,
        // `lateOfStart`), and the walk under the start that cut it is still the earlier sip's.
        let sipAt = -1;
        for (let j = 0; st.befores && j < st.befores.length && sipAt < 0; j++) {
          const b = st.befores[j]!;
          if (b.action !== "sip") continue;
          const late = lateOfStart(st, b.since, k, names);
          if (late !== null && b.since + late < (j === 0 ? st.actionSince : st.befores[j - 1]!.since)) sipAt = j;
        }
        const first = sipAt > 0 ? st.befores[sipAt - 1]! : null;
        const stSip: Readonly<ManState> = first ? { ...st, action: first.action, variant: first.variant, actionSince: first.since, lineAtStart: first.line, lineSinceAtStart: first.lineSince, before: st.befores[sipAt]!, befores: st.befores.slice(sipAt), beforesLong: st.beforesLong ? st.beforesLong.filter((b) => b.since < first.since) : st.beforesLong } : st;
        const cameIn = enteredBeforeOf(stSip, k, names);
        if (!cameIn) {
          return null;
        }
        const heldWas = was.step > 0 ? boundOn(was.name) : null;
        poseDrawn(cameIn.before);
        settle();
        const at = Math.min(lookTickBefore(st), lookTickBefore({ actionSince: cameIn.since, lookSince: st.lookSince }));
        const before = faceOf(at, 0, heldWas).shoulders.yaw;
        backToDrawn();
        const band = shouldersBandAt(d.step + 1);
        return band < SHOULDERS_BAND_MOST_RAD ? { before, band, sip: true } : null;
      };
      // FROM THE JOIN, PACED FROM THE WAY'S LAST STEP (the lead's B3137 (3) and B3156 (2), Dec 7, 2026: "count the band
      // from the clip's first drawn step"). A clip joined at its own first step after the drawn steps of a way (a cut
      // sip's steps home, or a clip drawn late that goes on to its end: `enteredOf`'s `step` over 0) is paced from the
      // turn the way's last step was DRAWN with (its own pace, the walk-out's below the grab; before the taking-off),
      // by the band counted from the join. Before this the clip was paced from the turn of the step before the
      // ACTION's first tick by the band counted from that tick: after a way of 8 steps or more the clip's own first
      // steps had 1.50 degrees a step, and a sip walked back by its own pace ended beside the turn the sip began from
      // while the band stood about the turn of the cut's step. MEASURED on ef31785a's files, rough (tests/men.secondturn,
      // seen red there; tests/men.sipcuts, the six rows then NOT MET): Vince, the turn's step 1.50 degrees on raise.1's
      // steps 1 and 2 (83.5 and 76.4 mm of the wrist's own; drawn 86.8 to 90.7 and 80.0 to 83.9 mm), 204 second starts.
      // Three tries on the band's count alone did not turn the row (the band narrowed about the old centre: the join
      // 3.50 and 2.25 degrees). Answers undefined on a step that is not after such a join. Leaves the bones on `drawn`.
      const joinedPaceOf = (st: Readonly<ManState>, entered: { step: number; before: Now; from: Now }, steps: number, sip: boolean, deep = 1): Pace | undefined => {
        if (!(entered.step > 0) || !(steps > entered.step)) return undefined;
        const d = entered.before;
        const sipWas = d.as === "PLAYS" && sips.has(d.name);
        const heldWalk = sipWas && d.step > 0 ? boundOn(d.name) : null;
        const bandWalk = shouldersBandAt(entered.step);
        const out = walkOutPaceOf(st, entered, d);
        const walkPace: Pace | null = out !== undefined ? out : bandWalk < SHOULDERS_BAND_MOST_RAD ? pacedTo(st, entered, entered.step, deep, { d, sip: sipWas, held: heldWalk }) : null;
        poseDrawn(d);
        settle();
        // The turn before the join's step is read as it was drawn too, as his sum reads it (the lead's B4834, Dec 9,
        // 2026: "a sum that holds where the body does not is no twin of the body"; the hold is B4799 (3)'s, as in
        // Donnie's man.ts, `joinedPaceOf`): joined smooth, at his body's last whole step of then. No number of his
        // moved by it; tests/men.joinread holds his body's asks of his face to his sum's and says what was MEASURED.
        const joinTick = lookTickBefore({ actionSince: st.actionSince + entered.step * k, lookSince: st.lookSince });
        const heldJoinTick = man.stepped ? joinTick : joinTick - sinceBodyStep(joinTick, st.actionSince, k);
        const before = faceOf(heldJoinTick, 0, heldWalk, walkPace).shoulders.yaw;
        backToDrawn();
        return { before, band: shouldersBandAt(steps - entered.step), sip };
      };
      // THE PACE MADE A PACE ON THE STEP (a trial; the lead's B6106 (2), (4), Dec 11, 2026). The pace of step `upTo` of
      // `st`'s action, as the three above give it, and with it the paced turn of the step before and what the band
      // widens on the step (`lookPaced`). The turn of the step before is the one a walk gives: from the
      // first step of the pace (the action's first; the join's first after a way) each step is posed and read on its
      // own pose, tick, bound and taking-off with its own pace, and the paced turn handed to the next.
      // WHAT IS KEPT (the lead's B6189 (3), Dec 11, 2026: "The comment is reworded ... to say what is true"). The NUMBERS
      // this gives are those of a walk that keeps nothing. The WORK is kept: what a walk stood at after each walked step
      // stays in this man's store of walks after this returns (`walkKept`, below), and is taken up again only under
      // the key of all the walked steps read. For the drawers no row of the suite holds that; the trial's sums do (WORDS.B6170.md).
      // The turn before of the pace is read once for each kind of step in the walk (`befores`, a
      // local). A sip's steps home below the grab keep the walk-out's pace as it was (the band narrows there). `last`:
      // step `upTo` as the caller has it. Leaves the bones on `drawn` (inside the pace's read they are posed only).
      function pacedTo(st: Readonly<ManState>, entered: { step: number; before: Now; from: Now }, upTo: number, deep: number, last: { d: Readonly<Now>; sip: boolean; held: { lo: number; hi: number; weight: number } | null }): Pace | null {
        const outLast = walkOutPaceOf(st, entered, last.d);
        if (outLast !== undefined) return outLast;
        const first = entered.step > 0 && upTo > entered.step ? entered.step + 1 : 1;
        const befores = new Map<string, number>();
        let was: number | undefined;
        let was1: number | undefined;
        // THE WALK KEPT (a trial; the lead's B6137 (3), Dec 11, 2026; src/scenes/men/walkkept.ts says what, why and what
        // the key holds): what this walk stood at after each walked step is kept under a key of all the walked steps
        // read, and a walk with the same key starts after the furthest kept step. Step `upTo` itself is never kept and
        // never taken.
        const walkKey = `${walkOnOf()}|${deep}|${first}|${st === s ? "s" : walkStateKey(st)}|${JSON.stringify(entered)}`;
        const stood = walkKept.from(walkKey, upTo - 1);
        if (stood) {
          was = stood.was;
          was1 = stood.was1;
          for (const [kind, before] of stood.befores) befores.set(kind, before);
        }
        for (let m = stood ? stood.m + 1 : first; ; m++) {
          const end = m >= upTo;
          const t = st.actionSince + (m - 1) * k;
          const d = end ? last.d : performanceAt(st, t, k, names);
          const sip = end ? last.sip : d.as === "PLAYS" && sips.has(d.name);
          const held = end ? last.held : sips.has(d.name) && d.step > 0 ? boundOn(d.name) : null;
          const out = end ? undefined : walkOutPaceOf(st, entered, d);
          let p: Pace | null;
          if (out !== undefined) p = out;
          else {
            const joined = entered.step > 0 && m > entered.step;
            const n = joined ? m - entered.step : m;
            const key = `${joined ? "j" : "p"}${sip ? 1 : 0}${held ? d.name : ""}`;
            let before = befores.get(key);
            if (before === undefined) {
              before = joined ? joinedPaceOf(st, entered, m, sip, deep)!.before : paceBeforeOf(st, entered, sip, held, deep);
              befores.set(key, before);
            }
            const band = shouldersBandAt(n);
            p = was !== undefined && was1 !== undefined && n > 1 && band < SHOULDERS_BAND_MOST_RAD ? { before, band, sip, was, was1, step: band - shouldersBandAt(n - 1) } : { before, band, sip };
          }
          if (end) {
            backToDrawn();
            return p;
          }
          if (!p) {
            was = undefined;
            was1 = undefined;
            walkKept.keep(walkKey, m, was, was1, befores);
            continue;
          }
          poseDrawn(man.reach ? man.reach.drawnOf(world, st, d, (of) => enteredOf(of ?? st, k, names)) : d);
          settle();
          faceOf(t, lookOffsAt(sips, d, SIP_EASE_PLUS.Vince, SIP_EASE_MINUS.Vince, SIP_RELEASE.Vince), held, p);
          was = pacedTurn;
          was1 = pacedTurn1;
          walkKept.keep(walkKey, m, was, was1, befores);
        }
      }
      let pace: Pace | null = null;
      if (!o.face && !o.play && o.paced !== false) {
        const steps = Math.floor((tick - s.actionSince) / k) + 1;
        const band = shouldersBandAt(steps);
        const entered = band < SHOULDERS_BAND_MOST_RAD ? enteredOf(s, k, names) : null;
        if (entered) {
          const sip = now.as === "PLAYS" && sips.has(now.name);
          // Read on the pose of that step, not on the pose of the step being drawn (the lead's B2500 (2);
          // tests/men.pacebefore): a sip turns the mount, and on the sip's later poses the faces' reader answered
          // for the tick before it with a turn that tick never had. The step being drawn is written again after.
          // A cut out of an action whose own pace was still on (the lead's B2527 (2); tests/men.pacebefore, the
          // second row): that step was itself drawn with a pace, so it is read with that action's pace laid on
          // it (its own `before` on its own entered pose, its band at the step of the cut, the bound and the
          // taking-off of a sip as the sip laid them), one level deep and no deeper (`enteredBeforeAt`).
          // The pose of that step is `from`, the step before the action's first tick: after a cut sip `before`
          // is the end of the sip's own steps home, steps later (tests/men.sipcuthome), and a sip's step is read
          // inside the sip's bound whether or not the sip's pace was still on.
          // After a cut sip that is walked home by its own steps (`entered.step` over 0) the turn is read before
          // the sip's taking-off on every step of the action, as it is while those steps are drawn: the steps
          // home give the taking-off back and leave none, so the rest that follows them is paced from the turn
          // the walk ends on. Read with the taking-off of the cut's step, the rest was paced from the sip's share
          // of the turn again on the first step after the walk (tests/men.sipcuthome, the last row: his wrists
          // 62.3 and 66.4 mm at -20.0 degrees, sip.1 cut after step 39, drawn step 12 of the way).
          reading++;
          try {
            pace = pacedTo(s, entered, steps, 1, { d: now, sip, held });
          } finally {
            reading--;
            backToDrawn(false);
          }
        }
      }
      face = o.face ?? faceOf(tick, offs, held, pace);
      // HIS BODY READS HIS FACE AT ITS OWN WHOLE STEP (the lead's B2864, Dec 7, 2026: "B1298 (4) eased the mouth,
      // lids, brows and laugh between the 15 Hz steps; it was not to move the body between its steps. ... the
      // body's reads of the face (the shoulders' turn and the breath on the chest ...) are taken at the body's
      // whole step whether the face is stepped or smooth; the face's own shapes stay eased"). With his face drawn
      // smooth, on a tick between two steps of his body the yaw his shoulders are turned by is his face's as it
      // stood on his body's last step, read as this drawing reads it (the same pose, bound, pace and taking-off);
      // what his shoulders do not turn goes to his eyes, inside their own turn (src/scenes/men/lookhold.ts). His
      // head's turn stays read at the tick (B2877 (3)). His breath is his own, stepped already (3. below).
      // The row: tests/scene.vince.body-wholestep.
      if (!o.face && !o.play && !man.stepped) {
        const gone = sinceBodyStep(tick, s.actionSince, k);
        if (gone > 0) face = withShouldersHeld(face, faceOf(tick - gone, offs, held, pace).shoulders.yaw, head.numbers, c);
      }
      if (!o.face) {
        yawBefore = (d) => {
          // A clip joined at its own first step after a sip's steps home (the lead's B2813 (2) (a), B2906): the way
          // in starts from the walk's last step as it was DRAWN, on its own tick, with the bound, the pace and the
          // taking-off that tick laid on the turn; as on Donnie (his man.ts says the measure).
          const cameIn = enteredOf(cameOf, k, names);
          const walked = cameIn && cameIn.step > 0 && cameIn.before.name === d.name && cameIn.before.step === d.step ? cameIn : null;
          const walkTick = walked ? cameOf.actionSince + walked.step * k - 1 : -1;
          // the state of that tick is known: this action's own, or the push's whose clip is still drawn under his rest
          if (walked && walkTick < tick && (cameOf === s || walkTick < s.actionSince)) {
            const band = shouldersBandAt(walked.step);
            const sipWas = d.as === "PLAYS" && sips.has(d.name);
            const heldWalk = sipWas && d.step > 0 ? boundOn(d.name) : null;
            // (the walk's last step below the grab: as it was drawn, by the sip's own pace, B2978 (1))
            const out = walkOutPaceOf(cameOf, walked, d);
            let walkPace: Pace | null = out !== undefined ? out : null;
            if (out === undefined && band < SHOULDERS_BAND_MOST_RAD) {
              // (with the paced turn of the walk's step before, walked: a trial, B6106 (4), `pacedTo`; the bones are posed only, and `d` is posed just below)
              reading++;
              try {
                walkPace = pacedTo(cameOf, walked, walked.step, 1, { d, sip: sipWas, held: heldWalk });
              } finally {
                reading--;
                offDrawn = false;
              }
            }
            poseDrawn(d);
            root.updateMatrixWorld(true);
            return faceOf(walkTick, lookOffsAt(sips, d, SIP_EASE_PLUS.Vince, SIP_EASE_MINUS.Vince, SIP_RELEASE.Vince), heldWalk, walkPace).shoulders.yaw;
          }
          root.updateMatrixWorld(true);
          // THE WAY'S START IS READ AS THE TICK BEFORE WAS DRAWN (the lead's B5250 (3), Dec 9, 2026: "the smallest change
          // at line 627's else that makes the read answer the yaw the join drew on the read's tick"). `lookTickBefore` is
          // a tick between two steps of his body; joined smooth the read took the eased yaw of that tick, which was never
          // drawn (as `heldTick` above, B4690 (1)). MEASURED on 8fc1c990 (seed 3, rough, the list read first): the read of
          // tick 52,327 answered 0.023093 rad joined in steps and 0.026398 joined smooth, and the right wrist stood up to
          // 0.7881 mm apart on the two joins over the first 16 ticks of the ante's reach. Joined smooth the read is now
          // taken at his body's last whole step of then; joined in steps it is the tick it was. The row: tests/men.reachjoins.
          const startTick = lookTickBefore(s);
          const startFrom = startTick >= s.actionSince ? s.actionSince : s.before ? s.before.since : startTick;
          const heldStartTick = man.stepped ? startTick : startTick - sinceBodyStep(startTick, startFrom, k);
          return faceOf(heldStartTick, lookOffsAt(sips, d, SIP_EASE_PLUS.Vince, SIP_EASE_MINUS.Vince, SIP_RELEASE.Vince)).shoulders.yaw;
        };
      }
      // The breath act's dip of the head, on top of the face's own pitch (not on a face a bench or test gave); the neck takes its share in `applyBody`.
      if (breathAct > 0 && !o.face) face = { ...face, head: { ...face.head, pitch: face.head.pitch + BREATH_ACT_DIP_RAD * breathAct } };
      order.push("faceAt");
      applyFace(head, face);
      order.push("applyFace");
      applyBody(body, face);
      order.push("applyBody");
      // The shoulders' share of a big look, on the bone that carries both arms and the neck: the reader took it
      // off the head's and the eyes' turns, so without it the eyes stop that much short of their aim.
      yawOnTop(chest, face.shoulders.yaw);
      order.push("shoulders");
    }

    // 3. Deterministic stepped chest breath on top (pure function of tick & Vince's idle period).
    const stepTick = Math.floor(tick / k) * k;
    const tSec = stepTick / clock.tickHz;
    const breathPhase = Math.sin((2 * Math.PI * tSec) / VINCE.idle.breathSeconds);
    // The breath's rise lifts the arms and the head alike; through a sip it is eased off with the look's turn, so
    // the hand is at the glass where the clip puts it and the glass is let go at its place (src/scenes/men/sip.ts).
    // The breath act's sink of the chest is laid with it: what hangs over the chest goes with it, as with his idle breath.
    const breathM = BREATH_M * breathPhase * (1 - Math.min(1, off)) + BREATH_ACT_CHEST_M * breathAct;
    riseOnTop(chest, breathM);
    order.push("breath");

    // The right hand to the stacks it puts in the pot (src/scenes/men/reach.ts): the arm is solved on the clip's
    // pose so the hand is at his piles when the stacks begin to move. Not on a bench's own play of a clip.
    // Its way in is paced from where the hand was on the step before the action's first: that pose with the look's
    // turn of the shoulders as it stood then, and this drawing's breath.
    const reached =
      man.reach && !o.play
        ? man.reach.apply(
            world,
            s,
            now,
            (of) => enteredOf((cameOf = of ?? s), k, names),
            (d) => {
              poseDrawn(d);
              // The shoulders' turn of the look carries both arms, as on Donnie: without it the way began where
              // the file's pose has the wrist, up to 28 mm from where it was drawn (MEASURED at seed 3 tick 3628),
              // and the first step was that much longer than the way's even step. The turn is the look's as it
              // stood before the action's first step (the lead's B1586 (1); `yawBefore` below), not this
              // drawing's: a look that eases while the hand goes in moved the way's start with it.
              if (face) yawOnTop(chest, yawBefore ? yawBefore(d) : face.shoulders.yaw);
              riseOnTop(chest, breathM);
            },
          )
        : null;
    if (reached) order.push("reach");

    // 4. Seat-side table props (card fan in left hand, whiskey glass on felt / lifted during sip).
    const holdingCards = world.game?.view ? world.game.view.stillIn.includes("Vince") : true;
    props.update(drawn.name, drawn.step, holdingCards);
    order.push("props");

    root.updateMatrixWorld(true);
    return { ...(breathAct > 0 ? { breathAct } : {}), now, drawn, face, order, breathM, sipOff: off, reached };
  };

  const dispose = (): void => {
    props.dispose();
    const mats = new Set<THREE.Material>();
    root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.geometry?.dispose();
      if (Array.isArray(mesh.material)) {
        for (const m of mesh.material) mats.add(m);
      } else if (mesh.material) {
        mats.add(mesh.material);
      }
    });
    for (const m of mats) m.dispose();
  };

  const man: BuiltVince = { root, body, head, standinHead, stepped: options.stepped !== false, reach: null, props, names, sips, clips, bones, drawAt, pose, showNow: poseDrawn, dispose };
  return man;
};

/** Places Vince on his seat in the room: hips over (0, 0), floor at y = 0, facing +z in local GLB space. */
export const seatVince = (man: Pick<BuiltVince, "root">, c: ShowcaseConfig): void => {
  const fr = frameOf("Vince", c);
  man.root.position.set(fr.seat[0], fr.seat[1], fr.seat[2]);
  man.root.rotation.set(0, Math.atan2(fr.f[0], fr.f[2]), 0);
  man.root.updateMatrixWorld(true);
};

/**
 * Reads his push clips on his seat and makes the reach of his right hand to his stacks (src/scenes/men/reach.ts).
 * Call it after `seatVince`. From then on `drawAt` solves his right arm through a push; register the reach's
 * giver with the table (`registerReach`) so the stacks go with the hand.
 */
export const reachVince = (man: BuiltVince, c: ShowcaseConfig): Reach | null => {
  const k = Math.max(1, Math.round(c.clock.tickHz / c.clock.puppetStepHz));
  man.reach = makeReach(man, "Vince", c, (action, variant) => playedFor(action, variant, man.names).name, "", HOME_PERFORMANCE, (s, since) => lateOfStart(s, since, k, man.names), (s, since) => drawnCutOfStart(s, since, k, man.names));
  return man.reach;
};
