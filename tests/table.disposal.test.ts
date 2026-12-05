// GPU resource disposal audit for src/scenes/table/draw.ts:
// verifies that buildTable + draw disposes every created BufferGeometry, Material, Texture, and InstancedMesh
// cleanly on teardown (disposeTable) and on re-mount (tier switch / rebuild), across both stand-in and GLB paths.
import { afterEach, describe, expect, it, vi } from "vitest";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type FrameInfo, type Stage } from "../src/core/world";
import { system } from "../src/scenes/table";
import { buildTable, disposeTable } from "../src/scenes/table/draw";
import { aModelForEveryKind } from "./table.helpers";

const TEXTURE_SLOTS = [
  "map",
  "normalMap",
  "roughnessMap",
  "metalnessMap",
  "emissiveMap",
  "aoMap",
  "alphaMap",
] as const;

const collectSceneResources = (root: THREE.Object3D) => {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  const instancedMeshes = new Set<THREE.InstancedMesh>();
  root.traverse((obj) => {
    if (obj instanceof THREE.InstancedMesh) instancedMeshes.add(obj);
    if (obj instanceof THREE.Mesh) {
      if (obj.geometry) geometries.add(obj.geometry);
      const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
      for (const m of mats) {
        materials.add(m);
        const rec = m as unknown as Record<string, unknown>;
        for (const slot of TEXTURE_SLOTS) {
          const tex = rec[slot];
          if (tex instanceof THREE.Texture) textures.add(tex);
        }
      }
    }
  });
  return { geometries, materials, textures, instancedMeshes };
};

const makeStage = (tier: Stage["tier"] = "rough"): Stage => ({
  root: new THREE.Group(),
  scene: new THREE.Scene(),
  camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30),
  tier,
  standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o),
});

const makeWorldAndCtx = () => {
  const world = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
  system.init(world, ctx);
  return { world, ctx };
};

