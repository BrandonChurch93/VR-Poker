// Room Pass 17 Audit: Room PBR Material Bounds, Texture ColorSpace,
// Shadow-Caster & Light Budget, and Film/Rough Triangle & Draw-Call Budgets.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { flagsItself, paintStandIns } from "../src/capture/standinspaint";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn, STAND_IN_COLOUR } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type FrameInfo, type Stage } from "../src/core/world";
import { initRoom } from "../src/scenes/room";
import { buildRoom } from "../src/scenes/room/build";
import {
  LIGHT_MAPPED,
  PROPOSED_SHARE,
  buildRoomShapes,
  lightRecordFile,
  loadLight,
  loadShapes,
  shapeFile,
  type LightRecord,
  type RoomLight,
  type ShapeSet,
} from "../src/scenes/room/shapes";
import { SEAT_NAMES } from "../src/world";

const TIERS: readonly ShapeSet[] = ["rough", "film"];

const at = (file: string) => resolve(__dirname, "../public", file);
const recordOf = (set: ShapeSet) => JSON.parse(readFileSync(at(lightRecordFile(set)), "utf8")) as LightRecord;
const shapesOf = async (set: ShapeSet) => {
  const bytes = readFileSync(at(shapeFile(set)));
  return loadShapes(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer, set);
};

const makeLight = (set: ShapeSet): RoomLight => {
  const map = new THREE.DataTexture(new Uint8Array([180, 140, 100, 255]), 1, 1, THREE.RGBAFormat, THREE.UnsignedByteType);
  map.name = `room.${set}.light.test`;
  map.colorSpace = THREE.NoColorSpace;
  map.flipY = false;
  map.generateMipmaps = false;
  map.minFilter = THREE.LinearFilter;
  map.magFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  return { record: recordOf(set), map };
};

const makeStage = (tier: Stage["tier"]): Stage => {
  const root = new THREE.Group();
  const scene = new THREE.Scene();
  scene.add(root);
  return {
    root,
    scene,
    camera: new THREE.PerspectiveCamera(),
    tier,
    standIn: (id, object) => markStandIn(id, object),
  };
};

const makeCtx = (): Ctx => ({
  config,
  random: createRandom(config.seed),
  clock: clockNumbers(),
});

const makeFrame = (tier: Stage["tier"], overrides: Partial<FrameInfo> = {}): FrameInfo => ({
  tick: 0,
  shutter: 0,
  next: null,
  frame: 0,
  seed: config.seed,
  tier,
  diagnostic: "none",
  captions: false,
  ...overrides,
});

const collectMeshes = (root: THREE.Object3D): THREE.Mesh[] => {
  const meshes: THREE.Mesh[] = [];
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) meshes.push(obj as THREE.Mesh);
  });
  return meshes;
};

const collectLights = (root: THREE.Object3D): THREE.Light[] => {
  const lights: THREE.Light[] = [];
  root.traverse((obj) => {
    if ((obj as THREE.Light).isLight) lights.push(obj as THREE.Light);
  });
  return lights;
};

const materialsOf = (mesh: THREE.Mesh): THREE.Material[] =>
  Array.isArray(mesh.material) ? mesh.material : [mesh.material];

const trianglesOfMesh = (mesh: THREE.Mesh): number => {
  const g = mesh.geometry;
  const base = (g.index ? g.index.count : g.getAttribute("position").count) / 3;
  const instanced = mesh as unknown as THREE.InstancedMesh;
  if (instanced.isInstancedMesh) return base * instanced.count;
  const ibg = g as THREE.InstancedBufferGeometry;
  if (ibg.isInstancedBufferGeometry && Number.isFinite(ibg.instanceCount)) return base * ibg.instanceCount;
  return base;
};

