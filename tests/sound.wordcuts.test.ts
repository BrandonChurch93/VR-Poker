// The seven cuts by the manager's word (kit/addenda/013, sections 3.1 to 3.3; M61, M62, M63): three pieces of
// `cigar.ash`, three of `watch.button` and piece 1 of `peanut.ashtray`, cut at no cost from takes already bought.
// Nothing is bought here. Nobody in the build can hear: the numbers are tell-tales, never a word on the sound.
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error a plain module with no types
import { describedOf, DESCRIBED_MORE_ASKS, NO_DESCRIPTION_LINE, ASH_FILTER, ASH_OLD, ASH_LEVEL_DB, ASH_UNDER_OLD_DB, WORD_CUTS, allWordCuts, wordCutOf, highPass2, highPass2Db, kLevelDb, makeWordCut, wordCutWav, sliceSpreadDb } from "../pipeline/sound/lib/wordcuts.mjs";
// @ts-expect-error a plain module with no types
import { decode, wavHeader } from "../pipeline/sound/lib/files.mjs";
// @ts-expect-error a plain module with no types
import { peak, db, rms, lowShare, crestDb } from "../tools/lib/audiochecks.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p: string) => JSON.parse(readFileSync(join(root, p), "utf8"));
const sha16 = (p: string) => createHash("sha256").update(readFileSync(join(root, p))).digest("hex").slice(0, 16);
const config = read("config/showcase.json");
const checks = config.elevenlabs.checks;
const RATE = 48000;
type Cut = { row: string; piece: number; take: string; sha16: string; start: number; end: number; filter: null | { hz: number; q: number; order: number }; fadeIn: number; fadeOut: number; level: { k?: number; kOfPiece?: number; peak?: number }; floorSeconds: number; by: string; how: string };
type Line = { name: string; pass: boolean; detail: string };
type Made = { ok: boolean; why: string[]; marks: Line[]; kit: Line[]; before: { seconds: number; kDb: number; peakDb: number; spreadDb: number }; gainDb: number; after: { kDb: number; peakDb: number; peakAnyDb: number }; chans: Float32Array[]; mono: Float32Array };
type Entry = { id: string; row: string; piece: number; road: string; source: string; take_file: string; gainDb: number; seconds: number; cardLine?: string; wordCut?: { take: string; takeSha16: string; filter: string | null; marks: Line[]; described: null | { words: string; sha16: string }; shipped: { kDb: number; peakDb: number; peakAnyChannelDb: number } }; files: Record<string, { file: string; peakDb: number; readBack: { pass: boolean } }> };

/** A made-up tone, and a made-up hiss (the same numbers every run). */
const tone = (hz: number, seconds: number, amp = 0.25) => Float32Array.from({ length: Math.round(seconds * RATE) }, (_, i) => amp * Math.sin((2 * Math.PI * hz * i) / RATE));
const hiss = (seconds: number, amp = 0.05, seed = 7) => {
  let s = seed;
  return Float32Array.from({ length: Math.round(seconds * RATE) }, () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return amp * ((s / 1073741824) - 1);
  });
};
/** The level of the second half of a signal (the filter has settled by then). */
const settled = (x: Float32Array) => db(rms(x, Math.floor(x.length / 2), x.length));

