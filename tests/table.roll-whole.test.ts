// A PRICE OF THE ROLL'S WHOLE WORTH, NO CHANGE: THE ORDINARY PATH, WITH THE DEALER'S HAND (the lead's B9728, Dec 16,
// 2026, 10:13 PM MT: "keep a whole roll with no change on the ordinary path ... keep an explicit no-change control
// with a hand"; B9740: "before/after paying tests on the two routes").
// Tests only: no source is changed for it. The night is tests/table.rollpay.fixture.ts's.
//
// THE CASE: the player has spent his loose stacks and has his one roll (5 stacks). He presses a boombox (5). The
// game breaks the roll and debits the price on one tick (7310). Nothing of the roll is left over, so no stack is
// change for the player to keep: all five are brought out to his pile and the dealer takes the price from there,
// as he takes any price.
//
// THE MILESTONES, each pinned as MEASURED on 88d5283055 (ticks are the tick stepped):
//   debited          7310: `roll_broken` and `money_spent` boombox 5, once
//   brought out      7311: stack.You.15 to .19 made, five, all as change in the dealer's hand; none is kept back
//   the roll away    7532 (his hand has taken it in)
//   lying            7641: the five lie in the player's pile
//   taken            he begins "take the money" at 7711; 7832 three (stack.You.19, .17, .15), 8132 two (.18, .16)
//   handed over      8716
// LEFT, before and after paying: debited and nothing taken (7312): 50 dollars given back, no stack said back, the
// five lie his; three of five taken (7833): those three said back once at 7882; all five taken, not handed over
// (8133): the five said back once at 8180; handed over (8717): nothing given back, the player has 0.
// In every night: no stack is made twice, nothing is spent or handed over after a Leave, no row is left, the
// felt's count of every seat and of the pot is the game's at the end, and from the debit on the felt, less what
// is owed, plus what is on its way back, is the game's on every tick but the debit's and (with a row still open)
// the Leave's own.
// SEED 2 (the lead's B9768 "check ... seed 2"; t0 = 4309), the same case, each pinned as MEASURED: debited 8039, five
// brought out 8040, the roll away 8260, lying 8369, "take the money" begun 8439, three taken 8560 (stack.You.18,
// .16, .15), two 8860 (.19, .17), handed over 9434; the Leaves as above, the player ending with 6 (1 if he stays).
// NOT HELD: the picture (no frame is drawn), a third seed, a headset.
import { afterEach, describe, expect, it, vi } from "vitest";
import { forgetNoSteps } from "../src/scenes/table/handsteps";
import { night, type Night, type Plan } from "./table.rollpay.fixture";

vi.setConfig({ testTimeout: 900_000 });
const takeAway: (() => void)[] = [];
afterEach(() => { while (takeAway.length) takeAway.pop()!(); forgetNoSteps(); });

const FIVE: Night["made"] = [15, 16, 17, 18, 19].map((i) => [`stack.You.${i}`, 7311, "change"]);
const FIRST: [number, string[]] = [7832, ["stack.You.19", "stack.You.17", "stack.You.15"]];
const SECOND: [number, string[]] = [8132, ["stack.You.18", "stack.You.16"]];
const BASE: Night = {
  debit: ["boombox", 5, 7310], rollBroken: [7310], made: FIVE, rollAway: 7532, takes: [FIRST, SECOND], settled: [], takeActions: [7711], changeLying: 7641,
  handed: ["bought.4", 8716], potAwarded: -1, left: null, backs: [], afterLeave: [], keptBad: [], off: [7310], end: { you: 0, whole: true, rows: 0, over: false },
};

const PLANS: [string, Plan, Night][] = [
  ["the player stays: five brought out, three and two taken, the boombox handed over", { item: "boombox" }, BASE],
  ["left on the debit, nothing taken: the price given back, no stack said back, the five lie his",
    { item: "boombox", leave: (s) => s.rowLeft === 5 },
    { ...BASE, takes: [], takeActions: [], handed: null, left: [7312, 50], off: [7310, 7312], end: { you: 5, whole: true, rows: 0, over: true } }],
  ["left with three of five taken: those three come back, once",
    { item: "boombox", leave: (s) => s.rowLeft === 2 },
    { ...BASE, takes: [FIRST], handed: null, left: [7833, 50], backs: [[7882, ["stack.You.15", "stack.You.17", "stack.You.19"]]], off: [7310, 7833], end: { you: 5, whole: true, rows: 0, over: true } }],
  ["left with all five taken and the boombox not handed over: the five come back, once",
    { item: "boombox", leave: (s) => s.taken === 5 && s.handed === 3 },
    { ...BASE, handed: null, left: [8133, 50], backs: [[8180, ["stack.You.15", "stack.You.17", "stack.You.19", "stack.You.16", "stack.You.18"]]], end: { you: 5, whole: true, rows: 0, over: true } }],
  ["left after the boombox is handed over: nothing comes back",
    { item: "boombox", leave: (s) => s.handed === 4 },
    { ...BASE, left: [8717, null], end: { you: 0, whole: true, rows: 0, over: true } }],
];

const FIVE2: Night["made"] = [15, 16, 17, 18, 19].map((i) => [`stack.You.${i}`, 8040, "change"]);
const FIRST2: [number, string[]] = [8560, ["stack.You.18", "stack.You.16", "stack.You.15"]];
const SECOND2: [number, string[]] = [8860, ["stack.You.19", "stack.You.17"]];
const BASE2: Night = {
  debit: ["boombox", 5, 8039], rollBroken: [8039], made: FIVE2, rollAway: 8260, takes: [FIRST2, SECOND2], settled: [], takeActions: [8439], changeLying: 8369,
  handed: ["bought.4", 9434], potAwarded: -1, left: null, backs: [], afterLeave: [], keptBad: [], off: [8039], end: { you: 1, whole: true, rows: 0, over: false },
};
PLANS.push(
  ["seed 2, the player stays: five brought out, three and two taken, the boombox handed over", { item: "boombox", seed: 2 }, BASE2],
  ["seed 2, left on the debit, nothing taken: the price given back, no stack said back",
    { item: "boombox", seed: 2, leave: (s) => s.rowLeft === 5 },
    { ...BASE2, takes: [], takeActions: [], handed: null, left: [8041, 50], off: [8039, 8041], end: { you: 6, whole: true, rows: 0, over: true } }],
  ["seed 2, left with three of five taken: those three come back, once",
    { item: "boombox", seed: 2, leave: (s) => s.rowLeft === 2 },
    { ...BASE2, takes: [FIRST2], handed: null, left: [8561, 50], backs: [[8610, ["stack.You.15", "stack.You.16", "stack.You.18"]]], off: [8039, 8561], end: { you: 6, whole: true, rows: 0, over: true } }],
  ["seed 2, left with all five taken and the boombox not handed over: the five come back, once",
    { item: "boombox", seed: 2, leave: (s) => s.taken === 5 && s.handed === 3 },
    { ...BASE2, handed: null, left: [8861, 50], backs: [[8908, ["stack.You.15", "stack.You.16", "stack.You.18", "stack.You.17", "stack.You.19"]]], end: { you: 6, whole: true, rows: 0, over: true } }],
);

describe("a price of the roll's whole worth: the ordinary path with the dealer's hand, no stack kept back", () => {
  it.each(PLANS)("%s", async (_name, plan, want) => {
    expect(await night(plan, takeAway)).toEqual(want);
  });
});
