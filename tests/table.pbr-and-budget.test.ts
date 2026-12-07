/**
 * Table & Props Pass 16 — PBR Material Bounds, Texture ColorSpace, `?lamp=0` Emissive Discipline
 * & Film/Rough Budget Audit.
 *
 * Audits every mesh, material, and texture across the Table & Props scene on both `film` and
 * `rough` tiers (shipped GLBs + runtime `buildTable` / `system.draw` wrappers):
 * 1. PBR bounds: finite `roughness` in [0.04, 1.0], `metalness` in [0, 1], `opacity` in [0, 1],
 *    and non-negative finite `envMapIntensity`.
 * 2. Texture `colorSpace`: color/albedo maps use `THREE.SRGBColorSpace` and linear data maps
 *    (`normalMap`, `roughnessMap`, `metalnessMap`, `aoMap`, `bumpMap`, etc.) use
 *    `THREE.NoColorSpace`.
 * 3. `?lamp=0` emissive discipline: zero unintended emissive materials (`emissive === 0`,
 *    `emissiveIntensity === 0`, `emissiveMap === null`) and zero unlit visible `MeshBasicMaterial`
 *    leaks in the GLB-backed scene.
 * 4. Tier budget & parity: `rough` triangle, vertex, and draw-call counts are `<= film` and
 *    finite across both raw GLBs and the full drawn scene, with consistent shadow-caster and
 *    shadow-receiver flags across all table and prop meshes.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { emptyWorld, type Ctx, type FrameInfo, type Stage } from "../src/core/world";
import { eyesOf, makeThing, setPictureT, system } from "../src/scenes/table";
import { cardFaceAtlasTexture } from "../src/scenes/table/card-atlas";
import { HELD_CARD_FILL_YOU_FROM_DEFAULT, HELD_CARD_FILL_YOU_FROM_NAME, HELD_CARD_FILL_YOU_NAME, buildTable, disposeTable, tableShapeCasts } from "../src/scenes/table/draw";
import * as worldLights from "../src/world/lights";

const TIERS = ["film", "rough"] as const;
type Tier = (typeof TIERS)[number];

const FRAME: FrameInfo = { diagnostic: "none" } as FrameInfo;

const SRGB_TEXTURE_SLOTS = [
  "map",
  "emissiveMap",
  "sheenColorMap",
  "specularColorMap",
] as const;

const LINEAR_TEXTURE_SLOTS = [
  "normalMap",
  "roughnessMap",
  "metalnessMap",
  "aoMap",
  "bumpMap",
  "alphaMap",
  "displacementMap",
  "clearcoatMap",
  "clearcoatNormalMap",
  "clearcoatRoughnessMap",
  "sheenRoughnessMap",
  "transmissionMap",
  "thicknessMap",
  "iridescenceMap",
  "iridescenceThicknessMap",
  "specularIntensityMap",
] as const;

const CLEAR_GLASS_INSTANCED = new Set(["every glass", "every whiskey_bottle"]);
/** The clear things that throw a thin shadow on the film tier (B442, 4): the glasses, the bottle, the ashtray's glass. */
const THIN_SHADOW_MESHES = new Set(["every glass", "every whiskey_bottle", "tablethingashtray_1"]);

/**
 * What lies flat on the table's top, by the name of its shape (the lead's B584 a and B657 1, Dec 5, 2026): on the
 * rough tier none of these is drawn into the lamp's shadow picture; on the film tier each casts. Every other
 * solid shape casts on both tiers.
 */
const FLAT_NO_SHADOW_ON_ROUGH = new Set(["tablefelt", "tablethe-line", "tablerailtape", "every card", "ranking_card"]);

/**
 * The four small kinds that cast nothing on the rough tier while every one of them lies at rest, as all do in this
 * test, and cast again while one is in a hand or moved by the world (the lead's B967 (2b), Dec 5, 2026: each read
 * 0 px of shadow at rest; tests/table.far.test.ts holds the hand and the push). On the film tier each casts.
 */