describe("the filter of cigar.ash: one second-order high-pass at 300 Hz, Q 0.707 (M61)", () => {
  it("is the addendum's filter, and no other row's cut names a filter", () => {
    expect(ASH_FILTER).toEqual({ kind: "high-pass", order: 2, hz: 300, q: 0.707 });
    for (const c of allWordCuts() as Cut[]) {
      if (c.row === "cigar.ash") expect(c.filter).toBe(ASH_FILTER);
      else expect(c.filter, `${c.row}.${c.piece}`).toBeNull();
    }
    const others = ["lib/ship.mjs", "lib/pieces.mjs", "lib/events.mjs", "lib/parts.mjs", "lib/note.mjs", "sound.mjs"].map((f) => readFileSync(join(root, "pipeline/sound", f), "utf8"));
    for (const src of others) expect(src.includes("highPass2")).toBe(false);
  });
  it("a tone under 300 Hz goes down by what a second-order high-pass takes: 12 dB an octave", () => {
    for (const hz of [37.5, 75, 150, 300]) {
      const x = tone(hz, 1);
      const got = settled(highPass2(x, RATE, 300, 0.707)) - settled(x);
      expect(got, `${hz} Hz`).toBeCloseTo(highPass2Db(hz, 300), 0);
      expect(Math.abs(got - highPass2Db(hz, 300)), `${hz} Hz`).toBeLessThan(0.3);
    }
    expect(highPass2Db(300, 300)).toBeCloseTo(-3.01, 2);
    expect(highPass2Db(150, 300)).toBeCloseTo(-12.3, 1);
    expect(highPass2Db(75, 300)).toBeCloseTo(-24.1, 1);
    // An octave lower costs about 12 dB more, and never the 24 dB of a fourth-order filter.
    const at = (hz: number) => settled(highPass2(tone(hz, 1), RATE, 300, 0.707)) - settled(tone(hz, 1));
    expect(at(75) - at(37.5)).toBeGreaterThan(11.5);
    expect(at(75) - at(37.5)).toBeLessThan(12.5);
  });
  it("a low bump under a hiss goes down, and the hiss above it passes within a fraction of a dB", () => {
    // The hiss: noise with its low part taken off first, so what is left lies well above 300 Hz.
    const high: Float32Array = highPass2(highPass2(hiss(1), RATE, 3000, 0.707), RATE, 3000, 0.707);
    const bump = tone(100, 1, 0.2);
    const both = Float32Array.from(high, (v, i) => v + bump[i]);
    const out = highPass2(both, RATE, 300, 0.707);
    // The hiss alone: within 0.2 dB.
    expect(Math.abs(settled(highPass2(high, RATE, 300, 0.707)) - settled(high))).toBeLessThan(0.2);
    // The bump alone: down by the formula's 19.1 dB at 100 Hz.
    expect(settled(highPass2(bump, RATE, 300, 0.707)) - settled(bump)).toBeCloseTo(highPass2Db(100, 300), 0);
    expect(highPass2Db(100, 300)).toBeCloseTo(-19.1, 1);
    // Together: most of the energy lay under 500 Hz before, and little of it after.
    expect(lowShare(both, RATE)).toBeGreaterThan(0.9);
    expect(lowShare(out, RATE)).toBeLessThan(lowShare(both, RATE) / 2);
    // The filter is linear: the sum filtered is the two filtered and summed.
    const a = highPass2(high, RATE, 300, 0.707);
    const b = highPass2(bump, RATE, 300, 0.707);
    for (const i of [1000, 20000, 47000]) expect(out[i]).toBeCloseTo(a[i] + b[i], 5);
  });
  it("silence in gives silence out, and the length does not change", () => {
    const out = highPass2(new Float32Array(480), RATE, 300, 0.707);
    expect(out.length).toBe(480);
    expect(peak(out)).toBe(0);
  });
});

describe("the level of M61: the K-weighted mean level over the whole cut, with no gate", () => {
  it("reads a full-scale 997 Hz tone at about -3 dB, and 6 dB less at half the size", () => {
    const full = kLevelDb(tone(997, 2, 1), RATE);
    expect(full).toBeGreaterThan(-3.6);
    expect(full).toBeLessThan(-2.6);
    expect(kLevelDb(tone(997, 2, 0.5), RATE) - full).toBeCloseTo(-6.02, 1);
  });
  it("has no gate: silence beside a sound pulls the number down by the share of the sound", () => {
    const loud = tone(997, 1, 0.5);
    const half = new Float32Array(loud.length * 2);
    half.set(loud);
    expect(kLevelDb(half, RATE) - kLevelDb(loud, RATE)).toBeCloseTo(-3.01, 1);
  });
  it("is measured at 48 kHz only, and silence reads as no level", () => {
    expect(() => kLevelDb(tone(997, 1), 44100)).toThrow();
    expect(kLevelDb(new Float32Array(4800), RATE)).toBe(-Infinity);
  });
  it("the ash's level is 6 dB under the mean of the three old pieces, as a fixed number", () => {
    expect(ASH_UNDER_OLD_DB).toBe(6);
    expect((ASH_OLD as { kDb: number }[]).map((o) => o.kDb)).toEqual([-29.24, -28.31, -28.97]);
    expect(ASH_LEVEL_DB).toBe(-34.84);
    // The manager's numbers: -29.2, -28.3, -29.0, so about -34.8.
    expect(ASH_LEVEL_DB).toBeCloseTo(-34.8, 1);
  });
});