const COLOR_MAP_SLOTS = ["map", "emissiveMap", "sheenColorMap", "specularColorMap"] as const;
const LINEAR_DATA_MAP_SLOTS = [
  "roughnessMap",
  "metalnessMap",
  "normalMap",
  "bumpMap",
  "aoMap",
  "displacementMap",
  "alphaMap",
  "lightMap",
  "clearcoatMap",
  "clearcoatRoughnessMap",
  "clearcoatNormalMap",
  "sheenRoughnessMap",
  "transmissionMap",
  "thicknessMap",
  "specularIntensityMap",
] as const;

const SRGB_UNIFORM_TEXTURES = new Set(["uBottleLabels", "uCalMap", "uDartMap"]);
const LINEAR_UNIFORM_TEXTURES = new Set(["wLayer", "uBake", "uShapes"]);

const EXPECTED_WORLD_LIGHT_NAMES = new Set([
  "world.light.lamp",
  "world.light.neon",
  "world.light.fill",
  "world.light.lamp-bounce",
  ...SEAT_NAMES.flatMap((seat) => [`world.light.man-top-${seat}`, `world.light.man-fill-${seat}`]),
]);

const GLOW_AND_SMOKE_MESHES = new Set([
  "room.lamp.bulb",
  "room.lamp.inside",
  "room.neon-sign.tube",
  "world.smoke.sheets",
  "world.smoke.threads",
]);

