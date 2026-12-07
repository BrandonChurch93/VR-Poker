// B1981 (3): A pre-word sound_lead's lips' gap (mm, measured on the man's built film head)
// must stay in proportion to its loudness relative to the spoken stretch — no round-number bar:
// on A9.24 (Donnie, lead="gasps"), the lead's opening share `(leadMaxGap - rest) / (spokenMaxGap - rest)`
// must not exceed `sqrt(leadMaxRms / spokenMaxRms)` (before mend: 0.602 > 0.409, seen failing;
// after scaling sound_lead by whole-clip peak: 0.211 <= 0.409).
import { describe, expect, it } from "vitest";
import { loadHeadLipModel, measureRowLipsGap } from "../pipeline/faces/lips_gap";

describe("B1981 (3): sound_lead lips' gap scales with whole-clip loudness", () => {
  it("A9.24 (Donnie, lead='gasps'): lead opening share does not exceed sqrt(lead loudness share)", async () => {
    const model = loadHeadLipModel("Donnie", "film");
    const r = await measureRowLipsGap("A9.24", "Donnie", "gasps", model);
    const leadOpen = Math.max(0, (r.leadMaxGapMm ?? 0) - model.restGapMm);
    const spokenOpen = Math.max(0.001, r.spokenMaxGapMm - model.restGapMm);
    const openShare = leadOpen / spokenOpen;
    const rmsShare = r.spokenMaxRms > 0 ? (r.leadMaxRms ?? 0) / r.spokenMaxRms : 0;
    const bound = Math.sqrt(rmsShare);
    console.log(
      `MEASURED B1981 (3) A9.24: leadGap=${(r.leadMaxGapMm ?? 0).toFixed(2)}mm spokenGap=${r.spokenMaxGapMm.toFixed(2)}mm rest=${model.restGapMm.toFixed(2)}mm | openShare=${openShare.toFixed(3)} rmsShare=${rmsShare.toFixed(3)} sqrt(rmsShare)=${bound.toFixed(3)}`,
    );
    expect(openShare, `A9.24 openShare ${openShare.toFixed(3)} > sqrt(rmsShare) ${bound.toFixed(3)}`).toBeLessThanOrEqual(
      bound,
    );
  });
});
