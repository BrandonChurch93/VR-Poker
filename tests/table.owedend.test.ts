// CONSTRUCTED rows for the terminal condition on money owed (tests/table.owedend.ts; the lead's B9257). No night is
// played here: every row and every happening below is made up, and each case says what it is a control of.
// REACHED on real nights: tests/table.awardride.test.ts reads the same two functions on every tick.
import { describe, expect, it } from "vitest";
import { newOwedEnd, owedAtNightEnd, readOwedEnd, type OwedRow } from "./table.owedend";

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
});
