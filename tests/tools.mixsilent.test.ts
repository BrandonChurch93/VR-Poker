// THE OFFLINE MIX PASSES OVER A LINE THE TALK STARTED SILENT, AS THE PAGE DOES (the lead's B8637, Dec 16, 2026).
//
// WHAT WAS FOUND (B8628). On the page a line whose voice or face file is not loaded at its start is said silent
// (B2264): the talk gives it its silent length and marks it, the sound's row carries `silent: true`, and the live
// player passes that row over (src/sound/player.ts, `play`). The offline mix did not know the mark: it laid the
// whole file at the row's tick, past the end the talk had given the line, and so over the line that came next.
// (The take of B8628 itself, 7459c589, was another fault: made with no list read, every line at its silent length.
// tools/phase7take.mjs is not this file's.)
//
// WHAT IS HELD: the mixer follows the page (M40 (b)). A silent line row is no playing sound: no file, the key keeps
// what it had, no turn under a voice for it, and it stands in `skipped` with its own reason. A row without the mark
// plays whole as before: a take made where every line is ready is fully voiced.
// Nothing here sleeps, reads the time or asks the network; the night is counted in ticks.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error plain JavaScript helper command
import { RATE, SAID_SILENT, lineSpanOf, plainRow, renderMix, saidSilent, voicesOf } from "../tools/lib/mixer.mjs";
// @ts-expect-error plain JavaScript helper command
import { mixerDuckOf } from "../tools/mix.mjs";
import { startNight } from "../src/capture/worldtake";
import type { SoundEvent, SpokenLine } from "../src/core/world";
import { sound } from "../src/sound";
import { silentSeconds } from "../src/talk/captions";
import { readTheList } from "../src/sound/testing/listread";
import { TUNING } from "../src/sound/tuning";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const cfg = JSON.parse(readFileSync(join(repo, "config", "showcase.json"), "utf8"));
const tickHz: number = cfg.clock.tickHz;
const DEPTH: number = cfg.mix.voiceOverRestMinDb;
const sine = (hz: number, seconds: number, db: number) => {
  const x = new Float32Array(Math.round(seconds * RATE));
  const a = 10 ** (db / 20);
  for (let n = 0; n < x.length; n++) x[n] = a * Math.sin((2 * Math.PI * hz * n) / RATE);
  return x;
};
const steady = (seconds: number, value: number) => new Float32Array(Math.round(seconds * RATE)).fill(value);
type Row = { id: string; kind?: string };

describe("a line the talk started silent, in the list of playing sounds (voicesOf)", () => {
  it("is no playing sound: it is listed apart, ends nothing on its key, and the mark is read on a line alone", () => {
    const first = { tick: 60, id: "A1.01", kind: "line", key: "line:Sal" };
    const silent = { tick: 120, id: "E2.05", kind: "line", key: "line:Sal", silent: true };
    const next = { tick: 400, id: "A6.23", kind: "line", key: "line:Donnie" };
    const thing = { tick: 130, id: "chips.steady", silent: true }; // not a line: the page reads the mark on a line only
    expect(plainRow(silent).silent).toBe(true);
    expect("silent" in plainRow(first)).toBe(false);
    expect(saidSilent(plainRow(silent))).toBe(true);
    expect(saidSilent(plainRow(thing))).toBe(false);
    const got = voicesOf([first, silent, next, thing], 6000);
    expect(got.voices.map((v: { row: Row }) => v.row.id)).toEqual(["A1.01", "chips.steady", "A6.23"]);
    expect(got.silent.map((r: { tick: number; id: string }) => `${r.tick} ${r.id}`)).toEqual(["120 E2.05"]);
    // The line before it on the same key is not ended by it: on the page its file plays on to its own end.
    expect(got.voices[0].endTick).toBe(null);
    // Without the mark the same row is a playing sound and takes the key, as before.
    const voiced = voicesOf([first, { ...silent, silent: undefined }, next], 6000);
    expect(voiced.voices.map((v: { row: Row }) => v.row.id)).toEqual(["A1.01", "E2.05", "A6.23"]);
    expect(voiced.voices[0].endTick).toBe(120);
    expect(voiced.silent).toEqual([]);
  });
});

