import { readFileSync } from "node:fs";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { buildLights, eyesPointConfig, tagBuiltEyes } from "../src/world";
import { eyeMaterial } from "../src/world/materials";
import { KEPT as SAL_KEPT, wornAs as salWornAs } from "../src/scenes/sal/built/wear";
import { KEPT as VINCE_KEPT, wornAs as vinceWornAs } from "../src/scenes/vince/built/wear";
import { KEPT as DONNIE_KEPT, wornAs as donnieWornAs } from "../src/scenes/donnie/built/wear";

type ManKey = "sal" | "vince" | "donnie";
type TierKey = "rough" | "film";

interface GlbSummary {
  materials: string[];
  eyeballMaterials: Record<"eyeball_L" | "eyeball_R", string[]>;
  hairNodes: Array<{ name: string; materials: string[] }>;
}

const readHeadGlb = (man: ManKey, tier: TierKey): GlbSummary => {
  const buf = readFileSync(`public/assets/men/${man}-head.${tier}.glb`);
  const jsonLen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jsonLen).toString("utf8"));
  const materials = (gltf.materials ?? []).map((m: { name?: string }) => m.name ?? "");
  const eyeballMaterials: Record<"eyeball_L" | "eyeball_R", string[]> = { eyeball_L: [], eyeball_R: [] };
  const hairNodes: Array<{ name: string; materials: string[] }> = [];

  for (const node of gltf.nodes ?? []) {
    if (node.mesh === undefined) continue;
    const mesh = gltf.meshes[node.mesh];
    const primMats: string[] = (mesh.primitives ?? []).map((p: { material?: number }) =>
      p.material !== undefined ? (gltf.materials[p.material]?.name ?? "") : "",
    );
    if (node.name === "eyeball_L" || node.name === "eyeball_R") {
      eyeballMaterials[node.name as "eyeball_L" | "eyeball_R"] = primMats;
    }
    if (typeof node.name === "string" && /hair/i.test(node.name)) {
      hairNodes.push({ name: node.name, materials: primMats });
    }
  }
  return { materials, eyeballMaterials, hairNodes };
};

describe("shared eye and hair material runtime audit across all three men on both tiers (B8173)", () => {
  it("sal.material.eyes: all three built men on both rough and film tiers carry eyeball_L/R kept by wear.ts and tagged by shared tagBuiltEyes", () => {
    const cfg = eyesPointConfig();
    expect(cfg).not.toBeNull();
    expect(eyeMaterial().name).toBe("world.eye");

    const wearCheck: Record<ManKey, (name: string) => { as: string }> = {
      sal: salWornAs,
      vince: vinceWornAs,
      donnie: donnieWornAs,
    };
    expect(SAL_KEPT).toContain("clay_eye");
    expect(VINCE_KEPT).toContain("clay_eye");
    expect(DONNIE_KEPT).toContain("donnie_clay_eye");

    for (const tier of ["rough", "film"] as const) {
      const root = new THREE.Group();
      const lights = buildLights(root, [0, 1.8, -2.5]);
      const seen = new WeakSet<THREE.Material>();

      for (const man of ["sal", "vince", "donnie"] as const) {
        const glb = readHeadGlb(man, tier);
        expect(glb.eyeballMaterials.eyeball_L.length).toBeGreaterThan(0);
        expect(glb.eyeballMaterials.eyeball_R.length).toBeGreaterThan(0);

        const manRoot = new THREE.Group();
        manRoot.name = `${man}.built`;
        const matByName = new Map<string, THREE.MeshStandardMaterial>();

        for (const side of ["eyeball_L", "eyeball_R"] as const) {
          const matName = glb.eyeballMaterials[side][0]!;
          expect(wearCheck[man](matName).as).toBe("KEPT");
          let mat = matByName.get(matName);
          if (!mat) {
            mat = new THREE.MeshStandardMaterial({ name: matName });
            matByName.set(matName, mat);
          }
          const eyeMesh = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), mat);
          eyeMesh.name = side;
          manRoot.add(eyeMesh);
        }

        root.add(manRoot);
        const tagged = tagBuiltEyes(manRoot, lights.eyePoint, cfg, seen, tier);
        expect(tagged).toBeGreaterThan(0);

        // Verify shared shader hook was installed on every eyeball material for this man + tier.
        for (const side of ["eyeball_L", "eyeball_R"] as const) {
          const mesh = manRoot.getObjectByName(side) as THREE.Mesh;
          const m = mesh.material as THREE.MeshStandardMaterial;
          expect(m.customProgramCacheKey?.()).toContain("world.eye-point.");
        }
      }
    }
  });

  it("sal.material.hair: proves only donnie.film has a separate hair mesh/material while the other 5 head GLBs merge hair into head (not shared)", () => {
    const separateHairGlbs: string[] = [];
    for (const man of ["sal", "vince", "donnie"] as const) {
      for (const tier of ["rough", "film"] as const) {
        const glb = readHeadGlb(man, tier);
        if (glb.hairNodes.length > 0) {
          separateHairGlbs.push(`${man}.${tier}:${glb.hairNodes.map((h) => h.materials.join(",")).join("+")}`);
        }
      }
    }
    expect(separateHairGlbs).toEqual(["donnie.film:donnie_clay_hair"]);
  });
});
