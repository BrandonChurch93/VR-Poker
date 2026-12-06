// Call 263: Full-Engine 3-Hand Sal Integration & Determinism Audit.
// Drives BuiltSal, SalPuppet (makeManSystem), and Smoke through 3 complete poker hands via
// createEngine / makeSystems (the real game engine loop) on both `film` and `rough` tiers.
// Verifies:
//   1. Sal puppet actions, dialogue/viseme mouth motion, expressions (smile/scowl/laugh),
//      eye gaze targets, cigar tip & ember flare, and smoke uniforms remain finite and in-bounds
//      across every tick of 3 complete poker hands.
//   2. Strictly zero per-tick GPU allocations (newGeo=0, newMat=0, newTex=0) during the full-engine run.
//   3. Bit-exact determinism across two independent 3-hand runs with identical seeds
//      (comparing final bone transforms, morph weights, cigar tip world position, ember/smoke state,
//      per-hand checkpoints, and puppet state).
import { createHash } from "node:crypto";
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { clockNumbers, config, look } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { markStandIn } from "../src/core/parts";
import { makeSystems } from "../src/core/systems";
import type { FrameInfo, Stage, Vec3 } from "../src/core/world";
import { lampPlaces } from "../src/scenes/room/room";
import { builtCigarTip, builtSal, builtState } from "../src/scenes/sal/built";
import type { BuiltSal } from "../src/scenes/sal/built/man";
import { cigarTipNow, cigarTipOf } from "../src/scenes/sal/built/measure";
import { boneNumbers, joinFromDisk, type FileSet } from "../src/scenes/sal/built/testing";
import { plainName, wearWorld } from "../src/scenes/sal/built/wear";
import { SAL } from "../src/scenes/sal/character";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { makeManSystem } from "../src/scenes/sal/puppet/system";
import { buildSmoke, type Smoke } from "../src/world";

vi.setConfig({ testTimeout: 120_000 });

const TIERS: readonly FileSet[] = ["film", "rough"];
const TARGET_HANDS = 3;
const MAX_TICKS_3_HANDS = 80_000;
const SEED = 1987;

const assert = (cond: boolean, msg: string): void => {
  if (!cond) throw new Error(msg);
};

const withPublicMen = async <T>(fn: () => Promise<T>): Promise<T> => {
  const prevBody = process.env.FACES_BODY_DIR;
  const prevHead = process.env.FACES_HEAD_DIR;
  process.env.FACES_BODY_DIR = "public/assets/men";
  process.env.FACES_HEAD_DIR = "public/assets/men";
  try {
    return await fn();
  } finally {
    if (prevBody === undefined) delete process.env.FACES_BODY_DIR;
    else process.env.FACES_BODY_DIR = prevBody;
    if (prevHead === undefined) delete process.env.FACES_HEAD_DIR;
    else process.env.FACES_HEAD_DIR = prevHead;
  }
};

const makeFrame = (tick: number, tier: FileSet, seed: number): FrameInfo => ({
  tick,
  shutter: 0,
  next: null,
  frame: tick,
  seed,
  tier,
  diagnostic: "none",
  captions: false,
});

const isFiniteVec3 = (v: readonly number[] | null | undefined): v is Vec3 =>
  !!v && v.length >= 3 && Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2]);

const dist3 = (a: readonly number[], b: readonly number[]): number =>
  Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);

const readThreeAllocationMarkers = (): { geoId: number; matId: number; texId: number } => {
  const g = new THREE.BufferGeometry();
  const m = new THREE.Material();
  const t = new THREE.Texture();
  const out = {
    geoId: g.id,
    matId: (m as unknown as { id: number }).id,
    texId: (t as unknown as { id: number }).id,
  };
  g.dispose();
  m.dispose();
  t.dispose();
  return out;
};

const findEmberMaterials = (man: BuiltSal): THREE.MeshStandardMaterial[] => {
  const out: THREE.MeshStandardMaterial[] = [];
  man.root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || !mesh.material) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of mats) {
      if (plainName(m.name) === "clay_ember" && (m as THREE.MeshStandardMaterial).emissive) {
        const std = m as THREE.MeshStandardMaterial;
        if (!out.includes(std)) out.push(std);
      }
    }
  });
  return out;
};

