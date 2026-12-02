// The one rule of levels (src/sound/levels.ts; kit/12-SOUND.md, section 8; the manager's call M31).
// Arithmetic on listed numbers: nobody here can hear, and none of these says how anything sounds.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import soundsRaw from "../sound/sounds.json";
import { config } from "../src/core/config";
import { BED_IDS } from "../src/sound/book";
import { liveLevelOf } from "../src/sound/player";
import { TUNING } from "../src/sound/tuning";
import { readManifest, type Manifest } from "../src/sound/manifest";
import { bedIdsFrom, classOf, fallsWithDistance, gainDbOf, isBedRow, plainDbOf, targetLufsOf, type LevelClass } from "../src/sound/levels";

const mix = config.mix;
const rows = (soundsRaw as { sounds: { id: string; group: string; order: number; kind: string }[] }).sounds;

describe("the gain of a piece, by its class", () => {
  it("brings a voice to mix.voiceLufs by its listed loudness", () => {
    const a = gainDbOf("voice", { lufs: -23.4, peakDb: -9 }, mix);
    expect(a.gainDb).toBeCloseTo(mix.voiceLufs + 23.4, 12);
    expect(a).toMatchObject({ class: "voice", targetLufs: mix.voiceLufs, heldByPeakDb: 0, missing: null });
  });
  it("never gives a voice a gain that puts its own peak over mix.truePeakMaxDb (decision B50)", () => {
    // By loudness: +7.1 dB more than its peak allows.
    const lufs = -30;
    const peakDb = mix.truePeakMaxDb - (mix.voiceLufs - lufs) + 7.1;
    const a = gainDbOf("voice", { lufs, peakDb }, mix);
    expect(a.gainDb).toBeCloseTo(mix.truePeakMaxDb - peakDb, 12);
    expect(a.gainDb + peakDb).toBeLessThanOrEqual(mix.truePeakMaxDb + 1e-12);
    expect(a.heldByPeakDb).toBeCloseTo(7.1, 9);
    // One that its peak does not hold is set by its loudness alone.
    expect(gainDbOf("voice", { lufs: -17.3, peakDb: -1.4 }, mix).gainDb).toBeCloseTo(mix.voiceLufs + 17.3, 12);
  });
  it("brings a bed to mix.bedsBelowVoiceDb under the voices, whatever level its file has", () => {
    for (const lufs of [-12.5, -43, -61.2]) {
      const a = gainDbOf("bed", { lufs, peakDb: -3 }, mix);
      expect(a.gainDb + lufs).toBeCloseTo(mix.voiceLufs - mix.bedsBelowVoiceDb, 12);
      expect(a.missing).toBeNull();
    }
  });
  it("brings the radio to mix.radioBelowVoiceDb under the voices by the whole file's listed loudness", () => {
    const a = gainDbOf("radio", { lufs: config.music.matchLufs, peakDb: -1.8 }, mix);
    expect(a.gainDb).toBeCloseTo(mix.voiceLufs - mix.radioBelowVoiceDb - config.music.matchLufs, 12);
    expect(a.targetLufs).toBe(mix.voiceLufs - mix.radioBelowVoiceDb);
  });
  it("leaves a plain sound as loud as its file, with or without a number", () => {
    expect(gainDbOf("sound", { lufs: -30, peakDb: -2 }, mix)).toMatchObject({ gainDb: 0, targetLufs: null, missing: null });
    expect(gainDbOf("sound", {}, mix)).toMatchObject({ gainDb: 0, missing: null });
    expect(gainDbOf("sound", null, mix)).toMatchObject({ gainDb: 0, missing: null });
  });
  it("says so when a number is missing, and never answers a silent 0 for a class with a level", () => {
    for (const piece of [undefined, null, {}, { peakDb: -3 }, { lufs: null }, { lufs: Number.NEGATIVE_INFINITY }, { lufs: Number.NaN }]) {
      for (const cls of ["voice", "bed", "radio"] as LevelClass[]) {
        const a = gainDbOf(cls, piece, mix);
        expect(a.missing, `${cls} ${JSON.stringify(piece)}`).toBe("lufs");
        expect(a.gainDb).toBe(plainDbOf(cls, mix));
      }
    }
    expect(plainDbOf("bed", mix)).toBe(-mix.bedsBelowVoiceDb);
    expect(plainDbOf("radio", mix)).toBe(-mix.radioBelowVoiceDb);
    expect(plainDbOf("voice", mix)).toBe(0);
    // A voice with a loudness and no peak is set by its loudness, and the answer says the peak was not checked.
    expect(gainDbOf("voice", { lufs: -25 }, mix)).toMatchObject({ gainDb: mix.voiceLufs + 25, missing: "peakDb" });
  });
  it("names the level of each class from the config alone", () => {
    expect(targetLufsOf("voice", mix)).toBe(mix.voiceLufs);
    expect(targetLufsOf("bed", mix)).toBe(mix.voiceLufs - mix.bedsBelowVoiceDb);
    expect(targetLufsOf("radio", mix)).toBe(mix.voiceLufs - mix.radioBelowVoiceDb);
    expect(targetLufsOf("sound", mix)).toBeNull();
  });
});

