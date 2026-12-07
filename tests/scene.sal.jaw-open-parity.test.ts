import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { deformMesh, loadHeadPictureReader } from "./faces.sheet-reader";

// B2416 (2): On one weight of jawOpen (0.45, 0.749, 1.0), Sal rough head's skin (_PART === 0)
// front-chin drop stands within 5% of Sal film head's front-chin drop.
// (_PART 1..5 are the mouth interior, owned by the mouth builder and excluded from the head-skin chin ruler.)

const WEIGHTS = [0.45, 0.749, 1.0] as const;

function measureFrontChinDropMm(glbPath: string, jawOpen: number): {
  restMinYMm: number;
  exprMinYMm: number;
  dropMm: number;
  maxSkinDyMm: number;
} {
  const rd = loadHeadPictureReader(glbPath);
  const { base, part } = rd.head;
  const pos = deformMesh(rd.head, { jawOpen });
  let restMinY = Infinity;
  let exprMinY = Infinity;
  let maxSkinDy = 0;
  for (let i = 0; i < base.length / 3; i++) {
    if (part && part[i] !== 0) continue;
    const x = base[i * 3]!;
    const y = base[i * 3 + 1]!;
    const z = base[i * 3 + 2]!;
    const py = pos[i * 3 + 1]!;
    // Front chin skin: |x| < 25 mm, z > 45 mm, y < -50 mm (excludes under-chin roll behind z <= 45 mm)
    if (Math.abs(x) < 0.025 && z > 0.045 && y < -0.05) {
      if (y < restMinY) restMinY = y;
      if (py < exprMinY) exprMinY = py;
    }
    if (Math.abs(x) < 0.015 && z > 0.03 && y < -0.095) {
      const dy = (y - py) * 1000;
      if (dy > maxSkinDy) maxSkinDy = dy;
    }
  }
  return {
    restMinYMm: restMinY * 1000,
    exprMinYMm: exprMinY * 1000,
    dropMm: (restMinY - exprMinY) * 1000,
    maxSkinDyMm: maxSkinDy,
  };
}

describe("B2416 (2): Sal rough head jawOpen chin drop within 5% of film", () => {
  const filmPath = resolve("public/assets/men/sal-head.film.glb");
  const roughPath = resolve("public/assets/men/sal-head.rough.glb");

  for (const w of WEIGHTS) {
    it(`jawOpen ${w}: rough front-chin skin drop stands within 5% of film`, () => {
      const film = measureFrontChinDropMm(filmPath, w);
      const rough = measureFrontChinDropMm(roughPath, w);
      const ratio = rough.dropMm / film.dropMm;
      const pctDiff = Math.abs(ratio - 1) * 100;
      console.log(
        `MEASURED B2416(2) jawOpen=${w}: film drop=${film.dropMm.toFixed(2)}mm (maxDy=${film.maxSkinDyMm.toFixed(2)}mm) | ` +
          `rough drop=${rough.dropMm.toFixed(2)}mm (maxDy=${rough.maxSkinDyMm.toFixed(2)}mm) | ratio=${ratio.toFixed(4)}x (${pctDiff.toFixed(2)}%)`,
      );
      expect(
        pctDiff,
        `jawOpen=${w}: rough front-chin drop ${rough.dropMm.toFixed(2)}mm vs film ${film.dropMm.toFixed(2)}mm (${pctDiff.toFixed(2)}% > 5%)`,
      ).toBeLessThanOrEqual(5);
    });
  }
});
