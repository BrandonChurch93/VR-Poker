// B3653 (1) & B3670 (2): Vince's laugh peak on the upper-line laugh mix (mouthStretch 0.45,
// mouthLowerDown 0.20, mouthUpperUp 0.14) must open to jawOpen 0.36 (mouthGapIod >= 0.235 on both
// film and rough tiers), closing the under-open 0.28 peak (0.2043 film / 0.2141 rough).
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { LAUGH_MIX_BY_MAN } from "../src/faces/live";
import { deformMesh, loadHeadPictureReader } from "./faces.sheet-reader";

describe("B3653 (1) / B3670 (2): Vince laugh opening on the join's upper-line laugh", () => {
  it("opens Vince's peak laugh mouth gap to >= 0.235 IOD on both film and rough tiers", () => {
    const v = LAUGH_MIX_BY_MAN.Vince;
    const peak: Record<string, number> = { ...v.hold };
    for (const [k, val] of Object.entries(v.pulse)) {
      peak[k] = (peak[k] ?? 0) + val;
    }

    for (const tier of ["film", "rough"] as const) {
      const reader = loadHeadPictureReader(resolve(`public/assets/men/vince-head.${tier}.glb`));
      const m = reader.measureMouth(deformMesh(reader.head, peak));
      console.log(
        `MEASURED B3670 (2) Vince ${tier} laugh peak (jawOpen=${peak.jawOpen}): mouthGapIod=${m.mouthGapIod.toFixed(4)}`,
      );
      expect(m.mouthGapIod, `Vince ${tier} mouthGapIod`).toBeGreaterThanOrEqual(0.235);
    }
  });
});
