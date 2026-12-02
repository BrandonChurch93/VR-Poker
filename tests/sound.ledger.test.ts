// The ledger of paid ElevenLabs calls (kit/12-SOUND.md, section 5): the cap rule, the cut-off rule and the sums.
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain module with no types
import { COLUMNS, toCsv, parseCsv, runningTotal, openRows, mayBuy, planRow, closeRow, checkLedger, measuredPrice } from "../pipeline/sound/lib/ledger.mjs";

const entry = (id: string, planned: number, extra: Record<string, string> = {}) => ({ time_mt: "Dec 1, 2026, 11:30:00 PM MT", row_id: id, kind: "sound", model: "eleven_text_to_sound_v3", seconds_or_characters: "4", planned_credits: String(planned), note: "take 1 of 1", ...extra });

describe("the ledger of paid calls", () => {
  it("has the ten columns of the kit, in its order", () => {
    expect(COLUMNS).toHaveLength(10);
    expect(COLUMNS[0]).toBe("time_mt");
    expect(COLUMNS[6]).toBe("credits_charged");
    expect(COLUMNS[9]).toBe("note");
  });

  it("writes and reads back commas, quotes and new lines in a note", () => {
    const { rows } = planRow([], entry("fan.tick", 160, { note: 'failed call: HTTP 400, "bad", format\nsecond line' }));
    const back = parseCsv(toCsv(rows));
    expect(back).toEqual(rows);
  });

  it("refuses a file whose first line is not the ten columns", () => {
    expect(() => parseCsv("a,b,c\n1,2,3\n")).toThrow();
  });

  it("plans a row before the call and closes it after, with the running total", () => {
    let { rows, index } = planRow([], entry("fan.tick", 160));
    expect(openRows(rows)).toHaveLength(1);
    expect(runningTotal(rows)).toBe(0);
    rows = closeRow(rows, index, { charged: 160, accountRemaining: 100155, note: "charged by the API's header" });
    expect(openRows(rows)).toHaveLength(0);
    expect(rows[0].running_total).toBe("160");
    expect(rows[0].account_remaining).toBe("100155");
    expect(rows[0].note).toBe("take 1 of 1; charged by the API's header");
    const next = planRow(rows, entry("room.tone", 1200));
    rows = closeRow(next.rows, next.index, { charged: 1180, accountRemaining: 98975, note: "" });
    expect(rows[1].running_total).toBe("1340");
    expect(checkLedger(rows, 25000)).toEqual({ total: 1340, faults: [] });
  });

  it("will not close a row twice, or with a charge that is not a number", () => {
    const { rows, index } = planRow([], entry("fan.tick", 160));
    const closed = closeRow(rows, index, { charged: 0, accountRemaining: 100315, note: "failed call" });
    expect(() => closeRow(closed, index, { charged: 0, accountRemaining: 1, note: "" })).toThrow();
    expect(() => closeRow(rows, index, { charged: Number.NaN, accountRemaining: 1, note: "" })).toThrow();
    expect(() => closeRow(rows, index, { charged: -1, accountRemaining: 1, note: "" })).toThrow();
  });

  it("lets a call through only at or under the cap", () => {
    let { rows, index } = planRow([], entry("big", 24000));
    rows = closeRow(rows, index, { charged: 24000, accountRemaining: 1, note: "" });
    expect(mayBuy(rows, 1000, 25000).ok).toBe(true); // exactly the cap
    expect(mayBuy(rows, 1001, 25000).ok).toBe(false); // one over
    expect(mayBuy(rows, 1001, 25000).why).toContain("over the cap");
    expect(mayBuy(rows, 0, 25000).ok).toBe(false);
    expect(mayBuy(rows, Number.NaN, 25000).ok).toBe(false);
  });

  it("lets nothing through while a row is planned and never closed", () => {
    const { rows } = planRow([], entry("fan.tick", 160));
    const may = mayBuy(rows, 160, 25000);
    expect(may.ok).toBe(false);
    expect(may.why).toContain("never closed");
    expect(checkLedger(rows, 25000).faults.join(" ")).toContain("never closed");
  });

  it("counts a failed call that was charged, and one that was not", () => {
    let a = planRow([], entry("fan.tick", 160));
    let rows = closeRow(a.rows, a.index, { charged: 0, accountRemaining: 100315, note: "failed call: HTTP 403, the format" });
    a = planRow(rows, entry("fan.tick", 160));
    rows = closeRow(a.rows, a.index, { charged: 160, accountRemaining: 100155, note: "retry" });
    expect(runningTotal(rows)).toBe(160);
    expect(checkLedger(rows, 25000).faults).toEqual([]);
  });

  it("finds a running total that does not add up, and a total over the cap", () => {
    let a = planRow([], entry("a", 100));
    let rows = closeRow(a.rows, a.index, { charged: 100, accountRemaining: 1, note: "" });
    rows[0].running_total = "90";
    expect(checkLedger(rows, 25000).faults.join(" ")).toContain("add up to 100");
    rows[0].running_total = "100";
    expect(checkLedger(rows, 50).faults.join(" ")).toContain("over the cap");
  });

  it("measures the price from the rows that were charged, leaving failed calls out", () => {
    let a = planRow([], entry("fan.tick", 160));
    let rows = closeRow(a.rows, a.index, { charged: 0, accountRemaining: 1, note: "failed call: HTTP 403" });
    expect(measuredPrice(rows, "sound")).toBeNull();
    a = planRow(rows, entry("fan.tick", 160));
    rows = closeRow(a.rows, a.index, { charged: 200, accountRemaining: 1, note: "" });
    expect(measuredPrice(rows, "sound")).toBe(50);
    expect(measuredPrice(rows, "voice")).toBeNull();
    a = planRow(rows, entry("bottle", 277, { kind: "voice", model: "eleven_v4", seconds_or_characters: "277" }));
    rows = closeRow(a.rows, a.index, { charged: 277, accountRemaining: 1, note: "" });
    expect(measuredPrice(rows, "voice")).toBe(1);
  });
});
