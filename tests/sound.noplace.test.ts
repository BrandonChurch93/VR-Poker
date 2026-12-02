// The manager's call M42 (Dec 2, 2026, 7:53 AM MT): "For a row the page plays with no place and two channels
// (today `bed.room_tone`) the list's loudness is the two-channel one (BS.1770 over both channels). ... A placed
// row keeps the fold's number." The list and the shipped files are read, and files made here. No call is made.
// Nobody in the build can hear: these are numbers, not a claim about how anything sounds.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
// @ts-expect-error a plain module of the pipeline
import { listLevels, bothChannels, bothChannelsLevel, mixLevel, isBed, noPlace, NO_PLACE_ROWS, noPlaceLines, levelListedWords, listenFirstOf, LEVEL_LISTED, LEVEL_ORDER } from "../pipeline/sound/lib/ship.mjs";
// @ts-expect-error a plain module of the pipeline
import { firstRows, FIRST_ROWS, BED_LUFS, PAGE_PLAYS_STATED } from "../pipeline/sound/lib/noplace.mjs";
// @ts-expect-error a plain module of the tools
import { integratedLufs, levelLufs, RATE } from "../tools/lib/mixer.mjs";
// @ts-expect-error a plain module of the tools
import { decode as mixDecode } from "../tools/lib/loader.mjs";
import { emptyWorld } from "../src/core/world";
import { config } from "../src/core/config";
import { placeOf } from "../src/sound/places";

const root = path.join(__dirname, "..");
type Piece = { file: string; id: string; lufs?: number; lufsChannels?: number; foldLufs?: number };
type Item = { kind: string; pieces: Piece[] };
type Row = { id: string; kind: string; source: string | null; at: number[] | null };
const list = JSON.parse(fs.readFileSync(path.join(root, "public/audio/manifest.json"), "utf8")) as { sets: { first: { dir: string; ext: string } }; items: Record<string, Item> };
const shipped = (p: Piece) => path.join(root, "public/audio", list.sets.first.dir, `${p.file}.${list.sets.first.ext}`);
/** How many channels the file has, asked of the file itself. */
const channelsOf = (file: string) => Number(spawnSync("ffprobe", ["-v", "error", "-select_streams", "a:0", "-show_entries", "stream=channels", "-of", "csv=p=0", file], { encoding: "utf8" }).stdout.trim());
/** The two channels of a file at 48 kHz, decoded here and not by the maker. */
const twoChannels = (file: string) => {
  const raw = spawnSync("ffmpeg", ["-v", "error", "-i", file, "-map", "0:a:0", "-ac", "2", "-ar", String(RATE), "-f", "f32le", "-"], { maxBuffer: 1 << 30 }).stdout;
  const all = new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength >> 2);
  const left = new Float32Array(all.length >> 1);
  const right = new Float32Array(all.length >> 1);
  for (let i = 0; i < left.length; i += 1) { left[i] = all[2 * i]; right[i] = all[2 * i + 1]; }
  return [left, right];
};
/** The loudness ffmpeg's own meter gives for both channels (ebur128, integrated): a second reading. */
const ebur128 = (file: string) => {
  const out = spawnSync("ffmpeg", ["-nostdin", "-i", file, "-map", "0:a:0", "-af", "ebur128", "-f", "null", "-"], { encoding: "utf8", maxBuffer: 1 << 28 }).stderr;
  const found = [...out.matchAll(/I:\s+(-?\d+(?:\.\d+)?) LUFS/g)].pop();
  return found ? Number(found[1]) : NaN;
};
const withLufs = Object.entries(list.items).flatMap(([row, item]) => item.pieces.filter((p) => typeof p.lufs === "number").map((p) => ({ row, kind: item.kind, piece: p })));

