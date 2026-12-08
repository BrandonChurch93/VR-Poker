// WHAT THIS FILE HOLDS OF THE BALLS AND STICKS (the lead's ruling B473, item 3, Dec 4, 2026): where it builds the
// skeleton's drawing of src/hands/draw.ts (buildHands, or handsSystem.build with no browser), it holds the joints'
// reckoning and that builder's own safety, NOT what a player is drawn. In a browser the hands' system builds the two
// clay hands only and never calls that builder (tests/hands.built.test.ts).
// Player Hands Pass 20 audit suite:
// 1. PBR material bounds across all shipped GLBs (left/right, film/rough) and the runtime `buildHands`
//    stand-in wrapper: lit PBR materials only (no MeshBasicMaterial), finite roughness in [0.04, 1.0],
//    metalness in [0, 1], opacity in [0, 1], non-negative finite envMapIntensity, and bounded
//    MeshPhysicalMaterial parameters.
// 2. Texture colorSpace discipline: albedo/watch-face color maps strictly `THREE.SRGBColorSpace`;
//    linear data maps (`normalMap`, `roughnessMap`, `metalnessMap`, `aoMap`, `bumpMap`, etc.) strictly
//    `THREE.NoColorSpace`.
// 3. `?lamp=0` emissive discipline: zero unintended emissive or unlit materials across all hand, nail,
//    denim cuff, brass button, watch strap/case/dial, and runtime `buildHands` meshes when `lamp=0`.
// 4. Film/rough tier budget, parity, SkinnedMesh `frustumCulled === false`, and shadow flags
//    (`castShadow === true`, `receiveShadow === true`).
import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { config } from "../src/core/config";
import type { FrameInfo, HandSide, Stage } from "../src/core/world";
import { SMALL_PARTS, captureClayHandRest, disposeClayHandRig, type ClayHandRig } from "../src/hands/clay-pose";
import { buildHands } from "../src/hands/draw";
import { handsSystem } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { buildLights } from "../src/world";

type Tier = "film" | "rough";

interface BuildManifestHand {
  side: HandSide;
  level: Tier;
  file: string;
  bytes: number;
  kb: number;
  totalTris: number;
  meshCount: number;
  boneCount: number;
  skinningWarnings: number;
  perMesh: Record<string, { verts: number; tris: number }>;
}

interface BuildManifest {
  level: Tier;
  seed: number;
  hands: BuildManifestHand[];
}

interface ParsedGlbStats {
  rig: ClayHandRig;
  bytes: number;
  meshCount: number;
  skinnedMeshCount: number;
  totalVerts: number;
  totalTris: number;
  perMesh: Record<string, { verts: number; tris: number }>;
  json: {
    materials?: Array<{
      name?: string;
      emissiveFactor?: number[];
      extensions?: Record<string, unknown>;
    }>;
    images?: Array<{ name?: string; mimeType?: string }>;
  };
}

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
  "clearcoatMap",
  "clearcoatRoughnessMap",
  "clearcoatNormalMap",
  "sheenRoughnessMap",
  "specularIntensityMap",
  "transmissionMap",
  "thicknessMap",
] as const;

const EXPECTED_LEFT_MESHES = [
  "left_cuff_button",
  "left_denim_cuff",
  "left_hand_clay",
  "left_hand_nails",
  "left_watch_case",
  "left_watch_dial",
  "left_watch_strap",
] as const;

const EXPECTED_RIGHT_MESHES = [
  "right_cuff_button",
  "right_denim_cuff",
  "right_hand_clay",
  "right_hand_nails",
] as const;

// The rough tier's hand is one mesh with one material (the clay, the cuff, the nails, the button, the watch's strap
// and case) and the watch's face; the film tier keeps every part a mesh of its own.
const EXPECTED_LEFT_ROUGH_MESHES = ["left_hand", "left_watch_dial"] as const;
const EXPECTED_RIGHT_ROUGH_MESHES = ["right_hand"] as const;
const expectedMeshesOf = (side: HandSide, tier: Tier): readonly string[] =>
  tier === "rough" ? (side === "left" ? EXPECTED_LEFT_ROUGH_MESHES : EXPECTED_RIGHT_ROUGH_MESHES) : side === "left" ? EXPECTED_LEFT_MESHES : EXPECTED_RIGHT_MESHES;
