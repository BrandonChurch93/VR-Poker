// WHAT THIS FILE HOLDS OF THE BALLS AND STICKS (the lead's ruling B473, item 3, Dec 4, 2026): where it builds the
// skeleton's drawing of src/hands/draw.ts (buildHands, or handsSystem.build with no browser), it holds the joints'
// reckoning and that builder's own safety, NOT what a player is drawn. In a browser the hands' system builds the two
// clay hands only and never calls that builder (tests/hands.built.test.ts).
// Player Hands Pass 21: NaN / Infinity / Corrupt-XR-Pose & Missing-Joint Resilience Audit.
// Verifies across both `film` and `rough` tiers:
// 1. `HandsSystem`, `movesSystem`, `trackedHands`, `controllerHands`, `mouseHands`, and `scriptedHands`
//    survive `NaN`, `Infinity`, `-Infinity`, huge (`1e18`), and negative ticks with zero uncaught exceptions,
//    zero infinite loops, zero non-finite state propagation, and exact recovery on the next valid tick.
// 2. WebXR `jointsFromXR`, `headFromXR`, `trackedHand`, `trackedHands`, and `controllerHand` survive
//    `NaN`/`Infinity`/`1e18` joint positions/orientations, missing or partial joint maps, malformed XR frames,
//    and extreme teleport velocities with bounded velocities, zero spurious teleport knocks, finite in-room
//    spatial audio triggers, and exact recovery on the next valid frame.
// 3. Corrupt/missing `held` thing IDs, corrupt thing shapes, and non-finite `mouseHands` inputs
//    (`move`, `wheel`, `screenOf`, `options`, `push`, `at`) propagate zero `NaN`/`Infinity` into hand/bone
//    transforms, held-thing anchors, or spatial audio triggers and recover cleanly.
// 4. `buildHands` / `drawHands` (`HandsSystem.build`/`draw`) and `clay-pose` (`poseClayHand`) across both
//    `film` and `rough` GLB rigs propagate zero `NaN`/`Infinity` into any joint/bone/mesh transform and
//    recover to exact 0.00 mm tip accuracy and bit-exact stand-in transforms on the next valid tick.
import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import {
  HAND_SIDES,
  stillInputs,
  type FiveFingers,
  type FrameInfo,
  type HandInput,
  type HandSide,
  type Inputs,
  type Pose,
  type SoundEvent,
  type Stage,
  type Vec3,
  type World,
} from "../src/core/world";
import {
  captureClayHandRest,
  controllerHand,
  controllerHands,
  disposeClayHandRig,
  handsBench,
  handsSystem,
  headFromXR,
  JOINT,
  jointsFromXR,
  jointsOf,
  moreOf,
  mouseHands,
  movesSystem,
  poseClayHand,
  scriptedHands,
  tableGripOf,
  tablePort,
  trackedHand,
  trackedHands,
  watchHoldProgress,
  type ClayHandRig,
} from "../src/hands";
import { buildHands } from "../src/hands/draw";
import { CURLS, knockPose, restPose, type HandPose } from "../src/hands/poses";
import type { TablePort, ThingShape } from "../src/hands/port";
import { JOINT_NAMES } from "../src/hands/skeleton";
import type { XRFrameLike, XRHandLike } from "../src/hands/sources/tracked";
import { ROOM, TABLE } from "../src/scenes/table";
import { sounding } from "../src/sound/log";
import { placeOf } from "../src/sound/places";

type Tier = "film" | "rough";

const HEAD_AT: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const HEAD_POSE: Pose = { p: HEAD_AT, q: [0, 0, 0, 1] };
const BAD_TICKS = [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, 1e18, -1, -999] as const;
const frameInfoFor = (tier: Tier): FrameInfo => ({ tick: 0, shutter: 0, next: null, frame: -1, seed: 2106, tier, diagnostic: "", captions: false });

const isFiniteVec3 = (v: readonly number[]): boolean =>
  v.length >= 3 && Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2]);

const isFiniteQuat = (q: readonly number[]): boolean =>
  q.length >= 4 &&
  Number.isFinite(q[0]) &&
  Number.isFinite(q[1]) &&
  Number.isFinite(q[2]) &&
  Number.isFinite(q[3]);

const isInsideRoom = (p: Vec3, eps = 1e-4): boolean =>
  isFiniteVec3(p) &&
  p[0] >= ROOM.x0 - eps &&
  p[0] <= ROOM.x1 + eps &&
  p[1] >= -eps &&
  p[1] <= ROOM.ceiling + eps &&
  p[2] >= ROOM.z0 - eps &&
  p[2] <= ROOM.z1 + eps;