describe("which rows are beds, and which class a row is", () => {
  it("takes the rows of the group beds of sound/sounds.json, and no other (decision B60)", () => {
    const beds = bedIdsFrom(rows);
    expect([...beds].sort()).toEqual(rows.filter((r) => r.group === "beds").map((r) => r.id).sort());
    expect([...BED_IDS].sort()).toEqual([...beds].sort());
    expect(beds.size).toBe(10);
    // A loop of a thing done at the table keeps its own level.
    for (const id of ["pour.stream", "lighter.flame", "tape.hiss", "spray.stream", "flare.burn", "ext.blast", "clip.buzz", "clip.cut"]) {
      expect(rows.find((r) => r.id === id)?.kind, id).toBe("loop");
      expect(beds.has(id), id).toBe(false);
    }
    expect(isBedRow({ group: "beds" })).toBe(true);
    expect(isBedRow({ group: "drinks" })).toBe(false);
  });
  it("reads a line as a voice, music as the radio, a bed as a bed, the rest as plain sounds", () => {
    expect(classOf({ id: "A1.01", kind: "line" }, BED_IDS)).toBe("voice");
    expect(classOf({ id: "radio.apero_hour", kind: "music" }, BED_IDS)).toBe("radio");
    expect(classOf({ id: "tape.donnie", kind: "music" }, BED_IDS)).toBe("radio");
    expect(classOf({ id: "bed.radio_static", kind: "sound" }, BED_IDS)).toBe("bed");
    expect(classOf({ id: "street.siren_pass", kind: "sound" }, BED_IDS)).toBe("bed");
    expect(classOf({ id: "cards.deal", kind: "sound" }, BED_IDS)).toBe("sound");
    expect(classOf({ id: "pour.stream", kind: "sound" }, BED_IDS)).toBe("sound");
  });
  it("lets only a plain sound fall with its distance from the head (decision B61)", () => {
    expect((["voice", "bed", "radio", "sound"] as LevelClass[]).map(fallsWithDistance)).toEqual([false, false, false, true]);
  });
});

// THE TWO PLAYERS ON ONE LEVEL (the manager's call M31). The mixer's side is `mixerGainOf` of
// tools/mix.mjs: the gain it would give a row, without rendering. The live side is `liveLevelOf` of
// src/sound/player.ts: the gain the player sets on the row's own gain node. Both before the row's
// own `gain`, which is one number for both.
const MAX_APART_DB = 1.5;
const LOOP_IDS = rows.filter((r) => r.kind === "loop").map((r) => r.id);
const EIGHT = LOOP_IDS.filter((id) => !BED_IDS.has(id));

interface MixerAnswer { class: string; gainDb: number | null; lufs?: number | null; peakDb?: number | null; from?: string; why?: string }
type MixerGainOf = (row: Record<string, unknown>, cfg: unknown, o: { base: string }) => MixerAnswer;
interface Compared { id: string; piece: number; cls: string; mixerClass: string; mixerDb: number; liveDb: number; apartDb: number; pinnedDb: number; why: string }

/** The rows this test is about: every piece of every bed and loop on the list, and every music item. */
const rowsOf = (list: Manifest) => {
  const out: { id: string; kind: "sound" | "music"; source: string | null; piece: number; lufs: number | undefined; peakDb: number | undefined }[] = [];
  for (const id of [...new Set([...BED_IDS, ...LOOP_IDS])]) {
    const item = list.items[id];
    if (!item) continue;
    item.pieces.forEach((p, i) => out.push({ id, kind: "sound", source: null, piece: i, lufs: p.lufs, peakDb: p.peakDb }));
  }
  for (const [id, item] of Object.entries(list.items)) {
    if ((item.kind as string) !== "music") continue;
    // The radio's pieces come out of the radio. The tape comes out of a thing (the boombox).
    const source = config.music.tape?.id === id ? "thing:boombox" : "radio";
    item.pieces.forEach((p, i) => out.push({ id, kind: "music", source, piece: i, lufs: p.lufs, peakDb: p.peakDb }));
  }
  return out;
};
const hasLevel = (lufs: unknown): lufs is number => typeof lufs === "number" && Number.isFinite(lufs);

