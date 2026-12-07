import { describe, expect, it } from "vitest";
import { loadHeadLipModel, measureRowLipsGap } from "../pipeline/faces/lips_gap";

describe("B1994 (3): bilabial closures align to the quiet dip, not the loud vowel peak (A10.23)", () => {
  it("A10.23 (Sal, 'Bah.'): spoken-span lips' gap follows loudness (>= 0.30) and opens on the loud vowel", async () => {
    const sal = loadHeadLipModel("Sal", "film");
    const res = await measureRowLipsGap("A10.23", "Sal", "", sal);

    let peakFrame = res.spokenStartFrame;
    for (let f = res.spokenStartFrame; f <= res.spokenEndFrame; f++) {
      if (res.rms[f]! > res.rms[peakFrame]!) peakFrame = f;
    }
    const peakGapMm = res.gapsMm[peakFrame]!;
    console.log(
      `MEASURED B1994 (3) A10.23 (Sal): corrSpoken=${res.corrSpoken.toFixed(3)} corrWhole=${res.corrWhole.toFixed(3)} peakFrame=${peakFrame} peakRms=${res.rms[peakFrame]!.toFixed(3)} peakGapMm=${peakGapMm.toFixed(2)} restGapMm=${sal.restGapMm.toFixed(2)}`,
    );

    expect(res.corrSpoken).toBeGreaterThanOrEqual(0.3);
    expect(peakGapMm).toBeGreaterThan(sal.restGapMm + 8.0);
  });
});