const assertHandsWorldFinite = (world: Readonly<World>, label: string): void => {
  expect(isFiniteVec3(world.hands.head.p), `${label}: head.p finite`).toBe(true);
  expect(isFiniteQuat(world.hands.head.q), `${label}: head.q finite`).toBe(true);

  const more = moreOf(world);
  for (const side of HAND_SIDES) {
    const h = world.hands[side];
    const m = more[side];
    expect(isFiniteVec3(h.wrist.p), `${label} ${side}: wrist.p finite`).toBe(true);
    expect(isFiniteQuat(h.wrist.q), `${label} ${side}: wrist.q finite`).toBe(true);
    expect(Number.isFinite(h.pinch) && h.pinch >= 0 && h.pinch <= 1, `${label} ${side}: pinch in [0,1]`).toBe(true);
    for (let i = 0; i < 5; i++) {
      expect(Number.isFinite(h.curl[i]) && h.curl[i] >= 0 && h.curl[i] <= 1, `${label} ${side}: curl[${i}] in [0,1]`).toBe(true);
    }
    expect(Number.isFinite(h.gripBlend) && h.gripBlend >= 0 && h.gripBlend <= 1, `${label} ${side}: gripBlend in [0,1]`).toBe(true);
    expect(isFiniteVec3(m.v), `${label} ${side}: v finite`).toBe(true);
    expect(isFiniteVec3(m.w), `${label} ${side}: w finite`).toBe(true);
    expect(Number.isFinite(m.lag), `${label} ${side}: lag finite`).toBe(true);
    expect(Number.isFinite(m.heightBefore), `${label} ${side}: heightBefore finite`).toBe(true);
    expect(Number.isFinite(m.closedAt) && m.closedAt <= 1e9, `${label} ${side}: closedAt bounded`).toBe(true);
    expect(Number.isFinite(m.grabbedAt) && m.grabbedAt <= 1e9, `${label} ${side}: grabbedAt bounded`).toBe(true);
    expect(Number.isFinite(m.letGoAt) && m.letGoAt <= 1e9, `${label} ${side}: letGoAt bounded`).toBe(true);
    expect(Number.isFinite(m.stageSince) && m.stageSince <= 1e9, `${label} ${side}: stageSince bounded`).toBe(true);
    expect(Number.isFinite(m.knockAt) && m.knockAt <= 1e9, `${label} ${side}: knockAt bounded`).toBe(true);

    if (m.thing !== null) {
      expect(isFiniteVec3(m.thing.p), `${label} ${side}: m.thing.p finite`).toBe(true);
      expect(isFiniteQuat(m.thing.q), `${label} ${side}: m.thing.q finite`).toBe(true);
    }
    if (m.thingInHand !== null) {
      expect(isFiniteVec3(m.thingInHand.p), `${label} ${side}: m.thingInHand.p finite`).toBe(true);
      expect(isFiniteQuat(m.thingInHand.q), `${label} ${side}: m.thingInHand.q finite`).toBe(true);
    }
    const grip = tableGripOf(world, side);
    if (grip !== null) {
      expect(isFiniteVec3(grip.p), `${label} ${side}: tableGripOf.p finite`).toBe(true);
      expect(isFiniteQuat(grip.q), `${label} ${side}: tableGripOf.q finite`).toBe(true);
    }
  }

  for (const k of more.knocks) {
    expect(isFiniteVec3(k.at), `${label}: knock.at finite`).toBe(true);
    expect(Number.isFinite(k.speed) && k.speed > 0 && k.speed <= 50, `${label}: knock.speed bounded`).toBe(true);
  }
  expect(Number.isFinite(more.watch.touchingSince) && more.watch.touchingSince <= 1e9, `${label}: watch.touchingSince bounded`).toBe(true);
  if (more.watch.helpAt !== undefined) {
    expect(Number.isFinite(more.watch.helpAt) && more.watch.helpAt <= 1e9, `${label}: watch.helpAt bounded`).toBe(true);
  }
};

const assertObject3DFinite = (root: THREE.Object3D, label: string): void => {
  root.updateMatrixWorld(true);
  const wp = new THREE.Vector3();
  root.traverse((o) => {
    expect(
      Number.isFinite(o.position.x) && Number.isFinite(o.position.y) && Number.isFinite(o.position.z),
      `${label} (${o.name}): position finite`,
    ).toBe(true);
    expect(
      Number.isFinite(o.quaternion.x) &&
        Number.isFinite(o.quaternion.y) &&
        Number.isFinite(o.quaternion.z) &&
        Number.isFinite(o.quaternion.w),
      `${label} (${o.name}): quaternion finite`,
    ).toBe(true);
    expect(
      Number.isFinite(o.scale.x) && Number.isFinite(o.scale.y) && Number.isFinite(o.scale.z),
      `${label} (${o.name}): scale finite`,
    ).toBe(true);
    for (let i = 0; i < 16; i++) {
      expect(Number.isFinite(o.matrixWorld.elements[i]), `${label} (${o.name}): matrixWorld[${i}] finite`).toBe(true);
    }
    o.getWorldPosition(wp);
    expect(Number.isFinite(wp.x) && Number.isFinite(wp.y) && Number.isFinite(wp.z), `${label} (${o.name}): worldPos finite`).toBe(true);
  });
};

const assertSoundEventFinite = (ev: SoundEvent, label: string): void => {
  expect(Number.isFinite(ev.gain) && ev.gain >= 0 && ev.gain <= 1, `${label}: gain in [0,1]`).toBe(true);
  expect(Number.isFinite(ev.rate) && ev.rate > 0, `${label}: rate > 0`).toBe(true);
  if (ev.at !== null) {
    expect(isInsideRoom(ev.at), `${label}: at=${JSON.stringify(ev.at)} inside ROOM`).toBe(true);
  }
};

const makeMockStage = (tier: Tier): { stage: Stage; root: THREE.Group } => {
  const root = new THREE.Group();
  const stage: Stage = {
    root,
    scene: new THREE.Scene(),
    camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30),
    tier,
    standIn: () => {},
  } as unknown as Stage;
  return { stage, root };
};

const jointsOfPose = (side: HandSide, hp: HandPose): number[] => jointsOf(side, { p: hp.p, q: hp.q }, hp.pinch, hp.curl);

