// The count of the speaker's look and body through a row (pipeline/sound/looks.mjs; the lead's B1512 (4), B1524 (3)).
// No night is played here: the four checks are held on made-up sayings, so each bar's edge is a number in a test.
// And the two fields `to` on sound rows of script/lines.json that the lead's B1520 (3) gave the sound's owner.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error a plain module with no types
import { BAR, HANDS_ACTIONS, LAUGH_ROWS, LAUGH_WORDS, LINE_ROWS, WATCH_ROWS, checksOf, lookKind, readingOf, report, wholeSpan } from "../pipeline/sound/looks.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
type Run = [string, string, number];
const saying = (runs: Run[], more: Record<string, unknown> = {}) => ({ seed: 1, man: "Sal", row: "F1.33", firstTick: 1, rowTicks: runs.reduce((a, r) => a + r[2], 0), runs, ...more });
const pulses = (first: number, last: number) => ({ hz: 60, made: { route: "pulses" }, accents: [["beat", first, 1, 3, 7], ["beat", last, 1, 3, 7]] });

describe("the speaker's look and body through a row", () => {
  it("names where a look is", () => {
    expect(["Sal", "Vince", "Donnie", "You", "glass", "none"].map(lookKind)).toEqual(["man", "man", "man", "seat", "thing", "none"]);
  });

  it("(a) holds the body's laugh against the face's first and last pulse, within 12 ticks", () => {
    expect(BAR.laughWithinTicks).toBe(12);
    const body = (from: number, to: number, row: number): Run[] => [["Vince", "idle", from - 1], ["Vince", "laugh", to - from], ["glass", "idle", row - to + 1]];
    expect(checksOf(saying(body(23, 451, 476)), {}, pulses(23, 451)).a).toMatchObject({ ok: true, from: 23, to: 451, want: { from: 23, to: 451, by: "pulses" } });
    expect(checksOf(saying(body(35, 439, 476)), {}, pulses(23, 451)).a.ok).toBe(true);
    expect(checksOf(saying(body(36, 451, 476)), {}, pulses(23, 451)).a.ok).toBe(false);
    expect(checksOf(saying(body(5, 101, 476)), {}, pulses(23, 451)).a).toMatchObject({ ok: false, from: 5, to: 101 });
    // A face file not made by pulses: the row's first and last tick.
    expect(checksOf(saying(body(3, 205, 212)), {}, { hz: 60, made: { route: "words" }, accents: [] }).a).toMatchObject({ ok: true, want: { from: 0, to: 212, by: "row" } });
    expect(checksOf(saying(body(3, 100, 212)), {}, null).a.ok).toBe(false);
    // One pulse (the lead's B1533 (3)): from that pulse to the sound's last tick, and never shorter than 24 ticks.
    const one = (seconds: number) => ({ hz: 60, seconds, made: { route: "pulses" }, accents: [["beat", 11, 1, 3, 7]] });
    expect(BAR.laughLeastTicks).toBe(24);
    expect(checksOf(saying(body(5, 45, 44)), {}, one(0.7)).a).toMatchObject({ ok: true, want: { from: 11, to: 42, by: "one pulse", least: 24 } });
    expect(checksOf(saying(body(5, 55, 60)), {}, one(0.7)).a.ok).toBe(false);
    expect(checksOf(saying(body(20, 43, 44)), {}, one(0.5)).a).toMatchObject({ ok: false, from: 20, to: 43, want: { to: 30 } });
    expect(checksOf(saying(body(18, 42, 44)), {}, one(0.5)).a.ok).toBe(true);
    // No laugh of the body in a saying of a row of the list (the lead's B1542 (2), B1549 (1)): it fails, whatever made the face.
    expect(checksOf(saying([["You", "idle", 100]]), {}, pulses(1, 90)).a).toMatchObject({ ok: false, never: true, from: null, want: { from: 1, to: 90 } });
    expect(checksOf(saying([["You", "idle", 100]]), {}, one(0.5)).a).toMatchObject({ ok: false, never: true, want: { by: "one pulse" } });
    expect(checksOf(saying([["You", "idle", 100]]), {}, null).a).toMatchObject({ ok: false, never: true, want: { from: 0, to: 100, by: "row" } });
    // A row outside the list is outside the check, pulses or not; its body's laugh is counted apart and not judged.
    const out = { row: "F1.27" };
    expect(checksOf(saying([["You", "idle", 100]], out), {}, pulses(1, 90))).toMatchObject({ a: null, outside: null });
    expect(checksOf(saying(body(5, 45, 100), out), {}, pulses(1, 90))).toMatchObject({ a: null, outside: { from: 5, to: 45 } });
    // F1.17 and its cue D2.r04 (the lead's B1556 (2)): out of the list, held to the same bar in a line of their own.
    expect(checksOf(saying(body(5, 45, 44), { row: "D2.r04" }), {}, one(0.7))).toMatchObject({ a: null, outside: null, watch: { ok: true, from: 5, to: 45 } });
    expect(checksOf(saying([["You", "idle", 44]], { row: "F1.17" }), {}, one(0.7))).toMatchObject({ a: null, watch: { ok: false, never: true } });
  });

  it("(b) a row said to you with the body idle: the seat in at least 60% of the ticks", () => {
    expect([BAR.seatShare, BAR.idleShare]).toEqual([0.6, 0.9]);
    expect(checksOf(saying([["You", "idle", 60], ["glass", "idle", 40]]), { to: "you" }, null).b).toMatchObject({ ok: true, seat: 0.6 });
    expect(checksOf(saying([["You", "idle", 59], ["glass", "idle", 41]]), { to: "you" }, null).b.ok).toBe(false);
    // Idle in 90% of the ticks is inside the check, in 89% outside; a row not said to you is outside.
    expect(checksOf(saying([["You", "idle", 90], ["cards", "read a hand", 10]]), { to: "you" }, null).b).not.toBeNull();
    expect(checksOf(saying([["You", "idle", 89], ["cards", "read a hand", 11]]), { to: "you" }, null).b).toBeNull();
    expect(checksOf(saying([["You", "idle", 100]]), { to: "the table" }, null).b).toBeNull();
    expect(checksOf(saying([["You", "idle", 100]]), {}, null).b).toBeNull();
  });

  it("(c) a row said to the table, idle, longer than 120 ticks: the seat and another man visited, a thing in at most 40%", () => {
    expect([BAR.tableLongerThanTicks, BAR.thingShare]).toEqual([120, 0.4]);
    const table = { to: "the table" };
    expect(checksOf(saying([["You", "idle", 40], ["Vince", "idle", 40], ["pot", "idle", 50], ["glass", "idle", 0]]), table, null).c).toMatchObject({ ok: true, seat: true, man: true });
    expect(checksOf(saying([["You", "idle", 39], ["Vince", "idle", 39], ["pot", "idle", 53]]), table, null).c.ok).toBe(false);
    expect(checksOf(saying([["You", "idle", 100], ["pot", "idle", 30]]), table, null).c).toMatchObject({ ok: false, man: false });
    expect(checksOf(saying([["Vince", "idle", 100], ["pot", "idle", 30]]), table, null).c).toMatchObject({ ok: false, seat: false });
    // His own name is no other man; a row of 120 ticks is outside the check.
    expect(checksOf(saying([["You", "idle", 65], ["Sal", "idle", 65]]), table, null).c.ok).toBe(false);
    expect(checksOf(saying([["You", "idle", 60], ["Vince", "idle", 60]]), table, null).c).toBeNull();
  });

  it("(d) a row said to one, begun inside an action of the hands: one look of 30 ticks at that one in the first 120", () => {
    expect(HANDS_ACTIONS).toEqual(["shuffle", "deal", "push the pot"]);
    expect([BAR.glanceTicks, BAR.glanceInsideTicks]).toEqual([30, 120]);
    expect(checksOf(saying([["deck", "shuffle", 50], ["You", "shuffle", 30], ["deck", "shuffle", 100]]), { to: "you" }, null).d).toMatchObject({ ok: true, glance: 30, one: "You", action: "shuffle" });
    expect(checksOf(saying([["deck", "shuffle", 50], ["You", "shuffle", 29], ["deck", "shuffle", 100]]), { to: "you" }, null).d.ok).toBe(false);
    // Two looks of 20 with a break between are no look of 30; a look across an action's change is one look.
    expect(checksOf(saying([["You", "deal", 20], ["deck", "deal", 5], ["You", "deal", 20], ["deck", "deal", 100]]), { to: "you" }, null).d).toMatchObject({ ok: false, glance: 20 });
    expect(checksOf(saying([["Donnie", "deal", 20], ["Donnie", "idle", 20], ["deck", "idle", 100]]), { to: "Donnie" }, null).d).toMatchObject({ ok: true, glance: 40, one: "Donnie" });
    // Only what lies inside the first 120 ticks counts.
    expect(checksOf(saying([["pot", "push the pot", 100], ["You", "push the pot", 60]]), { to: "you" }, null).d).toMatchObject({ ok: false, glance: 20 });
    // Outside the check: begun idle; said to the table; said to himself by name.
    expect(checksOf(saying([["You", "idle", 10], ["deck", "shuffle", 100]]), { to: "you" }, null).d).toBeNull();
    expect(checksOf(saying([["deck", "shuffle", 100]]), { to: "the table" }, null).d).toBeNull();
    expect(checksOf(saying([["deck", "shuffle", 100]]), { to: "Sal" }, null).d).toBeNull();
  });
});