describe("which rows the page plays with no place is read from the game's own sound log (M42)", () => {
  it("the log's first rows come from the game's sound system; a row with no place has source \"room\" and no `at`", async () => {
    const rows = (await firstRows()) as Row[];
    expect(rows).toEqual(FIRST_ROWS);
    const none = rows.filter((r) => !r.at);
    expect(none.length).toBeGreaterThan(0);
    // The game's own rule for a place (src/sound/places.ts) gives none for each of them, and one for the others.
    const world = emptyWorld(config, 1, "capture");
    for (const r of rows) expect(placeOf(r.source, world, config) === null).toBe(!r.at);
    for (const r of none) expect(r.source).toBe("room");
    expect([...NO_PLACE_ROWS.keys()].sort()).toEqual(none.map((r) => r.id).sort());
    // Today (M42's own words): bed.room_tone. The three beds the fan, the neon and the street play are placed.
    // The radio's static is not among a night's first rows: it plays only in the radio's gap between two pieces (M57).
    expect(noPlace({ id: "bed.room_tone" })).toBe(true);
    for (const id of ["bed.fan_motor", "bed.neon", "bed.street"]) {
      expect(rows.find((r) => r.id === id)?.at).toHaveLength(3);
      expect(noPlace({ id })).toBe(false);
    }
    expect(noPlace({ id: "bed.radio_static" })).toBe(false);
    // A row the log does not show is not taken to have no place.
    expect(noPlace({ id: "made.up" })).toBe(false);
  });
});

describe("the list's `lufs` of a row with no place and two channels is BS.1770 over both channels (M42)", () => {
  const placeless = withLufs.filter((x) => noPlace({ id: x.row }) && channelsOf(shipped(x.piece)) === 2);
  it("there is such a row in the list, and bed.room_tone is one", () => {
    expect(placeless.map((x) => x.piece.id)).toContain("bed.room_tone");
  });
  it("every such row: the listed number equals BS.1770 over both channels of the shipped file within 0.1 dB", () => {
    for (const { piece } of placeless) {
      const file = shipped(piece);
      const both = integratedLufs(twoChannels(file), RATE);
      expect(Number.isFinite(both)).toBe(true);
      expect(Math.abs(piece.lufs! - both), `${piece.id}: listed ${piece.lufs}, over both channels ${both}`).toBeLessThanOrEqual(0.1);
      // ffmpeg's own meter on both channels, a second reading of the same thing.
      expect(Math.abs(piece.lufs! - ebur128(file)), `${piece.id}: listed ${piece.lufs}, ffmpeg's ebur128 ${ebur128(file)}`).toBeLessThanOrEqual(0.3);
    }
  }, 60000);
  it("bed.room_tone: -37.23 over both channels and -40.36 folded, as the tools' owner measured; the list says -37.2", () => {
    const piece = list.items["bed.room_tone"].pieces[0];
    const file = shipped(piece);
    expect(Math.abs(integratedLufs(twoChannels(file), RATE) - -37.23)).toBeLessThanOrEqual(0.01);
    expect(Math.abs(levelLufs([mixDecode(file)], RATE).lufs - -40.36)).toBeLessThanOrEqual(0.01);
    expect(bothChannelsLevel(file).lufsBothChannels).toBe(-37.23);
    expect(piece.lufs).toBe(-37.2);
  });
});

describe("the piece says which number it carries (the lead's ruling B115)", () => {
  const every = Object.entries(list.items).flatMap(([row, item]) => item.pieces.map((p) => ({ row, piece: p })));
  it("a piece with no place and two channels carries `lufsChannels: 2` and `foldLufs`, the one-channel number within 0.05 dB", () => {
    const marked = every.filter((x) => x.piece.lufsChannels !== undefined);
    expect(marked.map((x) => x.piece.id)).toEqual(["bed.room_tone"]);
    for (const { row, piece } of marked) {
      expect(noPlace({ id: row })).toBe(true);
      expect(piece.lufsChannels).toBe(2);
      expect(channelsOf(shipped(piece))).toBe(2);
      expect(typeof piece.lufs).toBe("number");
      expect(Math.abs(piece.foldLufs! - levelLufs([mixDecode(shipped(piece))], RATE).lufs)).toBeLessThanOrEqual(0.05);
      expect(piece.foldLufs).toBe(mixLevel(shipped(piece)).lufs);
    }
    expect(list.items["bed.room_tone"].pieces[0].foldLufs).toBe(-40.4); // the list's `lufs` before M42 (MEASURED on e088cff)
  });
  it("every other piece carries neither field: its `lufs`, where it has one, is the number it had", () => {
    for (const { row, piece } of every) if (!(noPlace({ id: row }) && typeof piece.lufs === "number")) {
      expect(piece.lufsChannels, piece.id).toBeUndefined();
      expect(piece.foldLufs, piece.id).toBeUndefined();
    }
  });
  it("the list's record has the same on each set's file", () => {
    const record = JSON.parse(fs.readFileSync(path.join(root, "public/audio/manifest.json"), "utf8")).record;
    const e = record.sfx.find((x: { id: string }) => x.id === "bed.room_tone");
    for (const set of ["opus", "mp3"]) {
      expect(e.files[set].lufsChannels).toBe(2);
      expect(e.files[set].foldLufs).toBe(mixLevel(path.join(root, e.files[set].file)).lufs);
      expect(e.files[set].lufs).toBe(Math.round(e.files[set].lufsBothChannels * 10) / 10);
    }
    for (const x of record.sfx) if (x.id !== "bed.room_tone") for (const set of ["opus", "mp3"]) expect(x.files[set]?.lufsChannels, x.id).toBeUndefined();
  });
});

