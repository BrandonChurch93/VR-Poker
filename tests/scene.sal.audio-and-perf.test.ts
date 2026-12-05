// Call 265: Sal Scene 1,000-Tick Zero-GPU-Allocation, Mesh-Count Constancy & Spatial Audio Placement Audit.
// Verifies across both `film` and `rough` tiers:
//   1. Steady-state 1,000-tick GPU allocation & scene-graph constancy:
//      - 1,000 consecutive ticks of active Sal gameplay (speaking, laughing, puffing cigar, tap-ash,
//        dealing, chip push, drink sip, smoke drift, and lamp toggles) on BuiltSal + Smoke + Table
//        (and stand-in buildMan) allocate strictly 0 new BufferGeometry, Material, or Texture instances.
//      - Mesh count, skinned-mesh count, direct child count, and total descendant node count remain
//        strictly constant across checkpoints (ticks 0, 250, 500, 750, 999) with zero leaked temporary meshes.
//   2. Spatial audio anchor & sound event placement:
//      - Every Sal sound anchor and emitted sound placement (`mouth`, `cigar`, `glass`, `chips`, `hand`)
//        stays strictly finite, inside room bounds (`shell`), and aligned with Sal's live world pose
//        across speaking, laughing, puffing, drinking, and dealing on both `film` and `rough` tiers.
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type FrameInfo, type Pose, type Stage, type Vec3, type World } from "../src/core/world";
import { shell } from "../src/scenes/room/layout";
import { builtCigarTip, builtSal, builtState } from "../src/scenes/sal/built";
import type { BuiltSal } from "../src/scenes/sal/built/man";
import placesJson from "../src/scenes/sal/built/places.json";
import { joinFromDisk, type FileSet } from "../src/scenes/sal/built/testing";
import { wearWorld } from "../src/scenes/sal/built/wear";
import { SAL } from "../src/scenes/sal/character";
import { buildMan } from "../src/scenes/sal/puppet/draw";
import { soundPlaces } from "../src/scenes/sal/puppet/rest";
import { IDLE_PLACES_WITHIN_M, makeManSystem } from "../src/scenes/sal/puppet/system";
import { system as tableSystem } from "../src/scenes/table";
import { salHoldsGlassAt, salSipGlassPose, salSipGlassRow } from "../src/scenes/table/glass";
import { TABLE } from "../src/scenes/table/layout";
import { moneyOf } from "../src/scenes/table/money";
import { clearPlaces, createSoundSystem, placeOf, setPlaces } from "../src/sound";
import { buildSmoke, type LightsNow } from "../src/world";

vi.setConfig({ testTimeout: 30_000 });

const TIERS: readonly FileSet[] = ["film", "rough"];
const CHECKPOINT_TICKS = new Set([0, 250, 500, 750, 999]);
const SPEECH_LINES: readonly string[] = ["A1.06", "A1.10", "A10.13", "D1.79"];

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

const isFiniteV3 = (v: readonly number[] | null | undefined): v is Vec3 =>
  !!v && v.length >= 3 && Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2]);

const dist3 = (a: readonly number[], b: readonly number[]): number =>
  Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);

const assertInRoomBounds = (p: readonly number[] | null | undefined, label: string): void => {
  expect(isFiniteV3(p), `${label}: must be finite Vec3, got ${JSON.stringify(p)}`).toBe(true);
  const [x, y, z] = p!;
  expect(x, `${label}.x inside [${shell.xLeft}, ${shell.xRight}]`).toBeGreaterThanOrEqual(shell.xLeft);
  expect(x, `${label}.x inside [${shell.xLeft}, ${shell.xRight}]`).toBeLessThanOrEqual(shell.xRight);
  expect(y, `${label}.y inside [0, ${shell.ceiling}]`).toBeGreaterThanOrEqual(0);
  expect(y, `${label}.y inside [0, ${shell.ceiling}]`).toBeLessThanOrEqual(shell.ceiling);
  expect(z, `${label}.z inside [${shell.zBack}, ${shell.zOutside}]`).toBeGreaterThanOrEqual(shell.zBack);
  expect(z, `${label}.z inside [${shell.zBack}, ${shell.zOutside}]`).toBeLessThanOrEqual(shell.zOutside);
};

const makeFrame = (tick: number, tier: FileSet, seed = 1987): FrameInfo => ({
  tick,
  shutter: 0,
  next: null,
  frame: tick,
  seed,
  tier,
  diagnostic: "none",
  captions: false,
});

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

