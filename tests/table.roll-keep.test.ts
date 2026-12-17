// SCRATCH TRIAL'S OWN PINS, NOT AN OFFER (the lead's B9702, B9713, B9728, B9740): A PRICE SMALLER THAN THE ROLL, DEBITED
// ON THE ROLL'S OWN TICK, IS PAID OUT OF THE ROLL IN THE DEALER'S HAND; ONLY THE CHANGE IS BROUGHT OUT.
// Tests only, for the trial's source (money.ts breakRoll `keep`, owed.ts stepKept, index.ts "roll_broken"); RED
// without it by design: these are the NEW milestones, pinned exactly, with the reason for each difference from the
// ordinary path. The unchanged ordinary path is held in tests/table.roll-whole.test.ts; the six pinned cases of
// tests/table.exit-refund.test.ts are NOT repinned here (the lead's B9740) and are red on the trial.
//
// THE CASE: the player has his one roll (5 stacks) and no loose stack; he presses clippers (3). The game breaks
// the roll and debits 3 on one tick.
//   ORDINARY PATH (MEASURED on 88d5283055): five stacks brought out (lying 7641), then "take the money" from the
//   pile: three taken at 7832, the clippers handed over 8355. The same three dollars cross the felt twice.
//   TRIAL: three of the five are KEPT BACK in the dealer's hand for the price and two are brought out as change.
//
// THE NEW MILESTONES (ticks are the tick stepped; MEASURED on the trial on 88d5283055):
//   debited          7310: `roll_broken` and `money_spent` clippers 3, once                (as before)
//   made             7311: stack.You.15, .16 the change, in his hand; stack.You.17, .18, .19 KEPT: the player's,
//                    in the dealer's keeping, on no way, in no pile, never in the pot       (new: was five change)
//   the roll away    7532                                                                  (as before)
//   settled at rest  7533: the row's one take is said, of stack.You.17, .18, .19; he begins NO "take the money"
//                                                                    (new: was 7832 after a second action, +299)
//   change lying     7641: the two lie in the player's pile                                (as before, two not five)
//   handed over      8055                                                                  (new: was 8355, 300 sooner)
// LEFT, before and after paying:
//   on the debit (7312), the roll not yet in his hand: 30 dollars given back; the three kept stacks said back once
//   (7313) and no other; the player ends with 5. after the roll is away and the row settled (7533): the same three
//   said back once (7534). after the clippers are handed over (8056): nothing back, the player has 2.
// A BREAK ACROSS THE HAND'S END (clippers pressed 5440 ticks after t0, at the showdown): debited 9853, settled
//   10077 while the pot still lies; the pot is awarded at 10256, the tick after his break ends; handed over 10727.
// A BREAK ACROSS THE NEXT HAND'S ANTE (pressed 6180 after t0): debited 10589; the player's ante is due inside the
//   break and is paid from the change, never from a kept stack; settled 10813; handed over 11830.
// In every night: five stacks made, once; no kept stack is ever in the pot, on a way or in a pile while it is
// kept; nothing is spent or handed over after a Leave; no row is left; the felt's count of every seat and the pot
// is the game's at the end; from the debit on the felt, less what is owed, plus what is on its way back, is the
// game's on every tick but the debit's and (with the row still open) the Leave's own.
// SEED 2 (B9768; t0 = 4309), the same case, each pinned as MEASURED: debited 8039, made 8040, the roll away 8260,
// settled 8261 with no "take the money", the two lying 8369, handed over 9102 (ordinary path: 9434 for a boombox);
// the Leaves as above, the player ending with 6, or 3 after the handover.
// NOT HELD: the hand's pose while the kept stacks are in his keeping (they are not drawn), a third seed, a headset.
import { afterEach, describe, expect, it, vi } from "vitest";
import { forgetNoSteps } from "../src/scenes/table/handsteps";
import { night, type Night, type Plan } from "./table.rollpay.fixture";

vi.setConfig({ testTimeout: 900_000 });
const takeAway: (() => void)[] = [];
afterEach(() => { while (takeAway.length) takeAway.pop()!(); forgetNoSteps(); });

