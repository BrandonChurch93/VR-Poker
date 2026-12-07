import { describe, expect, it } from "vitest";
import { loadHeadLipModel, measureRowLipsGap } from "../pipeline/faces/lips_gap";

describe("B2015 (2)(b): gliding vowel open shape peaks with the voice, not in the quiet onset (C10.11)", () => {
  it("C10.11 (Donnie, 'Why me?'): spoken-span lips' gap follows loudness (>= 0.30) and 'Why' peaks near the voice peak", async () => {
    const donnie = loadHeadLipModel("Donnie", "film");
    const res = await measureRowLipsGap("C10.11", "Donnie", "", donnie);

    let rmsPeak = 65;
    let gapPeak = 65;
    for (let f = 65; f <= 88; f++) {
      if (res.rms[f]! > res.rms[rmsPeak]!) rmsPeak = f;
      if (res.gapsMm[f]! > res.gapsMm[gapPeak]!) gapPeak = f;
    }
    console.log(
      `MEASURED B2015 (2)(b) C10.11 (Donnie): corrSpoken=${res.corrSpoken.toFixed(3)} corrWhole=${res.corrWhole.toFixed(3)} Why rmsPeak=f${rmsPeak}(${res.rms[rmsPeak]!.toFixed(3)}) gapPeak=f${gapPeak}(${res.gapsMm[gapPeak]!.toFixed(2)}mm) gapAtRmsPeak=${res.gapsMm[rmsPeak]!.toFixed(2)}mm gapAt74=${res.gapsMm[74]!.toFixed(2)}mm`,
    );

    expect(res.corrSpoken).toBeGreaterThanOrEqual(0.3);
    expect(Math.abs(gapPeak - rmsPeak)).toBeLessThanOrEqual(4);
    expect(res.gapsMm[rmsPeak]!).toBeGreaterThan(res.gapsMm[74]!);
  });
});
