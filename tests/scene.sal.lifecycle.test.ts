// Call 260: Sal Scene GPU Disposal, 1,000-Tick Zero-GPU-Allocation & Repeated Lifecycle Audit.
// Verifies across both `film` and `rough` tiers:
//   1. Idempotent GPU disposal: `BuiltSal.dispose()`, `Drawer.dispose()`, `buildMan.dispose()`,
//      `wearWorld()`, `makeManSystem()` rebuilds, and `Smoke.dispose()` dispose every created
//      `BufferGeometry`, `Material`, `ShaderMaterial`, and owned `Texture` exactly once (while
//      preserving shared `world.layer.*` textures), and calling `dispose()` twice throws zero
//      errors and performs zero double-dispose / state corruption.
//   2. 1,000-tick zero-GPU-allocation stability: 1,000 consecutive ticks across real baked speech,
//      5-target eye gaze, blinks, actions, mid-clip interrupts, and smoke allocate strictly 0 new
//      `BufferGeometry`, `Material`, or `Texture` instances and keep all transforms, morphs, and
//      smoke uniforms strictly finite.
//   3. Repeated `mount -> animate -> mid-clip interrupt -> night-reset -> dispose` cycles
//      (including `film <-> rough` switching): deterministic state reset with zero stale cigar,
//      whiskey glass, smoke, or pose carry-over.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config, look } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { markStandIn } from "../src/core/parts";
import { emptyWorld, type Ctx, type FrameInfo, type Stage, type Vec3, type World } from "../src/core/world";
import { builtCigarTip, builtSal, builtState } from "../src/scenes/sal/built";
import { type BuiltSal } from "../src/scenes/sal/built/man";
import { cigarTipNow, cigarTipOf } from "../src/scenes/sal/built/measure";
import { boneNumbers, joinFromDisk, type FileSet } from "../src/scenes/sal/built/testing";
import { wearWorld } from "../src/scenes/sal/built/wear";
import { SAL } from "../src/scenes/sal/character";
import { buildMan } from "../src/scenes/sal/puppet/draw";
import { makeManSystem } from "../src/scenes/sal/puppet/system";
import { system as tableSystem } from "../src/scenes/table";
import { buildSmoke, type LightsNow } from "../src/world";

const TIERS: readonly FileSet[] = ["film", "rough"];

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

const makeFrame = (tick: number, tier: FileSet, seed = 2): FrameInfo => ({
  tick,
  shutter: 0,
  next: null,
  frame: tick,
  seed,
  tier,
  diagnostic: "none",
  captions: false,
});