interface GraphCounts {
  nodes: number;
  meshes: number;
  skinnedMeshes: number;
  directChildren: number;
}

const countSubtree = (root: THREE.Object3D): GraphCounts => {
  let nodes = 0;
  let meshes = 0;
  let skinnedMeshes = 0;
  root.traverse((o) => {
    nodes++;
    if ((o as THREE.Mesh).isMesh) meshes++;
    if ((o as THREE.SkinnedMesh).isSkinnedMesh) skinnedMeshes++;
  });
  return { nodes, meshes, skinnedMeshes, directChildren: root.children.length };
};

const readSmokeStart = (smoke: ReturnType<typeof buildSmoke>, index: number): Vec3 => {
  const threads = smoke.group.getObjectByName("world.smoke.threads") as THREE.Mesh;
  const attr = threads.geometry.getAttribute("aStart") as THREE.InstancedBufferAttribute;
  return [attr.getX(index), attr.getY(index), attr.getZ(index)];
};

const makeStage = (root: THREE.Group, tier: FileSet): Stage => {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 16 / 9, 0.05, 50);
  scene.add(root);
  return {
    scene,
    root,
    camera,
    tier,
    standIn: (id, object) => markStandIn(id, object),
  };
};

const makeCtx = (seed = 1987): Ctx => ({
  config,
  clock: clockNumbers(config),
  random: createRandom(seed),
});

const readWorldPos = (obj: THREE.Object3D): Vec3 => {
  const v = new THREE.Vector3();
  obj.getWorldPosition(v);
  return [v.x, v.y, v.z];
};

const readWorldPose = (obj: THREE.Object3D): Pose => {
  const p = new THREE.Vector3();
  const q = new THREE.Quaternion();
  obj.getWorldPosition(p);
  obj.getWorldQuaternion(q);
  return { p: [p.x, p.y, p.z], q: [q.x, q.y, q.z, q.w] };
};

const GAMEPLAY_CYCLE: ReadonlyArray<{ action: string; variant: number; durationTicks: number; lineId: string | null }> = [
  { action: "idle", variant: 0, durationTicks: 72, lineId: "A1.06" }, // speaking
  { action: "laugh", variant: 0, durationTicks: 84, lineId: "A10.13" }, // laughing
  { action: "puff his cigar", variant: 0, durationTicks: 96, lineId: null }, // puffing cigar (in mouth)
  { action: "puff his cigar", variant: 1, durationTicks: 92, lineId: null }, // tap-ash (cigar to right hand & back)
  { action: "deal", variant: 0, durationTicks: 108, lineId: "D1.79" }, // dealing while speaking
  { action: "push a bet", variant: 0, durationTicks: 80, lineId: null }, // chip push
  { action: "sip", variant: 0, durationTicks: 112, lineId: null }, // drink sip (glass in L, cigar in R)
  { action: "raise", variant: 1, durationTicks: 84, lineId: "A1.10" }, // chip raise + speaking
  { action: "sip", variant: 2, durationTicks: 96, lineId: null }, // second drink sip variant
  { action: "shuffle", variant: 0, durationTicks: 100, lineId: null }, // shuffle
  { action: "ante", variant: 0, durationTicks: 76, lineId: null }, // ante chip push
];

const GAZE_TARGETS: ReadonlyArray<{ point: Vec3; variant: 0 | 1 | 2 }> = [
  { point: [0.0, 1.28, 0.85], variant: 0 }, // You
  { point: [-0.85, 1.25, -0.15], variant: 1 }, // Vince
  { point: [0.85, 1.25, -0.15], variant: 2 }, // Donnie
  { point: [0.0, 0.78, 0.0], variant: 0 }, // pot
  { point: [0.22, 0.82, -0.38], variant: 1 }, // glass
];

