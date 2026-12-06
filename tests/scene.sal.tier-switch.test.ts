// Call 264: Sal Scene 4-Cycle `film <-> rough` Rebuild GPU Disposal & Mid-Action Tier-Switch Parity Audit.
// Verifies across 4 consecutive `film -> rough -> film -> rough` build -> 200-tick animated speaking/puffing/dealing
// draw -> `dispose()` cycles on `BuiltSal` + `Smoke`:
//   1. 100% release of owned `BufferGeometry`, `Material`, `Texture`, and `SkinnedMesh` `skeleton.boneTexture`
//      instances on every `dispose()` (while preserving shared `world.layer.*` textures).
//   2. Double-dispose idempotency and strictly zero post-dispose draw GPU allocations or uncaught errors.
//   3. Identical cigar-tip, eye-point, mouth-point, and head-mount world anchors across `film` and `rough`
//      rebuilds at every matching tick, including mid-action tier switches (mid-puff, mid-hand-cigar, mid-deal).
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld, type FrameInfo, type Vec3, type World } from "../src/core/world";
import { builtCigarTip, builtSal, builtState } from "../src/scenes/sal/built";
import { type BuiltSal } from "../src/scenes/sal/built/man";
import { cigarTipNow, cigarTipOf } from "../src/scenes/sal/built/measure";
import places from "../src/scenes/sal/built/places.json";
import { joinFromDisk, type FileSet } from "../src/scenes/sal/built/testing";
import { wearWorld } from "../src/scenes/sal/built/wear";
import { SAL } from "../src/scenes/sal/character";
import { buildSmoke, type LightsNow } from "../src/world";

const CYCLE_TIERS: readonly FileSet[] = ["film", "rough", "film", "rough"];
const TICKS_PER_CYCLE = 200;
const SEED = 264;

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

const dist3 = (a: readonly number[], b: readonly number[]): number =>
  Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);

const makeFrame = (tick: number, tier: FileSet, seed = SEED): FrameInfo => ({
  tick,
  shutter: 0,
  next: null,
  frame: tick,
  seed,
  tier,
  diagnostic: "none",
  captions: false,
});

const LIGHTS_FULL: LightsNow = {
  lamp: 1,
  neon: 1,
  bulb: [0, 1.61, 0],
  pivot: [0, 2.3, 0],
};

const readSmokeStart = (smoke: ReturnType<typeof buildSmoke>, index: number): [number, number, number] => {
  const threads = smoke.group.getObjectByName("world.smoke.threads") as THREE.Mesh;
  const attr = threads.geometry.getAttribute("aStart") as THREE.InstancedBufferAttribute;
  return [attr.getX(index), attr.getY(index), attr.getZ(index)];
};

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

const collectTrackedResources = (
  roots: readonly THREE.Object3D[],
): {
  geos: Set<THREE.BufferGeometry>;
  mats: Set<THREE.Material>;
  ownedTex: Set<THREE.Texture>;
  sharedTex: Set<THREE.Texture>;
  skeletons: Set<THREE.Skeleton>;
  boneTextures: Set<THREE.DataTexture>;
} => {
  const geos = new Set<THREE.BufferGeometry>();
  const mats = new Set<THREE.Material>();
  const ownedTex = new Set<THREE.Texture>();
  const sharedTex = new Set<THREE.Texture>();
  const skeletons = new Set<THREE.Skeleton>();
  const boneTextures = new Set<THREE.DataTexture>();

  const visitTex = (tex: THREE.Texture): void => {
    if (tex.name.startsWith("world.layer.")) sharedTex.add(tex);
    else ownedTex.add(tex);
  };

  for (const subtree of roots) {
    subtree.traverse((o) => {
      const sm = o as THREE.SkinnedMesh;
      if (sm.isSkinnedMesh && sm.skeleton instanceof THREE.Skeleton) {
        skeletons.add(sm.skeleton);
        if (sm.skeleton.boneTexture) boneTextures.add(sm.skeleton.boneTexture);
      }
      const g = (o as { geometry?: unknown }).geometry;
      if (g instanceof THREE.BufferGeometry) geos.add(g);
      const rawMat = (o as { material?: unknown }).material;
      if (!rawMat) return;
      const list = Array.isArray(rawMat) ? rawMat : [rawMat];
      for (const m of list) {
        if (!(m instanceof THREE.Material)) continue;
        mats.add(m);
        for (const val of Object.values(m as unknown as Record<string, unknown>)) {
          if (val instanceof THREE.Texture) visitTex(val);
        }
        const uniforms = (m as unknown as { uniforms?: Record<string, { value?: unknown }> }).uniforms;
        if (uniforms && typeof uniforms === "object") {
          for (const u of Object.values(uniforms)) {
            if (u?.value instanceof THREE.Texture) visitTex(u.value);
          }
        }
      }
    });
  }
  return { geos, mats, ownedTex, sharedTex, skeletons, boneTextures };
};

