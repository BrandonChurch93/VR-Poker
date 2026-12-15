// The lines of tools/emulator/seat.mjs (kit/09-QA-GAUNTLET.md, row 14): "'Sit down' starts an immersive session;
// the table sits `seat.eyeAboveTableM` below the eyes; a scripted hand plays a whole hand with tracked-hand
// input and again with controllers". The run itself needs a browser. The emulator is not a headset.
import { describe, expect, it } from "vitest";
// @ts-expect-error a plain module of tools/
import { seatLines, lastLine, PASS, FAIL, SEAT_SLACK_M } from "../tools/emulator/seat-plan.mjs";

type Line = { state: string; name: string; words: string };
const session = (input: "hand" | "controller", over: Record<string, unknown> = {}) => ({
  input,
  before: { on: false },
  asked: { mode: "immersive-vr", requiredFeatures: ["local-floor"], optionalFeatures: [], given: true },
  state: { on: true, presenting: true, seated: 1, seat: { p: [0, 0, 0], q: [0, 0, 0, 1] }, head: { p: [0, 1.2, 0.9], q: [0, 0, 0, 1] } },
  page: "seated",
  headSet: { p: [0.4, 1.55, -0.3], q: [0, 0, 0, 1] },
  eyesAboveFeltM: 0.46,
  played: { from: 100, to: 5100, frames: 5000, happenings: ["600:ante_paid", "5099:hand_ended"], kinds: { [input === "hand" ? "tracked" : "controller"]: 10000 }, stopped: "hand_ended" },
  stills: ["a.jpg", "b.jpg"],
  errors: [],
  ...over,
});
const opts = { eyeAboveTableM: 0.46 };
const states = (lines: Line[]) => lines.map((l) => l.state);

describe("the emulator's seat and whole hands, by the words of the gauntlet's row 14", () => {
  it("three lines for each input, all PASS when the emulator did each", () => {
    const lines: Line[] = seatLines([session("hand"), session("controller")], opts);
    expect(lines.map((l) => l.name)).toEqual([
      '"Sit down" starts an immersive session (tracked-hand input)',
      "the table sits `seat.eyeAboveTableM` below the eyes (tracked-hand input)",
      "a scripted hand plays a whole hand with tracked-hand input",
      '"Sit down" starts an immersive session (controllers)',
      "the table sits `seat.eyeAboveTableM` below the eyes (controllers)",
      "a scripted hand plays a whole hand with controllers",
    ]);
    expect(states(lines)).toEqual([PASS, PASS, PASS, PASS, PASS, PASS]);
    expect(lastLine(lines)).toBe("Emulator seat: PASS, 6 lines (an emulator, not a headset).");
  });
  it("an input that was not run fails: the row asks for both", () => {
    const lines: Line[] = seatLines([session("hand")], opts);
    expect(lines[3]).toEqual({ state: FAIL, name: "a scripted hand plays a whole hand with controllers", words: "not run" });
    expect(lastLine(lines)).toBe("Emulator seat: FAIL, 1 of 4 lines not passed.");
  });
  it("a session that is not immersive, not given, or not presented fails", () => {
    const first = (over: Record<string, unknown>) => (seatLines([session("hand", over), session("controller")], opts) as Line[])[0];
    expect(first({ asked: { mode: "inline", requiredFeatures: [], optionalFeatures: [], given: true } }).words).toMatch(/asked for "inline"/);
    expect(first({ asked: null }).state).toBe(FAIL);
    expect(first({ asked: { mode: "immersive-vr", requiredFeatures: [], optionalFeatures: [], given: false } }).state).toBe(FAIL);
    expect(first({ state: { ...session("hand").state, presenting: false } }).state).toBe(FAIL);
    expect(first({ page: "first" }).words).toMatch(/shows "first"/);
    expect(first({ before: { on: true } }).state).toBe(FAIL);
  });
  it("a felt that is not seat.eyeAboveTableM below the eyes fails, and so does a seat placed twice or never", () => {
    const second = (over: Record<string, unknown>) => (seatLines([session("hand", over), session("controller")], opts) as Line[])[1];
    expect(second({ eyesAboveFeltM: 0.46 + SEAT_SLACK_M * 2 }).state).toBe(FAIL);
    expect(second({ eyesAboveFeltM: 0.46 + SEAT_SLACK_M / 2 }).state).toBe(PASS);
    expect(second({ state: { ...session("hand").state, seated: 2 } }).words).toMatch(/2 times/);
    expect(second({ state: { ...session("hand").state, seat: null } }).state).toBe(FAIL);
    expect(second({ eyesAboveFeltM: null }).state).toBe(FAIL);
  });
  it("a hand that does not end, a tick with another kind of hand, a missed frame or a page error fails", () => {
    const third = (over: Record<string, unknown>) => (seatLines([session("hand"), session("controller", over)], opts) as Line[])[5];
    const p = session("controller").played;
    expect(third({ played: { ...p, stopped: "" } }).words).toMatch(/did not end in 5000 ticks/);
    expect(third({ played: { ...p, kinds: { controller: 9990, lost: 10 } } }).words).toMatch(/10 lost/);
    expect(third({ played: { ...p, kinds: { tracked: 10000 } } }).state).toBe(FAIL);
    expect(third({ played: { ...p, frames: 4999 } }).state).toBe(FAIL);
    expect(third({ errors: ["boom"] }).words).toMatch(/1 page errors: boom/);
    expect(third({ played: null }).state).toBe(FAIL);
  });
  it("a run that failed says so and is not PASS", () => {
    const lines: Line[] = seatLines([session("hand", { failed: "the page did not load" }), session("controller")], opts);
    expect(lines[0].state).toBe(FAIL);
    expect(lines[0].words).toMatch(/the page did not load/);
  });
  it("with no hand asked, the two lines of a session stand alone", () => {
    const lines: Line[] = seatLines([session("hand"), session("controller")], { ...opts, hand: false });
    expect(lines.length).toBe(4);
  });
});