const readAllMorphWeights = (man: BuiltSal): number[] => {
  const out: number[] = [];
  for (const skin of man.head.skins) {
    const inf = skin.mesh.morphTargetInfluences!;
    for (let i = 0; i < inf.length; i++) out.push(inf[i]!);
  }
  return out;
};

const resolveMorphIndices = (man: BuiltSal, names: readonly string[]): Array<{ inf: number[]; idx: number }> => {
  const refs: Array<{ inf: number[]; idx: number }> = [];
  for (const skin of man.head.skins) {
    const dict = skin.mesh.morphTargetDictionary;
    const inf = skin.mesh.morphTargetInfluences;
    if (!dict || !inf) continue;
    for (const n of names) {
      const idx = dict[n];
      if (idx !== undefined) refs.push({ inf, idx });
    }
  }
  return refs;
};

const peakOfRefs = (refs: ReadonlyArray<{ inf: number[]; idx: number }>): number => {
  let peak = 0;
  for (let i = 0; i < refs.length; i++) {
    const r = refs[i]!;
    const w = r.inf[r.idx] ?? 0;
    if (w > peak) peak = w;
  }
  return peak;
};

interface RunResult {
  tier: FileSet;
  seed: number;
  handsCompleted: number;
  totalTicks: number;
  actionsSeen: string[];
  gazeTargetsSeen: string[];
  linesSpoken: string[];
  maxViseme: number;
  maxSmile: number;
  maxScowl: number;
  maxLaugh: number;
  maxEyeYawSpreadRad: number;
  maxEyePitchSpreadRad: number;
  minEmberIntensity: number;
  maxEmberIntensity: number;
  maxSmokeLagM: number;
  newGeo: number;
  newMat: number;
  newTex: number;
  handDigests: string[];
  finalBones: number[];
  finalMorphs: number[];
  finalCigarTip: [number, number, number];
  finalEmberIntensity: number[];
  finalSmokeStart0: [number, number, number];
  finalSmokeWaveY: number;
  finalPuppetState: string;
}

const VISEME_SHAPES = [
  "jawOpen",
  "mouthFunnel",
  "mouthPucker",
  "mouthClose",
  "mouthStretchLeft",
  "mouthStretchRight",
];
const SMILE_SHAPES = ["mouthSmileLeft", "mouthSmileRight"];
const SCOWL_SHAPES = ["browDownLeft", "browDownRight", "mouthFrownLeft", "mouthFrownRight"];
const LAUGH_SHAPES = ["cheekSquintLeft", "cheekSquintRight", "mouthSmileLeft", "mouthSmileRight"];