const REST_NO_SHADOW_ON_ROUGH = new Set(["every cap", "every matchbook", "every bottle_opener", "every cigar_cutter", "every peanut_bowl", "every cigar_box"]);

const parseGlbFromDisk = async (relPath: string): Promise<{ scene: THREE.Group }> => {
  const abs = resolve(process.cwd(), relPath);
  const buf = readFileSync(abs);
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  const loader = new GLTFLoader();
  return new Promise((res, rej) => {
    loader.parse(ab, "", (gltf) => res({ scene: gltf.scene }), rej);
  });
};

const stubGlbEnvironment = () => {
  vi.stubGlobal("window", {});
  vi.stubGlobal("self", globalThis);
  vi.stubGlobal("createImageBitmap", async () => ({ width: 1, height: 1, close() {} }));
};

const mountRealGlbLoader = () => {
  stubGlbEnvironment();
  vi.spyOn(GLTFLoader.prototype, "loadAsync").mockImplementation(async (url: string) => {
    const set = url.includes(".film.glb") ? "film" : "rough";
    if (url.includes("table_props.")) {
      return parseGlbFromDisk(`public/models/table/table_props.${set}.glb`) as never;
    }
    return parseGlbFromDisk(`public/models/table/table.${set}.glb`) as never;
  });
};

const makeStageAndCtx = (tier: Tier): { stage: Stage; ctx: Ctx } => {
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  root.name = `stage-root-${tier}`;
  scene.add(root);
  const stage: Stage = {
    scene,
    root,
    tier,
    standIn: (id: string, object: THREE.Object3D) => markStandIn(id, object),
  } as Stage;
  const ctx: Ctx = {
    clock: clockNumbers(),
    config,
  } as Ctx;
  return { stage, ctx };
};

interface BudgetMetrics {
  drawCalls: number;
  triangles: number;
  vertices: number;
  uniqueGeometries: number;
  visibleMeshNames: string[];
}

const trianglesOfGeometry = (g: THREE.BufferGeometry): number => {
  const idx = g.getIndex();
  if (idx) return idx.count / 3;
  const pos = g.getAttribute("position");
  return pos ? pos.count / 3 : 0;
};

const drawCallsOfMesh = (mesh: THREE.Mesh): number => {
  if (Array.isArray(mesh.material)) {
    return Math.max(1, mesh.geometry.groups.length || mesh.material.length);
  }
  return 1;
};

const isEffectivelyVisible = (obj: THREE.Object3D): boolean => {
  let cur: THREE.Object3D | null = obj;
  while (cur) {
    if (!cur.visible) return false;
    cur = cur.parent;
  }
  return true;
};

const measureSceneBudget = (root: THREE.Object3D): BudgetMetrics => {
  let drawCalls = 0;
  let triangles = 0;
  let vertices = 0;
  const seenGeoms = new Set<THREE.BufferGeometry>();
  const visibleMeshNames: string[] = [];

  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh) || !isEffectivelyVisible(obj)) return;
    const isInstanced = obj instanceof THREE.InstancedMesh;
    const instances = isInstanced ? obj.count : 1;
    if (isInstanced && instances <= 0) return;

    visibleMeshNames.push(obj.name || "<unnamed>");
    drawCalls += drawCallsOfMesh(obj);
    triangles += trianglesOfGeometry(obj.geometry) * instances;
    if (!seenGeoms.has(obj.geometry)) {
      seenGeoms.add(obj.geometry);
      const pos = obj.geometry.getAttribute("position");
      if (pos) vertices += pos.count;
    }
  });

  visibleMeshNames.sort();
  return {
    drawCalls,
    triangles,
    vertices,
    uniqueGeometries: seenGeoms.size,
    visibleMeshNames,
  };
};

