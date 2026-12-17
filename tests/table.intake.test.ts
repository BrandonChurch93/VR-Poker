// WHAT THE HOUSE HOLDS FOR A PRICE OUT OF A ROLL, COUNTED ONCE, AND A LEAVE ON EITHER SIDE OF IT (the lead's B9890,
// Dec 17, 2026). Tests only. The night, the words and the reconciliation: tests/table.intake.fixture.ts.
// TWO KINDS OF CASE, kept apart on purpose (as in tests/table.felt-witness.test.ts):
//   "either line"        the reconciliation with no tick of a line in it: the price's stacks become the house's once,
//                        all of them after the debit and before the handover; left one tick before the split the
//                        house never holds one; left on the split or one tick after, exactly what it held comes back,
//                        once; the book gives back 30; the felt is the game's at the end.
//   "the ordinary pins"  the exact nights of the ordinary path (the roll's five are brought out and lie; three are
//                        taken off the felt in one touch), MEASURED on 7487d5beca. A line that pays the price another
//                        way is red here and says so; these numbers are not to be repinned for it.
// MEASURED, the ordinary path (ticks are the tick stepped):
//   seed 1987: debit 7310; five lie 7641; "take the money" 7711; the take 7832 (.19, .17, .15); handed over 8355.
//     left 7831: no take; nothing said back (the three lie in his pile, never touched); he has 5.
//     left 7832: the take is said on the Leave's own tick; the three said back 7882; he has 5.
//     left 7833: the same take; the three said back 7882; he has 5.
//   seed 2: debit 8039; five lie 8369; "take the money" 8439; the take 8560 (.18, .16, .15); handed over 9136.
//     left 8559: no take, nothing back; left 8560 and 8561: the three said back 8610; he has 6.
// NOT HELD: a third seed, a finger's press, a headset.
import { afterEach, describe, expect, it, vi } from "vitest";
import { forgetNoSteps } from "../src/scenes/table/handsteps";
import type { Night } from "./table.rollpay.fixture";
import { holdsLeaving, holdsStaying, leaveOn, rowOf, split, stay, type Row, type Seed } from "./table.intake.fixture";

vi.setConfig({ testTimeout: 900_000 });
const takeAway: (() => void)[] = [];
afterEach(() => { while (takeAway.length) takeAway.pop()!(); forgetNoSteps(); });

const nights = new Map<string, Night>();
const stayed = async (seed: Seed): Promise<Night> => {
  if (!nights.has(`${seed}`)) nights.set(`${seed}`, await stay(seed, takeAway));
  return nights.get(`${seed}`)!;
};
const left = async (seed: Seed, d: number): Promise<Night> => {
  const key = `${seed} ${d}`;
  if (!nights.has(key)) nights.set(key, await leaveOn(seed, split(await stayed(seed)) + d, takeAway));
  return nights.get(key)!;
};

const s = (i: number): string => `stack.You.${i}`;
const PINS: Record<Seed, { stay: Row; left: Record<string, Row> }> = {
  1987: {
    stay: { left: null, intake: [[7832, "felt", [s(19), s(17), s(15)]]], backs: [], takeActions: [7711], changeLying: 7641, handed: ["bought.4", 8355], off: [7310], you: 2 },
    left: {
      "-1": { left: [7831, 30], intake: [], backs: [], takeActions: [7711], changeLying: 7641, handed: null, off: [7310, 7831], you: 5 },
      "0": { left: [7832, 30], intake: [[7832, "felt", [s(19), s(17), s(15)]]], backs: [[7882, [s(15), s(17), s(19)]]], takeActions: [7711], changeLying: 7641, handed: null, off: [7310], you: 5 },
      "1": { left: [7833, 30], intake: [[7832, "felt", [s(19), s(17), s(15)]]], backs: [[7882, [s(15), s(17), s(19)]]], takeActions: [7711], changeLying: 7641, handed: null, off: [7310], you: 5 },
    },
  },
  2: {
    stay: { left: null, intake: [[8560, "felt", [s(18), s(16), s(15)]]], backs: [], takeActions: [8439], changeLying: 8369, handed: ["bought.4", 9136], off: [8039], you: 2 },
    left: {
      "-1": { left: [8559, 30], intake: [], backs: [], takeActions: [8439], changeLying: 8369, handed: null, off: [8039, 8559], you: 6 },
      "0": { left: [8560, 30], intake: [[8560, "felt", [s(18), s(16), s(15)]]], backs: [[8610, [s(15), s(16), s(18)]]], takeActions: [8439], changeLying: 8369, handed: null, off: [8039], you: 6 },
      "1": { left: [8561, 30], intake: [[8560, "felt", [s(18), s(16), s(15)]]], backs: [[8610, [s(15), s(16), s(18)]]], takeActions: [8439], changeLying: 8369, handed: null, off: [8039], you: 6 },
    },
  },
};
const SEEDS: Seed[] = [1987, 2];
const SIDES: [string, number][] = [["one tick before the split", -1], ["on the split", 0], ["one tick after the split", 1]];

describe.each(SEEDS)("seed %i, either line: what the house holds for a price out of a roll, counted once", (seed) => {
  it("the player stays: the price's stacks are the house's once, after the debit, before the handover", async () => {
    holdsStaying(await stayed(seed));
  });
  it.each(SIDES)("left %s", async (_name, d) => {
    holdsLeaving(await stayed(seed), await left(seed, d), d);
  });
});

describe.each(SEEDS)("seed %i, the ordinary pins: three taken off the felt in one touch", (seed) => {
  it("the player stays", async () => {
    expect(rowOf(await stayed(seed))).toEqual(PINS[seed].stay);
  });
  it.each(SIDES)("left %s", async (_name, d) => {
    expect(rowOf(await left(seed, d))).toEqual(PINS[seed].left[`${d}`]);
  });
});