/** The ruled share of the rough tier's two hands with their cuffs, the main pass and the lamp's shadow pass counted (B373, B390). */
const ROUGH_HANDS_SHARE = { draws: 6, triangles: 30_000 } as const;

let prevSelf: unknown;
let prevCreateImageBitmap: unknown;

const loadedRigs: ClayHandRig[] = [];
const parsedCache = new Map<string, ParsedGlbStats>();

const readGlbJson = (buf: Buffer): ParsedGlbStats["json"] => {
  const jsonLen = buf.readUInt32LE(12);
  return JSON.parse(buf.subarray(20, 20 + jsonLen).toString("utf8")) as ParsedGlbStats["json"];
};

const loadHandGlb = async (side: HandSide, tier: Tier): Promise<ParsedGlbStats> => {
  const key = `${side}.${tier}`;
  const cached = parsedCache.get(key);
  if (cached) return cached;

  const rel = `public/models/hands/${side}-hand.${tier}.glb`;
  const abs = path.resolve(process.cwd(), rel);
  const buf = fs.readFileSync(abs);
  const json = readGlbJson(buf);
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
  const gltf = await new GLTFLoader().parseAsync(ab, "");
  const rig = captureClayHandRest(gltf.scene);
  loadedRigs.push(rig);

  let meshCount = 0;
  let skinnedMeshCount = 0;
  let totalVerts = 0;
  let totalTris = 0;
  const perMesh: Record<string, { verts: number; tris: number }> = {};

  rig.root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    meshCount++;
    if ((o as THREE.SkinnedMesh).isSkinnedMesh) skinnedMeshCount++;
    const geo = mesh.geometry;
    const verts = geo.attributes.position ? geo.attributes.position.count : 0;
    const tris = geo.index ? geo.index.count / 3 : verts / 3;
    totalVerts += verts;
    totalTris += tris;
    perMesh[mesh.name] = { verts, tris };
  });

  const stats: ParsedGlbStats = {
    rig,
    bytes: buf.byteLength,
    meshCount,
    skinnedMeshCount,
    totalVerts,
    totalTris,
    perMesh,
    json,
  };
  parsedCache.set(key, stats);
  return stats;
};

const readManifest = (tier: Tier): BuildManifest => {
  const abs = path.resolve(process.cwd(), `public/models/hands/build.${tier}.json`);
  return JSON.parse(fs.readFileSync(abs, "utf8")) as BuildManifest;
};

