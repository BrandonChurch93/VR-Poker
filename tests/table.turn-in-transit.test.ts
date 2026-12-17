// THE PLAYER'S OWN TURN, AND A LEAVE, WHILE THE MONEY OF A PRICE OUT OF HIS ROLL IS IN TRANSIT (the lead's B9931 and
// B9941, Dec 17, 2026). Tests only. The night, the words and the reconciliation: tests/table.turn-in-transit.fixture.ts.
// TWO KINDS OF CASE, kept apart on purpose (as in tests/table.intake.test.ts):
//   "either line"        the reconciliation with no tick of a line in it: between the debit and the house's first
//                        stack the player's one move is his own call of two, all in; the two go to the pot out of
//                        the dealer's hand on the call's tick, no stack of the roll having lain on the felt; the
//                        roll's five are the price's three and the call's two, each once; left at any tick asked,
//                        30 is given back, what the house held comes back once, no stack of the call comes back,
//                        nothing is spent or handed over after, the felt is the game's at the end.
//   "the ordinary pins"  the exact nights of the ordinary path, MEASURED on 234d2b7aa1 (7487d5beca's source). A line
//                        that pays the price another way is red here and says so; not to be repinned for it.
// MEASURED, the ordinary path, seed 2 (ticks are the tick stepped):
//   debit and break 12700 (book: he 2, pot 9); five change made in the dealer's hand 12701; his call of two, all in,
//   12802: stack.You.18 (in the hand) and .19 (in the air) are the pot's on that tick (book: he 0, pot 11), they lie
//   in the pot 12836 and 12833; .15, .16, .17 lie in his pile 13033; "take the money" 13103; TWO felt takes, 13224
//   (.17, .15) and 13524 (.16); handed over 14038; he ends the 10500 ticks with 0 by the book.
//   left 12801 (one tick before the call) and left 12802 (the call's own tick): no call, no take, nothing back; 5.
//   left 12803: the call stands; no take, nothing back (the three come to lie in his pile, never touched); 3.
//   left 13223: no take, nothing back; 3.        left 13224, 13225: the first take; .15, .17 said back 13271; 3.
//   left 13523: the first take only; .15, .17 said back 13524; 3.
//   left 13524, 13525: both takes; .15, .17, .16 said back 13569; 3.
//   The felt less what is owed is off the game's on the debit's tick, and on the Leave's own tick while the row is
//   still open (every Leave before 13524), on no other.
// NOT HELD: seed 1987 (its turn in that stretch is a fold, no money), a raise, a finger's press, a headset.
import { afterEach, describe, expect, it, vi } from "vitest";
import { forgetNoSteps } from "../src/scenes/table/handsteps";
import { rowOf, split, type Row } from "./table.intake.fixture";
import { callOf, holdsLeft, holdsTurn, played, toPotOf, type Played } from "./table.turn-in-transit.fixture";

vi.setConfig({ testTimeout: 900_000 });
const takeAway: (() => void)[] = [];
afterEach(() => { while (takeAway.length) takeAway.pop()!(); forgetNoSteps(); });

const nights = new Map<number, Played>();
const at = async (tick: number): Promise<Played> => {
  if (!nights.has(tick)) nights.set(tick, await played(takeAway, tick));
  return nights.get(tick)!;
};
const stayed = (): Promise<Played> => at(-1);

const s = (i: number): string => `stack.You.${i}`;
const T1: Row["intake"][number] = [13224, "felt", [s(17), s(15)]];
const T2: Row["intake"][number] = [13524, "felt", [s(16)]];
const B = { takeActions: [13103], changeLying: 13033, handed: null };
const PINS: Record<number, Row> = {
  [-1]: { left: null, intake: [T1, T2], backs: [], takeActions: [13103], changeLying: 13033, handed: ["bought.4", 14038], off: [12700], you: 0 },
  12801: { left: [12801, 30], intake: [], backs: [], ...B, takeActions: [], off: [12700, 12801], you: 5 },
  12802: { left: [12802, 30], intake: [], backs: [], ...B, takeActions: [], off: [12700, 12802], you: 5 },
  12803: { left: [12803, 30], intake: [], backs: [], ...B, takeActions: [], off: [12700, 12803], you: 3 },
  13223: { left: [13223, 30], intake: [], backs: [], ...B, off: [12700, 13223], you: 3 },
  13224: { left: [13224, 30], intake: [T1], backs: [[13271, [s(15), s(17)]]], ...B, off: [12700, 13224], you: 3 },
  13225: { left: [13225, 30], intake: [T1], backs: [[13271, [s(15), s(17)]]], ...B, off: [12700, 13225], you: 3 },
  13523: { left: [13523, 30], intake: [T1], backs: [[13524, [s(15), s(17)]]], ...B, off: [12700, 13523], you: 3 },
  13524: { left: [13524, 30], intake: [T1, T2], backs: [[13569, [s(15), s(17), s(16)]]], ...B, off: [12700], you: 3 },
  13525: { left: [13525, 30], intake: [T1, T2], backs: [[13569, [s(15), s(17), s(16)]]], ...B, off: [12700], you: 3 },
};
const SIDES: [string, number][] = [["one tick before", -1], ["on", 0], ["one tick after", 1]];

describe("seed 2, either line: the player's own call, and a Leave, with the money of a price out of his roll in transit", () => {
  it("the player stays and plays: his call's two go to the pot out of the dealer's hand, the price's three are the house's once", async () => {
    holdsTurn(await stayed());
  });
  it.each(SIDES)("left %s the call", async (_name, d) => {
    const tick = callOf(await stayed()) + d;
    holdsLeft(await stayed(), await at(tick), tick);
  });
  it.each(SIDES)("left %s the house's first stack of the price", async (_name, d) => {
    const tick = split((await stayed()).n) + d;
    holdsLeft(await stayed(), await at(tick), tick);
  });
});

describe("seed 2, the ordinary pins: five change, two to the pot from the hand, three off the felt in two touches", () => {
  it("the player stays and plays", async () => {
    const p = await stayed();
    expect(rowOf(p.n)).toEqual(PINS[-1]);
    expect(p.n.debit).toEqual(["clippers", 3, 12700]);
    expect(p.n.made).toEqual([15, 16, 17, 18, 19].map((i) => [s(i), 12701, "change"]));
    expect(p.t.moves.filter((m) => m[0] > 12700 && m[0] < 13224)).toEqual([[12802, "call", 2, true]]);
    expect(toPotOf(p)).toEqual([[s(18), 12802, "man", false, 12836], [s(19), 12802, "air", false, 12833]]);
    expect(p.t.book.filter((b) => b[0] >= 12700 && b[0] <= 12802)).toEqual([[12700, 2, 9], [12802, 0, 11]]);
  });
  it.each([12801, 12802, 12803])("left %i, about the call (12802)", async (tick) => {
    expect(rowOf((await at(tick)).n)).toEqual(PINS[tick]);
  });
  it.each([13223, 13224, 13225])("left %i, about the first felt take (13224)", async (tick) => {
    const p = await at(tick);
    holdsLeft(await stayed(), p, tick);
    expect(rowOf(p.n)).toEqual(PINS[tick]);
  });
  it.each([13523, 13524, 13525])("left %i, about the second felt take (13524)", async (tick) => {
    const p = await at(tick);
    holdsLeft(await stayed(), p, tick);
    expect(rowOf(p.n)).toEqual(PINS[tick]);
  });
});
