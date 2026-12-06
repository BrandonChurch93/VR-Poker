// Call 262: Sal Scene PBR Material Bounds, Texture ColorSpace, `?lamp=0` Emissive Audit & Film/Rough Budget Audit.
// Verifies across both `film` and `rough` tiers on `BuiltSal` (body, head, eyes, cigar, ember), stand-in `buildMan()`,
// and `buildSmoke()`:
//   1. PBR material bounds: every MeshStandardMaterial / MeshPhysicalMaterial has finite roughness in [0.04, 1.0],
//      metalness in [0, 1], opacity in [0, 1], non-negative finite envMapIntensity, valid physical/shader uniforms
//      (`wRough` in [0.04, 1.0]), and finite [0, 1] vertex colors wherever `vertexColors` is enabled, both raw and
//      after `wearWorld()`.
//   2. Texture colorSpace discipline: albedo/emissive color maps use `THREE.SRGBColorSpace` when present, and linear
//      data maps (`normalMap`, `roughnessMap`, `metalnessMap`, `aoMap`, `bumpMap`, plus procedural `wLayer` and
//      `uShapes` data textures) use `THREE.NoColorSpace` (never accidentally sRGB-decoded).
//   3. `?lamp=0` emissive discipline: every non-ember mesh on `BuiltSal` and every lit material on `buildMan()` has
//      zero unintended emissive (`emissive === 0` and `emissiveMap === null`) at rest, during puffs, and during speech;
//      only the cigar ember (`clay_ember`) carries emissive glow and flares/restores cleanly; `buildSmoke()` zeroes
//      `uLamp` when `lamp === 0` (and `uNeon` when `neon === 0`).
//   4. Film vs Rough tier budget & parity: `rough` triangle, vertex, draw-call, and texture dimensions are `<= film`
//      and strictly within `config.budgets.rough` and `config.faces.budgets`; `wearWorld()` preserves all counts and
//      PBR invariants; `film` and `rough` share structural parity (mesh names, plain material names, bones, clips).
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Stage } from "../src/core/world";
import { HOME_PERFORMANCE } from "../src/scenes/sal/built/played";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { joinFromDisk, type FileSet } from "../src/scenes/sal/built/testing";
import { plainName, wearWorld } from "../src/scenes/sal/built/wear";
import { SAL } from "../src/scenes/sal/character";
import { buildMan } from "../src/scenes/sal/puppet/draw";
import { buildSmoke } from "../src/world/smoke";

type LightsNow = Parameters<ReturnType<typeof buildSmoke>["set"]>[0];

const TIERS: readonly FileSet[] = ["film", "rough"];

const COLOR_TEXTURE_SLOTS = ["map", "emissiveMap", "sheenColorMap"] as const;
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
  "specularIntensityMap",
] as const;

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

interface GeometryStats {
  meshes: number;
  drawCalls: number;
  vertices: number;
  triangles: number;
  headVertices: number;
  uniqueMaterials: number;
  meshNames: string[];
  plainMaterialNames: string[];
}

const measureTree = (root: THREE.Object3D): GeometryStats => {
  let meshes = 0;
  let drawCalls = 0;
  let vertices = 0;
  let triangles = 0;
  let headVertices = 0;
  const mats = new Set<THREE.Material>();
  const meshNames: string[] = [];
  const plainMatNames = new Set<string>();

  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    meshes++;
    meshNames.push(mesh.name);
    const g = mesh.geometry;
    const pos = g.getAttribute("position");
    const v = pos ? pos.count : 0;
    const t = g.index ? g.index.count / 3 : v / 3;
    const inst = (g as THREE.InstancedBufferGeometry).isInstancedBufferGeometry
      ? Math.max(1, (g as THREE.InstancedBufferGeometry).instanceCount)
      : 1;
    vertices += v;
    triangles += t * inst;
    if (mesh.name === "head") headVertices += v;
    const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    drawCalls += list.length;
    for (const m of list) {
      mats.add(m);
      if (m.name) plainMatNames.add(plainName(m.name));
    }
  });

  return {
    meshes,
    drawCalls,
    vertices,
    triangles,
    headVertices,
    uniqueMaterials: mats.size,
    meshNames: meshNames.sort(),
    plainMaterialNames: [...plainMatNames].sort(),
  };
};

