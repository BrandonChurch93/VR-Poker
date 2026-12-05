// THE REACH AND THE GIVER OF VINCE AND DONNIE (the lead's B795 (1), Dec 5, 2026), on THE PAGE'S nights: the
// sound's list is read before every night here (tests/men.reach.helpers.ts; the lead's B810 (2)).
//
// The bars, each on three whole nights (night.first, seeds 2, 1987, 3) and on Sal's B720 set (hand.whole,
// seeds 2, 5, 9), on both tiers, for every stack of theirs on an ante, a bet, a call or a raise:
//   1. at the touch the nearest pad of the drawn right hand is within 30 mm of the stack it takes;
//   2. from the touch to the let go the stack stays within 30 mm of the hold (the giver's, and the nearest
//      drawn pad);
//   3. no elbow's or wrist's joint under the felt's top inside the rail while the hand has a stack;
//   4. at the let go the stack's first step alone is no longer than its last step in the hand;
//   and with them: no stack goes more than 60 mm in a tick; none is drawn elsewhere before the touch; the
//   body draws the giver's clip, on the touch's step, at the touch.
// What is not a bar here and is printed: how far a stack goes alone; pierces at other times of a push clip
// (the clip's own pose where no stack is on its move); stacks with no steps (his action at the move was
// another: a top up).
import { describe, expect, it } from "vitest";
import { gamePresets } from "../src/capture/presets";
import { clockNumbers, config } from "../src/core/config";
import { PUSH_KINDS, PUSH_STEPS, REACH, pairOf, sharesAt } from "../src/scenes/men/reach";
import { CLIP_STEPS as DONNIE_STEPS } from "../src/scenes/donnie/built/played";
import { STEPS, handStepsOf, type HandMove } from "../src/scenes/table/handsteps";
import { moneySpots } from "../src/scenes/table/layout";
import { CLIP_STEPS as VINCE_STEPS } from "../src/scenes/vince/built/played";
import { MEN, measureNight, seatMen, sumOf, type NightMeasure, type Tier } from "./men.reach.helpers";

const clock = clockNumbers(config);
const k = Math.round(clock.tickHz / clock.puppetStepHz);

describe("the push clips' rows", () => {
  it("every push clip of both files has its touch and its let go, in order and inside the clip", () => {
    const all: Record<string, number> = { ...VINCE_STEPS, ...DONNIE_STEPS };
    const pushes = Object.keys(all).filter((n) => /\.action\.(push-a-bet|call|raise)\.\d+$/.test(n));
    expect(pushes.length).toBeGreaterThanOrEqual(18);
    for (const name of pushes) {
      const row = PUSH_STEPS[name];
      expect(row, name).toBeDefined();
      let last = -1;
      for (const [touch, letGo] of row!) {
        expect(touch, name).toBeGreaterThan(last);
        expect(letGo, name).toBeGreaterThan(touch);
        expect(letGo, name).toBeLessThan(all[name]!);
        last = letGo;
      }
    }
    for (const name of Object.keys(PUSH_STEPS)) expect(all[name], name).toBeDefined();
  });

  it("the shares: nought before the ease, whole from the first touch to the last let go, the way to the money whole at a touch and nought at a let go", () => {
    for (const [name, pairs] of Object.entries(PUSH_STEPS)) {
      const steps = { ...VINCE_STEPS, ...DONNIE_STEPS }[name]!;
      const track = { steps, pairs };
      for (const [touch, letGo] of pairs) {
        expect(sharesAt(track, touch).to, name).toBe(1);
        expect(sharesAt(track, letGo).to, name).toBe(0);
        for (let s = touch; s <= letGo; s++) expect(sharesAt(track, s).abs, name).toBe(1);
      }
      expect(sharesAt(track, Math.max(0, pairs[0]![0] - REACH.easeSteps)).abs, name).toBe(0);
    }
    expect(pairOf(0, 1, 2)).toBe(0);
    expect(pairOf(2, 4, 2)).toBe(1);
    expect(pairOf(3, 4, 1)).toBe(0);
    expect(REACH.shoveM).toBeLessThanOrEqual(STEPS.stepMostM);
    expect(REACH.shoveM).toBeGreaterThanOrEqual(STEPS.goFirstStepM);
  });
});

