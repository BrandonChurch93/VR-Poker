// A KEY PAYS FROM THE TABLE, at the port alone (the lead's B12083, Dec 18, 2026; men_builder). SYNTHETIC: the two
// questions the key branch of hands/moves.ts asks (hands/port.ts, keyPaymentAway and keyStakeAway), on the real table
// of night.first seed 1987 at the first tick all of the player's money and his keys lie at rest. One thing's `where`
// (and for a hand its `heldBy`) is set for one question and put back at once; nothing is stepped while it is set.
// It says what the questions answer for a ROLL and for the KEYS, which the played nights of men.keyfloor.test.ts do
// not reach, and that the reader's own busy rule is as it was. Red on the stock tree: the questions are not there.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { Thing, ThingPlace, World } from "../src/core/world";
import { tablePort } from "../src/hands/table-port";
import { moneyOf } from "../src/scenes/table/money";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); }, 90_000);
describe("a key pays from the table, at the port (B12083)", () => {
  it("answers for his stacks, his roll and his keys on the floor, with a man, in the air and in his hand", () => {
    const night = startNight({ preset: "night.first", seed: 1987, mode: "live", autoplay: true, byHands: true } as never);
    const e = night.engine, w = e.world as World;
    const quiet = () => { const m = moneyOf(w.things, "You"); return m.length > 0 && m.every((t) => t.where === "table" && t.heldBy === null && t.data.path !== true); };
    while (w.tick < 4000 && !(quiet() && w.things.list.some((t) => t.kind === "keys" && t.where === "table" && t.heldBy === null))) e.step(1);
    const his = moneyOf(w.things, "You");
    const stacks = his.filter((t) => t.kind === "stack").sort((a, b) => b.p[1] - a.p[1]);
    const rolls = his.filter((t) => t.kind === "roll");
    const keys = w.things.list.find((t) => t.kind === "keys") as Thing;
    const pay = (n: number) => tablePort.keyPaymentAway?.(w, n);
    const stake = () => tablePort.keyStakeAway?.(w);
    const busy = () => tablePort.playerThingsBusy(w, "money");
    const set = <T>(t: Thing, where: ThingPlace, heldBy: Thing["heldBy"], ask: () => T): T => {
      const was = [t.where, t.heldBy] as const;
      t.where = where; t.heldBy = heldBy;
      try { return ask(); } finally { t.where = was[0]; t.heldBy = was[1]; }
    };
    const L = stacks.length;
    expect(L).toBeGreaterThanOrEqual(2);
    expect(rolls.length).toBeGreaterThanOrEqual(1);
    const top = stacks[0]!, roll = rolls[0]!;
    // All of it lies: no payment is refused, with or without a roll to break.
    expect({ one: pay(1), all: pay(L), more: pay(L + 1) }).toEqual({ one: false, all: false, more: false });
    for (const where of ["floor", "man"] as const) {
      // A stack away: only a payment that must take it.
      expect(set(top, where, null, () => ({ one: pay(1), allButOne: pay(L - 1), all: pay(L), more: pay(L + 1) })), `${top.id} ${where}`).toEqual({ one: false, allButOne: false, all: true, more: true });
      // His roll away: only a payment that must break it.
      expect(set(roll, where, null, () => ({ one: pay(1), all: pay(L), more: pay(L + 1) })), `${roll.id} ${where}`).toEqual({ one: false, all: false, more: true });
      expect(set(keys, where, null, stake), `keys ${where}`).toBe(true);
    }
    // Not these questions': his money in his hand or in the air (the reader's busy rule has those), and what lies
    // on the table. THE KEYS IN THE AIR WITH NO HAND ON THEM ARE AWAY (the lead's B12119, Dec 18, 2026: "A Y shortcut
    // must NOT bet keys while they are unheld in the air (including returns), on the floor or in a man's possession.
    // Allow the keys in the player's hand or settled within reach as before"); under v2 this answer was false.
    expect({ stackHand: set(top, "hand", "right", () => pay(L)), stackAir: set(top, "air", null, () => pay(L)), rollHand: set(roll, "hand", "left", () => pay(L + 1)), rollAir: set(roll, "air", null, () => pay(L + 1)),
      keysHand: set(keys, "hand", "right", stake), keysAir: set(keys, "air", null, stake), keysTable: stake() })
      .toEqual({ stackHand: false, stackAir: false, rollHand: false, rollAir: false, keysHand: false, keysAir: true, keysTable: false });
    // The reader's own rule is as it was: the floor is not busy (a hand may go for what lies there), the air and a hand are.
    expect({ floor: set(top, "floor", null, busy), air: set(top, "air", null, busy), hand: set(top, "hand", "right", busy) }).toEqual({ floor: false, air: true, hand: true });
  }, 120_000);
});
