import { describe, expect, it } from "vitest";
import { createPassStepGate } from "../src/capture/fencegate";

describe("B7022 (2): one-pass-per-step gate armed from lobby draw time", () => {
  it("keeps fast drawers (< 33 ms) at 16 passes in one go", () => {
    const gate = createPassStepGate();
    expect(gate.armFromLobby(12)).toBe(false);
    for (const ms of [10, 14, 16, 18, 22, 28, 32]) {
      expect(gate.record(ms)).toBe(false);
    }
  });

  it("arms immediately from a slow lobby draw (> 50 ms) so the first seated frame steps one pass at a time", () => {
    const gate = createPassStepGate();
    expect(gate.armFromLobby(120)).toBe(true);
    expect(gate.active()).toBe(true);
  });

  it("does not flap in the 33-50 ms band and turns off once mean drops below 33 ms", () => {
    const gate = createPassStepGate();
    // Starting fast: 40 ms stays off (no upward flap below 50 ms)
    expect(gate.armFromLobby(20)).toBe(false);
    for (let i = 0; i < 8; i++) expect(gate.record(40)).toBe(false);
    // Going slow (> 50 ms): turns on
    for (let i = 0; i < 8; i++) gate.record(80);
    expect(gate.active()).toBe(true);
    // Inside 33-50 ms band while on: stays on (no downward flap above 33 ms)
    for (let i = 0; i < 8; i++) expect(gate.record(40)).toBe(true);
    // Dropping below 33 ms mean: turns off
    for (let i = 0; i < 8; i++) gate.record(15);
    expect(gate.active()).toBe(false);
  });
});