const run3HandEngineAudit = async (tier: FileSet, seed: number): Promise<RunResult> => {
  const clock = clockNumbers(config);
  const set = makeSystems({ config });

  // Replace Sal's system with a fresh makeManSystem backed by joinFromDisk(tier) + wearWorld
  // so BuiltSal + SalPuppet run inside the exact real createEngine / makeSystems loop.
  const salDrawerFactory = builtSal({
    site: "/",
    files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" },
    load: async () => {
      const loaded = await joinFromDisk(tier);
      wearWorld(loaded.root, tier);
      return loaded;
    },
  });
  let salDrawerDispose: (() => void) | undefined;
  const salSystem = makeManSystem(SAL, {
    drawer: async (ch, stage, ctx) => {
      const d = await salDrawerFactory(ch, stage, ctx);
      salDrawerDispose = d.dispose;
      return d;
    },
  });

  const systems = set.systems.map((s) => (s.name === "sal" ? salSystem : s));
  const engine = createEngine({
    seed,
    mode: "capture",
    preset: "night.first",
    config,
    systems,
    autoplay: true,
  });

  const stageRoot = new THREE.Group();
  const stage: Stage = {
    root: stageRoot,
    scene: new THREE.Scene(),
    camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30),
    tier,
    standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o),
  };

  await salSystem.build!(stage, engine.ctx);
  expect(builtState().drawn, `${tier} BuiltSal loaded`).toBe("built");
  const man = builtState().man!;
  expect(man).not.toBeNull();
  const localTip = cigarTipOf(man.head)!;
  expect(localTip).not.toBeNull();
  const embers = findEmberMaterials(man);
  expect(embers.length, `${tier} ember material present`).toBeGreaterThan(0);

  const visemeRefs = resolveMorphIndices(man, VISEME_SHAPES);
  const smileRefs = resolveMorphIndices(man, SMILE_SHAPES);
  const scowlRefs = resolveMorphIndices(man, SCOWL_SHAPES);
  const laughRefs = resolveMorphIndices(man, LAUGH_SHAPES);

  const smokeParent = new THREE.Group();
  const initLamp = lampPlaces(engine.world.room);
  const neonAt: readonly [number, number, number] = [1.2, 2.0, -1.9];
  const smoke: Smoke = buildSmoke(
    smokeParent,
    tier,
    [initLamp.pivot[0], 0, initLamp.pivot[2]],
    neonAt,
    builtCigarTip(),
  );
  const ashtray1 = look.smoke.thread.starts[1]!;

  // Pre-resolve smoke meshes, attributes, and uniform entries once outside the tick loop
  const sheetsMesh = smoke.group.getObjectByName("world.smoke.sheets") as THREE.Mesh;
  const threadsMesh = smoke.group.getObjectByName("world.smoke.threads") as THREE.Mesh;
  const startAttr = threadsMesh.geometry.getAttribute("aStart") as THREE.InstancedBufferAttribute;
  const sheetUniforms = (sheetsMesh.material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  const threadUniforms = (threadsMesh.material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
  const smokeUniformPairs: Array<{ mesh: string; key: string; u: { value: unknown } }> = [];
  for (const [key, u] of Object.entries(sheetUniforms)) smokeUniformPairs.push({ mesh: "sheets", key, u });
  for (const [key, u] of Object.entries(threadUniforms)) smokeUniformPairs.push({ mesh: "threads", key, u });

  // Warm up one initial draw at tick 0 before recording GPU allocation markers
  const warmupFrame = makeFrame(0, tier, seed);
  salSystem.draw!(engine.world, warmupFrame);
  smoke.set(
    {
      lamp: engine.world.room.lamp.level,
      neon: engine.world.room.neon.level,
      bulb: initLamp.bulb,
      pivot: initLamp.pivot,
    },
    warmupFrame,
    clock.tickHz,
    builtCigarTip(),
  );

  const allocBefore = readThreeAllocationMarkers();

  const actionsSeen = new Set<string>();
  const gazeTargetsSeen = new Set<string>();
  const linesSpoken = new Set<string>();
  const handDigests: string[] = [];

  let handsCompleted = 0;
  let totalTicks = 0;
  let maxViseme = 0;
  let maxSmile = 0;
  let maxScowl = 0;
  let maxLaugh = 0;
  let minEyeYaw = Infinity;
  let maxEyeYaw = -Infinity;
  let minEyePitch = Infinity;
  let maxEyePitch = -Infinity;
  let minEmberIntensity = Infinity;
  let maxEmberIntensity = -Infinity;
  let maxSmokeLagM = 0;
  let prevWaveY = -Infinity;
  let prevDriftX = -Infinity;

  // Reusable scratch objects so the test loop itself allocates zero Three.js objects per tick
  const tmpPos = new THREE.Vector3();
  const tmpQuat = new THREE.Quaternion();
  const tmpScale = new THREE.Vector3();
  const tmpEuler = new THREE.Euler();
  const frame: FrameInfo = makeFrame(0, tier, seed);
  const lightsArg = {
    lamp: 0,
    neon: 0,
    bulb: initLamp.bulb,
    pivot: initLamp.pivot,
  };
  const eyes = [man.head.eyes.left, man.head.eyes.right].filter(
    (e): e is THREE.Object3D => e !== null && e !== undefined,
  );

  try {
    while (handsCompleted < TARGET_HANDS && totalTicks < MAX_TICKS_3_HANDS) {
      engine.step(1);
      const world = engine.world;
      const tick = world.tick;
      totalTicks++;

      const sal = world.men.Sal;

      // 1. Validate SalPuppet state every tick
      assert(
        Object.prototype.hasOwnProperty.call(ACTIONS, sal.action),
        `${tier} tick=${tick} invalid action "${sal.action}"`,
      );
      actionsSeen.add(sal.action);
      if (sal.lookAt !== null) gazeTargetsSeen.add(sal.lookAt);
      if (sal.lineId !== null) linesSpoken.add(sal.lineId);

      assert(
        Number.isFinite(sal.actionSince) &&
          Number.isFinite(sal.actionUntil) &&
          Number.isFinite(sal.lookSince) &&
          Number.isFinite(sal.lookUntil),
        `${tier} tick=${tick} non-finite puppet timings`,
      );
      assert(isFiniteVec3(sal.lookPoint), `${tier} tick=${tick} non-finite lookPoint`);
      assert(isFiniteVec3(sal.lookFromPoint), `${tier} tick=${tick} non-finite lookFromPoint`);
      if (sal.head) assert(isFiniteVec3(sal.head), `${tier} tick=${tick} non-finite sal.head`);
      if (sal.mouth) assert(isFiniteVec3(sal.mouth), `${tier} tick=${tick} non-finite sal.mouth`);
      if (sal.handL) assert(isFiniteVec3(sal.handL), `${tier} tick=${tick} non-finite sal.handL`);
      if (sal.handR) assert(isFiniteVec3(sal.handR), `${tier} tick=${tick} non-finite sal.handR`);

      // 2. Draw BuiltSal and step Smoke via real room lamp state
      (frame as { tick: number }).tick = tick;
      (frame as { frame: number }).frame = tick;
      salSystem.draw!(world, frame);

      const tip = builtCigarTip();
      assert(isFiniteVec3(tip), `${tier} tick=${tick} non-finite builtCigarTip`);
      assert(
        tip![0] > -2.5 && tip![0] < 2.5 && tip![1] > 0.4 && tip![1] < 2.3 && tip![2] > -2.5 && tip![2] < 2.5,
        `${tier} tick=${tick} cigarTip out of room bounds: [${tip!.join(", ")}]`,
      );

      const directTip = cigarTipNow(man.head, localTip);
      assert(dist3(tip!, directTip) < 1e-6, `${tier} tick=${tick} builtCigarTip diverged from cigarTipNow`);

      const lampNow = lampPlaces(world.room);
      lightsArg.lamp = world.room.lamp.level;
      lightsArg.neon = world.room.neon.level;
      lightsArg.bulb = lampNow.bulb;
      lightsArg.pivot = lampNow.pivot;
      smoke.set(lightsArg, frame, clock.tickHz, tip);

      // 3. Verify smoke anchor continuity & ashtray invariance every tick
      const sx0 = startAttr.getX(0);
      const sy0 = startAttr.getY(0);
      const sz0 = startAttr.getZ(0);
      const lag = Math.hypot(sx0 - tip![0], sy0 - tip![1], sz0 - tip![2]);
      if (lag > maxSmokeLagM) maxSmokeLagM = lag;
      assert(lag < 1e-4, `${tier} tick=${tick} smoke anchor lag ${lag}m >= 0.1mm`);

      const ashtrayErr = Math.hypot(
        startAttr.getX(1) - ashtray1[0],
        startAttr.getY(1) - ashtray1[1],
        startAttr.getZ(1) - ashtray1[2],
      );
      assert(ashtrayErr < 1e-4, `${tier} tick=${tick} ashtray smoke drifted ${ashtrayErr}m`);

      // 4. Verify bone transforms, morph weights, eye gaze, ember flare, and smoke uniforms every tick
      for (let i = 0; i < man.bones.length; i++) {
        const b = man.bones[i]!;
        b.getWorldPosition(tmpPos);
        b.getWorldQuaternion(tmpQuat);
        b.getWorldScale(tmpScale);
        assert(
          Number.isFinite(tmpPos.x) &&
            Number.isFinite(tmpPos.y) &&
            Number.isFinite(tmpPos.z) &&
            Math.abs(tmpPos.x) < 10 &&
            Math.abs(tmpPos.y) < 10 &&
            Math.abs(tmpPos.z) < 10,
          `${tier} tick=${tick} bone ${b.name} world pos out of bounds`,
        );
        const qLenSq =
          tmpQuat.x * tmpQuat.x + tmpQuat.y * tmpQuat.y + tmpQuat.z * tmpQuat.z + tmpQuat.w * tmpQuat.w;
        assert(
          Number.isFinite(qLenSq) && Math.abs(qLenSq - 1) < 1e-3,
          `${tier} tick=${tick} bone ${b.name} non-unit/non-finite world quat`,
        );
        assert(
          Number.isFinite(tmpScale.x) && Number.isFinite(tmpScale.y) && Number.isFinite(tmpScale.z),
          `${tier} tick=${tick} bone ${b.name} non-finite world scale`,
        );
      }

      for (let si = 0; si < man.head.skins.length; si++) {
        const inf = man.head.skins[si]!.mesh.morphTargetInfluences!;
        for (let i = 0; i < inf.length; i++) {
          const w = inf[i]!;
          assert(Number.isFinite(w) && w >= 0 && w <= 1, `${tier} tick=${tick} morph[${i}]=${w} out of [0,1]`);
        }
      }

      // Track visemes & expressions
      const vis = peakOfRefs(visemeRefs);
      const sm = peakOfRefs(smileRefs);
      const sc = peakOfRefs(scowlRefs);
      const lg = peakOfRefs(laughRefs);
      if (vis > maxViseme) maxViseme = vis;
      if (sm > maxSmile) maxSmile = sm;
      if (sc > maxScowl) maxScowl = sc;
      if (lg > maxLaugh) maxLaugh = lg;

      // Track eye gaze bounds & spread
      for (let ei = 0; ei < eyes.length; ei++) {
        tmpEuler.setFromQuaternion(eyes[ei]!.quaternion, "YXZ");
        assert(
          Number.isFinite(tmpEuler.x) &&
            Number.isFinite(tmpEuler.y) &&
            Number.isFinite(tmpEuler.z) &&
            Math.abs(tmpEuler.y) < Math.PI / 2 &&
            Math.abs(tmpEuler.x) < Math.PI / 2,
          `${tier} tick=${tick} eye rotation out of bounds`,
        );
        if (tmpEuler.y < minEyeYaw) minEyeYaw = tmpEuler.y;
        if (tmpEuler.y > maxEyeYaw) maxEyeYaw = tmpEuler.y;
        if (tmpEuler.x < minEyePitch) minEyePitch = tmpEuler.x;
        if (tmpEuler.x > maxEyePitch) maxEyePitch = tmpEuler.x;
      }

      // Verify ember flare bounds
      for (let ei = 0; ei < embers.length; ei++) {
        const em = embers[ei]!;
        assert(
          Number.isFinite(em.emissive.r) &&
            Number.isFinite(em.emissive.g) &&
            Number.isFinite(em.emissive.b) &&
            Number.isFinite(em.emissiveIntensity) &&
            em.emissiveIntensity >= 0 &&
            em.emissiveIntensity <= 12,
          `${tier} tick=${tick} ember out of bounds (${em.emissiveIntensity})`,
        );
        if (em.emissiveIntensity < minEmberIntensity) minEmberIntensity = em.emissiveIntensity;
        if (em.emissiveIntensity > maxEmberIntensity) maxEmberIntensity = em.emissiveIntensity;
      }

      // Verify smoke uniforms every tick
      for (let ui = 0; ui < smokeUniformPairs.length; ui++) {
        const { mesh, key, u } = smokeUniformPairs[ui]!;
        const v = u.value;
        if (typeof v === "number") {
          assert(Number.isFinite(v), `${tier} tick=${tick} smoke.${mesh}.${key} non-finite`);
        } else if (v instanceof THREE.Vector3) {
          assert(
            Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z),
            `${tier} tick=${tick} smoke.${mesh}.${key} non-finite`,
          );
          if (key === "uDown") {
            const len = v.length();
            assert(len > 0.99 && len < 1.01, `${tier} tick=${tick} smoke uDown non-unit (${len})`);
          }
        } else if (v instanceof THREE.Vector4) {
          assert(
            Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z) && Number.isFinite(v.w),
            `${tier} tick=${tick} smoke.${mesh}.${key} non-finite`,
          );
          if (key === "uTime") {
            assert(v.x >= prevDriftX - 1e-9, `${tier} tick=${tick} smoke uTime.x regressed`);
            prevDriftX = v.x;
          } else if (key === "uWave") {
            assert(v.y >= prevWaveY - 1e-9, `${tier} tick=${tick} smoke uWave.y regressed`);
            prevWaveY = v.y;
          }
        } else if (v instanceof THREE.Color) {
          assert(
            Number.isFinite(v.r) && Number.isFinite(v.g) && Number.isFinite(v.b),
            `${tier} tick=${tick} smoke.${mesh}.${key} non-finite`,
          );
          if (key === "uLamp" || key === "uNeon" || key === "uFill") {
            assert(v.r >= 0 && v.g >= 0 && v.b >= 0, `${tier} tick=${tick} smoke.${mesh}.${key} negative`);
          }
        }
      }

      // Checkpoint on every hand_ended
      if (world.game.happenings.some((e) => e.kind === "hand_ended")) {
        handsCompleted++;
        const digest = createHash("sha256")
          .update(
            JSON.stringify({
              hand: handsCompleted,
              tick,
              bones: boneNumbers(man),
              morphs: readAllMorphWeights(man),
              cigarTip: tip,
              ember: embers.map((e) => e.emissiveIntensity),
              smokeStart0: [sx0, sy0, sz0],
              smokeWaveY: prevWaveY,
              puppet: sal,
            }),
          )
          .digest("hex");
        handDigests.push(digest);
      }
    }

    const allocAfter = readThreeAllocationMarkers();
    const newGeo = allocAfter.geoId - allocBefore.geoId - 1;
    const newMat = allocAfter.matId - allocBefore.matId - 1;
    const newTex = allocAfter.texId - allocBefore.texId - 1;

    const finalCigarTip = builtCigarTip()!;
    const finalSmokeStart0: [number, number, number] = [
      startAttr.getX(0),
      startAttr.getY(0),
      startAttr.getZ(0),
    ];
    const finalBones = boneNumbers(man);
    const finalMorphs = readAllMorphWeights(man);
    const finalEmberIntensity = embers.map((e) => e.emissiveIntensity);
    const finalPuppetState = JSON.stringify(engine.world.men.Sal);

    return {
      tier,
      seed,
      handsCompleted,
      totalTicks,
      actionsSeen: [...actionsSeen].sort(),
      gazeTargetsSeen: [...gazeTargetsSeen].sort(),
      linesSpoken: [...linesSpoken].sort(),
      maxViseme,
      maxSmile,
      maxScowl,
      maxLaugh,
      maxEyeYawSpreadRad: maxEyeYaw - minEyeYaw,
      maxEyePitchSpreadRad: maxEyePitch - minEyePitch,
      minEmberIntensity,
      maxEmberIntensity,
      maxSmokeLagM,
      newGeo,
      newMat,
      newTex,
      handDigests,
      finalBones,
      finalMorphs,
      finalCigarTip,
      finalEmberIntensity,
      finalSmokeStart0,
      finalSmokeWaveY: prevWaveY,
      finalPuppetState,
    };
  } finally {
    smoke.dispose();
    salDrawerDispose?.();
  }
};

