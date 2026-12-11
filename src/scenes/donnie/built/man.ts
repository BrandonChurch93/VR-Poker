// THE BUILT DONNIE, JOINED: his body GLB (with skeleton, seated/table actions, and Phase 4 clean clay
// stand-in head mounted on `donnie_head_mount`), posed deterministically for any tick.
// Three.js with no browser-only drawing so both the app and Node tests run it directly.
import { lookTickBefore, makeReach, type Reach, type Reached, type ThingsOf } from "../../men/reach";
import * as THREE from "three";
import { clockNumbers, type ShowcaseConfig } from "../../../core/config";
import { applyBody, bodyOf, mountHead, type Body } from "../../../faces/body";
import { faceAt } from "../../../faces/face";
import { applyFace, type Head } from "../../../faces/head";
import type { ManState } from "../../../core/world";
import type { Face, FaceWorld, Performance } from "../../../faces/types";
import { DONNIE } from "../character";
import { faceBodyOf, frameOf, poseOf } from "../../sal/puppet/pose";
import { enteredBeforeOf, enteredOf, drawnCutOfStart, HOME_PERFORMANCE, lateOfStart, performanceAt, playedFor, type Now } from "./played";
import { SHOULDERS_BAND_MOST_RAD, shouldersBandAt } from "../../men/drawn";
import { cardOnWay, riseInsideEase, sinceBodyStep, withShouldersHeld } from "../../men/lookhold";
import { makePoser } from "../../men/mix";
import { faceRowWorld, withBodyBreath } from "../../men/facerow";
import { makeWalkKept, walkIdOf, walkObjId, walkPlaceKey, walkShareKey, walkStateKey, walkWorldKey } from "../../men/walkkept";
import { laidOverOf, makeLaughOver, noteLaid, type LaughOverBody } from "../../men/laughover";
import { ACT_OF_LINE, BOOK } from "./played";
import { lookEased, lookOffAt, lookOffsAt, lookPaced, SIP_RELEASE, sipRowOf, type HoldPose, type LookOff, type SipRow } from "../../men/sip";
import { attachDonnieProps, type DonnieProps, type DonniePropState } from "./props";

/** Chest rise at full breath in (metres), matching Donnie's puppet idle config. */
export const BREATH_M = DONNIE.idle.breathM;
/** The bone carrying both arms and the neck (receives shoulders yaw and chest breath). */
export const CHEST = "chest";
/** Name of the Phase 4 clean clay stand-in head mesh mounted on `donnie_head_mount`. */
export const STANDIN_HEAD_NODE = "donnie_standin_head";

interface Track {
  node: THREE.Object3D;
  to: "quaternion" | "position" | "scale";
  times: ArrayLike<number>;
  values: ArrayLike<number>;
}

export interface Clip {
  name: string;
  steps: number;
  tracks: Track[];
}

export interface JoinDonnieOptions {
  config: ShowcaseConfig;
  body: THREE.Object3D;
  animations: readonly THREE.AnimationClip[];
  /** His built head. Left out (a test of the body alone), `donnie_standin_head` stays on `donnie_head_mount`. */
  head?: Head;
  lines?: { get(id: string | null | undefined): Performance | null };
  stepped?: boolean;
  /** True: his own glass is built (a bench with no table). Left out, as in the game: no glass of his; the table's is the one (B510). */
  ownGlass?: boolean;
  /** True: his own fan of five is built (a bench with no table). Left out, as in the game: no fan of his; the table's cards are his hand (B505). */
  ownFan?: boolean;
}

export interface DrawDonnieOptions {
  play?: { name: string; step: number };
  face?: Face;
  /** False: the laugh is not laid over the action (src/scenes/men/laughover.ts): the action alone, for the tests. */
  laughOver?: false;
  /** False: the look's turn of the shoulders is not paced after a change of action: the reader's own turn on this pose, for the tests (tests/men.secondturn). */
  paced?: false;
}

export interface ShownDonnie {
  /** The size of the laugh laid over the action on this tick (the lead's B1581 (2), (3)); absent: none. */
  laughOver?: number;
  now: Now;
  /** What he was posed as: `now`, or the same performance on another step of its clip where a push's first touch comes later (src/scenes/men/reach.ts, rule (a)). */
  drawn: Now;
  face: Face;
  props: DonniePropState;
  order: string[];
  /** The breath's rise laid on the chest on this step, metres (eased off through a sip: src/scenes/men/sip.ts). */
  breathM: number;
  /** The share of the look's turn and of the breath's rise taken off on this step (0 outside a sip). */
  sipOff: number;
  /** What the reach did on this step (src/scenes/men/reach.ts); null: nothing. */
  reached: Reached | null;
}