describe("the table: seven cuts, as the addendum names them", () => {
  const cuts = allWordCuts() as Cut[];
  it("names seven pieces of three rows, by take, stretch and the take's sha256", () => {
    expect(cuts.map((c) => `${c.row}.${c.piece}`)).toEqual(["cigar.ash.1", "cigar.ash.2", "cigar.ash.3", "watch.button.1", "watch.button.2", "watch.button.3", "peanut.ashtray.1"]);
    expect(cuts.map((c) => [c.take, c.sha16, c.start, c.end])).toEqual([
      ["cigar.ash.piece1.note.wav", "b549c3942031707f", 0.11, 0.44],
      ["cigar.ash.piece2.note.remake.wav", "5200eb3d74cc1b47", 0.23, 0.61],
      ["cigar.ash.piece3.note.wav", "b2f09a6f1ee854b3", 0.63, 0.91],
      ["watch.button.piece1.note.wav", "c51d899bb72708f4", 0.361, 0.446],
      ["watch.button.piece1.note.remake.wav", "a04ed87cf82d8b4c", 0.21, 0.278],
      ["watch.button.piece1.note.wav", "c51d899bb72708f4", 0.146, 0.197],
      ["peanut.ashtray.piece1.note.remake.wav", "0f7b511a542f54d2", 0.02, 0.29],
    ]);
    expect(wordCutOf("peanut.ashtray", 2)).toBeNull();
    expect(wordCutOf("tape.hiss", 1)).toBeNull();
  });
  it("the fades and the levels are the addendum's", () => {
    for (const c of cuts.filter((x) => x.row === "cigar.ash")) expect([c.fadeIn, c.fadeOut, c.level]).toEqual([0.03, 0.08, { k: ASH_LEVEL_DB }]);
    for (const c of cuts.filter((x) => x.row === "watch.button")) expect([c.fadeIn, c.fadeOut, c.level, c.floorSeconds]).toEqual([0.005, 0.02, { peak: -20 }, 0.02]);
    const p = wordCutOf("peanut.ashtray", 1) as Cut;
    expect([p.fadeOut, p.level, p.floorSeconds]).toEqual([0.03, { kOfPiece: 2 }, 0.05]);
    // Only the watch reads the kit's floor of 0.05 s as 0.02 s (the manager's word in M62).
    expect(WORD_CUTS["cigar.ash"].floorSeconds).toBe(0.05);
  });
  it("the takes on disk are the takes the addendum names, byte for byte", () => {
    for (const c of cuts) {
      const p = join("audio/sfx/source", c.take);
      expect(existsSync(join(root, p)), p).toBe(true);
      expect(sha16(p), p).toBe(c.sha16);
    }
  });
});

