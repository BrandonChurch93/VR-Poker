import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

// B4159 / B4191 (the lead's word, Dec 8): rows 8 and 16 of the readers' sheet stay NOT MET by name: red at the mouth's right corner at the
// widest speech shape from the seat. The readers count 437 and 323 red px in their own boxes on the sheet's cells; the builder's count is
// taken on the still as drawn, in a small box under the cigar between the lower row's end and the lip's corner, with each px given to its
// part by the parts picture (cornerred.py, pipeline/mouth/trials/b4171). The bar here is the builder's own: in that box no px of the
// mouth's inside is red by the readers' rule (R > 60 and G/R <= 0.33).
//
// What this row reads: pipeline/mouth/built/sal.cornerred.json, written by cornerred.py from the two DRAWN stills (film and rough).
// What the row cannot say: whether the corner reads as the copy's; the readers decide (B1489). The box is placed by hand and holds for
// this camera and this head; on another head's lips it is placed again and said so.
// MEASURED over the head pair of 5f43d7ff4: film 21 red px of the inside's 32 in the box; rough 61 of 76: RED in both.
// (The line's own pair, film, same box: 15 of 21.)

const RECORD = resolve(process.cwd(), "pipeline/mouth/built/sal.cornerred.json");
type Box = { insidePx: number; insideRedPx: number; skinRedPx: number; redPx: number };
const record = JSON.parse(readFileSync(RECORD, "utf8")) as Record<"film" | "rough", Box>;

describe("B4159 rows 8 and 16: no red of the mouth's inside at Sal's right corner at the widest speech shape (cornerred.py's record of the drawn stills)", () => {
  for (const tier of ["film", "rough"] as const) {
    it(`${tier}: 0 px of the mouth's inside red by the readers' rule in the corner's box`, () => {
      const b = record[tier];
      console.log(`MEASURED B4159 row 8 ${tier}: the inside ${b.insidePx} px in the box, ${b.insideRedPx} of them red; skin red ${b.skinRedPx}; all red ${b.redPx}`);
      expect(b.insideRedPx).toBe(0);
    });
  }
});
