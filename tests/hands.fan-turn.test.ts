// THE FAN'S TURN IN THE PICTURE (the lead's B3545 (2)): held up to look, how the cards lean as the eyes see them. A
// reader of sheets m201 and m209 measured, in H5's copy, the cards' lean from upright (+ is the top leaning to the
// picture's right) at -15.4, +1.4, +20.8, +40.6, +59.9 degrees: the first card leans left, the middle card stands
// at +20.8, the steps from card to card are even (16.8, 19.3, 19.8, 19.3; the least over the greatest 0.85) and run
// 75.3 degrees from first to last. The table's fan steps 0.33 rad (18.9 degrees) a card, 75.6 in its own plane: the
// copy's fan is seen nearly square on. In every cell of the build the middle card stood at +36.5 to +48.7, the first
// card at -1.7 to +18.0, and the steps shrank from first to last.
//
// The measure, on the model, from the seat's eyes through the page's own lens
// (pipeline/look/bench/hands_tools/fan_eyes.ts): each card's lean is that of the line from the middle of its foot's
// short edge to the middle of its upper short edge, in the picture.
// THE BARS, the copy's by the reader's count, written here before any mend:
//   the middle card's lean within 5 degrees of +20.8 (the +20.8 is the reader's; the 5 degrees are the hands'
//   builder's own choice, B3570 (4));
//   the first card leans left (its lean under 0).
// The fan's own turn is the table's and stays (B3390); what this row asks is the plate's. The spread from first to
// last and the steps' evenness are the table's builder's difference (the lead's B3555 (1)): printed here, not barred.
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { fromEyes, heldUpToLook } from "../pipeline/look/bench/hands_tools/fan_eyes";
import { loadClay } from "../pipeline/look/bench/hands_tools/hold_fit";

const MIDDLE_LEAN = 20.8, MIDDLE_WITHIN = 5;

describe("the fan held up to look, in the game's own step: the fan's turn in the picture (B3545 (2))", () => {
  it(`five cards, the left hand, from the seat's eyes: the middle card leans within ${MIDDLE_WITHIN} degrees (that width is the hands' builder's own choice, B3570 (4)) of +${MIDDLE_LEAN} and the first card leans left (the copy's by a reader's count)`, async () => {
    const held = heldUpToLook();
    expect(held.holds).toBe("fan.You");
    expect(held.count).toBe(5);
    const e = fromEyes(await loadClay("left", "rough"), held); // the cards' places do not hang on the tier
    const n = e.quads.length;
    const mid = (q: THREE.Vector3[], end: 0 | 1) => (end ? q[2]!.clone().add(q[3]!) : q[0]!.clone().add(q[1]!)).multiplyScalar(0.5);
    const spread = (end: 0 | 1) => mid(e.quads[0]!, end).distanceTo(mid(e.quads[n - 1]!, end));
    const foot: 0 | 1 = spread(0) < spread(1) ? 0 : 1, top: 0 | 1 = foot ? 0 : 1;
    const lean = e.quads.map((q) => {
      const a = e.toPicture(mid(q, foot)), b = e.toPicture(mid(q, top));
      return (Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180) / Math.PI;
    });
    const steps = lean.slice(1).map((l, i) => l - lean[i]!);
    const even = Math.min(...steps) / Math.max(...steps);
    // how square on the fan is seen: the short side over the long side of the last card in the picture (0.713 square on)
    const last = e.quads[n - 1]!.map((p) => e.toPicture(p));
    const len = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!);
    const shortOverLong = (len(last[0]!, last[1]!) + len(last[2]!, last[3]!)) / (len(last[1]!, last[2]!) + len(last[3]!, last[0]!));
    console.log(`[fan-turn] five cards, the left hand, held up to look in the game's own step, from the seat's eyes: the cards' lean from upright, first to last: ${lean.map((l) => (l >= 0 ? "+" : "") + l.toFixed(1)).join(", ")} degrees (the copy: -15.4, +1.4, +20.8, +40.6, +59.9); steps ${steps.map((s) => s.toFixed(1)).join(", ")} (the copy: 16.8, 19.3, 19.8, 19.3), the least over the greatest ${even.toFixed(2)} (the copy 0.85); first to last ${(lean[n - 1]! - lean[0]!).toFixed(1)} (the copy 75.3); the last card's short side over its long side ${shortOverLong.toFixed(3)} (the copy 0.689; 0.713 seen square on)`);
    const off: string[] = [];
    const m = lean[(n - 1) / 2]!;
    if (Math.abs(m - MIDDLE_LEAN) > MIDDLE_WITHIN) off.push(`the middle card leans ${m.toFixed(1)}`);
    if (!(lean[0]! < 0)) off.push(`the first card leans ${lean[0]!.toFixed(1)}, not left`);
    expect(off, "what stands off the copy's turn").toEqual([]);
  }, 120_000);
});