export interface BuiltDonnie {
  root: THREE.Group;
  body: Body;
  head: Head | null;
  standInHead: THREE.Object3D | null;
  props: DonnieProps;
  names: ReadonlySet<string>;
  /** His sips' rows by the clip's name: the step the hand is at the glass and the step the glass is back (src/scenes/men/sip.ts). */
  sips: ReadonlyMap<string, SipRow>;
  clips: ReadonlyMap<string, Clip>;
  bones: readonly THREE.Object3D[];
  stepped: boolean;
  /** His right hand's reach to his stacks; null until `reachDonnie` has read his clips on his seat. */
  reach: Reach | null;
  drawAt(world: Readonly<FaceWorld>, tick: number, options?: DrawDonnieOptions): ShownDonnie;
  pose(name: string, step: number): void;
  /** Poses the bones for what `performanceAt` answers: a performance's step, or the going-over from the pose he was in (src/scenes/men/drawn.ts). The face and the breath are not laid on. */
  showNow(now: Readonly<Now>): void;
  dispose(): void;
}

const _man = new THREE.Quaternion();
const _back = new THREE.Quaternion();
const _about = new THREE.Quaternion();
const _now = new THREE.Quaternion();
const _parent = new THREE.Quaternion();
const _want = new THREE.Quaternion();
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
      if (!node) throw new Error(`built Donnie: performance ${a.name} moves ${t.name}, not found in body file`);
      if (to !== "quaternion" && to !== "position" && to !== "scale") {
        throw new Error(`built Donnie: performance ${a.name} has unsupported channel ${t.name}`);
      }
      tracks.push({ node, to, times: t.times, values: t.values });
      if (t.times.length > 0) last = Math.max(last, t.times[t.times.length - 1]!);
    }
    clips.set(a.name, { name: a.name, steps: Math.round(last * stepHz) + 1, tracks });
  }
  return clips;
};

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

