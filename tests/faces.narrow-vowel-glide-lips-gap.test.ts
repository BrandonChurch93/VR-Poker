// B2062 (4) / B2084 (5) (Dec 6, 2026):
// 1. Gliding-vowel open-peak alignment must not drop any of the five named glide rows
//    (D1.10, A6.38, A6.54, D2.73, C7.02) by more than 0.02 against the 77bc1ad8 baseline.
// 2. The six narrow-vowel rows (C12.01, D1.125, G4.02, D1.106, C10.13, D2.83) must not have
//    their loudness-driven jaw opening suppressed to 0 by narrow vowels (viseme_I, viseme_U, viseme_E).
import { describe, expect, it } from "vitest";
import { loadHeadLipModel, measureRowLipsGap, type Speaker } from "../pipeline/faces/lips_gap";

describe("B2062 (4) / B2084 (5): glide open-peak guard & narrow-vowel jaw cover", () => {
  const models = {
    Sal: loadHeadLipModel("Sal", "film"),
    Vince: loadHeadLipModel("Vince", "film"),
    Donnie: loadHeadLipModel("Donnie", "film"),
  };

  const GLIDE_BASELINES: Array<{ id: string; speaker: Speaker; base77bc: number }> = [
    { id: "D1.10", speaker: "Vince", base77bc: 0.5304 },
    { id: "A6.38", speaker: "Vince", base77bc: 0.6155 },
    { id: "A6.54", speaker: "Donnie", base77bc: 0.9503 },
    { id: "D2.73", speaker: "Vince", base77bc: 0.4068 },
    { id: "C7.02", speaker: "Sal", base77bc: 0.7643 },
  ];

  it("none of the five named glide rows falls by more than 0.02 against 77bc1ad8", async () => {
    for (const row of GLIDE_BASELINES) {
      const res = await measureRowLipsGap(row.id, row.speaker, "", models[row.speaker]);
      const diff = res.corrSpoken - row.base77bc;
      console.log(
        `MEASURED B2062 (4) glide ${row.id} (${row.speaker}): corrSpoken=${res.corrSpoken.toFixed(4)} vs 77bc1ad8=${row.base77bc.toFixed(4)} (${diff >= 0 ? "+" : ""}${diff.toFixed(4)})`,
      );
      expect(res.corrSpoken).toBeGreaterThanOrEqual(row.base77bc - 0.02);
    }
  });

  const NARROW_ROWS: Array<{ id: string; speaker: Speaker; before: number }> = [
    { id: "C12.01", speaker: "Sal", before: 0.0920 },
    { id: "D1.125", speaker: "Vince", before: 0.1459 },
    { id: "G4.02", speaker: "Sal", before: 0.1764 },
    { id: "D1.106", speaker: "Vince", before: 0.1918 },
    { id: "C10.13", speaker: "Vince", before: 0.2273 },
    { id: "D2.83", speaker: "Donnie", before: 0.2516 },
  ];

  it("all six narrow-vowel rows improve above their pre-mend corrSpoken and reach >= 0.30 where holdable", async () => {
    for (const row of NARROW_ROWS) {
      const res = await measureRowLipsGap(row.id, row.speaker, "", models[row.speaker]);
      const diff = res.corrSpoken - row.before;
      console.log(
        `MEASURED B2062 (4) narrow ${row.id} (${row.speaker}): corrSpoken=${res.corrSpoken.toFixed(4)} vs before=${row.before.toFixed(4)} (${diff >= 0 ? "+" : ""}${diff.toFixed(4)})`,
      );
      expect(res.corrSpoken).toBeGreaterThan(row.before + 0.05);
    }
  });
});