describe("a line the talk started silent, in the mix (renderMix, mixerDuckOf)", () => {
  const quiet = { ...cfg.mix, programLufs: -40 };
  const duck = { depthDb: DEPTH, rampSeconds: TUNING.duckSeconds, turned: (row: Row) => row.id === "chips.steady" };
  const plain = { tick: 0, id: "chips.steady" };
  const line = { tick: 2 * tickHz, id: "E2.05", kind: "line", key: "line:Sal" };
  const base = { ticks: 6 * tickHz, tickHz, mix: quiet, reverb: false };
  const bank: Record<string, Float32Array> = { "E2.05": sine(300, 2, -20), "chips.steady": steady(6, 0.25) };

  it("lays nothing of it down: the mix is the mix without the row, sample for sample; its file is not asked for; no turn under a voice; skipped with its own reason", () => {
    const asked: string[] = [];
    const load = (row: Row) => (asked.push(row.id), bank[row.id] ?? null);
    const m = renderMix({ ...base, load, events: [plain, { ...line, silent: true }], duck });
    const without = renderMix({ ...base, load: (row: Row) => bank[row.id] ?? null, events: [plain], duck });
    expect(asked).toEqual(["chips.steady"]);
    expect(m.left.length).toBe(without.left.length);
    let differ = 0;
    for (let n = 0; n < m.left.length; n++) if (m.left[n] !== without.left[n] || m.right[n] !== without.right[n]) differ++;
    expect(differ, "samples that differ from the mix without the row").toBe(0);
    expect(m.skipped).toEqual([{ tick: line.tick, id: "E2.05", kind: "line", take: 0, why: SAID_SILENT }]);
    expect(m.stats.skipped).toBe(1);
    expect(m.played.map((p: Row) => p.id)).toEqual(["chips.steady"]);
    expect(m.duck.spans).toEqual([]);
    expect(m.stats.duck.lines).toBe(0);
    const said = mixerDuckOf({ events: [plain, { ...line, silent: true }], ticks: base.ticks, secondsOf: (row: Row) => bank[row.id]!.length / RATE });
    expect(said.lines).toEqual([]);
    expect(said.spans).toEqual([]);
    expect(said.gainAt(3)).toBe(1);
  });

  it("the same row without the mark is played whole and turns the plain sound down: a take whose lines were all ready is fully voiced", () => {
    const m = renderMix({ ...base, load: (row: Row) => bank[row.id] ?? null, events: [plain, line], duck });
    expect(m.skipped).toEqual([]);
    expect(m.played.map((p: Row) => p.id)).toEqual(["chips.steady", "E2.05"]);
    expect(m.duck.spans).toEqual([{ fromSeconds: 2, toSeconds: 4 }]);
    const said = mixerDuckOf({ events: [plain, line], ticks: base.ticks, secondsOf: (row: Row) => bank[row.id]!.length / RATE });
    expect(said.lines).toEqual([{ tick: line.tick, id: "E2.05", fromSeconds: 2, toSeconds: 4 }]);
    expect(said.gainDbAt(3)).toBeCloseTo(-DEPTH, 9);
  });
});

describe("the night of B8628 made again: E2.05 not ready at its start, live, seed 1987, the list read", () => {
  it("the talk gives it its silent length and the next line starts after that end; the row is marked; the mix lays no line over the next one", async () => {
    await readTheList();
    const HELD = "E2.05";
    const night = startNight({ preset: "night.first", seed: 1987, mode: "live", autoplay: true });
    // After the night is made: the night's own systems set the faces' gate when they are made (src/core/systems.ts).
    sound.setExtraLineReady((id) => id !== HELD);
    const w = night.engine.world;
    const hz = night.engine.ctx.clock.tickHz;
    const started: SpokenLine[] = [];
    let at = -1;
    for (let i = 0; i < 20000 && (at < 0 || w.tick < at + 900); i++) {
      night.engine.step(1);
      for (const s of w.talk.started) {
        started.push({ ...s });
        if (s.lineId === HELD) at = s.startTick;
      }
    }
    sound.setExtraLineReady(null);
    const held = started.find((s) => s.lineId === HELD)!;
    expect(held, "E2.05 was not said in 20,000 ticks").toBeDefined();
    const fileTicks = Math.round(sound.lineSeconds(HELD)! * hz);
    const silentTicks = Math.round(silentSeconds(HELD) * hz);
    expect(held.notLoaded).toBe(true);
    expect(held.endTick - held.startTick, "the world's length of the line: its silent length").toBe(silentTicks);
    expect(fileTicks, "its file is longer than that").toBeGreaterThan(silentTicks);
    const next = started.filter((s) => s.what === "line" && s.startTick > held.startTick)[0]!;
    expect(next.startTick).toBeGreaterThanOrEqual(held.endTick);
    expect(next.startTick, "the next line starts before the file would have ended").toBeLessThan(held.startTick + fileTicks);
    const rows = w.sound.events.filter((e: SoundEvent) => e.kind === "line");
    const row = rows.find((e: SoundEvent) => e.id === HELD && e.tick === held.startTick)!;
    expect(row.silent).toBe(true);
    const { voices, silent } = voicesOf(rows, w.tick);
    expect(silent.map((r: { tick: number; id: string }) => `${r.tick} ${r.id}`)).toEqual([`${held.startTick} ${HELD}`]);
    // Every line the mix lays down, as the page's player would sound it: none starts inside another that the script
    // does not let it (a line that "cuts in" or a sound "under the line" is not looked at here: other keys only
    // in the window after E2.05).
    const spans = voices.map((v: { row: { id: string; key: string | null } }) => ({ id: v.row.id, key: v.row.key, ...lineSpanOf(v, sound.lineSeconds(v.row.id) ?? 0, hz) }));
    const after = spans.filter((s: { fromSeconds: number }) => s.fromSeconds >= held.startTick / hz && s.fromSeconds <= (held.startTick + fileTicks) / hz);
    expect(after.map((s: { id: string }) => s.id)).toEqual([next.lineId]);
    expect(spans.some((s: { id: string }) => s.id === HELD)).toBe(false);
    console.log(`MEASURED: ${HELD} talk ${held.startTick}-${held.endTick} (${silentTicks} ticks, silent; its file ${fileTicks} ticks), row silent:true; next line ${next.lineId} at ${next.startTick}; before B8637 the mix laid ${HELD} to tick ${held.startTick + fileTicks}, ${held.startTick + fileTicks - next.startTick} ticks over ${next.lineId}; now it lays none of it. The page's ${(held.startTick / hz).toFixed(2)} s to ${(held.endTick / hz).toFixed(2)} s are measures.`);
  }, 120000);
});
