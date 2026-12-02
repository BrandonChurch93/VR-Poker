// Every file written under public/audio/ is read back from disk by the command that writes it (the manager's mail
// of Dec 2, 2026, 1:08 AM MT): it decodes, its length is its source's as near as the format allows, and it is not
// silent where its source is not. Here a take made by arithmetic is shipped into a folder of the test's own with
// the real encoder (ffmpeg), into both sets of audio/FORMAT.json. Nothing is bought.
import { afterAll, describe, expect, it } from "vitest";
import { existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error a plain module with no types
import { shipSound, shipVoice, setsOf, gameManifest } from "../pipeline/sound/lib/ship.mjs";
// @ts-expect-error a plain module with no types
import { wavHeader, decode } from "../pipeline/sound/lib/files.mjs";
// @ts-expect-error plain JavaScript helper shared with the tools
import { checkReadBack } from "../tools/lib/audiochecks.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const config = JSON.parse(readFileSync(join(root, "config/showcase.json"), "utf8"));
const format = JSON.parse(readFileSync(join(root, "audio/FORMAT.json"), "utf8"));
const checks = config.elevenlabs.checks;
const rate = 48000;
/**
 * The time limit of every test here that runs ffmpeg (it cuts, encodes or decodes files): 30 s, not the runner's
 * own 5 s. Why (the lead, Dec 2, 2026, 9:03 AM MT): in two helpers' whole runs, each alone on its machine, the test
 * "a row of several pieces: one cut a piece" took 5,095 ms and 5,214 ms and timed out at 5,000 ms; alone it took
 * 2,670 ms and 2,854 ms there and 2,754 ms here (MEASURED). The 5 s is the runner's default: it is not a number
 * of the kit and not what a test checks. How long ffmpeg takes depends on what else the machine runs. Nothing
 * that a test checks is changed by this.
 */
const FFMPEG_MS = 30_000;
const dir = mkdtempSync(join(tmpdir(), "sound-ship-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));
const ctx = { root: dir, sourceDir: join(dir, "audio/sfx/source"), cutsDir: join(dir, "audio/voice/cuts"), shipDir: join(dir, "public/audio"), sets: setsOf(format), checks, truePeakMaxDb: config.mix.truePeakMaxDb, workDir: join(dir, "out/work") };
mkdirSync(ctx.sourceDir, { recursive: true });
mkdirSync(ctx.cutsDir, { recursive: true });

/** A 16-bit WAV from mono samples, written as `channels` equal channels. */
const writeWav = (file: string, mono: Float32Array, channels: number) => {
  const data = Buffer.alloc(mono.length * channels * 2);
  for (let i = 0; i < mono.length; i++) for (let c = 0; c < channels; c++) data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, mono[i])) * 32767), (i * channels + c) * 2);
  writeFileSync(file, Buffer.concat([wavHeader(data.length, rate, channels), data]));
};
const noise = (seconds: number, level: number, seed = 1) => {
  const out = new Float32Array(Math.round(seconds * rate));
  let s = seed;
  for (let i = 0; i < out.length; i++) {
    s = (s * 1664525 + 1013904223) >>> 0;
    out[i] = level * (s / 2147483648 - 1);
  }
  return out;
};
type Facts = { file: string; seconds: number; readBack: { pass: boolean; lines: string[] } };
type Entry = { id: string; files: Record<string, Facts>; loop?: { sets: Record<string, { wrapped: boolean; proven: boolean }> } };

