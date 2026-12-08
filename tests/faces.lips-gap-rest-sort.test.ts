// B3234 (2): pipeline/faces/lips_gap.ts must ground its upper and lower lip vertex sets
// on the rest mesh's own geometry (not jawOpen's y displacement), so an upper-lip trial
// that moves downward in jawOpen (e.g. Vince trial x: -0.0093 m/unit) is never sorted
// into the lower lip set.
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { buildHeadLipModel } from "../pipeline/faces/lips_gap";
import { loadHeadPictureReader } from "./faces.sheet-reader";

describe("B3234 (2): lips_gap.ts lip-set sorting is grounded on the rest mesh, not jawOpen", () => {
  it("keeps the same upper/lower lip vertices and jawOpen gap when upper-lip vertices move -9.3 mm in jawOpen (Vince film & rough)", () => {
    for (const tier of ["film", "rough"] as const) {
      const glbPath = resolve(`public/assets/men/vince-head.${tier}.glb`);
      const rdBase = loadHeadPictureReader(glbPath);
      const baseModel = buildHeadLipModel("Vince", glbPath, rdBase);

      // Clone jawOpen target and apply Vince trial x's upper-lip downward move (-0.0093 m/unit)
      // to upper-lip vertices around the middle seam (where base jawOpen dy > -0.004).
      const rdPerturbed = loadHeadPictureReader(glbPath);
      const jaw = rdPerturbed.head.targets.get("jawOpen");
      expect(jaw).toBeDefined();
      const jawCopy = new Float32Array(jaw!);
      const uY = baseModel.upper.restMm[1] / 1000;
      for (let i = 0; i < rdPerturbed.head.base.length; i += 3) {
        const ry = rdPerturbed.head.base[i + 1]!;
        if (jawCopy[i + 1]! > -0.004 && ry >= uY - 0.003 && ry <= uY + 0.015) {
          jawCopy[i + 1] = -0.0093;
        }
      }
      rdPerturbed.head.targets.set("jawOpen", jawCopy);

      const perturbedModel = buildHeadLipModel("Vince", glbPath, rdPerturbed);
      const baseGap = baseModel.gapMmAt({ jawOpen: 1 });
      const pertGap = perturbedModel.gapMmAt({ jawOpen: 1 });
      console.log(
        `MEASURED B3234 (2) Vince ${tier}: base(U=v${baseModel.upper.vertex}, L=v${baseModel.lower.vertex}, jaw1Gap=${baseGap.toFixed(2)}mm) vs trialX-perturbed(U=v${perturbedModel.upper.vertex}, L=v${perturbedModel.lower.vertex}, jaw1Gap=${pertGap.toFixed(2)}mm)`,
      );
      expect(perturbedModel.upper.vertex, `Vince ${tier} upper vertex shifted under jawOpen upper-lip move`).toBe(
        baseModel.upper.vertex,
      );
      expect(perturbedModel.lower.vertex, `Vince ${tier} lower vertex misclassified under jawOpen upper-lip move`).toBe(
        baseModel.lower.vertex,
      );
      expect(pertGap, `Vince ${tier} jawOpen=1 gap collapsed under upper-lip move`).toBeGreaterThan(35);
    }
  });
});