/** Joins Donnie's loaded body GLB (and optional Phase 5 head). Fails loudly if any contract bone/mount is missing. */
export const joinDonnie = (options: JoinDonnieOptions): BuiltDonnie => {
  const c = options.config;
  const clock = clockNumbers(c);
  const k = clock.tickHz / clock.puppetStepHz;
  const root = new THREE.Group();
  root.name = "donnie.built";
  root.add(options.body);

  const body = bodyOf("Donnie", root, { config: c });
  const chest = options.body.getObjectByName(CHEST);
  if (!chest) throw new Error(`built Donnie: the body file holds no bone named ${CHEST}`);

  const bones: THREE.Object3D[] = [];
  options.body.traverse((o) => {
    if ((o as THREE.Bone).isBone) bones.push(o);
  });
  const rest = bones.map((o) => ({ p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone() }));
  const clips = clipsOf(options.body, options.animations, clock.puppetStepHz);
  const names: ReadonlySet<string> = new Set(clips.keys());

  const standInHead = options.body.getObjectByName(STANDIN_HEAD_NODE) ?? null;
  const head = options.head ?? null;
  if (head) {
    // The built head takes the stand-in's place on the mount: the ovoid leaves the scene (B480), it is not hidden.
    standInHead?.removeFromParent();
    mountHead(body, head);
  }

  const holdL = options.body.getObjectByName("donnie_hold_L") ?? null;
  const holdR = options.body.getObjectByName("donnie_hold_R") ?? null;
  const props = attachDonnieProps(root, holdL, holdR, options.ownGlass === true, options.ownFan === true);

  const headRest = new THREE.Quaternion();
  root.updateMatrixWorld(true);
  root.getWorldQuaternion(_man);
  body.head.getWorldQuaternion(headRest).premultiply(_man.invert());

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
    if (!name.startsWith("donnie.action.sip.")) continue;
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
  // The clips a laugh of his plays: the puppet's laughs and the acts of the lines whose act is the laugh (played.ts, ACT_OF_LINE).
  const LAUGH_CLIPS = "donnie.action.laugh.";
  const LAUGH_ACTS: ReadonlySet<string> = new Set(Object.entries(ACT_OF_LINE).filter(([, action]) => action === "laugh").map(([line]) => `donnie.act.${line}.1`));
  const isLaughClip = (name: string): boolean => name.startsWith(LAUGH_CLIPS) || LAUGH_ACTS.has(name);
  // The laugh's overlay is made here, at his making (the lead's B3772 (1), Dec 8, 2026): its home pose is read outside
  // any draw, and a step's turns the first time a draw lays that step (src/scenes/men/laughover.ts).
  const laughOverBody: LaughOverBody | null = makeLaughOver({ root, bones }, pose, new Map([...clips].filter(([n]) => isLaughClip(n)).map(([n, cl]) => [n, cl.steps])), { name: HOME_PERFORMANCE, step: 0 });

  // THE WALK KEPT (a trial; the lead's B6137 (3); src/scenes/men/walkkept.ts): this man's store of walks.
  const walkKept = makeWalkKept();
  const drawAt = (world: Readonly<FaceWorld>, tick: number, o: DrawDonnieOptions = {}): ShownDonnie => {
    const s = world.men.Donnie;
    const rowWorld = faceRowWorld(world, "Donnie");
    const order: string[] = [];
    const now: Now = o.play ? { name: o.play.name, step: o.play.step, as: "PLAYS" } : performanceAt(s, tick, k, names);

    // 1. Action pose resets every bone and writes the STEP performance frame.
    // (the going-over from the pose he was in, for the first steps after a change: src/scenes/men/drawn.ts)
    // A push whose first touch comes later than its clip's (src/scenes/men/reach.ts, rule (a)): the clip's step for this step of the performance.
    const drawn: Now = man.reach && !o.play ? man.reach.drawnOf(world as ThingsOf, s, now, (of) => enteredOf(of ?? s, k, names)) : now;
    poseDrawn(drawn);
    root.updateMatrixWorld(true);
    // While he drinks the head is the clip's: the share of the look's turn taken off on this step.
    const off = lookOffAt(sips, now, SIP_RELEASE.Donnie);
    // The same with his head and neck's own share (SIP_RELEASE.Donnie's `headFall`): what the drawn face is eased by.
    const offs = lookOffsAt(sips, now, undefined, undefined, SIP_RELEASE.Donnie);
    order.push("action");

    // 2. Face / live look / breath calculation.
    // The faces' reading of tick `at` from the bones as they stand now, with `offNow` of the look's turn taken off.
    // The bones are left as they were. Read for this drawing, and by the reach for the step before the action's
    // first (below).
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
      walkOn = String(walkIdOf(`${walkWorldKey(world, "Donnie")}|${walkShareKey("Donnie", s.action === "laugh", () => faceBodyOf(s, tick, world.seed, DONNIE, c, man.stepped))}|${man.stepped}|${walkObjId(man.reach)}|${walkPlaceKey(root)}|${file(s.lineId)},${file(s.lastLineId)},${file(s.faceLineId)}`));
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
    const faceOf = (at: number, offNow: number | LookOff, pace: Pace | null = null): Face => {
      let face: Face;
      if (head && head.eyes.left && head.eyes.right) {
        _v.copy(head.eyes.left.getWorldPosition(_a)).add(head.eyes.right.getWorldPosition(_b)).multiplyScalar(0.5);
      } else {
        body.mount.getWorldPosition(_v);
      }
      if (head) {
        // With his built head: the seat's frame is the mount's own, as the action left it (the head's file hangs
        // on the mount with no turn, so its +z is where the face points before any look).
        body.mount.getWorldQuaternion(_want);
      } else {
        body.head.getWorldQuaternion(_now);
        root.getWorldQuaternion(_man);
        _want.copy(_man).multiply(headRest).invert().premultiply(_now).multiply(_man);
      }
      const forward = _a.set(0, 0, 1).applyQuaternion(_want).toArray();
      const up = _b.set(0, 1, 0).applyQuaternion(_want).toArray();
      const told = faceBodyOf(s, tick, world.seed, DONNIE, c, man.stepped);
      let eyeHalfM: number | undefined;
      const faceOf = (w: Readonly<typeof world>): Face =>
        faceAt({
          man: "Donnie",
          world: w,
          tick: at,
          config: c,
          performance: options.lines?.get(w.men.Donnie.lineId) ?? null,
          lastPerformance: options.lines?.get(w.men.Donnie.lastLineId) ?? null,
          seat: { eyes: [_v.x, _v.y, _v.z], forward, up, eyeHalfM },
          body: {
            puff: told.puff,
            smile: told.smile,
            brow: told.brow,
            laugh: s.action === "laugh" ? { since: s.actionSince, until: s.actionUntil, open: told.mouthOpen } : undefined,
          },
          stepped: man.stepped,
          head: head?.numbers,
        });
      // His face's row (src/scenes/men/facerow.ts; the lead's B2279 (2)): his face takes a row up on the tick his
      // step first reads it; his body's `s` keeps the puppet step, and so does the breath, which lifts his chest.
      const read = (): Face => (rowWorld === world ? faceOf(world) : withBodyBreath(faceOf(rowWorld), faceOf(world)));
      // The first read takes the shoulders' share for the head too; the second, drawn, the head's own (the lead's B3938).
      face = eased(read(), typeof offNow === "number" ? offNow : offNow.off, pace);
      if (head && head.eyes.left && head.eyes.right) {
        // Read a second time from where his eyes stand once the neck, the head and the shoulders have taken
        // their turns: a turn of the head carries the eyes some centimetres to the side, and aimed from where
        // they stood before it the eyeballs came to rest 2 to 4 degrees off the point (MEASURED). The bones are
        // put back before the second reading is applied, so every turn is still made once.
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
        face = eased(read(), offNow, pace, true);
      }
      return face;
    };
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
    const paceBeforeOf = (st: Readonly<ManState>, entered: { step: number; before: Now; from: Now }, sip: boolean, deep = 1): number => {
      const was = entered.from;
      const cameIn = enteredBeforeOf(st, k, names);
      let paceWas: Pace | null = null;
      if (cameIn) {
        const wasSip = was.as === "PLAYS" && sips.has(was.name);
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
              paceWas = pacedTo(stPrev, enteredPrev, stepsPrev, deep - 1, { d: was, sip: wasSip });
              exact = true;
            }
          }
        }
        if (!exact) {
          poseDrawn(cameIn.before);
          settle();
          const at = Math.min(lookTickBefore(st), lookTickBefore({ actionSince: cameIn.since, lookSince: st.lookSince }));
          paceWas = { before: faceOf(at, wasSip ? 0 : lookOffAt(sips, cameIn.before, SIP_RELEASE.Donnie)).shoulders.yaw, band: cameIn.band, sip: wasSip };
        }
      }
      poseDrawn(was);
      settle();
      // THE TURN BEFORE IS READ AS IT WAS DRAWN (the lead's B4690 (1), Dec 8, 2026: "Line 422: the read is to be HELD.
      // A turn begins from what was drawn"). `lookTickBefore` is a tick between two steps of his body; on it the
      // drawing holds his shoulders at his face's yaw of his body's last whole step (below, `sinceBodyStep`), and
      // joined smooth this read took the eased yaw of the tick itself, which was never drawn. MEASURED on 93d17924
      // (seed 3, rough, no list read, every tick drawn): on tick 61,703 both joins drew 0.059713 rad and this read
      // answered 0.059713 joined in steps, 0.037225 joined smooth; the sip begun on 61,704 was drawn up to 0.022489
      // rad apart on the two joins for 12 ticks. Joined smooth the read is now taken at his body's last whole step
      // of then: the action before's own steps where the tick lies before this action, this action's where the
      // look began inside it. Joined in steps it is the tick it was. The row: tests/men.pacejoin.
      const lookTick = lookTickBefore(st);
      const stepFrom = lookTick >= st.actionSince ? st.actionSince : st.before ? st.before.since : lookTick;
      const heldTick = man.stepped ? lookTick : lookTick - sinceBodyStep(lookTick, stepFrom, k);
      const before = faceOf(heldTick, sip || entered.step > 0 ? 0 : lookOffAt(sips, was, SIP_RELEASE.Donnie), paceWas).shoulders.yaw;
      backToDrawn();
      return before;
    };
    // A WALK-OUT BEFORE THE GRAB (the lead's B2978 (1), Dec 7, 2026: "on a walk-out before the grab the turn keeps
    // the sip's own taking-off by the clip's step it is walked back over, so the turn retraces its own way"). A sip
    // cut on its way up is walked back down its own steps (src/scenes/men/sip.ts, `wayHomeOf`); on a walked step
    // below the grab the look's turn of the shoulders is drawn as the sip going up drew that clip's step: paced
    // from the turn the SIP was paced from, by the band of that clip's step, the taking-off of that clip's step
    // laid on it (src/scenes/vince/built/man.ts says what was MEASURED before this).
    // Answers undefined where `d` is no such step (the pace is then the action's own, as before); null where the
    // sip's own pace is not known (nothing is paced). Leaves the bones on `drawn`.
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
      if (!cameIn) return null;
      poseDrawn(cameIn.before);
      settle();
      const at = Math.min(lookTickBefore(st), lookTickBefore({ actionSince: cameIn.since, lookSince: st.lookSince }));
      const before = faceOf(at, 0).shoulders.yaw;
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
    // steps 1 and 2 (83.5 and 76.4 mm of the wrist's own; drawn 86.8 to 90.7 and 80.0 to 83.9 mm), 204 second starts;
    // Donnie, 0.25 degrees on raise.1's step 3 (68.8 mm of its own, drawn 70.1 to 70.2), 30.
    // Three tries on the band's count alone did not turn the row (the band narrowed about the old centre: the join
    // 3.50 and 2.25 degrees). Answers undefined on a step that is not after such a join. Leaves the bones on `drawn`.
    const joinedPaceOf = (st: Readonly<ManState>, entered: { step: number; before: Now; from: Now }, steps: number, sip: boolean, deep = 1): Pace | undefined => {
      if (!(entered.step > 0) || !(steps > entered.step)) return undefined;
      const d = entered.before;
      const sipWas = d.as === "PLAYS" && sips.has(d.name);
      const bandWalk = shouldersBandAt(entered.step);
      const out = walkOutPaceOf(st, entered, d);
      const walkPace: Pace | null = out !== undefined ? out : bandWalk < SHOULDERS_BAND_MOST_RAD ? pacedTo(st, entered, entered.step, deep, { d, sip: sipWas }) : null;
      poseDrawn(d);
      settle();
      // THE TURN BEFORE THE JOIN'S STEP IS READ AS IT WAS DRAWN TOO (the lead's B4799 (3), Dec 9, 2026: "the hold of
      // line 487 as 422 is held"). The tick is one between two steps of his body, and joined smooth this read took
      // the eased yaw of the tick itself, which was never drawn (`paceBeforeOf` above says the same of its read).
      // MEASURED on cf3cf59d (seed 1987, rough, the list read first, every tick drawn; a scratch hook): on ticks
      // 56,584 to 56,687 ("lean back" since 56,572) this read named tick 56,583 on both joins and answered
      // -0.008211 rad joined in steps, -0.008470 joined smooth; both joins drew -0.008211 on 56,583. `pace.before`
      // stood 0.000260 rad apart on those 104 ticks; the shoulders' yaw drawn was the same on both joins on every
      // tick of that night. Joined smooth the read is now taken at his body's last whole step of then, which is a
      // step of this action (the tick lies at or after its first). Joined in steps it is the tick it was. With
      // the hold in a scratch copy `pace.before` was the same on both joins on every tick of the whole nights of
      // seeds 1987, 2 and 3, and the drawn yaw as it was. The sum's twin (src/scenes/men/headsum.ts) is held with
      // it; Vince's is held since 9c56c7e0 (the lead's B4834; its rows: tests/men.joinread). The guard row:
      // tests/men.pacejoin.
      const joinTick = lookTickBefore({ actionSince: st.actionSince + entered.step * k, lookSince: st.lookSince });
      const heldJoinTick = man.stepped ? joinTick : joinTick - sinceBodyStep(joinTick, st.actionSince, k);
      const before = faceOf(heldJoinTick, 0, walkPace).shoulders.yaw;
      backToDrawn();
      return { before, band: shouldersBandAt(steps - entered.step), sip };
    };
    // THE PACE MADE A PACE ON THE STEP (a trial; the lead's B6106 (2), (4), Dec 11, 2026). The pace of step `upTo` of
    // `st`'s action, as the three above give it, and with it the paced turn of the step before and what the band
    // widens on the step (`lookPaced`). The turn of the step before is the one a walk gives: from the
    // first step of the pace (the action's first; the join's first after a way) each step is posed and read on its
    // own pose, tick and taking-off with its own pace, and the paced turn handed to the next.
    // WHAT IS KEPT (the lead's B6189 (3), Dec 11, 2026: "The comment is reworded ... to say what is true"). The NUMBERS
    // this gives are those of a walk that keeps nothing. The WORK is kept: what a walk stood at after each walked step
    // stays in this man's store of walks after this returns (`walkKept`, below), and is taken up again only under
    // the key of all the walked steps read. For the drawers no row of the suite holds that; the trial's sums do (WORDS.B6170.md).
    // The turn before of the pace is read once for each kind of step in the walk (`befores`, a
    // local). A sip's steps home below the grab keep the walk-out's pace as it was (the band narrows there). `last`:
    // step `upTo` as the caller has it. Leaves the bones on `drawn` (inside the pace's read they are posed only).
    function pacedTo(st: Readonly<ManState>, entered: { step: number; before: Now; from: Now }, upTo: number, deep: number, last: { d: Readonly<Now>; sip: boolean }): Pace | null {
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
        const out = end ? undefined : walkOutPaceOf(st, entered, d);
        let p: Pace | null;
        if (out !== undefined) p = out;
        else {
          const joined = entered.step > 0 && m > entered.step;
          const n = joined ? m - entered.step : m;
          const key = `${joined ? "j" : "p"}${sip ? 1 : 0}`;
          let before = befores.get(key);
          if (before === undefined) {
            before = joined ? joinedPaceOf(st, entered, m, sip, deep)!.before : paceBeforeOf(st, entered, sip, deep);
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
        poseDrawn(man.reach ? man.reach.drawnOf(world as ThingsOf, st, d, (of) => enteredOf(of ?? st, k, names)) : d);
        settle();
        faceOf(t, lookOffsAt(sips, d, undefined, undefined, SIP_RELEASE.Donnie), p);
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
        // tests/men.pacebefore, Vince's sip): on the action's later poses the faces' reader answered for the tick
        // before it with a turn that tick never had. The step being drawn is written again after.
        // A cut out of an action whose own pace was still on (the lead's B2527 (2); tests/men.pacebefore, the
        // second row, Vince's): that step was itself drawn with a pace, so it is read with that action's pace
        // laid on it (its own `before` on its own entered pose, its band at the step of the cut, a sip's
        // taking-off as the sip laid it), one level deep and no deeper (`enteredBeforeAt`).
        // The pose of that step is `from`, the step before the action's first tick: after a cut sip `before` is
        // the end of the sip's own steps home, steps later (tests/men.sipcuthome).
        // After a cut sip that is walked home by its own steps (`entered.step` over 0) the turn is read before
        // the sip's taking-off on every step of the action, as it is while those steps are drawn: the steps home
        // give the taking-off back and leave none, so the rest that follows them is paced from the turn the walk
        // ends on. Read with the taking-off of the cut's step, the rest was paced from the sip's share of the
        // turn again on the first step after the walk (tests/men.sipcuthome, the last row: his left wrist
        // 114.4 mm at 20.0 degrees, sip.2 cut after step 28, drawn step 6 of the way).
        reading++;
        try {
          pace = pacedTo(s, entered, steps, 1, { d: now, sip });
        } finally {
          reading--;
          backToDrawn(false);
        }
      }
    }
    let face = o.face ?? faceOf(tick, offs, pace);
    // A card of his on its way between row and hand (the table's `stepFanWays`: the way stands on the tick his
    // body steps and goes on the others): between two steps of his body the look does not turn his shoulders,
    // they stand where they were drawn on his body's last step, so his hold goes on his body's steps alone
    // (src/scenes/men/lookhold.ts; tests/table.fansteps: no way goes on while his hold steps).
    // HIS BODY READS HIS FACE AT ITS OWN WHOLE STEP (the lead's B2864, Dec 7, 2026: "B1298 (4) eased the mouth, lids,
    // brows and laugh between the 15 Hz steps; it was not to move the body between its steps. ... the body's reads
    // of the face (the shoulders' turn and the breath on the chest ...) are taken at the body's whole step whether
    // the face is stepped or smooth; the face's own shapes stay eased"). With his face drawn smooth (`stepped`
    // false, the page), on every tick between two steps of his body the shoulders stand as above, card or no card,
    // and the breath that lifts his chest is his face's as it stood on his body's last step. His head's turn stays
    // read at the tick (B2877 (3)). The row: tests/scene.donnie.body-wholestep.
    if (!o.face && !o.play) {
      const gone = sinceBodyStep(tick, s.actionSince, k);
      if (gone > 0 && (!man.stepped || cardOnWay(world, "Donnie"))) {
        const then = faceOf(tick - gone, offs, pace);
        const yaw = then.shoulders.yaw;
        face = head ? withShouldersHeld(face, yaw, head.numbers, c) : yaw === face.shoulders.yaw ? face : { ...face, shoulders: { yaw } };
        if (!man.stepped) face = withBodyBreath(face, then);
      }
    }
    // A SIP BEGUN INSIDE A LOOK'S EASE (the lead's B4922 (3), B4933; src/scenes/men/lookhold.ts, `riseInsideEase`):
    // through the rise the head and neck's turn of the look stands as the sip's first tick has it, with this step's
    // share taken off. The sum's twin: src/scenes/men/headsum.ts. The row: tests/men.siprelease.
    if (!o.face && !o.play && now.as === "PLAYS" && riseInsideEase(world, "Donnie", s, now.step, sips.get(now.name), c)) {
      face = { ...face, head: faceOf(s.actionSince, offs, pace).head };
    }
    order.push("faceAt");

    // 3. Apply face (when Phase 5 finished head is mounted) and body look (`neck` + `head`).
    if (head) {
      applyFace(head, face);
      order.push("applyFace");
    }
    applyBody(body, face);
    order.push("applyBody");

    // 4. Shoulders turn and chest breath on top of the performance.
    yawOnTop(chest, face.shoulders.yaw);
    order.push("shoulders");
    // The breath's rise lifts the arms and the head alike; through a sip it is eased off with the look's turn, so
    // the hand is at the glass where the clip puts it and the glass is let go at its place (src/scenes/men/sip.ts).
    const breathM = BREATH_M * Math.max(-2, Math.min(2, face.breath.chest * face.breath.depth)) * (1 - Math.min(1, off));
    riseOnTop(chest, breathM);
    order.push("breath");

    // The right hand to the stacks it puts in the pot (src/scenes/men/reach.ts): the arm is solved on the clip's
    // pose so the hand is at his piles when the stacks begin to move. Not on a bench's own play of a clip.
    // Its way in is paced from where the hand was on the step before the action's first: that pose with the look's
    // turn of the shoulders as it stood then, and this drawing's breath.
    let cameOf: Readonly<ManState> = s;
    const reached =
      man.reach && !o.play
        ? man.reach.apply(
            world as ThingsOf,
            s,
            now,
            (of) => enteredOf((cameOf = of ?? s), k, names),
            (d) => {
              // A clip joined at its own first step after a sip's steps home (the lead's B2813 (2) (a), B2906): the
              // way in starts from the walk's last step as it was DRAWN, on its own tick, with the pace and the
              // taking-off that tick laid on the turn. Read with the turn of the tick before the action, the way's
              // start stood off the hand as drawn and the first step of the way took the difference
              // (tests/men.moneyhand: Donnie's wrist 63.4 mm onto push-a-bet.2 step 0, the same step as it is 36.5 mm).
              const cameIn = o.face ? null : enteredOf(cameOf, k, names);
              const walked = cameIn && cameIn.step > 0 && cameIn.before.name === d.name && cameIn.before.step === d.step ? cameIn : null;
              const walkTick = walked ? cameOf.actionSince + walked.step * k - 1 : -1;
              // the state of that tick is known: this action's own, or the push's whose clip is still drawn under his rest
              const known = walked !== null && walkTick < tick && (cameOf === s || walkTick < s.actionSince);
              let walkPace: Pace | null = null;
              if (walked && known) {
                const band = shouldersBandAt(walked.step);
                const sipWas = d.as === "PLAYS" && sips.has(d.name);
                // (the walk's last step below the grab: as it was drawn, by the sip's own pace, B2978 (1))
                const out = walkOutPaceOf(cameOf, walked, d);
                if (out !== undefined) walkPace = out;
                else if (band < SHOULDERS_BAND_MOST_RAD) {
                  // (with the paced turn of the walk's step before, walked: a trial, B6106 (4), `pacedTo`; the bones are posed only, and `d` is posed just below)
                  reading++;
                  try {
                    walkPace = pacedTo(cameOf, walked, walked.step, 1, { d, sip: sipWas });
                  } finally {
                    reading--;
                    offDrawn = false;
                  }
                }
              }
              poseDrawn(d);
              // The look's turn of the shoulders as it stood before the action's first step (the lead's B1586 (1)),
              // read on the pose of that step: with this drawing's turn a look that eases while the hand goes in
              // moved the way's start with it.
              let yaw = face.shoulders.yaw;
              if (!o.face) {
                root.updateMatrixWorld(true);
                // THE WAY'S START IS READ AS THE TICK BEFORE WAS DRAWN (the lead's B5250 (3), B5273 (3), Dec 9, 2026; as on
                // Vince, his man.ts). `lookTickBefore` is a tick between two steps of his body; joined smooth the read took
                // the eased yaw of that tick, which was never drawn (as `heldTick` above, B4690 (1)). MEASURED on 8fc1c990
                // (seed 1987, rough, the list read first): the read of tick 51,907 answered -0.008103 rad joined in steps
                // and -0.008618 joined smooth, and the right wrist stood up to 0.1227 mm apart on the two joins over the
                // first 16 ticks of the ante's reach. Joined smooth the read is now taken at his body's last whole step of
                // then; joined in steps it is the tick it was. The row: tests/men.reachjoins.
                const startTick = lookTickBefore(s);
                const startFrom = startTick >= s.actionSince ? s.actionSince : s.before ? s.before.since : startTick;
                const heldStartTick = man.stepped ? startTick : startTick - sinceBodyStep(startTick, startFrom, k);
                yaw = known ? faceOf(walkTick, lookOffAt(sips, d, SIP_RELEASE.Donnie), walkPace).shoulders.yaw : faceOf(heldStartTick, lookOffAt(sips, d, SIP_RELEASE.Donnie)).shoulders.yaw;
              }
              yawOnTop(chest, yaw);
              riseOnTop(chest, breathM);
            },
          )
        : null;
    if (reached) order.push("reach");

    // The laugh laid over the action he is in (the lead's B1581 (2), (3); src/scenes/men/laughover.ts): the trunk
    // takes the laugh's turns and both arms are solved back to where this drawing has the hands.
    let laughOver = 0;
    if (!o.play && o.laughOver !== false) {
      // The clip: the one the laugh he was in played (the line's act where it began with its line: played.ts, BOOK.nameOf), else the puppet's laugh.
      const whole = laidOverOf(s, tick, k, (v, was) => (was && was.line !== undefined && was.lineSince !== undefined ? BOOK.nameOf({ action: was.action, variant: was.variant, since: was.since, line: was.line, lineSince: was.lineSince }, k, names) : null) ?? playedFor("laugh", v, names).name);
      // Through a sip the trunk is the clip's, as the head is (src/scenes/men/sip.ts): the glass is at his mouth where the clip has both.
      const laid = whole && off < 1 ? { ...whole, size: whole.size * (1 - Math.max(0, off)) } : null;
      if (laid) {
        // The laugh pose the drawn pose still holds a share of (a going-over out of the laugh: src/scenes/men/drawn.ts).
        const was = (drawn as { from?: { name: string; step: number }; mix?: number });
        const carried = was.from && was.mix !== undefined && was.mix < 1 && isLaughClip(was.from.name) ? [{ name: was.from.name, step: was.from.step, share: 1 - Math.max(0, was.mix) }] : [];
        laughOver = laughOverBody ? laughOverBody.over(laid, carried) : 0;
      }
    }
    noteLaid(root, laughOver);

    // 5. Seat-side table props (card fan in left hand / table, whiskey glass on table / right hand).
    const propState = props.apply(drawn, clips);
    order.push("props");
    root.updateMatrixWorld(true);
    return { ...(laughOver > 0 ? { laughOver } : {}), now, drawn, face, props: propState, order, breathM, sipOff: off, reached  };
  };

  const dispose = (): void => {
    props.dispose();
    const mats = new Set<THREE.Material>();
    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.geometry?.dispose();
      if (Array.isArray(mesh.material)) {
        for (const m of mesh.material) mats.add(m);
      } else if (mesh.material) {
        mats.add(mesh.material);
      }
    });
    for (const m of mats) {
      const rec = m as unknown as Record<string, unknown>;
      for (const val of Object.values(rec)) {
        if (val && typeof val === "object" && (val as THREE.Texture).isTexture) {
          (val as THREE.Texture).dispose();
        }
      }
      m.dispose();
    }
    root.parent?.remove(root);
  };

  const man: BuiltDonnie = {
    root,
    body,
    head,
    standInHead,
    props,
    names,
    sips,
    clips,
    bones,
    stepped: options.stepped !== false,
    reach: null,
    drawAt,
    pose,
    showNow: poseDrawn,
    dispose,
  };
  return man;
};