describe("every file written under public/audio/ is read back from disk", () => {
  it("a sound of one piece: both sets decode, hold the source's length and sound where it does", () => {
    writeWav(join(ctx.sourceDir, "test.one.take1.wav"), noise(1.5, 0.3), 2);
    const { entries, lines } = shipSound({ id: "test.one", kind: "one", group: "test", takes: 1, keep: 1, seconds: 1.5 }, ctx) as { entries: Entry[]; lines: string[] };
    expect(entries.length).toBe(1);
    expect(Object.keys(entries[0].files)).toEqual(ctx.sets.map((s: { name: string }) => s.name));
    for (const set of ctx.sets) {
      const f = entries[0].files[set.name];
      expect(f.readBack.pass).toBe(true);
      expect(f.readBack.lines.length).toBe(3);
      expect(Math.abs(f.seconds - 1.5)).toBeLessThanOrEqual(0.03);
    }
    expect(lines.join("\n")).toContain("read back from disk: PASS");
  }, FFMPEG_MS);
  it("a row of several pieces: each piece's file is read back against its own cut of the source", () => {
    const take = new Float32Array(4 * rate);
    for (const at of [0.5, 1.5, 2.5]) take.set(noise(0.3, 0.4, Math.round(at * 10)), Math.round(at * rate));
    writeWav(join(ctx.sourceDir, "test.perf.take1.wav"), take, 2);
    const { entries } = shipSound({ id: "test.perf", kind: "perf", group: "test", takes: 1, keep: 3, seconds: 4 }, ctx) as { entries: Entry[] };
    expect(entries.map((e) => e.id)).toEqual(["test.perf.1", "test.perf.2", "test.perf.3"]);
    for (const e of entries) for (const set of ctx.sets) expect(e.files[set.name].readBack.pass).toBe(true);
  }, FFMPEG_MS);
  it("a take whose checks did not pass ships nothing (the lead, Dec 2, 2026, 1:31 AM MT)", () => {
    writeWav(join(ctx.sourceDir, "test.failed.take1.wav"), noise(1, 0.3, 4), 2);
    writeWav(join(ctx.sourceDir, "test.failed.take2.remake.wav"), noise(1, 0.3, 5), 2);
    const failing = { ...ctx, state: (_id: string, take: number) => (take === 2 ? "failed" : "bought") };
    const got = shipSound({ id: "test.failed", kind: "one", group: "test", takes: 2, keep: 1, seconds: 1 }, failing) as { entries: Entry[]; notShipped: { row: string; take: number; why: string }[]; lines: string[] };
    expect(got.entries.map((e) => e.id)).toEqual(["test.failed.1"]);
    expect(got.notShipped.map((n) => n.take)).toEqual([2]);
    expect(got.notShipped[0].why).toContain("ships nothing");
    for (const set of ctx.sets) expect(readdirSync(join(ctx.shipDir, set.name, "sfx")).filter((f) => f.startsWith("test.failed.")).length).toBe(1);
  }, FFMPEG_MS);
  it("a row bought one event a call: no row ships with fewer pieces than it keeps; its pieces ship within 1 dB of each other, each with its length and brightness (M15)", () => {
    const row = { id: "test.events", kind: "perf", group: "test", takes: 1, keep: 3, seconds: 3, prompt: "A tap.", sounds_like: "a tap" };
    const levels = [0.05, 0.4, 0.15];
    const piece = (n: number) => {
      const call = new Float32Array(rate);
      call.set(noise(0.25, levels[n - 1], n), Math.round(0.2 * rate));
      writeWav(join(ctx.sourceDir, `test.events.piece${n}.wav`), call, 2);
    };
    piece(1);
    piece(2);
    const short = shipSound(row, ctx) as { entries: Entry[]; notShipped: { why: string }[] };
    expect(short.entries.length).toBe(0);
    expect(short.notShipped[0].why).toContain("2 of the 3 pieces");
    piece(3);
    const got = shipSound(row, ctx) as { entries: (Entry & { loudDb: number; gainDb: number; brightHz: number; seconds: number })[] };
    expect(got.entries.map((e) => e.id)).toEqual(["test.events.1", "test.events.2", "test.events.3"]);
    const after = got.entries.map((e) => e.loudDb + e.gainDb);
    expect(Math.max(...after) - Math.min(...after)).toBeLessThanOrEqual(1.01);
    for (const e of got.entries) {
      expect(e.brightHz).toBeGreaterThan(0);
      expect(e.seconds).toBeGreaterThan(0.2);
      expect(e.seconds).toBeLessThan(0.4);
      for (const set of ctx.sets) expect(e.files[set.name].readBack.pass).toBe(true);
    }
  }, FFMPEG_MS);
  it("a loop: the file that ships, wrapped or not, is read back against what it should hold", () => {
    const n = 3 * rate;
    const loop = new Float32Array(n);
    for (let i = 0; i < n; i++) loop[i] = 0.2 * Math.sin((2 * Math.PI * 100 * i) / rate) + 0.1 * Math.sin((2 * Math.PI * 333 * i) / rate);
    writeWav(join(ctx.sourceDir, "test.loop.take1.wav"), loop, 2);
    const { entries } = shipSound({ id: "test.loop", kind: "loop", loop: true, group: "test", takes: 1, keep: 1, seconds: 3 }, ctx) as { entries: Entry[] };
    for (const set of ctx.sets) {
      expect(entries[0].files[set.name].readBack.pass).toBe(true);
      expect(Math.abs(entries[0].files[set.name].seconds - (entries[0].loop!.sets[set.name].wrapped ? 4 : 3))).toBeLessThanOrEqual(0.03);
    }
  }, FFMPEG_MS);
  it("a loop whose whole take fails only its two ends ships the stretch that passes, crossfaded, proven on both files, and is named to listen to first (kit/addenda/008, section 3.3)", () => {
    const take = noise(8, 0.1, 11);
    for (let i = 6 * rate; i < take.length; i++) take[i] *= Math.pow(10, (3 * (i / rate - 6)) / 2 / 20);
    writeWav(join(ctx.sourceDir, "test.drift.take1.wav"), take, 2);
    const { entries, lines } = shipSound({ id: "test.drift", kind: "loop", loop: true, group: "test", takes: 1, keep: 1, seconds: 8 }, ctx) as { entries: (Entry & { listenFirst?: string[]; seconds: number; source: string; loop: { seconds: number; source: { pass: boolean } } })[]; lines: string[] };
    expect(entries).toHaveLength(1);
    const e = entries[0];
    expect(e.listenFirst?.[0]).toContain("kit/addenda/008, section 3.3");
    expect(e.listenFirst?.[0]).toContain("crossfade of 0.25 s");
    expect(lines.some((l) => l.includes("LISTEN TO FIRST"))).toBe(true);
    // The kept take is named as the source, the loop is shorter than the take and at least half the row's seconds.
    // The kept take is named as the take's file; the source is the loop's own cut, in a folder named cuts.
    expect((e as unknown as { take_file: string }).take_file).toBe("test.drift.take1.wav");
    expect(e.source).toBe("audio/sfx/cuts/test.drift.piece1.wav");
    expect(Math.abs(decode(join(dir, e.source)).seconds - e.loop.seconds)).toBeLessThanOrEqual(0.03);
    expect(e.loop.seconds).toBeLessThan(8);
    expect(e.loop.seconds).toBeGreaterThanOrEqual(4 - 0.25);
    expect(e.loop.source.pass).toBe(true);
    for (const set of ctx.sets) {
      expect(e.loop.sets[set.name].proven).toBe(true);
      expect(e.files[set.name].readBack.pass).toBe(true);
    }
  }, FFMPEG_MS);
  it("a voice cut: both sets are read back against the cut", () => {
    writeWav(join(ctx.cutsDir, "T1.01.wav"), noise(0.8, 0.3, 7), 1);
    writeFileSync(join(ctx.cutsDir, "T1.01.json"), JSON.stringify({ id: "T1.01", piece: "test", speaker: "sal", kind: "line", seconds: 0.8 }));
    const e = shipVoice("T1.01", ctx) as Entry;
    for (const set of ctx.sets) expect(e.files[set.name].readBack.pass).toBe(true);
  }, FFMPEG_MS);
  it("the read-back is of the file on disk: a shipped file put out of step with its source fails it", () => {
    // The file written for test.one, read again from disk against a source that sounds where the file does not.
    const shipped = decode(join(ctx.shipDir, ctx.sets[0].name, "sfx", `test.one.${ctx.sets[0].ext}`));
    const source = decode(join(ctx.sourceDir, "test.one.take1.wav"));
    expect(checkReadBack(source.mono, source.rate, shipped.mono, shipped.rate, checks).every((l: { pass: boolean }) => l.pass)).toBe(true);
    const half = Float32Array.from(shipped.mono);
    half.fill(0, Math.round(half.length / 2));
    expect(checkReadBack(source.mono, source.rate, half, shipped.rate, checks).every((l: { pass: boolean }) => l.pass)).toBe(false);
  }, FFMPEG_MS);
});

