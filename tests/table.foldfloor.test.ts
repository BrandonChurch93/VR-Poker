// A GIVEN-UP CARD IS DRAWN NO LOWER THAN THE LOWER OF ITS TWO ENDS (the floor of a fold; handsteps.ts, `overEnds`).
// The table's reader with a MADE-UP hold that goes under the felt's top, as Sal's left hold does in two of his
// three fold clips (MEASURED Dec 12, 2026, rough, night.first: 39.3 mm under at the deepest). No scene and no
// night is built here; this holds the reader alone, not any man's clips.
//   1. a fold: on no tick of its way is the card under the lower of where it lay and where it lands;
//      across the table (x, z) and in the part of its way it is where it is with no floor;
//   2. the same when his action is cut while the hold is under;
//   3. nothing but a fold is moved: a thing of any other kind rides at the hold, under the top too;
//   4. a fold whose hold stays over both ends is where the hold is;
//   5. the tick the card lands is the same as with no floor, and it lands where the move says.
// "With no floor" is read off the same reader with the move's kind set to "discard": the floor asks the kind alone.
import { describe, expect, it } from "vitest";
import { clockNumbers } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { landingTickOf, placeOnMove, type HandMove, type HandMoveKind, type HandSteps } from "../src/scenes/table/handsteps";

const clock = clockNumbers();
/** The felt's top, metres: the cards' places below lie 0.1 mm and 0.7 mm over it, as a card on the felt and on the pile do. */
const TOP = 0.74;
const FROM: Vec3 = [0.12, TOP + 0.0001, -0.225];
const TO: Vec3 = [-0.2, TOP + 0.0007, -0.03];
const LEAST = Math.min(FROM[1], TO[1]);
const TOUCH = 118;
const LET_GO = 146;

const aFold = (over: Partial<HandMove> = {}): HandMove => ({ seat: "Sal", kind: "fold", thing: "card.7", thingKind: "card", first: 100, nth: 0, of: 5, from: FROM, to: TO, action: "fold", variant: 2, actionSince: 102, cutAt: null, ...over });

/**
 * The made-up hold: at the touch 20 mm over the card; it carries it half the way across and goes down by `deep`
 * metres on the way, and is still under where it began when it lets go (three quarters of a half wave).
 */
const holdOf = (deep: number): HandSteps => ({
  touch: TOUCH,
  letGo: LET_GO,
  holdAt: (tick) => {
    const u = Math.min(1, Math.max(0, (tick - TOUCH) / (LET_GO - TOUCH)));
    return [FROM[0] + (TO[0] - FROM[0]) * 0.5 * u, FROM[1] + 0.02 - deep * Math.sin(Math.PI * 0.75 * u), FROM[2] + (TO[2] - FROM[2]) * 0.5 * u];
  },
});
const UNDER = holdOf(0.04);
const OVER = holdOf(-0.02);
const noFloor = (move: HandMove): HandMove => ({ ...move, kind: "discard" });

/** Every tick from two before the move's first to five after it has landed: the fold beside the same move with no floor. */
const sideBySide = (move: HandMove, steps: HandSteps): { under: number; ticks: number } => {
  const last = landingTickOf(move, steps, clock.tickHz) + 5;
  let under = 0;
  let ticks = 0;
  for (let tick = move.first - 2; tick <= last; tick++) {
    const with_ = placeOnMove(move, steps, tick, clock.tickHz);
    const without = placeOnMove(noFloor(move), steps, tick, clock.tickHz);
    expect(with_.part, `tick ${tick}: the part of its way`).toBe(without.part);
    expect(with_.p[0], `tick ${tick}: x`).toBe(without.p[0]);
    expect(with_.p[2], `tick ${tick}: z`).toBe(without.p[2]);
    expect(with_.p[1], `tick ${tick}: no lower than the lower end`).toBeGreaterThanOrEqual(LEAST);
    expect(with_.p[1], `tick ${tick}: not under the felt's top`).toBeGreaterThanOrEqual(TOP);
    expect(with_.p[1], `tick ${tick}: its height is its own, or the lower end where its own is under it`).toBe(Math.max(without.p[1], LEAST));
    if (without.p[1] < LEAST) under++;
    ticks++;
  }
  return { under, ticks };
};

describe("a given-up card is drawn no lower than the lower of its two ends (handsteps.ts, the floor of a fold)", () => {
  it("a fold whose hold goes under the top: no tick under the lower end; x, z and the part of its way as with no floor", () => {
    const { under, ticks } = sideBySide(aFold(), UNDER);
    // The made-up hold does take the card under: without that this row would hold nothing.
    expect(under, `ticks under the lower end with no floor, of ${ticks}`).toBeGreaterThan(10);
  });

  it("the same when his action is cut while the hold is under: the card goes alone from under and is not drawn under", () => {
    const cut = aFold({ cutAt: TOUCH + 12 });
    const { under } = sideBySide(cut, UNDER);
    expect(under).toBeGreaterThan(2);
    // On the tick after the cut it has left the hold, with the floor and with none.
    expect(placeOnMove(cut, UNDER, TOUCH + 13, clock.tickHz).part).toBe("goes");
  });

  it("nothing but a fold is moved: a thing of any other kind rides at the hold, under the top too", () => {
    const kinds: HandMoveKind[] = ["deal", "gather", "pot", "take_back", "ante", "bet", "call", "raise", "discard", "show", "pick_up", "lay_down", "top_up"];
    const at0 = UNDER.holdAt(TOUCH);
    for (const kind of kinds) {
      const move = aFold({ kind });
      let under = 0;
      for (let tick = TOUCH; tick <= LET_GO; tick++) {
        const hold = UNDER.holdAt(tick);
        const at = placeOnMove(move, UNDER, tick, clock.tickHz);
        expect(at.part, `${kind}, tick ${tick}`).toBe("rides");
        for (let i = 0; i < 3; i++) expect(at.p[i], `${kind}, tick ${tick}, axis ${i}`).toBeCloseTo(hold[i] + (FROM[i] - at0[i]), 12);
        if (at.p[1] < LEAST) under++;
      }
      expect(under, `${kind}: ticks it rides under the lower end`).toBeGreaterThan(10);
    }
  });

  it("a fold whose hold stays over both its ends is where the hold is: the floor moves nothing that is not under", () => {
    const move = aFold();
    const last = landingTickOf(move, OVER, clock.tickHz) + 5;
    for (let tick = move.first - 2; tick <= last; tick++) expect(placeOnMove(move, OVER, tick, clock.tickHz), `tick ${tick}`).toEqual(placeOnMove(noFloor(move), OVER, tick, clock.tickHz));
  });

  it("the tick the card lands is the same as with no floor, and it lands where the move says", () => {
    for (const move of [aFold(), aFold({ cutAt: TOUCH + 12 }), aFold({ nth: 4 })]) {
      const lands = landingTickOf(move, UNDER, clock.tickHz);
      expect(lands).toBe(landingTickOf(noFloor(move), UNDER, clock.tickHz));
      expect(placeOnMove(move, UNDER, lands, clock.tickHz)).toEqual({ p: [TO[0], TO[1], TO[2]], part: "landed" });
      expect(placeOnMove(move, UNDER, lands - 1, clock.tickHz).part).toBe("goes");
    }
  });
});