const assertPbrMaterialBounds = (mat: THREE.Material, label: string): void => {
  expect(Number.isFinite(mat.opacity), `${label} opacity finite`).toBe(true);
  expect(mat.opacity, `${label} opacity >= 0`).toBeGreaterThanOrEqual(0);
  expect(mat.opacity, `${label} opacity <= 1`).toBeLessThanOrEqual(1);

  const isStd = (mat as THREE.MeshStandardMaterial).isMeshStandardMaterial;
  const isPhys = (mat as THREE.MeshPhysicalMaterial).isMeshPhysicalMaterial;
  if (!isStd && !isPhys) return;

  const std = mat as THREE.MeshStandardMaterial;
  expect(Number.isFinite(std.roughness), `${label} roughness finite`).toBe(true);
  expect(std.roughness, `${label} roughness >= 0.04`).toBeGreaterThanOrEqual(0.04);
  expect(std.roughness, `${label} roughness <= 1.0`).toBeLessThanOrEqual(1.0);

  expect(Number.isFinite(std.metalness), `${label} metalness finite`).toBe(true);
  expect(std.metalness, `${label} metalness >= 0`).toBeGreaterThanOrEqual(0);
  expect(std.metalness, `${label} metalness <= 1`).toBeLessThanOrEqual(1);

  expect(Number.isFinite(std.envMapIntensity), `${label} envMapIntensity finite`).toBe(true);
  expect(std.envMapIntensity, `${label} envMapIntensity >= 0`).toBeGreaterThanOrEqual(0);

  expect(Number.isFinite(std.color.r) && std.color.r >= 0 && std.color.r <= 1, `${label} color.r in [0,1]`).toBe(true);
  expect(Number.isFinite(std.color.g) && std.color.g >= 0 && std.color.g <= 1, `${label} color.g in [0,1]`).toBe(true);
  expect(Number.isFinite(std.color.b) && std.color.b >= 0 && std.color.b <= 1, `${label} color.b in [0,1]`).toBe(true);

  expect(Number.isFinite(std.emissiveIntensity), `${label} emissiveIntensity finite`).toBe(true);
  expect(std.emissiveIntensity, `${label} emissiveIntensity >= 0`).toBeGreaterThanOrEqual(0);
  expect(std.toneMapped, `${label} toneMapped`).toBe(true);

  if (isPhys) {
    const phys = mat as THREE.MeshPhysicalMaterial;
    expect(Number.isFinite(phys.clearcoat) && phys.clearcoat >= 0 && phys.clearcoat <= 1, `${label} clearcoat`).toBe(true);
    expect(Number.isFinite(phys.clearcoatRoughness) && phys.clearcoatRoughness >= 0 && phys.clearcoatRoughness <= 1, `${label} clearcoatRoughness`).toBe(true);
    expect(Number.isFinite(phys.sheen) && phys.sheen >= 0 && phys.sheen <= 1, `${label} sheen`).toBe(true);
    expect(Number.isFinite(phys.sheenRoughness) && phys.sheenRoughness >= 0 && phys.sheenRoughness <= 1, `${label} sheenRoughness`).toBe(true);
    expect(Number.isFinite(phys.ior) && phys.ior >= 1.0 && phys.ior <= 2.5, `${label} ior`).toBe(true);
    expect(Number.isFinite(phys.specularIntensity) && phys.specularIntensity >= 0 && phys.specularIntensity <= 1, `${label} specularIntensity`).toBe(true);
    expect(Number.isFinite(phys.transmission) && phys.transmission >= 0 && phys.transmission <= 1, `${label} transmission`).toBe(true);
    expect(Number.isFinite(phys.thickness) && phys.thickness >= 0, `${label} thickness`).toBe(true);
  }

  const uniforms = (mat as unknown as { uniforms?: Record<string, { value?: unknown }> }).uniforms;
  const wRough = uniforms?.wRough?.value;
  if (wRough instanceof THREE.Vector2) {
    expect(Number.isFinite(wRough.x) && wRough.x >= 0.04 && wRough.x <= 1.0, `${label} wRough.x in [0.04,1]`).toBe(true);
    expect(Number.isFinite(wRough.y) && wRough.y >= 0.04 && wRough.y <= 1.0, `${label} wRough.y in [0.04,1]`).toBe(true);
  }
};

