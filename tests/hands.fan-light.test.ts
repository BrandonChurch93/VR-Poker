// THE HAND'S LIGHT OVER THE CARDS' WHITE, the fan held up to look (the lead's B3494 (4), B3510 (3)).
//
// Two readers of sheet m200 counted the hand's Lum over the cards' white: 0.48 to 0.49 in the build against 0.62 (one
// reader) and 0.59 (the other) in H3's copy. This row holds that number where the group reads it.
//
// The number comes from a picture, so the row reads a measure that lies beside its proof:
//   pipeline/look/bench/hands_pass60/fan_film.light.json
// made by pipeline/look/bench/hands_tools/fan_light.py (the measure is written at its head) on the film still
// beside it, seed 1987, tick 4700, from the seat's eyes; the still's record names the commit it was drawn from. The
// number is as old as that still: after a change to the hand's light the still and the measure are made again.
//
// MEASURED by the same tool: H5's copy 0.47 (its hand is in shade); H3's copy 0.63 to 0.66 (by a second mask that
// takes the cards' blue backs into the outline; the tool as it stands finds H5's fan and the build's). The bar is
// 0.62, the lead's number for H3. Which copy sets the bar is the lead's to rule.
//
// THE MEND IS NOT THE HANDS' BUILDER'S: the hand's and the sleeve's light are the light's builder's rows (B3356,
// B3378). The hands' builder tries nothing of the shared light; the numbers go to the light's builder.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const FILE = "pipeline/look/bench/hands_pass60/fan_film.light.json";
/** The lead's number for H3's copy (B3494 (4)). */
const RATIO_LEAST = 0.62;

describe("the fan held up to look, on the film still from the seat's eyes: the hand's light over the cards' white (B3510 (3))", () => {
  it(`the hand's median Lum is ${RATIO_LEAST} or more of the cards' white's (H3's copy), by the measure beside the proof`, () => {
    const file = path.resolve(process.cwd(), FILE);
    expect(fs.existsSync(file), `the measure ${FILE}`).toBe(true);
    const m = JSON.parse(fs.readFileSync(file, "utf8")) as { picture: string; ratio: number; hand_median_lum: number; cards_white_median_lum: number; cover: number };
    console.log(
      `[fan-light] ${m.picture}: the hand's median Lum ${m.hand_median_lum} over the cards' white ${m.cards_white_median_lum} = ${m.ratio.toFixed(3)} ` +
        `(the copies by the same tool: H5 0.47, H3 0.63 to 0.66); the hand's cover of the outline on the same still ${m.cover.toFixed(3)}`,
    );
    expect(Number.isFinite(m.ratio)).toBe(true);
    expect(m.ratio, "the hand's median Lum over the cards' white's").toBeGreaterThanOrEqual(RATIO_LEAST);
  });
});
