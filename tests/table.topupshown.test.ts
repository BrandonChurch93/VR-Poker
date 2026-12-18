// A MAN'S TOP-UP AND HIS PAYMENT SAID ON ONE TICK: THE TABLE COUNTS BOTH ON THAT TICK (the lead's B10921, B10937 and
// B10970, Dec 17, 2026: "Prove what is drawn on both ticks ... Test an event-derived invariant"; "assert exact order,
// amounts and absence of other transitions"; "confirm where the extra 6 and 4 come from").
//
// MEASURED before (39021f5312 with the lead's patch f20c806a57ee, the engine's night of seed 22): on two ticks the
// game said man_tops_up, line_said, move for one man (Sal's raise of 6, Donnie's call of 4) and the table counted the
// top-up on that tick and the payment a tick later: his count 21 where the game had 15 and 17, the pot 6 and 4 short.
// With nothing between the two (seed 22's third top-up, both of seed 3) the table had the game's counts. With the men
// seated every stack of the top-up was hidden on both ticks and first drawn 32 to 65 ticks later, so nothing drawn
// differed; the count alone did. src/scenes/table/index.ts (`topUpThenPaid`) takes his payment past the notice.
//
// What is asked: tests/table.topupshown.judge.ts, of the game's list and counts alone, on every tick of each night.
// The same ticks with one thing put wrong: tests/table.topupshown.controls.test.ts.
import { describe, expect, it } from "vitest";
import { readTheList } from "../src/sound/testing/listread";
import { play, type Row } from "./table.topupshown.judge";

describe("a man's top-up and his payment said on one tick: the table counts both on that tick", () => {
  const SEEDS = (process.env.TOPUP_SEEDS ?? "22,3").split(",").map(Number);
  it("his money and the pot are the game's on the top-up's tick, with a notice between the two or with nothing; every other tick's counts the game's", { timeout: 600_000 }, async () => {
    await readTheList();
    const rows: Row[] = [], faults: string[] = [];
    for (const seed of SEEDS) {
      const r = play(seed);
      console.log(`TOPUPSHOWN seed ${seed}: ${r.ticks} steps${r.over ? ", the night over" : ", NOT OVER"}; top-ups ${r.rows.length}: nothing between ${r.rows.filter((x) => x.between === "nothing").length}, a notice between ${r.rows.filter((x) => x.between === "a notice").length}, other ${r.rows.filter((x) => x.between === "other").length}; faults ${r.faults.length}`);
      for (const x of r.rows) console.log(`TOPUPSHOWN: ${x.line}`);
      expect(r.over, `seed ${seed}: the night is played to its end`).toBe(true);
      rows.push(...r.rows);
      faults.push(...r.faults);
    }
    expect(faults).toEqual([]);
    // Both orders are in what was played, so neither is asked of nothing.
    expect(rows.filter((x) => x.between === "nothing").length, "top-ups with the payment next in the list").toBeGreaterThan(0);
    expect(rows.filter((x) => x.between === "a notice").length, "top-ups with a notice before the payment").toBeGreaterThan(0);
    // EXACT AND NOT NOTHING: every top-up and every payment a whole number of stacks over zero.
    expect(rows.filter((x) => !(Number.isInteger(x.n) && x.n > 0 && Number.isInteger(x.paid) && x.paid > 0)).map((x) => x.line)).toEqual([]);
  });
});