describe("the three rows of kind line (the lead's B1560 (3))", () => {
  it("holds the body's laugh from within 12 ticks after the first beat to between 12 ticks before the last beat and the last letter's end", () => {
    expect(LINE_ROWS).toEqual(["D2.10", "D2.38", "D2.78"]);
    const face = { hz: 60, made: { route: "letters" }, words: [[150, 194, "Allergies"]], accents: [["beat", 18, 1, 3, 7], ["beat", 105, 0.85, 3, 7], ["brow", 153, 0.4, 5, 12]] };
    const laugh = (from: number, to: number): Run[] => [["You", "idle", from - 1], ["You", "laugh", to - from], ["You", "idle", 212 - to + 1]];
    const at = (from: number, to: number) => checksOf(saying(laugh(from, to), { row: "D2.10" }), {}, face);
    expect(at(4, 100)).toMatchObject({ a: null, outside: null, line: { ok: true, from: 4, to: 100, want: { firstBeat: 18, lastBeat: 105, lastLetter: 194 } } });
    expect(at(30, 93).line.ok).toBe(true);
    expect(at(31, 100).line.ok).toBe(false);
    expect(at(4, 92).line.ok).toBe(false);
    expect(at(4, 194).line.ok).toBe(true);
    expect(at(4, 195).line.ok).toBe(false);
    expect(checksOf(saying([["You", "idle", 212]], { row: "D2.10" }), {}, face).line).toMatchObject({ ok: false, never: true });
    // A face file with no beat (the silent form): nothing to hold the laugh against, so it fails.
    expect(checksOf(saying(laugh(4, 100), { row: "D2.38" }), {}, { hz: 60, words: [[5, 54, "out"]], accents: [] }).line).toMatchObject({ ok: false, never: false });
  });
});