describe("each piece's own lossless cut (the lead, Dec 2, 2026, 2:50 AM MT, job 3)", () => {
  type Cut = Entry & { source: string; take_file: string; seconds: number; gainDb?: number; loop?: { seconds: number } };
  const lengthOf = (e: Cut) => decode(join(dir, e.source)).seconds;
  it("a take that is turned down: the source is its cut in a folder named cuts, of the piece's length, at the level that ships", () => {
    writeWav(join(ctx.sourceDir, "test.loud.take1.wav"), noise(1, 0.99, 21), 2);
    const { entries, lines } = shipSound({ id: "test.loud", kind: "one", group: "test", takes: 1, keep: 1, seconds: 1 }, ctx) as { entries: Cut[]; lines: string[] };
    const e = entries[0];
    expect(e.source).toBe("audio/sfx/cuts/test.loud.piece1.wav");
    expect(e.take_file).toBe("test.loud.take1.wav");
    expect(Math.abs(lengthOf(e) - e.files[ctx.sets[0].name].seconds)).toBeLessThanOrEqual(0.03);
    expect(lines.some((l) => l.includes("its own lossless cut") && l.includes("audio/sfx/cuts/test.loud.piece1.wav"))).toBe(true);
    // The level is in the cut: it was turned down, and the cut's loudest sample is the take's less that much.
    const g = (e as unknown as { gainDb: number }).gainDb;
    expect(g).toBeLessThan(0);
    const take = decode(join(ctx.sourceDir, "test.loud.take1.wav"));
    const cut = decode(join(dir, e.source));
    const top = (x: Float32Array) => 20 * Math.log10(x.reduce((m, v) => Math.max(m, Math.abs(v)), 0));
    expect(Math.abs(top(cut.mono) - (top(take.mono) + g))).toBeLessThanOrEqual(0.2);
    for (const set of ctx.sets) expect(e.files[set.name].readBack.pass).toBe(true);
  }, FFMPEG_MS);
  it("a row of several pieces: one cut a piece, named <row>.piece<N>.wav, each with its two fades and of its piece's length", () => {
    const take = new Float32Array(4 * rate);
    for (const at of [0.5, 1.5, 2.5]) take.set(noise(0.3, 0.4, Math.round(at * 10) + 30), Math.round(at * rate));
    writeWav(join(ctx.sourceDir, "test.cuts.take1.wav"), take, 2);
    const { entries } = shipSound({ id: "test.cuts", kind: "perf", group: "test", takes: 1, keep: 3, seconds: 4 }, ctx) as { entries: Cut[] };
    expect(entries.map((e) => e.source)).toEqual([1, 2, 3].map((n) => `audio/sfx/cuts/test.cuts.piece${n}.wav`));
    for (const e of entries) {
      expect(e.take_file).toBe("test.cuts.take1.wav");
      expect(Math.abs(lengthOf(e) - e.files[ctx.sets[0].name].seconds)).toBeLessThanOrEqual(0.03);
      const cut = decode(join(dir, e.source)).mono;
      expect(Math.abs(cut[0])).toBeLessThan(0.001); // faded in from nothing
      expect(Math.abs(cut[cut.length - 1])).toBeLessThan(0.001); // and out to nothing
    }
  }, FFMPEG_MS);
  it("a loop: the cut is the loop alone, of the loop's length, and a row shipped again leaves no cut of an earlier run behind", () => {
    const row = { id: "test.loop", kind: "loop", loop: true, group: "test", takes: 1, keep: 1, seconds: 3 };
    writeWav(join(dir, "audio/sfx/cuts/test.loop.piece7.wav"), noise(0.2, 0.1, 3), 2);
    const { entries } = shipSound(row, ctx) as { entries: Cut[] };
    expect(entries[0].source).toBe("audio/sfx/cuts/test.loop.piece1.wav");
    expect(Math.abs(lengthOf(entries[0]) - entries[0].loop!.seconds)).toBeLessThanOrEqual(0.03);
    expect(readdirSync(join(dir, "audio/sfx/cuts")).filter((f) => f.startsWith("test.loop.piece"))).toEqual(["test.loop.piece1.wav"]);
  }, FFMPEG_MS);
  it("a line: the cut under audio/voice/cuts is the source while it ships at its own level", () => {
    const e = shipVoice("T1.01", ctx) as unknown as { source: string; gainDb: number };
    expect(e.gainDb).toBe(0);
    expect(e.source).toBe("audio/voice/cuts/T1.01.wav");
  }, FFMPEG_MS);
});

