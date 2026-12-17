// CONSTRUCTED rows for the terminal condition on money owed (tests/table.owedend.ts; the lead's B9257). No night is
// played here: every row and every happening below is made up, and each case says what it is a control of.
// REACHED on real nights: tests/table.awardride.test.ts reads the same two functions on every tick.
import { describe, expect, it } from "vitest";
import { blockedPaymentOf, ghostAtNightEnd, newOwedEnd, owedAtNightEnd, readOwedEnd, type OwedRow, type Piece } from "./table.owedend";

const row = (n: number, spent: number, stacks = 4): OwedRow => ({ n, kind: "purchase", what: "boombox", stacks, spent });
const ANTES = [[{ kind: "hand_started" }], [{ kind: "ante_called" }], [{ kind: "ante_paid", seat: "You" }]] as const;

describe("CONSTRUCTED: no debt survives a settlement into the next ante, or an ended night (B9257)", () => {
  it("a row spent in a hand and taken before the next hand is started is no fault; nor is one spent after the settlement; nor anything before a first settlement", () => {
    const s = newOwedEnd();
    readOwedEnd(s, 90, 1, [{ kind: "hand_started" }, { kind: "ante_called" }], [row(1, 80)]);
    readOwedEnd(s, 95, 1, [{ kind: "ante_paid", seat: "You" }], [row(1, 80)]);
    readOwedEnd(s, 200, 1, [{ kind: "hand_ended" }], [row(1, 80)]);
    readOwedEnd(s, 260, 1, [], [row(1, 80)]);
    readOwedEnd(s, 300, 2, [{ kind: "hand_started" }, { kind: "ante_called" }], [row(2, 250)]);
    readOwedEnd(s, 305, 2, [{ kind: "ante_paid", seat: "You" }], [row(2, 250), row(1, 80, 0)]);
    expect(s.intoAnte).toEqual([]);
    expect([s.settlements, s.antes, s.settledAt]).toEqual([1, 6, 200]);
  });

  it("RED CONTROL: a row spent before the settlement and still owed when the next hand is started, the ante called or the player's ante paid is said, once for each", () => {
    for (const [i, said] of ANTES.entries()) {
      const s = newOwedEnd();
      readOwedEnd(s, 200, 1, [{ kind: "hand_ended" }], [row(1, 80)]);
      readOwedEnd(s, 300 + i, 2, said, [row(1, 80), row(2, 250)]);
      expect(s.intoAnte, said[0]!.kind).toEqual([`tick ${300 + i} "${said[0]!.kind}", hand 2, the hand before ended on 200: row 1 purchase "boombox" 4 stacks spent 80`]);
    }
    // Spent on the very tick of the settlement: of the hand that ended.
    const s = newOwedEnd();
    readOwedEnd(s, 200, 1, [{ kind: "hand_ended" }], [row(1, 200)]);
    readOwedEnd(s, 300, 2, [{ kind: "hand_started" }], [row(1, 200)]);
    expect(s.intoAnte.length).toBe(1);
  });

  it("another man's ante is no ante of the player's; the settlement and the next start said on one tick are read in the game's order", () => {
    const s = newOwedEnd();
    readOwedEnd(s, 200, 1, [{ kind: "hand_ended" }], [row(1, 80)]);
    readOwedEnd(s, 300, 2, [{ kind: "ante_paid", seat: "Sal" }, { kind: "money_spent" }], [row(1, 80)]);
    expect([s.intoAnte.length, s.antes]).toEqual([0, 0]);
    const t = newOwedEnd();
    readOwedEnd(t, 200, 1, [{ kind: "hand_ended" }, { kind: "hand_started" }], [row(1, 80)]);
    expect(t.intoAnte.length).toBe(1);
    const u = newOwedEnd();
    readOwedEnd(u, 200, 1, [{ kind: "hand_started" }, { kind: "hand_ended" }], [row(1, 80)]);
    expect(u.intoAnte.length).toBe(0);
  });

  it("an ended night: nothing is asked of a run that ends with the game not over; over, every row with stacks left and every stack still owed on the felt is said (RED CONTROL)", () => {
    expect(owedAtNightEnd(false, [row(1, 80)], 4)).toEqual([]);
    expect(owedAtNightEnd(true, [row(1, 80, 0)], 0)).toEqual([]);
    expect(owedAtNightEnd(true, [row(1, 80), row(2, 90, 0)], 4)).toEqual([`row 1 purchase "boombox" 4 stacks spent 80`, "4 stacks owed on the felt"]);
    expect(owedAtNightEnd(true, [], 2)).toEqual(["2 stacks owed on the felt"]);
  });

  // ---- B9348: a blocked payment is tracked apart; every other delay still fails ----
  const SPENT = 80;
  const roll = (data: Record<string, unknown>, heldBy: string | null = null, where = "table"): Piece => ({ id: "roll.You.0", kind: "roll", where, heldBy, data: { spot: "gone", ...data } });
  const stack = (i: number, data: Record<string, unknown>, where = "man"): Piece => ({ id: `stack.You.${15 + i}`, kind: "stack", where, data: { mvKind: "change_out", ...data } });
  const HELD = [roll({ handOff: SPENT + 1, handOffMissed: 150 }, "left", "hand"), ...[0, 1, 2, 3, 4].map((i) => stack(i, { brokeAt: SPENT + 1, mvHold: SPENT + 1 }))];
  const by = (list: readonly Piece[]) => (r: OwedRow) => blockedPaymentOf(list, r.spent);

  it("CONSTRUCTED: which roll blocks a payment: only the roll of the row's own spend, after its miss, in the player's hand, let go and not lying, stamped anew, or its change stamped anew and not lying", () => {
    expect(blockedPaymentOf(HELD, SPENT)).toBe("held: his left hand holds roll.You.0");
    expect(blockedPaymentOf([roll({ handOff: SPENT + 1, handOffMissed: 150 }, null, "air")], SPENT)).toBe("let go: roll.You.0 does not lie yet");
    expect(blockedPaymentOf([roll({ brokeAt: SPENT + 1, mvAgain: true, mvKind: "roll_in" })], SPENT)).toBe("returning: roll.You.0 stamped anew for the dealer's hand");
    expect(blockedPaymentOf([roll({ brokeAt: SPENT + 1, mvAgain: true, mvKind: "roll_in" }, null, "away"), stack(0, { brokeAt: SPENT + 1, mvAgain: true }), stack(1, { brokeAt: SPENT + 1, mvAgain: true, path: true }, "table")], SPENT)).toBe("change: 2 of its stacks stamped anew, in the dealer's hand or on their way");
    // NOT blocked (each a red control of the read): another spend's roll; the roll before its miss (the dealer's first reach
    // under way); the roll away and its change lying; a held roll that is not the game's broken one; no roll at all.
    expect(blockedPaymentOf(HELD, SPENT + 7)).toBeNull();
    expect(blockedPaymentOf([roll({ handOff: SPENT + 1 }, "left", "hand")], SPENT)).toBeNull();
    expect(blockedPaymentOf([roll({ brokeAt: SPENT + 1, mvAgain: true, mvKind: "roll_in" }, null, "away"), stack(0, { brokeAt: SPENT + 1, mvAgain: true }, "table")], SPENT)).toBeNull();
    expect(blockedPaymentOf([roll({}, "left", "hand")], SPENT)).toBeNull();
    expect(blockedPaymentOf([], SPENT)).toBeNull();
  });

  it("CONSTRUCTED: a row blocked by its own held roll at the next ante is listed apart, not as a debt into the ante; RED CONTROLS: the same row with the roll NOT held (an unheld delay), with another spend's roll held, and after the change has come back and lies, is a debt into the ante as before", () => {
    const blockedRun = (list: readonly Piece[], spent = SPENT) => {
      const s = newOwedEnd();
      readOwedEnd(s, 200, 1, [{ kind: "hand_ended" }], [row(1, spent, 2)], by(list));
      readOwedEnd(s, 300, 2, [{ kind: "hand_started" }, { kind: "ante_called" }], [row(1, spent, 2)], by(list));
      return s;
    };
    const held = blockedRun(HELD);
    expect(held.intoAnte).toEqual([]);
    expect(held.blockedIntoAnte).toEqual([
      `tick 300 "hand_started", hand 2, the hand before ended on 200: row 1 purchase "boombox" 2 stacks spent 80, BLOCKED held: his left hand holds roll.You.0`,
      `tick 300 "ante_called", hand 2, the hand before ended on 200: row 1 purchase "boombox" 2 stacks spent 80, BLOCKED held: his left hand holds roll.You.0`,
    ]);
    expect([...held.blockedTicks]).toEqual([[1, { from: 200, to: 300, ticks: 2, how: { held: 2 } }]]);
    // RED: an unheld delay. Nothing holds the payment back and it is still owed at the ante.
    expect(blockedRun([]).intoAnte.length).toBe(2);
    expect(blockedRun([]).blockedIntoAnte).toEqual([]);
    // RED: the dealer's first reach still under way (no miss written) is no block.
    expect(blockedRun([roll({ handOff: SPENT + 1 }, "left", "hand")]).intoAnte.length).toBe(2);
    // RED: a held roll of another spend.
    expect(blockedRun(HELD, SPENT + 7).intoAnte.length).toBe(2);
    // RED: released, returned, the change lies in his piles, and the row is still owed at the ante: lingering.
    const back = [roll({ brokeAt: SPENT + 1, mvAgain: true, mvKind: "roll_in" }, null, "away"), ...[0, 1, 2, 3, 4].map((i) => stack(i, { brokeAt: SPENT + 1, mvAgain: true }, "table"))];
    expect(blockedRun(back).intoAnte.length).toBe(2);
    // With no reader of blocks handed in, nothing is blocked (the reads of before).
    const plain = newOwedEnd();
    readOwedEnd(plain, 200, 1, [{ kind: "hand_ended" }], [row(1, SPENT, 2)]);
    readOwedEnd(plain, 300, 2, [{ kind: "hand_started" }], [row(1, SPENT, 2)]);
    expect([plain.intoAnte.length, plain.blockedIntoAnte.length]).toEqual([1, 0]);
  });

  it("CONSTRUCTED: a blocked payment stays locked: its stacks go down only by a take the table says for that row on that tick, to what the take leaves; RED CONTROLS: fewer with no take, not what the take leaves, more, and the row gone while blocked", () => {
    const run = (second: OwedRow[], takes: { n: number; left: number }[]) => {
      const s = newOwedEnd();
      readOwedEnd(s, 100, 1, [], [row(1, SPENT, 5)], by(HELD));
      readOwedEnd(s, 101, 1, [], second, by(HELD), takes);
      return s.lockedBroken;
    };
    expect(run([row(1, SPENT, 5)], [])).toEqual([]);
    expect(run([row(1, SPENT, 2)], [{ n: 1, left: 2 }])).toEqual([]);
    expect(run([row(1, SPENT, 2)], [{ n: 1, left: 2 }, { n: 2, left: 0 }])).toEqual([]);
    expect(run([row(1, SPENT, 2)], [])).toEqual([`tick 101: row 1 purchase "boombox" 2 stacks spent 80, 5 the tick before while blocked, no take said for it`]);
    expect(run([row(1, SPENT, 1)], [{ n: 1, left: 2 }])).toEqual([`tick 101: row 1 purchase "boombox" 1 stacks spent 80, 5 the tick before while blocked, the take said for it leaves 2`]);
    expect(run([row(1, SPENT, 2)], [{ n: 2, left: 2 }]).length).toBe(1);
    expect(run([row(1, SPENT, 6)], []).length).toBe(1);
    expect(run([], [])).toEqual(["tick 101: row 1 gone from the rows while blocked, 5 stacks the tick before"]);
    // Not blocked: the row may go as the table has it (the other reads judge that).
    const s = newOwedEnd();
    readOwedEnd(s, 100, 1, [], [row(1, SPENT, 5)]);
    readOwedEnd(s, 101, 1, [], [row(1, SPENT, 0)]);
    expect(s.lockedBroken).toEqual([]);
  });

  it("CONSTRUCTED: given back by the leave (B9326, B9410): a blocked row that goes with no take said is listed apart ONLY with one player_left that gave back exactly the prices of the rows that go, on that tick or the tick before; RED CONTROLS: no leave, no shop handed in, another amount, a leave that gave nothing back, two leaves, a fine among the rows, the event two ticks before; and after it a spend, a thing handed over, fewer dollars or a second leave is a fault each", () => {
    const PRICE = 50;
    const shop = (handed = 0, dollars = 80) => ({ priceOf: (what: string) => (what === "boombox" ? PRICE : what === "camera" ? 40 : NaN), handed, dollars });
    const GONE = ["tick 101: row 1 gone from the rows while blocked, 5 stacks the tick before"];
    const run = (o: { left?: { kind: string; givenBack?: number }[]; leftBefore?: { kind: string; givenBack?: number }[]; leftLong?: { kind: string; givenBack?: number }[]; rows?: OwedRow[]; withShop?: boolean }) => {
      const s = newOwedEnd();
      const sh = o.withShop === false ? undefined : shop();
      const first = o.rows ?? [row(1, SPENT, 5)];
      readOwedEnd(s, 98, 1, o.leftLong ?? [], first, by(HELD), [], sh);
      readOwedEnd(s, 99, 1, [], first, by(HELD), [], sh);
      readOwedEnd(s, 100, 1, o.leftBefore ?? [], first, by(HELD), [], sh);
      readOwedEnd(s, 101, 1, o.left ?? [], [], by(HELD), [], sh);
      return s;
    };
    const LEFT = [{ kind: "player_left", givenBack: PRICE }];
    // The event on the row's tick, and on the tick before it: given back, no lock broken.
    for (const s of [run({ left: LEFT }), run({ leftBefore: LEFT })]) {
      expect(s.lockedBroken).toEqual([]);
      expect(s.givenBack).toEqual([{ tick: 101, n: 1, what: "boombox", stacks: 5, dollars: PRICE, of: PRICE }]);
      expect(s.afterRefund).toEqual([]);
    }
    // A row taken in part before the leave: the whole price is the game's to give back; exact still.
    expect(run({ left: LEFT, rows: [row(1, SPENT, 2)] }).givenBack.map((g) => [g.stacks, g.dollars])).toEqual([[2, PRICE]]);
    // RED CONTROLS: each is the broken lock it was.
    expect(run({}).lockedBroken).toEqual(GONE);
    expect(run({ left: LEFT, withShop: false }).lockedBroken).toEqual(GONE);
    expect(run({ left: [{ kind: "player_left", givenBack: PRICE - 10 }] }).lockedBroken).toEqual(GONE);
    expect(run({ left: [{ kind: "player_left", givenBack: PRICE + 40 }] }).lockedBroken).toEqual(GONE);
    expect(run({ left: [{ kind: "player_left" }] }).lockedBroken).toEqual(GONE);
    expect(run({ left: [{ kind: "night_ended", givenBack: PRICE }] }).lockedBroken).toEqual(GONE);
    expect(run({ leftLong: LEFT }).lockedBroken).toEqual(GONE);
    expect(run({ leftLong: LEFT, left: LEFT }).lockedBroken).toEqual(GONE);
    expect(run({ left: [{ kind: "player_left", givenBack: PRICE }], rows: [{ ...row(1, SPENT, 5), kind: "fine" }] }).lockedBroken.length).toBe(1);
    for (const s of [run({}), run({ leftLong: LEFT }), run({ left: [{ kind: "player_left", givenBack: PRICE - 10 }] })]) expect(s.givenBack).toEqual([]);
    // Two rows go on the leave's tick, one blocked: the refund must be exactly both prices.
    const two = (back: number) => {
      const s = newOwedEnd();
      const blockedOne = (r: OwedRow) => (r.n === 1 ? by(HELD)(r) : null);
      const rows = [row(1, SPENT, 5), { ...row(2, SPENT + 30, 4), what: "camera" }];
      readOwedEnd(s, 100, 1, [], rows, blockedOne, [], shop());
      readOwedEnd(s, 101, 1, [{ kind: "player_left", givenBack: back }], [], blockedOne, [], shop());
      return s;
    };
    expect([two(90).givenBack.map((g) => [g.n, g.dollars, g.of]), two(90).lockedBroken]).toEqual([[[1, PRICE, 90]], []]);
    expect([two(50).givenBack, two(50).lockedBroken.length]).toEqual([[], 1]);
    // AFTER THE REFUND: a debit, a service, fewer dollars, a second leave.
    const after = (happenings: { kind: string; to?: string; what?: string; givenBack?: number }[], handed: number, dollars: number) => {
      const s = run({ left: LEFT });
      readOwedEnd(s, 102, 1, happenings, [], by(HELD), [], shop(handed, dollars));
      readOwedEnd(s, 103, 1, [], [], by(HELD), [], shop(handed, dollars));
      return s.afterRefund;
    };
    expect(after([], 0, 80)).toEqual([]);
    expect(after([], 0, 120)).toEqual([]);
    expect(after([{ kind: "money_spent", to: "house", what: "boombox" }], 0, 80)).toEqual(["tick 102: a spend to the house (boombox) after the refund of 101"]);
    expect(after([], 1, 80)).toEqual(["tick 102: a thing handed over after the refund of 101 (0 to 1)"]);
    expect(after([], 0, 30)).toEqual(["tick 102: the player's dollars 30, under the 80 of the refund's tick 101"]);
    expect(after([{ kind: "player_left", givenBack: 10 }], 0, 80)).toEqual(["tick 102: player_left said again after the refund of 101"]);
  });

  it("CONSTRUCTED: a night's end: a spent roll not away and change in the dealer's hand are said (RED CONTROL); nothing is asked of a run that ends with the game not over; a night with the roll away and the change lying is clean", () => {
    expect(ghostAtNightEnd(false, HELD)).toEqual([]);
    expect(ghostAtNightEnd(true, HELD)).toEqual(["roll.You.0: a spent roll, where hand, held by left", ...[15, 16, 17, 18, 19].map((i) => `stack.You.${i}: change in the dealer's hand`)]);
    expect(ghostAtNightEnd(true, [roll({}, null, "away"), stack(0, {}, "table"), { id: "roll.You.1", kind: "roll", where: "table", heldBy: null, data: { spot: "pile" } }])).toEqual([]);
  });
});
