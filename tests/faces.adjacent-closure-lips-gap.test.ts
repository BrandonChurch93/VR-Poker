import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { loadHeadLipModel, measureRowLipsGap } from "../pipeline/faces/lips_gap";
import { repoPath } from "../src/scenes/sal/built/testing";

describe("B2031 (4): two adjacent bilabial closures ('from me' in A6.07) are taken as one closure, not held across both vowels", () => {
  it("A6.07 (Vince, 'Nothing from me.'): 'from me' is taken as one closure (not 2 / 13 shut frames) and raises spoken/whole correlation", async () => {
    const vince = loadHeadLipModel("Vince", "film");
    const res = await measureRowLipsGap("A6.07", "Vince", "", vince);
    const face = JSON.parse(readFileSync(repoPath("public", "faces", "A6.07.json"), "utf8")) as {
      curves: Record<string, number[]>;
      marks: [string, number, number, number][];
    };
    const pp = face.curves.viseme_PP ?? [];
    const closedMarks = face.marks.filter(([kind]) => kind === "closed");
    let maxRun = 0;
    let curRun = 0;
    for (let f = 45; f <= 70 && f < pp.length; f++) {
      if ((pp[f] ?? 0) >= 990) {
        curRun++;
        if (curRun > maxRun) maxRun = curRun;
      } else {
        curRun = 0;
      }
    }
    console.log(
      `MEASURED B2031 (4) A6.07 (Vince): corrSpoken=${res.corrSpoken.toFixed(3)} corrWhole=${res.corrWhole.toFixed(3)} closedMarks=${closedMarks.length} maxPPRun=${maxRun}`,
    );

    expect(closedMarks.length).toBe(1);
    expect(maxRun).toBeLessThanOrEqual(6);
    expect(res.corrSpoken).toBeGreaterThanOrEqual(0.15);
    expect(res.corrWhole).toBeGreaterThanOrEqual(0.6);
  });
});
