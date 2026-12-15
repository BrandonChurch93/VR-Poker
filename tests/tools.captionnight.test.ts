// The caption measure over a scripted night (kit/09-QA-GAUNTLET.md, row 13; kit/07-QUALITY-BAR.md, Measures:
// "Captions over a scripted night"): tools/lib/caption-night.ts. What is held here: the reading of one tick's
// boxes, the wording of the line (it fails on a caption over a face, over the cards, outside the view, on a line
// that was never drawn, on a night that drew none), and a short real stretch of the game's own night.
import { describe, expect, it } from "vitest";
import { captionLine, emptyNight, faultsOf, measureNight, overlapDegrees, owedTick, roundReach } from "../tools/lib/caption-night";

const view = { x0: -1, y0: -0.7, x1: 1, y1: 0.7 };
const sal = { man: "Sal", rect: { x0: -0.6, y0: 0.1, x1: -0.3, y1: 0.5 } };
const vince = { man: "Vince", rect: null }; // behind the eyes: no rectangle
describe("the caption measure: one tick's boxes", () => {
  it("a caption clear of every face and of the cards, inside the view, has no fault", () => {
    expect(faultsOf(view, { x0: -0.2, y0: 0.2, x1: 0.2, y1: 0.3 }, [sal, vince], { x0: -0.2, y0: -0.6, x1: 0.2, y1: -0.4 })).toEqual([]);
  });
  it("a caption over a man's face is named with the man", () => {
    expect(faultsOf(view, { x0: -0.4, y0: 0.2, x1: 0, y1: 0.3 }, [sal, vince], null)).toEqual(["over Sal's face"]);
  });
  it("a caption over the player's cards is named", () => {
    expect(faultsOf(view, { x0: -0.2, y0: -0.5, x1: 0.2, y1: -0.3 }, [sal], { x0: -0.2, y0: -0.6, x1: 0.2, y1: -0.4 })).toEqual(["over the player's cards"]);
  });
  it("the player's cards are read card by card: the air between a card in his hand and a card on its way is not his cards", () => {
    const inHand = { x0: -0.4, y0: -0.7, x1: -0.3, y1: -0.6 };
    const onItsWay = { x0: 0.0, y0: -0.2, x1: 0.05, y1: -0.1 };
    const between = { x0: -0.25, y0: -0.5, x1: -0.05, y1: -0.3 };
    expect(faultsOf(view, between, [sal], [inHand, onItsWay, null])).toEqual([]);
    expect(faultsOf(view, { x0: -0.1, y0: -0.15, x1: 0.2, y1: -0.05 }, [sal], [inHand, onItsWay])).toEqual(["over the player's cards"]);
  });
  it("a caption that leaves the view by any edge is outside the view; one behind the eyes too", () => {
    expect(faultsOf(view, { x0: 0.8, y0: 0, x1: 1.01, y1: 0.1 }, [sal], null)).toEqual(["outside the view"]);
    expect(faultsOf(view, null, [sal], null)).toEqual(["outside the view"]);
  });
  it("how far one box is over another is the lesser side of what they share, in degrees of the view", () => {
    const t = (d: number) => Math.tan((d * Math.PI) / 180);
    const a = { x0: t(-20), y0: t(20), x1: t(10), y1: t(30) };
    const b = { x0: t(-60), y0: t(0), x1: t(-16), y1: t(40) };
    expect(overlapDegrees(a, b)).toBeCloseTo(4, 6); // 4 degrees across, 10 up: the lesser
    expect(overlapDegrees(a, { x0: t(11), y0: t(0), x1: t(20), y1: t(40) })).toBe(0);
  });
  it("boxes that only touch are not over each other", () => {
    expect(faultsOf(view, { x0: -0.3, y0: 0.2, x1: 0, y1: 0.3 }, [sal], null)).toEqual([]);
  });
});

