// SCRATCH TRIAL (not an offer): THE WITNESSES A AND B ON THE LINE THAT KEEPS A PRICE OUT OF THE ROLL (the lead's
// B9853 and B9870, Dec 17, 2026). The night, what is read and the checks of any line: tests/table.felt-witness.fixture.ts.
// The witnesses themselves (no tick in them) are the cases "the witness" of tests/table.felt-witness.test.ts and are
// green on this line too; its cases "the ordinary pins" are RED here and stay as written: they are the ordinary
// path's night, not this one's. THESE are this line's exact nights, kept in their own file.
// WHAT DIFFERS, MEASURED (c6db7d6e8b, seed 1987), all of it from the hairspray, the one price that breaks the roll:
//   ordinary  the five lie; ONE take off the felt on 6496 (.18, .16), its cue and its play of money.handle;
//             reach 6676, lies 6904; the last price is asked on 6965.
//   here      two of the five (.18, .19) stay in the dealer's hand as the price and are settled HAND TO HAND on
//             6197, said in `owedHanded`: NO take off the felt, NO cue "money.price", NO play of money.handle for
//             it; reach 6376, lies 6604; the last price is asked on 6665 (300 ticks sooner: no take to make).
//   the same  the debit 5973 and its roll broken; the dealer's "break a roll" 5976 to 6376 and its one play of
//             money.handle on 6096 (his grab of the roll); the three prices before.
// The last price, lifted off the felt in two touches on both lines, finds other stacks lying:
//   A  ordinary 7160 (.15; 3 left), 7460 (.19, .17, .1); here 6860 (.16, .15; 2 left), 7160 (.17, .1): the loose
//      one and three of the change on both. Over 8165 / 7865, each 297 ticks after the thing lies.
//   B  ordinary 7216 (.15; 2 left), 7516 (.19, .17); here 6788 (.16, .15; 1 left), 7088 (.17).
import { beforeAll, describe, expect, it, vi } from "vitest";
import { witness, type Price, type Witness } from "./table.felt-witness.fixture";

const THREE: Price[] = [
  { what: "camera", stacks: 4, debit: 4011, felt: [[4132, [".14", ".12", ".10", ".8"], 0]], handed: [], reach: 4312, lies: 4540 },
  { what: "boombox", stacks: 5, debit: 4601, felt: [[4724, [".6", ".4", ".2", ".0"], 1], [5024, [".13"], 0]], handed: [], reach: 5204, lies: 5432 },
  { what: "boombox", stacks: 5, debit: 5437, felt: [[5560, [".11", ".9", ".7", ".5", ".3"], 0]], handed: [], reach: 5740, lies: 5968 },
];
// The price out of the roll: no take off the felt, settled hand to hand.
const HAIRSPRAY: Price = { what: "hairspray", stacks: 2, debit: 5973, felt: [], handed: [[6197, [".18", ".19"], 0]], reach: 6376, lies: 6604 };
// The two kept stacks: in the dealer's hand, then away; never on the table. Settled inside his "break a roll".
const ROLL = { rollBroken: [5973], breaks: [[5976, 6376]], off: [], handedWhere: ["man", "away"], handedIn: ["break a roll"] };

describe("table.felt-witness-keep A (trial): the hairspray hand to hand, then the loose one and three of the change in two touches; the last dollar ends the night", () => {
  vi.setConfig({ testTimeout: 900_000 });
  let n: Witness;
  beforeAll(async () => { n = await witness("extinguisher", 9000); }, 900_000);
  it("the trial's pins: the exact night; no cue and no play of money.handle on the hand-to-hand tick", () => {
    expect(n).toEqual({
      ...ROLL,
      prices: [...THREE, HAIRSPRAY, { what: "extinguisher", stacks: 4, debit: 6665, felt: [[6860, [".16", ".15"], 2], [7160, [".17", ".1"], 0]], handed: [], reach: 7340, lies: 7568 }],
      cues: [4132, 4724, 5024, 5560, 6860, 7160],
      sound: { onTake: [4132, 4724, 5024, 5560, 6860, 7160], inBreak: [6096], other: [] },
      over: 7865,
      end: { book: 0, lying: [], owed: 0, back: 0, out: 20, got: 5 },
    });
  });
});

describe("table.felt-witness-keep B (trial): the hairspray hand to hand, then three of the change in two touches, the loose stack stays his", () => {
  vi.setConfig({ testTimeout: 900_000 });
  let n: Witness;
  beforeAll(async () => { n = await witness("clippers", 9000); }, 900_000);
  it("the trial's pins: the exact night; no cue and no play of money.handle on the hand-to-hand tick", () => {
    expect(n).toEqual({
      ...ROLL,
      prices: [...THREE, HAIRSPRAY, { what: "clippers", stacks: 3, debit: 6665, felt: [[6788, [".16", ".15"], 1], [7088, [".17"], 0]], handed: [], reach: 7268, lies: 7496 }],
      cues: [4132, 4724, 5024, 5560, 6788, 7088],
      sound: { onTake: [4132, 4724, 5024, 5560, 6788, 7088], inBreak: [6096], other: [] },
      over: -1,
      end: { book: 1, lying: [".1"], owed: 0, back: 0, out: 19, got: 5 },
    });
  });
});