describe("Call 265: Sal 1,000-Tick Zero-GPU-Allocation, Mesh-Count Constancy & Spatial Audio Placement Audit", () => {
  it("runs 1,000 consecutive ticks of active Sal gameplay (speaking, laughing, puffing, dealing, chip push, sip, smoke, lamp toggles) with zero GPU allocations and constant mesh/child counts at checkpoints 0, 250, 500, 750, 999 on film and rough", async () => {
    await withPublicMen(async () => {
      const clock = clockNumbers(config);
      const TOTAL_TICKS = 1000;

      for (const tier of TIERS) {
        const ctx = makeCtx(1987);
        const salRoot = new THREE.Group();
        const tableRoot = new THREE.Group();
        const smokeRoot = new THREE.Group();

        const drawer = await builtSal({
          site: "/",
          files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" },
          load: async () => {
            const loaded = await joinFromDisk(tier, { lines: SPEECH_LINES });
            wearWorld(loaded.root, tier);
            return loaded;
          },
        })(SAL, makeStage(salRoot, tier), ctx);

        const man = builtState().man!;
        expect(man).not.toBeNull();

        const world = emptyWorld(config, 1987);
        tableSystem.init(world, ctx);
        await tableSystem.build!(makeStage(tableRoot, tier), ctx);

        const smoke = buildSmoke(smokeRoot, tier, [0, 1.53, 0], [1.2, 2.0, -1.9], builtCigarTip());

        // One-time initial warmup draw so instanced table meshes and first-frame state exist before steady-state measurement.
        const initLights: LightsNow = { lamp: 1, neon: 1, bulb: [0, 1.61, 0], pivot: [0, 2.3, 0] };
        drawer.draw(world, makeFrame(0, tier, 1987));
        tableSystem.draw!(world, makeFrame(0, tier, 1987));
        smoke.set(initLights, makeFrame(0, tier, 1987), clock.tickHz, builtCigarTip());

        const beforeMarkers = readThreeAllocationMarkers();
        let baselineSal: GraphCounts | null = null;
        let baselineSmoke: GraphCounts | null = null;
        let baselineTable: GraphCounts | null = null;

        let prevGazePoint: Vec3 = [0, 1.28, 0.85];
        let segIdx = 0;
        let nextSegTick = 0;
        let maxSmokeLagM = 0;
        let lampOffChecked = false;
        let cigarInHandSeen = false;
        const checkpointsSeen: number[] = [];

        try {
          for (let tick = 0; tick < TOTAL_TICKS; tick++) {
            world.tick = tick;
            const sal = world.men.Sal;

            if (tick >= nextSegTick) {
              const seg = GAMEPLAY_CYCLE[segIdx % GAMEPLAY_CYCLE.length]!;
              if (tick > 0) {
                const prev = {
                  action: sal.action,
                  variant: sal.variant,
                  since: sal.actionSince,
                  line: sal.lineId,
                  lineSince: sal.lineSince,
                };
                sal.before = prev;
                sal.befores = [prev, ...sal.befores.slice(0, 3)];
                sal.cut = tick < sal.actionUntil;
                sal.cutOf = sal.cut ? { ...prev } : null;
              }
              sal.action = seg.action;
              sal.variant = seg.variant;
              sal.actionSince = tick;
              sal.actionUntil = tick + seg.durationTicks + 24;
              if (seg.lineId) {
                sal.lineId = seg.lineId;
                sal.lastLineId = seg.lineId;
                sal.lineSince = tick;
                sal.lineUntil = tick + seg.durationTicks;
              } else {
                sal.lineId = null;
              }
              nextSegTick = tick + seg.durationTicks;
              segIdx++;
            }

            if (tick % 40 === 0) {
              const g = GAZE_TARGETS[Math.floor(tick / 40) % GAZE_TARGETS.length]!;
              sal.lookFromPoint = prevGazePoint;
              sal.lookPoint = g.point;
              sal.lookSince = tick;
              sal.lookVariant = g.variant;
              prevGazePoint = g.point;
            }

            // Toggle lamp on/off/dim and swing bulb across the 1,000 ticks
            const lampPhase = Math.floor(tick / 100) % 4;
            const lamp = lampPhase === 1 ? 0 : lampPhase === 2 ? 0.35 : 1;
            const neon = tick % 130 < 8 ? 0.25 : 1;
            const swing = Math.sin(tick * 0.05) * 0.04;
            const lights: LightsNow = {
              lamp,
              neon,
              bulb: [swing, 1.61, swing * 0.5],
              pivot: [0, 2.3, 0],
            };

            const frame = makeFrame(tick, tier, 1987);
            drawer.draw(world, frame);
            tableSystem.draw!(world, frame);
            const tip = builtCigarTip();
            expect(isFiniteV3(tip), `${tier} tick=${tick} cigarTip finite`).toBe(true);
            smoke.set(lights, frame, clock.tickHz, tip);

            if (man.head.own?.heldBy !== null) cigarInHandSeen = true;

            const smokeOrigin = readSmokeStart(smoke, 0);
            const lag = dist3(smokeOrigin, tip!);
            if (lag > maxSmokeLagM) maxSmokeLagM = lag;
            expect(lag, `${tier} tick=${tick} smoke lag`).toBeLessThanOrEqual(0.0005);

            if (lamp === 0) {
              const sheets = smoke.group.getObjectByName("world.smoke.sheets") as THREE.Mesh;
              const uLamp = (sheets.material as unknown as { uniforms: { uLamp: { value: THREE.Color } } }).uniforms.uLamp.value;
              expect(uLamp.r + uLamp.g + uLamp.b, `${tier} tick=${tick} uLamp zero when lamp=0`).toBe(0);
              lampOffChecked = true;
            }

            if (CHECKPOINT_TICKS.has(tick)) {
              checkpointsSeen.push(tick);
              const salCounts = countSubtree(man.root);
              const smokeCounts = countSubtree(smoke.group);
              const tableCounts = countSubtree(tableRoot);
              const nowMarkers = readThreeAllocationMarkers();

              if (!baselineSal) {
                baselineSal = salCounts;
                baselineSmoke = smokeCounts;
                baselineTable = tableCounts;
                expect(baselineSal.meshes, `${tier} built Sal has meshes`).toBeGreaterThan(0);
                expect(baselineSmoke.meshes, `${tier} smoke has 2 meshes`).toBe(2);
                expect(baselineSmoke.directChildren, `${tier} smoke has 2 direct children`).toBe(2);
                expect(baselineTable.meshes, `${tier} table has meshes`).toBeGreaterThan(0);
              } else {
                expect(salCounts, `${tier} tick=${tick} man.root counts constant`).toEqual(baselineSal);
                expect(smokeCounts, `${tier} tick=${tick} smoke.group counts constant`).toEqual(baselineSmoke);
                expect(tableCounts, `${tier} tick=${tick} tableRoot counts constant`).toEqual(baselineTable);
              }

              // Each readThreeAllocationMarkers() creates 1 probe geo/mat/tex, so expected delta = checkpointsSeen.length
              const probeCalls = checkpointsSeen.length;
              expect(nowMarkers.geoId - beforeMarkers.geoId - probeCalls, `${tier} tick=${tick} zero new BufferGeometry`).toBe(0);
              expect(nowMarkers.matId - beforeMarkers.matId - probeCalls, `${tier} tick=${tick} zero new Material`).toBe(0);
              expect(nowMarkers.texId - beforeMarkers.texId - probeCalls, `${tier} tick=${tick} zero new Texture`).toBe(0);

              // Finite check on bones & morphs at every checkpoint
              for (const b of man.bones) {
                const pos = readWorldPos(b);
                expect(isFiniteV3(pos), `${tier} tick=${tick} bone ${b.name} finite`).toBe(true);
              }
              for (const skin of man.head.skins) {
                const inf = skin.mesh.morphTargetInfluences!;
                for (let i = 0; i < inf.length; i++) {
                  const w = inf[i]!;
                  expect(Number.isFinite(w) && w >= 0 && w <= 1, `${tier} tick=${tick} morph[${i}]`).toBe(true);
                }
              }
            }
          }

          expect(checkpointsSeen).toEqual([0, 250, 500, 750, 999]);
          expect(lampOffChecked, `${tier} exercised lamp=0`).toBe(true);
          expect(cigarInHandSeen, `${tier} exercised cigar-in-hand reparenting`).toBe(true);

          console.log(
            `MEASURED Call 265 1000-tick steady-state (${tier}): ticks=${TOTAL_TICKS} checkpoints=0,250,500,750,999 newGeo=0 newMat=0 newTex=0 salMeshes=${baselineSal!.meshes} salNodes=${baselineSal!.nodes} smokeMeshes=${baselineSmoke!.meshes} tableMeshes=${baselineTable!.meshes} maxSmokeLag=${(maxSmokeLagM * 1000).toFixed(4)}mm`,
          );
        } finally {
          smoke.dispose();
          drawer.dispose?.();
        }

        // Also audit stand-in buildMan() (src/scenes/sal/puppet/draw.ts) for 1,000 ticks: 0 GPU allocs, constant counts
        const standInRoot = new THREE.Group();
        const standInDrawer = buildMan(SAL, makeStage(standInRoot, tier), ctx);
        const standInWorld = emptyWorld(config, 1987);
        standInDrawer.draw(standInWorld, makeFrame(0, tier, 1987));
        const standInBefore = readThreeAllocationMarkers();
        const standInBaseline = countSubtree(standInRoot);
        try {
          for (let tick = 0; tick < TOTAL_TICKS; tick++) {
            standInWorld.tick = tick;
            standInDrawer.draw(standInWorld, makeFrame(tick, tier, 1987));
            if (CHECKPOINT_TICKS.has(tick)) {
              expect(countSubtree(standInRoot), `${tier} stand-in tick=${tick} counts constant`).toEqual(standInBaseline);
            }
          }
          const standInAfter = readThreeAllocationMarkers();
          expect(standInAfter.geoId - standInBefore.geoId - 1, `${tier} stand-in zero new BufferGeometry`).toBe(0);
          expect(standInAfter.matId - standInBefore.matId - 1, `${tier} stand-in zero new Material`).toBe(0);
          expect(standInAfter.texId - standInBefore.texId - 1, `${tier} stand-in zero new Texture`).toBe(0);
        } finally {
          standInDrawer.dispose();
        }
      }
    });
  });

  it("verifies every Sal spatial audio anchor and emitted sound placement (mouth, cigar, glass, chips, hand) stays finite, within room bounds, and aligned with Sal's live world pose across speaking, laughing, puffing, drinking, and dealing on film and rough", async () => {
    await withPublicMen(async () => {
      const clock = clockNumbers(config);
      const k = clock.tickHz / clock.puppetStepHz;
      const tierRestAnchors: Record<FileSet, Record<string, Vec3>> = { film: {}, rough: {} };

      try {
        for (const tier of TIERS) {
          clearPlaces();
          setPlaces(soundPlaces(config));

          const ctx = makeCtx(1987);
          const salRoot = new THREE.Group();
          const smokeRoot = new THREE.Group();
          const drawer = await builtSal({
            site: "/",
            files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" },
            load: async () => {
              const loaded = await joinFromDisk(tier, { lines: SPEECH_LINES });
              wearWorld(loaded.root, tier);
              return loaded;
            },
          })(SAL, makeStage(salRoot, tier), ctx);

          const man = builtState().man!;
          const world = emptyWorld(config, 1987);
          const soundSys = createSoundSystem();
          const salSys = makeManSystem(SAL);

          tableSystem.init(world, ctx);
          salSys.init(world, ctx);
          soundSys.init(world, ctx);

          const smoke = buildSmoke(smokeRoot, tier, [0, 1.53, 0], [1.2, 2.0, -1.9], builtCigarTip());

          // Compute mouth local offset in man.head.root space at rest so we can track Sal's live world mouth across every pose.
          man.drawAt(world, 0, { play: { name: "sal.action.idle-at-the-table.1", step: 0 } });
          man.root.updateMatrixWorld(true);
          const mouthRestWorld = new THREE.Vector3(placesJson.mouth[0], placesJson.mouth[1], placesJson.mouth[2]);
          const mouthLocalInHead = mouthRestWorld.clone().applyMatrix4(man.head.root.matrixWorld.clone().invert());
          const liveMouthWorld = (): Vec3 => {
            man.head.root.updateMatrixWorld(true);
            const v = mouthLocalInHead.clone().applyMatrix4(man.head.root.matrixWorld);
            return [v.x, v.y, v.z];
          };

          // Record rest anchors for film <-> rough parity check
          const pinnedMouth = placeOf("Sal.mouth", world, config)!;
          const restCigar = builtCigarTip()!;
          const restGlass = placeOf("thing:glass.Sal", world, config)!;
          const restSeatSal = placeOf("seat:Sal", world, config)!;
          const restHandL = readWorldPos(man.body.holds.L);
          const restHandR = readWorldPos(man.body.holds.R);
          tierRestAnchors[tier] = {
            mouth: pinnedMouth,
            cigar: restCigar,
            glass: restGlass,
            chips: restSeatSal,
            handL: restHandL,
            handR: restHandR,
          };

          expect(dist3(pinnedMouth, placesJson.mouth), `${tier} Sal.mouth matches places.json`).toBeLessThanOrEqual(1e-4);
          assertInRoomBounds(pinnedMouth, `${tier} rest Sal.mouth`);
          assertInRoomBounds(restCigar, `${tier} rest cigar`);
          assertInRoomBounds(restGlass, `${tier} rest glass.Sal`);
          assertInRoomBounds(restSeatSal, `${tier} rest seat:Sal`);
          assertInRoomBounds(restHandL, `${tier} rest holds.L`);
          assertInRoomBounds(restHandR, `${tier} rest holds.R`);

          const salGlassThing = world.things.list.find((t) => t.id === "glass.Sal")!;
          expect(salGlassThing, `${tier} glass.Sal exists`).toBeDefined();
          const salMoneyStacks = moneyOf(world.things, "Sal");
          expect(salMoneyStacks.length, `${tier} money.Sal stacks exist`).toBeGreaterThan(0);
          for (const st of salMoneyStacks) {
            const p = placeOf(`thing:${st.id}`, world, config);
            assertInRoomBounds(p, `${tier} rest thing:${st.id}`);
          }

          let maxMouthDriftM = 0;
          let maxCigarToMouthM = 0;
          let maxCigarToHandRM = 0;
          let minGlassToMouthSipM = Infinity;
          let maxGlassToHandLSipM = 0;
          let maxSmokeLagM = 0;
          let checkedSalSoundEvents = 0;

          const stepAndCheckCommon = (tick: number, phase: string): { mouthNow: Vec3; cigarNow: Vec3; handLNow: Vec3; handRNow: Vec3 } => {
            world.tick = tick;
            const inputs = stillInputs(tick, config);
            salSys.step(world, inputs, tick, ctx);
            soundSys.step(world, inputs, tick, ctx);
            drawer.draw(world, makeFrame(tick, tier, 1987));

            const mouthNow = liveMouthWorld();
            const cigarNow = builtCigarTip()!;
            const handLNow = readWorldPos(man.body.holds.L);
            const handRNow = readWorldPos(man.body.holds.R);

            smoke.set({ lamp: 1, neon: 1, bulb: [0, 1.61, 0], pivot: [0, 2.3, 0] }, makeFrame(tick, tier, 1987), clock.tickHz, cigarNow);
            const smokeOrigin = readSmokeStart(smoke, 0);
            const smokeLag = dist3(smokeOrigin, cigarNow);
            if (smokeLag > maxSmokeLagM) maxSmokeLagM = smokeLag;
            expect(smokeLag, `${tier} ${phase} tick=${tick} smoke lag`).toBeLessThanOrEqual(0.0005);

            assertInRoomBounds(mouthNow, `${tier} ${phase} live mouth`);
            assertInRoomBounds(cigarNow, `${tier} ${phase} live cigar`);
            assertInRoomBounds(handLNow, `${tier} ${phase} live holds.L`);
            assertInRoomBounds(handRNow, `${tier} ${phase} live holds.R`);
            assertInRoomBounds(world.men.Sal.mouth, `${tier} ${phase} world.men.Sal.mouth`);
            assertInRoomBounds(world.men.Sal.handL, `${tier} ${phase} world.men.Sal.handL`);
            assertInRoomBounds(world.men.Sal.handR, `${tier} ${phase} world.men.Sal.handR`);

            const mouthDrift = dist3(pinnedMouth, mouthNow);
            if (mouthDrift > maxMouthDriftM) maxMouthDriftM = mouthDrift;
            expect(mouthDrift, `${tier} ${phase} pinned Sal.mouth aligned with live mouth`).toBeLessThanOrEqual(IDLE_PLACES_WITHIN_M.mouth);

            if (man.head.own?.heldBy === null) {
              const d = dist3(cigarNow, mouthNow);
              if (d > maxCigarToMouthM) maxCigarToMouthM = d;
              expect(d, `${tier} ${phase} mouth-held cigar aligned with live mouth`).toBeLessThanOrEqual(0.18);
            } else if (man.head.own?.heldBy === "R") {
              const d = dist3(cigarNow, handRNow);
              if (d > maxCigarToHandRM) maxCigarToHandRM = d;
              expect(d, `${tier} ${phase} hand-held cigar aligned with holds.R`).toBeLessThanOrEqual(0.2);
            }

            return { mouthNow, cigarNow, handLNow, handRNow };
          };

          const checkNewSoundEvents = (prevCount: number, phase: string): number => {
            const added = world.sound.events.slice(prevCount);
            for (const ev of added) {
              if (ev.at !== null) {
                assertInRoomBounds(ev.at, `${tier} ${phase} sound ${ev.id} (${ev.source})`);
              }
              if (ev.source === "Sal.mouth") {
                expect(ev.at, `${tier} ${phase} Sal.mouth event has placement`).not.toBeNull();
                expect(dist3(ev.at!, pinnedMouth), `${tier} ${phase} Sal.mouth matches pinned mouth`).toBeLessThanOrEqual(1e-4);
                checkedSalSoundEvents++;
              } else if (ev.source === "seat:Sal" || ev.source === "table") {
                expect(ev.at, `${tier} ${phase} ${ev.source} event has placement`).not.toBeNull();
                checkedSalSoundEvents++;
              }
            }
            return world.sound.events.length;
          };

          let evCount = world.sound.events.length;
          let tick = 4;

          // Phase 1: SPEAKING (Sal.mouth line emission + live mouth/cigar alignment)
          world.talk.started = [
            { speaker: "Sal", lineId: "A1.06", what: "line", startTick: tick, endTick: tick + 60, cutTick: null, momentId: null },
          ];
          world.talk.speaking = [...world.talk.started];
          for (let i = 0; i < 40; i += k) {
            stepAndCheckCommon(tick, "speaking");
            evCount = checkNewSoundEvents(evCount, "speaking");
            world.talk.started = [];
            tick += k;
          }
          expect(
            world.sound.events.some((e) => e.kind === "line" && e.id === "A1.06" && e.source === "Sal.mouth"),
            `${tier} speaking emitted Sal.mouth line event`,
          ).toBe(true);

          // Phase 2: LAUGHING (laugh action + laugh line emission)
          world.men.Sal.action = "laugh";
          world.men.Sal.variant = 0;
          world.men.Sal.actionSince = tick;
          world.men.Sal.actionUntil = tick + 80;
          world.talk.started = [
            { speaker: "Sal", lineId: "A10.13", what: "line", startTick: tick, endTick: tick + 60, cutTick: null, momentId: null },
          ];
          world.talk.speaking = [...world.talk.started];
          for (let i = 0; i < 60; i += k) {
            stepAndCheckCommon(tick, "laughing");
            evCount = checkNewSoundEvents(evCount, "laughing");
            world.talk.started = [];
            tick += k;
          }
          expect(
            world.sound.events.some((e) => e.kind === "line" && e.id === "A10.13" && e.source === "Sal.mouth"),
            `${tier} laughing emitted Sal.mouth line event`,
          ).toBe(true);
          world.talk.speaking = [];

          // Phase 3: PUFFING CIGAR (puff in mouth + tap-ash cigar in right hand)
          for (const variant of [0, 1] as const) {
            world.men.Sal.action = "puff his cigar";
            world.men.Sal.variant = variant;
            world.men.Sal.actionSince = tick;
            world.men.Sal.actionUntil = tick + 180;
            for (let i = 0; i < 120; i += k) {
              stepAndCheckCommon(tick, `puff.v${variant}`);
              tick += k;
            }
          }

          // Phase 4: DRINKING (sip.1..3: glass.Sal carried in holds.L, cigar in holds.R)
          for (const variant of [0, 1, 2] as const) {
            const clipName = `sal.action.sip.${variant + 1}`;
            const clip = man.clips.get(clipName)!;
            const sipRow = salSipGlassRow({ name: clipName, step: 0, as: "PLAYS" }, clip.steps)!;
            expect(sipRow, `${tier} ${clipName} has sip glass row`).not.toBeNull();

            man.pose(clipName, sipRow.grab);
            man.root.updateMatrixWorld(true);
            const holdLAtGrab = readWorldPose(man.body.holds.L);

            world.men.Sal.action = "sip";
            world.men.Sal.variant = variant;
            world.men.Sal.actionSince = tick;
            world.men.Sal.actionUntil = tick + clip.steps * k;

            for (let step = 0; step < clip.steps; step++) {
              const { mouthNow, handLNow } = stepAndCheckCommon(tick, `${clipName}.s${step}`);
              const holdingGlass = salHoldsGlassAt({ name: clipName, step, as: "PLAYS" }, clip.steps);
              const glassPose = holdingGlass
                ? salSipGlassPose(readWorldPose(man.body.holds.L), holdLAtGrab, { p: salGlassThing.p, q: salGlassThing.q }, TABLE.feltY)
                : { p: salGlassThing.p, q: salGlassThing.q };

              assertInRoomBounds(glassPose.p, `${tier} ${clipName}.s${step} glass.Sal`);
              expect(glassPose.p[1], `${tier} ${clipName}.s${step} glass above felt`).toBeGreaterThanOrEqual(TABLE.feltY);

              if (holdingGlass) {
                const dHand = dist3(glassPose.p, handLNow);
                if (dHand > maxGlassToHandLSipM) maxGlassToHandLSipM = dHand;
                expect(dHand, `${tier} ${clipName}.s${step} glass aligned with holds.L`).toBeLessThanOrEqual(0.16);
                const dMouth = dist3(glassPose.p, mouthNow);
                if (dMouth < minGlassToMouthSipM) minGlassToMouthSipM = dMouth;
              }
              tick += k;
            }
          }
          expect(minGlassToMouthSipM, `${tier} glass approaches Sal's mouth during sip`).toBeLessThanOrEqual(0.28);

          // Phase 5: DEALING & CHIP PUSH (shuffle_started, ante_paid, move raise, pot_pushed, dealt cards)
          world.men.Sal.action = "deal";
          world.men.Sal.variant = 0;
          world.men.Sal.actionSince = tick;
          world.men.Sal.actionUntil = tick + 160;
          world.game.happenings = [
            { kind: "shuffle_started", tick, hand: 1 },
            { kind: "ante_paid", tick, hand: 1, seat: "Sal", stacks: 1, dollars: 1, allIn: false },
            {
              kind: "move",
              tick,
              hand: 1,
              seat: "Sal",
              round: "before_draw",
              move: "raise",
              stacks: 3,
              dollars: 3,
              lastRaiseAllowed: false,
              allIn: false,
              raisedWhose: "You",
              foldedWhenCheckWasFree: false,
              stacksSlidBack: 0,
              why: null,
            },
            { kind: "pot_pushed", tick, hand: 1, to: ["Sal"] },
          ];
          world.things.happened = [
            { what: "dealt", id: "card.0", at: [0.0, TABLE.feltY, -0.35], speed: 0.9, on: "Sal" },
            { what: "dealt", id: "card.1", at: [0.0, TABLE.feltY, 0.35], speed: 0.9, on: "You" },
          ];
          for (let i = 0; i < 60; i += k) {
            const { handLNow, handRNow } = stepAndCheckCommon(tick, "dealing-and-chips");
            evCount = checkNewSoundEvents(evCount, "dealing-and-chips");
            world.game.happenings = [];
            world.things.happened = [];
            // Verify Sal's live hands stay within table/seat working envelope during deal
            expect(dist3(handLNow, restSeatSal), `${tier} deal holds.L near Sal seat`).toBeLessThanOrEqual(0.9);
            expect(dist3(handRNow, restSeatSal), `${tier} deal holds.R near Sal seat`).toBeLessThanOrEqual(0.9);
            tick += k;
          }

          expect(
            world.sound.events.some((e) => e.id === "cards.riffle" && e.source === "seat:Sal"),
            `${tier} shuffle emitted cards.riffle at seat:Sal`,
          ).toBe(true);
          expect(
            world.sound.events.some((e) => e.id === "money.push" && e.source === "seat:Sal"),
            `${tier} chip push emitted money.push at seat:Sal`,
          ).toBe(true);
          expect(
            world.sound.events.some((e) => e.id === "money.rake" && e.source === "table"),
            `${tier} pot push emitted money.rake at table`,
          ).toBe(true);
          expect(checkedSalSoundEvents, `${tier} verified multiple Sal spatial sound events`).toBeGreaterThanOrEqual(5);

          console.log(
            `MEASURED Call 265 spatial audio (${tier}): events=${checkedSalSoundEvents} maxMouthDrift=${(maxMouthDriftM * 1000).toFixed(1)}mm maxCigarToMouth=${(maxCigarToMouthM * 1000).toFixed(1)}mm maxCigarToHandR=${(maxCigarToHandRM * 1000).toFixed(1)}mm minGlassToMouth=${(minGlassToMouthSipM * 1000).toFixed(1)}mm maxGlassToHandL=${(maxGlassToHandLSipM * 1000).toFixed(1)}mm maxSmokeLag=${(maxSmokeLagM * 1000).toFixed(4)}mm`,
          );

          smoke.dispose();
          drawer.dispose?.();
        }

        // Cross-tier spatial anchor parity: film and rough rest anchors must agree within 2 mm
        for (const key of ["mouth", "cigar", "glass", "chips", "handL", "handR"] as const) {
          const d = dist3(tierRestAnchors.film[key]!, tierRestAnchors.rough[key]!);
          expect(d, `film vs rough parity for ${key} anchor`).toBeLessThanOrEqual(0.002);
        }
      } finally {
        clearPlaces();
      }
    });
  });
});
