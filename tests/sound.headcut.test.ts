// THE TAP OF DONNIE'S DRUMMING SHIPS AS A HEAD CUT (the lead's B4321, Dec 8, 2026): "(1) The tap, (A): way (ii).
// A tap that sounds 13 ticks after its finger lands, later than the next knock's picture, does not ship. Cut the
// take's head at 0.2150 s (5 ms before its first sample at or over -40 dB at 0.2200 s) with a rise of 2 ms at the
// new head, and nothing else: no gain, no filter, the tail whole. The take as bought stays in audio/sfx/source
// untouched; the cut file is the shipped one; the record names the cut, its two numbers and this ruling."
// "(2) ... After the cut the four machine checks run again on the cut file (one sounding part expected). If they do
// not all pass, the id stays off the ship".
// The cut is made by the ship step from the kept take at no call (pipeline/sound/lib/headcut.mjs). These rows hold
// what the table names, how the cut is made, what the kit's four checks say of the take and of the cut, that the
// ship step ships a cut that passes and says it is a cut and how, that a cut that fails a check ships nothing, and
// that a take of other bytes is not cut.
// The pad (the lead's B4338 (1), Dec 8, 2026): "The pad: choice (b). The cut ships (head at 0.2150 s, rise 2 ms)
// with digital silence after the tail to the take's own 0.480 s, the pad as a field of the row; the take as bought
// is kept." The bare cut is 0.265 s, and the kit's check of length fails it against the row's 0.5 s.
// Nobody in the build can hear: how the cut sounds is UNKNOWN.
import { afterAll, describe, expect, it } from "vitest";
import { copyFileSync, existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error a plain module with no types
import { HEAD_CUT, HEAD_CUT_FLAG, headCut, makeHeadCut } from "../pipeline/sound/lib/headcut.mjs";
// @ts-expect-error a plain module with no types
import { shipSound, setsOf } from "../pipeline/sound/lib/ship.mjs";
// @ts-expect-error a plain module with no types
import { decode } from "../pipeline/sound/lib/files.mjs";
// @ts-expect-error a plain module with no types
import { checkSound, soundingParts } from "../tools/lib/audiochecks.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const config = JSON.parse(readFileSync(join(root, "config/showcase.json"), "utf8"));
const format = JSON.parse(readFileSync(join(root, "audio/FORMAT.json"), "utf8"));
const ID = "table.fingertap";
const FILE = "table.fingertap.take1.wav";
const TAKE = join(root, "audio/sfx/source", FILE);
const ROW = (JSON.parse(readFileSync(join(root, "sound/sounds.json"), "utf8")) as { sounds: { id: string; kind: string; group: string; takes: number; keep: number; seconds: number }[] }).sounds.find((r) => r.id === ID)!;
/** As tests/sound.ship has it: the limit of a row that runs ffmpeg, 30 s and not the runner's 5 s. */
const FFMPEG_MS = 30_000;
const scratch = mkdtempSync(join(tmpdir(), "vr-poker-headcut-"));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));
const lines = (mono: Float32Array, rate: number) => (checkSound(mono, rate, ROW, config.elevenlabs.checks) as { name: string; pass: boolean; detail: string }[]).map((l) => `${l.pass ? "PASS" : "FAIL"}: ${l.name}: ${l.detail}`);
const monoOf = (chans: Float32Array[]) => Float32Array.from(chans[0], (v, i) => (v + chans[1][i]) / 2);
/** The first place, in seconds, where a sample of any channel stands at or over `db`. */
const firstAtOrOver = (chans: Float32Array[], rate: number, db: number) => {
  const level = Math.pow(10, db / 20);
  for (let i = 0; i < chans[0].length; i++) if (chans.some((c) => Math.abs(c[i]) >= level)) return i / rate;
  return -1;
};

