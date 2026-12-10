// THE CAMERA'S KIND BOX IS ITS BODY (the lead's B5505 (3), Dec 9, 2026: "The camera's kind box is shortened ...
// to the body"; the number by his B5549 (1) and (2), 6:57 PM: "the bought camera's box is 93.95 mm along z (40.05
// mm short of 134; its middle 20.02 mm behind)", the shop's builder's measure of the model with no paper).
// What was there: the kind's box was 120 by 95 by 134 mm, the body with the paper that stands out of its slot,
// so the table kept felt free in front of a camera that has no paper out, and the box's middle was not the
// body's. The row's first form (07691be9) read 89.3 mm, 134 less a 44.7 mm that was the shop's arithmetic and
// is struck (B5549, 1).
// The row: the box the table reads for a camera is 120 mm across, 95 mm high and 93.95 mm long.
// No browser, nothing rendered, no man built.
import { describe, expect, it } from "vitest";
import { kindOf } from "../src/scenes/table/kinds";

describe("the camera's kind box is its body, without the paper that stands out of the slot (B5505, 3)", () => {
  it("120 mm across, 95 mm high, 93.95 mm long", () => {
    const size = kindOf("camera").size;
    console.log(`CAMERABOX the camera's kind box: ${size.map((v) => (v * 1000).toFixed(1)).join(" by ")} mm`);
    expect(size[0]).toBeCloseTo(0.12, 9);
    expect(size[1]).toBeCloseTo(0.095, 9);
    expect(size[2]).toBeCloseTo(0.09395, 9);
  });
});
