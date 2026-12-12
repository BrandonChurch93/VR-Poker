// A THING THAT BEGINS IN THE HAND (the lead's B6717 (4)): the seam's word `inHand` in HandSteps, read by the
// table's reader under a MADE-UP giver. No scene is built here and no man's clip is read; the men's scene
// tests its own giver.
//
// The world makes a top-up's stack at a stand-in point by the man (money.ts, bringStacks), far from his
// hand. A giver that says `inHand` says the thing is IN his hold from the touch: the reader then draws it AT
// the hold on every tick to the let go, and does not carry into the hold how far off the thing lay.
// Without the word the reader reads as it always did: the thing rides as far off the hold as it lay at
// the touch.
//
// The numbers of the made-up hold are of the size of a man's top-up (a wrist 243 mm from the stand-in
// point, whole steps of 4 ticks under 50 mm, the touch 24 and the let go 64 ticks in); they are made up.
import { afterEach, describe, expect, it } from "vitest";
import { clockNumbers } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { STEPS, forgetNoSteps, handStepsOf, landingTickOf, placeOnMove, registerHandSteps, type HandMove, type StepsGiver } from "../src/scenes/table/handsteps";

const clock = clockNumbers();
const far = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

/** Where the world made the stack (a stand-in point by the man), and the pile place it lands on. */
const MADE_AT: Vec3 = [-0.499, 0.94, 0];
const LANDS_AT: Vec3 = [-0.4, 0.749, 0.1];
/** The made-up hold: it stands by the pocket, then goes to over the pile on whole steps of 4 ticks. */
const POCKET: Vec3 = [-0.72893, 0.89, -0.06151];
const OVER_PILE: Vec3 = [-0.48024, 0.8139, 0.0591];
const TOUCH_IN = 24;
const LET_GO_IN = 64;
const STEP_TICKS = 4;
const STANDS_STEPS = 4;
const holdOn = (ticksIn: number): Vec3 => {
  const step = Math.floor(Math.min(LET_GO_IN - TOUCH_IN, Math.max(0, ticksIn)) / STEP_TICKS);
  const goes = (LET_GO_IN - TOUCH_IN) / STEP_TICKS - STANDS_STEPS;
  const u = Math.min(1, Math.max(0, (step - STANDS_STEPS) / goes));
  return [POCKET[0] + (OVER_PILE[0] - POCKET[0]) * u, POCKET[1] + (OVER_PILE[1] - POCKET[1]) * u, POCKET[2] + (OVER_PILE[2] - POCKET[2]) * u];
};
/** The made-up giver of a top-up: with the word, or without it. */
const giverOf =
  (inHand: boolean): StepsGiver =>
  (move) => {
    if (move.kind !== "top_up") return null;
    const touch = move.first + TOUCH_IN;
    const steps = { touch, letGo: move.first + LET_GO_IN, holdAt: (tick: number): Vec3 => holdOn(tick - touch) };
    if (!inHand) return steps;
    const said = { ...steps, inHand: true as const };
    return said;
  };

const takeAway: (() => void)[] = [];
afterEach(() => {
  while (takeAway.length) takeAway.pop()!();
  forgetNoSteps();
});

const aTopUp = (over: Partial<HandMove> = {}): HandMove => ({ seat: "Vince", kind: "top_up", thing: "stack.Vince.24", thingKind: "stack", first: 1000, nth: 4, of: 20, from: MADE_AT, to: LANDS_AT, action: "top up", variant: 1, actionSince: 1000, cutAt: null, ...over });