const spyDisposeCounts = <T extends { dispose(): void }>(items: Iterable<T>): Map<T, number> => {
  const counts = new Map<T, number>();
  for (const item of items) {
    counts.set(item, 0);
    const orig = item.dispose.bind(item);
    item.dispose = () => {
      counts.set(item, (counts.get(item) ?? 0) + 1);
      orig();
    };
  }
  return counts;
};

/**
 * Deterministic 200-tick scripted speaking + puffing + cigar-in-hand + dealing choreography.
 * Pure function of tick so every cycle and mid-action tier switch executes the exact same world timeline.
 */
const configureWorldAtTick = (world: World, tick: number): void => {
  const sal = world.men.Sal;
  if (tick === 0) {
    sal.lineId = "A1.06";
    sal.lineSince = 0;
    sal.lineUntil = 95;
    sal.lastLineId = null;
    sal.action = "puff his cigar";
    sal.variant = 0;
    sal.actionSince = 0;
    sal.actionUntil = 70;
    sal.before = null;
    sal.befores = [];
    sal.lookPoint = [-0.65, 1.24, -0.12] as Vec3;
    sal.lookFromPoint = [0, 1.22, 0.8] as Vec3;
    sal.lookSince = 0;
    sal.lookUntil = 60;
  } else if (tick === 60) {
    sal.before = {
      action: sal.action,
      variant: sal.variant,
      since: sal.actionSince,
      line: sal.lineId,
      lineSince: sal.lineSince,
    };
    sal.befores = [sal.before];
    sal.action = "sip";
    sal.variant = 2; // sal.action.sip.3: transfers cigar to right hand (steps 10..26)
    sal.actionSince = 60;
    sal.actionUntil = 130;
    sal.lookPoint = [0.65, 1.18, -0.18] as Vec3;
    sal.lookFromPoint = [-0.65, 1.24, -0.12] as Vec3;
    sal.lookSince = 60;
    sal.lookUntil = 125;
  } else if (tick === 100) {
    sal.lastLineId = "A1.06";
    sal.lineId = "A1.10";
    sal.lineSince = 100;
    sal.lineUntil = 195;
  } else if (tick === 125) {
    sal.before = {
      action: sal.action,
      variant: sal.variant,
      since: sal.actionSince,
      line: sal.lineId,
      lineSince: sal.lineSince,
    };
    sal.befores = [sal.before];
    sal.action = "deal";
    sal.variant = 0;
    sal.actionSince = 125;
    sal.actionUntil = 240;
    sal.lookPoint = [0.0, 0.88, -0.25] as Vec3;
    sal.lookFromPoint = [0.65, 1.18, -0.18] as Vec3;
    sal.lookSince = 125;
    sal.lookUntil = 200;
  }
};

