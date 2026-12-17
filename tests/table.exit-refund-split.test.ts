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
//
// BOTH PRECONDITIONS, UNDER DISTINCT CONTROLS ON THE TRIAL (the lead's B9795: "keep both preconditions under distinct
// controls on the trial"; "can a different public contact ... reach the exactly-one exit without state edits?"):
//   THE PILE AS IT LIES    the first take lifts two (cases 1 to 6 above).
//   ONE STACK SET APART    MEASURED: yes, by a public contact and no state edit. A take lifts one column from the
//     free top nearest the dealer (src/scenes/table/owed.ts topFor, columnFrom). With the mouse the player lifts
//     that top, stack.You.16, and lets it go to the side on his own side of the line (held at once, his, on the
//     table, at rest by 10427, before the first take). The ninth's takes are then [.16], [.15], [.17, .1]:
//     7  left on the first take: EXACTLY ONE stack of the four is taken and that one comes back (paid 17, back 1,
//        the original "first of four" numbers);
//     8  left with all four taken: one, one and two, all four back.
//   THE REFUSED ANTE ON THE AIMED TOP  9: he tries to ante that same top instead of the original's stack; refused,
//     it comes home apart: the takes are [.15], [.17, .1], [.16], the original's one, two, one, the refused last.
//   WAITING for the change to settle does not reach it: READ, the split is where the three change stacks lie (which
//     column is nearest the dealer), not when the take begins; the eighth price is settled 9241 and the ninth is
//     charged 10252.
// NOT HELD: the picture, another seed, a headset.
import { describe, expect, it } from "vitest";
import { dueOf, leave, ninth, type Plan, type Seen } from "./table.exit-refund-split.fixture";

const EIGHT = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => "bought." + n);
// The takes off the felt, and (the lead's B9853) the eighth price settled hand to hand out of the roll on 9241:
// that one is no take. BEFORE on this trial it was said as a take and stood last in this list.
const TAKES = [4112, 4832, 5424, 6228, 7048, 7888, 8604];
const HANDED = [9241];
const FIRST = ["stack.You.16", "stack.You.15"];
const ALL = ["stack.You.1", "stack.You.15", "stack.You.16", "stack.You.17"];
const SAME = { reached: true, spends: 9, ended: [40], pile: 4, bank: 40, bought: EIGHT, eighthIds: ["stack.You.18", "stack.You.19"], firstDrift: undefined };

const APART = { id: "stack.You.16", from: [-326, 749, 285], to: [-350, 749, 275], held: true, owner: "You", where: "table", pastLine: false, tick: 10427 };

