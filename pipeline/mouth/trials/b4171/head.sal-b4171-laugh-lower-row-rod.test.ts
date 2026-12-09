import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

// B4171 (3) (the lead's word, Dec 8, after readers w1 and x2 of sheet m297): both readers pick the first trial of
// sal_laughLowerRow in all four rows, and both name what it lacks against the copy. Two of those are held here, by the
// builder's own count on reader x2's rules, before the third trial:
//   the strip's right end stands within 0.05 of the upper row's width of the cigar (x2: 0.17 to 0.24; the copy 0.007 to 0.013);
//   the top line's largest step is at or under 0.3 of the strip's height (x2: 0.79 to 1.10; the copy 0.09 to 0.18 between tooth
//   tops, 0.36 with its thinning end).
//
// What this row reads: pipeline/mouth/built/sal.laughrod.json, written by rodread.py (pipeline/mouth/trials/b4171) from the four
// DRAWN stills of the laugh's peak (the take F1.03 frame 124 on night.first: film and rough, close at 13.3 degrees and from the
// seat at 26.3 degrees), cut as the sheets' cells are. The record names the sha256 of the pair the stills were drawn from.
// The masks are x2's own; the point where the cigar meets the lip is found by a rule (x2 placed his by eye): it falls 4 to 11 px
// left of his in the five cells he names, the copy's included, so this row holds the gap to 0.02 (0.05 less the 0.03 the rule
// gives away). The step is counted between two columns 12 or fewer apart, both inside the tall part and both 20 columns or more
// left of the meeting point (B4188: the copy's thinning beside the cigar is not a step; by this count the copy reads 3 px of 11,
// 0.27, and passes; on a strip that stops short of the cigar every column of its tall part counts).
//
// What the row cannot say: how the strip looks; the readers decide (B1489).
// MEASURED on the first trial's recipe (4a051640f) over the head pair of 5f43d7ff4: right end 0.202 / 0.181 (film close / seat),
// 0.220 / 0.174 (rough); step 0.79 / 0.86 (film), 0.64 / 0.70 (rough): RED in all eight. The copy: 0.000 and 0.27.

const HEAD_DIR = process.env.FACES_HEAD_DIR ? resolve(process.env.FACES_HEAD_DIR) : resolve(process.cwd(), "public/assets/men");
const RECORD = resolve(process.cwd(), "pipeline/mouth/built/sal.laughrod.json");

type Strip = { gapOverUpperRowWidth: number | null; stepOverHeight: number; gapPx: number | null; stepPx: number; greatestHeight: number };
type Cell = { strip: Strip | null };
const record = JSON.parse(readFileSync(RECORD, "utf8")) as { pair: Record<"film" | "rough", string> } & Record<string, Cell>;

describe("B4171 (3): Sal's lower teeth's strip at the laugh's peak runs on to the cigar and its top does not step (rodread.py's record of the drawn stills)", () => {
  it("the copy passes both by the same count", () => {
    const s = record["copy"].strip;
    console.log(`MEASURED B4171 (3) the copy: right end ${s?.gapOverUpperRowWidth} of the upper row's width short, step ${s?.stepOverHeight} of the height`);
    expect(s?.gapOverUpperRowWidth ?? NaN).toBeLessThanOrEqual(0.02);
    expect(s?.stepOverHeight ?? NaN).toBeLessThanOrEqual(0.3);
  });
  for (const tier of ["film", "rough"] as const) {
    it(`${tier}: the record speaks of the pair that stands`, () => {
      const sha = createHash("sha256").update(readFileSync(resolve(HEAD_DIR, `sal-head.${tier}.glb`))).digest("hex");
      expect(record.pair[tier]).toBe(sha);
    });
    for (const view of ["close", "seat"] as const) {
      const s = () => record[`${tier} ${view}`].strip;
      it(`${tier}, ${view}: the strip's right end stands within 0.02 of the upper row's width of the cigar (the readers' 0.05)`, () => {
        console.log(`MEASURED B4171 (3) ${tier} ${view}: right end ${s()?.gapPx} px short, ${s()?.gapOverUpperRowWidth} of the upper row's width (bar at most 0.02)`);
        expect(s()?.gapOverUpperRowWidth ?? NaN).toBeLessThanOrEqual(0.02);
      });
      it(`${tier}, ${view}: the top line's largest step is at or under 0.3 of the strip's height`, () => {
        console.log(`MEASURED B4171 (3) ${tier} ${view}: largest step ${s()?.stepPx} px of ${s()?.greatestHeight}, ${s()?.stepOverHeight} of the height (bar at most 0.3)`);
        expect(s()?.stepOverHeight ?? NaN).toBeLessThanOrEqual(0.3);
      });
    }
  }
});
