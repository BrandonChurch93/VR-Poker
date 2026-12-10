// THE CAMERA'S KIND BOX IS ITS BODY (the lead's B5505 (3), Dec 9, 2026: "The camera's kind box is shortened by
// 44.7 mm to the body").
// What was there: the kind's box was 120 by 95 by 134 mm, the body with the paper that stands out of its slot
// (44.7 mm, the shop's builder's number, STATED by him), so the table kept 44.7 mm of felt free in front of a
// camera that has no paper out, and the box's middle was not the body's.
// The row: the box the table reads for a camera is 120 mm across, 95 mm high and 89.3 mm long (134 less 44.7).
// No browser, nothing rendered, no man built.
import { describe, expect, it } from "vitest";
import { kindOf } from "../src/scenes/table/kinds";

describe("the camera's kind box is its body, without the paper that stands out of the slot (B5505, 3)", () => {
  it("120 mm across, 95 mm high, 89.3 mm long", () => {
    const size = kindOf("camera").size;
    console.log(`CAMERABOX the camera's kind box: ${size.map((v) => (v * 1000).toFixed(1)).join(" by ")} mm`);
    expect(size[0]).toBeCloseTo(0.12, 9);
    expect(size[1]).toBeCloseTo(0.095, 9);
    expect(size[2]).toBeCloseTo(0.134 - 0.0447, 9);
  });
});