describe("the caption measure: a face is the round of the head, not the corners of its box", () => {
  // Eyes at the middle of the room's axes with no turn: they look toward -z, x to the right, y up.
  const eyes = { eye: [0, 0, 0] as [number, number, number], q: [0, 0, 0, 1] as [number, number, number, number], fovXDegrees: 100, fovYDegrees: 70 };
  const head = { min: [-0.5, -0.5, -2.5] as [number, number, number], max: [0.5, 0.5, -1.5] as [number, number, number] };
  it("a caption whose rays pass through the middle of the head reaches it wholly", () => {
    expect(roundReach(eyes, { x0: -0.1, y0: -0.05, x1: 0.1, y1: 0.05 }, head)).toBe(0);
  });
  it("a caption beside the head: under 1 when its rays cut the round, over 1 when they pass it", () => {
    // The round is seen 0.258 wide of the middle (0.5 / sqrt(4 - 0.25)).
    expect(roundReach(eyes, { x0: 0.2, y0: -0.05, x1: 0.5, y1: 0.05 }, head)).toBeLessThan(1);
    expect(roundReach(eyes, { x0: 0.3, y0: -0.05, x1: 0.5, y1: 0.05 }, head)).toBeGreaterThan(1);
    expect(roundReach(eyes, { x0: 0.2582, y0: -0.05, x1: 0.5, y1: 0.05 }, head)).toBeCloseTo(1, 3);
  });
  it("a caption over a corner of the box, where no head is, does not reach the round", () => {
    // The box's near face is seen out to 0.333; this caption starts at 0.22 both ways: inside the box's rectangle.
    const r = roundReach(eyes, { x0: 0.22, y0: 0.22, x1: 0.4, y1: 0.4 }, head);
    expect(r).toBeCloseTo(0.594 / 0.5, 2);
  });
  it("a box that is not a cube holds a round that is not a ball", () => {
    const flat = { min: [-0.5, -0.25, -2.5] as [number, number, number], max: [0.5, 0.25, -1.5] as [number, number, number] };
    const above = { x0: -0.1, y0: 0.2, x1: 0.1, y1: 0.3 };
    expect(roundReach(eyes, above, head)).toBeLessThan(1);
    expect(roundReach(eyes, above, flat)).toBeGreaterThan(1);
  });
  it("turned eyes are followed: the same head a quarter turn to the left is reached by the same caption", () => {
    const s = Math.SQRT1_2;
    const left = { ...eyes, q: [0, s, 0, s] as [number, number, number, number] }; // a quarter turn about y: looking toward -x
    const headLeft = { min: [-2.5, -0.5, -0.5] as [number, number, number], max: [-1.5, 0.5, 0.5] as [number, number, number] };
    expect(roundReach(left, { x0: -0.1, y0: -0.05, x1: 0.1, y1: 0.05 }, headLeft)).toBe(0);
    expect(roundReach(left, { x0: 0.3, y0: -0.05, x1: 0.5, y1: 0.05 }, headLeft)).toBeGreaterThan(1);
  });
});