const assertPbrAndTextureDiscipline = (
  mat: THREE.Material,
  label: string,
  options: { requireZeroEmissiveIntensity: boolean },
): void => {
  expect(mat, `${label} must be MeshStandardMaterial`).toBeInstanceOf(THREE.MeshStandardMaterial);
  const std = mat as THREE.MeshStandardMaterial;

  // PBR scalar bounds
  expect(Number.isFinite(std.roughness), `${label} roughness must be finite`).toBe(true);
  expect(std.roughness, `${label} roughness >= 0.04`).toBeGreaterThanOrEqual(0.04);
  expect(std.roughness, `${label} roughness <= 1.0`).toBeLessThanOrEqual(1.0);

  expect(Number.isFinite(std.metalness), `${label} metalness must be finite`).toBe(true);
  expect(std.metalness, `${label} metalness >= 0`).toBeGreaterThanOrEqual(0);
  expect(std.metalness, `${label} metalness <= 1.0`).toBeLessThanOrEqual(1.0);

  expect(Number.isFinite(std.opacity), `${label} opacity must be finite`).toBe(true);
  expect(std.opacity, `${label} opacity >= 0`).toBeGreaterThanOrEqual(0);
  expect(std.opacity, `${label} opacity <= 1.0`).toBeLessThanOrEqual(1.0);

  expect(Number.isFinite(std.envMapIntensity), `${label} envMapIntensity must be finite`).toBe(true);
  expect(std.envMapIntensity, `${label} envMapIntensity >= 0`).toBeGreaterThanOrEqual(0);

  // ?lamp=0 emissive discipline
  expect(std.emissive.getHex(), `${label} emissive color must be 0x000000`).toBe(0);
  expect(std.emissiveMap, `${label} emissiveMap must be null`).toBeNull();
  if (options.requireZeroEmissiveIntensity) {
    expect(std.emissiveIntensity, `${label} emissiveIntensity must be 0`).toBe(0);
  } else {
    expect(
      std.emissive.getHex() === 0 || std.emissiveIntensity === 0,
      `${label} must have zero effective emission`,
    ).toBe(true);
  }

  // Texture colorSpace discipline
  const rec = std as unknown as Record<string, unknown>;
  for (const slot of SRGB_TEXTURE_SLOTS) {
    const tex = rec[slot];
    if (tex instanceof THREE.Texture) {
      expect(
        tex.colorSpace,
        `${label}.${slot} color/albedo map must use THREE.SRGBColorSpace`,
      ).toBe(THREE.SRGBColorSpace);
    }
  }
  for (const slot of LINEAR_TEXTURE_SLOTS) {
    const tex = rec[slot];
    if (tex instanceof THREE.Texture) {
      expect(
        tex.colorSpace,
        `${label}.${slot} linear data map must use THREE.NoColorSpace`,
      ).toBe(THREE.NoColorSpace);
    }
  }
};