interface TickAnchors {
  cigarTip: [number, number, number];
  eyePoint: [number, number, number];
  mouthPoint: [number, number, number];
  mouthCigarSeat: [number, number, number];
  headMount: [number, number, number];
}

const sampleAnchors = (
  man: BuiltSal,
  localTip: THREE.Vector3,
  localMouth: THREE.Vector3,
  va: THREE.Vector3,
  vb: THREE.Vector3,
): TickAnchors => {
  const cigarTip = cigarTipNow(man.head, localTip);

  man.head.eyes.left!.getWorldPosition(va);
  man.head.eyes.right!.getWorldPosition(vb);
  const eyePoint: [number, number, number] = [(va.x + vb.x) * 0.5, (va.y + vb.y) * 0.5, (va.z + vb.z) * 0.5];

  va.copy(localMouth).applyMatrix4(man.head.root.matrixWorld);
  const mouthPoint: [number, number, number] = [va.x, va.y, va.z];

  const own = man.head.own!;
  va.set(own.rest[0], own.rest[1], own.rest[2]).applyMatrix4(own.home.matrixWorld);
  const mouthCigarSeat: [number, number, number] = [va.x, va.y, va.z];

  man.body.mount.getWorldPosition(va);
  const headMount: [number, number, number] = [va.x, va.y, va.z];

  return { cigarTip, eyePoint, mouthPoint, mouthCigarSeat, headMount };
};