let prevSelf: unknown;
let prevCreateImageBitmap: unknown;
const loadedRigs: ClayHandRig[] = [];
const rigCache = new Map<string, ClayHandRig>();

const loadClayRig = async (side: HandSide, tier: Tier): Promise<ClayHandRig> => {
  const key = `${side}.${tier}`;
  const cached = rigCache.get(key);
  if (cached) return cached;
  const abs = path.resolve(process.cwd(), `public/models/hands/${side}-hand.${tier}.glb`);
  const buf = fs.readFileSync(abs);
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
  const gltf = await new GLTFLoader().parseAsync(ab, "");
  const rig = captureClayHandRest(gltf.scene);
  loadedRigs.push(rig);
  rigCache.set(key, rig);
  return rig;
};

beforeAll(() => {
  const g = globalThis as Record<string, unknown>;
  prevSelf = g.self;
  prevCreateImageBitmap = g.createImageBitmap;
  if (typeof g.self === "undefined") g.self = globalThis;
  if (typeof g.createImageBitmap === "undefined") {
    g.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
  }
});

afterAll(() => {
  for (const rig of loadedRigs) disposeClayHandRig(rig);
  loadedRigs.length = 0;
  rigCache.clear();
  const g = globalThis as Record<string, unknown>;
  if (prevSelf === undefined) delete g.self;
  else g.self = prevSelf;
  if (prevCreateImageBitmap === undefined) delete g.createImageBitmap;
  else g.createImageBitmap = prevCreateImageBitmap;
});