afterEach(() => {
  disposeTable();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Table & Props Pass 16 — PBR bounds, texture colorSpace, ?lamp=0 emissive & tier budget", () => {
  it("shipped GLBs (table & table_props, film & rough): PBR bounds, texture colorSpace, zero emissive & rough <= film budgets", async () => {
    stubGlbEnvironment();

    const groups = [
      {
        name: "table",
        film: "public/models/table/table.film.glb",
        rough: "public/models/table/table.rough.glb",
      },
      {
        name: "table_props",
        film: "public/models/table/table_props.film.glb",
        rough: "public/models/table/table_props.rough.glb",
      },
    ] as const;

    for (const grp of groups) {
      const metricsByTier: Record<Tier, BudgetMetrics> = {} as Record<Tier, BudgetMetrics>;

      for (const tier of TIERS) {
        const rel = grp[tier];
        const gltf = await parseGlbFromDisk(rel);
        let auditedMaterials = 0;

        gltf.scene.traverse((obj) => {
          if (!(obj instanceof THREE.Mesh)) return;
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) {
            assertPbrAndTextureDiscipline(m, `${rel}:${obj.name}/${m.name}`, {
              requireZeroEmissiveIntensity: false,
            });
            auditedMaterials++;
          }
        });

        expect(auditedMaterials, `${rel} audited materials`).toBeGreaterThan(0);
        const budget = measureSceneBudget(gltf.scene);
        expect(Number.isFinite(budget.triangles) && budget.triangles > 0).toBe(true);
        expect(Number.isFinite(budget.vertices) && budget.vertices > 0).toBe(true);
        expect(Number.isFinite(budget.drawCalls) && budget.drawCalls > 0).toBe(true);
        metricsByTier[tier] = budget;
      }

      // Rough tier must be <= film tier across triangles, vertices, and draw calls, with matching mesh names.
      expect(
        metricsByTier.rough.triangles,
        `${grp.name} rough triangles (${metricsByTier.rough.triangles}) <= film (${metricsByTier.film.triangles})`,
      ).toBeLessThanOrEqual(metricsByTier.film.triangles);
      expect(
        metricsByTier.rough.vertices,
        `${grp.name} rough vertices (${metricsByTier.rough.vertices}) <= film (${metricsByTier.film.vertices})`,
      ).toBeLessThanOrEqual(metricsByTier.film.vertices);
      expect(
        metricsByTier.rough.drawCalls,
        `${grp.name} rough drawCalls (${metricsByTier.rough.drawCalls}) <= film (${metricsByTier.film.drawCalls})`,
      ).toBeLessThanOrEqual(metricsByTier.film.drawCalls);
      expect(
        metricsByTier.rough.visibleMeshNames,
        `${grp.name} film vs rough mesh name parity`,
      ).toEqual(metricsByTier.film.visibleMeshNames);
    }
  });

  it("runtime built Table & Props scene (film & rough, GLB-backed): PBR bounds, colorSpace, ?lamp=0 zero-emissive, shadow flags & rough <= film budgets", async () => {
    mountRealGlbLoader();

    const sceneBudgets: Record<Tier, BudgetMetrics> = {} as Record<Tier, BudgetMetrics>;

    for (const tier of TIERS) {
      const { stage, ctx } = makeStageAndCtx(tier);
      const world = emptyWorld(config, 1987);
      setPictureT(world.things);
      // Also spawn a loose bill so every prop kind the table draws is visible and audited. (A dart stood here
      // too until the darts became the shop's to draw: rulings B500 (1) and B522 (5), tests/table.shopdraws.test.ts.)
      makeThing(world.things, "bill", [0.02, 0.7405, 0.04], { id: "audit.bill" });

      await buildTable(stage, ctx);
      system.draw?.(world, FRAME);

      const tableRoot = stage.root.getObjectByName("table");
      expect(tableRoot, `[${tier}] table root group must exist`).toBeDefined();

      // Diagnostic guides must remain hidden under normal rendering.
      const guides = tableRoot!.getObjectByName("reach line of picture T (a guide, not a part)");
      expect(guides, `[${tier}] diagnostic guides group must exist`).toBeDefined();
      expect(guides!.visible, `[${tier}] diagnostic guides must be hidden when diagnostic="none"`).toBe(false);

      let auditedVisibleMeshes = 0;
      let auditedOpaqueShadowCasters = 0;
      let auditedTransparentProps = 0;
      const thinShadowCasters: string[] = [];
      const flatWithoutShadow: string[] = [];
      const restWithoutShadow: string[] = [];
      const castsThroughCaster: string[] = [];
      let castsThroughTriangles = 0;

      tableRoot!.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh) || !isEffectivelyVisible(obj)) return;
        if (obj instanceof THREE.InstancedMesh && obj.count === 0) return;

        auditedVisibleMeshes++;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];

        // 1. PBR bounds, texture colorSpace & strict ?lamp=0 zero-emissive discipline
        for (const m of mats) {
          assertPbrAndTextureDiscipline(m, `[${tier}] ${obj.name}/${m.name}`, {
            requireZeroEmissiveIntensity: true,
          });
        }

        // 2. Shadow caster / receiver & transparency renderOrder discipline
        const isTransparent = mats.some((m) => m.transparent);
        if (obj.name === "every liquid") {
          expect(isTransparent, `[${tier}] liquid must be transparent`).toBe(true);
          expect(obj.castShadow, `[${tier}] liquid castShadow`).toBe(false);
          expect(obj.receiveShadow, `[${tier}] liquid receiveShadow`).toBe(true);
          expect(obj.renderOrder, `[${tier}] liquid renderOrder`).toBe(1);
          auditedTransparentProps++;
        } else if (CLEAR_GLASS_INSTANCED.has(obj.name) || isTransparent) {
          // Three.js draws a see-through mesh into the lamp's shadow picture as a solid one, so a clear thing that
          // casts by its own material throws an opaque shadow (M145 pt 4): until B442 no clear thing cast at all.
          // Since the lead's B442 (4), Dec 4, 2026: on the film tier the glasses, the bottle and the ashtray's
          // glass cast through a depth material of their own that writes only a share of the lamp's shadow
          // points; on the rough tier they cast none. A solid shadow from a clear thing fails on either tier.
          const cover = (obj.customDepthMaterial as THREE.Material | undefined)?.userData.cover as number | undefined;
          const thin = THIN_SHADOW_MESHES.has(obj.name) && tier === "film";
          expect(obj.castShadow, `[${tier}] transparent ${obj.name} must not cast opaque shadow`).toBe(thin);
          if (thin) {
            expect(cover, `[${tier}] ${obj.name} must not cast opaque shadow`).toBeGreaterThan(0);
            expect(cover, `[${tier}] ${obj.name} must not cast opaque shadow`).toBeLessThan(1);
            thinShadowCasters.push(obj.name);
          } else {
            expect(obj.customDepthMaterial, `[${tier}] ${obj.name} has no shadow material of its own`).toBeUndefined();
          }
          // Both sides of a thin caster are drawn into the lamp's shadow picture: three.js draws only the back faces
          // of a one-sided thing there, and a clear thing's back faces under a lamp overhead are its far wall and
          // its underside on the felt (MEASURED on 7fd62bb6: crescents beside the glasses, nothing under the
          // ashtray). A thing that throws no thin shadow keeps three.js's own choice.
          for (const one of [obj.material].flat())
            expect(one.shadowSide, `[${tier}] ${obj.name} (${one.name}) the sides drawn into the lamp's shadow picture`).toBe(thin ? THREE.DoubleSide : null);
          expect(obj.receiveShadow, `[${tier}] transparent ${obj.name} must receive shadow`).toBe(true);
          expect(obj.renderOrder, `[${tier}] transparent ${obj.name} renderOrder`).toBe(2);
          auditedTransparentProps++;
        } else if (obj.name === "ranking_card face") {
          // Flat decal plane sitting 0.4mm above the ranking_card base box (which casts shadow).
          expect(obj.castShadow, `[${tier}] ranking_card face castShadow`).toBe(false);
          expect(obj.receiveShadow, `[${tier}] ranking_card face receiveShadow`).toBe(true);
        } else {
          const restsWithout = tier === "rough" && REST_NO_SHADOW_ON_ROUGH.has(obj.name);
          const casts = !(tier === "rough" && FLAT_NO_SHADOW_ON_ROUGH.has(obj.name)) && !restsWithout;
          // A shape whose shadow is drawn by the rough tier's one caster (src/scenes/table/farcast.ts; the lead's
          // B967 (2a), Dec 5, 2026) says so on itself: `userData.castsThrough`. It holds as much as before: the
          // caster is in the scene, seen and casting, the shape has no second shadow of its own, and below the
          // caster's triangles are the sum of the shapes that say so.
          const through = obj.userData.castsThrough as string | undefined;
          if (casts && through !== undefined) {
            const caster = stage.scene.getObjectByName(through) as THREE.Mesh | undefined;
            expect(tier, `[${tier}] ${obj.name} casts through ${through}: the rough tier only`).toBe("rough");
            expect(caster?.castShadow === true && caster.visible === true, `[${tier}] ${obj.name} casts through ${through}, which must be in the scene, seen and casting`).toBe(true);
            expect(obj.castShadow, `[${tier}] ${obj.name} casts through ${through}: no second shadow of its own`).toBe(false);
            castsThroughCaster.push(obj.name);
            // A shape drawn in instances is in the caster once for each of its rows (B1295 (2), step b).
            castsThroughTriangles += trianglesOfGeometry(obj.geometry) * (obj instanceof THREE.InstancedMesh ? obj.count : 1);
          } else expect(obj.castShadow, `[${tier}] opaque ${obj.name} ${casts ? "must cast shadow" : restsWithout ? "lies at rest: no shadow on the rough tier" : "lies flat on the table's top: no shadow of its own on the rough tier"}`).toBe(casts);
          expect(obj.receiveShadow, `[${tier}] opaque ${obj.name} must receive shadow`).toBe(true);
          if (casts) auditedOpaqueShadowCasters++;
          else if (restsWithout) restWithoutShadow.push(obj.name);
          else flatWithoutShadow.push(obj.name);
        }
      });

      // Sanity floor: table (8 meshes) + instanced props + alone props (ashtray, beer_case, ranking_card + face)
      expect(auditedVisibleMeshes, `[${tier}] visible meshes audited`).toBeGreaterThanOrEqual(28);
      // The rough tier's five flat shapes are named one by one; with them the floor is the same 23 on both tiers.
      expect(flatWithoutShadow.sort(), `[${tier}] the solid shapes that cast no shadow`).toEqual(tier === "rough" ? [...FLAT_NO_SHADOW_ON_ROUGH].sort() : []);
      // The four small kinds at rest are named one by one too (B967 2b); with them the floor is still the same 23.
      expect(restWithoutShadow.sort(), `[${tier}] the small kinds that cast no shadow at rest`).toEqual(tier === "rough" ? [...REST_NO_SHADOW_ON_ROUGH].sort() : []);
      expect(auditedOpaqueShadowCasters + flatWithoutShadow.length + restWithoutShadow.length, `[${tier}] opaque shadow casters audited`).toBeGreaterThanOrEqual(23);
      // The one caster (rough only): every shape that says it casts through it is in it, triangle for triangle,
      // so a member whose shape is not in the caster fails here. On the film tier no shape says so.
      if (tier === "rough") {
        const caster = stage.scene.getObjectByName("table.caster") as THREE.Mesh | undefined;
        expect(caster, "[rough] table.caster").toBeDefined();
        (caster!.onBeforeShadow as unknown as () => void)();
        const casterTriangles = caster!.geometry.drawRange.count / 3;
        (caster!.onAfterShadow as unknown as () => void)();
        expect(castsThroughCaster.length, "[rough] shapes that cast through table.caster").toBeGreaterThan(0);
        expect(casterTriangles, `[rough] table.caster's triangles in the lamp's pass against the sum of ${castsThroughCaster.join(", ")}`).toBe(castsThroughTriangles);
      } else expect(castsThroughCaster, `[${tier}] no shape casts through a caster`).toEqual([]);
      expect(auditedTransparentProps, `[${tier}] transparent glass/liquid meshes audited`).toBeGreaterThanOrEqual(4);
      expect(thinShadowCasters.sort(), `[${tier}] the clear things that throw a thin shadow`).toEqual(tier === "film" ? [...THIN_SHADOW_MESHES].sort() : []);

      const budget = measureSceneBudget(tableRoot!);
      expect(Number.isFinite(budget.triangles) && budget.triangles > 0).toBe(true);
      expect(Number.isFinite(budget.vertices) && budget.vertices > 0).toBe(true);
      expect(Number.isFinite(budget.drawCalls) && budget.drawCalls > 0).toBe(true);
      sceneBudgets[tier] = budget;

      disposeTable();
    }

    // Tier budget & parity: rough <= film across drawn triangles, unique vertices, and draw calls.
    expect(
      sceneBudgets.rough.triangles,
      `drawn rough triangles (${sceneBudgets.rough.triangles}) <= film (${sceneBudgets.film.triangles})`,
    ).toBeLessThanOrEqual(sceneBudgets.film.triangles);
    expect(
      sceneBudgets.rough.vertices,
      `drawn rough vertices (${sceneBudgets.rough.vertices}) <= film (${sceneBudgets.film.vertices})`,
    ).toBeLessThanOrEqual(sceneBudgets.film.vertices);
    expect(
      sceneBudgets.rough.drawCalls,
      `drawn rough drawCalls (${sceneBudgets.rough.drawCalls}) <= film (${sceneBudgets.film.drawCalls})`,
    ).toBeLessThanOrEqual(sceneBudgets.film.drawCalls);
    expect(
      sceneBudgets.rough.visibleMeshNames,
      "drawn film vs rough visible mesh parity",
    ).toEqual(sceneBudgets.film.visibleMeshNames);
  });

  it("a packed table's two shapes say themselves which casts (the lead's B657 3, B704 1); today's files go by the shape's name", () => {
    // The packed file's word, on the rough tier: it decides, whatever the shape is called.
    expect(tableShapeCasts("tablecast", { castShadow: true }, "rough")).toBe(true);
    expect(tableShapeCasts("tableflat", { castShadow: false }, "rough")).toBe(false);
    expect(tableShapeCasts("tablefelt", { castShadow: true }, "rough")).toBe(true);
    // No word (today's files): the name decides, as before.
    for (const name of FLAT_NO_SHADOW_ON_ROUGH) expect(tableShapeCasts(name, {}, "rough"), name).toBe(false);
    for (const name of ["tablerail", "tablebase", "tablechair", "tableside-table", "tablecrate"]) expect(tableShapeCasts(name, {}, "rough"), name).toBe(true);
    expect(tableShapeCasts("tableflat", undefined, "rough")).toBe(true);
    // A word that is not yes or no is not read.
    expect(tableShapeCasts("tablefelt", { castShadow: "no" }, "rough")).toBe(false);
    expect(tableShapeCasts("tablerail", { castShadow: 0 }, "rough")).toBe(true);
    // The film tier: every shape casts.
    expect(tableShapeCasts("tableflat", { castShadow: false }, "film")).toBe(true);
    for (const name of FLAT_NO_SHADOW_ON_ROUGH) expect(tableShapeCasts(name, {}, "film"), name).toBe(true);
  });

  it("procedural card face atlas & stand-in textures use SRGBColorSpace and rough <= film resolution", () => {
    const filmAtlas = cardFaceAtlasTexture("film");
    const roughAtlas = cardFaceAtlasTexture("rough");
    try {
      expect(filmAtlas.colorSpace).toBe(THREE.SRGBColorSpace);
      expect(roughAtlas.colorSpace).toBe(THREE.SRGBColorSpace);
      expect(roughAtlas.image.width).toBeLessThanOrEqual(filmAtlas.image.width);
      expect(roughAtlas.image.height).toBeLessThanOrEqual(filmAtlas.image.height);
      expect(roughAtlas.image.width).toBeGreaterThan(0);
      expect(roughAtlas.image.height).toBeGreaterThan(0);
    } finally {
      filmAtlas.dispose();
      roughAtlas.dispose();
    }
  });

  // The lead's B1244 (3), Dec 5, 2026: the light's held-card fill reaches the cards as drawn from the body
  // files. tests/table.heldcards.test.ts reads the seat each row carries; this reads the other half, what the
  // one material of "every card" hands its shader. Where src/world/lights.ts exports HELD_CARD_FILL_UNIFORM
  // (the light's agent/light-join) the shader holds that very object, so the number the light writes on a
  // frame is the number the card reads; where it does not (this branch before that join) the fill is the
  // table's own (0, 0, 0) and the shader's gate adds nothing.
  it("the one material of every card hands its shader the held-card fill: the light's own object where the light exports it, (0, 0, 0) where it does not", async () => {
    mountRealGlbLoader();
    const theirs = (worldLights as unknown as Record<string, { value: THREE.Vector3 } | undefined>)["HELD_CARD_FILL_UNIFORM"];
    for (const tier of TIERS) {
      const { stage, ctx } = makeStageAndCtx(tier);
      const world = emptyWorld(config, 1987);
      setPictureT(world.things);
      await buildTable(stage, ctx);
      system.draw?.(world, FRAME);
      const meshes: THREE.InstancedMesh[] = [];
      stage.root.traverse((o) => {
        if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every card") meshes.push(o as THREE.InstancedMesh);
      });
      expect(meshes.length, `[${tier}] every card`).toBe(1);
      const materials = ([] as THREE.Material[]).concat(meshes[0]!.material);
      expect(materials.length, `[${tier}] the cards' materials`).toBe(1);
      const shader = {
        uniforms: {} as Record<string, unknown>,
        vertexShader: "void main() {\n#include <uv_vertex>\n#include <begin_vertex>\n}",
        fragmentShader: "void main() {\n#include <map_fragment>\n#include <lights_fragment_end>\n}",
      };
      materials[0]!.onBeforeCompile(shader as never, null as never);
      const fill = shader.uniforms.uHeldCardFill as { value: THREE.Vector3 } | undefined;
      expect(fill, `[${tier}] the shader's uHeldCardFill`).toBeDefined();
      expect(shader.vertexShader, `[${tier}] the row's seat reaches the shader`).toContain("attribute float cardHeldSeat;");
      expect(shader.fragmentShader, `[${tier}] the fill is declared`).toContain("uniform vec3 uHeldCardFill;");
      // The gate: only a row with a seat, and only a fill over nothing, adds light.
      expect(shader.fragmentShader, `[${tier}] the gate`).toContain("vCardHeldSeat > 0.5 && vCardHeldSeat < 3.5 && dot(uHeldCardFill, vec3(1.0)) > 0.0001");
      // The player's held cards (the row's number 4; the lead's B1271, 4): their own fill and the point it comes
      // from, the light's own objects where the light exports them; without, a fill of (0, 0, 0) from his eyes.
      expect(shader.fragmentShader, `[${tier}] the player's fill is declared`).toContain("uniform vec3 uHeldCardFillYou;\nuniform vec3 uHeldCardFillYouFrom;");
      expect(shader.fragmentShader, `[${tier}] the player's gate`).toContain("vCardHeldSeat > 3.5 && dot(uHeldCardFillYou, vec3(1.0)) > 0.0001");
      expect(shader.fragmentShader, `[${tier}] the player's fill comes from its point`).toContain("normalize(uHeldCardFillYouFrom - vCardWorldPos)");
      const yours = shader.uniforms.uHeldCardFillYou as { value: THREE.Vector3 } | undefined;
      const from = shader.uniforms.uHeldCardFillYouFrom as { value: THREE.Vector3 } | undefined;
      expect(yours, `[${tier}] the shader's uHeldCardFillYou`).toBeDefined();
      expect(from, `[${tier}] the shader's uHeldCardFillYouFrom`).toBeDefined();
      const lights = worldLights as unknown as Record<string, { value: THREE.Vector3 } | undefined>;
      if (lights[HELD_CARD_FILL_YOU_NAME]) expect(yours, `[${tier}] the light's own object for the player's fill`).toBe(lights[HELD_CARD_FILL_YOU_NAME]);
      else expect(yours!.value.toArray(), `[${tier}] no light's export: no fill on the player's cards`).toEqual([0, 0, 0]);
      if (lights[HELD_CARD_FILL_YOU_FROM_NAME]) expect(from, `[${tier}] the light's own object for the point`).toBe(lights[HELD_CARD_FILL_YOU_FROM_NAME]);
      else {
        expect(from!.value.toArray(), `[${tier}] no light's export: from the player's eyes`).toEqual([...HELD_CARD_FILL_YOU_FROM_DEFAULT]);
        expect([...HELD_CARD_FILL_YOU_FROM_DEFAULT]).toEqual(eyesOf("You"));
      }
      if (theirs) {
        expect(fill, `[${tier}] the light's own object`).toBe(theirs);
        const was = theirs.value.clone();
        theirs.value.set(0.25, 0.5, 0.75);
        expect(fill!.value.toArray(), `[${tier}] what the light writes, the card reads`).toEqual([0.25, 0.5, 0.75]);
        theirs.value.copy(was);
      } else {
        expect(fill!.value.toArray(), `[${tier}] no light's export: no fill`).toEqual([0, 0, 0]);
      }
      disposeTable();
    }
  });
});