describe("the body's laugh read by the men's own function laughWholeAt (the lead's B1651 (4))", () => {
  it("wholeSpan: from the first tick the function is true to the tick after the last, counted from the saying's first tick", () => {
    expect(wholeSpan([false, false, true, true, true, false], 1)).toEqual({ from: 3, to: 6, ticks: 3 });
    expect(wholeSpan([true], 0)).toEqual({ from: 0, to: 1, ticks: 1 });
    // A hole inside is not hidden: the span is first to last, the ticks are the true ones.
    expect(wholeSpan([true, true, false, false, true], 10)).toEqual({ from: 10, to: 15, ticks: 3 });
    expect(wholeSpan([false, false, false], 1)).toBeNull();
    expect(wholeSpan([], 1)).toBeNull();
  });
  it("a saying that carries `whole` is judged by it and not by its runs of the action", () => {
    // The laugh laid over an action: no run of the action "laugh" at all, whole from tick 24 to 452.
    const over = saying([["Vince", "sip", 100], ["glass", "idle", 376]], { whole: { from: 24, to: 452, ticks: 428 } });
    expect(checksOf(over, {}, pulses(23, 451)).a).toMatchObject({ ok: true, never: false, from: 24, to: 452, want: { from: 23, to: 451, by: "pulses" } });
    // The function was read and never true: it fails as never, even where a run of the action stands in the saying.
    const never = saying([["Vince", "idle", 22], ["Vince", "laugh", 428], ["glass", "idle", 26]], { whole: null });
    expect(checksOf(never, {}, pulses(23, 451)).a).toMatchObject({ ok: false, never: true, from: null });
    // No `whole` on the saying (a tree without the function, or sayings saved before it): the runs of the action, as before.
    const old = saying([["Vince", "idle", 22], ["Vince", "laugh", 428], ["glass", "idle", 26]]);
    expect(checksOf(old, {}, pulses(23, 451)).a).toMatchObject({ ok: true, from: 23, to: 451 });
    // The three line rows, the watch line and the rows outside the list read it the same way.
    const face = { hz: 60, made: { route: "letters" }, words: [[150, 194, "Allergies"]], accents: [["beat", 18, 1, 3, 7], ["beat", 105, 0.85, 3, 7]] };
    expect(checksOf(saying([["You", "idle", 212]], { row: "D2.10", whole: { from: 20, to: 104, ticks: 84 } }), {}, face).line).toMatchObject({ ok: true, never: false, from: 20, to: 104 });
    expect(checksOf(saying([["You", "laugh", 212]], { row: "D2.10", whole: null }), {}, face).line).toMatchObject({ ok: false, never: true });
    expect(checksOf(saying([["You", "idle", 44]], { row: "D2.r04", whole: { from: 12, to: 44, ticks: 32 } }), {}, { hz: 60, seconds: 0.7, made: { route: "pulses" }, accents: [["beat", 11, 1, 3, 7]] }).watch).toMatchObject({ ok: true, from: 12, to: 44 });
    expect(checksOf(saying([["You", "idle", 100]], { row: "F1.27", whole: { from: 5, to: 45, ticks: 40 } }), {}, null)).toMatchObject({ a: null, outside: { from: 5, to: 45 } });
    expect(checksOf(saying([["You", "laugh", 100]], { row: "F1.27", whole: null }), {}, null)).toMatchObject({ a: null, outside: null });
  });
  it("readingOf says by which reading a set of sayings was counted", () => {
    const a = saying([["You", "idle", 10]], { whole: null }), b = saying([["You", "idle", 10]]);
    expect(readingOf([a, a])).toBe("laughWholeAt");
    expect(readingOf([b])).toBe("action");
    expect(readingOf([a, b])).toBe("mixed");
    expect(readingOf([])).toBe("action");
  });
  it("the first line of the counts names the reading", () => {
    expect(report([], root).text.split("\n")[0]).toContain('the body\'s laugh read by the runs of the action "laugh"');
    expect(report([saying([["You", "idle", 10]], { whole: null })], root).text.split("\n")[0]).toContain("the body's laugh read by the men's laughWholeAt on every tick");
    expect(report([saying([["You", "idle", 10]], { whole: null }), saying([["You", "idle", 10]])], root).text.split("\n")[0]).toContain("BOTH");
  });
});

