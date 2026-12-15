// The real player on the browser's own graph, rendered offline in the build's headless browser
// (src/sound/testing/offline.ts). What the made-up graph of the other tests cannot tell is measured
// here: how two channels become one before the radio's band (decision B64), and the room's tail
// against the dry sound (the mixer's owner reports the same click through its own room).
// Nobody in the build can hear: these are numbers read off the samples.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { build } from "vite";
// @ts-expect-error a plain .mjs tool, no types
import { launch } from "../tools/lib/browser.mjs";
// @ts-expect-error a plain .mjs tool, no types
import { serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error a plain .mjs tool, no types
import { truePeakDb } from "../tools/lib/mixer.mjs";
import { config } from "../src/core/config";
import type { MadeUpTake, RoomOfRow, RowAnswer, RowJob, TakeAnswer } from "../src/sound/testing/offline";
import { limiterCore } from "../src/sound/limiter";
import { guardCounter, type GuardCounts } from "../src/sound/player";
import { ROOM_CLICK } from "../src/sound/room";
import { limiterCeilingDb, TUNING } from "../src/sound/tuning";

interface Offline {
  renderRow(job: RowJob, keep?: boolean): Promise<RowAnswer>;
  renderTake(take: string | MadeUpTake, manifestUrl: string, options?: { room?: boolean; guard?: boolean | "curve" | "limiter"; tailSeconds?: number }): Promise<TakeAnswer>;
  chunk(channel: number, from: number, count: number): string;
  roomOfRow(job: RowJob): Promise<RoomOfRow>;
  loadPlaces(waitMs: number): Promise<number>;
}
declare const soundOffline: Offline;
interface Page {
  goto(url: string, o?: object): Promise<unknown>;
  evaluate<T, A>(f: (a: A) => T | Promise<T>, a: A): Promise<T>;
}

let dir = "";
let page: Page;
let close = async () => {};
/** How long the table of head shapes is given to load before the first render, and how long the proof render may take. */
const PLACES_WAIT_MS = 4_000;
const PLACES_PROOF_MS = 20_000;

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), "livesound-browser-"));
  // The page of measures as one plain script, built by the site's own builder. public/ is not copied; it is served beside the page for the guard's worst case, which reads the list's own files.
  await build({ configFile: false, logLevel: "silent", publicDir: false, build: { outDir: dir, emptyOutDir: false, minify: false, lib: { entry: resolve("src/sound/testing/offline.ts"), formats: ["iife"], name: "soundOfflinePage", fileName: () => "offline.js" } } });
  writeFileSync(join(dir, "index.html"), '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><script src="offline.js"></script>');
  const served = await serveDirs([dir, resolve("public")]);
  // The browser's table of head shapes is loaded before any placed render, or a render can hang for good
  // (the finding written in src/sound/testing/offline.ts). A browser in which the proof does not end is shut and a fresh one started.
  for (let launches = 1; ; launches++) {
    const opened = await launch({ width: 320, height: 200 });
    page = opened.page as Page;
    await page.goto(served.address, { waitUntil: "load" });
    close = async () => {
      await Promise.race([opened.browser.close(), new Promise((done) => setTimeout(done, 5_000))]);
      await served.close();
    };
    const ms = await Promise.race([page.evaluate((wait) => soundOffline.loadPlaces(wait), PLACES_WAIT_MS), new Promise<null>((done) => setTimeout(() => done(null), PLACES_WAIT_MS + PLACES_PROOF_MS))]);
    if (ms !== null) {
      console.log(`The browser's table of head shapes, MEASURED: loaded and one placed render proved in ${Math.round(ms)} ms after a wait of ${PLACES_WAIT_MS} ms; browsers started: ${launches}.`);
      break;
    }
    await Promise.race([opened.browser.close(), new Promise((done) => setTimeout(done, 5_000))]);
    if (launches === 3) throw new Error(`Three browsers in a row did not end one placed render in ${PLACES_PROOF_MS} ms each.`);
  }
}, 150_000);
afterAll(async () => {
  await close();
  if (dir) rmSync(dir, { recursive: true, force: true });
});

/** A steady tone as a piece of the radio's music with no place: out of the radio's bus and nothing else (the room shut). */
const tone = (channels: number[]): RowJob => ({
  row: { id: "radio.test", kind: "music", key: "radio", source: "radio" },
  // A 1 kHz tone lies in the middle of the radio's band: its loudness after the band is set to the same number.
  listed: { lufs: -20, lufsAfterBand: -20, peakDb: -6 },
  shape: { what: "tone", hz: 1000, db: -20, seconds: 2, channels },
  seconds: 2,
  room: false,
  window: [1, 2],
});
/** The mixer's own test click (CLICK of tools/lib/mixer.mjs): 1000 Hz for 5 ms at -6 dB of full scale. */
const click = (row: RowJob["row"], listed: RowJob["listed"]): RowJob => ({ row, listed, shape: { what: "click", hz: 1000, db: -6, seconds: 0.005, channels: [1] }, seconds: 2.5, room: true, window: [0, 2.5] });