describe("table GPU resource disposal", () => {
  afterEach(() => {
    disposeTable();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("disposes all geometries, materials, textures, and instanced meshes on teardown", async () => {
    const disposedGeoms = new Set<THREE.BufferGeometry>();
    const disposedMats = new Set<THREE.Material>();
    const disposedTexs = new Set<THREE.Texture>();
    const disposedInstanced = new Set<THREE.InstancedMesh>();

    const origGeomDispose = THREE.BufferGeometry.prototype.dispose;
    const origMatDispose = THREE.Material.prototype.dispose;
    const origTexDispose = THREE.Texture.prototype.dispose;
    const origInstDispose = THREE.InstancedMesh.prototype.dispose;

    vi.spyOn(THREE.BufferGeometry.prototype, "dispose").mockImplementation(function (this: THREE.BufferGeometry) {
      disposedGeoms.add(this);
      return origGeomDispose.call(this);
    });
    vi.spyOn(THREE.Material.prototype, "dispose").mockImplementation(function (this: THREE.Material) {
      disposedMats.add(this);
      return origMatDispose.call(this);
    });
    vi.spyOn(THREE.Texture.prototype, "dispose").mockImplementation(function (this: THREE.Texture) {
      disposedTexs.add(this);
      return origTexDispose.call(this);
    });
    vi.spyOn(THREE.InstancedMesh.prototype, "dispose").mockImplementation(function (this: THREE.InstancedMesh) {
      disposedInstanced.add(this);
      return origInstDispose.call(this);
    });

    const { world, ctx } = makeWorldAndCtx();
    const stage = makeStage("rough");
    await buildTable(stage, ctx);
    system.draw!(world, { diagnostic: "none" } as FrameInfo);

    const seen = collectSceneResources(stage.root);
    expect(seen.geometries.size).toBeGreaterThan(0);
    expect(seen.materials.size).toBeGreaterThan(0);
    expect(seen.textures.size).toBeGreaterThanOrEqual(2); // cardFaceMap + ranking_card texture
    expect(seen.instancedMeshes.size).toBeGreaterThan(0);

    disposeTable();

    expect(stage.root.children).toHaveLength(0);
    for (const g of seen.geometries) expect(disposedGeoms.has(g), `leaked geometry ${g.type}`).toBe(true);
    for (const m of seen.materials) expect(disposedMats.has(m), `leaked material ${m.type}`).toBe(true);
    for (const t of seen.textures) expect(disposedTexs.has(t), `leaked texture`).toBe(true);
    for (const im of seen.instancedMeshes) expect(disposedInstanced.has(im), `leaked instanced mesh ${im.name}`).toBe(true);

    // Calling disposeTable again is idempotent and safe.
    expect(() => disposeTable()).not.toThrow();
  });

  it("disposes previous mount resources cleanly on re-mount (tier switch) with zero leaks", async () => {
    const disposedGeoms = new Set<THREE.BufferGeometry>();
    const disposedMats = new Set<THREE.Material>();
    const disposedTexs = new Set<THREE.Texture>();
    const disposedInstanced = new Set<THREE.InstancedMesh>();

    const origGeomDispose = THREE.BufferGeometry.prototype.dispose;
    const origMatDispose = THREE.Material.prototype.dispose;
    const origTexDispose = THREE.Texture.prototype.dispose;
    const origInstDispose = THREE.InstancedMesh.prototype.dispose;

    vi.spyOn(THREE.BufferGeometry.prototype, "dispose").mockImplementation(function (this: THREE.BufferGeometry) {
      disposedGeoms.add(this);
      return origGeomDispose.call(this);
    });
    vi.spyOn(THREE.Material.prototype, "dispose").mockImplementation(function (this: THREE.Material) {
      disposedMats.add(this);
      return origMatDispose.call(this);
    });
    vi.spyOn(THREE.Texture.prototype, "dispose").mockImplementation(function (this: THREE.Texture) {
      disposedTexs.add(this);
      return origTexDispose.call(this);
    });
    vi.spyOn(THREE.InstancedMesh.prototype, "dispose").mockImplementation(function (this: THREE.InstancedMesh) {
      disposedInstanced.add(this);
      return origInstDispose.call(this);
    });

    const { world, ctx } = makeWorldAndCtx();
    const stage1 = makeStage("rough");
    await buildTable(stage1, ctx);
    system.draw!(world, { diagnostic: "none" } as FrameInfo);
    const first = collectSceneResources(stage1.root);

    // Re-mount at film tier on a fresh stage.
    const stage2 = makeStage("film");
    await buildTable(stage2, ctx);
    system.draw!(world, { diagnostic: "none" } as FrameInfo);
    const second = collectSceneResources(stage2.root);

    // First mount is completely torn down and detached.
    expect(stage1.root.children).toHaveLength(0);
    for (const g of first.geometries) expect(disposedGeoms.has(g)).toBe(true);
    for (const m of first.materials) expect(disposedMats.has(m)).toBe(true);
    for (const t of first.textures) expect(disposedTexs.has(t)).toBe(true);
    for (const im of first.instancedMeshes) expect(disposedInstanced.has(im)).toBe(true);

    // Second mount owns fresh, non-disposed resources.
    expect(stage2.root.children).toHaveLength(1);
    for (const g of second.geometries) expect(disposedGeoms.has(g)).toBe(false);
    for (const m of second.materials) expect(disposedMats.has(m)).toBe(false);
    for (const t of second.textures) expect(disposedTexs.has(t)).toBe(false);

    // Final teardown disposes the second mount completely.
    disposeTable();
    expect(stage2.root.children).toHaveLength(0);
    for (const g of second.geometries) expect(disposedGeoms.has(g)).toBe(true);
    for (const m of second.materials) expect(disposedMats.has(m)).toBe(true);
    for (const t of second.textures) expect(disposedTexs.has(t)).toBe(true);
    for (const im of second.instancedMeshes) expect(disposedInstanced.has(im)).toBe(true);
  });

  it("disposes GLB geometries, cloned materials, intermediate card-atlas material, and textures on teardown", async () => {
    const disposedGeoms = new Set<THREE.BufferGeometry>();
    const disposedMats = new Set<THREE.Material>();
    const disposedTexs = new Set<THREE.Texture>();

    const origGeomDispose = THREE.BufferGeometry.prototype.dispose;
    const origMatDispose = THREE.Material.prototype.dispose;
    const origTexDispose = THREE.Texture.prototype.dispose;

    vi.spyOn(THREE.BufferGeometry.prototype, "dispose").mockImplementation(function (this: THREE.BufferGeometry) {
      disposedGeoms.add(this);
      return origGeomDispose.call(this);
    });
    vi.spyOn(THREE.Material.prototype, "dispose").mockImplementation(function (this: THREE.Material) {
      disposedMats.add(this);
      return origMatDispose.call(this);
    });
    vi.spyOn(THREE.Texture.prototype, "dispose").mockImplementation(function (this: THREE.Texture) {
      disposedTexs.add(this);
      return origTexDispose.call(this);
    });

    // Build synthetic GLB scenes (table + props including single-mesh card, matchbook, and multi-material beer_case group).
    const makeTex = () => new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);

    const tableTex = makeTex();
    const tableNormal = makeTex();
    const tableScene = new THREE.Group();
    const tableMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshStandardMaterial({ map: tableTex, normalMap: tableNormal }),
    );
    tableMesh.name = "table.felt";
    tableScene.add(tableMesh);

    const cardTex = makeTex();
    const cardSrcGeom = new THREE.BoxGeometry(0.06, 0.001, 0.09);
    const cardSrcMat = new THREE.MeshStandardMaterial({ map: cardTex });
    const cardMesh = new THREE.Mesh(cardSrcGeom, cardSrcMat);
    cardMesh.name = "table.thing.cards";

    const matchTex = makeTex();
    const matchSrcGeom = new THREE.BoxGeometry(0.04, 0.005, 0.05);
    const matchSrcMat = new THREE.MeshStandardMaterial({ map: matchTex });
    const matchMesh = new THREE.Mesh(matchSrcGeom, matchSrcMat);
    matchMesh.name = "table.thing.matchbook";

    const caseTex = makeTex();
    const caseSrcGeom = new THREE.BoxGeometry(0.24, 0.25, 0.16);
    const caseSrcMat = new THREE.MeshStandardMaterial({ map: caseTex });
    const caseGroup = new THREE.Group();
    caseGroup.name = "table.thing.beer-case";
    caseGroup.add(new THREE.Mesh(caseSrcGeom, caseSrcMat));

    const propsScene = new THREE.Group();
    propsScene.add(cardMesh, matchMesh, caseGroup);
    // A whole file: a built part with no model is an error now, not a plain shape (B441, 3).
    aModelForEveryKind(propsScene);

    vi.stubGlobal("window", {});
    vi.spyOn(GLTFLoader.prototype, "loadAsync").mockImplementation(async (url: string) => {
      if (url.includes("table_props.")) return { scene: propsScene } as never;
      return { scene: tableScene } as never;
    });

    const { world, ctx } = makeWorldAndCtx();
    const stage = makeStage("film");
    await buildTable(stage, ctx);
    system.draw!(world, { diagnostic: "none" } as FrameInfo);

    // Source geometries/materials from propsGltf.scene were already disposed right after cloning.
    expect(disposedGeoms.has(cardSrcGeom)).toBe(true);
    expect(disposedMats.has(cardSrcMat)).toBe(true);
    expect(disposedGeoms.has(matchSrcGeom)).toBe(true);
    expect(disposedMats.has(matchSrcMat)).toBe(true);
    expect(disposedGeoms.has(caseSrcGeom)).toBe(true);
    expect(disposedMats.has(caseSrcMat)).toBe(true);
    // Textures shared with the live mount are still alive before teardown.
    expect(disposedTexs.has(tableTex)).toBe(false);
    expect(disposedTexs.has(cardTex)).toBe(false);
    expect(disposedTexs.has(matchTex)).toBe(false);
    expect(disposedTexs.has(caseTex)).toBe(false);

    const live = collectSceneResources(stage.root);
    disposeTable();

    expect(stage.root.children).toHaveLength(0);
    for (const g of live.geometries) expect(disposedGeoms.has(g)).toBe(true);
    for (const m of live.materials) expect(disposedMats.has(m)).toBe(true);
    for (const t of live.textures) expect(disposedTexs.has(t)).toBe(true);
    expect(disposedTexs.has(tableTex)).toBe(true);
    expect(disposedTexs.has(tableNormal)).toBe(true);
    expect(disposedTexs.has(cardTex)).toBe(true);
    expect(disposedTexs.has(matchTex)).toBe(true);
    expect(disposedTexs.has(caseTex)).toBe(true);
  });
});