const hold = (tier: Tier, nights: readonly NightMeasure[], label: string, whole: boolean): void => {
  // Said first, held to after: a bar that is not kept still leaves every number in the log.
  const lines: string[] = [`${label}, ${tier}, list read: ${nights.map((n) => `seed ${n.seed} ${n.over ? "over" : "not over"} at tick ${n.endTick}`).join("; ")}`];
  const sums = MEN.map((who) => ({ who, ...sumOf(who, nights) }));
  for (const s of sums) lines.push(...s.lines);
  const inHand = nights.flatMap((n) => n.piercesInHand);
  const other = nights.flatMap((n) => n.piercesElse);
  const count = (f: (n: NightMeasure) => number): number => nights.reduce((a, n) => a + f(n), 0);
  lines.push(`pierces while the hand has a stack ${inHand.length} of ${count((n) => n.inHand)} drawings; at other times of a push clip ${other.length} of ${count((n) => n.drawings - n.inHand)}${other.length ? `: ${other.slice(0, 4).join(" | ")}` : ""}`);
  for (const who of MEN) lines.push(`${who}: drawings with a pad's point under the felt while the hand has a stack ${count((n) => n.padsUnder[who])}; the wrist's longest step in a tick through push clips ${(Math.max(...nights.map((n) => n.wristStepMostM[who])) * 1000).toFixed(1)} mm`);
  lines.push(`no steps, by the table's count: ${JSON.stringify(nights.map((n) => n.noSteps))}`);
  console.log(lines.join("\n"));

  if (whole) for (const n of nights) expect(n.over, `seed ${n.seed}`).toBe(true);
  for (const { who, sum } of sums) {
    expect(sum.seen, `${who}: stacks seen at the touch`).toBeGreaterThan(0);
    expect(sum.touchNotSeen, `${who}: a touch not seen`).toBe(0);
    expect(sum.padTouchMost * 1000, `${who}: nearest pad at the touch, mm`).toBeLessThanOrEqual(30);
    expect(sum.holdTouchMost * 1000, `${who}: the giver's hold at the touch, mm`).toBeLessThanOrEqual(STEPS.touchMostM * 1000);
    expect(sum.padMost * 1000, `${who}: nearest pad from the touch to the let go, mm`).toBeLessThanOrEqual(30);
    expect(sum.holdMost * 1000, `${who}: the giver's hold from the touch to the let go, mm`).toBeLessThanOrEqual(30);
    expect(sum.over60, `${who}: stacks with a step over 60 mm in a tick`).toBe(0);
    expect(sum.movedBefore, `${who}: stacks drawn elsewhere before the touch`).toBe(0);
    expect(sum.notAtTouchStep, `${who}: the body not on the touch's step at the touch`).toBe(0);
    expect(sum.jumps, `${who}: stacks whose first step alone is longer than their last step in the hand`).toBe(0);
    // A stack with no steps: only where his action at the move was not a push (he was topping up).
    for (const r of sum.none) expect(["top up", ""], `${who}: no steps for a ${r.kind} at tick ${r.first} of seed ${r.seed}, his action ${r.action}`).toContain(r.action);
    expect(count((n) => n.padsUnder[who]), `${who}: pads under the felt while the hand has a stack`).toBe(0);
  }
  expect(inHand, "pierces while the hand has a stack").toEqual([]);
};

describe("Vince's and Donnie's hands are at the stacks they put in the pot (B795 (1))", () => {
  for (const tier of ["rough", "film"] as const) {
    it(`${tier}: three whole nights of the page (night.first, seeds 2, 1987, 3)`, async () => {
      const seated = await seatMen(tier);
      try {
        const nights: NightMeasure[] = [];
        for (const seed of [2, 1987, 3]) nights.push(await measureNight(seated, "night.first", seed));
        hold(tier, nights, "three whole nights", true);
      } finally {
        seated.leave();
      }
    }, 900_000);

    it(`${tier}: Sal's B720 set (hand.whole, seeds 2, 5, 9), and the giver asked twice answers the same`, async () => {
      const seated = await seatMen(tier);
      try {
        const nights: NightMeasure[] = [];
        for (const seed of [2, 5, 9]) nights.push(await measureNight(seated, "hand.whole", seed, Math.round(gamePresets["hand.whole"].seconds * clock.tickHz)));
        hold(tier, nights, "hand.whole", false);
        // The giver reads the move alone: the same move asked again, and after other moves, gives the same.
        for (const who of MEN) {
          const spot = moneySpots(who).stacks[0]!.at;
          const move: HandMove = { seat: who, kind: "bet", thing: "stack.test.1", thingKind: "stack", first: 1000, nth: 0, of: 1, from: [spot[0], 0.743, spot[1]], to: [0, 0.745, 0], action: "push a bet", variant: 0, actionSince: 1000, cutAt: null };
          expect(PUSH_KINDS.has(move.kind)).toBe(true);
          const a = seated.reach[who].giver(move)!;
          const b = seated.reach[who].giver({ ...move })!;
          expect(a).not.toBeNull();
          expect(handStepsOf(move)).not.toBeNull();
          expect(a.touch).toBe(b.touch);
          expect(a.letGo).toBe(b.letGo);
          expect((a.touch - move.actionSince) % k).toBe(0);
          for (let t = a.touch; t <= a.letGo; t++) expect(a.holdAt(t)).toEqual(b.holdAt(t));
          expect(seated.reach[who].giver({ ...move, kind: "top_up" as never })).toBeNull();
          expect(seated.reach[who].giver({ ...move, seat: "Sal" })).toBeNull();
        }
      } finally {
        seated.leave();
      }
    }, 900_000);
  }
});