/** Places Donnie on his seat in the room: hips over (0, 0), floor at y=0, facing +Z in GLB local space. */
export const seatDonnie = (man: Pick<BuiltDonnie, "root">, c: ShowcaseConfig): void => {
  const fr = frameOf("Donnie", c);
  man.root.position.set(fr.seat[0], fr.seat[1], fr.seat[2]);
  man.root.rotation.set(0, Math.atan2(fr.f[0], fr.f[2]), 0);
  man.root.updateMatrixWorld(true);
};

/**
 * Reads his push clips on his seat and makes the reach of his right hand to his stacks (src/scenes/men/reach.ts).
 * Call it after `seatDonnie`. From then on `drawAt` solves his right arm through a push; register the reach's
 * giver with the table (`registerReach`) so the stacks go with the hand.
 */
export const reachDonnie = (man: BuiltDonnie, c: ShowcaseConfig): Reach | null => {
  const k = Math.max(1, Math.round(c.clock.tickHz / c.clock.puppetStepHz));
  man.reach = makeReach(man, "Donnie", c, (action, variant) => playedFor(action, variant, man.names).name, "", HOME_PERFORMANCE, (s, since) => lateOfStart(s, since, k, man.names), (s, since) => drawnCutOfStart(s, since, k, man.names));
  return man.reach;
};
