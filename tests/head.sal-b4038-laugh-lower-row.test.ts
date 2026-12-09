import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

// B4038 (the lead's word, Dec 8): Sal's lower teeth at the laugh's peak. The approved sheet's laughing mouth (F1) shows a
// wide thin strip of lower teeth under the upper row; the bars (B4002): the strip's width over the upper row's width
// 0.50 to 0.70, its greatest height over the upper teeth's greatest height 0.25 to 0.40.
//
// What this row reads: pipeline/mouth/built/sal.laughstrip.json, written by pipeline/mouth/laugh_strip.py from the pair
// itself with no draw (lowstrip.py's columns of 0.5 mm: the upper lip's rim, the lower lip's crest, the upper row's tips,
// the lower row's tops; seen level and from the seat's +0.44 degree over the head's level), at the face the page holds
// at the peak of the take F1.03, frame 124 on night.first. The row does not measure; it checks that the record speaks
// of the pair that stands (sha256 of each file) and holds the record's numbers against the bars.
//
// RED, MEASURED on the fit as it stood at 5ad445c5e (no sal_laughLowerRow): film width 0.014 level / 0.093 from the
// seat, greatest 0.039 / 0.060; rough 0.000 / 0.000. No stiff move of the row at rest reached the bars on film.
// The trial (a TRIAL on agent/mouth-inside-fit-b3852, not named to the joiner): a shape of the laugh's own for the lower
// row, sal_laughLowerRow, a stiff turn of 9 degrees and nothing else, at the weight sal_laughUpperLip has at the peak.
//
// What the row cannot say: how the strip looks drawn. On the drawn stills, by reader tz4's rules, the trial read film
// width 0.61, greatest 0.45 (over the bar), px 0.160; where a number and the readers pull apart, the readers decide (B1489).

const HEAD_DIR = process.env.FACES_HEAD_DIR ? resolve(process.env.FACES_HEAD_DIR) : resolve(process.cwd(), "public/assets/men");
const RECORD = resolve(process.cwd(), "pipeline/mouth/built/sal.laughstrip.json");

type View = { degreesOverLevel: number; upperColumns: number; stripColumns: number; widthShare: number; greatestShare: number; medianShare: number };
type Tier = { sha256: string; weights: Record<string, number>; views: Record<"level" | "seat", View> };
type Rec = { bars: { widthShare: [number, number]; greatestShare: [number, number] }; tiers: Record<"film" | "rough", Tier> };

const record = JSON.parse(readFileSync(RECORD, "utf8")) as Rec;

describe("B4038: Sal's lower teeth's strip at the laugh's peak against the copy's bars (laugh_strip.py's record, no draw)", () => {
  it("the bars in the record are B4002's: width 0.50 to 0.70, greatest height 0.25 to 0.40", () => {
    expect(record.bars.widthShare).toEqual([0.5, 0.7]);
    expect(record.bars.greatestShare).toEqual([0.25, 0.4]);
  });

  for (const tier of ["film", "rough"] as const) {
    it(`${tier}: the record speaks of the pair that stands (sha256 of sal-head.${tier}.glb)`, () => {
      const sha = createHash("sha256").update(readFileSync(resolve(HEAD_DIR, `sal-head.${tier}.glb`))).digest("hex");
      expect(record.tiers[tier].sha256).toBe(sha);
    });

    for (const view of ["level", "seat"] as const) {
      it(`${tier}, ${view}: the strip's width over the upper row's within 0.50 to 0.70 and its greatest height over the upper teeth's within 0.25 to 0.40`, () => {
        const v = record.tiers[tier].views[view];
        console.log(
          `MEASURED B4038 ${tier} ${view} (+${v.degreesOverLevel} degrees): width share ${v.widthShare.toFixed(3)} (bar 0.50 to 0.70), greatest share ${v.greatestShare.toFixed(3)} (bar 0.25 to 0.40), median share ${v.medianShare.toFixed(3)}; strip ${v.stripColumns} of ${v.upperColumns} columns`,
        );
        expect(v.widthShare, `${tier} ${view}: width share`).toBeGreaterThanOrEqual(0.5);
        expect(v.widthShare, `${tier} ${view}: width share`).toBeLessThanOrEqual(0.7);
        expect(v.greatestShare, `${tier} ${view}: greatest height share`).toBeGreaterThanOrEqual(0.25);
        expect(v.greatestShare, `${tier} ${view}: greatest height share`).toBeLessThanOrEqual(0.4);
      });
    }
  }
});
