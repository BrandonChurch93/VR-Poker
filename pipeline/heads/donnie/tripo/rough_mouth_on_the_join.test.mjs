/*
 * Donnie's rough head on the join's line: the dark line that stands 1 to 4 px above the tooth tops at his laugh's peak
 * (the lead's B3297 (2), B3311 (1), B3315 (1)).
 *
 * line_above_the_tooth_tops.py (the reader) on the page's still from the seat, 26.3 handed to setCamera, 1600x900, box
 * 700,515,885,615: in every column with a tooth's top (the first run of 6 tooth-like px under a lip's px), the 4 px right above it.
 * Counted: the columns where one of those 4 px is under Lum 40. The copy of F3 holds 0 of 166 by the same reader.
 *
 * WHAT THIS ROW HOLDS, AND WHAT IT DOES NOT. The bar of B3227 (2) is 0 columns on both drawers. It is NOT MET by any rough file so
 * far, and that row stands red, by name, on agent/head-donnie (pipeline/heads/donnie/tripo/shapes.test.mjs); it is not moved and not
 * brought here. This row holds only that this line's rough file does not stand behind the file two readers read by lot: no more
 * than 73 of 167 columns on either drawer, the count read on rough 6387c977 passed through this line's own pipeline/mouth/build.sh
 * (72 on gl, 73 on ss). The 73 is the head's builder's count, named to the lead; it is a floor not to fall back under, not a bar
 * for how the mouth looks. The reading must be of this very file (line_on_the_join_row.py stops on a still of another head file).
 * The stills are drawn in a page tree named in the json beside each reading.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const DIR = "pipeline/heads/donnie/tripo";

describe("Donnie's rough head on this line, his laugh on the page: the dark line above the tooth tops (B3311 (1))", () => {
  it("rough, his laugh's peak, 26.3 from the seat, both drawers: no more than 73 of 167 columns hold a px under Lum 40 in the 4 px right above a tooth's top, read on this line's head file (the bar 0 of B3227 (2): NOT MET)", () => {
    const own = createHash("sha256").update(readFileSync("public/assets/men/donnie-head.rough.glb")).digest("hex");
    const file = `${DIR}/line_above_the_tooth_tops_on_the_join.json`;
    const doc = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
    expect(doc.headSha256 === own, `no reading of this line's rough head file (sha256 ${own.slice(0, 8)}) in line_above_the_tooth_tops_on_the_join.json`).toBeTruthy();
    console.log(`donnie rough head on this line, sha256 ${own.slice(0, 8)}, the laugh's peak, 26.3 from the seat: columns with a px under Lum 40 in the 4 px above a tooth's top gl ${doc.gl.columnsWithALine} of ${doc.gl.columnsWithATeethsTop} (${doc.gl.linesDarkPx} px), ss ${doc.ss.columnsWithALine} of ${doc.ss.columnsWithATeethsTop} (${doc.ss.linesDarkPx} px); this row's floor 73; the bar 0 of B3227 (2) NOT MET`);
    expect(doc.gl.columnsWithALine, "drawer gl").toBeLessThanOrEqual(73);
    expect(doc.ss.columnsWithALine, "drawer ss").toBeLessThanOrEqual(73);
  });
});