/** A tree of the test's own with the row's kept take (`take`), and the table of head cuts the ship step is given. */
const treeOf = (name: string, take: string, headCuts: object) => {
  const dir = join(scratch, name);
  const sourceDir = join(dir, "audio/sfx/source");
  mkdirSync(sourceDir, { recursive: true });
  copyFileSync(take, join(sourceDir, FILE));
  return { root: dir, sourceDir, cutsDir: join(dir, "audio/voice/cuts"), shipDir: join(dir, "public/audio"), sets: setsOf(format), checks: config.elevenlabs.checks, truePeakMaxDb: config.mix.truePeakMaxDb, workDir: join(dir, "out/work"), state: () => "bought", headCuts };
};
type Shipped = { entries: { id: string; row: string; take: number; seconds: number; take_file: string; source: string; sounding: { start: number; end: number }; listenFirst?: string[]; headCut?: { by: string; takeSha256: string; takeSeconds: number; from: number; riseSeconds: number; removedSeconds: number; cutSeconds: number; padSeconds: number; seconds: number; checks: string[]; takeChecks: string[] }; files: Record<string, { file: string; seconds: number; peakDb: number }> }[]; lines: string[]; notShipped: { row: string; take: number; why: string }[] };
/** The table's row with silence after the tail up to the take's own length: every check of the kit passes on it. */
const PADDED = { [ID]: { ...HEAD_CUT[ID], padToSeconds: 0.48 } };
/** The table's row with nothing after the tail: the cut is 0.265 s, and the kit's check of length fails it. */
const BARE = { [ID]: { ...HEAD_CUT[ID], padToSeconds: null } };

