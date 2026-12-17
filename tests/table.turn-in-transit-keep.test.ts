// SCRATCH TRIAL'S OWN PINS, NOT AN OFFER (the lead's B9931 and B9941, Dec 17, 2026): THE PLAYER'S OWN CALL, AND A
// LEAVE, WITH THE PRICE KEPT OUT OF HIS ROLL IN THE DEALER'S HAND. Tests only; RED without the trial's source by
// design. The ordinary path's pins are in tests/table.turn-in-transit.test.ts ("the ordinary pins") and are not
// repinned: they are red on the trial and say so. The reconciliation with no tick of a line in it ("either line",
// same file) is run there on this line too. The night and the words: tests/table.turn-in-transit.fixture.ts.
// MEASURED on the trial, seed 2 (ticks are the tick stepped):
//   debit and break 12700 (book: he 2, pot 9); two change (.15, .16) and three kept (.17, .18, .19) made in the
//   dealer's hand 12701; his call of two, all in, 12802: .15 (in the hand) and .16 (in the air) are the pot's on that
//   tick (book: he 0, pot 11), they lie in the pot 12836 and 12833; the three kept settle hand to hand 12925; no
//   stack of the price lies on the felt, no "take the money", no take off the felt; handed over 13346 (the ordinary
//   path: 14038); he ends the 10500 ticks with 0 by the book.
//   left 12801, 12802 (the call's own tick): no call; never settled; the three kept said back 12802, 12803; the two
//     change come to lie in his pile 13033; 5.
//   left 12803: the call stands; never settled; the three said back 12804; 3.
//   left 12924: never settled; said back 12925; 3.   left 12925: settled on the Leave's own tick; back 12926; 3.
//   left 12926: settled 12925; said back 12927; 3.
//   The felt less what is owed is off the game's on the debit's tick, and on the Leave's own tick while the three
//   are not settled (every Leave before 12925), on no other.
// NOT HELD: seed 1987 (its turn in that stretch is a fold), a raise, a finger's press, a headset.
import { afterEach, describe, expect, it, vi } from "vitest";
import { forgetNoSteps } from "../src/scenes/table/handsteps";
import { rowOf, type Row } from "./table.intake.fixture";
import { holdsLeft, holdsTurn, played, toPotOf, type Played } from "./table.turn-in-transit.fixture";

vi.setConfig({ testTimeout: 900_000 });
const takeAway: (() => void)[] = [];
afterEach(() => { while (takeAway.length) takeAway.pop()!(); forgetNoSteps(); });

const nights = new Map<number, Played>();
const at = async (tick: number): Promise<Played> => {
  if (!nights.has(tick)) nights.set(tick, await played(takeAway, tick));
  return nights.get(tick)!;
};

const s = (i: number): string => `stack.You.${i}`;
const KEPT = [s(17), s(18), s(19)];
const H: Row["intake"][number] = [12925, "hand", KEPT];
const B = { takeActions: [], handed: null };
const PINS: Record<number, Row> = {
  [-1]: { left: null, intake: [H], backs: [], takeActions: [], changeLying: -1, handed: ["bought.4", 13346], off: [12700], you: 0 },
  12801: { left: [12801, 30], intake: [], backs: [[12802, KEPT]], ...B, changeLying: 13033, off: [12700, 12801], you: 5 },
  12802: { left: [12802, 30], intake: [], backs: [[12803, KEPT]], ...B, changeLying: 13033, off: [12700, 12802], you: 5 },
  12803: { left: [12803, 30], intake: [], backs: [[12804, KEPT]], ...B, changeLying: -1, off: [12700, 12803], you: 3 },
  12924: { left: [12924, 30], intake: [], backs: [[12925, KEPT]], ...B, changeLying: -1, off: [12700, 12924], you: 3 },
  12925: { left: [12925, 30], intake: [H], backs: [[12926, KEPT]], ...B, changeLying: -1, off: [12700], you: 3 },
  12926: { left: [12926, 30], intake: [H], backs: [[12927, KEPT]], ...B, changeLying: -1, off: [12700], you: 3 },
};

describe("seed 2, the trial's pins: two change to the pot from the hand, three kept settled hand to hand, no felt take", () => {
  it("the player stays and plays", async () => {
    const p = await at(-1);
    holdsTurn(p);
    expect(rowOf(p.n)).toEqual(PINS[-1]);
    expect(p.n.debit).toEqual(["clippers", 3, 12700]);
    expect(p.n.made).toEqual([15, 16, 17, 18, 19].map((i) => [s(i), 12701, i < 17 ? "change" : "kept"]));
    expect(p.n.takes, "no take off the felt").toEqual([]);
    expect(p.t.moves.filter((m) => m[0] > 12700 && m[0] < 12925)).toEqual([[12802, "call", 2, true]]);
    expect(toPotOf(p)).toEqual([[s(15), 12802, "man", false, 12836], [s(16), 12802, "air", false, 12833]]);
    expect(p.t.book.filter((b) => b[0] >= 12700 && b[0] <= 12802)).toEqual([[12700, 2, 9], [12802, 0, 11]]);
    expect(p.t.rows.filter((r) => KEPT.includes(r[0]) && r[2] === "table"), "no kept stack ever lies on the felt").toEqual([]);
  });
  it.each([12801, 12802, 12803])("left %i, about the call (12802)", async (tick) => {
    const p = await at(tick);
    holdsLeft(await at(-1), p, tick);
    expect(p.n.takes, "no take off the felt").toEqual([]);
    expect(rowOf(p.n)).toEqual(PINS[tick]);
  });
  it.each([12924, 12925, 12926])("left %i, about the settling by hand (12925)", async (tick) => {
    const p = await at(tick);
    holdsLeft(await at(-1), p, tick);
    expect(p.n.takes, "no take off the felt").toEqual([]);
    expect(rowOf(p.n)).toEqual(PINS[tick]);
  });
});