const KEPT = ["stack.You.17", "stack.You.18", "stack.You.19"];
const madeAt = (tick: number): Night["made"] => [15, 16, 17, 18, 19].map((i) => [`stack.You.${i}`, tick, i >= 17 ? "kept" : "change"]);
const BASE: Night = {
  debit: ["clippers", 3, 7310], rollBroken: [7310], made: madeAt(7311), rollAway: 7532, takes: [], settled: [[7533, KEPT]], takeActions: [], changeLying: 7641,
  handed: ["bought.4", 8055], potAwarded: -1, left: null, backs: [], afterLeave: [], keptBad: [], off: [7310], end: { you: 2, whole: true, rows: 0, over: false },
};

const PLANS: [string, Plan, Night][] = [
  ["the player stays: three kept for the price, two brought out, settled as the roll goes away, no second take", { item: "clippers" }, BASE],
  ["left on the debit, the roll not yet in his hand: the three kept stacks come back, once",
    { item: "clippers", leave: (s) => s.rowLeft === 3 },
    { ...BASE, takes: [], settled: [], handed: null, left: [7312, 30], backs: [[7313, KEPT]], off: [7310, 7312], end: { you: 5, whole: true, rows: 0, over: true } }],
  ["left as the roll goes away and the row is settled: the same three come back, once",
    { item: "clippers", leave: (s) => s.rollAway && s.handed === 3 },
    { ...BASE, handed: null, left: [7533, 30], backs: [[7534, KEPT]], end: { you: 5, whole: true, rows: 0, over: true } }],
  ["left after the clippers are handed over: nothing comes back",
    { item: "clippers", leave: (s) => s.handed === 4 },
    { ...BASE, left: [8056, null], end: { you: 2, whole: true, rows: 0, over: true } }],
  ["a break across the hand's end: settled while the pot lies, the pot awarded when his break ends",
    { item: "clippers", last: 5440, ticks: 7600 },
    { ...BASE, debit: ["clippers", 3, 9853], rollBroken: [9853], made: madeAt(9854), rollAway: 10076, takes: [], settled: [[10077, KEPT]], changeLying: 10185, handed: ["bought.4", 10727], potAwarded: 10256, off: [9853], end: { you: 1, whole: true, rows: 0, over: false } }],
  ["a break across the next hand's ante: the ante is paid from the change, never from a kept stack",
    { item: "clippers", last: 6180, ticks: 8400 },
    { ...BASE, debit: ["clippers", 3, 10589], rollBroken: [10589], made: madeAt(10590), rollAway: 10812, takes: [], settled: [[10813, KEPT]], changeLying: 10921, handed: ["bought.4", 11830], off: [10589], end: { you: 1, whole: true, rows: 0, over: false } }],
];

const BASE2: Night = {
  ...BASE, debit: ["clippers", 3, 8039], rollBroken: [8039], made: madeAt(8040), rollAway: 8260, takes: [], settled: [[8261, KEPT]], changeLying: 8369,
  handed: ["bought.4", 9102], off: [8039], end: { you: 3, whole: true, rows: 0, over: false },
};
PLANS.push(
  ["seed 2, the player stays: three kept, two brought out, settled as the roll goes away, no second take", { item: "clippers", seed: 2 }, BASE2],
  ["seed 2, left on the debit: the three kept stacks come back, once",
    { item: "clippers", seed: 2, leave: (s) => s.rowLeft === 3 },
    { ...BASE2, takes: [], settled: [], handed: null, left: [8041, 30], backs: [[8042, KEPT]], off: [8039, 8041], end: { you: 6, whole: true, rows: 0, over: true } }],
  ["seed 2, left as the roll goes away and the row is settled: the same three come back, once",
    { item: "clippers", seed: 2, leave: (s) => s.rollAway && s.handed === 3 },
    { ...BASE2, handed: null, left: [8261, 30], backs: [[8262, KEPT]], end: { you: 6, whole: true, rows: 0, over: true } }],
  ["seed 2, left after the clippers are handed over: nothing comes back",
    { item: "clippers", seed: 2, ticks: 6200, leave: (s) => s.handed === 4 },
    { ...BASE2, left: [9103, null], end: { you: 3, whole: true, rows: 0, over: true } }],
);

describe("scratch trial: a price smaller than the roll is paid out of the roll in the dealer's hand", () => {
  it.each(PLANS)("%s", async (_name, plan, want) => {
    expect(await night(plan, takeAway)).toEqual(want);
  });
});