describe("the take of table.fingertap ships as a head cut (B4321)", () => {
  it("the table names the row, its take, its file, the take's bytes as they stand on disk, the cut's two numbers and the lead's ruling", () => {
    expect(Object.keys(HEAD_CUT)).toEqual([ID]);
    const c = headCut(ID, 1, join("x", FILE));
    expect(c.rule).toContain("B4321");
    expect(c.file).toBe(FILE);
    expect(c.sha256).toBe("a0135b9f955ebc5be3219629450598ef58951b626c0f6b0c43f8742fadba3bef");
    expect(createHash("sha256").update(readFileSync(TAKE)).digest("hex")).toBe(c.sha256);
    expect([c.from, c.riseSeconds]).toEqual([0.215, 0.002]);
    // The pad is a field of the row (B4338 (1)): silence after the tail to the take's own 0.480 s.
    expect(c.padToSeconds).toBe(0.48);
    expect(c.padRule).toContain("B4338");
    expect(c.headHeld).toContain("UNKNOWN");
    expect(headCut(ID, 2, join("x", "table.fingertap.take2.wav"))).toBeNull();
    expect(headCut(ID, 1, join("x", "table.fingertap.take1.remake.wav"))).toBeNull();
    expect(headCut("table.knock", 1, join("x", "table.knock.take1.wav"))).toBeNull();
  });

  it("the cut, on a take made by arithmetic: the take's samples from 0.2150 s to its end as they were, a straight rise over the first 0.002 s, and nothing else", () => {
    const rate = 48000;
    const n = Math.round(0.48 * rate);
    // Every sample is its own place in the take, so the cut says where each of its samples came from.
    const ramp = Float32Array.from({ length: n }, (_, i) => (i + 1) / n);
    const a = Math.round(0.215 * rate);
    const r = Math.round(0.002 * rate);
    const m = makeHeadCut([ramp, ramp], rate, BARE[ID]);
    expect([m.chans.length, m.chans[0].length, m.padSeconds]).toEqual([2, n - a, 0]);
    expect(m.removedSeconds).toBeCloseTo(0.215, 9);
    expect(m.cutSeconds).toBeCloseTo(0.265, 9);
    expect(m.seconds).toBeCloseTo(0.265, 9);
    const x = m.chans[0];
    // The rise: from nothing, half way at its middle, whole from its end on.
    expect(x[0]).toBe(0);
    expect(x[r / 2]).toBeCloseTo(ramp[a + r / 2] * 0.5, 6);
    expect(x[r - 1]).toBeCloseTo((ramp[a + r - 1] * (r - 1)) / r, 6);
    // After the rise every sample is the take's own, to the take's last: no gain, no filter, the tail whole.
    for (let k = r; k < n - a; k++) if (x[k] !== ramp[a + k]) throw new Error(`sample ${k} of the cut is not sample ${a + k} of the take`);
    expect(x[n - a - 1]).toBe(ramp[n - 1]);
    // With a length named, silence follows the tail and nothing before it moves.
    const p = makeHeadCut([ramp, ramp], rate, PADDED[ID]);
    expect([p.chans[0].length, p.seconds]).toEqual([n, 0.48]);
    expect(p.padSeconds).toBeCloseTo(0.215, 9);
    expect(Array.from(p.chans[0].subarray(0, n - a))).toEqual(Array.from(x));
    expect(p.chans[0].subarray(n - a).every((v: number) => v === 0)).toBe(true);
    // The take's own channels are not written to.
    expect(ramp[a]).toBe(Math.fround((a + 1) / n));
    // A cut that does not lie inside the take is refused.
    expect(() => makeHeadCut([ramp, ramp], rate, { ...BARE[ID], from: 0.48 })).toThrow(/does not lie inside the take/);
  });

  it("MEASURED on the take: as bought its sound starts 0.22 s in and it holds two sounding parts; cut, its sound starts 0.005 s in and it holds one; the kit's check of length fails the bare cut and passes the cut with silence after its tail", () => {
    const d = decode(TAKE);
    expect(d.seconds).toBe(0.48);
    // As bought: the four checks pass; two sounding parts; the loud one starts at 0.22 s.
    const bought = lines(d.mono, d.rate);
    expect(bought.filter((l) => l.startsWith("FAIL"))).toEqual([]);
    expect(bought.find((l) => l.includes("one sound, no hole"))).toContain("2 sounding parts; the longest silence between two is 0.140 s");
    const head = d.chans.map((c: Float32Array) => c.subarray(Math.round(0.1 * d.rate)));
    expect(0.1 + firstAtOrOver(head, d.rate, -40)).toBeCloseTo(0.22, 3);
    // The bare cut: 0.265 s; its sound starts 5 ms in; one sounding part; the length check fails it.
    const bare = makeHeadCut(d.chans, d.rate, BARE[ID]);
    expect(bare.chans[0].length).toBe(12720);
    expect(firstAtOrOver(bare.chans, d.rate, -40)).toBeCloseTo(0.005, 3);
    const bareLines = lines(monoOf(bare.chans), d.rate);
    expect(bareLines.filter((l) => l.startsWith("FAIL"))).toEqual(["FAIL: length: 0.265 s against the row's 0.5 s (off by 0.235 s; allowed 0.050 s)"]);
    expect(bareLines.find((l) => l.includes("one sound, no hole"))).toContain("1 sounding parts; the longest silence between two is 0.000 s");
    const parts = soundingParts(monoOf(bare.chans), d.rate, config.elevenlabs.checks) as { start: number; end: number }[];
    expect(parts.map((p) => [Math.round(p.start * 100) / 100, Math.round(p.end * 100) / 100])).toEqual([[0, 0.13]]);
    // The loudest sample of the cut is the take's loudest: nothing was turned up or down.
    const top = (chans: Float32Array[]) => Math.max(...chans.map((c) => c.reduce((m, v) => Math.max(m, Math.abs(v)), 0)));
    expect(top(bare.chans)).toBe(top(d.chans));
    // With silence after the tail to the take's own 0.48 s: every check passes, one sounding part.
    const padded = makeHeadCut(d.chans, d.rate, PADDED[ID]);
    const paddedLines = lines(monoOf(padded.chans), d.rate);
    expect(paddedLines.filter((l) => l.startsWith("FAIL"))).toEqual([]);
    expect(paddedLines.find((l) => l.startsWith("PASS: length"))).toContain("0.480 s against the row's 0.5 s (off by 0.020 s; allowed 0.050 s)");
    expect(paddedLines.find((l) => l.includes("one sound, no hole"))).toContain("1 sounding parts");
  }, FFMPEG_MS);

  it("the ship step ships a cut that passes the kit's checks as the row's piece; its entry and its lines say it is a head cut, its two numbers and the ruling; the take's file is not changed", () => {
    const ctx = treeOf("padded", TAKE, PADDED);
    const before = readFileSync(join(ctx.sourceDir, FILE));
    const got = shipSound(ROW, ctx) as Shipped;
    expect(got.notShipped).toEqual([]);
    expect(got.entries.length).toBe(1);
    const e = got.entries[0];
    expect([e.id, e.row, e.take, e.seconds, e.take_file]).toEqual([ID, ID, 1, 0.48, FILE]);
    expect(e.headCut?.by).toContain("B4321");
    expect(e.headCut?.takeSha256).toBe(HEAD_CUT[ID].sha256);
    expect([e.headCut?.takeSeconds, e.headCut?.from, e.headCut?.riseSeconds, e.headCut?.removedSeconds, e.headCut?.cutSeconds, e.headCut?.padSeconds, e.headCut?.seconds]).toEqual([0.48, 0.215, 0.002, 0.215, 0.265, 0.215, 0.48]);
    expect(e.headCut?.checks.length).toBe(4);
    expect(e.headCut?.checks.every((l) => l.startsWith("PASS"))).toBe(true);
    expect(e.headCut?.takeChecks.find((l) => l.includes("one sound, no hole"))).toContain("2 sounding parts");
    // The sound of what ships starts at the file's head.
    expect([e.sounding.start, e.sounding.end]).toEqual([0, 0.13]);
    for (const set of ctx.sets as { name: string; ext: string }[]) {
      expect(existsSync(join(ctx.shipDir, set.name, "sfx", `${ID}.${set.ext}`))).toBe(true);
      expect(Math.abs(e.files[set.name].seconds - 0.48)).toBeLessThan(0.06);
    }
    // The lossless cut both sets are encoded from: the take from 0.2150 s on, sample for sample after the rise, then nothing.
    const own = decode(join(ctx.root, e.source));
    const take = decode(TAKE);
    const a = Math.round(0.215 * take.rate);
    const r = Math.round(0.002 * take.rate);
    expect(own.chans[0].length).toBe(take.chans[0].length);
    for (let c = 0; c < 2; c++) for (let k = r; k < take.chans[0].length - a; k++) if (own.chans[c][k] !== take.chans[c][a + k]) throw new Error(`channel ${c}, sample ${k} of the cut is not sample ${a + k} of the take`);
    expect(own.chans[0][0]).toBe(0);
    expect(own.mono.subarray(take.chans[0].length - a).every((v: number) => v === 0)).toBe(true);
    const words = got.lines.join("\n");
    for (const w of [HEAD_CUT_FLAG, "B4321", `\`${FILE}\``, "from 0.2150 s to its end", "the 0.2150 s before are left out", "over the first 0.002 s", "no gain, no filter, the tail whole", "0.215 s of digital silence", "what it was stays UNKNOWN", "no second call", "How the cut sounds is UNKNOWN"]) expect(words).toContain(w);
    expect(words).not.toContain("the whole take");
    // It is not put among those to listen to first: the lead's ruling asks for the record, and the record's lines hold it.
    expect(e.listenFirst).toBeUndefined();
    expect(readFileSync(join(ctx.sourceDir, FILE)).equals(before)).toBe(true);
  }, FFMPEG_MS);

  it("a cut that fails a check of the kit ships nothing (B4321 (2)): the bare cut of 0.265 s fails the check of length, and the why says so with its print", () => {
    const ctx = treeOf("bare", TAKE, BARE);
    const got = shipSound(ROW, ctx) as Shipped;
    expect(got.entries).toEqual([]);
    expect(got.notShipped.map((n) => [n.row, n.take])).toEqual([[ID, 1]]);
    expect(got.notShipped[0].why).toContain("B4321");
    expect(got.notShipped[0].why).toContain("FAIL: length: 0.265 s against the row's 0.5 s (off by 0.235 s; allowed 0.050 s)");
    expect(got.notShipped[0].why).toContain("ships nothing");
    expect(got.notShipped[0].why).toContain("no second call");
    for (const set of ctx.sets as { name: string; ext: string }[]) expect(existsSync(join(ctx.shipDir, set.name, "sfx", `${ID}.${set.ext}`))).toBe(false);
  }, FFMPEG_MS);

  it("a kept file of other bytes than the take the ruling was made on is not cut and ships nothing", () => {
    // The take with its last sample's low byte turned: it decodes, it is under the take's name, and it is not the take.
    const ctx = treeOf("other", TAKE, PADDED);
    const bytes = readFileSync(join(ctx.sourceDir, FILE));
    bytes[bytes.length - 2] ^= 1;
    writeFileSync(join(ctx.sourceDir, FILE), bytes);
    const got = shipSound(ROW, ctx) as Shipped;
    expect(got.entries).toEqual([]);
    expect(got.notShipped.map((n) => n.take)).toEqual([1]);
    expect(got.notShipped[0].why).toContain("other bytes");
    expect(got.notShipped[0].why).toContain("ships nothing");
  }, FFMPEG_MS);

  it("as the table stands (B4338 (1), choice (b)): the ship step, given no table of a test's, ships the cut with 0.215 s of silence after its tail, 0.480 s in all, and what the tree ships is that cut", () => {
    const ctx = treeOf("standing", TAKE, HEAD_CUT);
    const got = shipSound(ROW, { ...ctx, headCuts: undefined }) as Shipped;
    expect(got.notShipped).toEqual([]);
    const e = got.entries[0];
    expect([e.headCut?.from, e.headCut?.riseSeconds, e.headCut?.cutSeconds, e.headCut?.padSeconds, e.headCut?.seconds]).toEqual([0.215, 0.002, 0.265, 0.215, 0.48]);
    expect(got.lines.join("\n")).toContain("B4338");
    // The tree: the game's list holds the row as a head cut with the same numbers, and the lossless piece on the
    // tree is the cut this step makes from the kept take, sample for sample.
    const manifest = JSON.parse(readFileSync(join(root, "public/audio/manifest.json"), "utf8")) as { items: Record<string, { pieces: { id: string; file: string; seconds: number; source: string }[] }>; notShipped: { row: string }[]; record: { sfx: Shipped["entries"] } };
    expect(manifest.items[ID].pieces.map((p) => [p.id, p.file, p.seconds, p.source])).toEqual([[ID, "sfx/table.fingertap", 0.48, "audio/sfx/cuts/table.fingertap.piece1.wav"]]);
    expect(manifest.notShipped.filter((x) => x.row === ID)).toEqual([]);
    const on = manifest.record.sfx.find((s) => s.id === ID)!;
    expect(on.headCut?.by).toContain("B4321");
    expect([on.headCut?.takeSha256, on.headCut?.from, on.headCut?.riseSeconds, on.headCut?.removedSeconds, on.headCut?.cutSeconds, on.headCut?.padSeconds, on.headCut?.seconds]).toEqual([HEAD_CUT[ID].sha256, 0.215, 0.002, 0.215, 0.265, 0.215, 0.48]);
    expect(on.headCut?.checks.every((l) => l.startsWith("PASS"))).toBe(true);
    expect([on.seconds, on.sounding.start, on.sounding.end]).toEqual([0.48, 0, 0.13]);
    const mine = decode(join(ctx.root, e.source));
    const tree = decode(join(root, on.source));
    expect(tree.chans[0].length).toBe(mine.chans[0].length);
    for (let c = 0; c < 2; c++) for (let k = 0; k < mine.chans[0].length; k++) if (tree.chans[c][k] !== mine.chans[c][k]) throw new Error(`channel ${c}, sample ${k}: the piece on the tree is not the cut the ship step makes`);
    // The row's record names the cut, its two numbers and both rulings, and says what went out with the head is UNKNOWN.
    const record = readFileSync(join(root, "audio/records/table.fingertap.md"), "utf8");
    for (const w of [HEAD_CUT_FLAG, "B4321", "B4338", "from 0.2150 s to its end", "over the first 0.002 s", "0.215 s of digital silence", "what it was stays UNKNOWN"]) expect(record).toContain(w);
    // The take as bought is kept, its bytes those the ruling was made on (the first row reads them).
    expect(existsSync(TAKE)).toBe(true);
  }, FFMPEG_MS);

  it("with no row of the table for it, a take ships whole as before: the table is the one way a head is cut", () => {
    const ctx = treeOf("whole", TAKE, {});
    const got = shipSound(ROW, ctx) as Shipped;
    expect(got.entries.length).toBe(1);
    expect(got.entries[0].headCut).toBeUndefined();
    expect([got.entries[0].seconds, got.entries[0].sounding.start]).toEqual([0.48, 0]);
    expect(got.lines.join("\n")).toContain("the whole take");
  }, FFMPEG_MS);
});
