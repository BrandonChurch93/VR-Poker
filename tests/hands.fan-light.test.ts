// THE HAND'S LIGHT OVER THE CARDS' WHITE, the fan held up to look (the lead's B3494 (4), B3510 (3), B3523 (2)).
//
// Two readers of sheet m200 counted the hand's Lum over the cards' white: 0.48 to 0.49 in the build's cells, drawn
// from the eyes, against 0.62 (one reader) and 0.59 (the other) in H3's copy. This row holds that number where the
// group reads it.
//
// The number comes from a picture, so the row reads a measure that lies beside its proof:
//   pipeline/look/bench/hands_pass60/fan_film.light.json
// made by pipeline/look/bench/hands_tools/fan_light.py (the measure is written at its head) on the film still
// beside it, seed 1987, tick 4700, from the seat's eyes; the still's record names the commit it was drawn from. The
// number is as old as that still: after a change to the hand's light, to the hold or to the place the fan is held
// up at, the still and the measure are made again.
//
// EACH VIEW AGAINST ITS OWN COPY (B3523 (2)). This view, from the eyes with the fan up, is H5's. MEASURED by the same
// tool on H5's copy: 0.47 (hand 84.3, the cards' white 179.3; its hand is in shade). THE BAR: the build within 0.08
// of 0.47. It stood at "0.62 or more" (the lead's number for H3's copy) in the commit that wrote the row; H3 is a
// line of hands on a grey ground in a light of its own, another view, and reads 0.63 to 0.66 by a second mask that
// takes the cards' blue backs into the outline. No still of the build in H3's view is drawn by this row.
//
// THE MEND, WHEN THE ROW IS RED, IS NOT THE HANDS' BUILDER'S: the hand's and the sleeve's light are the light's
// builder's rows (B3356, B3378). The hands' builder tries nothing of the shared light.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const FILE = "pipeline/look/bench/hands_pass60/fan_film.light.json";
/** H5's copy by the same tool. */
const RATIO_COPY = 0.47;
/** The build stands within this of the copy (B3523 (2)). */
const RATIO_WITHIN = 0.08;

describe("the fan held up to look, on the film still from the seat's eyes: the hand's light over the cards' white (B3523 (2))", () => {
  it(`the hand's median Lum over the cards' white's is within ${RATIO_WITHIN} of H5's copy's ${RATIO_COPY}, by the measure beside the proof`, () => {
    const file = path.resolve(process.cwd(), FILE);
    expect(fs.existsSync(file), `the measure ${FILE}`).toBe(true);
    const m = JSON.parse(fs.readFileSync(file, "utf8")) as { picture: string; ratio: number; hand_median_lum: number; cards_white_median_lum: number; cover: number };
    console.log(
      `[fan-light] ${m.picture}: the hand's median Lum ${m.hand_median_lum} over the cards' white ${m.cards_white_median_lum} = ${m.ratio.toFixed(3)} ` +
        `(H5's copy by the same tool ${RATIO_COPY}; H3's, another view, 0.63 to 0.66); the hand's cover of the outline on the same still ${m.cover.toFixed(3)}`,
    );
    expect(Number.isFinite(m.ratio)).toBe(true);
    expect(Math.abs(m.ratio - RATIO_COPY), `how far the hand's median Lum over the cards' white's (${m.ratio}) stands from H5's copy's ${RATIO_COPY}`).toBeLessThanOrEqual(RATIO_WITHIN);
  });
});