/** Every row of the list that has its number, with both players' gains; and the ones without. */
const compare = (list: Manifest, mixerGainOf: MixerGainOf, cfg: unknown, base: string) => {
  const all = rowsOf(list);
  const compared: Compared[] = [];
  const skipped: string[] = [];
  for (const r of all) {
    if (!hasLevel(r.lufs)) {
      skipped.push(`${r.id} piece ${r.piece + 1}`);
      continue;
    }
    const row = { tick: 0, action: "play", id: r.id, kind: r.kind, at: null, source: r.source, gain: 1, take: r.piece, rate: 1, loop: false, key: null, offsetTicks: 0, fadeTicks: 0 };
    const mixer = mixerGainOf(row, cfg, { base });
    const live = liveLevelOf(row, { lufs: r.lufs, peakDb: r.peakDb }, mix);
    // The one difference that is meant: the tape out of the boombox stands TUNING.tapeAboveRadioDb over
    // the radio in the live player (kit/12-SOUND.md, section 7), and the mixer has no such number yet.
    const pinnedDb = r.kind === "music" && r.source !== "radio" ? TUNING.tapeAboveRadioDb : 0;
    // A mixer with no gain for the row (no file, no number) is a row apart, never a row let through.
    const mixerDb = typeof mixer.gainDb === "number" ? mixer.gainDb : Number.NaN;
    compared.push({ id: r.id, piece: r.piece, cls: live.class, mixerClass: mixer.class, mixerDb, liveDb: live.gainDb, apartDb: live.gainDb - pinnedDb - mixerDb, pinnedDb, why: mixer.why ?? "" });
  }
  const over = compared.filter((c) => !(Math.abs(c.apartDb) <= MAX_APART_DB));
  return { rows: all.length, compared, skipped, over };
};
const said = (c: Compared) => `${c.id} piece ${c.piece + 1} (live ${c.cls}, mixer ${c.mixerClass}): the mixer ${Number.isFinite(c.mixerDb) ? `${c.mixerDb.toFixed(2)} dB` : `has no gain${c.why ? ` (${c.why})` : ""}`}, the live player ${(c.liveDb - c.pinnedDb).toFixed(2)} dB${Number.isFinite(c.apartDb) ? `, ${Math.abs(c.apartDb).toFixed(2)} dB apart` : ""}`;

const shippedList = (): Manifest => readManifest(JSON.parse(readFileSync("public/audio/manifest.json", "utf8"))).manifest;
const shippedConfig = (): unknown => JSON.parse(readFileSync("config/showcase.json", "utf8"));
// @ts-expect-error tools/mix.mjs is plain JavaScript with no types of its own.
const mixerModule = async (): Promise<Record<string, unknown>> => (await import("../tools/mix.mjs")) as Record<string, unknown>;
const NO_MIXER = "tools/mix.mjs does not export mixerGainOf(row, cfg, { base }): the mixer's gain of a row cannot be read without rendering, and the two players cannot be compared";

