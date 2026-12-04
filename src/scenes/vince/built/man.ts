// THE BUILT VINCE BODY, POSED FOR ONE TICK (Phase 4: body, skeleton, seated/table actions, and clay stand-in head
// on `vince_head_mount`; finished head & face shapes wait for Brandon's answer at stop 1 per kit/08-BUILD-ORDER.md).
// three.js and no drawing: both browser and Node tests run it.
import * as THREE from "three";
import { clockNumbers, type ShowcaseConfig, type Tier } from "../../../core/config";
import type { World } from "../../../core/world";
import { bodyOf, type Body } from "../../../faces/body";
import { VINCE } from "../character";
import { attachVinceProps, type VinceSeatProps } from "../puppet/props";
import { frameOf } from "../../sal/puppet/pose";
import { performanceAt, type Now } from "./played";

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
  /** The tier drawn. Given as "rough", his glass is made without three.js `transmission` (puppet/props.ts). */
  tier?: Tier;
}

export interface DrawOptions {
  /** For a bench or test: play this performance at this step, whatever world.men.Vince says. */
  play?: { name: string; step: number };
}

export interface Shown {
  now: Now;
  /** What was done, in the order it was done: the tests read it. */
  order: string[];
}

export interface BuiltVince {
  /** Everything of his hangs under this; place it in the room with `seatVince`. */
  root: THREE.Group;
  /** The faces/body contract handles: neck, head, vince_head_mount, vince_hold_L, vince_hold_R. */
  body: Body;
  /** Clean clay stand-in head mesh mounted until stop 1 (can be hidden when finished head mounts on `body.mount`). */
  standinHead: THREE.Object3D;
  /** Seat-side table props (card fan in left hand, whiskey glass on table / in right hand during sip). */
  props: VinceSeatProps;
  /** Every performance name of the body's file. */
  names: ReadonlySet<string>;
  clips: ReadonlyMap<string, Clip>;
  /** The bones the performance writes: every bone of the body's file. */
  bones: readonly THREE.Object3D[];
  drawAt(world: Readonly<World>, tick: number, options?: DrawOptions): Shown;
  /** Apply one performance's STEP pose to every bone from rest. */
  pose(name: string, step: number): void;
  /** Disposes every geometry and material under root. */
  dispose(): void;
}

const _man = new THREE.Quaternion();
const _parent = new THREE.Quaternion();
const _v = new THREE.Vector3();
const _a = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);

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
  const props = attachVinceProps(root, body, c, options.tier);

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

  const drawAt = (world: Readonly<World>, tick: number, o: DrawOptions = {}): Shown => {
    const s = world.men.Vince;
    const order: string[] = [];
    const now: Now = o.play ? { name: o.play.name, step: o.play.step, as: "PLAYS" } : performanceAt(s, tick, k, names);

    // 1. Apply action pose cleanly from rest to every bone.
    pose(now.name, now.step);
    root.updateMatrixWorld(true);
    order.push("action");

    // 2. Deterministic stepped chest breath on top (pure function of tick & Vince's idle period).
    const stepTick = Math.floor(tick / k) * k;
    const tSec = stepTick / clock.tickHz;
    const breathPhase = Math.sin((2 * Math.PI * tSec) / VINCE.idle.breathSeconds);
    riseOnTop(chest, BREATH_M * breathPhase);
    order.push("breath");

    // 3. Seat-side table props (card fan in left hand, whiskey glass on felt / lifted during sip).
    const holdingCards = world.game?.view ? world.game.view.stillIn.includes("Vince") : true;
    props.update(now.name, now.step, holdingCards);
    order.push("props");

    root.updateMatrixWorld(true);
    return { now, order };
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

  return { root, body, standinHead, props, names, clips, bones, drawAt, pose, dispose };
};

/** Places Vince on his seat in the room: hips over (0, 0), floor at y = 0, facing +z in local GLB space. */
export const seatVince = (man: Pick<BuiltVince, "root">, c: ShowcaseConfig): void => {
  const fr = frameOf("Vince", c);
  man.root.position.set(fr.seat[0], fr.seat[1], fr.seat[2]);
  man.root.rotation.set(0, Math.atan2(fr.f[0], fr.f[2]), 0);
  man.root.updateMatrixWorld(true);
};