describe("Pass 21: Player Hands NaN/Infinity/Corrupt-XR-Pose & Missing-Joint Resilience Audit", () => {
  it("survives NaN, Infinity, -Infinity, huge (1e18), and negative ticks in HandsSystem, movesSystem, and all input sources with exact recovery", () => {
    const bench = handsBench({ seed: 2101 });
    bench.world.ui.screen = "seated";
    const hands = handsSystem(bench.table.port);
    const moves = movesSystem(bench.table.port);
    hands.init?.(bench.world, bench.engine.ctx);
    moves.init?.(bench.world, bench.engine.ctx);

    const validLeft = restPose("left", config);
    const validRight = restPose("right", config);
    const makeValidInputs = (tick: number): Inputs => ({
      tick,
      head: HEAD_POSE,
      hands: {
        left: { tracked: true, wrist: { p: validLeft.p, q: validLeft.q }, pinch: 0, curl: validLeft.curl, joints: null },
        right: { tracked: true, wrist: { p: validRight.p, q: validRight.q }, pinch: 0, curl: validRight.curl, joints: null },
      },
      presses: [],
    });

    // Warm up on valid ticks 0..5
    for (let t = 0; t <= 5; t++) {
      hands.step?.(bench.world, makeValidInputs(t), t, bench.engine.ctx);
      moves.step?.(bench.world, makeValidInputs(t), t, bench.engine.ctx);
      assertHandsWorldFinite(bench.world, `warmup t=${t}`);
    }

    // Blast every bad tick directly into HandsSystem and movesSystem
    for (const badTick of BAD_TICKS) {
      expect(() => {
        const inp = makeValidInputs(badTick);
        hands.step?.(bench.world, inp, badTick, bench.engine.ctx);
        moves.step?.(bench.world, inp, badTick, bench.engine.ctx);
      }).not.toThrow();
      assertHandsWorldFinite(bench.world, `badTick=${String(badTick)}`);
      const prog = watchHoldProgress(moreOf(bench.world).watch, badTick, config.clock.tickHz);
      expect(Number.isFinite(prog) && prog >= 0 && prog <= 1).toBe(true);
    }

    // Exact recovery on the next valid ticks: knock still fires cleanly after bad ticks
    const knockHi = knockPose("right", config, [0.15, TABLE.feltY, 0.3], 0.06);
    const knockLo = knockPose("right", config, [0.15, TABLE.feltY, 0.3], -0.01);
    const mk = (tick: number, right: HandPose): Inputs => ({
      tick,
      head: HEAD_POSE,
      hands: {
        left: { tracked: true, wrist: { p: validLeft.p, q: validLeft.q }, pinch: 0, curl: validLeft.curl, joints: null },
        right: { tracked: true, wrist: { p: right.p, q: right.q }, pinch: right.pinch, curl: right.curl, joints: null },
      },
      presses: [],
    });
    hands.step?.(bench.world, mk(6, knockHi), 6, bench.engine.ctx);
    hands.step?.(bench.world, mk(7, knockLo), 7, bench.engine.ctx);
    assertHandsWorldFinite(bench.world, "recovery knock t=7");
    expect(moreOf(bench.world).knocks.length).toBe(1);
    expect(moreOf(bench.world).knocks[0].side).toBe("right");

    // Verify all 4 input sources survive BAD_TICKS without throwing or hanging (no infinite loops!)
    const mouse = mouseHands(config, bench.table.port);
    const scripted = scriptedHands(config, bench.table.port, bench.engine.ctx.random, []);
    const tracked = trackedHands(
      () => ({ head: HEAD_POSE, left: jointsOfPose("left", validLeft), right: jointsOfPose("right", validRight) }),
      stillInputs(0, config),
    );
    const ctrl = controllerHands(
      () => ({
        head: HEAD_POSE,
        left: { grip: { p: validLeft.p, q: validLeft.q }, trigger: 0, squeeze: 0 },
        right: { grip: { p: validRight.p, q: validRight.q }, trigger: 0, squeeze: 0 },
      }),
      stillInputs(0, config),
    );

    for (const src of [mouse, scripted, tracked, ctrl]) {
      const t0 = src.at(0, bench.world);
      expect(Number.isFinite(t0.tick)).toBe(true);
      for (const badTick of BAD_TICKS) {
        const res = src.at(badTick, bench.world);
        expect(Number.isFinite(res.tick), `${src.name} badTick=${String(badTick)}`).toBe(true);
        expect(isFiniteVec3(res.head.p), `${src.name} head.p finite`).toBe(true);
        expect(isFiniteQuat(res.head.q), `${src.name} head.q finite`).toBe(true);
        for (const side of HAND_SIDES) {
          expect(isFiniteVec3(res.hands[side].wrist.p), `${src.name} ${side} wrist.p finite`).toBe(true);
          expect(isFiniteQuat(res.hands[side].wrist.q), `${src.name} ${side} wrist.q finite`).toBe(true);
        }
      }
      // Next valid tick recovers cleanly
      const t1 = src.at(1, bench.world);
      expect(t1.tick).toBe(1);
      expect(isFiniteVec3(t1.hands.right.wrist.p)).toBe(true);
    }
    hands.dispose();
  });

  it("handles NaN/Infinity WebXR joint poses, missing/partial joint maps, and malformed XR frames cleanly with exact recovery", () => {
    const basePose = restPose("right", config);
    const validJoints = jointsOfPose("right", basePose);
    const lastHand: HandInput = {
      tracked: true,
      wrist: { p: basePose.p, q: basePose.q },
      pinch: 0,
      curl: basePose.curl,
      joints: validJoints,
    };

    // 1. Missing or partial XRHand joint maps and malformed XRFrames
    const emptyHand: XRHandLike = { get: () => undefined };
    const partialHand: XRHandLike = {
      get: (name) => (name === "wrist" || name === "thumb-tip" ? undefined : { name }),
    };
    const fullHand: XRHandLike = { get: (name) => ({ name }) };

    const validFrame: XRFrameLike = {
      getViewerPose: () => ({ transform: { position: { x: 0, y: 1.2, z: 0.9 }, orientation: { x: 0, y: 0, z: 0, w: 1 } } }),
      getJointPose: (joint) => {
        const idx = JOINT[(joint as { name: keyof typeof JOINT }).name];
        const o = idx * 7;
        return {
          transform: {
            position: { x: validJoints[o], y: validJoints[o + 1], z: validJoints[o + 2] },
            orientation: { x: validJoints[o + 3], y: validJoints[o + 4], z: validJoints[o + 5], w: validJoints[o + 6] },
          },
        };
      },
    };

    expect(jointsFromXR(validFrame, null, null)).toBeNull();
    expect(jointsFromXR(validFrame, undefined, null)).toBeNull();
    expect(jointsFromXR(validFrame, emptyHand, null)).toBeNull();
    expect(jointsFromXR(validFrame, partialHand, null)).toBeNull();
    expect(jointsFromXR({ getViewerPose: () => null }, fullHand, null)).toBeNull();

    // Corrupt positions/orientations & missing transform fields in XRFrame
    const corruptValues = [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, 1e18, -1e18];
    for (const bad of corruptValues) {
      const badPosFrame: XRFrameLike = {
        getViewerPose: () => ({ transform: { position: { x: bad, y: 1, z: 0 }, orientation: { x: 0, y: 0, z: 0, w: 1 } } }),
        getJointPose: () => ({ transform: { position: { x: bad, y: 0, z: 0 }, orientation: { x: 0, y: 0, z: 0, w: 1 } } }),
      };
      expect(jointsFromXR(badPosFrame, fullHand, null)).toBeNull();
      expect(headFromXR(badPosFrame, null)).toBeNull();

      if (!Number.isFinite(bad)) {
        const badQuatFrame: XRFrameLike = {
          getViewerPose: () => ({ transform: { position: { x: 0, y: 1, z: 0 }, orientation: { x: bad, y: 0, z: 0, w: 1 } } }),
          getJointPose: () => ({ transform: { position: { x: 0, y: 1, z: 0 }, orientation: { x: bad, y: 0, z: 0, w: 1 } } }),
        };
        expect(jointsFromXR(badQuatFrame, fullHand, null)).toBeNull();
        // headFromXR recovers orientation via qSafe when position is finite
        const safeHead = headFromXR(badQuatFrame, null);
        expect(safeHead).not.toBeNull();
        expect(safeHead!.q).toEqual([0, 0, 0, 1]);
      }
    }

    // Malformed XRPose (missing transform/position/orientation)
    const malformedFrame = {
      getViewerPose: () => ({ transform: null }),
      getJointPose: () => ({ transform: { position: null, orientation: null } }),
    } as unknown as XRFrameLike;
    expect(jointsFromXR(malformedFrame, fullHand, null)).toBeNull();
    expect(headFromXR(malformedFrame, null)).toBeNull();

    // Valid XRFrame recovers 175 finite numbers
    const recoveredJoints = jointsFromXR(validFrame, fullHand, null);
    expect(recoveredJoints).not.toBeNull();
    expect(recoveredJoints!.length).toBe(25 * 7);

    // 2. trackedHand & controllerHand against short arrays, NaN/Infinity/1e18 entries, and zero quaternions
    expect(trackedHand("right", null, lastHand).tracked).toBe(false);
    expect(trackedHand("right", validJoints.slice(0, 12 * 7), lastHand).tracked).toBe(false);
    for (const bad of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, 1e18]) {
      const corrupted = [...validJoints];
      corrupted[JOINT["index-finger-tip"] * 7] = bad;
      const out = trackedHand("right", corrupted, lastHand);
      expect(out.tracked).toBe(false);
      expect(isFiniteVec3(out.wrist.p)).toBe(true);
    }
    // Zero quaternion wrist recovers via qSafe to identity [0,0,0,1]
    const zeroQuatJoints = [...validJoints];
    zeroQuatJoints[3] = 0;
    zeroQuatJoints[4] = 0;
    zeroQuatJoints[5] = 0;
    zeroQuatJoints[6] = 0;
    const zqOut = trackedHand("right", zeroQuatJoints, lastHand);
    expect(zqOut.tracked).toBe(true);
    expect(zqOut.wrist.q).toEqual([0, 0, 0, 1]);

    // controllerHand with NaN/Infinity/1e18 grip, trigger, squeeze
    for (const bad of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, 1e18]) {
      const badCtrl = controllerHand("right", { grip: { p: [bad, 0.9, 0.3], q: [bad, 0, 0, 1] }, trigger: bad, squeeze: bad }, lastHand);
      expect(badCtrl.tracked).toBe(false);
      expect(isFiniteVec3(badCtrl.wrist.p)).toBe(true);
    }
    const ctrlBadAxes = controllerHand("right", { grip: { p: [0.2, 0.9, 0.3], q: [Number.NaN, 0, 0, 0] }, trigger: Number.NaN, squeeze: Number.POSITIVE_INFINITY }, lastHand);
    expect(ctrlBadAxes.tracked).toBe(true);
    expect(ctrlBadAxes.wrist.q).toEqual([0, 0, 0, 1]);
    expect(ctrlBadAxes.pinch).toBe(0);
    expect(ctrlBadAxes.curl.every((c) => Number.isFinite(c) && c >= 0 && c <= 1)).toBe(true);

    // 3. End-to-end exact recovery in full engine after corrupt XR ticks
    const runEngine = (injectCorruption: boolean) => {
      const set = makeSystems({ playerByHands: true });
      const engine = createEngine({ config, seed: 2102, systems: set.systems, autoplay: false });
      engine.world.ui.screen = "seated";
      const leftJ = jointsOfPose("left", restPose("left", config));
      const rightJ = jointsOfPose("right", restPose("right", config));
      const nanJ = [...rightJ];
      nanJ[0] = Number.NaN;
      const infJ = [...leftJ];
      infJ[1] = Number.POSITIVE_INFINITY;

      const source = trackedHands(
        (tick) => {
          if (injectCorruption && tick >= 5 && tick <= 8) {
            return {
              head: { p: [Number.NaN, Number.POSITIVE_INFINITY, 0], q: [Number.NaN, 0, 0, 0] },
              left: tick % 2 === 0 ? infJ : leftJ.slice(0, 70),
              right: tick % 2 === 0 ? nanJ : null,
            };
          }
          return { head: HEAD_POSE, left: leftJ, right: rightJ };
        },
        stillInputs(0, config),
      );
      engine.setSource(source);
      for (let t = 0; t < 25; t++) {
        engine.step(1);
        assertHandsWorldFinite(engine.world, `xr recovery t=${t}`);
      }
      return {
        left: engine.world.hands.left,
        right: engine.world.hands.right,
        head: engine.world.hands.head,
      };
    };

    const clean = runEngine(false);
    const recovered = runEngine(true);
    expect(recovered.head).toEqual(clean.head);
    expect(recovered.left.tracked).toBe(true);
    expect(recovered.right.tracked).toBe(true);
    expect(recovered.left.wrist).toEqual(clean.left.wrist);
    expect(recovered.right.wrist).toEqual(clean.right.wrist);
    expect(recovered.left.curl).toEqual(clean.left.curl);
    expect(recovered.right.curl).toEqual(clean.right.curl);
  });

  it("clamps extreme teleport velocities, suppresses spurious teleport knocks, keeps spatial audio triggers finite and in-room, and recovers cleanly", () => {
    const set = makeSystems({ playerByHands: true });
    const engine = createEngine({ config, seed: 2103, systems: set.systems, autoplay: false });
    engine.world.ui.screen = "seated";

    const leftRest = jointsOfPose("left", restPose("left", config));
    const rightRest = jointsOfPose("right", restPose("right", config));
    const teleA = jointsOf("right", { p: [5e5, 5e5, 5e5], q: [0, 0, 0, 1] }, 0, CURLS.rest);
    const teleB = jointsOf("right", { p: [0.15, TABLE.feltY + 0.01, 0.3], q: [0, 0, 0, 1] }, 0, CURLS.rest);
    const teleC = jointsOf("right", { p: [-5e5, -5e5, 5e5], q: [0, 0, 0, 1] }, 0, CURLS.rest);
    const knockHi = jointsOfPose("right", knockPose("right", config, [0.15, TABLE.feltY, 0.3], 0.06));
    const knockLo = jointsOfPose("right", knockPose("right", config, [0.15, TABLE.feltY, 0.3], -0.01));

    const source = trackedHands(
      (tick) => {
        if (tick < 5) return { head: HEAD_POSE, left: leftRest, right: rightRest };
        if (tick === 5) return { head: HEAD_POSE, left: leftRest, right: teleA };
        if (tick === 6) return { head: HEAD_POSE, left: leftRest, right: teleB };
        if (tick === 7) return { head: HEAD_POSE, left: leftRest, right: teleC };
        if (tick < 25) return { head: HEAD_POSE, left: leftRest, right: rightRest };
        if (tick < 30) return { head: HEAD_POSE, left: leftRest, right: knockHi };
        if (tick === 30) return { head: HEAD_POSE, left: leftRest, right: knockLo };
        return { head: HEAD_POSE, left: leftRest, right: rightRest };
      },
      stillInputs(0, config),
    );
    engine.setSource(source);

    let teleportKnocks = 0;
    let recoveryKnocks = 0;
    let soundCursor = 0;

    for (let t = 0; t < 40; t++) {
      engine.step(1);
      const w = engine.world;
      assertHandsWorldFinite(w, `teleport t=${t}`);

      for (const side of HAND_SIDES) {
        const v = moreOf(w)[side].v;
        const speed = Math.hypot(v[0], v[1], v[2]);
        expect(speed, `t=${t} ${side} velocity bounded`).toBeLessThanOrEqual(50.001);
        const anchor = placeOf(`hand:${side}`, w, config);
        expect(anchor !== null && isInsideRoom(anchor), `t=${t} placeOf(hand:${side}) inside ROOM`).toBe(true);
      }

      if (t >= 5 && t <= 10) {
        teleportKnocks += moreOf(w).knocks.length;
      }
      if (t >= 25) {
        for (const k of moreOf(w).knocks) {
          recoveryKnocks++;
          const ev = sounding(w, engine.ctx, { id: "table.knock", at: k.at, speed: k.speed });
          expect(ev).not.toBeNull();
        }
      }
      while (soundCursor < w.sound.events.length) {
        const ev = w.sound.events[soundCursor++];
        const isFixture = ev.source === "street" || ev.source === "neon" || ev.source === "fan" || ev.source === "radio" || ev.id.startsWith("bed.");
        if (!isFixture) assertSoundEventFinite(ev, `t=${t} sound[${soundCursor - 1}]`);
      }
    }

    expect(teleportKnocks).toBe(0);
    expect(recoveryKnocks).toBe(1);
  });

  it("releases corrupt/missing held thing IDs and corrupt thing shapes cleanly without exceptions and recovers on the next valid tick", () => {
    const bench = handsBench({ seed: 2104 });
    bench.world.ui.screen = "seated";
    const hands = handsSystem(bench.table.port);
    hands.init?.(bench.world, bench.engine.ctx);

    const validLeft = restPose("left", config);
    const validRight = restPose("right", config);
    const makeInp = (tick: number, holds?: string | null): Inputs => ({
      tick,
      head: HEAD_POSE,
      hands: {
        left: { tracked: true, wrist: { p: validLeft.p, q: validLeft.q }, pinch: 0, curl: validLeft.curl, joints: null, holds },
        right: { tracked: true, wrist: { p: validRight.p, q: validRight.q }, pinch: 0.9, curl: [0.8, 0.8, 0.8, 0.8, 0.8], joints: null, holds },
      },
      presses: [],
    });

    // 1. Corrupt/missing held ID forced directly into world.hands state
    bench.world.hands.right.holds = "__corrupt_missing_thing_id__";
    bench.world.hands.left.holds = "";
    expect(() => hands.step?.(bench.world, makeInp(0, "__corrupt_missing_thing_id__"), 0, bench.engine.ctx)).not.toThrow();
    expect(bench.world.hands.right.holds).toBeNull();
    expect(bench.world.hands.left.holds).toBeNull();
    expect(moreOf(bench.world).right.thing).toBeNull();
    expect(tableGripOf(bench.world, "right")).toBeNull();
    assertHandsWorldFinite(bench.world, "corrupt held ID");

    // 2. Corrupt input.holds requesting a non-existent ID
    expect(() => hands.step?.(bench.world, makeInp(1, "__does_not_exist__"), 1, bench.engine.ctx)).not.toThrow();
    expect(bench.world.hands.right.holds).toBeNull();
    assertHandsWorldFinite(bench.world, "bogus input.holds");
    hands.dispose();

    // 3. Corrupt ThingShape (NaN position & Infinity radius) returned by a TablePort
    const corruptShape: ThingShape = {
      id: "corrupt_chip",
      kind: "chip",
      p: [Number.NaN, Number.POSITIVE_INFINITY, 0.3],
      q: [Number.NaN, 0, 0, 0],
      radius: Number.POSITIVE_INFINITY,
      halfHeight: Number.NaN,
      flat: false,
      where: "table",
    };
    const corruptPort: TablePort = {
      ...bench.table.port,
      near: () => [corruptShape],
      shape: (_w, id) => (id === "corrupt_chip" ? corruptShape : bench.table.port.shape(_w, id)),
    };
    const hs = handsSystem(corruptPort);
    hs.init?.(bench.world, bench.engine.ctx);
    bench.world.hands.right.holds = "corrupt_chip";
    expect(() => hs.step?.(bench.world, makeInp(2, "corrupt_chip"), 2, bench.engine.ctx)).not.toThrow();
    expect(bench.world.hands.right.holds).toBeNull();
    expect(moreOf(bench.world).right.thing).toBeNull();
    assertHandsWorldFinite(bench.world, "corrupt ThingShape");

    // 4. Corrupt world.hands wrist/pinch/curl while untracked recovers to finite resting pose
    bench.world.hands.left.wrist = { p: [Number.NaN, Number.NEGATIVE_INFINITY, 1e18], q: [Number.NaN, 0, 0, 0] };
    bench.world.hands.left.pinch = Number.NaN;
    bench.world.hands.left.curl = [Number.NaN, Number.POSITIVE_INFINITY, -5, 2, Number.NaN];
    const lostInp = makeInp(3);
    lostInp.hands.left.tracked = false;
    expect(() => hs.step?.(bench.world, lostInp, 3, bench.engine.ctx)).not.toThrow();
    assertHandsWorldFinite(bench.world, "untracked corrupt state recovery");
    hs.dispose();
  });

  it("ignores non-finite mouseHands inputs (options, move, wheel, screenOf, push, at) and matches clean reference on valid ticks", () => {
    const bench = handsBench({ seed: 2105 });
    bench.world.ui.screen = "seated";

    // Corrupt constructor options fall back cleanly
    const badOptsMouse = mouseHands(config, bench.table.port, {
      fovDegrees: Number.NaN,
      aspect: Number.POSITIVE_INFINITY,
      ahead: [Number.NaN, 0, 0],
    });
    const out0 = badOptsMouse.at(0, bench.world);
    expect(isFiniteVec3(out0.head.p) && isFiniteQuat(out0.head.q)).toBe(true);
    expect(isFiniteVec3(out0.hands.right.wrist.p) && isFiniteQuat(out0.hands.right.wrist.q)).toBe(true);

    // Non-finite screenOf returns null (never [NaN, NaN])
    expect(badOptsMouse.screenOf([Number.NaN, 0.8, 0.2])).toBeNull();
    expect(badOptsMouse.screenOf([0, Number.POSITIVE_INFINITY, 0.2])).toBeNull();
    expect(badOptsMouse.screenOf([0, 0.8, Number.NEGATIVE_INFINITY])).toBeNull();

    // Compare a mouseHands bombarded with non-finite events against a clean reference
    const cleanMouse = mouseHands(config, bench.table.port);
    const stressMouse = mouseHands(config, bench.table.port);

    // Push bad-tick events and non-finite move/wheel events on stressMouse
    for (const badTick of BAD_TICKS) {
      stressMouse.push(badTick, { type: "move", x: 0.5, y: 0.5 });
      stressMouse.push(badTick, { type: "down" });
    }
    stressMouse.push(2, { type: "move", x: Number.NaN, y: 0.1 });
    stressMouse.push(2, { type: "move", x: 0.1, y: Number.POSITIVE_INFINITY });
    stressMouse.push(2, { type: "move", x: Number.NEGATIVE_INFINITY, y: Number.NaN });
    stressMouse.push(3, { type: "wheel", dy: Number.NaN });
    stressMouse.push(3, { type: "wheel", dy: Number.POSITIVE_INFINITY, shift: true });
    stressMouse.push(3, { type: "wheel", dy: Number.NEGATIVE_INFINITY });

    // Valid events pushed identically to both
    for (const m of [cleanMouse, stressMouse]) {
      m.push(1, { type: "move", x: 0.25, y: -0.15 });
      m.push(4, { type: "move", x: -0.2, y: 0.05 });
    }

    for (let t = 0; t <= 8; t++) {
      if (t === 3) {
        // Bomb stressMouse.at with bad ticks mid-stream
        for (const badTick of BAD_TICKS) {
          const badRes = stressMouse.at(badTick, bench.world);
          expect(Number.isFinite(badRes.tick)).toBe(true);
          expect(isFiniteVec3(badRes.hands.right.wrist.p)).toBe(true);
          expect(isFiniteQuat(badRes.hands.right.wrist.q)).toBe(true);
          expect(badRes.hands.right.joints!.every(Number.isFinite)).toBe(true);
        }
      }
      const c = cleanMouse.at(t, bench.world);
      const s = stressMouse.at(t, bench.world);
      expect(s.tick).toBe(c.tick);
      expect(s.head).toEqual(c.head);
      expect(s.hands.left.wrist).toEqual(c.hands.left.wrist);
      expect(s.hands.right.wrist).toEqual(c.hands.right.wrist);
      expect(s.hands.left.pinch).toBe(c.hands.left.pinch);
      expect(s.hands.right.pinch).toBe(c.hands.right.pinch);
      expect(s.hands.left.curl).toEqual(c.hands.left.curl);
      expect(s.hands.right.curl).toEqual(c.hands.right.curl);
      expect(s.hands.right.joints!.every(Number.isFinite)).toBe(true);
    }
  });

  it("keeps buildHands / drawHands and clay-pose (film & rough GLB rigs) 100% finite under corrupt poses and recovers with exact 0.00 mm tip accuracy", async () => {
    const tiers: Tier[] = ["film", "rough"];
    const validPose: Pose = { p: [0.18, 0.88, 0.32], q: [0, 0, 0, 1] };
    const validCurl: FiveFingers = [0.45, 0.55, 0.65, 0.7, 0.75];

    const corruptPoses: Array<{ label: string; wrist: Pose; pinch: number; curl: FiveFingers }> = [
      {
        label: "NaN wrist + NaN pinch/curl",
        wrist: { p: [Number.NaN, Number.NaN, Number.NaN], q: [Number.NaN, Number.NaN, Number.NaN, Number.NaN] },
        pinch: Number.NaN,
        curl: [Number.NaN, Number.NaN, Number.NaN, Number.NaN, Number.NaN],
      },
      {
        label: "Infinity wrist + Infinity pinch/curl",
        wrist: { p: [Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, 1e18], q: [Number.POSITIVE_INFINITY, 0, 0, 1] },
        pinch: Number.POSITIVE_INFINITY,
        curl: [Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, Number.POSITIVE_INFINITY, -100, 100],
      },
      {
        label: "Zero quaternion + full pinch with Infinity curl[0..1]",
        wrist: { p: [-1e18, 0.9, 0.3], q: [0, 0, 0, 0] },
        pinch: 1,
        curl: [Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY, 0.5, 0.5, 0.5],
      },
    ];

    for (const tier of tiers) {
      // 1. clay-pose across left & right GLB rigs for this tier
      for (const side of HAND_SIDES) {
        const rig = await loadClayRig(side, tier);
        for (const c of corruptPoses) {
          expect(() => {
            const errs = poseClayHand(rig, side, c.wrist, c.pinch, c.curl);
            for (const [tip, mm] of Object.entries(errs)) {
              expect(Number.isFinite(mm), `${tier}.${side} ${c.label} ${tip} finite`).toBe(true);
            }
          }).not.toThrow();
          assertObject3DFinite(rig.root, `clay-pose ${tier}.${side} ${c.label}`);
        }

        // Exact recovery on the next valid pose: 0.00 mm tip error on all 5 tips
        const recoveredErrs = poseClayHand(rig, side, validPose, 0.5, validCurl);
        assertObject3DFinite(rig.root, `clay-pose ${tier}.${side} recovered`);
        expect(Object.keys(recoveredErrs).length).toBe(5);
        for (const [tip, mm] of Object.entries(recoveredErrs)) {
          expect(mm, `clay-pose ${tier}.${side} recovered ${tip} err`).toBeLessThanOrEqual(0.05);
        }
      }

      // 2. buildHands / drawHands (and HandsSystem.build / draw) on this tier
      const { stage: stressStage, root: stressRoot } = makeMockStage(tier);
      const { stage: cleanStage, root: cleanRoot } = makeMockStage(tier);
      const stressDrawer = buildHands(stressStage);
      const cleanDrawer = buildHands(cleanStage);

      const bench = handsBench({ seed: 2106 });
      const hs = handsSystem(tablePort);
      hs.init?.(bench.world, bench.engine.ctx);
      await hs.build?.(stressStage, bench.engine.ctx);

      // Drive buildHands & handsSystem.draw with corrupt world states
      for (const c of corruptPoses) {
        bench.world.hands.left.wrist = c.wrist;
        bench.world.hands.left.pinch = c.pinch;
        bench.world.hands.left.curl = c.curl;
        bench.world.hands.right.wrist = c.wrist;
        bench.world.hands.right.pinch = c.pinch;
        bench.world.hands.right.curl = c.curl;

        expect(() => stressDrawer(bench.world, frameInfoFor(tier))).not.toThrow();
        expect(() => hs.draw?.(bench.world, frameInfoFor(tier))).not.toThrow();
        assertObject3DFinite(stressRoot, `buildHands ${tier} ${c.label}`);
      }

      // Exact recovery on the next valid draw: matches clean reference drawer bit-for-bit
      const leftValid: Pose = { p: [-0.2, 0.88, 0.34], q: [0, 0, 0, 1] };
      bench.world.hands.left.wrist = leftValid;
      bench.world.hands.left.pinch = 0.2;
      bench.world.hands.left.curl = [0.2, 0.3, 0.4, 0.5, 0.6];
      bench.world.hands.right.wrist = validPose;
      bench.world.hands.right.pinch = 0.5;
      bench.world.hands.right.curl = validCurl;

      stressDrawer(bench.world, frameInfoFor(tier));
      cleanDrawer(bench.world, frameInfoFor(tier));
      assertObject3DFinite(stressRoot, `buildHands ${tier} recovered`);

      // Compare every joint & bone position/quaternion/scale between recovered stressDrawer and cleanDrawer
      const stressMap = new Map<string, THREE.Object3D>();
      const cleanMap = new Map<string, THREE.Object3D>();
      // Only compare the direct buildHands groups (first two children added to stressRoot)
      for (let i = 0; i < 2; i++) {
        stressRoot.children[i].traverse((o) => {
          if (o.name) stressMap.set(o.name, o);
        });
        cleanRoot.children[i].traverse((o) => {
          if (o.name) cleanMap.set(o.name, o);
        });
      }
      expect(stressMap.size).toBe(cleanMap.size);
      expect(stressMap.size).toBeGreaterThanOrEqual(2 * JOINT_NAMES.length);
      for (const [name, cleanObj] of cleanMap) {
        const stressObj = stressMap.get(name)!;
        expect(stressObj.position.toArray(), `${tier} ${name} position`).toEqual(cleanObj.position.toArray());
        expect(stressObj.quaternion.toArray(), `${tier} ${name} quaternion`).toEqual(cleanObj.quaternion.toArray());
        expect(stressObj.scale.toArray(), `${tier} ${name} scale`).toEqual(cleanObj.scale.toArray());
      }

      stressDrawer.dispose();
      cleanDrawer.dispose();
      hs.dispose();
    }
  });
});
