import { readFileSync } from "node:fs";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import type { Ctx, Stage } from "../src/core/world";
import { buildTable, disposeTable } from "../src/scenes/table/draw";

const ctx = { config, clock: clockNumbers() } as Ctx;
const stage = (tier: Stage["tier"]): Stage => ({
  tier, root: new THREE.Group(), scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(),
  standIn: () => { throw new Error("unexpected stand-in"); },
});
const partOf = (root: THREE.Object3D, part: string) =>
  root.getObjectByName("table" + part) as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;

// Parse the actual files. Only transport and the browser bitmap decoder are substituted.
const files = (change: (scene: THREE.Group) => void) => {
  vi.stubGlobal("window", {});
  vi.stubGlobal("self", globalThis);
  vi.stubGlobal("createImageBitmap", async () => ({ width: 1, height: 1, close() {} }));
  vi.spyOn(GLTFLoader.prototype, "loadAsync").mockImplementation(async (url) => {
    const file = readFileSync("public/" + url.replace(/^\/+/, ""));
    const parsed = await new GLTFLoader().parseAsync(Uint8Array.from(file).buffer, "");
    if (!url.includes("table_props.")) change(parsed.scene);
    return parsed;
  });
};

afterEach(() => {
  disposeTable();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

for (const tier of ["rough", "film"] as const) describe(`table albedo: ${tier}`, () => {
  it("mounts all three decoded materials without changing the maps", async () => {
    const maps = new Map<string, THREE.Texture>();
    files((scene) => {
      for (const part of ["felt", "rail", "the-line"]) {
        const m = partOf(scene, part).material;
        expect(m.name).toBe(`table.${part}.mat`);
        expect(m.map?.image).toMatchObject({ width: 1, height: 1 });
        maps.set(part, m.map!);
      }
    });
    const target = stage(tier);
    await buildTable(target, ctx);
    expect(maps.size).toBe(3);
    for (const [part, map] of maps) expect(partOf(target.root, part).material.map).toBe(map);
  });

  it("refuses a parsed GLB after the bitmap decoder rejects the betting line", async () => {
    const bytes = readFileSync(`public/models/table/table.${tier}.glb`);
    const json = JSON.parse(bytes.toString("utf8", 20, 20 + bytes.readUInt32LE(12)));
    const line = json.images.find((i: { name: string }) => i.name === "table.the-line.mat_albedo");
    const size = json.bufferViews[line.bufferView].byteLength;
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    const target = stage(tier);
    files((scene) => expect(partOf(scene, "the-line").material.map).toBeNull());
    vi.stubGlobal("createImageBitmap", async (blob: Blob) => {
      if (blob.size === size) throw new Error("decode rejected");
      return { width: 1, height: 1, close() {} };
    });
    await expect(buildTable(target, ctx)).rejects.toThrow("Missing or undecoded table albedo: table.the-line.mat");
    expect(logged).toHaveBeenCalledWith(expect.stringContaining("Couldn't load texture"), expect.any(String));
    expect(target.root.children).toHaveLength(0);
  });

  for (const part of ["felt", "rail", "the-line"]) {
    it.each(["null", "width", "height", "missing mesh"])(`rejects ${part} before mount: %s`, async (fault) => {
      files((scene) => {
        const mesh = partOf(scene, part);
        const mat = mesh.material;
        if (fault === "missing mesh") mesh.name = "unrelated";
        else if (fault === "null") mat.map = null;
        else mat.map!.image = { width: 1, height: 1, [fault]: 0 };
      });
      const target = stage(tier);
      await expect(buildTable(target, ctx)).rejects.toThrow(`Missing or undecoded table albedo: table.${part}.mat`);
      expect(target.root.children).toHaveLength(0);
    });
  }

  it("keeps the previous mount alive and releases only rejected resources once", async () => {
    const old = stage("rough"), next = stage(tier);
    const freed = vi.fn();
    const retained = vi.fn();
    let reject = false;
    files((scene) => {
      if (!reject) return;
      const shared = partOf(old.root, "felt");
      scene.add(shared.clone());
      const rail = partOf(scene, "rail");
      scene.add(rail.clone());
      for (const item of [rail.geometry, rail.material, rail.material.map!]) item.addEventListener("dispose", freed);
      partOf(scene, "the-line").material.map = null;
    });
    await buildTable(old, ctx);
    const felt = partOf(old.root, "felt");
    for (const item of [felt.geometry, felt.material, felt.material.map!]) item.addEventListener("dispose", retained);
    reject = true;
    await expect(buildTable(next, ctx)).rejects.toThrow("table.the-line.mat");
    expect(freed).toHaveBeenCalledTimes(3);
    expect(retained).not.toHaveBeenCalled();
    expect(partOf(old.root, "felt")).toBe(felt);
    expect(next.root.children).toHaveLength(0);
    reject = false;
    await buildTable(next, ctx);
    expect(retained).toHaveBeenCalledTimes(3);
    expect(old.root.children).toHaveLength(0);
    expect(partOf(next.root, "the-line").material.map).not.toBeNull();
  });
});