describe("a cut made from a made-up take", () => {
  // A take of two channels: 0.2 s of near silence, then 0.5 s of hiss with a low bump under it, then near silence.
  const n = RATE;
  const make = (withBump: boolean) => {
    const high = highPass2(highPass2(hiss(1, 0.05), RATE, 2000, 0.707), RATE, 2000, 0.707);
    const bump = tone(90, 1, 0.1);
    const ch = Float32Array.from({ length: n }, (_, i) => (i >= 0.2 * RATE && i < 0.7 * RATE ? high[i] + (withBump ? bump[i] : 0) : 0));
    return { chans: [ch, Float32Array.from(ch)], rate: RATE };
  };
  const cut = { row: "cigar.ash", piece: 1, take: "made-up.wav", sha16: "", start: 0.25, end: 0.6, filter: ASH_FILTER, fadeIn: 0.03, fadeOut: 0.08, level: { k: -34.84 }, floorSeconds: 0.05, by: "a test", how: "a test" };
  it("the filter comes first, the marks are read before the fades, and the level is set from the cut before its fades", () => {
    const m = makeWordCut(make(true), cut, checks) as Made;
    expect(m.ok, m.why.join("; ")).toBe(true);
    expect(m.before.seconds).toBeCloseTo(0.35, 6);
    expect(m.chans[0].length).toBe(Math.round(0.35 * RATE));
    expect(m.marks.map((k) => k.pass)).toEqual([true, true, true]);
    expect(m.before.kDb + m.gainDb).toBeCloseTo(-34.84, 1);
    // The fades: the first and the last sample are silent, the middle is not.
    expect(Math.abs(m.chans[0][0])).toBe(0);
    expect(Math.abs(m.chans[0][m.chans[0].length - 1])).toBeLessThan(1e-3);
    expect(peak(m.mono)).toBeGreaterThan(0);
    // The fades take a little off the level, never add to it.
    expect(m.after.kDb).toBeLessThan(-34.84);
    expect(m.after.kDb).toBeGreaterThan(-34.84 - 2);
  });
  it("without the filter the same stretch misses the ash's mark on the low energy, and the cut is not made", () => {
    const m = makeWordCut(make(true), { ...cut, filter: null }, checks) as Made;
    expect(m.ok).toBe(false);
    expect(m.why.some((w) => w.includes("energy under 500 Hz"))).toBe(true);
  });
  it("a peak level puts the loudest sample of either channel at the number", () => {
    const t = make(false);
    t.chans[1] = Float32Array.from(t.chans[1], (v) => v * 0.5);
    const m = makeWordCut(t, { ...cut, row: "watch.button", filter: null, start: 0.3, end: 0.38, fadeIn: 0.005, fadeOut: 0.02, level: { peak: -20 }, floorSeconds: 0.02 }, checks) as Made;
    expect(m.after.peakAnyDb).toBeCloseTo(-20, 1);
    expect(m.after.peakAnyDb).toBeLessThanOrEqual(-20 + 0.01);
    expect(m.after.peakDb).toBeLessThan(m.after.peakAnyDb);
  });
  it("a cut levelled to another piece lands on that piece's level", () => {
    const m = makeWordCut(make(false), { ...cut, row: "peanut.ashtray", filter: null, start: 0.2, end: 0.7, fadeIn: 0.005, fadeOut: 0.03, level: { kOfPiece: 2 } }, checks, -30) as Made;
    expect(m.before.kDb + m.gainDb).toBeCloseTo(-30, 1);
  });
  it("the cut's file is the same bytes every time: 16-bit sound at the take's rate and channels", () => {
    const m = makeWordCut(make(true), cut, checks) as Made;
    const a = wordCutWav(m.chans, RATE, wavHeader) as Buffer;
    const b = wordCutWav((makeWordCut(make(true), cut, checks) as Made).chans, RATE, wavHeader) as Buffer;
    expect(a.equals(b)).toBe(true);
    expect(a.length).toBe(44 + m.chans[0].length * 2 * 2);
    expect(a.readUInt16LE(22)).toBe(2);
    expect(a.readUInt32LE(24)).toBe(RATE);
  });
  it("an even hiss spreads little over its 10 ms slices, and a knock in silence spreads much", () => {
    const even = hiss(0.5);
    const knock = new Float32Array(even.length).map((_, i) => (i < 480 ? 0.5 : 0.0005 * Math.sin(i)));
    expect(sliceSpreadDb(even, RATE)).toBeLessThan(1);
    expect(sliceSpreadDb(knock, RATE)).toBeGreaterThan(5);
  });
});

