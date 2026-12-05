// ROUGH HEAD DRAW, SHADOW & TRIANGLE BUDGET (ruling B389 pt 4):
// On the rough tier, Sal's head is 4 draws (head=1 primitive carrying skin+hair+teeth+tongue,
// eyeball_L=1, eyeball_R=1, cigar=1), 1 draw in the shadow pass (head only), and under 14,000 triangles.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const DIR = process.env.FACES_HEAD_DIR ?? "out/work/look/ict_facekit";
const ROUGH_FILE = `${DIR}/sal-head.rough.glb`;

interface GlbJson {
  nodes?: { name?: string; mesh?: number; extras?: Record<string, unknown> }[];
  meshes?: { name?: string; primitives: { indices?: number; attributes: Record<string, number> }[] }[];
  accessors?: { count: number }[];
}

function parseGlbJson(file: string): GlbJson {
  const buf = readFileSync(file);
  const jsonLen = buf.readUInt32LE(12);
  return JSON.parse(buf.subarray(20, 20 + jsonLen).toString("utf8")) as GlbJson;
}

describe(`Sal's rough head draw, shadow & triangle budget (${ROUGH_FILE})`, () => {
  const there = existsSync(ROUGH_FILE);

  it.skipIf(!there)("has 4 primitives (head=1, eyeball_L=1, eyeball_R=1, cigar=1), 1 shadow caster, and < 14,000 triangles", () => {
    const g = parseGlbJson(ROUGH_FILE);
    const nodes = g.nodes ?? [];
    const meshes = g.meshes ?? [];
    const accessors = g.accessors ?? [];

    const meshNodes = nodes.filter((n) => n.mesh !== undefined);
    const primsByName: Record<string, number> = {};
    const shadowCasters: string[] = [];
    let totalPrims = 0;
    let totalTris = 0;

    for (const node of meshNodes) {
      const name = node.name ?? `mesh_${node.mesh}`;
      const mesh = meshes[node.mesh!]!;
      primsByName[name] = mesh.primitives.length;
      totalPrims += mesh.primitives.length;
      if (node.extras?.castShadow !== false) shadowCasters.push(name);
      for (const p of mesh.primitives) {
        if (p.indices !== undefined) {
          totalTris += accessors[p.indices]!.count / 3;
        } else if (p.attributes.POSITION !== undefined) {
          totalTris += accessors[p.attributes.POSITION]!.count / 3;
        }
      }
    }

    console.log(
      `look.rough: prims=${totalPrims} ${JSON.stringify(primsByName)}; shadowCasters=${shadowCasters.length} ${JSON.stringify(shadowCasters)}; tris=${totalTris}`,
    );

    expect(primsByName["head"], "head primitive count").toBe(1);
    expect(primsByName["eyeball_L"], "eyeball_L primitive count").toBe(1);
    expect(primsByName["eyeball_R"], "eyeball_R primitive count").toBe(1);
    expect(primsByName["cigar"], "cigar primitive count").toBe(1);
    expect(totalPrims, "total rough draws (primitives)").toBe(4);
    expect(shadowCasters, "shadow pass casters").toEqual(["head"]);
    expect(totalTris, "total rough triangles").toBeLessThan(14000);
  });
});