describe("the caption measure: the line it prints", () => {
  const good = () => ({ ...emptyNight(1987, "capture"), ended: true, ticks: 1000, onAtStart: true, linesSaid: 4, linesDrawn: 4, captionTicks: 400, drawnTicks: 400 });
  it("passes a night that ended, drew every line said, and has no caption at fault", () => {
    expect(captionLine(good()).startsWith("PASS  seed 1987, capture, silent lengths: ")).toBe(true);
    expect(captionLine({ ...good(), timed: "the list read" }).startsWith("PASS  seed 1987, capture, the list read: ")).toBe(true);
  });
  it("fails on a caption over a face, over the cards, or outside the view, and says where first", () => {
    for (const kind of ["over Sal's face", "over the player's cards", "outside the view"]) {
      const n = good();
      n.faults[kind] = { ticks: 3, first: { tick: 77, lineId: "sal.x.1" }, deepestDegrees: 3.94 };
      const line = captionLine(n);
      expect(line.startsWith("FAIL")).toBe(true);
      expect(line).toContain(`${kind} in 3 ticks (first at tick 77, sal.x.1; by at most 3.9 degrees)`);
    }
    {
      // A face's depth is how far in from the edge of the head's round toward its middle the caption reaches.
      const n = good();
      n.faults["over Vince's face"] = { ticks: 80, first: { tick: 18580, lineId: "B3.09" }, deepestDegrees: 0, deepestPart: 0.314 };
      expect(captionLine(n)).toContain("over Vince's face in 80 ticks (first at tick 18580, B3.09; at most 31% of the way in from the edge of his head's round to its middle)");
    }
  });
  it("fails when a line that was said was never drawn, when captions were off at the start, when the night did not end, when it threw", () => {
    expect(captionLine({ ...good(), linesDrawn: 3, neverDrawn: ["sal.x.2"] }).startsWith("FAIL")).toBe(true);
    expect(captionLine({ ...good(), onAtStart: false }).startsWith("FAIL")).toBe(true);
    expect(captionLine({ ...good(), ended: false }).startsWith("FAIL")).toBe(true);
    expect(captionLine({ ...good(), threw: "boom" }).startsWith("FAIL")).toBe(true);
  });
  it("names the line that was furthest out of step, and no line when none was", () => {
    const n = good();
    n.leavesEarlyTicks = 83;
    n.outOfStep.leavesEarly = { lineId: "D2.33", tick: 500 };
    expect(captionLine(n)).toContain("off at most 0 ticks after the end and 83 before it (D2.33, tick 500)");
    expect(captionLine(good())).toContain("off at most 0 ticks after the end and 0 before it");
    expect(captionLine(good())).not.toContain("(D2.33");
  });
  it("a night with no caption drawn proves nothing and fails", () => {
    expect(captionLine({ ...good(), linesSaid: 0, linesDrawn: 0, captionTicks: 0, drawnTicks: 0 }).startsWith("FAIL")).toBe(true);
  });
  it("with the capture switch, any caption in the world is the fault and none is the pass", () => {
    const off = { ...good(), switchedOff: true, onAtStart: false, linesDrawn: 0, captionTicks: 0, drawnTicks: 0 };
    expect(captionLine(off).startsWith("PASS")).toBe(true);
    expect(captionLine({ ...off, captionTicks: 5 }).startsWith("FAIL")).toBe(true);
    expect(captionLine({ ...off, linesSaid: 0 }).startsWith("FAIL")).toBe(true); // no line was said: the switch hid nothing
  });
});

describe("the caption measure: a stretch of the game's own night", () => {
  it("plays the ticks it is given by the game's own steps, with captions on at the start", () => {
    const n = measureNight(1987, { ceiling: 600 });
    // No list is read in this file: the night is Node's old one, and the measure says so.
    expect(n.timed).toBe("silent lengths");
    expect(n.threw).toBe(null);
    expect(n.ticks).toBe(600);
    expect(n.ended).toBe(false);
    expect(n.onAtStart).toBe(true);
    expect(n.drawnTicks).toBeLessThanOrEqual(n.captionTicks);
  });
  it("with the capture switch no caption is counted", () => {
    const n = measureNight(1987, { ceiling: 600, captions: false });
    expect(n.switchedOff).toBe(true);
    expect(n.captionTicks).toBe(0);
  });
});

describe("the caption measure: the tick a caption is owed from", () => {
  it("with no word times it is the tick the line starts (the silent timing)", () => {
    expect(owedTick(100, 400, null, 60)).toBe(100);
  });
  it("with word times it is the tick the line's first word starts in its voice file", () => {
    // A sneeze, then the word: the word starts 2.494 s into the file.
    expect(owedTick(37877, 38089, 2.494, 60)).toBe(37877 + 150);
    expect(owedTick(100, 400, 0, 60)).toBe(100);
  });
  it("is never after the line's end", () => {
    expect(owedTick(100, 160, 2.5, 60)).toBe(160);
  });
});