describe("on disk: the seven cuts as they are made from the takes, and as they ship", () => {
  const cuts = allWordCuts() as Cut[];
  const made = new Map<string, Made>();
  const takeOf = (c: Cut) => decode(join(root, "audio/sfx/source", c.take));
  const kOfPiece2 = () => {
    const d = decode(join(root, "audio/sfx/cuts/peanut.ashtray.piece2.wav"));
    return Math.round((kLevelDb(d.mono, d.rate) as number) * 100) / 100;
  };
  for (const c of cuts) made.set(`${c.row}.${c.piece}`, makeWordCut(takeOf(c), c, checks, c.level.kOfPiece ? kOfPiece2() : null) as Made);
  const sfx = read("public/audio/manifest.json").record.sfx as Entry[];

  it("every cut passes every mark of addendum 012 by this build's measure, before its fades", () => {
    for (const [id, m] of made) {
      expect(m.ok, `${id}: ${m.why.join("; ")}`).toBe(true);
      expect(m.marks.length, id).toBeGreaterThanOrEqual(2);
      for (const k of m.marks) expect(k.pass, `${id}: ${k.name}: ${k.detail}`).toBe(true);
    }
  });
  it("the ash's three cuts: the loudest sample over the mean and the share under 500 Hz, beside the manager's numbers", () => {
    // The manager's: 14.9 dB and 16%; 17.9 dB and 14%; 14.8 dB and 1%. Slices spread by 3.3, 3.7 and 4.5 dB.
    const want = [[14.9, 0.16, 3.3], [17.9, 0.14, 3.7], [14.8, 0.01, 4.5]];
    cuts.filter((c) => c.row === "cigar.ash").forEach((c, i) => {
      const d = takeOf(c);
      const s = (highPass2(d.mono, d.rate, 300, 0.707) as Float32Array).subarray(Math.round(c.start * d.rate), Math.round(c.end * d.rate));
      expect(crestDb(s), `piece ${c.piece}`).toBeCloseTo(want[i][0], 1);
      expect(crestDb(s), `piece ${c.piece}`).toBeLessThanOrEqual(18);
      expect(Math.abs(lowShare(s, d.rate) - want[i][1]), `piece ${c.piece}`).toBeLessThan(0.01);
      expect(sliceSpreadDb(s, d.rate), `piece ${c.piece}`).toBeCloseTo(want[i][2], 1);
    });
  });
  it("the ash's three cuts are turned up to one level: about 12.1, 10.5 and 14.3 dB by the manager's numbers", () => {
    const got = [1, 2, 3].map((n) => made.get(`cigar.ash.${n}`) as Made);
    expect(got.map((m) => Math.round(m.before.kDb * 10) / 10)).toEqual([-46.9, -45.3, -49.1]);
    got.forEach((m, i) => expect(Math.abs(m.gainDb - [12.1, 10.5, 14.3][i])).toBeLessThan(0.15));
    for (const m of got) expect(m.before.kDb + m.gainDb).toBeCloseTo(ASH_LEVEL_DB, 1);
  });
  it("the watch's three cuts stand at one peak of -20 dBFS, each turned down once from its take", () => {
    const takePeaks = [-7.5, -5.2, -18.7];
    [1, 2, 3].forEach((n, i) => {
      const m = made.get(`watch.button.${n}`) as Made;
      expect(m.before.peakDb).toBeCloseTo(takePeaks[i], 1);
      expect(m.after.peakAnyDb).toBeLessThanOrEqual(-20 + 0.005);
      expect(m.after.peakAnyDb).toBeGreaterThan(-20.05);
      // The mean of the two channels is never louder than the louder channel.
      expect(m.after.peakDb).toBeLessThanOrEqual(m.after.peakAnyDb + 1e-9);
      expect(m.after.peakDb).toBeGreaterThan(-23);
    });
  });
  it("the peanut's piece 1 lands on the level piece 2 ships at, and comes down by about 3.4 dB", () => {
    const m = made.get("peanut.ashtray.1") as Made;
    expect(kOfPiece2()).toBeCloseTo(-24.3, 1);
    expect(m.before.kDb).toBeCloseTo(-20.9, 1);
    expect(m.gainDb).toBeCloseTo(-3.4, 1);
    expect(m.after.kDb).toBeCloseTo(kOfPiece2(), 1);
  });
  it("the list ships the seven by this road, each with its take, its marks, its card's line and its files read back", () => {
    for (const c of cuts) {
      const id = `${c.row}.${c.piece}`;
      const e = sfx.find((x) => x.id === id) as Entry;
      expect(e, id).toBeTruthy();
      expect(e.road, id).toBe("a cut by the manager's word (kit/addenda/013)");
      expect(e.take_file, id).toBe(c.take);
      expect(e.wordCut?.takeSha16, id).toBe(c.sha16);
      expect(e.wordCut?.marks.every((k) => k.pass), id).toBe(true);
      expect(e.cardLine, id).toContain("Cut from a longer take");
      expect(e.cardLine, id).toContain(c.take);
      expect(Boolean(e.cardLine?.includes("high-pass filter")), id).toBe(c.row === "cigar.ash");
      expect(Boolean(e.wordCut?.filter), id).toBe(c.row === "cigar.ash");
      // The cut on disk is the cut this code makes from the take, byte for byte.
      const m = made.get(id) as Made;
      const want = createHash("sha256").update(wordCutWav(m.chans, 48000, wavHeader) as Buffer).digest("hex").slice(0, 16);
      expect(sha16(e.source), id).toBe(want);
      // The blind tool's words are on the list for the bytes that ship.
      expect(e.wordCut?.described?.sha16, id).toBe(want);
      expect((e.wordCut?.described?.words ?? "").length, id).toBeGreaterThan(0);
      expect(Object.keys(e.files).sort(), id).toEqual(["mp3", "opus"]);
      for (const f of Object.values(e.files)) expect(f.readBack.pass, `${id} ${f.file}`).toBe(true);
    }
    // The rows keep their counts of pieces.
    expect(sfx.filter((x) => x.row === "cigar.ash").length).toBe(3);
    expect(sfx.filter((x) => x.row === "watch.button").length).toBe(3);
    expect(sfx.filter((x) => x.row === "peanut.ashtray").length).toBe(2);
    // No other piece on the list is a cut by this road.
    expect(sfx.filter((x) => x.wordCut).map((x) => x.id).sort()).toEqual(cuts.map((c) => `${c.row}.${c.piece}`).sort());
  });
  it("piece 2 of peanut.ashtray is the file it was, byte for byte", () => {
    expect(sha16("audio/sfx/cuts/peanut.ashtray.piece2.wav")).toBe("e82670ce9c128097");
    const e = sfx.find((x) => x.id === "peanut.ashtray.2") as Entry;
    expect(e.road).toBe("one event a call (B19)");
  });
  it("each record says the take, the cut, the marks and the blind tool's words", () => {
    for (const row of ["cigar.ash", "watch.button", "peanut.ashtray"]) {
      const text = readFileSync(join(root, "audio/records", `${row}.md`), "utf8");
      const ships = text.slice(text.indexOf("## What ships"));
      for (const c of cuts.filter((x) => x.row === row)) {
        const id = `${row}.${c.piece}`;
        expect(ships, id).toContain(`\`${id}\`: A CUT BY THE MANAGER'S WORD`);
        expect(ships, id).toContain(`audio/sfx/source/${c.take}`);
        expect(ships, id).toContain(`\`${id}\`: the marks of kit/addenda/012 on the cut`);
        expect(ships, id).toContain(`\`${id}\`: described blind by a tool`);
      }
      expect(ships).toContain("How it sounds: UNKNOWN until Brandon has heard it.");
    }
  });
});