describe("a placed row keeps the fold's number (M42)", () => {
  const placed = withLufs.filter((x) => x.kind !== "line" && x.kind !== "music" && !noPlace({ id: x.row }));
  it("bed.fan_motor is placed, its shipped file has two channels, and its number is the one-channel one as before", () => {
    const piece = list.items["bed.fan_motor"].pieces[0];
    const file = shipped(piece);
    expect(channelsOf(file)).toBe(2);
    const fold = levelLufs([mixDecode(file)], RATE).lufs;
    expect(piece.lufs).toBe(Math.round(fold * 10) / 10);
    expect(piece.lufs).toBe(-43.6); // the list's number before M42 (MEASURED on e088cff)
    // The two-channel reading is another number, so the test can tell the two apart.
    expect(Math.abs(integratedLufs(twoChannels(file), RATE) - fold)).toBeGreaterThan(1);
  });
  it("every other bed piece of the list: the listed number is the one-channel one, to the last digit", () => {
    expect(placed.length).toBeGreaterThanOrEqual(13);
    for (const { piece } of placed) expect(piece.lufs, piece.id).toBe(mixLevel(shipped(piece)).lufs);
  }, 60000);
});

describe("the maker's rule, on files made here (M42)", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sound-noplace-"));
  const tone = ["-v", "error", "-y", "-f", "lavfi", "-i", "sine=frequency=440:sample_rate=48000:duration=2"];
  const one = path.join(dir, "one.wav");
  const two = path.join(dir, "two.wav");
  // Two channels: the tone on the left, nothing on the right. Over both channels it reads as the tone alone;
  // folded to one channel it is the tone at half its height, 6.02 dB down.
  expect(spawnSync("ffmpeg", [...tone, "-c:a", "pcm_f32le", one]).status).toBe(0);
  expect(spawnSync("ffmpeg", [...tone, "-af", "pan=stereo|c0=c0|c1=0*c0", "-c:a", "pcm_f32le", two]).status).toBe(0);
  const ctx = { root: dir, sets: [{ name: "opus" }] };
  const entry = (file: string, channels: number) => [{ id: "bed.room_tone", files: { opus: { file: path.basename(file), channels } } }];
  const alone = levelLufs([mixDecode(one)], RATE).lufs;
  const bed = { id: "bed.room_tone", kind: "loop" };

  it("both channels are read as they are, nothing folded", () => {
    const [left, right] = bothChannels(two);
    expect(left.length).toBe(RATE * 2);
    expect(Math.max(...right.map(Math.abs))).toBe(0);
    expect(Math.max(...left.map(Math.abs))).toBeGreaterThan(0.1);
  });
  it("no place and two channels: the two-channel number, with the one-channel number kept in the record", () => {
    const [e] = listLevels(bed, entry(two, 2), ctx, () => true);
    expect(Math.abs(e.files.opus.lufs - alone)).toBeLessThanOrEqual(0.1);
    expect(Math.abs(e.files.opus.foldLufs - (alone - 6.02))).toBeLessThanOrEqual(0.1);
    expect(e.files.opus.lufsOver).toMatch(/^both channels/);
    expect(e.files.opus.lufsChannels).toBe(2);
    expect(e.files.opus.lufs).toBe(Math.round(e.files.opus.lufsBothChannels * 10) / 10);
  });
  it("a place: the one-channel number, and no word of M42 in the record", () => {
    const [e] = listLevels(bed, entry(two, 2), ctx, () => false);
    expect(Math.abs(e.files.opus.lufs - (alone - 6.02))).toBeLessThanOrEqual(0.1);
    expect(e.files.opus.lufsOver).toBeUndefined();
    expect(e.files.opus.foldLufs).toBeUndefined();
    expect(e.files.opus.lufsChannels).toBeUndefined();
    expect(e.files.opus.lufsBothChannels).toBeUndefined();
  });
  it("no place and one channel: the one-channel number", () => {
    const [e] = listLevels(bed, entry(one, 1), ctx, () => true);
    expect(Math.abs(e.files.opus.lufs - alone)).toBeLessThanOrEqual(0.05);
    expect(e.files.opus.lufsOver).toBeUndefined();
  });
  it("no place, two channels, not a bed: no loudness is added (M42 changes a number, it adds none)", () => {
    expect(isBed({ id: "made.up" })).toBe(false);
    const [e] = listLevels({ id: "made.up", kind: "sound" }, [{ id: "made.up", files: { opus: { file: "two.wav", channels: 2 } } }], ctx, () => true);
    expect(e.files.opus.lufs).toBeUndefined();
  });
  it("the record names the row, its two numbers and the log's rows", () => {
    const record = JSON.parse(fs.readFileSync(path.join(root, "public/audio/manifest.json"), "utf8")).record;
    const text = noPlaceLines(record, [{ name: "opus" }, { name: "mp3" }], "now").join("\n");
    expect(text).toContain("| `bed.room_tone` | opus | `public/audio/opus/sfx/bed.room_tone.ogg` | 2 | -37.23 | -37.2 | -40.4 |");
    expect(text).toContain("| `bed.room_tone` | sound | room | none |");
    expect(text).toContain("Rows of the list that carry the two-channel number: 1.");
    expect(fs.readFileSync(path.join(root, "audio/records/NO-PLACE.md"), "utf8")).toContain("| `bed.room_tone` | opus | `public/audio/opus/sfx/bed.room_tone.ogg` | 2 | -37.23 | -37.2 | -40.4 |");
  });
});

