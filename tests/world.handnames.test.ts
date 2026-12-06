import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { FrameInfo } from "../src/core/world";
import {
  buildLights,
  HAND_CUFF_LIFT_NAMES,
  HAND_EXEMPT_NAMES,
  HAND_FILL_NAMES,
  type LightsNow,
} from "../src/world/lights";

const makeFrame = (tier: "rough" | "film"): FrameInfo => ({
  tick: 0,
  shutter: 0,
  next: null,
  frame: -1,
  seed: 1987,
  tier,
  diagnostic: "none",
  captions: false,
});

const makeNow = (lamp = 1): LightsNow => ({
  lamp,
  neon: 1,
  bulb: [0, 1.61, 0],
  pivot: [0, 2.4, 0],
});

const HAND_GLBS = [
  "public/models/hands/left-hand.film.glb",
  "public/models/hands/right-hand.film.glb",
  "public/models/hands/left-hand.rough.glb",
  "public/models/hands/right-hand.rough.glb",
] as const;

const readGlbMeshNodeNames = (relPath: string): string[] => {
  const buf = readFileSync(resolve(process.cwd(), relPath));
  const jsonLen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jsonLen).toString("utf8")) as {
    nodes?: Array<{ name?: string; mesh?: number }>;
  };
  return (gltf.nodes ?? [])
    .filter((n) => typeof n.mesh === "number" && typeof n.name === "string")
    .map((n) => n.name as string);
};

describe("B1236 (1): player hand mesh names in lights.ts", () => {
  it("covers every mesh name in both tiers' hand GLBs with fill, cuff-lift, or explicit exempt set", () => {
    const unknown: Array<{ file: string; mesh: string }> = [];
    for (const relPath of HAND_GLBS) {
      const names = readGlbMeshNodeNames(relPath);
      expect(names.length, `${relPath} has meshes`).toBeGreaterThan(0);
      for (const name of names) {
        if (
          !HAND_FILL_NAMES.has(name) &&
          !HAND_CUFF_LIFT_NAMES.has(name) &&
          !HAND_EXEMPT_NAMES.has(name)
        ) {
          unknown.push({ file: relPath, mesh: name });
        }
      }
    }
    expect(unknown).toEqual([]);
  });

  it("keeps fill, cuff-lift, and exempt sets pairwise disjoint", () => {
    for (const n of HAND_FILL_NAMES) {
      expect(HAND_CUFF_LIFT_NAMES.has(n), `${n} in both fill and lift`).toBe(false);
      expect(HAND_EXEMPT_NAMES.has(n), `${n} in both fill and exempt`).toBe(false);
    }
    for (const n of HAND_CUFF_LIFT_NAMES) {
      expect(HAND_EXEMPT_NAMES.has(n), `${n} in both lift and exempt`).toBe(false);
    }
  });

  it("tags all 10 film hand meshes (fill + cuff lift without _part) and both rough hand meshes", () => {
    const scene = new THREE.Scene();
    const lights = buildLights(scene, [0.46, 1.44, -2.35]);

    const filmFillNames = [
      "left_hand_clay",
      "right_hand_clay",
      "left_hand_nails",
      "right_hand_nails",
      "left_watch_strap",
      "left_watch_case",
      "left_cuff_button",
      "right_cuff_button",
    ];
    const filmCuffNames = ["left_denim_cuff", "right_denim_cuff"];
    const filmMeshes: Record<string, THREE.Mesh> = {};
    for (const name of [...filmFillNames, ...filmCuffNames]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial());
      m.name = name;
      scene.add(m);
      filmMeshes[name] = m;
    }

    lights.set(makeNow(1), makeFrame("film"));

    for (const name of filmFillNames) {
      const mat = filmMeshes[name].material as THREE.MeshStandardMaterial;
      expect(mat.customProgramCacheKey(), name).toContain("|handFillV1");
      expect(mat.customProgramCacheKey(), name).not.toContain("|sleeveV1");
    }
    for (const name of filmCuffNames) {
      const mat = filmMeshes[name].material as THREE.MeshStandardMaterial;
      expect(mat.customProgramCacheKey(), name).toContain("|handCuffLiftV1");
    }

    // Rough tier with _part attribute gets |handFillV1|sleeveV1
    const roughScene = new THREE.Scene();
    const roughLights = buildLights(roughScene, [0.46, 1.44, -2.35]);
    for (const name of ["left_hand", "right_hand"]) {
      const geo = new THREE.BoxGeometry();
      geo.setAttribute("_part", new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count), 1));
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial());
      m.name = name;
      roughScene.add(m);
    }
    roughLights.set(makeNow(1), makeFrame("rough"));
    for (const name of ["left_hand", "right_hand"]) {
      const m = roughScene.getObjectByName(name) as THREE.Mesh;
      const mat = m.material as THREE.MeshStandardMaterial;
      expect(mat.customProgramCacheKey(), name).toContain("|handFillV1|sleeveV1");
    }
  });
});
