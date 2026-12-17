// SCRATCH TRIAL'S OWN PINS, NOT AN OFFER (the lead's B9890, Dec 17, 2026): WHAT THE HOUSE HOLDS FOR A PRICE KEPT OUT OF
// THE ROLL IN THE DEALER'S HAND, COUNTED ONCE BY THE TABLE'S ONE TOTAL (owed.ts owedIntakeOf), AND A LEAVE ON EITHER
// SIDE OF IT. Tests only; RED without the trial's source by design. The ordinary path's pins are in
// tests/table.intake.test.ts ("the ordinary pins") and are not repinned: they are red on the trial and say so. The
// reconciliation with no tick in it ("either line", same file) is run there on this line too.
// MEASURED on the trial (ticks are the tick stepped):
//   seed 1987: debit 7310; the three kept settled hand to hand 7533 (by "hand"; no take off the felt, no "take the
//     money"); the two lie 7641; handed over 8055.
//     left 7532: never settled; the three kept said back 7533; he has 5.
//     left 7533: settled on the Leave's own tick; said back 7534.   left 7534: settled 7533; said back 7535.
//   seed 2: debit 8039; settled 8261; the two lie 8369; handed over 9102.
//     left 8260: said back 8261, never settled; left 8261: back 8262; left 8262: back 8263; he has 6.
// THE ONE TOTAL: read before every step from the debit on (to the Leave's press), owedIntakeOf says for the fourth
// price exactly what the night's own lists say (`takes` by "felt", `settled` by "hand"), on the same tick, and
// owedIntakeStacksOf counts the price once.
import { afterEach, describe, expect, it, vi } from "vitest";
import type { World } from "../src/core/world";
import { forgetNoSteps } from "../src/scenes/table/handsteps";
import { owedIntakeOf, owedIntakeStacksOf } from "../src/scenes/table/owed";
import { holdsLeaving, holdsStaying, intakeOf, leaveOn, rowOf, split, stay, type Intake, type Row, type Seed } from "./table.intake.fixture";
import type { Night } from "./table.rollpay.fixture";

vi.setConfig({ testTimeout: 900_000 });
const takeAway: (() => void)[] = [];
afterEach(() => { while (takeAway.length) takeAway.pop()!(); forgetNoSteps(); });

type Read = { said: Intake[]; stacks: number };
const reader = (): [Read, (w: World) => void] => {
  const read: Read = { said: [], stacks: 0 };
  return [read, (w) => {
    for (const r of owedIntakeOf(w.things, w.tick - 1)) if (r.n === 4) read.said.push([r.tick, r.by, [...r.things]]);
    read.stacks += owedIntakeStacksOf(w.things, w.tick - 1);
  }];
};
const nights = new Map<string, [Night, Read]>();
const stayed = async (seed: Seed): Promise<[Night, Read]> => {
  if (!nights.has(`${seed}`)) {
    const [read, see] = reader();
    nights.set(`${seed}`, [await stay(seed, takeAway, see), read]);
  }
  return nights.get(`${seed}`)!;
};
const left = async (seed: Seed, d: number): Promise<[Night, Read]> => {
  const key = `${seed} ${d}`;
  if (!nights.has(key)) {
    const [read, see] = reader();
    nights.set(key, [await leaveOn(seed, split((await stayed(seed))[0]) + d, takeAway, see), read]);
  }
  return nights.get(key)!;
};

const KEPT = ["stack.You.17", "stack.You.18", "stack.You.19"];
const PINS: Record<Seed, { stay: Row; left: Record<string, Row> }> = {
  1987: {
    stay: { left: null, intake: [[7533, "hand", KEPT]], backs: [], takeActions: [], changeLying: 7641, handed: ["bought.4", 8055], off: [7310], you: 2 },
    left: {
      "-1": { left: [7532, 30], intake: [], backs: [[7533, KEPT]], takeActions: [], changeLying: 7641, handed: null, off: [7310, 7532], you: 5 },
      "0": { left: [7533, 30], intake: [[7533, "hand", KEPT]], backs: [[7534, KEPT]], takeActions: [], changeLying: 7641, handed: null, off: [7310], you: 5 },
      "1": { left: [7534, 30], intake: [[7533, "hand", KEPT]], backs: [[7535, KEPT]], takeActions: [], changeLying: 7641, handed: null, off: [7310], you: 5 },
    },
  },
  2: {
    stay: { left: null, intake: [[8261, "hand", KEPT]], backs: [], takeActions: [], changeLying: 8369, handed: ["bought.4", 9102], off: [8039], you: 2 },
    left: {
      "-1": { left: [8260, 30], intake: [], backs: [[8261, KEPT]], takeActions: [], changeLying: 8369, handed: null, off: [8039, 8260], you: 6 },
      "0": { left: [8261, 30], intake: [[8261, "hand", KEPT]], backs: [[8262, KEPT]], takeActions: [], changeLying: 8369, handed: null, off: [8039], you: 6 },
      "1": { left: [8262, 30], intake: [[8261, "hand", KEPT]], backs: [[8263, KEPT]], takeActions: [], changeLying: 8369, handed: null, off: [8039], you: 6 },
    },
  },
};
const SEEDS: Seed[] = [1987, 2];
const SIDES: [string, number][] = [["one tick before the split", -1], ["on the split", 0], ["one tick after the split", 1]];

describe.each(SEEDS)("scratch trial, seed %i: the price kept out of the roll is the house's once, by hand", (seed) => {
  it("the player stays: the pins, and the one total says what the night's lists say", async () => {
    const [n, read] = await stayed(seed);
    holdsStaying(n);
    expect(rowOf(n)).toEqual(PINS[seed].stay);
    expect(read.said, "owedIntakeOf, read before every step from the debit on").toEqual(intakeOf(n));
    expect(read.stacks, "owedIntakeStacksOf counts the price once").toBe(3);
  });
  it.each(SIDES)("left %s: the pins, and the one total up to the press", async (_name, d) => {
    const [n, read] = await left(seed, d);
    holdsLeaving((await stayed(seed))[0], n, d);
    expect(rowOf(n)).toEqual(PINS[seed].left[`${d}`]);
    // The reader is shown the world before each step up to the press: it has seen every tick before the Leave's.
    expect(read.said, "owedIntakeOf up to the press").toEqual(intakeOf(n).filter((t) => t[0] < n.left![0]));
    expect(read.stacks, "owedIntakeStacksOf up to the press").toBe(d > 0 ? 3 : 0);
  });
});
