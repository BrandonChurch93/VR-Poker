import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
// @ts-expect-error plain Node shipping tool
import { listenFirstOf, TIMING_LATE, VOICE_FAULT, VOICE_HEARD, VOICE_ORDER, VOICE_PEAK, VOICE_TAIL } from "../../pipeline/sound/lib/ship.mjs";

const reason = "Wordless gesture F1.43: review the named cut; listening unknown.";
const order = "a wordless gesture for review: listening unknown";
const gesture = { id: "F1.43", piece: "F1.43", kind: "sound", listenFirst: [reason],
  timing: { passed: true, state: "no words", words: [] } };
const row = (id: string, flag: string) => ({ id, piece: id, listenFirst: [flag] });
const list = (voice: unknown[]) => listenFirstOf({ voice }) as { row: string; order: string; why: string[] }[];

it("labels only the requested wordless review without reordering any other entries", () => {
  const before = [row("held", VOICE_PEAK), row("late", TIMING_LATE), row("left", VOICE_HEARD),
    row("right", VOICE_HEARD), row("fault", VOICE_FAULT), row("tail", VOICE_TAIL)];
  const out = list([...before.slice(0, 3), gesture, ...before.slice(3)]);
  expect(out.filter(r => r.row !== gesture.id)).toEqual(list(before));
  expect(out.map(r => r.row)).toEqual(["held", "fault", "left", "F1.43", "right", "late", "tail"]);
  expect(out[3].order).toBe(order);
  expect(out[3].order).not.toMatch(/heard|another word|failed/);
  expect(out[3].why).toEqual([reason]);
  expect(list([{ ...gesture, listenFirst: [reason, TIMING_LATE] }])[0].order).toBe(order);
});

it("retains measured flags and never substitutes review for a hearing, failed timing or spoken line", () => {
  for (const [flag, expected] of [[VOICE_PEAK, 4], [VOICE_FAULT, 0], [VOICE_HEARD, 1]] as const) {
    const flags = [reason, flag];
    const out = list([{ ...gesture, listenFirst: flags }]);
    expect(out).toHaveLength(1);
    expect(out[0]).toMatchObject({ order: VOICE_ORDER[expected], why: flags });
  }
  for (const changed of [{ kind: "line" }, { id: "F1.42" }, { id: "A1.01" },
    { timing: { ...gesture.timing, passed: false } }, { timing: { ...gesture.timing, words: [{ w: "spoken" }] } },
    { listenFirst: [reason + " extra"] }])
    expect(list([{ ...gesture, ...changed }])[0].order).toBe(VOICE_ORDER[1]);
});

it("reconstructs the complete checked-in review list, including its original sort order", () => {
  const m = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
  expect(listenFirstOf(m.record)).toEqual(m.listenFirst);
});