const assertTextureColorSpaces = (
  mat: THREE.Material,
  label: string,
): { colorMaps: number; linearMaps: number; uniformDataTextures: THREE.Texture[] } => {
  let colorMaps = 0;
  let linearMaps = 0;
  const uniformDataTextures: THREE.Texture[] = [];

  for (const slot of COLOR_TEXTURE_SLOTS) {
    const tex = (mat as unknown as Record<string, unknown>)[slot];
    if (tex instanceof THREE.Texture) {
      colorMaps++;
      expect(tex.colorSpace, `${label}.${slot} must be SRGBColorSpace`).toBe(THREE.SRGBColorSpace);
    }
  }
  for (const slot of LINEAR_TEXTURE_SLOTS) {
    const tex = (mat as unknown as Record<string, unknown>)[slot];
    if (tex instanceof THREE.Texture) {
      linearMaps++;
      expect(tex.colorSpace, `${label}.${slot} must be NoColorSpace (linear data)`).toBe(THREE.NoColorSpace);
    }
  }

  const uniforms = (mat as unknown as { uniforms?: Record<string, { value?: unknown }> }).uniforms;
  if (uniforms && typeof uniforms === "object") {
    for (const [k, u] of Object.entries(uniforms)) {
      const val = u?.value;
      if (val instanceof THREE.Texture) {
        uniformDataTextures.push(val);
        expect(val.colorSpace, `${label}.uniforms.${k} must be NoColorSpace (linear data)`).toBe(THREE.NoColorSpace);
      }
    }
  }
  return { colorMaps, linearMaps, uniformDataTextures };
};

const assertVertexColorIntegrity = (mesh: THREE.Mesh, label: string): void => {
  const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  const needsVC = mats.some((m) => (m as THREE.MeshStandardMaterial).vertexColors === true);
  if (!needsVC) return;
  const col = mesh.geometry.getAttribute("color");
  expect(col, `${label} vertexColors enabled must have geometry color attribute`).toBeTruthy();
  if (!col) return;
  const denom = col.normalized
    ? col.array instanceof Uint16Array
      ? 65535
      : col.array instanceof Uint8Array
        ? 255
        : 1
    : 1;
  let nonFinite = 0;
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < col.count * col.itemSize; i++) {
    const v = col.array[i]! / denom;
    if (!Number.isFinite(v)) nonFinite++;
    else {
      if (v < min) min = v;
      if (v > max) max = v;
    }
  }
  expect(nonFinite, `${label} vertex color non-finite count`).toBe(0);
  expect(min, `${label} vertex color min >= 0`).toBeGreaterThanOrEqual(0);
  expect(max, `${label} vertex color max <= 1`).toBeLessThanOrEqual(1 + 1e-5);
};

const assertNonEmissiveDiscipline = (
  man: BuiltSal,
  label: string,
): { emberMats: THREE.MeshStandardMaterial[]; nonEmissiveMeshes: number } => {
  const emberMats: THREE.MeshStandardMaterial[] = [];
  let nonEmissiveMeshes = 0;

  man.root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || !mesh.material) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const mat of mats) {
      const std = mat as THREE.MeshStandardMaterial;
      const isEmber = plainName(mat.name) === "clay_ember";
      if (isEmber) {
        expect(mesh.name, `${label} ember material only on cigar_3`).toBe("cigar_3");
        expect(std.emissive.getHex(), `${label} ember must have non-zero emissive`).not.toBe(0);
        expect(std.emissiveIntensity, `${label} ember must have emissiveIntensity > 0`).toBeGreaterThan(0);
        // Ruling B356 (Dec 4, 4:17 PM MT): Pass 19 head clay_ember.001 carries emissiveTexture (cigar_ember_emit)
        // and emissiveStrength 2.4; the scene keeps its map rather than stripping it.
        expect(std.emissiveMap, `${label} ember preserves head-file emissiveMap`).not.toBeNull();
        expect(std.emissiveMap!.colorSpace, `${label} ember emissiveMap colorSpace`).toBe(THREE.SRGBColorSpace);
        if (!emberMats.includes(std)) emberMats.push(std);
      } else {
        nonEmissiveMeshes++;
        const hasZeroEmissive = std.emissive.getHex() === 0 || std.emissiveIntensity === 0;
        expect(hasZeroEmissive, `${label} non-ember ${mesh.name}/${mat.name} must have zero emissive`).toBe(true);
        expect(std.emissiveMap, `${label} non-ember ${mesh.name}/${mat.name} emissiveMap must be null`).toBeNull();
      }
    }
  });

  expect(emberMats.length, `${label} exactly 1 ember material`).toBe(1);
  return { emberMats, nonEmissiveMeshes };
};

