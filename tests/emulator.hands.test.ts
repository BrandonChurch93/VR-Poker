// The mapping from a hand of the script to an emulated tracked hand (tools/emulator/hands-map.ts), and the
// record of whole hands played in the emulator. The emulator itself needs a browser: it is run by
// node tools/emulator/hands-play.mjs, which writes the record this test reads. The emulator is not a headset.
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { EMULATED_FINGERS, emulatedHand } from "../tools/emulator/hands-map";
import type { HandInput } from "../src/core/world";

const hand = (pinch: number, curl: HandInput["curl"]): Pick<HandInput, "wrist" | "pinch" | "curl"> => ({ wrist: { p: [0.1, 0.9, 0.4], q: [0, 0.6, 0, 0.8] }, pinch, curl });

describe("a hand of the script as an emulated tracked hand", () => {
  it("pins the wrist where the script has it, with its rotation", () => {
    const e = emulatedHand(hand(0, [0, 0, 0, 0, 0]));
    expect(e.wrist).toEqual([0.1, 0.9, 0.4]);
    expect(e.rotation).toEqual([0, 0.6, 0, 0.8]);
    expect(e.pose).toBe("open");
    expect(e.toward).toBe("fist");
  });
  it("blends each finger toward the fist by its curl, in the order thumb to pinky", () => {
    const e = emulatedHand(hand(0, [0.1, 0.2, 0.3, 0.4, 0.5]));
    expect(EMULATED_FINGERS.map((f) => e.fingers[f])).toEqual([0.1, 0.2, 0.3, 0.4, 0.5]);
    expect(e.pinch).toBe(0);
  });
  it("leaves the thumb and the index to the pinch when the hand pinches", () => {
    const e = emulatedHand(hand(1, [0.3, 0.3, 0.9, 0.9, 0.9]));
    expect(e.pinch).toBe(1);
    expect(e.fingers.thumb).toBe(0);
    expect(e.fingers.index).toBe(0);
    expect(e.fingers.middle).toBe(0.9);
    const half = emulatedHand(hand(0.5, [0.4, 0.4, 0.9, 0.9, 0.9]));
    expect(half.fingers.thumb).toBeCloseTo(0.2, 9);
    expect(half.fingers.index).toBeCloseTo(0.2, 9);
  });
  it("keeps every number inside 0 to 1", () => {
    const e = emulatedHand(hand(1.4, [-0.2, 1.3, 2, -1, 0.5]));
    expect(e.pinch).toBe(1);
    for (const f of EMULATED_FINGERS) {
      expect(e.fingers[f]).toBeGreaterThanOrEqual(0);
      expect(e.fingers[f]).toBeLessThanOrEqual(1);
    }
  });
  it("gives the same hand for the same input", () => {
    expect(emulatedHand(hand(0.6, [0.2, 0.4, 0.6, 0.8, 1]))).toEqual(emulatedHand(hand(0.6, [0.2, 0.4, 0.6, 0.8, 1])));
  });
});

describe("the record of whole hands played in the emulator", () => {
  const file = join(__dirname, "..", "tools", "emulator", "records", "emulator_hands.json");
  it("has every hand played to its end, with joints on every tick, the wrist where it was asked and the hands clear", () => {
    expect(existsSync(file), "run: node tools/emulator/hands-play.mjs").toBe(true);
    const record = JSON.parse(readFileSync(file, "utf8")) as { label: string; hands: { seed: number; handEnded: boolean; xrFramesStepped: number; ticks: number; happenings: string[]; everyTick: { minBetweenHandsM: number; minHandToHeadM: number; maxUnderFeltM: number; maxWristErrorM: number; ticksWithoutJoints: number } }[] };
    expect(record.label).toMatch(/^MEASURED/);
    expect(record.hands.length).toBeGreaterThanOrEqual(4);
    // what the Phase 2 gate reads: an emulator (never a headset), the device profile, the real table and game, the commit
    const gate = (JSON.parse(readFileSync(file, "utf8")) as { gate: { line: string; aWholeHandReachedItsEnd: boolean; seedsPlayed: number[]; seedsEnded: number[]; deviceProfile: string; table: string; game: string; commit: string; everyTick: { ticksWithoutJoints: number; skippedSteps: number } } }).gate;
    expect(gate.line).toBe("emulator, not a headset");
    expect(gate.aWholeHandReachedItsEnd).toBe(true);
    expect(gate.seedsEnded).toEqual(gate.seedsPlayed);
    expect(gate.deviceProfile).toBe("Meta Quest 3");
    expect(gate.table).toBe("real");
    expect(gate.game).toMatch(/^real/);
    expect(gate.commit).toMatch(/^[0-9a-f]{7}/);
    expect(gate.everyTick.ticksWithoutJoints).toBe(0);
    expect(gate.everyTick.skippedSteps).toBe(0);
    for (const h of record.hands) {
      expect(h.handEnded, `seed ${h.seed}`).toBe(true);
      expect(h.happenings[h.happenings.length - 1]).toMatch(/hand_ended$/);
      expect(h.happenings[0]).toMatch(/ante_paid$/);
      expect(h.everyTick.ticksWithoutJoints).toBe(0);
      expect(h.everyTick.maxWristErrorM).toBeLessThan(1e-4);
      expect(h.everyTick.minBetweenHandsM).toBeGreaterThan(0);
      expect(h.everyTick.minHandToHeadM).toBeGreaterThan(0);
      expect(h.everyTick.maxUnderFeltM).toBeLessThanOrEqual(0);
      // one XR frame a tick (plus the frames that start the session)
      expect(h.xrFramesStepped).toBeGreaterThanOrEqual(h.ticks);
      expect(h.xrFramesStepped - h.ticks).toBeLessThanOrEqual(12);
    }
    // between them the hands make every kind of move of a betting round and the draw
    const all = record.hands.flatMap((h) => h.happenings).join(" ");
    for (const want of ["move:check", "move:bet", "move:call", "move:raise", "move:fold", "cards_swapped", "move_refused:too_many_cards"]) expect(all, want).toContain(want);
  });
});