const makeMockStage = (tier: Tier = "rough"): { stage: Stage; root: THREE.Group } => {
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

const assertPbrBounds = (label: string, mat: THREE.Material): void => {
  expect((mat as THREE.MeshBasicMaterial).isMeshBasicMaterial, `${label} must not be unlit MeshBasicMaterial`).not.toBe(true);
  const std = mat as THREE.MeshStandardMaterial;
  expect(std.isMeshStandardMaterial, `${label} must be MeshStandardMaterial or MeshPhysicalMaterial`).toBe(true);

  expect(Number.isFinite(std.roughness), `${label} roughness finite`).toBe(true);
  expect(std.roughness, `${label} roughness >= 0.04`).toBeGreaterThanOrEqual(0.04);
  expect(std.roughness, `${label} roughness <= 1.0`).toBeLessThanOrEqual(1.0);

  expect(Number.isFinite(std.metalness), `${label} metalness finite`).toBe(true);
  expect(std.metalness, `${label} metalness >= 0`).toBeGreaterThanOrEqual(0);
  expect(std.metalness, `${label} metalness <= 1`).toBeLessThanOrEqual(1);

  expect(Number.isFinite(std.opacity), `${label} opacity finite`).toBe(true);
  expect(std.opacity, `${label} opacity >= 0`).toBeGreaterThanOrEqual(0);
  expect(std.opacity, `${label} opacity <= 1`).toBeLessThanOrEqual(1);

  expect(Number.isFinite(std.envMapIntensity), `${label} envMapIntensity finite`).toBe(true);
  expect(std.envMapIntensity, `${label} envMapIntensity >= 0`).toBeGreaterThanOrEqual(0);

  if ((mat as THREE.MeshPhysicalMaterial).isMeshPhysicalMaterial) {
    const phys = mat as THREE.MeshPhysicalMaterial;
    expect(Number.isFinite(phys.clearcoat) && phys.clearcoat >= 0 && phys.clearcoat <= 1, `${label} clearcoat in [0,1]`).toBe(true);
    expect(Number.isFinite(phys.clearcoatRoughness) && phys.clearcoatRoughness >= 0 && phys.clearcoatRoughness <= 1, `${label} clearcoatRoughness in [0,1]`).toBe(true);
    expect(Number.isFinite(phys.sheen) && phys.sheen >= 0 && phys.sheen <= 1, `${label} sheen in [0,1]`).toBe(true);
    expect(Number.isFinite(phys.sheenRoughness) && phys.sheenRoughness >= 0 && phys.sheenRoughness <= 1, `${label} sheenRoughness in [0,1]`).toBe(true);
    expect(Number.isFinite(phys.ior) && phys.ior >= 1.0, `${label} ior >= 1`).toBe(true);
    expect(Number.isFinite(phys.specularIntensity) && phys.specularIntensity >= 0 && phys.specularIntensity <= 1, `${label} specularIntensity in [0,1]`).toBe(true);
    expect(Number.isFinite(phys.transmission) && phys.transmission >= 0 && phys.transmission <= 1, `${label} transmission in [0,1]`).toBe(true);
  }
};

const assertZeroEmissive = (label: string, mat: THREE.Material): void => {
  expect((mat as THREE.MeshBasicMaterial).isMeshBasicMaterial, `${label} must not use unlit MeshBasicMaterial at ?lamp=0`).not.toBe(true);
  const std = mat as THREE.MeshStandardMaterial;
  expect(std.emissiveMap, `${label} must not have an emissiveMap at ?lamp=0`).toBeNull();
  const intensity = Number.isFinite(std.emissiveIntensity) ? std.emissiveIntensity : 0;
  const r = std.emissive ? std.emissive.r * intensity : 0;
  const g = std.emissive ? std.emissive.g * intensity : 0;
  const b = std.emissive ? std.emissive.b * intensity : 0;
  expect(Math.max(r, g, b), `${label} effective emissive RGB must be 0 at ?lamp=0`).toBe(0);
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
  parsedCache.clear();
  const g = globalThis as Record<string, unknown>;
  if (prevSelf === undefined) delete g.self;
  else g.self = prevSelf;
  if (prevCreateImageBitmap === undefined) delete g.createImageBitmap;
  else g.createImageBitmap = prevCreateImageBitmap;
});

