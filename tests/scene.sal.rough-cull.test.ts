import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { countJacketPokeThroughs } from "../src/scenes/sal/built/roughcull";

const ROUGH_PATH = resolve(process.cwd(), "public/assets/men/sal-body.rough.glb");
const PRE_CULL_TRIS = 7294;
const MAX_MAIN_PLUS_SHADOW_TRIS = 10000;

describe("B479 (2) rough Sal hidden-face cull & jacket overlap clearance", () => {
  it("culls hidden under-jacket faces so 0 overlap vertices poke through post-thinned sal_jacket and triangles decrease", () => {
    const res = countJacketPokeThroughs(readFileSync(ROUGH_PATH));
    expect(res.pokeCount, "0 under-jacket vertices may poke outside post-thinned sal_jacket triangles").toBe(0);
    expect(res.totalTris, "total rough triangles must strictly decrease below pre-cull 7,294").toBeLessThan(PRE_CULL_TRIS);
    expect(res.mainPlusShadowTris, "main + shadow triangles must stay <= 10,000").toBeLessThanOrEqual(MAX_MAIN_PLUS_SHADOW_TRIS);
  });
});
