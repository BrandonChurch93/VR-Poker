// TWO REAL TOUCHES ON THE FELT FOR ONE PRICE: THE WITNESSES A AND B (the lead's B9853 and B9870, Dec 17, 2026).
// The night and what is read: tests/table.felt-witness.fixture.ts. Its own checks run in every case here: the felt's
// money is the game's, no stack twice, a cue "money.price" only on a take off the felt, a play of money.handle only
// on such a take or inside the dealer's break of a roll.
// EACH WITNESS IS TWO CASES, kept apart on purpose:
//   "the witness"        what makes it a witness, with no tick in it: which price breaks the roll, that the last price
//                        is lifted off the felt in two touches and settled no other way, WHICH stacks are lifted,
//                        and how the night stands after. It is the same on any line that keeps the rules.
//   "the ordinary pins"  the exact night of the ordinary path (the roll's five are brought out and lie; the price is
//                        lifted from them), MEASURED on 7487d5beca: every tick, every stack. A line that pays a
//                        price another way is red here and says so; these numbers are not to be repinned for it.
// A  the last is the extinguisher (4): the ONE LOOSE stack (stack.You.1) and THREE of the change are lifted; the
//    player's last dollar is spent, so the night ends, after the thing lies (the last-dollar exit).
// B  the last is the clippers (3): THREE of the change are lifted, the loose stack is not; his book is 1, the night
//    goes on.
// MEASURED (7487d5beca, seed 1987): the roll is broken on 5973 for the hairspray; the dealer's "break a roll" 5976 to
// 6376, its one play of money.handle on 6096; the hairspray's one take 6496 (.18, .16).
//   A: debit 6965; takes 7160 (.15; 3 left) and 7460 (.19, .17, .1; 0 left); reach 7640; lies 7868; over 8165.
//   B: debit 6965; takes 7216 (.15; 2 left) and 7516 (.19, .17; 0 left); reach 7696; lies 7924; not over by 9000.
import { beforeAll, describe, expect, it, vi } from "vitest";
import { witness, type Price, type Witness } from "./table.felt-witness.fixture";

const CHANGE = [".15", ".16", ".17", ".18", ".19"];
const THREE: Price[] = [
  { what: "camera", stacks: 4, debit: 4011, felt: [[4132, [".14", ".12", ".10", ".8"], 0]], handed: [], reach: 4312, lies: 4540 },
  { what: "boombox", stacks: 5, debit: 4601, felt: [[4724, [".6", ".4", ".2", ".0"], 1], [5024, [".13"], 0]], handed: [], reach: 5204, lies: 5432 },
  { what: "boombox", stacks: 5, debit: 5437, felt: [[5560, [".11", ".9", ".7", ".5", ".3"], 0]], handed: [], reach: 5740, lies: 5968 },
];
const HAIRSPRAY: Price = { what: "hairspray", stacks: 2, debit: 5973, felt: [[6496, [".18", ".16"], 0]], handed: [], reach: 6676, lies: 6904 };
const ROLL = { rollBroken: [5973], breaks: [[5976, 6376]], off: [], handedWhere: [], handedIn: [] };

/** What makes either night a witness: no tick in it. */
const theWitness = (n: Witness, loose: boolean): void => {
  const last = n.prices[4]!;
  expect(n.prices.map((p) => p.what).slice(0, 4), "the four before it").toEqual(["camera", "boombox", "boombox", "hairspray"]);
  expect(n.rollBroken, "one roll is broken, for the hairspray; none for the last price").toEqual([n.prices[3]!.debit]);
  expect(n.breaks.length, "one break of the dealer's").toBe(1);
  expect(n.sound.inBreak.length, "one play of money.handle in his break: his grab of the roll").toBe(1);
  expect(last.debit, "the last price is asked after the hairspray lies").toBeGreaterThanOrEqual(n.prices[3]!.lies);
  expect(last.handed, "the last price is settled no other way than off the felt").toEqual([]);
  expect(last.felt.length, "the last price: two touches on the felt").toBe(2);
  expect(last.felt[0]![0], "two touches: two ticks").toBeLessThan(last.felt[1]![0]);
  const lifted = last.felt.flatMap((f) => f[1]);
  expect(lifted.length, "its stacks").toBe(last.stacks);
  expect(lifted.includes(".1"), "the loose stack that lay before the roll was broken").toBe(loose);
  expect(lifted.filter((id) => CHANGE.includes(id)).length, "stacks of the change").toBe(3);
  expect(n.off, "the felt's money is the game's on every tick but a debit's").toEqual([]);
};

describe("table.felt-witness A: one loose stack and three of the change are lifted in two touches; the last dollar ends the night", () => {
  vi.setConfig({ testTimeout: 900_000 });
  let n: Witness;
  beforeAll(async () => { n = await witness("extinguisher", 9000); }, 900_000);
  it("the witness: the loose one and three of the change, two touches, and the last-dollar exit after the thing lies", () => {
    theWitness(n, true);
    expect(n.end, "the player's book is 0, nothing of his lies, nothing owed either way, the house has all twenty, five things his").toEqual({ book: 0, lying: [], owed: 0, back: 0, out: 20, got: 5 });
    expect(n.over, "the night is over, after the last thing lies").toBeGreaterThan(n.prices[4]!.lies);
  });
  it("the ordinary pins: the exact night", () => {
    expect(n).toEqual({
      ...ROLL,
      prices: [...THREE, HAIRSPRAY, { what: "extinguisher", stacks: 4, debit: 6965, felt: [[7160, [".15"], 3], [7460, [".19", ".17", ".1"], 0]], handed: [], reach: 7640, lies: 7868 }],
      cues: [4132, 4724, 5024, 5560, 6496, 7160, 7460],
      sound: { onTake: [4132, 4724, 5024, 5560, 6496, 7160, 7460], inBreak: [6096], other: [] },
      over: 8165,
      end: { book: 0, lying: [], owed: 0, back: 0, out: 20, got: 5 },
    });
  });
});

describe("table.felt-witness B: three of the change are lifted in two touches, the loose stack stays his; the night goes on", () => {
  vi.setConfig({ testTimeout: 900_000 });
  let n: Witness;
  beforeAll(async () => { n = await witness("clippers", 9000); }, 900_000);
  it("the witness: three of the change, two touches, the loose stack still lies, his book 1, no exit", () => {
    theWitness(n, false);
    expect(n.end, "his book is 1 and the loose stack lies his; nothing owed either way, the house has nineteen, five things his").toEqual({ book: 1, lying: [".1"], owed: 0, back: 0, out: 19, got: 5 });
    expect(n.over, "the night is not over").toBe(-1);
  });
  it("the ordinary pins: the exact night", () => {
    expect(n).toEqual({
      ...ROLL,
      prices: [...THREE, HAIRSPRAY, { what: "clippers", stacks: 3, debit: 6965, felt: [[7216, [".15"], 2], [7516, [".19", ".17"], 0]], handed: [], reach: 7696, lies: 7924 }],
      cues: [4132, 4724, 5024, 5560, 6496, 7216, 7516],
      sound: { onTake: [4132, 4724, 5024, 5560, 6496, 7216, 7516], inBreak: [6096], other: [] },
      over: -1,
      end: { book: 1, lying: [".1"], owed: 0, back: 0, out: 19, got: 5 },
    });
  });
});
