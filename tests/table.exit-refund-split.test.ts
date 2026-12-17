// SCRATCH TRIAL'S OWN PINS, NOT AN OFFER (the lead's B9740, B9768): THE SIX FULL-TABLE MILESTONES OF
// tests/table.exit-refund.test.ts, EACH PROVED AGAIN WITH ITS LEAVE ON THE TRIAL, BY THE VERY STACKS.
// Tests only. The six original cases are NOT repinned and are left as they are (red on the trial, green without
// it). This file is red without the trial by design. The night and every guard inside it are the original's
// (tests/table.exit-refund-split.fixture.ts, a copy that also gives back the ids).
//
// WHY EACH ORIGINAL CASE FAILS ON THE TRIAL (MEASURED on 7487d5beca, with and without the trial; seed 5):
// none fails on a tick (the original asserts no tick) and none on a guard of the harness (charged once, handed
// over or given back and never both, each stack taken once, every stack back one that was taken for a price given
// back, said once, dollars exact, pile whole and staying whole): every one of those passes in all six. Each fails
// only where it pins HOW MANY stacks each take of the ninth price lifts, and that follows from what lies in the
// pile after the EIGHTH price, the one paid out of the roll:
//   without the trial  the roll's five are brought out; the eighth price takes stack.You.18 and .16 from the pile;
//                      .15, .17, .19 and the loose .1 lie for the ninth. Its takes: [.15], [.17, .1], [.19] with
//                      the refused ante (.19), else [.15], [.19, .17, .1].
//   on the trial       .18 and .19 are kept for the eighth price in the dealer's hand; .15, .16, .17 are brought
//                      out and lie with the loose .1. The ninth's takes: [.16, .15], [.1], [.17] with the refused
//                      ante (.17), else [.16, .15], [.17, .1].
//   1 the keys time out, refused ante    lastPrice [1, 2, 1] -> [2, 1, 1]   the old split only
//   2 refused ante, left at once         lastPrice [1, 2]    -> [2, 1]      the old split only (paid 19, back 3 as before)
//   3 refused ante, left after the 4th   lastPrice [1, 2, 1] -> [2, 1, 1]   the old split only
//   4 left: first of four                lastPrice [1] -> [2], paid 17 -> 18, back 1 -> 2: A PRECONDITION OF THE OLD
//     SPLIT: "one stack of the four taken" does not arise here, the first take lifts two. The milestone as written
//     (at least one taken) still falls on the first take, and both come back. The state "exactly one stack taken,
//     then Leave" is held in tests/table.exit-onestack.test.ts, green with and without the trial.
//   5 left: all four                     lastPrice [1, 3]    -> [2, 2]      the old split only
//   6 left: due lapsed                   lastPrice [1, 3]    -> [2, 2]      the old split only
// No broken invariant is among them.
//
// WHAT IS PINNED HERE, EXACTLY, for each of the six: nine prices charged; eight things handed over and the ninth
// not; the eighth price is stack.You.18 and .19 (the kept); the ids of each take of the ninth price; the refused
// stack (stack.You.17) taken LAST and alone, or not taken at all when the player leaves at once; the ids that come
// back are the ninth's taken stacks, once; 40 given back; bank 40; four stacks in the pile; the takes' ticks.
// NOT HELD: the picture, another seed, a headset.
import { describe, expect, it } from "vitest";
import { dueOf, leave, ninth, type Plan, type Seen } from "./table.exit-refund-split.fixture";

const EIGHT = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => "bought." + n);
const TAKES = [4112, 4832, 5424, 6228, 7048, 7888, 8604, 9241];
const FIRST = ["stack.You.16", "stack.You.15"];
const ALL = ["stack.You.1", "stack.You.15", "stack.You.16", "stack.You.17"];
const SAME = { reached: true, spends: 9, ended: [40], pile: 4, bank: 40, bought: EIGHT, eighthIds: ["stack.You.18", "stack.You.19"], firstDrift: undefined };

const CASES: [string, Plan, Record<string, unknown>][] = [
  ["the keys time out, the refused ante taken last and alone: all four come back",
    { full: true, refusedAnte: true },
    { left: -1, refunds: [], kept: true, paid: 20, back: 4, lastPrice: [2, 1, 1], ninthIds: [FIRST, ["stack.You.1"], ["stack.You.17"]], backIds: ALL,
      refusedStack: "stack.You.17", takes: 11, takeTicks: [...TAKES, 10448, 10748, 11048], over: 11453 }],
  ["refused ante, left at once: three taken come back, the refused stack is never taken",
    { full: true, refusedAnte: true, at: () => true },
    { left: 10863, refunds: [40], kept: false, paid: 19, back: 3, lastPrice: [2, 1], ninthIds: [FIRST, ["stack.You.1"]], backIds: ["stack.You.1", "stack.You.15", "stack.You.16"],
      refusedStack: "stack.You.17", takes: 10, takeTicks: [...TAKES, 10448, 10748], over: 10863 }],
  ["refused ante, left after the fourth stack is taken: the refused stack last and alone, all four come back",
    { full: true, refusedAnte: true, at: (s: Seen) => ninth(s) === 4 },
    { left: 11315, refunds: [40], kept: false, paid: 20, back: 4, lastPrice: [2, 1, 1], ninthIds: [FIRST, ["stack.You.1"], ["stack.You.17"]], backIds: ALL,
      refusedStack: "stack.You.17", takes: 11, takeTicks: [...TAKES, 10448, 10748, 11048], over: 11315 }],
  ["left on the ninth price's first take: it lifts two, and those two come back",
    { full: true, at: (s: Seen) => ninth(s) >= 1 },
    { left: 10715, refunds: [40], kept: false, paid: 18, back: 2, lastPrice: [2], ninthIds: [FIRST], backIds: ["stack.You.15", "stack.You.16"],
      refusedStack: undefined, takes: 9, takeTicks: [...TAKES, 10448], over: 10715 }],
  ["left with all four taken: two and two, all four come back",
    { full: true, at: (s: Seen) => ninth(s) === 4 },
    { left: 11015, refunds: [40], kept: false, paid: 20, back: 4, lastPrice: [2, 2], ninthIds: [FIRST, ["stack.You.17", "stack.You.1"]], backIds: ALL,
      refusedStack: undefined, takes: 10, takeTicks: [...TAKES, 10448, 10748], over: 11015 }],
  ["left with all four taken and the price no longer named due: all four come back",
    { full: true, at: (s: Seen) => ninth(s) === 4 && dueOf(s.w) === undefined, open: (s: Seen) => ninth(s) === 4 },
    { left: 11027, refunds: [40], kept: false, paid: 20, back: 4, lastPrice: [2, 2], ninthIds: [FIRST, ["stack.You.17", "stack.You.1"]], backIds: ALL,
      refusedStack: undefined, takes: 10, takeTicks: [...TAKES, 10448, 10748], over: 11027 }],
];

describe("scratch trial: the six full-table milestones of the exit refund, by the very stacks", () => {
  it.each(CASES)("%s", (_name, plan, want) => {
    expect(leave(plan)).toEqual({ ...SAME, ...want });
  }, 120_000);
});