describe("Player Hands PBR Material Bounds, Texture ColorSpace, ?lamp=0 Emissive & Tier Budget Audit", () => {
  it("enforces finite PBR bounds on every mesh across left/right film & rough GLBs and runtime buildHands wrapper", async () => {
    for (const tier of ["film", "rough"] as const) {
      for (const side of ["left", "right"] as const) {
        const { rig } = await loadHandGlb(side, tier);
        let checked = 0;
        rig.root.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if (!mesh.isMesh) return;
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          expect(mats.length, `${side}.${tier}.${mesh.name} has material`).toBeGreaterThan(0);
          for (const mat of mats) {
            assertPbrBounds(`${side}.${tier}.${mesh.name}(${mat.name})`, mat);
            checked++;
          }
        });
        expect(checked).toBe(expectedMeshesOf(side, tier).length);
      }
    }

    // Runtime buildHands wrapper (stand-in drawer)
    for (const tier of ["film", "rough"] as const) {
      const { stage, root } = makeMockStage(tier);
      const drawer = buildHands(stage);
      let checked = 0;
      root.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const mat of mats) {
          assertPbrBounds(`drawHands.${tier}.${mesh.name}`, mat);
          checked++;
        }
      });
      // Left: 25 joints + 24 bones + 1 palm + 1 watch = 51; Right: 25 + 24 + 1 = 50 -> 101 total
      expect(checked).toBe(101);
      drawer.dispose();
    }
  });

  it("enforces SRGBColorSpace on all albedo/watch-face maps and NoColorSpace on all linear data maps across both tiers", async () => {
    for (const tier of ["film", "rough"] as const) {
      for (const side of ["left", "right"] as const) {
        const { rig, json } = await loadHandGlb(side, tier);
        let srgbCount = 0;
        let linearCount = 0;
        const texturesByMesh: Record<string, string[]> = {};

        rig.root.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if (!mesh.isMesh) return;
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const mat of mats) {
            const rec = mat as unknown as Record<string, unknown>;
            for (const slot of SRGB_TEXTURE_SLOTS) {
              const tex = rec[slot] as THREE.Texture | null | undefined;
              if (!tex || !tex.isTexture) continue;
              expect(tex.colorSpace, `${side}.${tier}.${mesh.name}.${slot} (${tex.name}) must be SRGBColorSpace`).toBe(
                THREE.SRGBColorSpace,
              );
              srgbCount++;
              (texturesByMesh[mesh.name] ??= []).push(`${slot}:${tex.colorSpace}`);
            }
            for (const slot of LINEAR_TEXTURE_SLOTS) {
              const tex = rec[slot] as THREE.Texture | null | undefined;
              if (!tex || !tex.isTexture) continue;
              expect(tex.colorSpace, `${side}.${tier}.${mesh.name}.${slot} (${tex.name}) must be NoColorSpace`).toBe(
                THREE.NoColorSpace,
              );
              linearCount++;
              (texturesByMesh[mesh.name] ??= []).push(`${slot}:${tex.colorSpace}`);
            }
          }
        });

        if (tier === "film") {
          // Left has 5 albedo maps (clay, denim, nail, watch_dial, leather) and 10 linear map bindings
          // (clay normal/rough/metal and the shade of its own shape, denim normal/rough/metal and the shade of the
          // button's ring on it, the button's own shade, leather normal).
          // Right has 3 albedo maps (clay, denim, nail) and 9 linear map bindings.
          // The shade of the skin's own shape (ruling B2840, 1; B2858, 6 D: an occlusion picture alone, nothing of
          // it in the colour) is written by pipeline/blender/hands/skin_shade.py after the build; a build that
          // drops it fails here. The button's shade and the ring it lays on the cloth (B2971, 4; B2858, 6 D "the
          // button's rim likewise") are written by the same tool, as occlusion pictures alone: two bindings more.
          expect(srgbCount, `${side}.${tier} sRGB texture bindings`).toBe(side === "left" ? 5 : 3);
          expect(linearCount, `${side}.${tier} linear texture bindings`).toBe(side === "left" ? 10 : 9);
          const clayMesh = Object.keys(texturesByMesh).filter((name) => name.includes("clay"));
          expect(clayMesh.length, `${side}.film: meshes named for the clay among ${Object.keys(texturesByMesh).join(", ")}`).toBe(1);
          expect(texturesByMesh[clayMesh[0]!], `${side}.film: the skin's occlusion picture`).toContain(`aoMap:${THREE.NoColorSpace}`);
          for (const part of ["button", "denim"]) {
            const mesh = Object.keys(texturesByMesh).filter((name) => name.includes(part));
            expect(mesh.length, `${side}.film: meshes named for the ${part} among ${Object.keys(texturesByMesh).join(", ")}`).toBe(1);
            expect(texturesByMesh[mesh[0]!], `${side}.film: the ${part}'s occlusion picture`).toContain(`aoMap:${THREE.NoColorSpace}`);
            expect(texturesByMesh[mesh[0]!]!.some((t) => t.startsWith("map:")), `${side}.film: the ${part}'s shade is not a colour picture`).toBe(part === "denim");
          }
        } else {
          // The one material's sheet: its colour and the colour of its shine (sRGB), and its normal map, roughness,
          // metal and the strength of its shine (plain numbers). The left hand has the watch's face besides.
          expect(texturesByMesh[`${side}_hand`]).toEqual([
            `map:${THREE.SRGBColorSpace}`,
            `specularColorMap:${THREE.SRGBColorSpace}`,
            `normalMap:${THREE.NoColorSpace}`,
            `roughnessMap:${THREE.NoColorSpace}`,
            `metalnessMap:${THREE.NoColorSpace}`,
            `aoMap:${THREE.NoColorSpace}`,
            `specularIntensityMap:${THREE.NoColorSpace}`,
          ]);
          expect(srgbCount, `${side}.${tier} sRGB texture bindings`).toBe(side === "left" ? 3 : 2);
          expect(linearCount, `${side}.${tier} linear texture bindings`).toBe(5);
        }

        // Verify watch dial specifically uses SRGBColorSpace on left hand
        if (side === "left") {
          expect(texturesByMesh["left_watch_dial"]).toEqual([`map:${THREE.SRGBColorSpace}`]);
        }

        // Verify all embedded GLB images are valid PNGs
        // (film: 3 clay and the shade of the skin's own shape, 3 denim and the shade of the button's ring on it, the
        // button's own shade, the nail, and on the left 2 leather and the watch's face; rough: the sheet's colour, normal map, roughness with metal and its two small pictures of
        // shine, the shade of this hand's own skin, and on the left the watch's face)
        expect(json.images?.length ?? 0).toBe(tier === "film" ? (side === "left" ? 13 : 10) : side === "left" ? 7 : 6);
        for (const img of json.images ?? []) {
          expect(img.mimeType, `${side}.${tier} image ${img.name}`).toBe("image/png");
        }
      }
    }
  });

  it("enforces ?lamp=0 emissive discipline: zero unintended emissive or unlit materials across GLBs and runtime drawHands", async () => {
    // Verify live lights at ?lamp=0 turn off the lamp, bounce, and men's rig
    const lights = buildLights(new THREE.Group(), [1.2, 2.0, -1.9]);
    const frame: FrameInfo = { tick: 0, shutter: 0, next: null, frame: -1, seed: 1987, tier: "rough", diagnostic: "none", captions: false };
    lights.set({ lamp: 0, neon: 1, bulb: [0, 1.61, 0], pivot: [0, 2.4, 0] }, frame);
    expect(lights.lamp.intensity).toBe(0);
    expect(lights.lamp.castShadow).toBe(false);

    // Every GLB mesh (left/right, film/rough) has zero emissive contribution and no KHR_materials_unlit
    for (const tier of ["film", "rough"] as const) {
      for (const side of ["left", "right"] as const) {
        const { rig, json } = await loadHandGlb(side, tier);
        for (const matDef of json.materials ?? []) {
          const ef = matDef.emissiveFactor ?? [0, 0, 0];
          expect(Math.max(...ef), `${side}.${tier} raw glTF ${matDef.name} emissiveFactor`).toBe(0);
          expect(matDef.extensions?.["KHR_materials_unlit"], `${side}.${tier} ${matDef.name} unlit ext`).toBeUndefined();
          expect(
            matDef.extensions?.["KHR_materials_emissive_strength"],
            `${side}.${tier} ${matDef.name} emissive_strength ext`,
          ).toBeUndefined();
        }
        rig.root.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if (!mesh.isMesh) return;
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const mat of mats) {
            assertZeroEmissive(`${side}.${tier}.${mesh.name}`, mat);
          }
        });
      }
    }

    // Runtime handsSystem.build() -> buildHands() drawer has zero unlit/emissive materials
    const system = handsSystem(tablePort);
    const { stage, root } = makeMockStage("rough");
    await system.build!(stage, {} as never);
    let runtimeMeshes = 0;
    root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      runtimeMeshes++;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const mat of mats) {
        assertZeroEmissive(`handsSystem.${mesh.name}`, mat);
      }
    });
    expect(runtimeMeshes).toBe(101);
    system.dispose();
  });

  it("enforces film/rough tier budgets, per-mesh rough <= film parity, manifest accuracy, and hosted file size caps", async () => {
    const filmManifest = readManifest("film");
    const roughManifest = readManifest("rough");
    expect(filmManifest.level).toBe("film");
    expect(roughManifest.level).toBe("rough");

    const maxFileBytes = config.budgets.site.largestFileMb * 1024 * 1024;
    let combinedRoughTris = 0;
    let combinedRoughMeshes = 0;

    for (const side of ["left", "right"] as const) {
      const film = await loadHandGlb(side, "film");
      const rough = await loadHandGlb(side, "rough");
      const expectedMeshes = expectedMeshesOf(side, "film");
      const expectedRough = expectedMeshesOf(side, "rough");

      // The exact meshes of each tier: the film tier's parts apart, the rough tier's hand one mesh
      expect(Object.keys(film.perMesh).sort()).toEqual([...expectedMeshes].sort());
      expect(Object.keys(rough.perMesh).sort()).toEqual([...expectedRough].sort());
      expect(rough.meshCount).toBeLessThan(film.meshCount);
      expect(rough.skinnedMeshCount).toBe(rough.meshCount);
      expect(film.skinnedMeshCount).toBe(film.meshCount);

      // 25-joint skeleton parity
      expect(Object.keys(film.rig.bones).length).toBe(25);
      expect(Object.keys(rough.rig.bones).length).toBe(25);

      // Total rough <= film (tris, verts, bytes)
      expect(rough.totalTris, `${side} rough tris <= film tris`).toBeLessThanOrEqual(film.totalTris);
      expect(rough.totalVerts, `${side} rough verts <= film verts`).toBeLessThanOrEqual(film.totalVerts);
      expect(rough.bytes, `${side} rough bytes <= film bytes`).toBeLessThanOrEqual(film.bytes);

      // Every mesh has triangles. The rough hand's one mesh (its main pass's range and its shadow pass's range
      // together) is under the film tier's clay alone; the watch's face is no more than the film tier's.
      for (const meshName of expectedMeshes) expect(film.perMesh[meshName].tris, `${meshName} film tris > 0`).toBeGreaterThan(0);
      for (const meshName of expectedRough) expect(rough.perMesh[meshName].tris, `${meshName} rough tris > 0`).toBeGreaterThan(0);
      expect(rough.perMesh[`${side}_hand`].tris, `${side}_hand rough tris <= film clay`).toBeLessThanOrEqual(film.perMesh[`${side}_hand_clay`].tris);
      expect(rough.perMesh[`${side}_hand`].verts, `${side}_hand rough verts <= film clay`).toBeLessThanOrEqual(film.perMesh[`${side}_hand_clay`].verts);
      if (side === "left") {
        expect(rough.perMesh["left_watch_dial"].tris).toBeLessThanOrEqual(film.perMesh["left_watch_dial"].tris);
        expect(rough.perMesh["left_watch_dial"].verts).toBeLessThanOrEqual(film.perMesh["left_watch_dial"].verts);
      }

      // Manifest agreement & zero skinning warnings
      const filmEntry = filmManifest.hands.find((h) => h.side === side)!;
      const roughEntry = roughManifest.hands.find((h) => h.side === side)!;
      expect(filmEntry.totalTris).toBe(film.totalTris);
      expect(filmEntry.meshCount).toBe(film.meshCount);
      expect(filmEntry.bytes).toBe(film.bytes);
      expect(filmEntry.skinningWarnings).toBe(0);
      expect(roughEntry.totalTris).toBe(rough.totalTris);
      // the rough file carries one mesh more than is drawn as a mesh: the shadow pass's hand, put into the hand's geometry
      expect(roughEntry.meshCount).toBe(rough.meshCount + 1);
      expect(roughEntry.bytes).toBe(rough.bytes);
      expect(roughEntry.skinningWarnings).toBe(0);

      // File size cap (<= 10 MB per hosted file)
      expect(film.bytes, `${side}.film.glb <= ${config.budgets.site.largestFileMb} MB`).toBeLessThanOrEqual(maxFileBytes);
      expect(rough.bytes, `${side}.rough.glb <= ${config.budgets.site.largestFileMb} MB`).toBeLessThanOrEqual(maxFileBytes);

      combinedRoughTris += rough.totalTris;
      combinedRoughMeshes += rough.meshCount;
    }

    // Combined rough hands stay well inside scene budgets (config/showcase.json)
    expect(combinedRoughTris).toBeLessThanOrEqual(config.budgets.rough.triangles);
    expect(combinedRoughTris).toBeLessThan(100_000);
    expect(combinedRoughMeshes).toBeLessThanOrEqual(config.budgets.rough.drawCalls);
    // The ruled share. The triangles here are every range of every mesh (the main pass's and the shadow pass's), and
    // the watch's face once more if it casts; the draws are each mesh in the main pass and again in the shadow pass.
    const face = (await loadHandGlb("left", "rough")).perMesh["left_watch_dial"].tris;
    expect(combinedRoughTris + face).toBeLessThanOrEqual(ROUGH_HANDS_SHARE.triangles);
    expect(combinedRoughMeshes * 2).toBeLessThanOrEqual(ROUGH_HANDS_SHARE.draws);
  });

  it("sets SkinnedMesh frustumCulled = false, finite bounds, receiveShadow = true and castShadow by the tier across GLBs and buildHands", async () => {
    for (const tier of ["film", "rough"] as const) {
      for (const side of ["left", "right"] as const) {
        const { rig } = await loadHandGlb(side, tier);
        let meshCount = 0;
        rig.root.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if (!mesh.isMesh) return;
          meshCount++;
          // the tier decides the small parts' shadows (B416, 2): film on; rough off, where the one small part left a mesh is the watch's face
          expect(mesh.castShadow, `${side}.${tier}.${mesh.name} castShadow`).toBe(tier === "film" || !SMALL_PARTS.test(mesh.name));
          expect(mesh.receiveShadow, `${side}.${tier}.${mesh.name} receiveShadow`).toBe(true);
          if ((o as THREE.SkinnedMesh).isSkinnedMesh) {
            expect(o.frustumCulled, `${side}.${tier}.${mesh.name} SkinnedMesh frustumCulled`).toBe(false);
          }
          expect(mesh.geometry.boundingBox, `${side}.${tier}.${mesh.name} boundingBox`).not.toBeNull();
          expect(mesh.geometry.boundingSphere, `${side}.${tier}.${mesh.name} boundingSphere`).not.toBeNull();
          expect(Number.isFinite(mesh.geometry.boundingSphere!.radius), `${side}.${tier}.${mesh.name} finite radius`).toBe(
            true,
          );
          expect(mesh.geometry.boundingSphere!.radius, `${side}.${tier}.${mesh.name} positive radius`).toBeGreaterThan(0);
        });
        expect(meshCount).toBe(expectedMeshesOf(side, tier).length);
      }
    }

    // Runtime buildHands wrapper shadow flags & finite bounds
    const { stage, root } = makeMockStage("rough");
    const drawer = buildHands(stage);
    let standInMeshes = 0;
    root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      standInMeshes++;
      expect(mesh.castShadow, `buildHands.${mesh.name} castShadow`).toBe(true);
      expect(mesh.receiveShadow, `buildHands.${mesh.name} receiveShadow`).toBe(true);
      expect(mesh.geometry.boundingBox, `buildHands.${mesh.name} boundingBox`).not.toBeNull();
      expect(mesh.geometry.boundingSphere, `buildHands.${mesh.name} boundingSphere`).not.toBeNull();
    });
    expect(standInMeshes).toBe(101);
    drawer.dispose();
  });
});