describe("the mixer and the live player set one level (M31)", () => {
  it("fails on one row that is over 1.5 dB apart, and on no row at 1.5 dB (the check of the check)", () => {
    // A made-up list and a stand-in for the mixer that goes by the same rule, then is moved.
    const list = { version: 2, sets: {}, items: {
      "bed.room_tone": { kind: "loop", pieces: [{ file: "sfx/bed.room_tone", seconds: 31, lufs: -40.4, peakDb: -26 }] },
      "fan.tick": { kind: "sound", pieces: [{ file: "sfx/fan.tick.1", seconds: 1, lufs: -26.9, peakDb: -11 }, { file: "sfx/fan.tick.2", seconds: 1, lufs: -25.9, peakDb: -8.5 }] },
      "pour.stream": { kind: "loop", pieces: [{ file: "sfx/pour.stream", seconds: 4, lufs: -43.3, peakDb: -19.1 }] },
      "bed.neon": { kind: "loop", pieces: [{ file: "sfx/bed.neon", seconds: 20, peakDb: -28.7 }] },
      "radio.apero_hour": { kind: "music", pieces: [{ file: "music/radio.apero_hour", seconds: 283, lufs: -18, peakDb: -2 }] },
      "tape.donnie": { kind: "music", pieces: [{ file: "music/tape.donnie", seconds: 192.1, lufs: -18, peakDb: -6.5 }] },
    } } as unknown as Manifest;
    const sameRule = (offBy: Record<string, number>): MixerGainOf => (row) => {
      const id = row.id as string;
      const piece = list.items[id].pieces[row.take as number];
      const cls = classOf({ id, kind: row.kind as "sound" | "music" }, BED_IDS);
      return { class: cls, gainDb: gainDbOf(cls, piece, mix).gainDb + (offBy[`${id}.${row.take}`] ?? 0), lufs: piece.lufs ?? null, peakDb: piece.peakDb ?? null, from: "a stand-in" };
    };
    const level = compare(list, sameRule({}), null, ".");
    expect(level.rows).toBe(7);
    expect(level.compared.length).toBe(6);
    expect(level.skipped).toEqual(["bed.neon piece 1"]);
    expect(level.over).toEqual([]);
    // The tape is compared after its one meant difference is taken off.
    expect(level.compared.find((c) => c.id === "tape.donnie")).toMatchObject({ pinnedDb: TUNING.tapeAboveRadioDb, apartDb: 0 });
    expect(compare(list, sameRule({ "fan.tick.1": 1.5 }), null, ".").over).toEqual([]);
    const one = compare(list, sameRule({ "fan.tick.1": 1.51 }), null, ".").over;
    expect(one.map((c) => `${c.id}.${c.piece}`)).toEqual(["fan.tick.1"]);
    expect(compare(list, sameRule({ "radio.apero_hour.0": -1.6, "pour.stream.0": 2 }), null, ".").over.map((c) => c.id).sort()).toEqual(["pour.stream", "radio.apero_hour"]);
    // A mixer with no answer for a row is a row over, never a row let through.
    expect(compare(list, () => ({ class: "bed", gainDb: null, why: "no file" }), null, ".").over.length).toBe(6);
    expect(compare(list, () => ({ class: "bed", gainDb: Number.NaN }), null, ".").over.length).toBe(6);
  });
  it("has the mixer's gain of a row to read: tools/mix.mjs exports mixerGainOf", async () => {
    expect(typeof (await mixerModule()).mixerGainOf, NO_MIXER).toBe("function");
  });
  it("calls the same rows beds as the mixer does: the ten of group beds (decision B60)", async () => {
    const bedIdsOf = (await mixerModule()).bedIdsOf as (base?: string) => Set<string>;
    const mixers = [...bedIdsOf(process.cwd())].sort();
    const only = { mixer: mixers.filter((id) => !BED_IDS.has(id)), live: [...BED_IDS].filter((id) => !mixers.includes(id)).sort() };
    expect(only, `beds of the mixer alone: ${only.mixer.join(", ") || "none"}; of the live player alone: ${only.live.join(", ") || "none"}. The eight loops that are plain sounds: ${EIGHT.join(", ")}`).toEqual({ mixer: [], live: [] });
  });
  it("gives every bed, every loop and every music item on the list a gain within 1.5 dB of the mixer's", async () => {
    const mixerGainOf = (await mixerModule()).mixerGainOf as MixerGainOf | undefined;
    const list = shippedList();
    const all = rowsOf(list);
    // THE FLOOR, from the list: every row of the list that carries its number is compared.
    const floor = all.filter((r) => hasLevel(r.lufs)).length;
    if (typeof mixerGainOf !== "function") throw new Error(`${NO_MIXER}. The list has ${all.length} such rows, ${floor} with lufs.`);
    const c = compare(list, mixerGainOf, shippedConfig(), process.cwd());
    console.log(`M31: ${c.rows} rows of beds, loops and music on the list; ${c.compared.length} compared, ${c.skipped.length} skipped for no lufs on the list${c.skipped.length ? ` (${c.skipped.join(", ")})` : ""}; the widest ${c.compared.length ? Math.max(...c.compared.map((x) => Math.abs(x.apartDb))).toFixed(3) : "none"} dB apart.`);
    expect(c.compared.length).toBe(floor);
    expect(c.compared.length + c.skipped.length).toBe(all.length);
    // Once any bed carries its number, every bed on the list is compared: none slips through as skipped.
    const beds = all.filter((r) => BED_IDS.has(r.id));
    if (beds.some((r) => hasLevel(r.lufs))) expect(c.skipped.filter((s) => BED_IDS.has(s.split(" piece ")[0])), "beds on the list with no lufs").toEqual([]);
    // The same for the music, once it ships.
    const music = all.filter((r) => r.kind === "music");
    if (music.length) expect(music.filter((r) => !hasLevel(r.lufs)).map((r) => r.id), "music on the list with no lufs").toEqual([]);
    expect(c.over.map(said), "rows over 1.5 dB apart").toEqual([]);
  });
  it("reads a row's piece by the same number as the mixer: the place in the list is the piece's index", () => {
    // The live player takes pieces[row.take]; the mixer takes the piece whose `index` is row.take.
    const raw = JSON.parse(readFileSync("public/audio/manifest.json", "utf8")) as { items: Record<string, { kind: string; pieces: { index?: number }[] }> };
    const apart = Object.entries(raw.items).filter(([, item]) => item.kind !== "line" && item.kind !== "music" && item.pieces.some((p, i) => p.index !== i)).map(([id]) => id);
    expect(Object.keys(raw.items).length).toBeGreaterThan(100);
    expect(apart).toEqual([]);
  });
});

// The room of both players (M36) is held in tests/livesound.room.test.ts (its kind, points a to e)
// and in tests/livesound.roomfeed.test.ts (the feed, in the live player and beside the mixer).
