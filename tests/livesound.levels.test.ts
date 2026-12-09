// The one rule of levels (src/sound/levels.ts; kit/12-SOUND.md, section 8; the manager's call M31).
// Arithmetic on listed numbers: nobody here can hear, and none of these says how anything sounds.
import { existsSync, readFileSync } from "node:fs";
import { relative } from "node:path";
import { describe, expect, it } from "vitest";
import soundsRaw from "../sound/sounds.json";
import { config } from "../src/core/config";
import { BED_IDS } from "../src/sound/book";
import { createSound } from "../src/sound/index";
import { bandOf, checkBands, liveLevelOf } from "../src/sound/player";
import { FakeAudio } from "../src/sound/testing/fake-audio";
import { madeUpSite } from "../src/sound/testing/night";
import { TUNING } from "../src/sound/tuning";
import { readManifest, type Manifest } from "../src/sound/manifest";
import { SoundListError, bedIdsFrom, classOf, fallsWithDistance, gainDbOf, isBedRow, plainDbOf, targetLufsOf, type LevelClass } from "../src/sound/levels";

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
  const out: { id: string; kind: "sound" | "music"; source: string | null; piece: number; lufs: number | undefined; peakDb: number | undefined; lufsAfterBand: number | undefined }[] = [];
  for (const id of [...new Set([...BED_IDS, ...LOOP_IDS])]) {
    const item = list.items[id];
    if (!item) continue;
    item.pieces.forEach((p, i) => out.push({ id, kind: "sound", source: null, piece: i, lufs: p.lufs, peakDb: p.peakDb, lufsAfterBand: p.lufsAfterBand }));
  }
  for (const [id, item] of Object.entries(list.items)) {
    if ((item.kind as string) !== "music") continue;
    // The radio's pieces come out of the radio. The tape comes out of a thing (the boombox).
    const source = config.music.tape?.id === id ? "thing:boombox" : "radio";
    item.pieces.forEach((p, i) => out.push({ id, kind: "music", source, piece: i, lufs: p.lufs, peakDb: p.peakDb, lufsAfterBand: p.lufsAfterBand }));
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
    // A row that plays through a band is read by its lufsAfterBand in both players (M39).
    const live = liveLevelOf(row, { lufs: r.lufs, peakDb: r.peakDb, lufsAfterBand: r.lufsAfterBand }, mix);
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
// The lead's B4117 (6), Dec 8, 2026: the mixer gives a row a gain only where one of the files it would read is on
// the disk (tools/mix.mjs: candidates). On a tree that leaves audio/**/*.wav out to save room such a row is named
// here, with the paths the mixer looked at, before the two players are compared.
type Candidates = (row: Record<string, unknown>, cfg: unknown, o: { base: string; manifest: unknown }) => { file: string }[];
const noFileOf = async (rows: Record<string, unknown>[]): Promise<string[]> => {
  const m = await mixerModule();
  const candidates = m.candidates as Candidates;
  const manifest = (m.readManifest as (base: string) => unknown)(process.cwd());
  return rows.flatMap((row) => {
    const files = candidates(row, shippedConfig(), { base: process.cwd(), manifest }).map((c) => relative(process.cwd(), c.file));
    return files.length && !files.some((f) => existsSync(f)) ? [`the row ${String(row.id)} piece ${Number(row.take) + 1}: the mixer reads ${files.join(" or ")}, and this tree holds no such file (the file is not on the disk)`] : [];
  });
};
const NO_FILE = "the mixer has no gain for a row whose file is not on the disk, and the two players cannot be compared on a tree without it";
const NO_MIXER = "tools/mix.mjs does not export mixerGainOf(row, cfg, { base }): the mixer's gain of a row cannot be read without rendering, and the two players cannot be compared";

describe("the mixer and the live player set one level (M31)", () => {
  it("fails on one row that is over 1.5 dB apart, and on no row at 1.5 dB (the check of the check)", () => {
    // A made-up list and a stand-in for the mixer that goes by the same rule, then is moved.
    const list = { version: 2, sets: {}, items: {
      "bed.room_tone": { kind: "loop", pieces: [{ file: "sfx/bed.room_tone", seconds: 31, lufs: -40.4, peakDb: -26 }] },
      "fan.tick": { kind: "sound", pieces: [{ file: "sfx/fan.tick.1", seconds: 1, lufs: -26.9, peakDb: -11 }, { file: "sfx/fan.tick.2", seconds: 1, lufs: -25.9, peakDb: -8.5 }] },
      "pour.stream": { kind: "loop", pieces: [{ file: "sfx/pour.stream", seconds: 4, lufs: -43.3, peakDb: -19.1 }] },
      "bed.neon": { kind: "loop", pieces: [{ file: "sfx/bed.neon", seconds: 20, peakDb: -28.7 }] },
      "radio.apero_hour": { kind: "music", pieces: [{ file: "music/radio.apero_hour", seconds: 283, lufs: -18, lufsAfterBand: -23.6, peakDb: -2 }] },
      "tape.donnie": { kind: "music", pieces: [{ file: "music/tape.donnie", seconds: 192.1, lufs: -18, lufsAfterBand: -17.4, peakDb: -6.5 }] },
    } } as unknown as Manifest;
    const sameRule = (offBy: Record<string, number>): MixerGainOf => (row) => {
      const id = row.id as string;
      const piece = list.items[id].pieces[row.take as number];
      const cls = classOf({ id, kind: row.kind as "sound" | "music" }, BED_IDS);
      const band = bandOf({ id, kind: row.kind as "sound" | "music", source: row.source as string | null });
      return { class: cls, gainDb: gainDbOf(cls, piece, mix, { band, id }).gainDb + (offBy[`${id}.${row.take}`] ?? 0), lufs: piece.lufs ?? null, peakDb: piece.peakDb ?? null, from: "a stand-in" };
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
    const noFile = await noFileOf(all.filter((r) => hasLevel(r.lufs)).map((r) => ({ id: r.id, kind: r.kind, source: r.source, take: r.piece, loop: false })));
    expect(noFile, `rows of beds, loops and music with no file of the mixer's in this tree: ${noFile.length} of ${floor}; ${NO_FILE}`).toEqual([]);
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
  it("B89: a song through the radio's band, the tape and the static get one gain in the two players, both read from lufsAfterBand (M39)", async () => {
    const mixerGainOf = (await mixerModule()).mixerGainOf as ((row: Record<string, unknown>, cfg: unknown, o: { base: string }) => MixerAnswer & { band?: number[]; beforeBandLufs?: number | null }) | undefined;
    if (typeof mixerGainOf !== "function") throw new Error(NO_MIXER);
    const list = shippedList();
    const cases = [
      { row: { id: config.music.radio[2].id, kind: "music", source: "radio" }, band: TUNING.radioBandHz },
      ...config.music.radio.filter((_, i) => i !== 2).map(({ id }) => ({ row: { id, kind: "music" as const, source: "radio" }, band: TUNING.radioBandHz })),
      { row: { id: "tape.donnie", kind: "music", source: "thing:boombox" }, band: TUNING.tapeBandHz },
      { row: { id: "bed.radio_static", kind: "sound", source: "radio" }, band: TUNING.radioBandHz },
    ] as const;
    const noFile = await noFileOf(cases.map((c) => ({ take: 0, loop: c.row.kind === "sound", ...c.row })));
    expect(noFile, `rows through a band with no file of the mixer's in this tree: ${noFile.length} of ${cases.length}; ${NO_FILE}`).toEqual([]);
    const said: string[] = [];
    for (const c of cases) {
      const piece = list.items[c.row.id].pieces[0];
      const live = liveLevelOf(c.row, piece, mix);
      const mixer = mixerGainOf({ tick: 0, key: null, take: 0, loop: c.row.kind === "sound", stop: false, ...c.row }, shippedConfig(), { base: process.cwd() });
      said.push(`${c.row.id}: live ${live.gainDb.toFixed(2)} dB, mixer ${mixer.gainDb?.toFixed(2)} dB, the mixer's loudness ${mixer.lufs} (${mixer.from}) through ${JSON.stringify(mixer.band ?? null)}, the list's lufsAfterBand ${piece.lufsAfterBand}, lufs ${piece.lufs}`);
      expect(bandOf(c.row), c.row.id).toEqual(c.band);
      // The mixer plays it through the same band, and reads the same number of the list.
      expect(mixer.band, c.row.id).toEqual([...c.band]);
      expect(mixer.lufs, c.row.id).toBe(piece.lufsAfterBand);
      expect(mixer.from, c.row.id).toMatch(/^listed/);
      // One gain: the tape's one meant difference is on the live side alone and is taken off (M31).
      const pinned = c.row.id === "tape.donnie" ? TUNING.tapeAboveRadioDb : 0;
      expect(Math.abs(live.gainDb - pinned - (mixer.gainDb as number)), c.row.id).toBeLessThanOrEqual(0.01);
      // And it is not the gain the file's own loudness would give, where the two numbers differ.
      if (Math.abs((piece.lufs as number) - (piece.lufsAfterBand as number)) > 0.1) expect(Math.abs(live.gainDb - pinned - gainDbOf(live.class, piece, mix).gainDb), c.row.id).toBeGreaterThan(0.1);
    }
    console.log(`B89, the two players through the band, MEASURED from the list: ${said.join("; ")}.`);
  });
  it("reads a row's piece by the same number as the mixer: the place in the list is the piece's index", () => {
    // The live player takes pieces[row.take]; the mixer takes the piece whose `index` is row.take.
    const raw = JSON.parse(readFileSync("public/audio/manifest.json", "utf8")) as { items: Record<string, { kind: string; pieces: { index?: number }[] }> };
    const apart = Object.entries(raw.items).filter(([, item]) => item.kind !== "line" && item.kind !== "music" && item.pieces.some((p, i) => p.index !== i)).map(([id]) => id);
    expect(Object.keys(raw.items).length).toBeGreaterThan(100);
    expect(apart).toEqual([]);
  });
});

// LEVELLED AS HEARD (addendum 011, the manager's call M39): a piece that plays through a band is
// levelled by its loudness after that band. The list carries that number as `lufsAfterBand`.
describe("levelled as heard: a piece that plays through a band (M39)", () => {
  const radio = TUNING.radioBandHz;
  const target = mix.voiceLufs - mix.radioBelowVoiceDb;
  it("keeps the two bands as they are: the radio's [300, 3400] Hz, the tape's [90, 9000] Hz", () => {
    expect(TUNING.radioBandHz).toEqual([300, 3400]);
    expect(TUNING.tapeBandHz).toEqual([90, 9000]);
  });
  it("reads lufsAfterBand, not lufs, for a piece that plays through a band, and changes nothing else", () => {
    const piece = { lufs: -22, lufsAfterBand: -27.59, peakDb: -2 };
    expect(gainDbOf("radio", piece, mix, { band: radio, id: "radio.made_up" })).toEqual({ class: "radio", gainDb: target + 27.59, targetLufs: target, heldByPeakDb: 0, missing: null });
    // No band: the file's own loudness, as before.
    expect(gainDbOf("radio", piece, mix).gainDb).toBeCloseTo(target + 22, 12);
    expect(gainDbOf("radio", piece, mix, { band: null, id: "radio.made_up" }).gainDb).toBeCloseTo(target + 22, 12);
    // A bed through the radio's band (the static): the same reading.
    expect(gainDbOf("bed", { lufs: -43.2, lufsAfterBand: -41.87 }, mix, { band: radio, id: "bed.radio_static" }).gainDb).toBeCloseTo(mix.voiceLufs - mix.bedsBelowVoiceDb + 41.87, 12);
    // A plain sound is set by no loudness: a band changes nothing for it, and it needs no number.
    expect(gainDbOf("sound", { lufs: -30 }, mix, { band: TUNING.tapeBandHz, id: "tape.hiss" })).toMatchObject({ gainDb: 0, missing: null });
  });
  it("stops with an error that names the row where a piece plays through a band and the list gives no lufsAfterBand", () => {
    expect(() => gainDbOf("radio", { lufs: -22, peakDb: -2 }, mix, { band: radio, id: "radio.made_up" })).toThrow(/radio\.made_up.*300 to 3400 Hz.*lufsAfterBand.*M39/s);
    expect(() => gainDbOf("bed", { lufs: -43.2 }, mix, { band: radio, id: "bed.radio_static" })).toThrow(/bed\.radio_static.*lufsAfterBand/s);
    // The error carries a short code, the row and the band, beside its sentence.
    let caught: unknown = null;
    try {
      liveLevelOf({ id: "tape.donnie", kind: "music", source: "thing:boombox" }, { lufs: -23.4 }, mix);
    } catch (e) {
      caught = e;
    }
    expect(caught).toBeInstanceOf(SoundListError);
    expect(caught).toMatchObject({ code: "no-lufs-after-band", row: "tape.donnie", band: [90, 9000] });
    expect(() => liveLevelOf({ id: "radio.apero_hour", kind: "music", source: "radio" }, { lufs: -22, peakDb: -2 }, mix)).toThrow(/radio\.apero_hour.*lufsAfterBand/s);
    expect(() => liveLevelOf({ id: "tape.donnie", kind: "music", source: "thing:boombox" }, { lufs: -23.4 }, mix)).toThrow(/tape\.donnie.*90 to 9000 Hz.*lufsAfterBand/s);
    expect(() => liveLevelOf({ id: "bed.radio_static", kind: "sound", source: "radio" }, { lufs: -43.2 }, mix)).toThrow(/bed\.radio_static/);
    // A piece with no loudness at all is not this error: it is the row with no level, named and counted as before (M31).
    expect(liveLevelOf({ id: "radio.apero_hour", kind: "music", source: "radio" }, { peakDb: -2 }, mix)).toMatchObject({ missing: "lufs", gainDb: -mix.radioBelowVoiceDb });
  });
  it("says which rows play through a band: the songs and the static through the radio's, the tape through its own, nothing else", () => {
    expect(bandOf({ id: config.music.radio[0].id, kind: "music", source: "radio" })).toEqual(TUNING.radioBandHz);
    expect(bandOf({ id: "bed.radio_static", kind: "sound", source: "radio" })).toEqual(TUNING.radioBandHz);
    expect(bandOf({ id: "tape.donnie", kind: "music", source: "thing:boombox" })).toEqual(TUNING.tapeBandHz);
    expect(bandOf({ id: "tape.hiss", kind: "sound", source: "thing:boombox" })).toEqual(TUNING.tapeBandHz);
    for (const row of [{ id: "A1.01", kind: "line", source: "Sal.mouth" }, { id: "bed.room_tone", kind: "sound", source: "room" }, { id: "cards.deal", kind: "sound", source: "seat:Sal" }] as const) expect(bandOf(row), row.id).toBeNull();
  });
  it("finds lufsAfterBand on the list for every piece that plays through a band and is set by a loudness, so no row of a night stops the player", () => {
    const list = shippedList();
    const through = rowsOf(list).filter((r) => bandOf(r) !== null && classOf(r, BED_IDS) !== "sound");
    const without = through.filter((r) => typeof r.lufsAfterBand !== "number").map((r) => `${r.id} piece ${r.piece + 1}`);
    console.log(`M39, the list: ${through.length} pieces play through a band and are set by a loudness (${through.map((r) => `${r.id} ${r.lufs} before, ${r.lufsAfterBand} after`).join("; ")}); without lufsAfterBand: ${without.join(", ") || "none"}.`);
    expect(through.length).toBeGreaterThanOrEqual(config.music.radio.length + 1);
    expect(without, "pieces that play through a band with no lufsAfterBand on the list").toEqual([]);
    for (const r of through) expect(() => liveLevelOf(r, { lufs: r.lufs, peakDb: r.peakDb, lufsAfterBand: r.lufsAfterBand }, mix), r.id).not.toThrow();
  });
  it("the check at load: the real list passes; a list with a song, the static or the tape through a band and no lufsAfterBand stops with the error that names the row", () => {
    expect(() => checkBands(shippedList(), mix)).not.toThrow();
    const listOf = (id: string, kind: string, piece: Record<string, number>) => ({ version: 2, sets: {}, items: { "cards.deal": { kind: "sound", pieces: [{ file: "sfx/cards.deal", seconds: 1, lufs: -30 }] }, "A1.01": { kind: "line", pieces: [{ file: "voice/A1.01", seconds: 2, lufs: -20, peakDb: -3 }] }, [id]: { kind, pieces: [{ file: `x/${id}`, seconds: 9, ...piece }] } } }) as unknown as Manifest;
    expect(() => checkBands(listOf("radio.apero_hour", "music", { lufs: -22 }), mix)).toThrow(/radio\.apero_hour.*300 to 3400 Hz.*lufsAfterBand/s);
    expect(() => checkBands(listOf("bed.radio_static", "loop", { lufs: -43.2 }), mix)).toThrow(/bed\.radio_static.*300 to 3400 Hz.*lufsAfterBand/s);
    expect(() => checkBands(listOf("tape.donnie", "music", { lufs: -23.4 }), mix)).toThrow(/tape\.donnie.*90 to 9000 Hz.*lufsAfterBand/s);
    // With the number: no error. With no loudness at all: no error either, it is M31's row with no level.
    expect(() => checkBands(listOf("radio.apero_hour", "music", { lufs: -22, lufsAfterBand: -27.59 }), mix)).not.toThrow();
    expect(() => checkBands(listOf("radio.apero_hour", "music", { peakDb: -2 }), mix)).not.toThrow();
    // A bed that plays through no band needs no such number.
    expect(() => checkBands(listOf("bed.street", "loop", { lufs: -31.5 }), mix)).not.toThrow();
  });
  it("the check at load, in the page's own start: prepare() stops with that error and says it to the log; with the number it is ready", async () => {
    const song = config.music.radio[0].id;
    const said: string[] = [];
    const bad = madeUpSite({ listed: { [song]: [{ lufs: -22, peakDb: -2 }] } });
    const stopped = createSound({ makeAudio: () => new FakeAudio(), fetchBytes: bad.fetchBytes, log: (t) => said.push(t) }, { shipped: true });
    await expect(stopped.prepare()).rejects.toThrow(new RegExp(`${song.replace(".", "\\.")}.*300 to 3400 Hz.*lufsAfterBand`, "s"));
    expect(said.some((t) => t.includes(song) && t.includes("lufsAfterBand"))).toBe(true);
    // The reason carries a short code and the row's name (the lead's word, 7:49 AM MT): what the page does with it is src/main.ts's.
    const reason = await stopped.prepare().catch((e: unknown) => e);
    expect(reason).toBeInstanceOf(SoundListError);
    expect(reason).toMatchObject({ name: "SoundListError", code: "no-lufs-after-band", row: song, band: [300, 3400] });
    expect((reason as Error).message).toContain(song);
    const good = madeUpSite({ listed: { [song]: [{ lufs: -22, lufsAfterBand: -27.59, peakDb: -2 }] } });
    const ready = createSound({ makeAudio: () => new FakeAudio(), fetchBytes: good.fetchBytes, log: () => {} }, { shipped: true });
    expect((await ready.prepare()).state).toBe("ready");
  });
  it("the check of M39: after the band and the gain the four songs of the radio lie within 0.5 dB of one another, at the radio's place under the voices", () => {
    const list = shippedList();
    const songs = config.music.radio.map(({ id }) => {
      const piece = list.items[id].pieces[0];
      const live = liveLevelOf({ id, kind: "music", source: "radio" }, piece, mix);
      return { id, before: piece.lufs as number, after: piece.lufsAfterBand as number, gainDb: live.gainDb, heard: (piece.lufsAfterBand as number) + live.gainDb, byTheOldRule: (piece.lufsAfterBand as number) + (target - (piece.lufs as number)) };
    });
    const spread = (xs: number[]) => Math.max(...xs) - Math.min(...xs);
    console.log(`M39, the four songs, from the list's numbers and the live player's rule: ${songs.map((x) => `${x.id}: ${x.before} LUFS before the band, ${x.after} after, gain ${x.gainDb.toFixed(2)} dB, heard at ${x.heard.toFixed(2)} LUFS`).join("; ")}. Apart: ${spread(songs.map((x) => x.heard)).toFixed(2)} dB. By the rule before M39 they were ${spread(songs.map((x) => x.byTheOldRule)).toFixed(2)} dB apart.`);
    expect(songs.length).toBe(4);
    expect(spread(songs.map((x) => x.heard))).toBeLessThanOrEqual(0.5);
    for (const x of songs) expect(x.heard, x.id).toBeCloseTo(target, 9);
    // The check can fail: by the rule before M39 the same four are over 0.5 dB apart.
    expect(spread(songs.map((x) => x.byTheOldRule))).toBeGreaterThan(0.5);
  });
});

// The room of both players (M36) is held in tests/livesound.room.test.ts (its kind, points a to e)
// and in tests/livesound.roomfeed.test.ts (the feed, in the live player and beside the mixer).
