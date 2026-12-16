// THE SINGLE PLAYING CARD BETWEEN THE PADS (the lead's B8045: "individual playing card, house card and ranking/help
// card must have real pick/use/release gestures, share a physically valid pinch where apt; use kit core grips").
// SINGLE_CARD_PINCH of src/hands/grips.ts: the card's near end between the thumb's pad, on its face, and the index's
// pad, on its back, in both hands; in the left hand the middle finger lies on the back too. In the right hand the
// middle finger is still one of CARD_LOOSE's three and crosses the card's near end: that is printed as a measure and
// is why the row hands.grip.single-card is still a stand-in. The clay of both tiers and both hands is read at the grip. The take, the carry and the laying down of
// one card out of the fan are held by tests/hands.pull.test.ts, hands.draw.test.ts and hands.mouse-table.test.ts.
import { describe, expect, it } from "vitest";
import { HAND_SIDES } from "../src/core/world";
import { CARD_LOOSE, SINGLE_CARD_PINCH, gripFor } from "../src/hands/grips";
import { kindOf } from "../src/scenes/table/index";
import { readCard, shapeOfKind } from "../pipeline/look/bench/hands_tools/card_fit";
import { loadClay } from "../pipeline/look/bench/hands_tools/hold_fit";

describe("the single playing card between the pads", () => {
  it("the thumb's pad is on the face and the index's on the back, both hands, both tiers; in the left hand the middle finger is on the back too and 0 points of the skin are between the faces", async () => {
    const half = kindOf("card").size[1] / 2;
    for (const side of HAND_SIDES) {
      const grip = gripFor(side, shapeOfKind("card"));
      expect(grip.name, side).toBe("pinch");
      expect(grip.curl.slice(0, 2), side).toEqual(SINGLE_CARD_PINCH.curl.slice(0, 2));
      expect(grip.curl[2], side).toBe(side === "left" ? SINGLE_CARD_PINCH.curl[2] : CARD_LOOSE[side].held);
      expect(grip.curl.slice(3), side).toEqual([CARD_LOOSE[side].held, CARD_LOOSE[side].held]);
      for (const tier of ["rough", "film"] as const) {
        const r = readCard(await loadClay(side, tier), "card", grip.thingInHand, grip.curl, grip.pinch, grip.around ?? 0);
        // (the card's own +y is its face's way: the thumb's pad is above the face, the fingers below the back)
        const thumb = r.lo["thumb pad"] - half;
        const index = -half - r.hi.index, middle = -half - r.hi.middle;
        console.log(`the single card's grip, MEASURED (${side}, ${tier}): points between the faces ${r.betweenAll}; through ${r.through.join(", ") || "none"}; thumb's pad ${(thumb * 1000).toFixed(2)} mm off the face, ${r.over["thumb pad"]} of its points over the card; index ${(index * 1000).toFixed(2)} and middle ${(middle * 1000).toFixed(2)} mm behind the back; points of the ring and the little finger over the card ${r.over.ring + r.over.little}`);
        expect(r.through.filter((f) => f !== "middle"), `${side} ${tier}`).toEqual([]);
        expect(r.over["thumb pad"], `${side} ${tier}`).toBeGreaterThan(0);
        expect(r.over.index, `${side} ${tier}`).toBeGreaterThan(0);
        if (side === "left") {
          expect(r.betweenAll, `${side} ${tier}`).toBe(0);
          expect(r.through, `${side} ${tier}`).toEqual([]);
          expect(r.over.middle, `${side} ${tier}`).toBeGreaterThan(0);
        }
        for (const v of side === "left" ? [thumb, index, middle] : [thumb, index]) {
          expect(v, `${side} ${tier}`).toBeGreaterThan(0);
          expect(v, `${side} ${tier}`).toBeLessThan(0.0015);
        }
      }
    }
  }, 120_000);
});