describe("Call 262: Sal Scene PBR Material Bounds, Texture ColorSpace, ?lamp=0 Emissive & Film/Rough Budget Audit", () => {
  it("enforces PBR bounds and vertex-color integrity across BuiltSal (raw & worn), stand-in buildMan(), and Smoke on film and rough", async () => {
    await withPublicMen(async () => {
      for (const tier of TIERS) {
        const man = await joinFromDisk(tier);
        try {
          // 1. Raw BuiltSal before wearWorld
          let rawMeshCount = 0;
          const rawMats = new Set<THREE.Material>();
          man.root.traverse((o) => {
            const mesh = o as THREE.Mesh;
            if (!mesh.isMesh) return;
            rawMeshCount++;
            assertVertexColorIntegrity(mesh, `BuiltSal.raw(${tier}).${mesh.name}`);
            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            for (const m of mats) {
              expect(
                (m as THREE.MeshStandardMaterial).isMeshStandardMaterial ||
                  (m as THREE.MeshPhysicalMaterial).isMeshPhysicalMaterial,
                `BuiltSal.raw(${tier}).${mesh.name}/${m.name} must be PBR material`,
              ).toBe(true);
              rawMats.add(m);
              assertPbrMaterialBounds(m, `BuiltSal.raw(${tier}).${mesh.name}/${m.name}`);
            }
          });
          // Film (B1264 (3)): 10 body + 7 head = 17 meshes, 15 materials — Brandon's head paints sclera and iris
          // onto a single clay_eye.001 primitive per eyeball (removing the 2 clay_iris.001 primitives of eyeball_L/R).
          // Rough (B373 + B1264 (3)): 2 merged body (sal_jacket + sal_body) + 5 head (head, cigar, cigar_3, eyeball_L,
          // eyeball_R) = 7 meshes, 6 materials (sclera+iris merged to clay_eye_atlas; non-ember cigar merged to clay_cigar_atlas).
          expect(rawMeshCount).toBe(tier === "rough" ? 7 : 17);
          expect(rawMats.size).toBe(tier === "rough" ? 6 : 15);

          // 2. Apply wearWorld and re-audit every material
          const wear = wearWorld(man.root, tier);
          expect(wear.neither, `wearWorld(${tier}) must leave zero unclassified materials`).toEqual([]);
          expect(wear.worn.sal_cloth_pinstripe).toBe("wool");

          const wornMats = new Set<THREE.Material>();
          man.root.traverse((o) => {
            const mesh = o as THREE.Mesh;
            if (!mesh.isMesh) return;
            assertVertexColorIntegrity(mesh, `BuiltSal.worn(${tier}).${mesh.name}`);
            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            for (const m of mats) {
              expect(
                (m as THREE.MeshStandardMaterial).isMeshStandardMaterial ||
                  (m as THREE.MeshPhysicalMaterial).isMeshPhysicalMaterial,
                `BuiltSal.worn(${tier}).${mesh.name}/${m.name} must be PBR material`,
              ).toBe(true);
              wornMats.add(m);
              assertPbrMaterialBounds(m, `BuiltSal.worn(${tier}).${mesh.name}/${m.name}`);
            }
          });
          expect(wornMats.size).toBe(tier === "rough" ? 6 : 15);

          // 3. Stand-in buildMan()
          const standInRoot = new THREE.Group();
          const stage = { root: standInRoot, tier, standIn: () => {} } as unknown as Stage;
          const ctx = { config } as unknown as Ctx;
          const standIn = buildMan(SAL, stage, ctx);
          try {
            let pbrStandIn = 0;
            let basicStandIn = 0;
            standInRoot.traverse((o) => {
              const mesh = o as THREE.Mesh;
              if (!mesh.isMesh) return;
              const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
              for (const m of mats) {
                assertPbrMaterialBounds(m, `buildMan(${tier}).${m.name || "mark"}`);
                if ((m as THREE.MeshStandardMaterial).isMeshStandardMaterial) pbrStandIn++;
                else if ((m as THREE.MeshBasicMaterial).isMeshBasicMaterial) {
                  basicStandIn++;
                  expect((m as THREE.MeshBasicMaterial).color.getHex()).toBe(SAL.colours.mark);
                }
              }
            });
            expect(pbrStandIn).toBeGreaterThan(0);
            expect(basicStandIn).toBe(5); // eyeL, eyeR, mouth, browL, browR
          } finally {
            standIn.dispose();
          }

          // 4. Smoke
          const smokeRoot = new THREE.Group();
          const smoke = buildSmoke(smokeRoot, tier, [0, 0, 0], [0, 1.5, -1]);
          try {
            let smokeMeshes = 0;
            smoke.group.traverse((o) => {
              const mesh = o as THREE.Mesh;
              if (!mesh.isMesh) return;
              smokeMeshes++;
              const m = mesh.material as THREE.MeshBasicMaterial;
              expect(m.transparent, `smoke(${tier}).${mesh.name} transparent`).toBe(true);
              expect(m.depthWrite, `smoke(${tier}).${mesh.name} depthWrite=false`).toBe(false);
              assertPbrMaterialBounds(m, `smoke(${tier}).${mesh.name}`);
            });
            expect(smokeMeshes).toBe(2);
          } finally {
            smoke.dispose();
          }

          console.log(
            `MEASURED Call 262 PBR bounds (${tier}): builtMeshes=${rawMeshCount} uniqueMats=${wornMats.size} wearNeither=${wear.neither.length} standInChecked=true smokeMeshes=2`,
          );
        } finally {
          man.dispose();
        }
      }
    });
  });

  it("enforces texture colorSpace discipline (sRGB for color maps, NoColorSpace for linear data maps & procedural layers) on film and rough", async () => {
    await withPublicMen(async () => {
      const layerSizes: Record<FileSet, number> = { film: 0, rough: 0 };

      for (const tier of TIERS) {
        const man = await joinFromDisk(tier);
        try {
          wearWorld(man.root, tier);
          let checkedUniformData = 0;
          man.root.traverse((o) => {
            const mesh = o as THREE.Mesh;
            if (!mesh.isMesh) return;
            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            for (const m of mats) {
              const res = assertTextureColorSpaces(m, `BuiltSal.worn(${tier}).${mesh.name}/${m.name}`);
              checkedUniformData += res.uniformDataTextures.length;
              for (const tex of res.uniformDataTextures) {
                const img = tex.image as { width?: number; height?: number } | undefined;
                if (img?.width && img?.height) {
                  expect(img.width).toBeGreaterThan(0);
                  expect(img.height).toBeGreaterThan(0);
                  layerSizes[tier] = Math.max(layerSizes[tier], img.width);
                }
              }
            }
          });
          // Film carries wool on 2 meshes (jacket + trousers); rough (B373) merges jacket+trousers into 1 skinned wool mesh.
          expect(checkedUniformData).toBeGreaterThanOrEqual(tier === "rough" ? 1 : 2);

          // Stand-in buildMan() procedural world layers
          const standInRoot = new THREE.Group();
          const standIn = buildMan(SAL, { root: standInRoot, tier, standIn: () => {} } as unknown as Stage, { config } as unknown as Ctx);
          try {
            let standInDataTex = 0;
            standInRoot.traverse((o) => {
              const mesh = o as THREE.Mesh;
              if (!mesh.isMesh) return;
              const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
              for (const m of mats) {
                const res = assertTextureColorSpaces(m, `buildMan(${tier}).${m.name || "mark"}`);
                standInDataTex += res.uniformDataTextures.length;
              }
            });
            expect(standInDataTex).toBeGreaterThan(0);
          } finally {
            standIn.dispose();
          }

          // Smoke procedural uShapes texture
          const smokeRoot = new THREE.Group();
          const smoke = buildSmoke(smokeRoot, tier, [0, 0, 0], [0, 1.5, -1]);
          try {
            let smokeDataTex = 0;
            smoke.group.traverse((o) => {
              const mesh = o as THREE.Mesh;
              if (!mesh.isMesh) return;
              const res = assertTextureColorSpaces(mesh.material as THREE.Material, `smoke(${tier}).${mesh.name}`);
              smokeDataTex += res.uniformDataTextures.length;
            });
            expect(smokeDataTex).toBe(2);
          } finally {
            smoke.dispose();
          }
        } finally {
          man.dispose();
        }
      }

      // Rough tier world-layer texture resolution must be <= film
      expect(layerSizes.rough).toBeGreaterThan(0);
      expect(layerSizes.rough).toBeLessThanOrEqual(layerSizes.film);

      // Synthetic guard: verify wearWorld preserves colorSpace on kept materials carrying sRGB color maps and linear data maps
      const synthRoot = new THREE.Group();
      const srgbAlbedo = new THREE.DataTexture(new Uint8Array(16), 2, 2);
      srgbAlbedo.colorSpace = THREE.SRGBColorSpace;
      const linearNormal = new THREE.DataTexture(new Uint8Array(16), 2, 2);
      linearNormal.colorSpace = THREE.NoColorSpace;
      const linearRough = new THREE.DataTexture(new Uint8Array(16), 2, 2);
      linearRough.colorSpace = THREE.NoColorSpace;
      const linearMetal = new THREE.DataTexture(new Uint8Array(16), 2, 2);
      linearMetal.colorSpace = THREE.NoColorSpace;
      const linearAo = new THREE.DataTexture(new Uint8Array(16), 2, 2);
      linearAo.colorSpace = THREE.NoColorSpace;
      const linearBump = new THREE.DataTexture(new Uint8Array(16), 2, 2);
      linearBump.colorSpace = THREE.NoColorSpace;

      const keptMat = new THREE.MeshStandardMaterial({
        name: "clay_head",
        map: srgbAlbedo,
        normalMap: linearNormal,
        roughnessMap: linearRough,
        metalnessMap: linearMetal,
        aoMap: linearAo,
        bumpMap: linearBump,
        roughness: 0.8,
        metalness: 0,
      });
      const wornMat = new THREE.MeshStandardMaterial({ name: "sal_cloth_pinstripe", roughness: 0.85, metalness: 0 });
      const geom = new THREE.BoxGeometry(0.1, 0.1, 0.1);
      synthRoot.add(new THREE.Mesh(geom, keptMat), new THREE.Mesh(geom, wornMat));
      try {
        wearWorld(synthRoot, "rough");
        const checked = assertTextureColorSpaces(keptMat, "synthetic.kept.clay_head");
        expect(checked.colorMaps).toBe(1);
        expect(checked.linearMaps).toBe(5);
      } finally {
        geom.dispose();
        keptMat.dispose();
        srgbAlbedo.dispose();
        linearNormal.dispose();
        linearRough.dispose();
        linearMetal.dispose();
        linearAo.dispose();
        linearBump.dispose();
      }

      console.log(
        `MEASURED Call 262 colorSpace: filmLayerPx=${layerSizes.film} roughLayerPx=${layerSizes.rough} syntheticColorMaps=1 syntheticLinearMaps=5`,
      );
    });
  });

  it("enforces ?lamp=0 emissive discipline: only clay_ember glows, puffs flare/restore cleanly, and smoke zeroes uLamp/uNeon when dark", async () => {
    await withPublicMen(async () => {
      for (const tier of TIERS) {
        const man = await joinFromDisk(tier);
        try {
          wearWorld(man.root, tier);
          seatSal(man, config);
          const world = emptyWorld(config, 2);

          // 1. At rest (film B1264 (3): 16 non-ember meshes — 17 total minus 1 clay_ember.001 after removing the 2
          //    clay_iris.001 eyeball primitives; rough B373 + B1264 (3): 6 non-ember meshes + 1 clay_ember mesh)
          const expectedNonEmissive = tier === "rough" ? 6 : 16;
          man.drawAt(world, 0, { play: { name: HOME_PERFORMANCE, step: 0 } });
          const restAudit = assertNonEmissiveDiscipline(man, `BuiltSal.rest(${tier})`);
          expect(restAudit.nonEmissiveMeshes).toBe(expectedNonEmissive);
          const ember = restAudit.emberMats[0]!;
          const restEmissiveHex = ember.emissive.getHex();
          const restIntensity = ember.emissiveIntensity;
          expect(restEmissiveHex).not.toBe(0);
          expect(restIntensity).toBeCloseTo(2.4, 4);

          // 2. At peak puff draw (sal.action.idle-at-the-table.1 step 12 -> builtPuffAt = 1)
          man.drawAt(world, 60, { play: { name: "sal.action.idle-at-the-table.1", step: 12 } });
          const puffAudit = assertNonEmissiveDiscipline(man, `BuiltSal.puff(${tier})`);
          expect(puffAudit.nonEmissiveMeshes).toBe(expectedNonEmissive);
          expect(ember.emissiveIntensity).toBeGreaterThan(restIntensity + 5.0);
          expect(Number.isFinite(ember.emissiveIntensity)).toBe(true);

          // 3. Return to rest -> ember restores cleanly to baseline
          man.drawAt(world, 120, { play: { name: HOME_PERFORMANCE, step: 0 } });
          assertNonEmissiveDiscipline(man, `BuiltSal.restAfterPuff(${tier})`);
          expect(ember.emissive.getHex()).toBe(restEmissiveHex);
          expect(ember.emissiveIntensity).toBeCloseTo(restIntensity, 5);

          // 4. Stand-in buildMan() has zero emissive on all lit PBR materials
          const standInRoot = new THREE.Group();
          const standIn = buildMan(SAL, { root: standInRoot, tier, standIn: () => {} } as unknown as Stage, { config } as unknown as Ctx);
          try {
            standInRoot.traverse((o) => {
              const mesh = o as THREE.Mesh;
              if (!mesh.isMesh) return;
              const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
              for (const m of mats) {
                if ((m as THREE.MeshStandardMaterial).isMeshStandardMaterial) {
                  const std = m as THREE.MeshStandardMaterial;
                  expect(std.emissive.getHex(), `buildMan(${tier}).${m.name} emissive=0`).toBe(0);
                  expect(std.emissiveMap, `buildMan(${tier}).${m.name} emissiveMap=null`).toBeNull();
                }
              }
            });
          } finally {
            standIn.dispose();
          }

          // 5. Smoke under ?lamp=0 and ?lamp=0&neon=0
          const smokeRoot = new THREE.Group();
          const smoke = buildSmoke(smokeRoot, tier, [0, 0, 0], [0, 1.5, -1]);
          try {
            const fullLights: LightsNow = { lamp: 1, neon: 1, bulb: [0, 1.61, 0], pivot: [0, 2.3, 0] };
            const lampOff: LightsNow = { lamp: 0, neon: 1, bulb: [0, 1.61, 0], pivot: [0, 2.3, 0] };
            const allOff: LightsNow = { lamp: 0, neon: 0, bulb: [0, 1.61, 0], pivot: [0, 2.3, 0] };

            const readSmokeUniforms = () => {
              const sheets = smoke.group.getObjectByName("world.smoke.sheets") as THREE.Mesh;
              const u = (sheets.material as unknown as {
                uniforms: {
                  uLamp: { value: THREE.Color };
                  uNeon: { value: THREE.Color };
                  uFill: { value: THREE.Color };
                  flagged: { value: number };
                };
              }).uniforms;
              return {
                lampLum: u.uLamp.value.r + u.uLamp.value.g + u.uLamp.value.b,
                neonLum: u.uNeon.value.r + u.uNeon.value.g + u.uNeon.value.b,
                fillLum: u.uFill.value.r + u.uFill.value.g + u.uFill.value.b,
                flagged: u.flagged.value,
              };
            };

            smoke.set(fullLights, makeFrame(10, tier), 60);
            const lit = readSmokeUniforms();
            expect(lit.lampLum).toBeGreaterThan(0);
            expect(lit.neonLum).toBeGreaterThan(0);
            expect(lit.flagged).toBe(0);

            smoke.set(lampOff, makeFrame(10, tier), 60);
            const noLamp = readSmokeUniforms();
            expect(noLamp.lampLum).toBe(0);
            expect(noLamp.neonLum).toBeGreaterThan(0);
            expect(noLamp.flagged).toBe(0);

            smoke.set(allOff, makeFrame(10, tier), 60);
            const dark = readSmokeUniforms();
            expect(dark.lampLum).toBe(0);
            expect(dark.neonLum).toBe(0);
            expect(Number.isFinite(dark.fillLum) && dark.fillLum >= 0).toBe(true);
            expect(dark.fillLum).toBeLessThan(lit.lampLum);
            expect(dark.flagged).toBe(0);
          } finally {
            smoke.dispose();
          }

          console.log(
            `MEASURED Call 262 lamp=0 emissive (${tier}): emberRest=#${restEmissiveHex.toString(16)}@${restIntensity.toFixed(1)} nonEmissiveMeshes=${restAudit.nonEmissiveMeshes} smokeLampOff=0`,
          );
        } finally {
          man.dispose();
        }
      }
    });
  });

  it("verifies film vs rough tier budget compliance, wearWorld count preservation, and structural parity", async () => {
    await withPublicMen(async () => {
      const filmMan = await joinFromDisk("film");
      const roughMan = await joinFromDisk("rough");
      const filmSmokeRoot = new THREE.Group();
      const roughSmokeRoot = new THREE.Group();
      const filmSmoke = buildSmoke(filmSmokeRoot, "film", [0, 0, 0], [0, 1.5, -1]);
      const roughSmoke = buildSmoke(roughSmokeRoot, "rough", [0, 0, 0], [0, 1.5, -1]);
      const standInFilmRoot = new THREE.Group();
      const standInRoughRoot = new THREE.Group();
      const standInFilm = buildMan(SAL, { root: standInFilmRoot, tier: "film", standIn: () => {} } as unknown as Stage, { config } as unknown as Ctx);
      const standInRough = buildMan(SAL, { root: standInRoughRoot, tier: "rough", standIn: () => {} } as unknown as Stage, { config } as unknown as Ctx);

      try {
        const filmRaw = measureTree(filmMan.root);
        const roughRaw = measureTree(roughMan.root);

        wearWorld(filmMan.root, "film");
        wearWorld(roughMan.root, "rough");

        const filmWorn = measureTree(filmMan.root);
        const roughWorn = measureTree(roughMan.root);
        const smokeFilmStats = measureTree(filmSmoke.group);
        const smokeRoughStats = measureTree(roughSmoke.group);
        const standInFilmStats = measureTree(standInFilmRoot);
        const standInRoughStats = measureTree(standInRoughRoot);

        // 1. wearWorld preserves mesh, draw-call, vertex, and triangle counts identically
        expect(filmWorn.meshes).toBe(filmRaw.meshes);
        expect(filmWorn.drawCalls).toBe(filmRaw.drawCalls);
        expect(filmWorn.vertices).toBe(filmRaw.vertices);
        expect(filmWorn.triangles).toBe(filmRaw.triangles);

        expect(roughWorn.meshes).toBe(roughRaw.meshes);
        expect(roughWorn.drawCalls).toBe(roughRaw.drawCalls);
        expect(roughWorn.vertices).toBe(roughRaw.vertices);
        expect(roughWorn.triangles).toBe(roughRaw.triangles);

        // 2. Rough <= Film on triangles, vertices, and draw calls (and strictly fewer tris/verts)
        expect(roughWorn.triangles).toBeLessThan(filmWorn.triangles);
        expect(roughWorn.vertices).toBeLessThan(filmWorn.vertices);
        expect(roughWorn.drawCalls).toBeLessThanOrEqual(filmWorn.drawCalls);
        expect(smokeRoughStats.triangles).toBeLessThanOrEqual(smokeFilmStats.triangles);
        expect(smokeRoughStats.drawCalls).toBeLessThanOrEqual(smokeFilmStats.drawCalls);

        // 3. Strictly within showcase.json budgets
        expect(roughWorn.headVertices).toBeLessThanOrEqual(config.faces.budgets.rough.headPoints);
        expect(filmWorn.headVertices).toBeLessThanOrEqual(config.faces.budgets.film.headPoints);
        expect(roughWorn.triangles + smokeRoughStats.triangles).toBeLessThanOrEqual(config.budgets.rough.triangles);
        expect(roughWorn.drawCalls + smokeRoughStats.drawCalls).toBeLessThanOrEqual(config.budgets.rough.drawCalls);
        expect(standInRoughStats.triangles).toBeLessThanOrEqual(config.budgets.rough.triangles);
        expect(standInRoughStats.drawCalls).toBeLessThanOrEqual(config.budgets.rough.drawCalls);
        expect(standInRoughStats.triangles).toBeLessThanOrEqual(standInFilmStats.triangles);
        expect(standInRoughStats.drawCalls).toBeLessThanOrEqual(standInFilmStats.drawCalls);

        // 4. B373 rough-body share & structural parity between film and rough BuiltSal
        let roughBodyMeshes = 0;
        let roughBodyTris = 0;
        roughMan.root.traverse((o) => {
          const m = o as THREE.SkinnedMesh;
          if (!m.isSkinnedMesh) return;
          roughBodyMeshes++;
          const g = m.geometry;
          roughBodyTris += g.index ? g.index.count / 3 : (g.getAttribute("position")?.count ?? 0) / 3;
        });
        expect(roughBodyMeshes, "B373 rough body skinned meshes <= 2").toBeLessThanOrEqual(2);
        expect(roughBodyTris, "B373 rough body triangles <= 10,000").toBeLessThanOrEqual(10_000);
        // Every rough mesh name and material exists in film — except the rough-only merged cigar mesh
        // (`cigar` <- film `cigar_1`/`cigar_2`/`cigar_4`) and its two rough-only painted atlases
        // (`clay_cigar_atlas`, `clay_eye_atlas`, B1264 (2)+(3) / B1267 (4)+(5)); skeleton and clips match identically.
        const ROUGH_MERGED_MESHES = new Set(["cigar"]);
        const ROUGH_MERGED_ATLAS_MATS = new Set(["clay_cigar_atlas", "clay_eye_atlas"]);
        for (const name of roughWorn.meshNames) {
          if (!ROUGH_MERGED_MESHES.has(name)) expect(filmWorn.meshNames).toContain(name);
        }
        for (const mat of roughWorn.plainMaterialNames) {
          if (!ROUGH_MERGED_ATLAS_MATS.has(mat)) expect(filmWorn.plainMaterialNames).toContain(mat);
        }
        expect(roughMan.bones.length).toBe(filmMan.bones.length);
        expect([...roughMan.names].sort()).toEqual([...filmMan.names].sort());

        console.log(
          `MEASURED Call 262 budget: film(tris=${filmWorn.triangles} verts=${filmWorn.vertices} headVerts=${filmWorn.headVertices}/${config.faces.budgets.film.headPoints} draws=${filmWorn.drawCalls}) rough(tris=${roughWorn.triangles} verts=${roughWorn.vertices} headVerts=${roughWorn.headVertices}/${config.faces.budgets.rough.headPoints} draws=${roughWorn.drawCalls}) smoke(tris=${smokeRoughStats.triangles} draws=${smokeRoughStats.drawCalls}) standIn(tris=${standInRoughStats.triangles} draws=${standInRoughStats.drawCalls})`,
        );
      } finally {
        filmMan.dispose();
        roughMan.dispose();
        filmSmoke.dispose();
        roughSmoke.dispose();
        standInFilm.dispose();
        standInRough.dispose();
      }
    });
  });
});