describe("the blind tool's words on the seven cuts, as the manager's call M76 has them", () => {
  it("keeps every answer, counts the asks, and says whether the answer in force describes a sound", () => {
    const said = JSON.parse(readFileSync("pipeline/sound/word-cut-described.json", "utf8")).cuts;
    const list = JSON.parse(readFileSync("public/audio/manifest.json", "utf8")).record.sfx;
    const ids = allWordCuts().map((c: { row: string; piece: number }) => `${c.row}.${c.piece}`);
    expect(ids).toHaveLength(7);
    for (const id of ids) {
      const d = describedOf(said[id]);
      expect(typeof d.describesASound).toBe("boolean");
      expect(d.asks).toBe(d.answers.length);
      expect(d.asks).toBeLessThanOrEqual(1 + DESCRIBED_MORE_ASKS);
      expect(d.words).toBe(d.answers[d.answers.length - 1].words);
      // What ships says the same as the file of the answers.
      const shipped = list.find((e: { id: string }) => e.id === id).wordCut.described;
      expect(shipped.describesASound).toBe(d.describesASound);
      expect(shipped.describesNoSound).toBe(!d.describesASound);
      expect(shipped.asks).toBe(d.asks);
      expect(shipped.answers.map((a: { words: string }) => a.words)).toEqual(d.answers.map((a: { words: string }) => a.words));
      expect(shipped.cardLine === NO_DESCRIPTION_LINE).toBe(!d.describesASound);
    }
    // An answer that says no audio was given, or silence, describes no sound.
    expect(describedOf(said["watch.button.2"]).describesASound).toBe(false);
    expect(describedOf(said["cigar.ash.1"]).answers[0].describesASound).toBe(false);
    expect(describedOf(said["cigar.ash.1"]).describesASound).toBe(true);
  });
  it("lets a piece be asked again only while its answer describes no sound, and at most twice after the first ask", () => {
    const a = (words: string, describesASound: boolean) => ({ words, when: "then", describesASound });
    expect(describedOf({ tool: "t", sha16: "x", answers: [a("Silence.", false)] }).mayBeAskedAgain).toBe(true);
    expect(describedOf({ tool: "t", sha16: "x", answers: [a("Silence.", false), a("Silence.", false)] }).mayBeAskedAgain).toBe(true);
    expect(describedOf({ tool: "t", sha16: "x", answers: [a("Silence.", false), a("Silence.", false), a("Silence.", false)] }).mayBeAskedAgain).toBe(false);
    expect(describedOf({ tool: "t", sha16: "x", answers: [a("Silence.", false), a("A tick.", true)] }).mayBeAskedAgain).toBe(false);
  });
});