describe("the list of check (a) (the lead's B1549 (1))", () => {
  it("is the sound rows whose text names a laugh, a giggle, a chuckle, a cackle or a snicker, and the cues that play one of them", () => {
    const rows = JSON.parse(readFileSync(join(root, "script/lines.json"), "utf8")) as { id: string; kind: string; text: string }[];
    const sounds = rows.filter((r) => r.kind === "sound" && LAUGH_WORDS.test(r.text)).map((r) => r.id);
    const cues = rows.filter((r) => r.kind === "cue" && LAUGH_WORDS.test(r.text)).map((r) => r.id);
    expect(sounds.length).toBe(11);
    expect(cues.length).toBe(8);
    expect([...LAUGH_ROWS].sort()).toEqual([...sounds, ...cues].sort());
    expect(WATCH_ROWS).toEqual(["F1.17", "D2.r04"]);
    // Out by the ruling's own words: breaths, a scoff, a "huh".
    for (const id of ["F1.17", "D2.r04", "F1.27", "D2.r01", "F1.26", "C8.r01", "F1.24", "G5.r02"]) expect(LAUGH_ROWS).not.toContain(id);
  });
});

describe("the field `to` on sound rows of the script (the lead's B1520 (3), B1524 (2))", () => {
  // The lead's B1524 (2) said yes to two fields: "himself" on F1.05 and "Donnie" on F1.27. F1.05's is held back: the
  // faces' rule (pipeline/faces/faces.mjs, makeRowMoods) scales the mood of a row said to himself by 0.7, so that
  // field changes pipeline/faces/row_moods.json and F1.05's face file, which are the faces' owner's; it waits for the
  // lead's word (my mail of 8:22 AM MT, Dec 6).
  it("is written on one row, where the script's own words name the one the sound is at", () => {
    const rows = JSON.parse(readFileSync(join(root, "script/lines.json"), "utf8")) as { id: string; kind: string; to?: string; text: string; detail: string }[];
    const sounds = rows.filter((r) => r.kind === "sound");
    expect(sounds.length).toBe(47);
    expect(sounds.filter((r) => r.to !== undefined).map((r) => [r.id, r.to, r.text, r.detail])).toEqual([
      ["F1.27", "Donnie", "a long slow breath out", "the kid has started a story"],
    ]);
  });
});
