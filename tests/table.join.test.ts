// THE CHAIRS AND THE TABLE'S BODY ARE ONE SHAPE, ONE DRAW (the lead's B5867 (5), Dec 10, 2026). In the table's own
// file the four chairs (`table.chairs`) and the table's body (`table.table`) wear one material, `table.table.mat`,
// and stand apart (the chairs' corners 681.8 mm and more from the middle, the body's 593.0 mm and less), so they are
// drawn as one shape: the same corners and the same triangles, one draw fewer. The file is not changed and a reader
// of the file finds both names there as before. The row fails on the code before the join: there the loaded table
// holds a shape named `tablechairs`.
import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import type { Ctx, Stage } from "../src/core/world";
import { buildTable, disposeTable } from "../src/scenes/table/draw";

const parseGlbFromDisk = async (relPath: string): Promise<{ scene: THREE.Group }> => {
  const buf = readFileSync(resolve(process.cwd(), relPath));
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  return new Promise((res, rej) => new GLTFLoader().parse(ab, "", (gltf) => res({ scene: gltf.scene }), rej));
};
/** A browser, as far as the table's loader can tell, whose two files come from the disk (as tests/table.built.test.ts). */
const aBrowser = () => {
  vi.stubGlobal("window", {});
  vi.stubGlobal("self", globalThis);
  vi.stubGlobal("createImageBitmap", async () => ({ width: 1, height: 1, close() {} }));
  vi.spyOn(GLTFLoader.prototype, "loadAsync").mockImplementation(async (url: string) => {
    const set = url.includes(".film.glb") ? "film" : "rough";
    return (await parseGlbFromDisk(`public/models/table/${url.includes("table_props.") ? "table_props" : "table"}.${set}.glb`)) as never;
  });
};
const stageOf = (tier: Stage["tier"]) => {
  const root = new THREE.Group();
  const stage = { scene: new THREE.Scene(), root, tier, standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
  const ctx = { clock: clockNumbers(), config } as Ctx;
  return { stage, ctx, root };
};
const meshesNamed = (root: THREE.Object3D, name: string): THREE.Mesh[] => {
  const out: THREE.Mesh[] = [];
  root.traverse((o) => void (o instanceof THREE.Mesh && o.name === name && out.push(o)));
  return out;
};
const trianglesOf = (m: THREE.Mesh): number => (m.geometry.index ? m.geometry.index.count : m.geometry.getAttribute("position").count) / 3;
/** Every corner of every triangle, as the triangle names it: place, normal, tangent and UV, one line a triangle, sorted. */
const facesOf = (meshes: THREE.Mesh[]): string[] => {
  const out: string[] = [];
  for (const m of meshes) {
    const g = m.geometry;
    const index = g.index!;
    const names = ["position", "normal", "tangent", "uv"].filter((n) => g.getAttribute(n));
    for (let i = 0; i < index.count; i += 3) {
      let line = "";
      for (let k = 0; k < 3; k++) {
        const v = index.getX(i + k);
        for (const n of names) {
          const a = g.getAttribute(n);
          for (let c = 0; c < a.itemSize; c++) line += `${a.array[v * a.itemSize + c]},`;
        }
        line += "|";
      }
      out.push(line);
    }
  }
  return out.sort();
};

afterEach(() => {
  disposeTable();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("the chairs and the table's body, one shape", () => {
  for (const tier of ["film", "rough"] as const) {
    it(`[${tier}] the loaded table holds no shape of the chairs' own: the body's shape holds both, triangle for triangle, in one draw`, async () => {
      aBrowser();
      const file = await parseGlbFromDisk(`public/models/table/table.${tier}.glb`);
      const chairsInFile = meshesNamed(file.scene, "tablechairs");
      const bodyInFile = meshesNamed(file.scene, "tabletable");
      expect(chairsInFile, "the file's chairs").toHaveLength(1);
      expect(bodyInFile, "the file's body").toHaveLength(1);
      expect((chairsInFile[0]!.material as THREE.Material).name).toBe("table.table.mat");
      expect((bodyInFile[0]!.material as THREE.Material).name).toBe("table.table.mat");
      const shapesInFile: string[] = [];
      file.scene.traverse((o) => void (o instanceof THREE.Mesh && shapesInFile.push(o.name)));

      const { stage, ctx, root } = stageOf(tier);
      await buildTable(stage, ctx);
      const fileShapes = new Set(shapesInFile);
      const drawn: THREE.Mesh[] = [];
      root.traverse((o) => void (o instanceof THREE.Mesh && fileShapes.has(o.name) && o.parent?.name === "Scene" && drawn.push(o)));
      // One shape fewer than the file holds, and it is the chairs' that is gone.
      expect(drawn.map((m) => m.name).sort()).toEqual(shapesInFile.filter((n) => n !== "tablechairs").sort());
      expect(meshesNamed(root, "tablechairs")).toHaveLength(0);
      const body = meshesNamed(root, "tabletable");
      expect(body).toHaveLength(1);
      // The same triangles, each with the same corners (place, normal, tangent, UV), none more and none fewer.
      expect(trianglesOf(body[0]!)).toBe(trianglesOf(chairsInFile[0]!) + trianglesOf(bodyInFile[0]!));
      expect(facesOf(body)).toEqual(facesOf([chairsInFile[0]!, bodyInFile[0]!]));
      // One material, no groups: one draw. It casts and takes shadow as both did.
      expect(Array.isArray(body[0]!.material)).toBe(false);
      expect((body[0]!.material as THREE.Material).name).toBe("table.table.mat");
      expect(body[0]!.geometry.groups).toHaveLength(0);
      expect(body[0]!.castShadow).toBe(true);
      expect(body[0]!.receiveShadow).toBe(true);
      // Its bounds hold the chairs: a shape whose bounds were the body's alone would be dropped from a view of a chair only.
      const box = body[0]!.geometry.boundingBox!;
      const chairsBox = new THREE.Box3().setFromBufferAttribute(chairsInFile[0]!.geometry.getAttribute("position") as THREE.BufferAttribute);
      expect(box.containsBox(chairsBox)).toBe(true);
      expect(body[0]!.geometry.boundingSphere!.radius).toBeGreaterThan(0.68);
    });
  }
});
