import { describe, expect, it } from "vitest";
// @ts-expect-error plain build helpers
import { creditLine, remainingPhases } from "../tools/lib/status-lines.mjs";
// @ts-expect-error plain ledger helper
import { toCsv } from "../pipeline/sound/lib/ledger.mjs";

describe("the delivered status", () => {
  const row = { time_mt: "Dec 1, 2026, 8:00 PM MT", row_id: "test", planned_credits: "50", credits_charged: "40", running_total: "40", note: 'Two, "words"\ncontinued' };
  it("counts actual charges, not plans, with quoted timestamps and multiline notes", () => {
    const csv = toCsv([row, { ...row, credits_charged: "20", running_total: "60" }]);
    expect(creditLine(csv, 55)).toBe("ElevenLabs credits spent: 60 of 55 explicitly authorized; 5 over.");
    expect(creditLine(csv, 100)).toContain("60 of 100 explicitly authorized; 0 over.");
  });
  it("does not invent zero spend for missing, malformed, unclosed or unreconciled records", () => {
    for (const csv of [null, "", "wrong,heading", toCsv([{ ...row, credits_charged: "" }]), toCsv([{ ...row, running_total: "0" }])]) {
      expect(creditLine(csv, 25000)).toContain("UNKNOWN");
    }
    expect(creditLine(toCsv([]), 25000)).toContain("0 of 25,000");
  });
  it("leaves completed phases off the list even when the gate receipt follows", () => {
    const table = "| 0 | Setup | A | done |\n| 1 | Game | B | done Dec 1, 2026 |\n| 2 | Room | C | begun early |";
    expect(remainingPhases(table)).toEqual([["2", "Room", "C", "begun early"]]);
  });
});