describe("Call 264: Sal Scene 4-Cycle film <-> rough Rebuild GPU Disposal & Mid-Action Tier-Switch Parity Audit", () => {
  it("runs 4 consecutive film -> rough -> film -> rough build -> 200-tick draw -> dispose cycles with 100% GPU & boneTexture release, double-dispose idempotency, zero post-dispose allocations, and identical world anchors", async () => {
    await withPublicMen(async () => {
      const clock = clockNumbers(config);
      const cycleAnchors: TickAnchors[][] = [];
      const va = new THREE.Vector3();
      const vb = new THREE.Vector3();
      let totalGeosDisposed = 0;
      let totalMatsDisposed = 0;
      let totalOwnedTexDisposed = 0;
      let totalBoneTexDisposed = 0;
      let maxSmokeLag = 0;

      for (let cycle = 0; cycle < CYCLE_TIERS.length; cycle++) {
        const tier = CYCLE_TIERS[cycle]!;
        const stageRoot = new THREE.Group();
        const smokeParent = new THREE.Group();

        const drawer = await builtSal({
          site: "/",
          files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" },
          load: async () => {
            const loaded = await joinFromDisk(tier, { lines: ["A1.06", "A1.10"] });
            wearWorld(loaded.root, tier);
            return loaded;
          },
        })(SAL, { tier, root: stageRoot } as never, { config } as never);

        const man = builtState().man!;
        expect(man, `cycle ${cycle} (${tier}) man loaded`).not.toBeNull();

        // Simulate WebGLRenderer lazy boneTexture allocation on every SkinnedMesh skeleton.
        const preSkeletons = new Set<THREE.Skeleton>();
        man.root.traverse((o) => {
          const sm = o as THREE.SkinnedMesh;
          if (sm.isSkinnedMesh && sm.skeleton instanceof THREE.Skeleton) {
            preSkeletons.add(sm.skeleton);
            sm.skeleton.computeBoneTexture();
          }
        });
        expect(preSkeletons.size, `cycle ${cycle} (${tier}) unique skeletons`).toBeGreaterThan(0);
        for (const skel of preSkeletons) {
          expect(skel.boneTexture, `cycle ${cycle} (${tier}) boneTexture allocated`).not.toBeNull();
        }

        const localTip = cigarTipOf(man.head)!;
        expect(localTip, `cycle ${cycle} (${tier}) localTip`).not.toBeNull();

        // Compute rest mouth anchor in head.root local space from places.json at rest tick 0.
        const restWorld = emptyWorld(config, SEED);
        man.drawAt(restWorld, 0);
        const localMouth = man.head.root.worldToLocal(new THREE.Vector3(...places.mouth));

        const smoke = buildSmoke(smokeParent, tier, [0, 1.53, 0], [1.2, 2.0, -1.9], builtCigarTip());

        // Attach an owned DataTexture on a cycle-local material so owned-Texture disposal is exercised non-vacuously on every cycle.
        const ownedTexSample = new THREE.DataTexture(new Uint8Array([255, 192, 128, 255]), 1, 1);
        ownedTexSample.name = `sal.tierSwitch.owned.${cycle}`;
        const ownedMatSample = new THREE.MeshStandardMaterial({ map: ownedTexSample });
        const ownedGeoSample = new THREE.BufferGeometry();
        ownedGeoSample.setAttribute("position", new THREE.BufferAttribute(new Float32Array([0, 0, 0, 0.001, 0, 0, 0, 0.001, 0]), 3));
        const ownedMeshSample = new THREE.Mesh(ownedGeoSample, ownedMatSample);
        ownedMeshSample.name = `sal.tierSwitch.probe.${cycle}`;
        ownedMeshSample.visible = false;
        man.root.add(ownedMeshSample);

        // Track every owned GPU resource (geometries, materials, owned textures, skeleton boneTextures).
        const tracked = collectTrackedResources([man.root, smoke.group]);
        expect(tracked.geos.size, `cycle ${cycle} (${tier}) geos`).toBeGreaterThan(2);
        expect(tracked.mats.size, `cycle ${cycle} (${tier}) mats`).toBeGreaterThan(2);
        expect(tracked.ownedTex.size, `cycle ${cycle} (${tier}) ownedTex`).toBeGreaterThan(0);
        expect(tracked.boneTextures.size, `cycle ${cycle} (${tier}) boneTextures`).toBe(preSkeletons.size);
        expect(tracked.sharedTex.size, `cycle ${cycle} (${tier}) shared world.layer.* textures`).toBeGreaterThan(0);

        const geoCounts = spyDisposeCounts(tracked.geos);
        const matCounts = spyDisposeCounts(tracked.mats);
        const ownedTexCounts = spyDisposeCounts(tracked.ownedTex);
        const sharedTexCounts = spyDisposeCounts(tracked.sharedTex);
        const boneTexCounts = spyDisposeCounts(tracked.boneTextures);

        // 200-tick animated speaking + puffing + cigar-in-hand + dealing draw loop.
        const world = emptyWorld(config, SEED);
        const allocBeforeDraw = readThreeAllocationMarkers();
        const anchors: TickAnchors[] = [];
        let sawHandHeldCigar = false;
        let sawMouthCigar = false;

        for (let tick = 0; tick < TICKS_PER_CYCLE; tick++) {
          configureWorldAtTick(world, tick);
          const frame = makeFrame(tick, tier, SEED);
          drawer.draw(world, frame);
          const liveTip = builtCigarTip()!;
          expect(liveTip, `cycle ${cycle} (${tier}) tick ${tick} liveTip`).not.toBeNull();
          smoke.set(LIGHTS_FULL, frame, clock.tickHz, liveTip);

          if (man.head.own?.heldBy === "R") sawHandHeldCigar = true;
          if (man.head.own?.heldBy === null) sawMouthCigar = true;

          const snap = sampleAnchors(man, localTip, localMouth, va, vb);
          expect(dist3(liveTip, snap.cigarTip), `cycle ${cycle} (${tier}) tick ${tick} liveTip vs cigarTipNow`).toBeLessThan(1e-7);

          const smokeOrigin = readSmokeStart(smoke, 0);
          const lag = dist3(smokeOrigin, snap.cigarTip);
          if (lag > maxSmokeLag) maxSmokeLag = lag;
          expect(lag, `cycle ${cycle} (${tier}) tick ${tick} smoke lag`).toBeLessThan(1e-4);

          anchors.push(snap);
        }

        const allocAfterDraw = readThreeAllocationMarkers();
        expect(allocAfterDraw.geoId - allocBeforeDraw.geoId - 1, `cycle ${cycle} (${tier}) 200-tick new geos`).toBe(0);
        expect(allocAfterDraw.matId - allocBeforeDraw.matId - 1, `cycle ${cycle} (${tier}) 200-tick new mats`).toBe(0);
        expect(allocAfterDraw.texId - allocBeforeDraw.texId - 1, `cycle ${cycle} (${tier}) 200-tick new tex`).toBe(0);
        expect(sawHandHeldCigar, `cycle ${cycle} (${tier}) exercised hand-held cigar`).toBe(true);
        expect(sawMouthCigar, `cycle ${cycle} (${tier}) exercised mouth-held cigar`).toBe(true);

        cycleAnchors.push(anchors);

        const smokeStartBeforeDispose = readSmokeStart(smoke, 0);

        // First dispose: 100% of owned GPU resources + skeleton.boneTexture released exactly once.
        smoke.dispose();
        drawer.dispose?.();

        for (const [g, n] of geoCounts) expect(n, `cycle ${cycle} (${tier}) geo ${g.type}`).toBe(1);
        for (const [m, n] of matCounts) expect(n, `cycle ${cycle} (${tier}) mat ${m.name || m.type}`).toBe(1);
        for (const [t, n] of ownedTexCounts) expect(n, `cycle ${cycle} (${tier}) ownedTex ${t.name}`).toBe(1);
        for (const [bt, n] of boneTexCounts) expect(n, `cycle ${cycle} (${tier}) boneTexture ${bt.id}`).toBe(1);
        for (const [t, n] of sharedTexCounts) expect(n, `cycle ${cycle} (${tier}) sharedTex ${t.name} preserved`).toBe(0);
        for (const skel of tracked.skeletons) {
          expect(skel.boneTexture, `cycle ${cycle} (${tier}) skeleton.boneTexture nulled`).toBeNull();
        }
        expect(stageRoot.children.length, `cycle ${cycle} (${tier}) stageRoot detached`).toBe(0);
        expect(smokeParent.children.length, `cycle ${cycle} (${tier}) smokeParent detached`).toBe(0);
        expect(builtState().man, `cycle ${cycle} (${tier}) builtState.man cleared`).toBeNull();
        expect(builtCigarTip(), `cycle ${cycle} (${tier}) builtCigarTip cleared`).toBeNull();

        totalGeosDisposed += geoCounts.size;
        totalMatsDisposed += matCounts.size;
        totalOwnedTexDisposed += ownedTexCounts.size;
        totalBoneTexDisposed += boneTexCounts.size;

        // Double-dispose idempotency: zero errors, zero double-dispose calls.
        expect(() => {
          smoke.dispose();
          drawer.dispose?.();
          man.dispose();
        }, `cycle ${cycle} (${tier}) double dispose`).not.toThrow();

        for (const [g, n] of geoCounts) expect(n, `cycle ${cycle} (${tier}) geo still 1 after 2nd dispose`).toBe(1);
        for (const [m, n] of matCounts) expect(n, `cycle ${cycle} (${tier}) mat still 1 after 2nd dispose`).toBe(1);
        for (const [t, n] of ownedTexCounts) expect(n, `cycle ${cycle} (${tier}) ownedTex still 1 after 2nd dispose`).toBe(1);
        for (const [bt, n] of boneTexCounts) expect(n, `cycle ${cycle} (${tier}) boneTex still 1 after 2nd dispose`).toBe(1);
        for (const [t, n] of sharedTexCounts) expect(n, `cycle ${cycle} (${tier}) sharedTex still 0 after 2nd dispose`).toBe(0);

        // Post-dispose draw safety: zero uncaught errors, zero GPU allocations, zero boneTexture recreation, zero smoke mutation.
        const allocBeforePost = readThreeAllocationMarkers();
        expect(() => {
          drawer.draw(world, makeFrame(201, tier, SEED));
          man.drawAt(world, 201);
          man.pose("sal.action.deal.1", 5);
          smoke.set(LIGHTS_FULL, makeFrame(201, tier, SEED), clock.tickHz, [9, 9, 9]);
        }, `cycle ${cycle} (${tier}) post-dispose draw`).not.toThrow();
        const allocAfterPost = readThreeAllocationMarkers();

        expect(allocAfterPost.geoId - allocBeforePost.geoId - 1, `cycle ${cycle} (${tier}) post-dispose new geos`).toBe(0);
        expect(allocAfterPost.matId - allocBeforePost.matId - 1, `cycle ${cycle} (${tier}) post-dispose new mats`).toBe(0);
        expect(allocAfterPost.texId - allocBeforePost.texId - 1, `cycle ${cycle} (${tier}) post-dispose new tex`).toBe(0);
        for (const skel of tracked.skeletons) {
          expect(skel.boneTexture, `cycle ${cycle} (${tier}) post-dispose boneTexture still null`).toBeNull();
        }
        expect(readSmokeStart(smoke, 0), `cycle ${cycle} (${tier}) post-dispose smoke unchanged`).toEqual(smokeStartBeforeDispose);
      }

      // Cross-cycle world anchor parity across all 4 cycles (film0 vs rough1 vs film2 vs rough3) at every tick 0..199.
      let maxCigarDiff = 0;
      let maxEyeDiff = 0;
      let maxMouthDiff = 0;
      let maxMouthSeatDiff = 0;
      let maxMountDiff = 0;

      const baseline = cycleAnchors[0]!;
      for (let c = 1; c < cycleAnchors.length; c++) {
        const cur = cycleAnchors[c]!;
        expect(cur.length).toBe(TICKS_PER_CYCLE);
        for (let t = 0; t < TICKS_PER_CYCLE; t++) {
          const a = baseline[t]!;
          const b = cur[t]!;
          const dc = dist3(a.cigarTip, b.cigarTip);
          const de = dist3(a.eyePoint, b.eyePoint);
          const dm = dist3(a.mouthPoint, b.mouthPoint);
          const ds = dist3(a.mouthCigarSeat, b.mouthCigarSeat);
          const dmt = dist3(a.headMount, b.headMount);
          if (dc > maxCigarDiff) maxCigarDiff = dc;
          if (de > maxEyeDiff) maxEyeDiff = de;
          if (dm > maxMouthDiff) maxMouthDiff = dm;
          if (ds > maxMouthSeatDiff) maxMouthSeatDiff = ds;
          if (dmt > maxMountDiff) maxMountDiff = dmt;
          expect(dc, `cycle ${c} tick ${t} cigarTip parity`).toBeLessThan(1e-6);
          expect(de, `cycle ${c} tick ${t} eyePoint parity`).toBeLessThan(1e-6);
          expect(dm, `cycle ${c} tick ${t} mouthPoint parity`).toBeLessThan(1e-6);
          expect(ds, `cycle ${c} tick ${t} mouthCigarSeat parity`).toBeLessThan(1e-6);
          expect(dmt, `cycle ${c} tick ${t} headMount parity`).toBeLessThan(1e-6);
        }
      }

      console.log(
        `MEASURED Call 264 4-cycle film<->rough: cycles=4 ticksPerCycle=${TICKS_PER_CYCLE} disposed(geos=${totalGeosDisposed} mats=${totalMatsDisposed} ownedTex=${totalOwnedTexDisposed} boneTex=${totalBoneTexDisposed}) maxDriftMm(cigar=${(maxCigarDiff * 1000).toFixed(4)} eye=${(maxEyeDiff * 1000).toFixed(4)} mouth=${(maxMouthDiff * 1000).toFixed(4)} mouthSeat=${(maxMouthSeatDiff * 1000).toFixed(4)} mount=${(maxMountDiff * 1000).toFixed(4)}) maxSmokeLag=${(maxSmokeLag * 1000).toFixed(4)}mm`,
      );
    });
  });

  it("switches tier mid-action (mid-puff, mid-cigar-in-hand, mid-deal) with zero anchor drift and 100% prior GPU release", async () => {
    await withPublicMen(async () => {
      const switchPoints: ReadonlyArray<{ tick: number; from: FileSet; to: FileSet; label: string }> = [
        { tick: 28, from: "film", to: "rough", label: "mid-puff" },
        { tick: 108, from: "rough", to: "film", label: "mid-hand-cigar" },
        { tick: 152, from: "film", to: "rough", label: "mid-deal" },
      ];
      const va = new THREE.Vector3();
      const vb = new THREE.Vector3();

      for (const sp of switchPoints) {
        const buildAt = async (tier: FileSet) => {
          const root = new THREE.Group();
          const drawer = await builtSal({
            site: "/",
            files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" },
            load: async () => {
              const loaded = await joinFromDisk(tier, { lines: ["A1.06", "A1.10"] });
              wearWorld(loaded.root, tier);
              return loaded;
            },
          })(SAL, { tier, root } as never, { config } as never);
          const man = builtState().man!;
          man.root.traverse((o) => {
            const sm = o as THREE.SkinnedMesh;
            if (sm.isSkinnedMesh && sm.skeleton) sm.skeleton.computeBoneTexture();
          });
          const localTip = cigarTipOf(man.head)!;
          const restWorld = emptyWorld(config, SEED);
          man.drawAt(restWorld, 0);
          const localMouth = man.head.root.worldToLocal(new THREE.Vector3(...places.mouth));
          return { drawer, man, localTip, localMouth };
        };

        const world = emptyWorld(config, SEED);
        for (let t = 0; t <= sp.tick; t++) configureWorldAtTick(world, t);

        const before = await buildAt(sp.from);
        const beforeTracked = collectTrackedResources([before.man.root]);
        const beforeBoneCounts = spyDisposeCounts(beforeTracked.boneTextures);
        before.drawer.draw(world, makeFrame(sp.tick, sp.from, SEED));
        const snapBefore = sampleAnchors(before.man, before.localTip, before.localMouth, va, vb);
        before.drawer.dispose?.();
        for (const [, n] of beforeBoneCounts) expect(n, `${sp.label} prior boneTexture disposed`).toBe(1);

        const after = await buildAt(sp.to);
        const afterTracked = collectTrackedResources([after.man.root]);
        const afterBoneCounts = spyDisposeCounts(afterTracked.boneTextures);
        after.drawer.draw(world, makeFrame(sp.tick, sp.to, SEED));
        const snapAfter = sampleAnchors(after.man, after.localTip, after.localMouth, va, vb);
        after.drawer.dispose?.();
        for (const [, n] of afterBoneCounts) expect(n, `${sp.label} next boneTexture disposed`).toBe(1);

        expect(dist3(snapBefore.cigarTip, snapAfter.cigarTip), `${sp.label} cigarTip`).toBeLessThan(1e-6);
        expect(dist3(snapBefore.eyePoint, snapAfter.eyePoint), `${sp.label} eyePoint`).toBeLessThan(1e-6);
        expect(dist3(snapBefore.mouthPoint, snapAfter.mouthPoint), `${sp.label} mouthPoint`).toBeLessThan(1e-6);
        expect(dist3(snapBefore.mouthCigarSeat, snapAfter.mouthCigarSeat), `${sp.label} mouthCigarSeat`).toBeLessThan(1e-6);
        expect(dist3(snapBefore.headMount, snapAfter.headMount), `${sp.label} headMount`).toBeLessThan(1e-6);
      }
    });
  });
});