const CASES: [string, Plan, Record<string, unknown>][] = [
  ["the keys time out, the refused ante taken last and alone: all four come back",
    { full: true, refusedAnte: true },
    { left: -1, refunds: [], kept: true, paid: 20, back: 4, lastPrice: [2, 1, 1], ninthIds: [FIRST, ["stack.You.1"], ["stack.You.17"]], backIds: ALL,
      refusedStack: "stack.You.17", takes: 10, handedTicks: HANDED, takeTicks: [...TAKES, 10448, 10748, 11048], over: 11453, pressed: -1 }],
  ["refused ante, left at once: three taken come back, the refused stack is never taken",
    { full: true, refusedAnte: true, at: () => true },
    { left: 10863, refunds: [40], kept: false, paid: 19, back: 3, lastPrice: [2, 1], ninthIds: [FIRST, ["stack.You.1"]], backIds: ["stack.You.1", "stack.You.15", "stack.You.16"],
      refusedStack: "stack.You.17", takes: 9, handedTicks: HANDED, takeTicks: [...TAKES, 10448, 10748], over: 10863, pressed: 10753 }],
  ["refused ante, left after the fourth stack is taken: the refused stack last and alone, all four come back",
    { full: true, refusedAnte: true, at: (s: Seen) => ninth(s) === 4 },
    { left: 11315, refunds: [40], kept: false, paid: 20, back: 4, lastPrice: [2, 1, 1], ninthIds: [FIRST, ["stack.You.1"], ["stack.You.17"]], backIds: ALL,
      refusedStack: "stack.You.17", takes: 10, handedTicks: HANDED, takeTicks: [...TAKES, 10448, 10748, 11048], over: 11315, pressed: 11205 }],
  ["left on the ninth price's first take: it lifts two, and those two come back",
    { full: true, at: (s: Seen) => ninth(s) >= 1 },
    { left: 10715, refunds: [40], kept: false, paid: 18, back: 2, lastPrice: [2], ninthIds: [FIRST], backIds: ["stack.You.15", "stack.You.16"],
      refusedStack: undefined, takes: 8, handedTicks: HANDED, takeTicks: [...TAKES, 10448], over: 10715, pressed: 10605 }],
  ["left with all four taken: two and two, all four come back",
    { full: true, at: (s: Seen) => ninth(s) === 4 },
    { left: 11015, refunds: [40], kept: false, paid: 20, back: 4, lastPrice: [2, 2], ninthIds: [FIRST, ["stack.You.17", "stack.You.1"]], backIds: ALL,
      refusedStack: undefined, takes: 9, handedTicks: HANDED, takeTicks: [...TAKES, 10448, 10748], over: 11015, pressed: 10905 }],
  ["left with all four taken and the price no longer named due: all four come back",
    { full: true, at: (s: Seen) => ninth(s) === 4 && dueOf(s.w) === undefined, open: (s: Seen) => ninth(s) === 4 },
    { left: 11027, refunds: [40], kept: false, paid: 20, back: 4, lastPrice: [2, 2], ninthIds: [FIRST, ["stack.You.17", "stack.You.1"]], backIds: ALL,
      refusedStack: undefined, takes: 9, handedTicks: HANDED, takeTicks: [...TAKES, 10448, 10748], over: 11027, pressed: 10928 }],
  ["one stack set apart by the player, left on the first take: exactly one of the four is taken and comes back",
    { full: true, setApart: 0.07, at: (s: Seen) => ninth(s) >= 1 },
    { left: 10715, refunds: [40], kept: false, paid: 17, back: 1, lastPrice: [1], ninthIds: [["stack.You.16"]], backIds: ["stack.You.16"],
      refusedStack: undefined, takes: 8, handedTicks: HANDED, takeTicks: [...TAKES, 10448], over: 10715, apart: APART, pressed: 10605 }],
  ["one stack set apart by the player, left with all four taken: one, one and two, all four come back",
    { full: true, setApart: 0.07, at: (s: Seen) => ninth(s) === 4 },
    { left: 11315, refunds: [40], kept: false, paid: 20, back: 4, lastPrice: [1, 1, 2], ninthIds: [["stack.You.16"], ["stack.You.15"], ["stack.You.17", "stack.You.1"]], backIds: ALL,
      refusedStack: undefined, takes: 10, handedTicks: HANDED, takeTicks: [...TAKES, 10448, 10748, 11048], over: 11315, apart: APART, pressed: 11205 }],
  ["the refused ante is the top the dealer is aimed at; the keys time out: one, two, one, the refused last and alone",
    { full: true, refusedAnte: true, ante: "aimed" },
    { left: -1, refunds: [], kept: true, paid: 20, back: 4, lastPrice: [1, 2, 1], ninthIds: [["stack.You.15"], ["stack.You.17", "stack.You.1"], ["stack.You.16"]], backIds: ALL,
      refusedStack: "stack.You.16", takes: 10, handedTicks: HANDED, takeTicks: [...TAKES, 10448, 10748, 11048], over: 11453, pressed: -1 }],
];

describe("scratch trial: the six full-table milestones of the exit refund, by the very stacks, and the one-stack exit by a stack set apart", () => {
  it.each(CASES)("%s", (_name, plan, want) => {
    expect(leave(plan)).toEqual({ ...SAME, ...want });
  }, 120_000);
});
