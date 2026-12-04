// THE BUILT SAL, JOINED: his body's file, his head's file and the face player, posed for one tick.
// three.js and no drawing: the browser and Node both run it (tests/scene.sal.*.test.ts).
// Each drawn frame, in the order of src/faces/CONTRACT.md, section 11:
//   0. the cigar changes hands, when the performance's step says so (cigar.json, made from the body's record)
//   1. the body's performance writes EVERY bone, `neck` and `head` too, from the file's rest pose: nothing is
//      left from the frame before
//   2. faceAt   3. applyFace   4. applyBody
//   5. the shoulders by face.shoulders.yaw and the chest by face.breath, on top of the performance
// The pose is a function of world.men.Sal, the seed and the tick alone: it changes only on a puppet step
// (the face on its own step), so frames may be drawn in any order and twice.
import * as THREE from "three";
import { clockNumbers, type ShowcaseConfig } from "../../../core/config";
import { applyBody, bodyOf, mountHead, moveOwnThing, type Body } from "../../../faces/body";
import { faceAt } from "../../../faces/face";
import { applyFace, type Head } from "../../../faces/head";
import { rideOf } from "../../../faces/names";
import type { Face, FaceWorld, Performance } from "../../../faces/types";
import { SAL } from "../character";
import { aheadOf, frameOf, poseOf } from "../puppet/pose";
import cigarSteps from "./cigar.json";
import { actFor, HOME_PERFORMANCE, performanceAt, playedFor, type CigarStepsRow, type Now } from "./played";
import { plainName } from "./wear";
import { makeWristGuard } from "./wrist";

/**
 * Puppet steps over which a transition from `world.men.Sal.before` (mid-clip interrupt or clip-to-clip handoff)
 * eases into the current performance (0.6 s at 15 Hz, matching BEFORES_STEPS / CUT_MOVE_MOST_SECONDS).
 * Pure function of `(world.men.Sal, tick)`: no cross-frame history, changes only on puppet steps.
 */
export const TRANSITION_BLEND_STEPS = 9;

/**
 * Puff intensity (0..1) aligned to the body's own draw beats for Sal's built cigar-puff performances
 * (pipeline/blender/sal/actions.json: `idle-at-the-table.1`, `.4`, `.5`, and `sal.act.E8.06.1`).
 * Drives both `faceAt`'s `body.puff` (`puffMix`: `mouthPucker` + `cheekSquint`) and the cigar ember glow.
 */
export const builtPuffAt = (now: Readonly<Now>): number => {
  if (now.as !== "PLAYS" || !Number.isFinite(now.step)) return 0;
  const s = now.step;
  const ramp = (a: number, b: number) => Math.max(0, Math.min(1, (s - a) / Math.max(1, b - a)));
  if (now.name === "sal.action.idle-at-the-table.1") {
    // puff_in (0..6), puff_chest (7..22), puff_in (23..26), home (27..43)
    if (s <= 6) return ramp(0, 6);
    if (s <= 23) return 1;
    if (s <= 31) return 1 - ramp(23, 31);
    return 0;
  }
  if (now.name === "sal.action.idle-at-the-table.4") {
    // puff_deep_in (0..5), puff_deep_chest (6..26), puff_deep_out (27..38), home (39..53)
    if (s <= 5) return ramp(0, 5);
    if (s <= 26) return 1;
    if (s <= 38) return 1 - ramp(26, 38);
    return 0;
  }
  if (now.name === "sal.action.idle-at-the-table.5") {
    // two slow puffs: puff_side_chest (5..16) and puff_side_chest (21..30)
    if (s <= 4) return ramp(0, 4);
    if (s <= 16) return 1;
    if (s <= 20) return 0.35;
    if (s <= 30) return 0.95;
    if (s <= 37) return 0.95 * (1 - ramp(30, 37));
    return 0;
  }
  if (now.name === "sal.act.E8.06.1") {
    if (s <= 4) return ramp(0, 4);
    if (s <= 18) return 1;
    if (s <= 25) return 1 - ramp(18, 25);
    return 0;
  }
  return 0;
};

/**
 * How far the chest rises at a full breath in, metres. A STARTING NUMBER, not the kit's: the kit and the
 * config give face.breath as -1 to 1 and no size. It is the stand-in's own (src/scenes/sal/character.ts,
 * idle.breathM), read from there, so the two men breathe by one number until the kit names one.
 */
export const BREATH_M = SAL.idle.breathM;
/** The bone the shoulders' turn and the breath go on: it carries both arms and the neck. */
export const CHEST = "chest";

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
/** Where the cigar is, by the body's record (cigar.json): in his mouth, or in a hand from step `out` up to step `back`. */
export const CIGAR: Readonly<Record<string, CigarStepsRow>> = cigarSteps.performances as Record<string, CigarStepsRow>;

/**
 * THE LOOK HELD STILL WHILE A HAND IS AT HIS MOUTH (the lead, Dec 2, 2026, B191). The numbers, in one place.
 * The cigar is taken at the pose of the step the body's record names, with the head as the performance
 * leaves it. So the live look's turn of the neck and head is weighted to 0 for `stillSteps` puppet steps
 * each side of the step the cigar leaves his mouth and of the step it is back, and eases from and to 1
 * over `easeSteps` steps outside that. What the head gives up the eyes take, up to their own limits (the
 * lids' follow shapes stay as faceAt gave them). A function of the performance's step alone: no history.
 * STARTING NUMBERS: 6 steps is 0.4 s at 15 steps a second.
 */