// The lead's word (Dec 2, 2026, 8:20 AM MT), on the manager's M42 ("his ear settles the levels at Review stop 2 as
// before, and it is listed for him"): the row has one line of its own on the list of things to listen to first,
// at the head of the beds, for its level.
describe("M42: the row is listed for its level, in one line of its own at the head of the beds", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, "public/audio/manifest.json"), "utf8"));
  const list = manifest.listenFirst as { row: string; id: string; ids?: string[]; order: string; why: string[] }[];
  const sets = [{ name: "opus" }, { name: "mp3" }];
  const bedLufs = config.mix.voiceLufs - config.mix.bedsBelowVoiceDb;

  it("the kit's level for a bed is read from the game's config, not written in the pipeline", () => {
    expect(BED_LUFS).toBe(bedLufs);
  });

  it("the words give what the list had, what it has, and what the page then plays, worked out from the list's own numbers", () => {
    const e = { id: "x", row: "x", files: { opus: { lufs: -37.2, foldLufs: -40.4, lufsBothChannels: -37.23, lufsOver: "both channels" } } };
    const words = levelListedWords(e, sets, -43, {}) as string;
    expect(words.startsWith(LEVEL_LISTED)).toBe(true);
    expect(words).toContain("The list had -40.4 LUFS");
    expect(words).toContain("The list has -37.2 LUFS now");
    expect(words).toContain("-37.23 MEASURED on the shipped file");
    expect(words).toContain("plays 3.2 dB lower than it did");
    // -37.23 turned by (-43 less -37.2) is -43.03; turned by (-43 less -40.4) it was -39.83.
    expect(words).toContain("plays at -43.03 LUFS now and played at -39.83 before");
    expect(words).toContain("the kit's level for a bed is -43 LUFS");
    expect(words).toContain("How it sounds is UNKNOWN");
    expect(words).not.toContain("STATED by");
    // Somebody else's measure is given as STATED, with who measured and who passed it on.
    const withStated = levelListedWords(e, sets, -43, { x: { now: -43.04, before: -39.84, by: "the tools' owner", passedOn: "the lead" } }) as string;
    expect(withStated).toContain("STATED by the tools' owner, measured on this list as the page plays it (passed on by the lead): -43.04 LUFS now, -39.84 before.");
  });

  it("a row that keeps the one-channel number gets no such line", () => {
    expect(levelListedWords({ id: "y", row: "y", files: { opus: { lufs: -40 } } }, sets)).toBeNull();
    for (const e of manifest.record.sfx) if (e.id !== "bed.room_tone") expect(e.levelListed, e.id).toBeUndefined();
  });

  it("the list names bed.room_tone once, under its own order, and the line agrees with the list's numbers", () => {
    const mine = list.filter((x) => x.row === "bed.room_tone" || (x.ids ?? [x.id]).includes("bed.room_tone"));
    expect(mine.length).toBe(1);
    expect(mine[0].order).toBe(LEVEL_ORDER);
    const piece = manifest.items["bed.room_tone"].pieces[0];
    expect(mine[0].why[0]).toContain(`The list had ${piece.foldLufs} LUFS`);
    expect(mine[0].why[0]).toContain(`The list has ${piece.lufs} LUFS now`);
    expect(mine[0].why[0]).toContain(`the kit's level for a bed is ${bedLufs} LUFS`);
    const said = mine[0].why[0].match(/plays at (-?[\d.]+) LUFS now and played at (-?[\d.]+) before/);
    expect(said).toBeTruthy();
    // The bed alone reads the kit's level within 0.5 dB as the page plays it (the manager's bound in M42).
    expect(Math.abs(Number(said![1]) - bedLufs)).toBeLessThanOrEqual(0.5);
    expect(Math.abs(Number(said![1]) - PAGE_PLAYS_STATED["bed.room_tone"].now)).toBeLessThanOrEqual(0.05);
    expect(Math.abs(Number(said![2]) - PAGE_PLAYS_STATED["bed.room_tone"].before)).toBeLessThanOrEqual(0.05);
    // Whatever else named the row is kept behind the level's line: nothing is dropped from the list.
    expect(mine[0].why.slice(1).some((w) => w.startsWith("blind description"))).toBe(true);
  });

  it("it stands at the head of the beds: every other bed the list names comes after it, and the next line is a bed", () => {
    const beds = (JSON.parse(fs.readFileSync(path.join(root, "sound/sounds.json"), "utf8")).sounds as { id: string; group: string }[]).filter((s) => s.group === "beds").map((s) => s.id);
    const at = list.findIndex((x) => x.row === "bed.room_tone");
    const others = list.map((x, i) => ({ x, i })).filter(({ x }) => x.row !== "bed.room_tone" && beds.includes(x.row));
    expect(others.length).toBeGreaterThan(0);
    for (const { x, i } of others) expect(i, x.row).toBeGreaterThan(at);
    expect(beds).toContain(list[at + 1].row);
  });

  it("listenFirstOf puts such a row once, before the last class, and leaves every other line where it was", () => {
    const d = "blind description (STATED by a tool, not a hearing): two of three fail, they only miss the thing in sounds_like";
    const sfx = [
      { row: "a.one", id: "a.one.1", listenFirst: [d] },
      { row: "bed.x", id: "bed.x", listenFirst: [d], levelListed: `${LEVEL_LISTED}: words` },
      { row: "b.two", id: "b.two.1", listenFirst: ["cut again at no cost (kit/addenda/008, section 3.3)"] },
      { row: "bed.y", id: "bed.y", levelListed: `${LEVEL_LISTED}: other words` },
    ];
    const out = listenFirstOf({ sfx, voice: [] }) as { row: string; order: string; why: string[] }[];
    expect(out.map((x) => x.row)).toEqual(["b.two", "bed.x", "bed.y", "a.one"]);
    expect(out[1]).toMatchObject({ order: LEVEL_ORDER, why: [`${LEVEL_LISTED}: words`, d] });
    expect(out[2]).toMatchObject({ order: LEVEL_ORDER, why: [`${LEVEL_LISTED}: other words`] });
    const without = listenFirstOf({ sfx: sfx.map(({ levelListed: _gone, ...e }) => e), voice: [] }) as { row: string }[];
    expect(without.map((x) => x.row)).toEqual(["b.two", "a.one", "bed.x"]);
  });
});
