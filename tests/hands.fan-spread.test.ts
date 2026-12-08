// THE FAN'S SPREAD IN THE PICTURE, BY THE CARDS' LEFT LONG EDGES (the lead's B3647 (3)). Held up to look, from the
// seat's eyes through the page's own lens. Reader ty8 of sheet m216 measured, in H5's copy, the five cards' left long
// edges at -15.8, +1.8, +20.2, +42.3, +61.4 degrees from upright (+ is the top leaning to the picture's right): 77.2
// degrees from the first card's left long edge to the fifth's, the middle card's at +20.2. On the same sheet he read
// the build's at +12.1, +29.1, +43.6, +57.2; this file's measure on the model gives +12.0, +29.1, +43.6, +57.2, +71.3
// (59.3 from first to fifth).
//
// The measure (pipeline/look/bench/hands_tools/fan_eyes.ts): each card's two long edges are put in the picture; the
// one whose middle lies further left is its left long edge, and its angle is that of the line from its lower end to
// its upper end.
// THE BARS, the copy's by the reader's count, written here before any mend:
//   the first card's left long edge to the fifth's: within 5 degrees of 77.2;
//   the middle card's left long edge: within 5 degrees of +20.2.
//   (The 77.2 and the +20.2 are the reader's; the two widths of 5 degrees are the hands' builder's own choice.)
// The fan's own turn and step are the table's and stay (B3390); what this row asks is the look's lean and turn away.
// tests/hands.fan-turn.test.ts keeps its own bar on the middle card's middle line (+20.8 by an earlier reader).
import { describe, expect, it } from "vitest";
import { fromEyes, heldUpToLook } from "../pipeline/look/bench/hands_tools/fan_eyes";
import { loadClay } from "../pipeline/look/bench/hands_tools/hold_fit";

const LIKE_EDGES = 77.2, MIDDLE_EDGE = 20.2, WITHIN = 5;

describe("the fan held up to look, in the game's own step: the fan's spread in the picture by the cards' left long edges (B3647 (3))", () => {
  it(`five cards, the left hand, from the seat's eyes: the first card's left long edge to the fifth's is within ${WITHIN} degrees of ${LIKE_EDGES} and the middle card's left long edge within ${WITHIN} degrees of +${MIDDLE_EDGE} (the copy's by a reader's count; the two widths are the hands' builder's own choice)`, async () => {
    const held = heldUpToLook();
    expect(held.holds).toBe("fan.You");
    expect(held.count).toBe(5);
    const e = fromEyes(await loadClay("left", "rough"), held); // the cards' places do not hang on the tier
    expect(e.quads.length).toBe(5);
    const ang = (a: readonly number[], b: readonly number[]) => {
      const [lo, hi] = a[1]! > b[1]! ? [a, b] : [b, a];
      return (Math.atan2(hi[0]! - lo[0]!, -(hi[1]! - lo[1]!)) * 180) / Math.PI;
    };
    const lefts = e.quads.map((q) => {
      const c = q.map((x) => e.toPicture(x));
      // the two long edges: 0-3 and 1-2; the left one in the picture
      const l03 = (c[0]![0] + c[3]![0]) / 2 < (c[1]![0] + c[2]![0]) / 2;
      return l03 ? ang(c[0]!, c[3]!) : ang(c[1]!, c[2]!);
    });
    lefts.sort((a, b) => a - b);
    const like = lefts[4]! - lefts[0]!, middle = lefts[2]!;
    console.log(`[fan-spread] five cards, the left hand, held up to look in the game's own step, from the seat's eyes: the cards' left long edges from upright: ${lefts.map((l) => (l >= 0 ? "+" : "") + l.toFixed(1)).join(", ")} degrees (the copy: -15.8, +1.8, +20.2, +42.3, +61.4); first to fifth ${like.toFixed(1)} (the copy: ${LIKE_EDGES}); the middle card's ${(middle >= 0 ? "+" : "") + middle.toFixed(1)} (the copy: +${MIDDLE_EDGE})`);
    const off: string[] = [];
    if (Math.abs(like - LIKE_EDGES) > WITHIN) off.push(`first to fifth ${like.toFixed(1)}`);
    if (Math.abs(middle - MIDDLE_EDGE) > WITHIN) off.push(`the middle card's left long edge at ${middle.toFixed(1)}`);
    expect(off, "what stands off the copy's spread").toEqual([]);
  }, 120_000);
});