describe("Room Pass 17: PBR material bounds, texture colorSpace, shadow-caster & film/rough budget audit", () => {
  it("only the plain light fallback signals a stand-in, including smoke, and the signal clears on the next frame", async () => {
    for (const tier of TIERS) {
      for (const baked of [true, false]) {
        const stage = makeStage(tier);
        const ctx = makeCtx();
        const drawing = buildRoomShapes(stage, ctx, await shapesOf(tier), baked ? makeLight(tier) : null);
        try {
          const world = emptyWorld(config, config.seed);
          initRoom(world, ctx);
          const meshes = collectMeshes(stage.root);
          const signals = () => meshes.filter(m => materialsOf(m).some(flagsItself)).map(m => m.name);
          drawing.draw(world, makeFrame(tier, { diagnostic: "standins" }));
          if (baked) {
            expect(signals(), tier).toEqual([]);
            // A real mark in the same scene must still show up. Check both the
            // diagnostic paint and its restoration, not just the shader inputs.
            const flagged = new THREE.MeshBasicMaterial({ color: STAND_IN_COLOUR });
            const black = new THREE.MeshBasicMaterial({ color: 0 });
            const sample = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial());
            const original = sample.material;
            stage.root.add(sample);
            stage.standIn("room.light-bake", sample);
            const restore = paintStandIns(stage.scene, stage.root, { flagged, flaggedMany: flagged, black, blackMany: black });
            try {
              expect(sample.material).toBe(flagged);
              expect(signals(), tier).toEqual([]);
            } finally {
              restore();
              stage.root.remove(sample);
              sample.geometry.dispose();
              original.dispose();
              black.dispose();
              flagged.dispose();
            }
            expect(sample.material).toBe(original);
          } else {
            const found = signals();
            expect(found, tier).toEqual(expect.arrayContaining(["world.smoke.sheets", "world.smoke.threads"]));
            expect(found.some(name => !name.startsWith("world.smoke.")), tier).toBe(true);
          }
          drawing.draw(world, makeFrame(tier));
          expect(signals(), tier).toEqual([]);
        } finally {
          drawing.dispose();
        }
      }
    }
  });

  it("enforces finite PBR bounds (roughness [0.04, 1], metalness [0, 1], opacity [0, 1], envMapIntensity >= 0) across rough, film, and blockout", async () => {
    for (const tier of TIERS) {
      for (const baked of [true, false]) {
        const shapes = await shapesOf(tier);
        const light = baked ? makeLight(tier) : null;
        const stage = makeStage(tier);
        const ctx = makeCtx();
        const drawing = buildRoomShapes(stage, ctx, shapes, light);
        const world = emptyWorld(config, config.seed);
        initRoom(world, ctx);

        const levels: Array<{ lamp: number; diag: FrameInfo["diagnostic"] }> = [
          { lamp: 1, diag: "none" },
          { lamp: 0.5, diag: "none" },
          { lamp: 0, diag: "none" },
          { lamp: 1, diag: "standins" },
        ];

        const meshes = collectMeshes(stage.root);
        expect(meshes.length, `${tier} baked=${baked} has meshes`).toBeGreaterThan(0);

        let pbrMaterialCount = 0;
        for (const { lamp, diag } of levels) {
          world.room.lamp.level = lamp;
          drawing.draw(world, makeFrame(tier, { diagnostic: diag }));

          for (const mesh of meshes) {
            for (const mat of materialsOf(mesh)) {
              const label = `${tier} baked=${baked} lamp=${lamp} diag=${diag} ${mesh.name} (${mat.name || mat.type})`;
              expect(Number.isFinite(mat.opacity), `${label} opacity finite`).toBe(true);
              expect(mat.opacity, `${label} opacity >= 0`).toBeGreaterThanOrEqual(0);
              expect(mat.opacity, `${label} opacity <= 1`).toBeLessThanOrEqual(1);

              const std = mat as THREE.MeshStandardMaterial;
              if (std.isMeshStandardMaterial) {
                if (lamp === 1 && diag === "none") pbrMaterialCount++;
                expect(Number.isFinite(std.roughness), `${label} roughness finite`).toBe(true);
                expect(std.roughness, `${label} roughness >= 0.04`).toBeGreaterThanOrEqual(0.04);
                expect(std.roughness, `${label} roughness <= 1.0`).toBeLessThanOrEqual(1.0);

                expect(Number.isFinite(std.metalness), `${label} metalness finite`).toBe(true);
                expect(std.metalness, `${label} metalness >= 0`).toBeGreaterThanOrEqual(0);
                expect(std.metalness, `${label} metalness <= 1`).toBeLessThanOrEqual(1);

                expect(Number.isFinite(std.envMapIntensity), `${label} envMapIntensity finite`).toBe(true);
                expect(std.envMapIntensity, `${label} envMapIntensity >= 0`).toBeGreaterThanOrEqual(0);

                expect(Number.isFinite(std.color.r) && std.color.r >= 0, `${label} color.r`).toBe(true);
                expect(Number.isFinite(std.color.g) && std.color.g >= 0, `${label} color.g`).toBe(true);
                expect(Number.isFinite(std.color.b) && std.color.b >= 0, `${label} color.b`).toBe(true);

                // Check worldMaterial wRough range uniform when present.
                const uniforms = (std as unknown as { uniforms?: Record<string, { value: unknown }> }).uniforms;
                const wRough = uniforms?.wRough?.value as THREE.Vector2 | undefined;
                if (wRough && wRough.isVector2) {
                  expect(Number.isFinite(wRough.x) && wRough.x >= 0.04 && wRough.x <= 1.0, `${label} wRough.x=${wRough.x}`).toBe(true);
                  expect(Number.isFinite(wRough.y) && wRough.y >= 0.04 && wRough.y <= 1.0, `${label} wRough.y=${wRough.y}`).toBe(true);
                }
              }
            }
          }
        }

        expect(pbrMaterialCount, `${tier} baked=${baked} audited PBR materials`).toBeGreaterThan(0);
        drawing.dispose();
      }
    }

    // Also audit blockout fallback (buildRoom) materials.
    const blockStage = makeStage("rough");
    const blockCtx = makeCtx();
    const blockDrawing = buildRoom(blockStage, blockCtx);
    const blockWorld = emptyWorld(config, config.seed);
    initRoom(blockWorld, blockCtx);
    blockDrawing.draw(blockWorld, makeFrame("rough"));
    const blockMeshes = collectMeshes(blockStage.root);
    expect(blockMeshes.length).toBeGreaterThan(0);
    for (const mesh of blockMeshes) {
      for (const mat of materialsOf(mesh)) {
        expect(Number.isFinite(mat.opacity) && mat.opacity >= 0 && mat.opacity <= 1, `blockout ${mesh.name} opacity`).toBe(true);
      }
    }
    blockDrawing.dispose();
  });

  it("enforces correct Texture colorSpace (SRGBColorSpace for color maps, NoColorSpace for linear/data maps) across rough and film", async () => {
    for (const tier of TIERS) {
      const shapes = await shapesOf(tier);
      const light = makeLight(tier);
      const stage = makeStage(tier);
      const ctx = makeCtx();
      const drawing = buildRoomShapes(stage, ctx, shapes, light);

      const seenColorUniforms = new Set<string>();
      const seenLinearUniforms = new Set<string>();
      const meshes = collectMeshes(stage.root);

      for (const mesh of meshes) {
        for (const mat of materialsOf(mesh)) {
          const rec = mat as unknown as Record<string, unknown>;
          const label = `${tier} ${mesh.name} (${mat.name || mat.type})`;

          // Standard Three.js color texture slots must be sRGB if populated.
          for (const slot of COLOR_MAP_SLOTS) {
            const tex = rec[slot] as THREE.Texture | null | undefined;
            if (tex && tex.isTexture) {
              expect(tex.colorSpace, `${label}.${slot}`).toBe(THREE.SRGBColorSpace);
            }
          }

          // Standard Three.js linear/data texture slots must be NoColorSpace if populated.
          for (const slot of LINEAR_DATA_MAP_SLOTS) {
            const tex = rec[slot] as THREE.Texture | null | undefined;
            if (tex && tex.isTexture) {
              expect(tex.colorSpace, `${label}.${slot}`).toBe(THREE.NoColorSpace);
            }
          }

          // Custom shader uniform textures must be explicitly classified and use the right colorSpace.
          const uniforms = rec.uniforms as Record<string, { value: unknown }> | undefined;
          if (uniforms) {
            for (const [uName, uniform] of Object.entries(uniforms)) {
              const val = uniform?.value as THREE.Texture | null | undefined;
              if (!val || !val.isTexture) continue;
              if (SRGB_UNIFORM_TEXTURES.has(uName)) {
                expect(val.colorSpace, `${label}.uniforms.${uName} (${val.name})`).toBe(THREE.SRGBColorSpace);
                seenColorUniforms.add(uName);
              } else if (LINEAR_UNIFORM_TEXTURES.has(uName)) {
                expect(val.colorSpace, `${label}.uniforms.${uName} (${val.name})`).toBe(THREE.NoColorSpace);
                seenLinearUniforms.add(uName);
              } else {
                throw new Error(`Unclassified texture uniform ${label}.uniforms.${uName} (colorSpace=${val.colorSpace})`);
              }
            }
          }
        }
      }

      // Every expected procedural color map and linear data map must have been audited.
      expect([...seenColorUniforms].sort(), `${tier} sRGB uniform textures`).toEqual([...SRGB_UNIFORM_TEXTURES].sort());
      expect([...seenLinearUniforms].sort(), `${tier} linear uniform textures`).toEqual([...LINEAR_UNIFORM_TEXTURES].sort());

      drawing.dispose();
    }
  });

  it("configures loadLight() baked lightmap texture with NoColorSpace and non-mipmapped linear filtering", async () => {
    const fakeTex = new THREE.Texture();
    fakeTex.colorSpace = THREE.SRGBColorSpace; // deliberately wrong initial value to prove loadLight resets it
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => recordOf("rough"),
    } as Response);
    const loadSpy = vi
      .spyOn(THREE.TextureLoader.prototype, "loadAsync")
      .mockResolvedValue(fakeTex as THREE.Texture<HTMLImageElement>);
    try {
      const loaded = await loadLight("/", "rough");
      expect(loaded).not.toBeNull();
      expect(loaded!.map.colorSpace).toBe(THREE.NoColorSpace);
      expect(loaded!.map.flipY).toBe(false);
      expect(loaded!.map.generateMipmaps).toBe(false);
      expect(loaded!.map.minFilter).toBe(THREE.LinearFilter);
      expect(loaded!.map.magFilter).toBe(THREE.LinearFilter);
      loaded!.map.dispose();
    } finally {
      fetchSpy.mockRestore();
      loadSpy.mockRestore();
    }
  });

  it("adds zero unauthorized shadow-casting or extra lights beyond world/lights.ts and enforces mesh shadow flags", async () => {
    for (const tier of TIERS) {
      const shapes = await shapesOf(tier);
      const light = makeLight(tier);
      const stage = makeStage(tier);
      const ctx = makeCtx();
      const drawing = buildRoomShapes(stage, ctx, shapes, light);
      const world = emptyWorld(config, config.seed);
      initRoom(world, ctx);

      // Zero lights under stage.root; all lights live strictly in stage.scene -> world.lights.
      expect(collectLights(stage.root), `${tier} lights under stage.root`).toHaveLength(0);

      const sceneLights = collectLights(stage.scene);
      expect(sceneLights.length, `${tier} total scene lights`).toBe(EXPECTED_WORLD_LIGHT_NAMES.size);
      expect(new Set(sceneLights.map((l) => l.name)), `${tier} exact light set`).toEqual(EXPECTED_WORLD_LIGHT_NAMES);

      // Verify shadow-caster budget at lampLevel = 1, 0.5, and 0.
      for (const lampLevel of [1, 0.5, 0]) {
        world.room.lamp.level = lampLevel;
        drawing.draw(world, makeFrame(tier));
        const casters = sceneLights.filter((l) => l.castShadow).map((l) => l.name).sort();
        const expected =
          lampLevel <= 0
            ? []
            : tier === "film"
              ? ["world.light.lamp", "world.light.man-top-donnie", "world.light.man-top-sal", "world.light.man-top-vince"]
              : ["world.light.lamp"];
        expect(casters, `${tier} shadow casters at lampLevel=${lampLevel}`).toEqual(expected);
      }

      // Verify mesh shadow flags: static baked room meshes receiveShadow without wasting shadow-map cast passes;
      // glow and smoke meshes never cast or receive shadows.
      const meshes = collectMeshes(stage.root);
      for (const mesh of meshes) {
        if (GLOW_AND_SMOKE_MESHES.has(mesh.name)) {
          expect(mesh.castShadow, `${tier} ${mesh.name} castShadow`).toBe(false);
          expect(mesh.receiveShadow, `${tier} ${mesh.name} receiveShadow`).toBe(false);
        }
        const partNames = mesh.name.split("+");
        if (partNames.every((n) => LIGHT_MAPPED.includes(n))) {
          expect(mesh.receiveShadow, `${tier} baked ${mesh.name} receiveShadow`).toBe(true);
          expect(mesh.castShadow, `${tier} baked ${mesh.name} castShadow`).toBe(false);
        }
      }

      drawing.dispose();
    }

    // Blockout fallback adds zero lights to stage.scene and stage.root.
    const blockStage = makeStage("rough");
    const blockDrawing = buildRoom(blockStage, makeCtx());
    expect(collectLights(blockStage.scene)).toHaveLength(0);
    expect(collectLights(blockStage.root)).toHaveLength(0);
    blockDrawing.dispose();
  });

  it("keeps rough and film triangle counts and draw-call counts strictly within budget with rough <= film", async () => {
    const stats: Record<
      ShapeSet,
      { triangles: number; drawCalls: number; glbTotal: number; glbDrawn: number; perMesh: Map<string, number> }
    > = {
      rough: { triangles: 0, drawCalls: 0, glbTotal: 0, glbDrawn: 0, perMesh: new Map() },
      film: { triangles: 0, drawCalls: 0, glbTotal: 0, glbDrawn: 0, perMesh: new Map() },
    };

    for (const tier of TIERS) {
      const shapes = await shapesOf(tier);
      const light = makeLight(tier);
      const stage = makeStage(tier);
      const ctx = makeCtx();
      const drawing = buildRoomShapes(stage, ctx, shapes, light);
      const world = emptyWorld(config, config.seed);
      initRoom(world, ctx);
      drawing.draw(world, makeFrame(tier));

      const meshes = collectMeshes(stage.root);
      const visibleMeshes = meshes.filter((m) => m.visible);
      const perMesh = new Map<string, number>();
      let totalTriangles = 0;
      for (const mesh of visibleMeshes) {
        const tris = trianglesOfMesh(mesh);
        expect(tris, `${tier} ${mesh.name} positive triangles`).toBeGreaterThan(0);
        perMesh.set(mesh.name, tris);
        totalTriangles += tris;
      }

      const curtainMesh = visibleMeshes.find((m) => m.name === "room.beads.strands") as THREE.InstancedMesh | undefined;
      const strandCount = curtainMesh?.count ?? 1;
      const glbDrawn = shapes.total + shapes.triangles["room.beads.strand"] * (strandCount - 1);

      stats[tier] = {
        triangles: totalTriangles,
        drawCalls: visibleMeshes.length,
        glbTotal: shapes.total,
        glbDrawn,
        perMesh,
      };

      drawing.dispose();
    }

    // Rough tier budgets: GLB room share within PROPOSED_SHARE, full rendered room (incl. procedural lamp/details/smoke)
    // stays well under 50k triangles (< 25% of full-game rough budget) and strictly within draw-call budget.
    expect(stats.rough.glbDrawn).toBeLessThanOrEqual(PROPOSED_SHARE.triangles);
    expect(stats.rough.triangles).toBeGreaterThan(0);
    expect(stats.rough.triangles).toBeLessThanOrEqual(50_000);
    expect(stats.rough.triangles).toBeLessThan(config.budgets.rough.triangles);

    expect(stats.rough.drawCalls).toBeGreaterThan(0);
    expect(stats.rough.drawCalls).toBeLessThanOrEqual(PROPOSED_SHARE.drawCalls + 5);
    expect(stats.rough.drawCalls).toBeLessThan(config.budgets.rough.drawCalls);

    // Film tier budgets & strict rough <= film monotonicity (global and per-mesh).
    expect(stats.rough.glbTotal).toBeLessThanOrEqual(stats.film.glbTotal);
    expect(stats.rough.triangles).toBeLessThanOrEqual(stats.film.triangles);
    expect(stats.rough.drawCalls).toBeLessThanOrEqual(stats.film.drawCalls);
    expect(stats.film.drawCalls).toBeLessThanOrEqual(PROPOSED_SHARE.drawCalls + 5);
    expect(stats.film.drawCalls).toBeLessThan(config.budgets.rough.drawCalls);
    expect(stats.film.triangles).toBeLessThan(500_000);

    // On rough, room.fan.tassel is folded into room.fan and room.phone.cradle is folded into room.phone (-2 draws).
    const mergedOnRough = new Set(["room.fan.tassel", "room.phone.cradle"]);
    const expectedRoughKeys = [...stats.film.perMesh.keys()].filter((k) => !mergedOnRough.has(k)).sort();
    expect([...stats.rough.perMesh.keys()].sort()).toEqual(expectedRoughKeys);
    for (const [name, roughTris] of stats.rough.perMesh) {
      const filmTris =
        stats.film.perMesh.get(name)! +
        (name === "room.fan" ? stats.film.perMesh.get("room.fan.tassel") ?? 0 : 0) +
        (name === "room.phone" ? stats.film.perMesh.get("room.phone.cradle") ?? 0 : 0);
      expect(roughTris, `per-mesh rough <= film triangles for ${name}`).toBeLessThanOrEqual(filmTris);
    }
  });
});