describe("Call 263: Full-Engine 3-Hand Sal Integration & Determinism Audit", () => {
  for (const tier of TIERS) {
    it(`drives BuiltSal, SalPuppet, and Smoke through 3 complete poker hands via createEngine/makeSystems with finite in-bounds state, zero per-tick GPU allocations, and bit-exact 2-run determinism (${tier})`, async () => {
      await withPublicMen(async () => {
        const runA = await run3HandEngineAudit(tier, SEED);
        const runB = await run3HandEngineAudit(tier, SEED);

        // 1. 3 complete hands stepped through the real engine loop
        expect(runA.handsCompleted, `${tier} completed 3 full poker hands`).toBe(TARGET_HANDS);
        expect(runB.handsCompleted, `${tier} runB completed 3 full poker hands`).toBe(TARGET_HANDS);
        expect(runA.totalTicks, `${tier} stepped real ticks`).toBeGreaterThan(1000);

        // 2. Strictly zero per-tick GPU allocations on both runs
        expect(runA.newGeo, `${tier} runA zero BufferGeometry allocations`).toBe(0);
        expect(runA.newMat, `${tier} runA zero Material allocations`).toBe(0);
        expect(runA.newTex, `${tier} runA zero Texture allocations`).toBe(0);
        expect(runB.newGeo, `${tier} runB zero BufferGeometry allocations`).toBe(0);
        expect(runB.newMat, `${tier} runB zero Material allocations`).toBe(0);
        expect(runB.newTex, `${tier} runB zero Texture allocations`).toBe(0);

        // 3. Real poker actions, dialogue/visemes, expressions, gaze, ember flare, and smoke anchor exercised
        for (const requiredAction of ["idle", "deal", "sip", "puff his cigar", "fold", "push the pot"]) {
          expect(runA.actionsSeen, `${tier} exercised action "${requiredAction}"`).toContain(requiredAction);
        }
        expect(runA.actionsSeen.length, `${tier} exercised diverse poker actions`).toBeGreaterThanOrEqual(10);
        expect(runA.gazeTargetsSeen.length, `${tier} exercised multiple gaze targets`).toBeGreaterThanOrEqual(5);
        expect(runA.linesSpoken.length, `${tier} Sal spoke real dialogue lines`).toBeGreaterThanOrEqual(10);
        expect(runA.maxViseme, `${tier} dialogue viseme mouth motion active`).toBeGreaterThan(0.1);
        expect(runA.maxSmile, `${tier} smile expression active`).toBeGreaterThan(0.1);
        expect(runA.maxScowl, `${tier} scowl/brow expression active`).toBeGreaterThan(0.1);
        expect(runA.maxLaugh, `${tier} laugh/cheek-squint expression active`).toBeGreaterThan(0.1);
        expect(runA.maxEyeYawSpreadRad, `${tier} eye gaze yaw moved`).toBeGreaterThan(0.05);
        expect(runA.maxEmberIntensity, `${tier} cigar ember flared during puffs`).toBeGreaterThan(
          runA.minEmberIntensity + 1.0,
        );
        expect(runA.maxSmokeLagM, `${tier} smoke anchor lag < 0.1 mm`).toBeLessThan(1e-4);

        // 4. Bit-exact determinism across two independent 3-hand runs with identical seed
        expect(runB.totalTicks, `${tier} identical tick count`).toBe(runA.totalTicks);
        expect(runB.handDigests, `${tier} bit-exact per-hand checkpoints`).toEqual(runA.handDigests);
        expect(runB.finalBones, `${tier} bit-exact final bone transforms`).toEqual(runA.finalBones);
        expect(runB.finalMorphs, `${tier} bit-exact final morph weights`).toEqual(runA.finalMorphs);
        expect(runB.finalCigarTip, `${tier} bit-exact final cigar tip world position`).toEqual(runA.finalCigarTip);
        expect(runB.finalEmberIntensity, `${tier} bit-exact final ember intensity`).toEqual(runA.finalEmberIntensity);
        expect(runB.finalSmokeStart0, `${tier} bit-exact final smoke anchor`).toEqual(runA.finalSmokeStart0);
        expect(runB.finalSmokeWaveY, `${tier} bit-exact final smoke wave uniform`).toBe(runA.finalSmokeWaveY);
        expect(runB.finalPuppetState, `${tier} bit-exact final SalPuppet state`).toBe(runA.finalPuppetState);

        console.log(
          `MEASURED Call 263 3-hand full-engine (${tier}, seed=${SEED}): hands=${runA.handsCompleted} ticks=${runA.totalTicks} newGeo=${runA.newGeo} newMat=${runA.newMat} newTex=${runA.newTex} actions=${runA.actionsSeen.length} gazeTargets=${runA.gazeTargetsSeen.length} lines=${runA.linesSpoken.length} maxViseme=${runA.maxViseme.toFixed(3)} maxSmile=${runA.maxSmile.toFixed(3)} maxScowl=${runA.maxScowl.toFixed(3)} maxLaugh=${runA.maxLaugh.toFixed(3)} ember=[${runA.minEmberIntensity.toFixed(2)},${runA.maxEmberIntensity.toFixed(2)}] maxSmokeLag=${(runA.maxSmokeLagM * 1000).toFixed(4)}mm handDigests=${runA.handDigests.map((d) => d.slice(0, 12)).join(",")} bitExact=true`,
        );
      });
    });
  }
});