describe("the manifest the game reads (the manager's mail of Dec 2, 2026, 1:15 AM MT, check a)", () => {
  const dir = join(root, "public", "audio");
  it("every piece names its index from 0 among the item's kept pieces, its take from 1 and its kept source file; a line gives its loudness (the lead, Dec 2, 2026, 2:06 AM MT)", () => {
    const m = {
      sets: { opus: { choice: "first", extension: "ogg" }, mp3: { choice: "second", extension: "mp3" } },
      decodeTest: null,
      sfx: [
        { id: "a.1", row: "a", take: 1, source: "audio/sfx/source/a.take1.wav", files: { opus: { file: "public/audio/opus/sfx/a.1.ogg", seconds: 1, peakDb: -3 } } },
        { id: "a.2", row: "a", take: 2, source: "audio/sfx/source/a.take2.remake.wav", files: { opus: { file: "public/audio/opus/sfx/a.2.ogg", seconds: 1.2, peakDb: -4 } } },
      ],
      voice: [{ id: "T1.01", source: "audio/voice/cuts/T1.01.wav", files: { opus: { file: "public/audio/opus/voice/T1.01.ogg", seconds: 0.8, peakDb: -2, lufs: -18.2 } } }],
    };
    const g = gameManifest(m) as { items: Record<string, { pieces: { index: number; take: number; source: string; file: string; lufs?: number }[] }> };
    expect(g.items.a.pieces.map((p) => [p.index, p.take, p.source, p.file])).toEqual([
      [0, 1, "audio/sfx/source/a.take1.wav", "sfx/a.1"],
      [1, 2, "audio/sfx/source/a.take2.remake.wav", "sfx/a.2"],
    ]);
    expect(g.items["T1.01"].pieces[0]).toMatchObject({ index: 0, take: 1, source: "audio/voice/cuts/T1.01.wav", lufs: -18.2, file: "voice/T1.01" });
    expect(g.items.a.pieces[0].lufs).toBeUndefined();
  });
  it("has one name, lower case: public/audio/manifest.json", () => {
    const names = readdirSync(dir).filter((n) => n.toLowerCase() === "manifest.json");
    expect(names).toEqual(["manifest.json"]);
    const src = ["sound.mjs", "browsercheck.mjs", "lib/ship.mjs"].map((f) => readFileSync(join(root, "pipeline", "sound", f), "utf8")).join("\n");
    expect(src.includes("MANIFEST.json")).toBe(false);
  });
  it("has `sets` (first and second, each a dir, an ext, a mime and a probe) and `items` keyed by row or line id", () => {
    const m = JSON.parse(readFileSync(join(dir, "manifest.json"), "utf8"));
    expect(m.version).toBe(1);
    expect(Object.keys(m.sets).sort()).toEqual(["first", "second"]);
    expect(m.sets.first).toEqual({ dir: "opus", ext: "ogg", mime: 'audio/ogg; codecs="opus"', probe: "decode-test" });
    expect(m.sets.second).toEqual({ dir: "mp3", ext: "mp3", mime: "audio/mpeg", probe: "decode-test" });
    const ids = Object.keys(m.items);
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) {
      const item = m.items[id];
      // "music" since the lead's mail of Dec 2, 2026, 4:53 AM MT: the radio's pieces and the tape ship as items of
      // that kind (kit/12-SOUND.md, section 7). These four are the kinds the game's reader takes (src/sound/manifest.ts).
      expect(["sound", "loop", "line", "music"]).toContain(item.kind);
      expect(item.pieces.length).toBeGreaterThan(0);
      for (const p of item.pieces) {
        expect(/\.(ogg|mp3|wav|opus)$/.test(p.file)).toBe(false); // no extension: the set gives it
        expect(p.seconds).toBeGreaterThan(0);
        // The file named is on disk in both sets.
        for (const s of [m.sets.first, m.sets.second]) expect(existsSync(join(dir, s.dir, `${p.file}.${s.ext}`))).toBe(true);
        if (item.kind === "loop") expect(p.loop.end).toBeGreaterThan(p.loop.start);
        else expect(p.loop).toBeNull();
      }
    }
    for (const s of [m.sets.first, m.sets.second]) expect(existsSync(join(dir, s.dir, `${s.probe}.${s.ext}`))).toBe(true);
  });
  it("a whole take of many events never ships as one event's file: a row that holds fewer pieces than it keeps has no item", () => {
    const m = JSON.parse(readFileSync(join(dir, "manifest.json"), "utf8"));
    const sounds = JSON.parse(readFileSync(join(root, "sound", "sounds.json"), "utf8")).sounds;
    for (const row of sounds.filter((r: { kind: string }) => r.kind === "perf")) {
      const item = m.items[row.id];
      if (item) expect(item.pieces.length).toBeGreaterThanOrEqual(row.keep);
    }
    // What is named as not shipped has no file: a row of several pieces has no item at all; a row of takes has no
    // piece of the take that failed (its other take may ship); a scene has none of its rows.
    const perf = new Set(sounds.filter((r: { kind: string }) => r.kind === "perf").map((r: { id: string }) => r.id));
    for (const n of m.notShipped) {
      const item = m.items[n.row ?? n.id];
      if (perf.has(n.row)) expect(item, n.row).toBeUndefined();
      else if (item) expect(item.pieces.some((p: { take?: number }) => p.take === n.take), `${n.row} take ${n.take}`).toBe(false);
    }
  });
});