const lightsFull: LightsNow = {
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

const collectSubtreeResources = (
  roots: readonly THREE.Object3D[],
): {
  geos: Set<THREE.BufferGeometry>;
  mats: Set<THREE.Material>;
  ownedTex: Set<THREE.Texture>;
  sharedTex: Set<THREE.Texture>;
} => {
  const geos = new Set<THREE.BufferGeometry>();
  const mats = new Set<THREE.Material>();
  const ownedTex = new Set<THREE.Texture>();
  const sharedTex = new Set<THREE.Texture>();

  const visitTex = (tex: THREE.Texture): void => {
    if (tex.name.startsWith("world.layer.")) sharedTex.add(tex);
    else ownedTex.add(tex);
  };

  for (const subtree of roots) {
    subtree.traverse((o) => {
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
  return { geos, mats, ownedTex, sharedTex };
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
  expect(Number.isInteger(out.geoId) && Number.isInteger(out.matId) && Number.isInteger(out.texId)).toBe(true);
  return out;
};

const assertFiniteState = (
  man: BuiltSal,
  smoke: ReturnType<typeof buildSmoke>,
  label: string,
): void => {
  const p = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const s = new THREE.Vector3();
  for (const b of man.bones) {
    b.getWorldPosition(p);
    b.getWorldQuaternion(q);
    b.getWorldScale(s);
    expect(Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z), `${label} bone ${b.name} pos`).toBe(true);
    expect(
      Number.isFinite(q.x) && Number.isFinite(q.y) && Number.isFinite(q.z) && Number.isFinite(q.w),
      `${label} bone ${b.name} quat`,
    ).toBe(true);
    expect(Number.isFinite(s.x) && Number.isFinite(s.y) && Number.isFinite(s.z), `${label} bone ${b.name} scale`).toBe(true);
  }
  for (const skin of man.head.skins) {
    const inf = skin.mesh.morphTargetInfluences!;
    for (let i = 0; i < inf.length; i++) {
      const w = inf[i]!;
      expect(Number.isFinite(w) && w >= 0 && w <= 1, `${label} ${skin.mesh.name} morph[${i}]`).toBe(true);
    }
  }
  for (const name of ["world.smoke.sheets", "world.smoke.threads"]) {
    const mesh = smoke.group.getObjectByName(name) as THREE.Mesh;
    const uniforms = (mesh.material as unknown as { uniforms: Record<string, { value: unknown }> }).uniforms;
    for (const [k, u] of Object.entries(uniforms)) {
      const v = u.value;
      if (typeof v === "number") {
        expect(Number.isFinite(v), `${label} ${name}.${k}`).toBe(true);
      } else if (v instanceof THREE.Vector3) {
        expect(Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z), `${label} ${name}.${k}`).toBe(true);
      } else if (v instanceof THREE.Vector4) {
        expect(
          Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z) && Number.isFinite(v.w),
          `${label} ${name}.${k}`,
        ).toBe(true);
      } else if (v instanceof THREE.Color) {
        expect(Number.isFinite(v.r) && Number.isFinite(v.g) && Number.isFinite(v.b), `${label} ${name}.${k}`).toBe(true);
      }
    }
  }
};

const GAZE_TARGETS: ReadonlyArray<{ point: Vec3; variant: 0 | 1 | 2 }> = [
  { point: [-0.85, 1.25, -0.15], variant: 0 },
  { point: [0.85, 1.25, -0.15], variant: 1 },
  { point: [0.0, 0.85, -0.35], variant: 2 },
  { point: [0.0, 1.28, 0.85], variant: 0 },
  { point: [0.0, 0.78, 0.0], variant: 1 },
];

const SPEECH_LINES: readonly string[] = ["A1.06", "A1.10", "A10.13"];

const ACTIONS_CYCLE: ReadonlyArray<{ action: string; variant: number; durationTicks: number }> = [
  { action: "deal", variant: 0, durationTicks: 120 },
  { action: "look at his cards", variant: 0, durationTicks: 84 },
  { action: "puff his cigar", variant: 0, durationTicks: 92 },
  { action: "sip", variant: 2, durationTicks: 64 }, // interrupted mid-hand-hold
  { action: "fold", variant: 0, durationTicks: 32 },
  { action: "laugh", variant: 0, durationTicks: 76 },
  { action: "push the pot", variant: 0, durationTicks: 72 },
  { action: "idle", variant: 0, durationTicks: 48 },
];

describe("Call 260: Sal Scene GPU Disposal, 1,000-Tick Zero-GPU-Allocation & Repeated Lifecycle Audit", () => {
  it("disposes every BufferGeometry, Material, ShaderMaterial, and owned Texture cleanly and idempotently on double-dispose (film & rough)", async () => {
    await withPublicMen(async () => {
      for (const tier of TIERS) {
        const stageRoot = new THREE.Group();
        const drawer = await builtSal({
          site: "/",
          files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" },
          load: async () => {
            const loaded = await joinFromDisk(tier);
            wearWorld(loaded.root, tier);
            return loaded;
          },
        })(SAL, { tier, root: stageRoot } as never, { config } as never);

        const man = builtState().man!;
        expect(man).not.toBeNull();

        // Attach a custom ShaderMaterial mesh with both an owned DataTexture uniform and a shared world.layer texture
        // to verify custom ShaderMaterial + uniform texture disposal and shared-layer preservation.
        const customGeo = new THREE.BufferGeometry();
        customGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]), 3));
        const ownedUniformTex = new THREE.DataTexture(new Uint8Array([255, 128, 64, 255]), 1, 1);
        ownedUniformTex.name = "sal.custom.owned";
        const sharedUniformTex = new THREE.DataTexture(new Uint8Array([64, 128, 255, 255]), 1, 1);
        sharedUniformTex.name = "world.layer.synthetic";
        const customShaderMat = new THREE.ShaderMaterial({
          uniforms: {
            uOwned: { value: ownedUniformTex },
            uShared: { value: sharedUniformTex },
          },
          vertexShader: "void main() { gl_Position = vec4(position, 1.0); }",
          fragmentShader: "void main() { gl_FragColor = vec4(1.0); }",
        });
        const customMesh = new THREE.Mesh(customGeo, customShaderMat);
        customMesh.name = "sal.custom.shaderMesh";
        man.root.add(customMesh);

        const smokeParent = new THREE.Group();
        const smoke = buildSmoke(smokeParent, tier, [0, 1.53, 0], [1.2, 2.0, -1.9], builtCigarTip());

        // Move cigar to right hand mid-sip before disposal to verify held own.node is also disposed.
        const world = emptyWorld(config, 2);
        man.drawAt(world, 64, { play: { name: "sal.action.sip.3", step: 16 } });
        expect(man.head.own?.heldBy).toBe("R");

        const { geos, mats, ownedTex, sharedTex } = collectSubtreeResources([man.root, smoke.group]);
        expect(geos.size).toBeGreaterThan(2);
        expect(mats.size).toBeGreaterThan(2);
        expect(mats.has(customShaderMat)).toBe(true);
        expect(ownedTex.has(ownedUniformTex)).toBe(true);
        expect(sharedTex.has(sharedUniformTex)).toBe(true);

        const geoCounts = spyDisposeCounts(geos);
        const matCounts = spyDisposeCounts(mats);
        const ownedTexCounts = spyDisposeCounts(ownedTex);
        const sharedTexCounts = spyDisposeCounts(sharedTex);

        // First dispose: every owned GPU resource disposed exactly once; shared world.layer.* textures untouched.
        smoke.dispose();
        drawer.dispose?.();

        for (const [g, n] of geoCounts) expect(n, `${tier} geo ${g.type} disposed once`).toBe(1);
        for (const [m, n] of matCounts) expect(n, `${tier} mat ${m.name || m.type} disposed once`).toBe(1);
        for (const [t, n] of ownedTexCounts) expect(n, `${tier} ownedTex ${t.name} disposed once`).toBe(1);
        for (const [t, n] of sharedTexCounts) expect(n, `${tier} sharedTex ${t.name} preserved`).toBe(0);
        expect(stageRoot.children.length, `${tier} Sal root detached`).toBe(0);
        expect(smokeParent.children.length, `${tier} smoke group detached`).toBe(0);
        expect(builtState().man, `${tier} builtState.man cleared`).toBeNull();
        expect(builtCigarTip(), `${tier} builtCigarTip cleared`).toBeNull();

        // Second dispose: idempotent — zero errors, zero double-dispose / double-decrement.
        expect(() => {
          smoke.dispose();
          drawer.dispose?.();
          man.dispose();
        }).not.toThrow();

        for (const [g, n] of geoCounts) expect(n, `${tier} geo ${g.type} still 1 after 2nd dispose`).toBe(1);
        for (const [m, n] of matCounts) expect(n, `${tier} mat ${m.name || m.type} still 1 after 2nd dispose`).toBe(1);
        for (const [t, n] of ownedTexCounts) expect(n, `${tier} ownedTex ${t.name} still 1 after 2nd dispose`).toBe(1);
        for (const [t, n] of sharedTexCounts) expect(n, `${tier} sharedTex ${t.name} still 0 after 2nd dispose`).toBe(0);

        sharedUniformTex.dispose();
      }
    });
  });

  it("disposes stand-in buildMan resources idempotently, cleans orphaned textures in wearWorld, and disposes prior drawer on makeManSystem rebuild", async () => {
    const ctx: Ctx = { config, random: createRandom(7), clock: clockNumbers(config) };

    // 1. Stand-in buildMan idempotent disposal
    const standInRoot = new THREE.Group();
    const standInStage = {
      root: standInRoot,
      scene: new THREE.Scene(),
      camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30),
      tier: "film",
      standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o),
    } as Stage;
    const standInDrawer = buildMan(SAL, standInStage, ctx);
    const standInRes = collectSubtreeResources([standInRoot]);
    expect(standInRes.geos.size).toBeGreaterThan(15);
    expect(standInRes.mats.size).toBeGreaterThan(2);

    const siGeoCounts = spyDisposeCounts(standInRes.geos);
    const siMatCounts = spyDisposeCounts(standInRes.mats);
    const siSharedCounts = spyDisposeCounts(standInRes.sharedTex);

    standInDrawer.dispose();
    for (const [, n] of siGeoCounts) expect(n).toBe(1);
    for (const [, n] of siMatCounts) expect(n).toBe(1);
    for (const [, n] of siSharedCounts) expect(n).toBe(0);
    expect(standInRoot.children.length).toBe(0);

    expect(() => standInDrawer.dispose()).not.toThrow();
    for (const [, n] of siGeoCounts) expect(n).toBe(1);
    for (const [, n] of siMatCounts) expect(n).toBe(1);

    // 2. wearWorld disposes replaced material AND orphaned owned texture while preserving shared/surviving textures
    const wearRoot = new THREE.Group();
    const orphanTex = new THREE.DataTexture(new Uint8Array([10, 20, 30, 255]), 1, 1);
    orphanTex.name = "sal.pinstripe.orphan";
    const sharedTex = new THREE.DataTexture(new Uint8Array([40, 50, 60, 255]), 1, 1);
    sharedTex.name = "world.layer.preserved";
    const keptTex = new THREE.DataTexture(new Uint8Array([70, 80, 90, 255]), 1, 1);
    keptTex.name = "sal.skin.kept";

    const suitMat = new THREE.MeshStandardMaterial({ name: "sal_cloth_pinstripe", map: orphanTex, roughnessMap: sharedTex });
    const skinMat = new THREE.MeshStandardMaterial({ name: "sal_clay_skin", map: keptTex });
    const geo1 = new THREE.BufferGeometry();
    const geo2 = new THREE.BufferGeometry();
    wearRoot.add(new THREE.Mesh(geo1, suitMat), new THREE.Mesh(geo2, skinMat));

    const suitMatSpy = spyDisposeCounts([suitMat]);
    const orphanTexSpy = spyDisposeCounts([orphanTex]);
    const sharedTexSpy = spyDisposeCounts([sharedTex]);
    const keptTexSpy = spyDisposeCounts([keptTex]);

    const replacementMat = new THREE.MeshStandardMaterial({ name: "sal.built.wool" });
    wearWorld(wearRoot, "film", () => replacementMat);

    expect(suitMatSpy.get(suitMat)).toBe(1);
    expect(orphanTexSpy.get(orphanTex)).toBe(1);
    expect(sharedTexSpy.get(sharedTex)).toBe(0);
    expect(keptTexSpy.get(keptTex)).toBe(0);

    geo1.dispose();
    geo2.dispose();
    skinMat.dispose();
    replacementMat.dispose();
    sharedTex.dispose();
    keptTex.dispose();

    // 3. makeManSystem disposes previous drawer when build() is called again (e.g., film -> rough switch)
    let disposedCount = 0;
    const sys = makeManSystem(SAL, {
      drawer: async () => ({
        draw: () => {},
        dispose: () => {
          disposedCount += 1;
        },
      }),
    });
    await sys.build!({ ...standInStage, tier: "film" } as Stage, ctx);
    expect(disposedCount).toBe(0);
    await sys.build!({ ...standInStage, tier: "rough" } as Stage, ctx);
    expect(disposedCount).toBe(1);
  });

  it("runs 1,000 consecutive ticks across speech, gaze, blinks, actions, interrupts, and smoke with strictly zero GPU allocations on film and rough", async () => {
    await withPublicMen(async () => {
      const clock = clockNumbers(config);
      const k = clock.tickHz / clock.puppetStepHz; // 4
      const TOTAL_TICKS = 1000;

      for (const tier of TIERS) {
        const stageRoot = new THREE.Group();
        const drawer = await builtSal({
          site: "/",
          files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" },
          load: () => joinFromDisk(tier, { lines: SPEECH_LINES }),
        })(SAL, { tier, root: stageRoot } as never, { config } as never);

        const man = builtState().man!;
        const smokeParent = new THREE.Group();
        const smoke = buildSmoke(smokeParent, tier, [0, 1.53, 0], [1.2, 2.0, -1.9], builtCigarTip());
        const world = emptyWorld(config, 1987);

        // Warm up initial draw once so any one-time lazy caches (e.g. cigarInHand per clip) are not confused with
        // GPU allocations; note cigarInHand only allocates Matrix4, never BufferGeometry/Material/Texture.
        man.drawAt(world, 0);
        smoke.set(lightsFull, makeFrame(0, tier, 1987), clock.tickHz, builtCigarTip());

        const before = readThreeAllocationMarkers();

        let prevGazePoint: Vec3 = [0, 1.28, 0.85];
        let actionCursor = 0;
        let nextActionSwitchTick = 0;
        const befores: Array<{ action: string; variant: number; since: number; line: string | null; lineSince: number }> = [];
        let maxSmokeLagM = 0;
        let ticksRun = 0;

        try {
          for (let tick = 0; tick < TOTAL_TICKS; tick++) {
            world.tick = tick;
            const sal = world.men.Sal;

            // Rotate through action + mid-clip interrupt schedule
            if (tick >= nextActionSwitchTick) {
              const seg = ACTIONS_CYCLE[actionCursor % ACTIONS_CYCLE.length]!;
              if (tick > 0) {
                const prev = {
                  action: sal.action,
                  variant: sal.variant,
                  since: sal.actionSince,
                  line: sal.lineId,
                  lineSince: sal.lineSince,
                };
                befores.unshift(prev);
                if (befores.length > 4) befores.pop();
                sal.cut = tick < sal.actionUntil;
                sal.cutOf = sal.cut ? { ...prev } : null;
                sal.before = { ...prev };
                sal.befores = befores.map((b) => ({ ...b }));
              }
              sal.action = seg.action;
              sal.variant = seg.variant;
              sal.actionSince = tick;
              sal.actionUntil = tick + seg.durationTicks + 40;
              nextActionSwitchTick = tick + seg.durationTicks;
              actionCursor++;
            }

            // Rotate through 5 gaze targets every 32 ticks
            if (tick % 32 === 0) {
              const g = GAZE_TARGETS[Math.floor(tick / 32) % GAZE_TARGETS.length]!;
              sal.lookFromPoint = prevGazePoint;
              sal.lookPoint = g.point;
              sal.lookSince = tick;
              sal.lookVariant = g.variant;
              prevGazePoint = g.point;
            }

            // Cycle real baked speech lines across 120-tick windows
            const speechSlot = Math.floor(tick / 120);
            const speechStart = speechSlot * 120;
            const speechEnd = speechStart + 96;
            if (tick < speechEnd) {
              const lineId = SPEECH_LINES[speechSlot % SPEECH_LINES.length]!;
              sal.lineId = lineId;
              sal.lineSince = speechStart;
              sal.lineUntil = speechEnd;
              world.talk.speaking = [
                {
                  lineId,
                  speaker: "Sal",
                  what: "line",
                  startTick: speechStart,
                  endTick: speechEnd,
                  cutTick: null,
                  momentId: null,
                },
              ];
            } else {
              sal.lineId = null;
              world.talk.speaking = [];
            }

            drawer.draw(world, makeFrame(tick, tier, 1987));
            const tip = builtCigarTip()!;
            expect(tip.every(Number.isFinite), `${tier} tick=${tick} cigarTip finite`).toBe(true);

            smoke.set(lightsFull, makeFrame(tick, tier, 1987), clock.tickHz, tip);
            const start0 = readSmokeStart(smoke, 0);
            const lag = dist3(start0, tip);
            if (lag > maxSmokeLagM) maxSmokeLagM = lag;
            expect(lag, `${tier} tick=${tick} smoke anchor lag`).toBeLessThan(1e-4);

            // Check full finiteness of bones, morphs, and smoke uniforms every 25 ticks and on the final tick
            if (tick % (k * 6) === 0 || tick === TOTAL_TICKS - 1) {
              assertFiniteState(man, smoke, `${tier} tick=${tick}`);
            }
            ticksRun++;
          }

          const after = readThreeAllocationMarkers();
          const newGeos = after.geoId - before.geoId - 1;
          const newMats = after.matId - before.matId - 1;
          const newTex = after.texId - before.texId - 1;

          expect(ticksRun).toBe(TOTAL_TICKS);
          expect(newGeos, `${tier} zero BufferGeometry allocations across 1,000 ticks`).toBe(0);
          expect(newMats, `${tier} zero Material/ShaderMaterial allocations across 1,000 ticks`).toBe(0);
          expect(newTex, `${tier} zero Texture allocations across 1,000 ticks`).toBe(0);

          console.log(
            `MEASURED Call 260 1000-tick stability (${tier}): ticks=${ticksRun} newGeo=${newGeos} newMat=${newMats} newTex=${newTex} maxSmokeLag=${(maxSmokeLagM * 1000).toFixed(4)}mm`,
          );
        } finally {
          smoke.dispose();
          drawer.dispose?.();
        }
      }
    });
  }, 60_000);

  it("resets deterministically across repeated mount -> animate -> mid-clip interrupt -> night-reset -> dispose cycles with film <-> rough switching", async () => {
    await withPublicMen(async () => {
      const clock = clockNumbers(config);
      const k = clock.tickHz / clock.puppetStepHz;
      const ashtray1 = look.smoke.thread.starts[1]!;

      const readDrawnPos = (root: THREE.Group, meshName: string, rowId: string): [number, number, number] => {
        let found: THREE.InstancedMesh | null = null;
        root.traverse((o) => {
          if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === meshName) found = o as THREE.InstancedMesh;
        });
        expect(found, meshName).not.toBeNull();
        const rows = found!.userData.rows as string[];
        const idx = rows.indexOf(rowId);
        expect(idx, `${meshName} row ${rowId}`).toBeGreaterThanOrEqual(0);
        const place = (found!.userData.place as (row: number) => number[])(idx);
        return [place[12]!, place[13]!, place[14]!];
      };

      const snapshotCycleRest = (
        man: BuiltSal,
        localTip: THREE.Vector3,
        smoke: ReturnType<typeof buildSmoke>,
      ): {
        bones: number[];
        morphs: number[];
        cigarTip: [number, number, number];
        smokeStart0: [number, number, number];
        smokeStart1: [number, number, number];
        smokeWaveY: number;
      } => {
        const morphs: number[] = [];
        for (const skin of man.head.skins) {
          for (const w of skin.mesh.morphTargetInfluences!) morphs.push(w);
        }
        const threads = smoke.group.getObjectByName("world.smoke.threads") as THREE.Mesh;
        const uniforms = (threads.material as unknown as { uniforms: { uWave: { value: THREE.Vector4 } } }).uniforms;
        return {
          bones: boneNumbers(man),
          morphs,
          cigarTip: cigarTipNow(man.head, localTip),
          smokeStart0: readSmokeStart(smoke, 0),
          smokeStart1: readSmokeStart(smoke, 1),
          smokeWaveY: uniforms.uWave.value.y,
        };
      };

      const referenceByTier = new Map<
        FileSet,
        ReturnType<typeof snapshotCycleRest>
      >();

      const cycleTiers: readonly FileSet[] = ["film", "rough", "film", "rough"];

      for (let ci = 0; ci < cycleTiers.length; ci++) {
        const tier = cycleTiers[ci]!;
        const salRoot = new THREE.Group();
        const tableRoot = new THREE.Group();
        const smokeParent = new THREE.Group();
        const ctx: Ctx = { config, random: createRandom(2), clock };

        const drawer = await builtSal({
          site: "/",
          files: { body: "public/assets/men/sal-body", head: "public/assets/men/sal-head" },
          load: () => joinFromDisk(tier, { lines: SPEECH_LINES }),
        })(SAL, { tier, root: salRoot } as never, ctx);

        const man = builtState().man!;
        const localTip = cigarTipOf(man.head)!;
        const smoke = buildSmoke(smokeParent, tier, [0, 1.53, 0], [1.2, 2.0, -1.9], builtCigarTip());

        const tableStage: Stage = {
          root: tableRoot,
          scene: new THREE.Scene(),
          camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30),
          tier,
          standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o),
        };
        await tableSystem.build!(tableStage, ctx);

        try {
          // 1. Fresh-mount reference snapshot at tick 0 before any animation
          const cleanWorld: World = emptyWorld(config, 2);
          tableSystem.init(cleanWorld, ctx);
          const salGlassClean = cleanWorld.things.list.find((t) => t.id === "glass.Sal")!;
          const restGlassP: [number, number, number] = [salGlassClean.p[0], salGlassClean.p[1], salGlassClean.p[2]];

          drawer.draw(cleanWorld, makeFrame(0, tier, 2));
          smoke.set(lightsFull, makeFrame(0, tier, 2), clock.tickHz, builtCigarTip());
          tableSystem.draw!(cleanWorld, makeFrame(0, tier, 2));
          const freshSnap = snapshotCycleRest(man, localTip, smoke);
          expect(dist3(readDrawnPos(tableRoot, "every glass", "glass.Sal"), restGlassP)).toBe(0);

          // 2. Animate into peak sip (cigar in R hand, glass lifted > 300 mm, speech + gaze active)
          const animWorld: World = emptyWorld(config, 2);
          tableSystem.init(animWorld, ctx);
          const sip3Steps = man.clips.get("sal.action.sip.3")?.steps ?? 58;
          const sip3PeakStep = Math.floor(sip3Steps / 2);
          animWorld.men.Sal.action = "sip";
          animWorld.men.Sal.variant = 2; // sip.3
          animWorld.men.Sal.actionSince = 100;
          animWorld.men.Sal.actionUntil = 100 + sip3Steps * k;
          animWorld.men.Sal.lookPoint = [-0.85, 1.25, -0.15];
          animWorld.men.Sal.lookSince = 100;
          animWorld.men.Sal.lineId = "A1.06";
          animWorld.men.Sal.lineSince = 100;
          animWorld.men.Sal.lineUntil = 260;

          const peakTick = 100 + sip3PeakStep * k;
          drawer.draw(animWorld, makeFrame(peakTick, tier, 2));
          smoke.set(lightsFull, makeFrame(peakTick, tier, 2), clock.tickHz, builtCigarTip());
          tableSystem.draw!(animWorld, makeFrame(peakTick, tier, 2));

          expect(man.head.own?.heldBy, `cycle ${ci} (${tier}) cigar in R hand during sip.3`).toBe("R");
          const liftedGlassP = readDrawnPos(tableRoot, "every glass", "glass.Sal");
          // Pass 24 body + Pass 19 head (mouth 4 cm lower): sip.3 lifts the glass +0.243 m.
          expect(liftedGlassP[1] - restGlassP[1], `cycle ${ci} (${tier}) glass lifted during sip.3`).toBeGreaterThan(0.22);

          // 3. Mid-clip interrupt (sip.3 -> fold) to engage bone transition blending + cigar return glide
          const interruptTick = peakTick + k;
          const prevEntry = {
            action: animWorld.men.Sal.action,
            variant: animWorld.men.Sal.variant,
            since: animWorld.men.Sal.actionSince,
            line: animWorld.men.Sal.lineId,
            lineSince: animWorld.men.Sal.lineSince,
          };
          animWorld.men.Sal.before = prevEntry;
          animWorld.men.Sal.cutOf = prevEntry;
          animWorld.men.Sal.befores = [prevEntry];
          animWorld.men.Sal.cut = true;
          animWorld.men.Sal.action = "fold";
          animWorld.men.Sal.variant = 0;
          animWorld.men.Sal.actionSince = interruptTick;
          animWorld.men.Sal.actionUntil = interruptTick + 32 * k;

          for (let step = 0; step < 3; step++) {
            const t = interruptTick + step * k;
            drawer.draw(animWorld, makeFrame(t, tier, 2));
            smoke.set(lightsFull, makeFrame(t, tier, 2), clock.tickHz, builtCigarTip());
            tableSystem.draw!(animWorld, makeFrame(t, tier, 2));
          }

          // 4. Night-reset WITHOUT disposing: verify zero stale cigar / glass / smoke / pose carry-over
          const resetWorld: World = emptyWorld(config, 2);
          tableSystem.init(resetWorld, ctx);
          drawer.draw(resetWorld, makeFrame(0, tier, 2));
          smoke.set(lightsFull, makeFrame(0, tier, 2), clock.tickHz, builtCigarTip());
          tableSystem.draw!(resetWorld, makeFrame(0, tier, 2));

          expect(man.head.own?.heldBy, `cycle ${ci} (${tier}) cigar back in mouth after night-reset`).toBeNull();
          expect(
            dist3(readDrawnPos(tableRoot, "every glass", "glass.Sal"), restGlassP),
            `cycle ${ci} (${tier}) glass back at exact coaster rest after night-reset`,
          ).toBe(0);

          const resetSnap = snapshotCycleRest(man, localTip, smoke);
          expect(resetSnap.bones, `cycle ${ci} (${tier}) night-reset bones bit-exact vs fresh mount`).toEqual(freshSnap.bones);
          expect(resetSnap.morphs, `cycle ${ci} (${tier}) night-reset morphs bit-exact vs fresh mount`).toEqual(freshSnap.morphs);
          expect(resetSnap.cigarTip, `cycle ${ci} (${tier}) night-reset cigarTip bit-exact vs fresh mount`).toEqual(freshSnap.cigarTip);
          expect(resetSnap.smokeStart0, `cycle ${ci} (${tier}) night-reset smokeStart0 bit-exact vs fresh mount`).toEqual(freshSnap.smokeStart0);
          expect(dist3(resetSnap.smokeStart1, ashtray1), `cycle ${ci} (${tier}) ashtray smoke intact`).toBeLessThan(1e-4);
          expect(resetSnap.smokeWaveY, `cycle ${ci} (${tier}) smokeWaveY reset to 0`).toBe(0);

          // Cross-cycle determinism across film <-> rough switches
          const prevRef = referenceByTier.get(tier);
          if (!prevRef) {
            referenceByTier.set(tier, resetSnap);
          } else {
            expect(resetSnap.bones, `cycle ${ci} (${tier}) matches prior ${tier} cycle bones bit-exact`).toEqual(prevRef.bones);
            expect(resetSnap.morphs, `cycle ${ci} (${tier}) matches prior ${tier} cycle morphs bit-exact`).toEqual(prevRef.morphs);
            expect(resetSnap.cigarTip, `cycle ${ci} (${tier}) matches prior ${tier} cycle cigarTip bit-exact`).toEqual(prevRef.cigarTip);
            expect(resetSnap.smokeStart0, `cycle ${ci} (${tier}) matches prior ${tier} cycle smokeStart0 bit-exact`).toEqual(prevRef.smokeStart0);
          }
        } finally {
          // 5. Dispose (twice to verify idempotency on every cycle)
          smoke.dispose();
          smoke.dispose();
          drawer.dispose?.();
          drawer.dispose?.();
          expect(salRoot.children.length, `cycle ${ci} (${tier}) salRoot detached`).toBe(0);
          expect(smokeParent.children.length, `cycle ${ci} (${tier}) smokeParent detached`).toBe(0);
          expect(builtState().man, `cycle ${ci} (${tier}) builtState cleared`).toBeNull();
          expect(builtCigarTip(), `cycle ${ci} (${tier}) builtCigarTip cleared`).toBeNull();
        }
      }
    });
  }, 60_000);
});