describe("a thing that begins in the hand: the word inHand (handsteps.ts)", () => {
  it("with the word the stack is at the hold from the touch to the let go, goes on from it and lands; without it the reader reads as before", () => {
    // The made-up hold itself: far from where the world made the stack, and no step of its own over 50 mm.
    const offAtTouch = far(MADE_AT, holdOn(0));
    let holdStepMost = 0;
    for (let n = 1; n <= LET_GO_IN - TOUCH_IN; n++) holdStepMost = Math.max(holdStepMost, far(holdOn(n), holdOn(n - 1)));
    expect(offAtTouch, "the made-up hold is far from the stand-in point at the touch").toBeGreaterThan(0.2);
    expect(holdStepMost, "the made-up hold's own largest step").toBeLessThan(0.05);

    // a. The reader takes the answer.
    takeAway.push(registerHandSteps("Vince", giverOf(true)));
    const move = aTopUp();
    const steps = handStepsOf(move);
    expect(steps, "the reader takes an answer that says inHand").not.toBeNull();
    if (!steps) return;
    expect(steps.touch).toBe(move.first + TOUCH_IN);
    expect(steps.letGo).toBe(move.first + LET_GO_IN);
    expect(placeOnMove(move, steps, steps.touch - 1, clock.tickHz).part, "before the touch").toBe("stands");

    // b. From the touch to the let go the stack is AT the hold.
    let offMost = 0;
    for (let tick = steps.touch; tick <= steps.letGo; tick++) {
      const at = placeOnMove(move, steps, tick, clock.tickHz);
      expect(at.part, `tick ${tick}`).toBe("rides");
      offMost = Math.max(offMost, far(at.p, steps.holdAt(tick)));
    }
    console.log(`MEASURED the word inHand, a made-up top-up: the hold ${(offAtTouch * 1000).toFixed(1)} mm from where the world made the stack at the touch; its own largest step ${(holdStepMost * 1000).toFixed(1)} mm; from the touch to the let go the stack is ${(offMost * 1000).toFixed(1)} mm off the hold at the most`);
    expect(offMost, "the stack off the hold between the touch and the let go, metres").toBeLessThan(1e-9);

    // c. After the let go it goes from the hold's place to its landing place and lands on the tick the reader says.
    const lands = landingTickOf(move, steps, clock.tickHz);
    const leftAt = placeOnMove(move, steps, steps.letGo, clock.tickHz).p;
    const firstStep = far(placeOnMove(move, steps, steps.letGo + 1, clock.tickHz).p, leftAt);
    expect(far(leftAt, steps.holdAt(steps.letGo)), "it leaves from the hold's place").toBeLessThan(1e-9);
    expect(firstStep, "its first step after the let go").toBeLessThanOrEqual(STEPS.goFirstStepM + 1e-9);
    expect(lands).toBeGreaterThan(steps.letGo);
    expect(placeOnMove(move, steps, lands - 1, clock.tickHz).part).toBe("goes");
    expect(placeOnMove(move, steps, lands, clock.tickHz)).toEqual({ p: LANDS_AT, part: "landed" });

    // d. From the touch to the tick after the landing no step is over 60 mm.
    let stepMost = 0;
    let was = placeOnMove(move, steps, steps.touch, clock.tickHz).p;
    for (let tick = steps.touch + 1; tick <= lands + 1; tick++) {
      const now = placeOnMove(move, steps, tick, clock.tickHz).p;
      stepMost = Math.max(stepMost, far(now, was));
      was = now;
    }
    console.log(`MEASURED the word inHand, a made-up top-up: first step after the let go ${(firstStep * 1000).toFixed(1)} mm; it lands ${lands - move.first} ticks after the move's first tick (${lands - steps.letGo} after the let go); largest step from the touch to the tick after the landing ${(stepMost * 1000).toFixed(1)} mm`);
    expect(stepMost, "the largest step from the touch to the tick after the landing").toBeLessThanOrEqual(STEPS.stepMostM);

    // e. The same giver without the word: the stack rides as far off the hold as it lay at the touch (the reading as it was).
    takeAway.pop()!();
    takeAway.push(registerHandSteps("Vince", giverOf(false)));
    const plain = handStepsOf(move);
    expect(plain).not.toBeNull();
    if (!plain) return;
    const lay = sub(MADE_AT, plain.holdAt(plain.touch));
    for (let tick = plain.touch; tick <= plain.letGo; tick++) expect(far(sub(placeOnMove(move, plain, tick, clock.tickHz).p, plain.holdAt(tick)), lay), `without the word, tick ${tick}`).toBeLessThan(1e-9);
  });
});
