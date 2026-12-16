// Row 14's evidence for the gauntlet's rows (tools/lib/qa-emulator.mjs): records of the emulator runs count
// only when they are of this commit; a red one fails the row; none makes it PASS.
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain module of tools/
import { emulatorEvidence, CONTROLLERS_LACK, SEAT_LACK } from "../tools/lib/qa-emulator.mjs";

const HEAD = "0123456789abcdef";
const controllers = (over: Record<string, unknown> = {}) => ({
  commit: "012345678",
  emulator: { profile: "Meta Quest 3", input: "controller" },
  gate: { aWholeHandReachedItsEnd: true },
  hands: [
    { seed: 2, handEnded: true, endedAtTick: 5058 },
    { seed: 4, handEnded: true, endedAtTick: 4763 },
  ],
  ...over,
});
const seat = (over: Record<string, unknown> = {}) => ({
  commit: "012345678",
  lines: [
    { state: "PASS", name: '"Sit down" starts an immersive session (controllers)', words: "a real click" },
    { state: "PASS", name: "the table sits `seat.eyeAboveTableM` below the eyes (controllers)", words: "off by 0.0000 mm" },
  ],
  sessions: [{ input: "controller", stills: ["a.jpg", "b.jpg"] }],
  ...over,
});

describe("row 14's evidence from the emulator's records", () => {
  it("with no record both lacks stand and nothing is said", () => {
    expect(emulatorEvidence({}, HEAD)).toEqual({ lines: [], lacks: [CONTROLLERS_LACK, SEAT_LACK], red: false });
  });
  it("whole records of this commit take the lacks away and name what was measured", () => {
    const e = emulatorEvidence({ controllers: controllers(), seat: seat() }, HEAD);
    expect(e.lacks).toEqual([]);
    expect(e.red).toBe(false);
    expect(e.lines[0]).toMatch(/2 of 2 hands reached their end \(seed 2 at tick 5058, seed 4 at tick 4763\)/);
    expect(e.lines[0]).toMatch(/an emulator, not a headset/);
    expect(e.lines.at(-1)).toMatch(/^2 stills of the sessions \(a\.jpg, b\.jpg\); nobody has read them by eye/);
    expect(e.lines.some((l: string) => /: FAIL\s/.test(l))).toBe(false);
  });
  it("a record of another commit is not read and its lack stands", () => {
    const e = emulatorEvidence({ controllers: controllers({ commit: "fffffff" }), seat: seat({ commit: "012345678+changes" }) }, HEAD);
    expect(e.lacks).toEqual([CONTROLLERS_LACK, SEAT_LACK]);
    expect(e.red).toBe(false);
    expect(e.lines).toEqual(["a controllers record of commit fffffff was given: not of this commit, not read", "a seat record of commit 012345678+changes was given: not of this commit, not read"]);
  });
  it("a record of another tool is not read", () => {
    const e = emulatorEvidence({ controllers: controllers({ emulator: { profile: "Meta Quest 3", input: "hand" } }), seat: { commit: "012345678" } }, HEAD);
    expect(e.lacks).toEqual([CONTROLLERS_LACK, SEAT_LACK]);
    expect(e.red).toBe(false);
  });
  it("a hand that did not end with controllers fails the row", () => {
    const e = emulatorEvidence({ controllers: controllers({ hands: [{ seed: 2, handEnded: true, endedAtTick: 5058 }, { seed: 4, handEnded: false }] }) }, HEAD);
    expect(e.red).toBe(true);
    expect(e.lines[0]).toMatch(/: FAIL 1 of 2 hands reached their end/);
    expect(e.lacks).toEqual([SEAT_LACK]);
  });
  it("a red line of the seat record fails the row, in the md's own mark", () => {
    const e = emulatorEvidence({ seat: seat({ lines: [{ state: "FAIL", name: "the table sits `seat.eyeAboveTableM` below the eyes (controllers)", words: "off by 12.0000 mm" }] }) }, HEAD);
    expect(e.red).toBe(true);
    expect(e.lines[0]).toMatch(/below the eyes \(controllers\): FAIL off by 12/);
    expect(/: FAIL\s/.test(e.lines[0])).toBe(true);
  });
  it("a seat record with no still keeps a lack of stills", () => {
    const e = emulatorEvidence({ controllers: controllers(), seat: seat({ sessions: [{ input: "controller", stills: [] }] }) }, HEAD);
    expect(e.lacks).toEqual(["stills of the session in the emulator: the seat record names none"]);
  });
});