describe("the live player on the browser's own graph, rendered offline", () => {
  it("makes one channel of a two-channel piece of music as the mean of the two, before the radio's band (decision B64)", async () => {
    const both = await page.evaluate((j) => soundOffline.renderRow(j), tone([1, 1]));
    const one = await page.evaluate((j) => soundOffline.renderRow(j), tone([1]));
    const left = await page.evaluate((j) => soundOffline.renderRow(j), tone([1, 0]));
    expect([both.channelsOfFile, one.channelsOfFile, left.channelsOfFile]).toEqual([2, 1, 2]);
    expect([both.started, one.started, left.started]).toEqual([1, 1, 1]);
    // The same sound in both channels comes out at the level of one of them: the mean, not the sum (+6.02 dB).
    expect(both.rmsDb[0] - one.rmsDb[0]).toBeCloseTo(0, 2);
    // The left alone comes out 6.02 dB under: half of it, so not "the left alone" either (0 dB).
    expect(left.rmsDb[0] - one.rmsDb[0]).toBeCloseTo(20 * Math.log10(0.5), 2);
    // One speaker: the two channels of the output carry the same level.
    expect(both.rmsDb[0]).toBeCloseTo(both.rmsDb[1], 3);
    console.log(`B64, MEASURED in the browser: the same tone in both channels ${both.rmsDb[0].toFixed(3)} dB, in one channel ${one.rmsDb[0].toFixed(3)} dB, in the left alone ${left.rmsDb[0].toFixed(3)} dB of full scale out of the radio's bus; both over one ${(both.rmsDb[0] - one.rmsDb[0]).toFixed(3)} dB, the left alone over one ${(left.rmsDb[0] - one.rmsDb[0]).toFixed(3)} dB.`);
    // What the band itself does to a 1000 Hz tone, over the row's own gain (-37 LUFS target on a -20 LUFS piece: -17 dB).
    const dry = -20 + 20 * Math.log10(Math.SQRT1_2) + (-37 - -20);
    console.log(`The radio's band at 1000 Hz, MEASURED: ${(one.rmsDb[0] - dry).toFixed(2)} dB over the row's own gain.`);
  }, 60_000);

  // ---- the room and its feed (the manager's call M36, points 3e and 4; kit/addenda/010) ----
  // THE TAIL IS MEASURED AGAINST THE CLICK'S OWN SAMPLES BEFORE IT IS PLACED: the click measure of
  // point e (`tailOverClickDb` of src/sound/testing/offline.ts). `tailOverDryDb` is against the dry
  // sound as it leaves the player, after the place and the fall with distance.
  const below = config.mix.roomTailBelowDryDb;
  const tolerance = config.mix.roomTailToleranceDb;
  /** A place given from the head of the offline page: x to the right, z in front (negative is ahead). */
  const from = (dx: number, dz: number): [number, number, number] => [dx, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3 + dz];
  /** One room render. It never waits long: the table of head shapes was loaded before the first test (see `beforeAll`). */
  const roomOf = async (job: RowJob): Promise<RoomOfRow> => {
    const answer = await Promise.race([page.evaluate((j) => soundOffline.roomOfRow(j), job), new Promise<null>((done) => setTimeout(() => done(null), 30_000))]);
    if (!answer) throw new Error("The browser gave no answer to a room render in 30 s.");
    return answer;
  };

  it("M36 e: the tail of one test click stands mix.roomTailBelowDryDb under the click's own samples, the same for a plain sound and for a voice", async () => {
    expect([ROOM_CLICK.hz, ROOM_CLICK.seconds, ROOM_CLICK.db]).toEqual([1000, 0.005, -6]);
    const plain = await roomOf(click({ id: "test.click", kind: "sound" }, {}));
    const voice = await roomOf(click({ id: "A1.01", kind: "line", key: "line:test" }, { lufs: -19, peakDb: -6 }));
    // The click has no listed loudness: it plays at its file's own level.
    expect(plain.dryPeakDb).toBeCloseTo(-6, 1);
    console.log(`The room in the browser, MEASURED: one test click (1000 Hz, 5 ms, -6 dB) with no place: the tail over the click's own samples ${plain.tailOverClickDb.toFixed(3)} dB (asked: -${below.toFixed(1)}, ${tolerance} either way); over the dry click as it leaves the player ${plain.tailOverDryDb.toFixed(3)} dB (a sound with no place leaves at 1 on each side); as a voice ${voice.tailOverDryDb.toFixed(3)} dB; the tail's left over right ${plain.leftOverRightDb.toFixed(3)} dB; its fall of 60 dB, all bands together, ${plain.fallSeconds.toFixed(3)} s.`);
    expect(Math.abs(plain.tailOverClickDb + below)).toBeLessThanOrEqual(tolerance);
    // One feed at 1 for the voices and for the table's sounds: the same tail against the same dry sound.
    expect(voice.tailOverDryDb).toBeCloseTo(plain.tailOverDryDb, 2);
    // The answer falls as the room's seconds say, within the spread of the bands (0.65 to 1.4 of it by point d).
    expect(plain.fallSeconds / config.mix.roomReverbSeconds).toBeGreaterThan(0.65);
    expect(plain.fallSeconds / config.mix.roomReverbSeconds).toBeLessThan(1.4);
  }, 60_000);

  it("M36 4: the feed is taken before the place: the tail of a click at the right is the tail of a click ahead, side for side", async () => {
    const ahead = await roomOf(click({ id: "test.click", kind: "sound", at: from(0, -1) }, {}));
    const right = await roomOf(click({ id: "test.click", kind: "sound", at: from(1, -1) }, {}));
    console.log(`The tail has no place, MEASURED in the browser: a click ahead at [0, 0, -1] from the head: dry left over right ${ahead.dryLeftOverRightDb.toFixed(3)} dB, tail left over right ${ahead.leftOverRightDb.toFixed(3)} dB, tail over the click's own samples ${ahead.tailOverClickDb.toFixed(3)} dB. A click at [1, 0, -1]: dry left over right ${right.dryLeftOverRightDb.toFixed(3)} dB, tail left over right ${right.leftOverRightDb.toFixed(3)} dB, tail over the click's own samples ${right.tailOverClickDb.toFixed(3)} dB.`);
    // The dry click does have a place: at the right, the right side is the louder one.
    expect(right.dryLeftOverRightDb).toBeLessThan(-1.5);
    // Its tail does not: left over right is the same as for the click ahead, within the tolerance.
    expect(Math.abs(right.leftOverRightDb - ahead.leftOverRightDb)).toBeLessThanOrEqual(tolerance);
    // And the two ears carry the same energy (point c).
    expect(Math.abs(right.leftOverRightDb)).toBeLessThanOrEqual(tolerance);
    expect(Math.abs(ahead.leftOverRightDb)).toBeLessThanOrEqual(tolerance);
    // Point e holds for a placed click too: the measure is against the click before it is placed.
    for (const one of [ahead, right]) expect(Math.abs(one.tailOverClickDb + below)).toBeLessThanOrEqual(tolerance);
  }, 60_000);

  it("M36 4: the feed is taken before the fall with distance: a far click has the tail of a near one, and is the roomier", async () => {
    const near = await roomOf(click({ id: "test.click", kind: "sound", at: from(0, -1) }, {}));
    const far = await roomOf(click({ id: "test.click", kind: "sound", at: from(0, -4) }, {}));
    console.log(`Near and far, MEASURED in the browser: a click 1 m ahead: tail over the dry click as it leaves the player ${near.tailOverDryDb.toFixed(3)} dB (dry peak ${near.dryPeakDb.toFixed(2)} dB). The same click 4 m ahead: ${far.tailOverDryDb.toFixed(3)} dB (dry peak ${far.dryPeakDb.toFixed(2)} dB). The far click is the roomier by ${(far.tailOverDryDb - near.tailOverDryDb).toFixed(3)} dB. The two tails' energies are ${(10 * Math.log10(far.tailEnergy / near.tailEnergy)).toFixed(4)} dB apart.`);
    // The dry click falls with its distance: 4 times as far is 12 dB lower by the panner's own rule.
    expect(near.dryPeakDb - far.dryPeakDb).toBeGreaterThan(10);
    // The tail does not fall with it.
    expect(Math.abs(10 * Math.log10(far.tailEnergy / near.tailEnergy))).toBeLessThanOrEqual(0.01);
    // So the far click is the roomier, by what the dry click lost.
    expect(far.tailOverDryDb - near.tailOverDryDb).toBeGreaterThan(10);
  }, 60_000);

  // ---- B90: what a sound with no place, and a voice at Sal's mouth, read at the two ears ----
  it("B90: a tone with no place leaves at its own level on each side; a voice and a plain sound at Sal's mouth are measured beside it", async () => {
    // The tools' owner measured the mixer the same way (6:53 AM MT, 2 December 2026): a 1000 Hz tone of 1 s, the room off,
    // the level at each ear against the tone's own, with the row's gain at 0 dB. Sal's mouth as the take places a line:
    // [0, 0.926, -0.9], heard from [0, 1.2, 0.9] (the head of this page), 1.821 m, straight ahead.
    const mouth: [number, number, number] = [0, 0.926, -0.9];
    expect(config.seat.eyeHeightM).toBe(1.2);
    expect(config.seat.tableDiameterM / 2 + 0.3).toBeCloseTo(0.9, 9);
    const job = (row: RowJob["row"], listed: RowJob["listed"]): RowJob => ({ row, listed, shape: { what: "tone", hz: 1000, db: -20, seconds: 1, channels: [1] }, seconds: 1, room: false, window: [0.25, 0.75] });
    // A line whose listed loudness is mix.voiceLufs gets a gain of 0 dB; a plain sound plays as its file.
    const voice = { lufs: config.mix.voiceLufs, peakDb: -20 };
    const cases: [string, RowJob][] = [
      ["a plain sound with no place", job({ id: "test.tone", kind: "sound" }, {})],
      ["a voice with no place", job({ id: "A1.01", kind: "line", key: "line:test" }, voice)],
      ["a voice at Sal's mouth", job({ id: "A1.01", kind: "line", key: "line:test", at: mouth }, voice)],
      ["a plain sound at Sal's mouth", job({ id: "test.tone", kind: "sound", at: mouth }, {})],
    ];
    // The tone's own level: a sine at -20 dB of full scale stands 3.01 dB under that as a mean.
    const own = -20 + 20 * Math.log10(Math.SQRT1_2);
    const read: Record<string, { left: number; right: number; together: number }> = {};
    for (const [name, j] of cases) {
      const a = await page.evaluate((x) => soundOffline.renderRow(x), j);
      expect(a.started, name).toBe(1);
      const [left, right] = [a.rmsDb[0] - own, a.rmsDb[1] - own];
      read[name] = { left, right, together: 10 * Math.log10(Math.pow(10, left / 10) + Math.pow(10, right / 10)) };
    }
    console.log(`B90, MEASURED in the browser, the level at each ear against the tone's own (left, right, both together), the room off: ${Object.entries(read).map(([name, r]) => `${name} ${r.left.toFixed(2)}, ${r.right.toFixed(2)}, ${r.together.toFixed(2)} dB`).join("; ")}. No place less placed, a voice, both ears together: ${(read["a voice with no place"].together - read["a voice at Sal's mouth"].together).toFixed(2)} dB.`);
    // What the page plays today, held until the lead rules on B90: a sound with no place is the browser's own
    // up-mix of one channel, the same samples on each side.
    for (const name of ["a plain sound with no place", "a voice with no place"]) {
      expect(read[name].left, name).toBeCloseTo(0, 2);
      expect(read[name].right, name).toBeCloseTo(0, 2);
    }
    // A voice does not fall with its distance; a plain sound does, by the panner's own rule (1 / distance from 1 m).
    expect(read["a voice at Sal's mouth"].together - read["a plain sound at Sal's mouth"].together).toBeCloseTo(20 * Math.log10(1.821), 1);
  }, 60_000);

  // ---- M40 (b): the page's column, place by place ----
  it("M40 (b): the level at the ears from each fixed place of the room, with a sound that plays there, is measured and held", async () => {
    // THE DEFINITION. The head at rest in the seat: at [0, 1.2, 0.9], facing the table (-z), up +y; the world this
    // page makes for a row (world.hands.head). DRY: the room's return is shut. A 1000 Hz tone of 1 s at -20 dB of
    // full scale stands in for the file, with the list's numbers set so the level rule gives it 0 dB of gain.
    // The dB is the mean level of each ear from 0.25 to 0.75 s, less the tone's own mean level (-23.01 dB);
    // "together" is the sum of the two ears' energies against the tone's own. As B90 was measured.
    const m = config.mix;
    const line = { lufs: m.voiceLufs, peakDb: -20 };
    const bed = { lufs: m.voiceLufs - m.bedsBelowVoiceDb, lufsAfterBand: m.voiceLufs - m.bedsBelowVoiceDb, peakDb: -20 };
    const song = { lufs: m.voiceLufs - m.radioBelowVoiceDb, lufsAfterBand: m.voiceLufs - m.radioBelowVoiceDb, peakDb: -20 };
    const places = { Sal: [0, 0.926, -0.9], Donnie: [0.9, 1.07, 0], Vince: [-0.9, 1.13, 0], radio: [-0.99, 0.98, -0.89], fan: [-0.8, 2.1, -1.45], neon: [1.27, 1.83, -2.77], street: [0, 1.2, 2.2], felt: [0, 0.74, 0] } as Record<string, [number, number, number]>;
    const job = (row: RowJob["row"], listed: RowJob["listed"]): RowJob => ({ row, listed, shape: { what: "tone", hz: 1000, db: -20, seconds: 1, channels: [1] }, seconds: 1, room: false, window: [0.25, 0.75] });
    // [the place, the sound used, the job, the dB that is no part of the place and is taken off]
    const cases: [string, string, RowJob, number][] = [
      ["Sal's mouth", "a line of Sal", job({ id: "A1.01", kind: "line", key: "line:Sal", source: "Sal.mouth", at: places.Sal }, line), 0],
      ["Donnie's mouth", "a line of Donnie", job({ id: "A1.01", kind: "line", key: "line:Donnie", source: "Donnie.mouth", at: places.Donnie }, line), 0],
      ["Vince's mouth", "a line of Vince", job({ id: "A1.01", kind: "line", key: "line:Vince", source: "Vince.mouth", at: places.Vince }, line), 0],
      ["the radio's shelf", "a song through the radio's band", job({ id: config.music.radio[0].id, kind: "music", key: "radio", source: "radio", at: places.radio }, song), 0],
      ["the tape's place", "tape.donnie through the tape's band, at the radio's shelf: the boombox is in no world yet", job({ id: "tape.donnie", kind: "music", key: "tape", source: "thing:boombox", at: places.radio }, song), TUNING.tapeAboveRadioDb],
      ["the fan", "the bed bed.fan_motor", job({ id: "bed.fan_motor", kind: "sound", loop: true, key: "bed.fan_motor", source: "fan", at: places.fan }, bed), 0],
      ["the neon", "the bed bed.neon", job({ id: "bed.neon", kind: "sound", loop: true, key: "bed.neon", source: "neon", at: places.neon }, bed), 0],
      ["the street", "the bed bed.street", job({ id: "bed.street", kind: "sound", loop: true, key: "bed.street", source: "street", at: places.street }, bed), 0],
      ["the middle of the felt", "a plain sound (money.rake's row)", job({ id: "money.rake", kind: "sound", source: "table", at: places.felt }, {}), 0],
      // Two more, beside the nine: the other sound of the fan and of the shelf.
      ["the fan (also)", "fan.tick's row, a one-shot of group beds, with its loudness listed", job({ id: "fan.tick", kind: "sound", source: "fan", at: places.fan }, bed), 0],
      ["the radio's shelf (no band)", "a line played there, to tell the band from the place", job({ id: "A1.01", kind: "line", key: "line:test", at: places.radio }, line), 0],
      ["the radio's shelf (also)", "the bed bed.radio_static through the radio's band", job({ id: "bed.radio_static", kind: "sound", loop: true, key: "bed.radio_static", source: "radio", at: places.radio }, bed), 0],
    ];
    const own = -20 + 20 * Math.log10(Math.SQRT1_2);
    const head = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
    const table: { place: string; sound: string; left: number; right: number; together: number; metres: number }[] = [];
    for (const [place, sound, j, off] of cases) {
      const a = await page.evaluate((x) => soundOffline.renderRow(x), j);
      expect(a.started, place).toBe(1);
      const [left, right] = [a.rmsDb[0] - own - off, a.rmsDb[1] - own - off];
      const at = j.row.at as number[];
      table.push({ place, sound, left, right, together: 10 * Math.log10(Math.pow(10, left / 10) + Math.pow(10, right / 10)), metres: Math.hypot(at[0] - head[0], at[1] - head[1], at[2] - head[2]) });
    }
    console.log(`M40 (b), the page's column, MEASURED in the browser (left, right, both ears together, in dB against the sound's own level; dry; the head at rest at [${head.join(", ")}] facing -z):\n${table.map((r) => `  ${r.place} [${(cases.find((c) => c[0] === r.place) as (typeof cases)[number])[2].row.at}], ${r.metres.toFixed(3)} m, ${r.sound}: ${r.left.toFixed(2)}, ${r.right.toFixed(2)}, ${r.together.toFixed(2)}`).join("\n")}`);
    for (const r of table) for (const v of [r.left, r.right, r.together]) expect(Number.isFinite(v), r.place).toBe(true);
    // HELD, as measured on 2 December 2026 with the browser these tests start. The mixer's trims of M40 (b) are
    // set against this column: a number that moves here means the mixer's column is measured again.
    const held: Record<string, [number, number, number]> = {
      "Sal's mouth": [-1.46, -1.46, 1.55], "Donnie's mouth": [-6.04, 0.5, 1.37], "Vince's mouth": [0.5, -6.04, 1.37],
      "the radio's shelf": [-0.08, -4.08, 1.37], "the tape's place": [-0.88, -4.88, 0.58], "the fan": [-3.67, -11.31, -2.98],
      "the neon": [-7.11, -2.53, -1.23], "the street": [-1.53, -1.53, 1.48], "the middle of the felt": [-0.58, -0.58, 2.43],
      "the fan (also)": [-3.67, -11.31, -2.98], "the radio's shelf (no band)": [-0.97, -4.97, 0.48], "the radio's shelf (also)": [-0.08, -4.08, 1.37],
    };
    expect(table.map((r) => r.place).sort()).toEqual(Object.keys(held).sort());
    for (const r of table) [r.left, r.right, r.together].forEach((v, i) => expect(Math.abs(v - held[r.place][i]), `${r.place}, ${["left", "right", "together"][i]}: ${v.toFixed(3)} dB`).toBeLessThanOrEqual(0.05));
    // What the rule says and the column shows: a voice, a bed and the radio keep their level whatever the distance;
    // the two men to the sides are one another's mirror; the two sounds of the fan stand at one level.
    expect(table[1].left).toBeCloseTo(table[2].right, 1);
    expect(table[1].right).toBeCloseTo(table[2].left, 1);
    expect(table[9].together).toBeCloseTo(table[5].together, 2);
  }, 120_000);

  // ---- the guard at the master (decision B74) ----
  const plainTone = (db: number, guard: boolean | "curve" | "limiter", hz = 1000): RowJob => ({ row: { id: "test.tone", kind: "sound" }, listed: {}, shape: { what: "tone", hz, db, seconds: 2, channels: [1] }, seconds: 2, room: false, guard, window: [1, 2] });
  const truePeakOf = (a: RowAnswer, fromSeconds = 0.5): number => truePeakDb((a.samples as number[][]).map((x) => Float32Array.from(x.slice(Math.round(fromSeconds * 48000)))));
  const pull = async (a: TakeAnswer): Promise<Float32Array[]> => {
    const channels: Float32Array[] = [];
    for (let ch = 0; ch < 2; ch++) {
      const x = new Float32Array(a.frames);
      for (let from = 0; from < a.frames; from += 480000) {
        const b = Buffer.from(await page.evaluate(([c, f, n]) => soundOffline.chunk(c, f, n), [ch, from, 480000] as [number, number, number]), "base64");
        x.set(new Float32Array(b.buffer, b.byteOffset, b.length / 4), from);
      }
      channels.push(x);
    }
    return channels;
  };

  it("B74 (a): the guard changes nothing under mix.truePeakMaxDb: a 1 kHz tone at -20 dB and one at -2 dB pass within 0.1 dB", async () => {
    for (const db of [-20, -2]) {
      const withGuard = await page.evaluate((j) => soundOffline.renderRow(j, true), plainTone(db, true));
      const without = await page.evaluate((j) => soundOffline.renderRow(j, true), plainTone(db, false));
      const level = withGuard.rmsDb[0] - without.rmsDb[0];
      const peak = truePeakOf(withGuard) - truePeakOf(without);
      console.log(`The guard, MEASURED: a 1 kHz tone at ${db} dB: level with the guard over without ${level.toFixed(4)} dB, true peak with over without ${peak.toFixed(4)} dB.`);
      expect(Math.abs(level)).toBeLessThan(0.1);
      expect(Math.abs(peak)).toBeLessThan(0.1);
      expect(without.peakDb).toBeCloseTo(db, 1);
    }
  }, 60_000);

  // THE KIT'S NUMBER (the lead's B8041 (2)(b), Dec 15, 2026): the page's guard holds the true peak at or under
  // mix.truePeakMaxDb, -1.0 dB, not -0.1 dB as until then. SEEN RED FIRST with the limiter at mix.truePeakMaxDb
  // itself (TUNING.limiterUnderDb 0): the 997 Hz tone at 12 dB read -0.994 dB, and the made-up worst cases below
  // -0.997, -0.947, -0.957, -0.990 and -0.989 dB.
  it("B74 (b), B8041 (2)(b): the guard holds a tone over full scale at or under mix.truePeakMaxDb of true peak", async () => {
    for (const [db, hz] of [[0, 1000], [6, 1000], [12, 997]]) {
      const withGuard = await page.evaluate((j) => soundOffline.renderRow(j, true), plainTone(db, true, hz));
      const without = await page.evaluate((j) => soundOffline.renderRow(j, true), plainTone(db, false, hz));
      console.log(`The guard, MEASURED: a ${hz} Hz tone at ${db} dB: true peak without the guard ${truePeakOf(without).toFixed(3)} dB, with it ${truePeakOf(withGuard).toFixed(3)} dB.`);
      expect(truePeakOf(without)).toBeGreaterThan(db - 0.2);
      expect(truePeakOf(withGuard)).toBeLessThanOrEqual(TUNING.pageTruePeakMaxDb);
    }
    expect(TUNING.pageTruePeakMaxDb).toBe(config.mix.truePeakMaxDb);
  }, 60_000);

  /**
   * The guard's worst case made up from the list: the three loudest one-shots in one tick over a held
   * line, the five beds and the radio. `held` picks the held line: a number n is the line with the
   * n-th highest peak over loudness of the list as it stands (0 the highest), a string is that line by name.
   * The count by hand is made over the WHOLE render, its last second after the take's last tick too:
   * `renderTake` reads the player's count on through that second (found and mended 5 December 2026).
   */
  const guardWorstCase = async (held: number | string): Promise<void> => {
    const list = JSON.parse(readFileSync(resolve("public/audio/manifest.json"), "utf8")) as { items: Record<string, { kind: string; group?: string; pieces: { peakDb?: number; lufs?: number; seconds: number; loop?: boolean }[] }> };
    const shots: { id: string; n: number; peakDb: number }[] = [];
    const lines: { id: string; seconds: number; crest: number; lufs: number; peakDb: number }[] = [];
    let music: string | null = null;
    for (const [id, item] of Object.entries(list.items)) {
      if (item.kind === "music" && music === null) music = id;
      if (item.kind === "line" && typeof item.pieces[0].lufs === "number" && typeof item.pieces[0].peakDb === "number") lines.push({ id, seconds: item.pieces[0].seconds, crest: item.pieces[0].peakDb - item.pieces[0].lufs, lufs: item.pieces[0].lufs, peakDb: item.pieces[0].peakDb });
      if (item.kind !== "sound" || id.startsWith("bed.") || item.pieces.some((p) => p.loop)) continue;
      item.pieces.forEach((p, n) => typeof p.peakDb === "number" && shots.push({ id, n, peakDb: p.peakDb }));
    }
    const loud = shots.sort((a, b) => b.peakDb - a.peakDb || (a.id < b.id ? -1 : 1)).slice(0, 3);
    // The held line: the one whose peak stands highest once it is brought to mix.voiceLufs, or one of those after it, or the one named.
    lines.sort((a, b) => b.crest - a.crest || (a.id < b.id ? -1 : 1));
    const line = (typeof held === "number" ? lines[held] : lines.find((l) => l.id === held)) as (typeof lines)[number];
    expect(loud.length).toBe(3);
    expect(line, `the held line (${held}) is not on the list with a loudness and a peak`).toBeDefined();
    const beds = ["bed.room_tone", "bed.fan_motor", "bed.neon", "bed.street", "bed.radio_static"];
    const ticks = Math.ceil((line.seconds + 1) * config.clock.tickHz);
    // Tick 20: early in the line. Tick 177: the worst of every seventh tick over the line, found by a search on 2 December 2026 (the held line was the C6.21 of that day).
    const tried = [20, 177].filter((at) => at < ticks - 30);
    console.log(`The guard's worst case, THE CASE (read from the list, public/audio/manifest.json): the held line is ${line.id}, number ${lines.indexOf(line) + 1} of ${lines.length} lines by peak over loudness (${line.seconds} s, ${line.lufs} LUFS, peak ${line.peakDb} dB: ${line.crest.toFixed(1)} dB); the take lasts ${ticks} ticks and its render ${(ticks * 48000) / config.clock.tickHz + 48000} frames; the one-shots ${loud.map((s) => `${s.id} piece ${s.n} (${s.peakDb} dB)`).join(", ")} start in tick ${tried.join(" and, in a second take, in tick ")}.`);
    expect(tried.length).toBeGreaterThan(0);
    for (const at of tried) {
      const take: MadeUpTake = {
        ticks,
        rows: [
          ...beds.map((id) => ({ tick: 0, id, kind: "sound", loop: true, key: id })),
          ...(music ? [{ tick: 0, id: music, kind: "music", key: "radio", source: "radio" }] : []),
          { tick: 0, id: line.id, kind: "line", key: "line:Sal" },
          ...loud.map((s) => ({ tick: at, id: s.id, kind: "sound", take: s.n })),
        ],
      } as MadeUpTake;
      const peaks: number[] = [];
      let byHand: GuardCounts | null = null;
      let frames = 0;
      let kept: TakeAnswer["stats"] | null = null;
      for (const guard of [false, true]) {
        const a = await page.evaluate(([t, g]) => soundOffline.renderTake(t, "audio/manifest.json", { guard: g }), [take, guard] as [MadeUpTake, boolean]);
        expect(a.stats.unknown).toBe(0);
        expect(a.stats.notLoaded).toBe(0);
        expect(a.stats.started).toBe(take.rows.length);
        const samples = (await pull(a)) as Float32Array[];
        frames = samples[0].length;
        peaks.push(truePeakDb(samples));
        if (!guard) {
          // The count in plain numbers, on the samples as they stand before the guard (this render has none).
          const exact = guardCounter(Math.pow(10, config.mix.truePeakMaxDb / 20), Math.pow(10, TUNING.guardCeilingDb / 20), 48000, TUNING.guardHoldJoinSeconds);
          exact.take(samples, 0);
          byHand = exact.counts();
          expect(a.stats.guardWatched).toBe(false);
        } else kept = a.stats;
      }
      // M37: the player's own count, read off its graph at every tick, is the count made by hand.
      console.log(`The guard's count, MEASURED on the same case (M37), ${line.id}, tick ${at}: the player's stats say it held ${kept?.guardHolds} times, ${((kept?.guardHeldSeconds ?? 0) * 1000).toFixed(2)} ms in all, deepest ${kept?.guardDeepestDb.toFixed(3)} dB, ${kept?.guardUnseenSeconds.toFixed(3)} s not seen; counted by hand on the samples before the guard, all ${frames} of the render: ${byHand?.holds} times, ${((byHand?.heldSeconds ?? 0) * 1000).toFixed(2)} ms, deepest ${byHand?.deepestDb.toFixed(3)} dB.`);
      expect(kept?.guardWatched).toBe(true);
      expect(kept?.guardUnseenSeconds).toBe(0);
      expect(kept?.guardHolds).toBe(byHand?.holds);
      expect(kept?.guardHeldSeconds).toBeCloseTo(byHand?.heldSeconds ?? -1, 9);
      expect(kept?.guardDeepestDb).toBeCloseTo(byHand?.deepestDb ?? -1, 4);
      console.log(`The guard's worst case, MEASURED: ${loud.map((s) => `${s.id} piece ${s.n} (${s.peakDb} dB)`).join(", ")} started in tick ${at} over ${line.id}, ${beds.length} beds and ${music}: true peak without the guard ${peaks[0].toFixed(3)} dB, with it ${peaks[1].toFixed(3)} dB.`);
      expect(peaks[1]).toBeLessThanOrEqual(config.mix.truePeakMaxDb);
      // Where the sum stays under mix.truePeakMaxDb the guard leaves its peak alone.
      if (peaks[0] < config.mix.truePeakMaxDb - 0.1) expect(Math.abs(peaks[1] - peaks[0])).toBeLessThan(0.1);
    }
  };

  it("B74 (b): the three loudest one-shots of the list in one tick over a held line, the five beds and the radio stay at or under mix.truePeakMaxDb of true peak (B8041 (2)(b))", async () => {
    await guardWorstCase(0);
  }, 180_000);

  // So that the case cannot change unseen as more voice rows are bought: the list's second and third line by peak
  // over loudness are tried as the held line too, each a test of its own, each printing its case. With the test
  // above that is the three lines with the highest peak over loudness, whatever the list holds on the day.
  it("B74 (b): the same over the list's SECOND line by peak over loudness as the held line", async () => {
    await guardWorstCase(1);
  }, 180_000);

  it("B74 (b): the same over the list's THIRD line by peak over loudness as the held line", async () => {
    await guardWorstCase(2);
  }, 180_000);

  // The case that failed on 5 December 2026 (12:34 AM MT) once a new C6.21 made D1.r01 the list's first line by peak
  // over loudness: its take ends at tick 136 (frame 108,800) while two of the one-shots sound on, and three frames
  // (153,710 to 153,712) stand over mix.truePeakMaxDb in the render's last second, where no tick came and the
  // player's count did not read: "expected 1 to be 2". Named, so that it is tried on every list that has it.
  it("B74 (b), M37: the same over D1.r01, a line of 1.26 s whose take ends under the one-shots: the player's count reads the render's last second too", async () => {
    await guardWorstCase("D1.r01");
  }, 180_000);

  it("B74 (c): the guard's delay is under one tick, and is the number written in the README", async () => {
    const one = (guard: boolean): RowJob => ({ row: { id: "test.click", kind: "sound" }, listed: {}, shape: { what: "click", hz: 1000, db: -6, seconds: 0.005, channels: [1] }, seconds: 0.5, room: false, guard, window: [0, 0.5] });
    const first = (a: RowAnswer) => (a.samples as number[][])[0].findIndex((v) => Math.abs(v) > 1e-4);
    const withGuard = await page.evaluate((j) => soundOffline.renderRow(j, true), one(true));
    const without = await page.evaluate((j) => soundOffline.renderRow(j, true), one(false));
    const frames = first(withGuard) - first(without);
    console.log(`The guard's delay, MEASURED: ${frames} frames at 48000 Hz = ${(frames / 48).toFixed(3)} ms (one tick is ${(1000 / config.clock.tickHz).toFixed(2)} ms). The click's peak with the guard ${withGuard.peakDb.toFixed(3)} dB, without ${without.peakDb.toFixed(3)} dB.`);
    expect(frames).toBeGreaterThanOrEqual(0);
    expect(frames / 48000).toBeLessThan(1 / config.clock.tickHz);
    expect(Math.abs(withGuard.peakDb - without.peakDb)).toBeLessThan(0.1);
  }, 60_000);

  // ---- THE LIMITER in front of the fixed curve (the manager's call M41, point 4) ----
  const RATE = 48000;
  // The limiter's own ceiling: mix.truePeakMaxDb less TUNING.limiterUnderDb (B8041 (2)(b)).
  const ceilingDb = limiterCeilingDb(config.mix.truePeakMaxDb);
  const threshold = Math.pow(10, ceilingDb / 20);
  const look = Math.round(TUNING.limiterLookSeconds * RATE);
  const dbOf = (v: number) => (v > 0 ? 20 * Math.log10(v) : -Infinity);

  it("M41: the delay, MEASURED: the limiter's is its look-ahead to the sample, the curve's is its own, the two together are inside one tick", async () => {
    const one = (guard: RowJob["guard"]): RowJob => ({ row: { id: "test.click", kind: "sound" }, listed: {}, shape: { what: "click", hz: 1000, db: -6, seconds: 0.005, channels: [1] }, seconds: 0.5, room: false, guard, window: [0, 0.5] });
    const first = async (guard: RowJob["guard"]) => ((await page.evaluate((j) => soundOffline.renderRow(j, true), one(guard))).samples as number[][])[0].findIndex((v) => Math.abs(v) > 1e-4);
    const off = await first(false);
    const curve = (await first("curve")) - off;
    const limiter = (await first("limiter")) - off;
    const both = (await first(true)) - off;
    console.log(`The delay, MEASURED on a click, frames at 48000 Hz: the limiter alone ${limiter} (${(limiter / 48).toFixed(3)} ms), the fixed curve alone ${curve} (${(curve / 48).toFixed(3)} ms), the page's guard ${both} (${(both / 48).toFixed(3)} ms). One tick is ${(1000 / config.clock.tickHz).toFixed(2)} ms.`);
    expect(limiter).toBe(look);
    expect(both).toBe(limiter + curve);
    expect(both / RATE).toBeLessThan(1 / config.clock.tickHz);
    // The number written in src/sound/README.md.
    expect(both).toBe(413);
  }, 60_000);

  it("M41: under the limiter's ceiling nothing changes, sample for sample after the delay", async () => {
    for (const db of [-20, ceilingDb - 0.01]) {
      const through = (await page.evaluate((j) => soundOffline.renderRow(j, true), plainTone(db, "limiter"))).samples as number[][];
      const plain = (await page.evaluate((j) => soundOffline.renderRow(j, true), plainTone(db, false))).samples as number[][];
      let differ = 0;
      let top = 0;
      for (let ch = 0; ch < 2; ch++) {
        for (let i = 0; i + look < plain[ch].length; i++) {
          if (through[ch][i + look] !== plain[ch][i]) differ++;
          top = Math.max(top, Math.abs(plain[ch][i]));
        }
        for (let i = 0; i < look; i++) if (through[ch][i] !== 0) differ++;
      }
      console.log(`The limiter under its threshold, MEASURED: a 1 kHz tone at ${db.toFixed(2)} dB (highest sample ${dbOf(top).toFixed(3)} dB): ${differ} samples of ${2 * plain[0].length} differ from the same render without it, ${look} frames later.`);
      expect(top).toBeGreaterThan(0.09);
      expect(differ).toBe(0);
    }
  }, 60_000);

  it("M41 proof (i): tones at 110 Hz and 1 kHz driven 3.4 dB over: what the limiter adds is at least 20 dB under what the fixed curve adds", async () => {
    // Everything in one second of the steady tone that is not the tone itself, against the tone.
    const added = (x: number[], hz: number): number => {
      const w = (2 * Math.PI * hz) / RATE;
      let re = 0;
      let im = 0;
      let all = 0;
      for (let i = 0; i < x.length; i++) {
        re += x[i] * Math.cos(w * i);
        im += x[i] * Math.sin(w * i);
        all += x[i] * x[i];
      }
      const tone = (2 * Math.hypot(re, im)) / x.length;
      return dbOf(Math.sqrt(Math.max(0, (2 * all) / x.length - tone * tone)) / tone);
    };
    for (const hz of [110, 1000]) {
      const got: Record<string, number> = {};
      const tops: Record<string, number> = {};
      for (const guard of ["curve", "limiter", true] as const) {
        const a = await page.evaluate((j) => soundOffline.renderRow(j, true), plainTone(config.mix.truePeakMaxDb + 3.4, guard, hz));
        const x = (a.samples as number[][])[0].slice(RATE, 2 * RATE);
        got[String(guard)] = added(x, hz);
        let top = 0;
        for (const v of x) top = Math.max(top, Math.abs(v));
        tops[String(guard)] = dbOf(top);
      }
      console.log(`M41 proof (i), MEASURED, ${hz} Hz: the highest sample of that second: the fixed curve alone ${tops.curve.toFixed(5)} dB, the limiter alone ${tops.limiter.toFixed(5)} dB, the page's guard ${tops.true.toFixed(5)} dB.`);
      // The limiter holds by sample, to the sample, at its own ceiling.
      expect(tops.limiter).toBeLessThanOrEqual(ceilingDb);
      console.log(`M41 proof (i), MEASURED, ${hz} Hz driven 3.4 dB over: all that is not the tone, against the tone: the fixed curve alone ${got.curve.toFixed(1)} dB, the limiter alone ${got.limiter.toFixed(1)} dB, the page's guard (the limiter, then the curve) ${got.true.toFixed(1)} dB.`);
      expect(got.curve).toBeGreaterThan(-18);
      expect(got.curve).toBeLessThan(-16);
      for (const mine of [got.limiter, got.true]) {
        expect(mine).toBeLessThanOrEqual(-37);
        expect(mine).toBeLessThanOrEqual(got.curve - 20);
      }
    }
  }, 60_000);

  it("M41: the limiter on the browser's graph gives the samples of src/sound/limiter.ts run over the same sound, bit for bit", async () => {
    // A tone 6 dB over that starts and stops: the gain falls, holds and comes back in the render.
    const job = (guard: RowJob["guard"]): RowJob => ({ row: { id: "test.tone", kind: "sound" }, listed: {}, shape: { what: "tone", hz: 440, db: config.mix.truePeakMaxDb + 6, seconds: 0.4, channels: [1] }, seconds: 1.2, room: false, guard, window: [0, 1.2] });
    const plain = ((await page.evaluate((j) => soundOffline.renderRow(j, true), job(false))).samples as number[][]).map((x) => Float32Array.from(x));
    const through = ((await page.evaluate((j) => soundOffline.renderRow(j, true), job("limiter"))).samples as number[][]).map((x) => Float32Array.from(x));
    const core = limiterCore(RATE, threshold, TUNING.limiterLookSeconds, TUNING.limiterReleaseSeconds, TUNING.limiterLandOver);
    const n = plain[0].length;
    const want = [new Float32Array(n), new Float32Array(n)];
    const gain = new Float32Array(n);
    core.run(plain[0], plain[1], want[0], want[1], n, gain);
    let deepest = 1;
    for (const g of gain) deepest = Math.min(deepest, g);
    let top = 0;
    for (const x of through) for (const v of x) top = Math.max(top, Math.abs(v));
    console.log(`The limiter in the browser against the same function in node, MEASURED: ${n} frames, deepest gain ${dbOf(deepest).toFixed(3)} dB, highest sample after it ${dbOf(top).toFixed(4)} dB.`);
    expect(dbOf(deepest)).toBeLessThan(-5.9);
    expect(top).toBeLessThanOrEqual(threshold);
    expect(Buffer.from(through[0].buffer).equals(Buffer.from(want[0].buffer))).toBe(true);
    expect(Buffer.from(through[1].buffer).equals(Buffer.from(want[1].buffer))).toBe(true);
  }, 60_000);
});