export const LOOK_STILL = { stillSteps: 1, easeSteps: 6 } as const;
/** 0 to 1: how much of the live look's head turn is laid on at this step of a performance whose cigar steps are `row`. */
export const lookWeight = (step: number, row: Readonly<CigarStepsRow> | undefined): number => {
  if (!row || !Number.isFinite(step)) return 1;
  const near = Math.min(Math.abs(step - row.out), Math.abs(step - row.back));
  const t = Math.max(0, Math.min(1, (near - LOOK_STILL.stillSteps) / LOOK_STILL.easeSteps));
  return t * t * (3 - 2 * t);
};

/**
 * THE CIGAR IN HIS HAND KEEPS THE LIPS' RIDE AT THE TAKE AND AT THE RETURN (the lead, Dec 2, 2026, 3:10 PM MT).
 * In his mouth the cigar rides the lips (the head file's `rideM`, src/faces/head.ts): it is not at its rest
 * place. So the hand takes it from where it rides at that tick, and puts it back to where it rides: in the
 * hand its place is the rest place plus the ride the face gives at this tick, times a weight that is 1 on the
 * step of the take and on the last step before the return, and eases to 0 over `easeSteps` steps between. With
 * a face that moves nothing the tip does not step at the take or at the return, whatever the head's scale.
 * A function of the performance's step alone: no history.
 * STARTING NUMBER: 6 steps is 0.4 s, the same as LOOK_STILL's ease.
 */
export const RIDE_IN_HAND = { easeSteps: 6 } as const;
/** 0 to 1: how much of the lips' ride the cigar keeps in his hand at this step; 0 when the row does not hold it in a hand then. */
export const rideWeight = (step: number, row: Readonly<CigarStepsRow> | undefined): number => {
  if (!row || !Number.isFinite(step) || step < row.out || step >= row.back) return 0;
  const t = Math.max(0, 1 - Math.min(step - row.out, row.back - 1 - step) / RIDE_IN_HAND.easeSteps);
  return t * t * (3 - 2 * t);
};

export interface JoinOptions {
  config: ShowcaseConfig;
  /** The body file's scene and its performances, as GLTFLoader gives them. */
  body: THREE.Object3D;
  animations: readonly THREE.AnimationClip[];
  head: Head;
  /** The baked face files of his lines (src/faces/store.ts). Left out: every line plays with a resting mouth. */
  lines?: { get(id: string | null | undefined): Performance | null };
  /** The cigar's steps, read from the body's record beside the file (the tests do). Left out: cigar.json, made from the record by `npm run sal:played`. */
  cigar?: Readonly<Record<string, CigarStepsRow>>;
  /** Face steps (true, and left out) or smooth (false): what a capture sets (kit/14; src/faces/HANDOVER.md, section 8). */
  stepped?: boolean;
}
export interface DrawOptions {
  /** For a bench: play this performance at this step, whatever world.men.Sal says. */
  play?: { name: string; step: number };
  /** For a bench and the tests: this face in place of faceAt's. */
  face?: Face;
}
export interface Shown {
  now: Now;
  face: Face;
  cigar: "head" | "L" | "R";
  /** 0 to 1: how much of the look's head turn was laid on (LOOK_STILL); 1 away from the cigar's take. */
  look: number;
  /** What was done, in the order it was done: the tests read it. */
  order: string[];
}
export interface BuiltSal {
  /** Everything of his hangs under this; place it in the room with `seatSal`. */
  root: THREE.Group;
  body: Body;
  head: Head;
  /** Every performance name of the body's file. */
  names: ReadonlySet<string>;
  clips: ReadonlyMap<string, Clip>;
  /** The bones the performance writes: every bone of the body's file. */
  bones: readonly THREE.Object3D[];
  /** The cigar's steps he was joined with. */
  cigar: Readonly<Record<string, CigarStepsRow>>;
  /** The face in steps (true) or smooth (false); may be changed between frames. */
  stepped: boolean;
  drawAt(world: Readonly<FaceWorld>, tick: number, options?: DrawOptions): Shown;
  /** Step 1 alone: the performance's pose on every bone. */
  pose(name: string, step: number): void;
  /** Disposes every geometry, material, and owned texture under `root` and detaches it from its parent. */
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
const _n = new THREE.Matrix4();
const _h = new THREE.Matrix4();
const _m1 = new THREE.Matrix4();
const _m2 = new THREE.Matrix4();
const _p0 = new THREE.Vector3();
const _p1 = new THREE.Vector3();
const _s0 = new THREE.Vector3();
const _s1 = new THREE.Vector3();
const _q0 = new THREE.Quaternion();
const _q1 = new THREE.Quaternion();
const UP = new THREE.Vector3(0, 1, 0);
const DISPOSED_SHOWN: Shown = {
  now: { name: HOME_PERFORMANCE, step: 0, as: "HOLD" },
  face: {
    man: "Sal",
    tick: 0,
    step: 0,
    shapes: {},
    eyes: { left: { yaw: 0, pitch: 0 }, right: { yaw: 0, pitch: 0 } },
    head: { yaw: 0, pitch: 0, roll: 0 },
    shoulders: { yaw: 0 },
    breath: { chest: 0, depth: 1, beat: 0 },
    blink: 0,
    gaze: { point: [0, 0, 0], held: false, away: false },
    line: { id: null, state: "none", frame: -1, closed: false, silent: false, mood: null },
    layers: { mouth: "live", lids: "live", ease: 0 },
  },
  cigar: "head",
  look: 1,
  order: [],
};

const clipsOf = (root: THREE.Object3D, animations: readonly THREE.AnimationClip[], stepHz: number): Map<string, Clip> => {
  const clips = new Map<string, Clip>();
  for (const a of animations) {
    const tracks: Track[] = [];
    let last = 0;
    for (const t of a.tracks) {
      const dot = t.name.lastIndexOf(".");
      const node = root.getObjectByName(t.name.slice(0, dot));
      const to = t.name.slice(dot + 1);
      if (!node) throw new Error(`built Sal: the performance ${a.name} moves ${t.name}, which is not in the body's file`);
      if (to !== "quaternion" && to !== "position" && to !== "scale") throw new Error(`built Sal: the performance ${a.name} has a channel this player does not read: ${t.name}`);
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

/** Joins a loaded body and a loaded head. Fails loudly, with the name, when a name of the contract is missing. */
export const joinSal = (options: JoinOptions): BuiltSal => {
  const c = options.config;
  const clock = clockNumbers(c);
  const k = clock.tickHz / clock.puppetStepHz;
  const root = new THREE.Group();
  root.name = "sal.built";
  root.add(options.body);
  const body = bodyOf("Sal", root, { config: c });
  const chest = options.body.getObjectByName(CHEST);
  if (!chest) throw new Error(`built Sal: the body's file holds no bone named ${CHEST}`);
  const bones: THREE.Object3D[] = [];
  options.body.traverse((o) => void ((o as THREE.Bone).isBone && bones.push(o)));
  const rest = bones.map((o) => ({ p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone() }));
  const clips = clipsOf(options.body, options.animations, clock.puppetStepHz);
  const names: ReadonlySet<string> = new Set(clips.keys());
  const head = options.head;
  const cigar = options.cigar ?? CIGAR;
  mountHead(body, head);
  // VR frustum-culling safety: skinned meshes deform far outside bind-pose bounds (e.g. sal_ring, hands, jacket)
  // and morph-target head meshes deform beyond rest vertices; rigid meshes (eyes, cigar) keep valid finite bounds.
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    if ((mesh as THREE.SkinnedMesh).isSkinnedMesh || (mesh.morphTargetInfluences && mesh.morphTargetInfluences.length > 0)) {
      mesh.frustumCulled = false;
    } else if (mesh.geometry && !mesh.geometry.boundingSphere) {
      mesh.geometry.computeBoundingSphere();
    }
  });
  // Collect the cigar's ember material(s) so puffing flares the glowing red-orange tip.
  const embers: { mat: THREE.MeshStandardMaterial; baseColor: THREE.Color; baseIntensity: number }[] = [];
  if (head.own) {
    head.own.node.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh || !mesh.material) return;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        if (plainName(m.name) === "clay_ember" && (m as THREE.MeshStandardMaterial).emissive) {
          const std = m as THREE.MeshStandardMaterial;
          if (!embers.some((e) => e.mat === std)) {
            embers.push({ mat: std, baseColor: std.emissive.clone(), baseIntensity: std.emissiveIntensity });
          }
        }
      }
    });
  }
  const EMBER_HOT = new THREE.Color(1.0, 0.22, 0.02);
  const headRest = new THREE.Quaternion();
  const wristGuard = makeWristGuard(options.body);
  root.updateMatrixWorld(true);
  // How the bone `head` stands at rest, seen from the man's own axes: his look "before any look is added" is read against it.
  root.getWorldQuaternion(_man);
  body.head.getWorldQuaternion(headRest).premultiply(_man.invert());

  const fromPos = bones.map(() => new THREE.Vector3());
  const fromQuat = bones.map(() => new THREE.Quaternion());
  const fromScale = bones.map(() => new THREE.Vector3());

  // Stateless table-surface clearance guard used ONLY during FK-slerped clip transitions so
  // hand/finger arcs between two clips never dip through the felt or rail.
  const tableRadius = c.seat.tableDiameterM / 2;
  const feltRadius = tableRadius - 0.083;
  const feltY = c.seat.tableHeightM;
  const railY = feltY + 0.012;
  const blendArms = (["L", "R"] as const).map((side) => ({
    arm: options.body.getObjectByName(`upper_arm_${side}`) ?? null,
    probes: [
      body.holds[side],
      ...bones.filter((b) => new RegExp(`^(?:hand|index_3|middle_3|ring_3|little_3|thumb_3)_${side}$`).test(b.name)),
    ],
  }));
  const liftBlendClearance = (): void => {
    root.updateMatrixWorld(true);
    for (const { arm, probes } of blendArms) {
      if (!arm) continue;
      for (let iter = 0; iter < 4; iter++) {
        let maxDip = 0;
        let worstX = 0;
        let worstY = 0;
        let worstZ = 0;
        for (const p of probes) {
          p.getWorldPosition(_v);
          const r = Math.hypot(_v.x, _v.z);
          if (r > tableRadius) continue;
          const top = r <= feltRadius ? feltY : railY;
          const dip = top + 0.002 - _v.y;
          if (dip > maxDip) {
            maxDip = dip;
            worstX = _v.x;
            worstY = _v.y;
            worstZ = _v.z;
          }
        }
        if (maxDip <= 1e-4) break;
        arm.getWorldPosition(_a);
        _b.set(worstX - _a.x, worstY - _a.y, worstZ - _a.z);
        const horiz = Math.hypot(_b.x, _b.z);
        if (horiz < 1e-4) break;
        // Horizontal axis perpendicular to arm->tip vector so positive angle lifts the tip along +Y.
        _v.set(-_b.z / horiz, 0, _b.x / horiz);
        const angle = Math.min(0.35, Math.atan2(maxDip, horiz) * 1.15);
        _about.setFromAxisAngle(_v, angle);
        arm.getWorldQuaternion(_now);
        _want.copy(_about).multiply(_now);
        if (arm.parent) arm.parent.getWorldQuaternion(_parent);
        else _parent.identity();
        arm.quaternion.copy(_parent.invert()).multiply(_want);
        arm.updateMatrixWorld(true);
      }
    }
  };

  const poseRaw = (name: string, step: number): void => {
    for (let i = 0; i < bones.length; i++) {
      const o = bones[i]!;
      const r = rest[i]!;
      o.position.copy(r.p);
      o.quaternion.copy(r.q);
      o.scale.copy(r.s);
    }
    const clip = clips.get(name);
    if (!clip) return;
    const safeStep = Number.isFinite(step) ? step : 0;
    const time = (Math.min(Math.max(safeStep, 0), clip.steps - 1) + 0.25) / clock.puppetStepHz;
    for (const t of clip.tracks) {
      const at = keyAt(t.times, time);
      if (t.to === "quaternion") t.node.quaternion.fromArray(t.values as number[], at * 4);
      else t.node[t.to].fromArray(t.values as number[], at * 3);
    }
  };

  let disposed = false;

  const pose = (name: string, step: number): void => {
    if (disposed) return;
    poseRaw(name, step);
    wristGuard.apply();
  };

  const beforeNowAt = (b: { action: string; variant: number; since: number; line: string | null; lineSince: number }, atTick: number): Now => {
    if (b.action === "idle" || !Number.isFinite(atTick) || !Number.isFinite(b.since)) return { name: HOME_PERFORMANCE, step: 0, as: "HOLD" };
    const prevName =
      actFor({ action: b.action, actionSince: b.since, lineId: b.line, lineSince: b.lineSince, lastLineId: b.line }, k, names) ??
      playedFor(b.action, b.variant, names).name;
    if (prevName === null) return { name: HOME_PERFORMANCE, step: 0, as: "HOLD" };
    const clip = clips.get(prevName);
    const maxStep = clip ? Math.max(0, clip.steps - 1) : 0;
    const rawStep = Math.floor((atTick - b.since) / k);
    const step = Number.isFinite(rawStep) ? Math.max(0, Math.min(maxStep, rawStep)) : 0;
    return { name: prevName, step, as: "PLAYS" };
  };

  const smoothstep01 = (u: number): number => {
    if (!Number.isFinite(u)) return 0;
    const t = Math.max(0, Math.min(1, u));
    return t * t * (3 - 2 * t);
  };

  const posesMatch = (a: Now, b: Now): boolean => {
    if (a.name === b.name && a.step === b.step) return true;
    poseRaw(a.name, a.step);
    for (let i = 0; i < bones.length; i++) {
      const o = bones[i]!;
      fromPos[i]!.copy(o.position);
      fromQuat[i]!.copy(o.quaternion);
      fromScale[i]!.copy(o.scale);
    }
    poseRaw(b.name, b.step);
    for (let i = 0; i < bones.length; i++) {
      const o = bones[i]!;
      if (o.position.distanceToSquared(fromPos[i]!) > 1e-8) return false;
      if (1 - Math.abs(o.quaternion.dot(fromQuat[i]!)) > 1e-7) return false;
    }
    return true;
  };

  /** A turn about the man's own up, laid on where the bone stands now (as applyBody lays the head's). */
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
  /** The bone moves along the man's own up by `m` metres. */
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

  const cigarWanted = (now: Now): "head" | "L" | "R" => {
    const steps = cigar[now.name];
    const clip = clips.get(now.name);
    if (!steps || !clip || clip.steps !== steps.steps || now.as !== "PLAYS") return "head";
    return now.step >= steps.out && now.step < steps.back ? steps.hand : "head";
  };

  /**
   * Where the cigar sits in a hand in the performance `name`, under the hold node: as the take puts it (the pose
   * of the step the record names, the cigar at its rest place in his mouth). A word of the two files alone, so it
   * is worked out once for each performance.
   */
  const inHand = new Map<string, THREE.Matrix4>();
  /** The mount's scale the kept places were worked out at: a new scale on the node (the mount's test) makes them again. */
  let inHandAt = "";
  const cigarInHand = (name: string): THREE.Matrix4 => {
    const scaleNow = `${body.mount.scale.x} ${body.mount.scale.y} ${body.mount.scale.z}`;
    if (scaleNow !== inHandAt) {
      inHand.clear();
      inHandAt = scaleNow;
    }
    let m = inHand.get(name);
    if (!m) {
      const own = head.own!;
      const row = cigar[name]!;
      pose(name, row.out);
      root.updateMatrixWorld(true);
      // the cigar at its rest place under its own parent in the head, wherever its node hangs now
      _n.compose(_p0.set(own.rest[0], own.rest[1], own.rest[2]), own.restTurn, own.restSize);
      m = new THREE.Matrix4().copy(body.holds[row.hand].matrixWorld).invert().multiply(own.home.matrixWorld).multiply(_n);
      inHand.set(name, m);
    }
    return m;
  };

  const maxShape = c.faces.checks.maxShapeValue;
  const aheadPoint = aheadOf(SAL, c);
  const isFinite3 = (v: readonly number[] | null | undefined): v is [number, number, number] =>
    !!v && v.length >= 3 && Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2]);
  const finiteClamp = (v: number, lo: number, hi: number): number => (Number.isFinite(v) ? (v < lo ? lo : v > hi ? hi : v) : 0);

  /** Returns `world` unchanged when every field Sal's face/pose reads is finite (zero-alloc hot path). */
  const sanitizeWorld = (world: Readonly<FaceWorld>): Readonly<FaceWorld> => {
    const s = world.men.Sal;
    const ok =
      Number.isFinite(world.seed) &&
      Number.isFinite(s.actionSince) &&
      Number.isFinite(s.actionUntil) &&
      Number.isFinite(s.lookSince) &&
      Number.isFinite(s.lookUntil) &&
      Number.isFinite(s.lineSince) &&
      Number.isFinite(s.lineUntil) &&
      (s.startledAt === null || Number.isFinite(s.startledAt)) &&
      isFinite3(s.lookPoint) &&
      isFinite3(s.lookFromPoint) &&
      isFinite3(s.lookFromEyes) &&
      isFinite3(s.lookFromShoulders) &&
      (s.lookFromStand === undefined || isFinite3(s.lookFromStand));
    if (ok) return world;
    const cleanSal = {
      ...s,
      actionSince: Number.isFinite(s.actionSince) ? s.actionSince : 0,
      actionUntil: Number.isFinite(s.actionUntil) ? s.actionUntil : 0,
      lookSince: Number.isFinite(s.lookSince) ? s.lookSince : 0,
      lookUntil: Number.isFinite(s.lookUntil) ? s.lookUntil : 0,
      lineSince: Number.isFinite(s.lineSince) ? s.lineSince : 0,
      lineUntil: Number.isFinite(s.lineUntil) ? s.lineUntil : 0,
      startledAt: s.startledAt !== null && Number.isFinite(s.startledAt) ? s.startledAt : null,
      lookPoint: isFinite3(s.lookPoint) ? s.lookPoint : ([aheadPoint[0], aheadPoint[1], aheadPoint[2]] as [number, number, number]),
      lookFromPoint: isFinite3(s.lookFromPoint) ? s.lookFromPoint : ([aheadPoint[0], aheadPoint[1], aheadPoint[2]] as [number, number, number]),
      lookFromEyes: isFinite3(s.lookFromEyes) ? s.lookFromEyes : ([aheadPoint[0], aheadPoint[1], aheadPoint[2]] as [number, number, number]),
      lookFromShoulders: isFinite3(s.lookFromShoulders) ? s.lookFromShoulders : ([aheadPoint[0], aheadPoint[1], aheadPoint[2]] as [number, number, number]),
      lookFromStand: s.lookFromStand === undefined || isFinite3(s.lookFromStand) ? s.lookFromStand : ([aheadPoint[0], aheadPoint[1], aheadPoint[2]] as [number, number, number]),
    };
    return {
      ...world,
      seed: Number.isFinite(world.seed) ? world.seed : 0,
      men: { ...world.men, Sal: cleanSal },
    };
  };

  /** Returns `face` unchanged when all weights/rotations/breath are finite and in range (zero-alloc hot path). */
  const sanitizeFace = (f: Face): Face => {
    let dirty =
      !Number.isFinite(f.eyes.left.yaw) ||
      !Number.isFinite(f.eyes.left.pitch) ||
      !Number.isFinite(f.eyes.right.yaw) ||
      !Number.isFinite(f.eyes.right.pitch) ||
      !Number.isFinite(f.head.yaw) ||
      !Number.isFinite(f.head.pitch) ||
      !Number.isFinite(f.head.roll) ||
      !Number.isFinite(f.shoulders.yaw) ||
      !Number.isFinite(f.breath.chest) ||
      !Number.isFinite(f.breath.depth) ||
      !Number.isFinite(f.breath.beat);
    if (!dirty) {
      for (const name in f.shapes) {
        const v = f.shapes[name]!;
        if (!Number.isFinite(v) || v < 0 || v > maxShape) {
          dirty = true;
          break;
        }
      }
    }
    if (!dirty) return f;
    const shapes: Record<string, number> = {};
    for (const name in f.shapes) shapes[name] = finiteClamp(f.shapes[name]!, 0, maxShape);
    return {
      ...f,
      shapes,
      eyes: {
        left: { yaw: finiteClamp(f.eyes.left.yaw, -Math.PI / 2, Math.PI / 2), pitch: finiteClamp(f.eyes.left.pitch, -Math.PI / 2, Math.PI / 2) },
        right: { yaw: finiteClamp(f.eyes.right.yaw, -Math.PI / 2, Math.PI / 2), pitch: finiteClamp(f.eyes.right.pitch, -Math.PI / 2, Math.PI / 2) },
      },
      head: {
        yaw: finiteClamp(f.head.yaw, -Math.PI, Math.PI),
        pitch: finiteClamp(f.head.pitch, -Math.PI, Math.PI),
        roll: finiteClamp(f.head.roll, -Math.PI, Math.PI),
      },
      shoulders: { yaw: finiteClamp(f.shoulders.yaw, -Math.PI, Math.PI) },
      breath: {
        chest: Number.isFinite(f.breath.chest) ? f.breath.chest : 0,
        depth: Number.isFinite(f.breath.depth) ? f.breath.depth : 0,
        beat: Number.isFinite(f.breath.beat) ? f.breath.beat : 0,
      },
    };
  };

  const MAX_FACE_TICK = 360_000;
  const drawAt = (world: Readonly<FaceWorld>, tick: number, o: DrawOptions = {}): Shown => {
    if (disposed) return DISPOSED_SHOWN;
    const safeTick = Number.isFinite(tick) ? Math.max(-1_000_000, Math.min(1_000_000, tick)) : 0;
    const faceTick = Math.max(0, Math.min(MAX_FACE_TICK, safeTick));
    const safeWorld = sanitizeWorld(world);
    const s = safeWorld.men.Sal;
    const order: string[] = [];
    const play =
      o.play ??
      (typeof window !== "undefined"
        ? (window as unknown as { __salBenchPlay?: { name: string; step: number } }).__salBenchPlay
        : undefined);
    const now: Now = play ? { name: play.name, step: Number.isFinite(play.step) ? play.step : 0, as: "PLAYS" } : performanceAt(s, safeTick, k, names);
    // 0. The cigar. Into a hand it is taken at the pose of the step the record names, with the head as the
    // performance leaves it and the cigar at its rest place: so where it sits in the hand does not hang on
    // which frames were drawn before.
    const own = head.own;
    const want = own ? cigarWanted(now) : "head";
    if (own && want !== (own.heldBy ?? "head")) {
      if (want === "head") moveOwnThing(body, head, "head");
      else {
        if (own.heldBy !== null) moveOwnThing(body, head, "head");
        own.node.position.set(own.rest[0], own.rest[1], own.rest[2]);
        own.node.quaternion.copy(own.restTurn);
        own.node.scale.copy(own.restSize);
        pose(now.name, cigar[now.name]!.out);
        root.updateMatrixWorld(true);
        moveOwnThing(body, head, want);
      }
      order.push(`cigar to ${want}`);
    }
    // How much of the lips' ride the cigar keeps in his hand on this frame (RIDE_IN_HAND), and the hand's
    // place for it: both from the performance's step alone.
    const riding = own && want !== "head" && now.as === "PLAYS" ? rideWeight(now.step, cigar[now.name]) : 0;
    // (worked out here, before the action's pose is written: the first call for a performance poses the bones)
    const inHandNow = own && want !== "head" && now.as === "PLAYS" && cigar[now.name] ? cigarInHand(now.name) : null;
    const handHome = riding > 0 && inHandNow ? _h.copy(inHandNow).multiply(_n.compose(_p0.set(own!.rest[0], own!.rest[1], own!.rest[2]), own!.restTurn, own!.restSize).invert()) : null;
    // Build stateless transition chain from `s.befores` / `s.before` when transitioning between clips or mid-clip cuts.
    // Pure function of `(world.men.Sal, tick)`: changes only on puppet steps, zero cross-frame state.
    const blendChain: { pose: Now; weight: number }[] = [];
    let blendBase: Now | null = null;
    let cigarGlide: { hand: "L" | "R"; mat: THREE.Matrix4; weight: number } | null = null;
    if (!play) {
      const history = s.befores && s.befores.length > 0 ? s.befores : s.before ? [s.before] : [];
      if (history.length > 0) {
        let curNow = now;
        let curStart = s.actionSince;
        let curTick = safeTick;
        let carryWeight = 1;
        for (let hi = 0; hi < history.length; hi++) {
          if (!Number.isFinite(curStart) || !Number.isFinite(curTick)) break;
          const curCigar = cigar[curNow.name];
          const blendSteps =
            curNow.as === "PLAYS" && curCigar && clips.get(curNow.name)?.steps === curCigar.steps
              ? Math.min(TRANSITION_BLEND_STEPS, Math.max(1, curCigar.out - 1))
              : TRANSITION_BLEND_STEPS;
          const elapsed = Math.floor((curTick - curStart) / k);
          if (!Number.isFinite(elapsed) || elapsed < 0 || elapsed >= blendSteps) break;
          const prev = beforeNowAt(history[hi]!, curStart - k);
          if (posesMatch(prev, { name: curNow.name, step: 0, as: curNow.as })) break;
          const weight = smoothstep01((elapsed + 1) / (blendSteps + 1));
          carryWeight *= 1 - weight;
          blendChain.push({ pose: curNow, weight });
          blendBase = prev;
          if (!cigarGlide && own && want === "head") {
            const prevHand = cigarWanted(prev);
            if (prevHand !== "head" && cigar[prev.name]) {
              cigarGlide = { hand: prevHand, mat: cigarInHand(prev.name), weight: 1 - carryWeight };
            }
          }
          curNow = prev;
          curTick = curStart - k;
          curStart = history[hi]!.since;
        }
      }
    }
    // 1. The action writes every bone (with smooth transition blending across clip boundaries / mid-clip cuts).
    if (blendBase && blendChain.length > 0) {
      poseRaw(blendBase.name, blendBase.step);
      for (let bi = blendChain.length - 1; bi >= 0; bi--) {
        const seg = blendChain[bi]!;
        for (let i = 0; i < bones.length; i++) {
          const o = bones[i]!;
          fromPos[i]!.copy(o.position);
          fromQuat[i]!.copy(o.quaternion);
          fromScale[i]!.copy(o.scale);
        }
        poseRaw(seg.pose.name, seg.pose.step);
        const w = seg.weight;
        for (let i = 0; i < bones.length; i++) {
          const o = bones[i]!;
          o.position.lerpVectors(fromPos[i]!, o.position, w);
          _q0.copy(o.quaternion);
          o.quaternion.slerpQuaternions(fromQuat[i]!, _q0, w);
          o.scale.lerpVectors(fromScale[i]!, o.scale, w);
        }
      }
      wristGuard.apply();
      liftBlendClearance();
    } else {
      pose(now.name, now.step);
    }
    root.updateMatrixWorld(true);
    order.push("action");
    // 2. The face. The seat is his own, at this tick, before any look: the point between his eyes, and the way
    // the bone `head` faces and its up as the action left them.
    let face = o.face;
    if (!face) {
      const eyeL = head.eyes.left;
      const eyeR = head.eyes.right;
      if (eyeL && eyeR) _v.copy(eyeL.getWorldPosition(_a)).add(eyeR.getWorldPosition(_b)).multiplyScalar(0.5);
      else head.root.getWorldPosition(_v);
      body.head.getWorldQuaternion(_now);
      root.getWorldQuaternion(_man);
      // the action's own turn of the head, in the room: where the bone stands now over where it stands at rest
      _want.copy(_man).multiply(headRest).invert().premultiply(_now).multiply(_man);
      const forward = _a.set(0, 0, 1).applyQuaternion(_want);
      const up = _b.set(0, 1, 0).applyQuaternion(_want);
      const told = poseOf(s, safeTick, safeWorld.seed, SAL, c);
      const puff = Math.max(told.puff, builtPuffAt(now));
      face = faceAt({
        man: "Sal",
        world: safeWorld,
        tick: faceTick,
        config: c,
        performance: options.lines?.get(s.lineId) ?? null,
        lastPerformance: options.lines?.get(s.lastLineId) ?? null,
        seat: { eyes: [_v.x, _v.y, _v.z], forward: [forward.x, forward.y, forward.z], up: [up.x, up.y, up.z] },
        body: { puff, smile: told.smile, brow: told.brow },
        stepped: man.stepped,
        head: head.numbers,
      });
    }
    face = sanitizeFace(face);
    // Flare the cigar's glowing red ember during puff draws; restore rest glow otherwise.
    const emberPuff = Math.max(0, Math.min(1, Math.max(builtPuffAt(now), Math.min(1, (face.shapes.mouthPucker ?? 0) * 2))));
    for (const e of embers) {
      e.mat.emissive.copy(e.baseColor).lerp(EMBER_HOT, emberPuff);
      e.mat.emissiveIntensity = e.baseIntensity + 8.0 * emberPuff;
    }
    order.push("faceAt");
    // The look held still round the cigar's take (LOOK_STILL): by this step of this performance alone.
    const look = now.as === "PLAYS" && clips.get(now.name)?.steps === cigar[now.name]?.steps ? lookWeight(now.step, cigar[now.name]) : 1;
    if (look < 1) {
      const from: Face = face;
      const lim = head.numbers.eyeTurnDegrees;
      const use = c.faces.live.eyeUse;
      const rad = Math.PI / 180;
      const eye = (e: { yaw: number; pitch: number }, left: boolean): { yaw: number; pitch: number } => {
        const yaw = e.yaw + (1 - look) * from.head.yaw;
        const top = ((left ? yaw > 0 : yaw < 0) ? lim.out : lim.in) * rad * use;
        return { yaw: Math.max(-top, Math.min(top, yaw)), pitch: Math.max(-lim.up * rad * use, Math.min(lim.down * rad * use, e.pitch + (1 - look) * from.head.pitch)) };
      };
      face = {
        ...from,
        eyes: { left: eye(from.eyes.left, true), right: eye(from.eyes.right, false) },
        head: { yaw: from.head.yaw * look, pitch: from.head.pitch * look, roll: from.head.roll * look },
      };
    }
    // 3 and 4.
    applyFace(head, face);
    if (own && own.heldBy === null) {
      if (!own.rideM) own.node.position.set(own.rest[0], own.rest[1], own.rest[2]);
      own.node.quaternion.copy(own.restTurn);
      own.node.scale.copy(own.restSize);
    }
    order.push("applyFace");
    // In his hand near the take and the return: the rest place plus this frame's ride, by the weight.
    if (handHome && own && own.rideM && own.heldBy !== null) {
      const at = rideOf(own.rest, own.rideM, face.shapes);
      _p0.set(own.rest[0] + (at[0] - own.rest[0]) * riding, own.rest[1] + (at[1] - own.rest[1]) * riding, own.rest[2] + (at[2] - own.rest[2]) * riding);
      handHome.multiply(_n.compose(_p0, own.restTurn, own.restSize)).decompose(own.node.position, own.node.quaternion, own.node.scale);
    } else if (inHandNow && own && own.heldBy !== null) {
      // In his hand away from them: where the take puts it, by the two files alone.
      inHandNow.decompose(own.node.position, own.node.quaternion, own.node.scale);
    }
    applyBody(body, face);
    order.push("applyBody");
    // 5. The scene's two: the shoulders and the chest, on top, from this frame's pose alone.
    yawOnTop(chest, face.shoulders.yaw);
    order.push("shoulders");
    riseOnTop(chest, BREATH_M * Math.max(-2, Math.min(2, face.breath.chest * face.breath.depth)));
    order.push("breath");
    root.updateMatrixWorld(true);
    // Smooth cigar hand-to-mouth return glide when a hand-held cigar clip is cut mid-action.
    if (cigarGlide && own && own.heldBy === null) {
      _m1.copy(body.holds[cigarGlide.hand].matrixWorld).multiply(cigarGlide.mat);
      _m1.decompose(_p0, _q0, _s0);
      own.node.matrixWorld.decompose(_p1, _q1, _s1);
      _p0.lerp(_p1, cigarGlide.weight);
      _q0.slerp(_q1, cigarGlide.weight);
      _s0.lerp(_s1, cigarGlide.weight);
      _m1.compose(_p0, _q0, _s0);
      _m2.copy(own.home.matrixWorld).invert().multiply(_m1);
      _m2.decompose(own.node.position, own.node.quaternion, own.node.scale);
      own.node.updateMatrixWorld(true);
    }
    return { now, face, cigar: want, look, order };
  };

  const collectMaterialTextures = (m: THREE.Material, out: Set<THREE.Texture>): void => {
    for (const value of Object.values(m as unknown as Record<string, unknown>)) {
      if (value instanceof THREE.Texture && !value.name.startsWith("world.layer.")) {
        out.add(value);
      }
    }
    const uniforms = (m as unknown as { uniforms?: Record<string, { value?: unknown }> }).uniforms;
    if (uniforms && typeof uniforms === "object") {
      for (const u of Object.values(uniforms)) {
        const val = u?.value;
        if (val instanceof THREE.Texture && !val.name.startsWith("world.layer.")) {
          out.add(val);
        } else if (Array.isArray(val)) {
          for (const item of val) {
            if (item instanceof THREE.Texture && !item.name.startsWith("world.layer.")) {
              out.add(item);
            }
          }
        }
      }
    }
  };
  const dispose = (): void => {
    if (disposed) return;
    disposed = true;
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    const textures = new Set<THREE.Texture>();
    const skeletons = new Set<THREE.Skeleton>();
    root.traverse((o) => {
      const skel = (o as THREE.SkinnedMesh).skeleton;
      if ((o as THREE.SkinnedMesh).isSkinnedMesh && skel instanceof THREE.Skeleton) {
        skeletons.add(skel);
      }
      const geom = (o as { geometry?: unknown }).geometry;
      if (geom instanceof THREE.BufferGeometry) geometries.add(geom);
      const rawMat = (o as { material?: unknown }).material;
      if (!rawMat) return;
      const mats = Array.isArray(rawMat) ? rawMat : [rawMat];
      for (const m of mats) {
        if (!(m instanceof THREE.Material)) continue;
        materials.add(m);
        collectMaterialTextures(m, textures);
      }
    });
    for (const s of skeletons) s.dispose();
    for (const g of geometries) g.dispose();
    for (const t of textures) t.dispose();
    for (const m of materials) m.dispose();
    inHand.clear();
    embers.length = 0;
    root.parent?.remove(root);
  };

  const man: BuiltSal = { root, body, head, names, clips, bones, cigar, stepped: options.stepped !== false, drawAt, pose, dispose };
  return man;
};

/** Puts him on his seat in the room: the body's file has his hips over 0, 0, the floor at y 0, and he faces +z. */
export const seatSal = (man: Pick<BuiltSal, "root">, c: ShowcaseConfig): void => {
  const fr = frameOf("Sal", c);
  man.root.position.set(fr.seat[0], fr.seat[1], fr.seat[2]);
  man.root.rotation.set(0, Math.atan2(fr.f[0], fr.f[2]), 0);
  man.root.updateMatrixWorld(true);
};
