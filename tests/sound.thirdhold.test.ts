// THE THIRD TAKE OF rocket.launch SHIPS AS A CUT (the lead's B3654 B, Dec 8, 2026): "If the sum's true peak is at or
// under the rule's line, SHIP on this word: the hold's name out, the cut in as the row's piece with its record saying
// it is a cut and how, the expected-fail mark off ... No fourth take."
// Before it (the lead's B3628): the take was held, because its pass of "one sound, no hole" rested on one sliver of
// 0.01 s. Since the rule of B3641 (1) (a sliver bounds no silence) the take as it was bought FAILS that check
// (tests/sound.slivers). What ships is not the take: it is the take with 0.580 s of its own silence taken out, made
// by the ship step from the kept take at no call (pipeline/sound/lib/thirdhold.mjs). These rows hold that no take is
// held any more, how the cut is made, that the ship step ships the cut and says it is a cut and how, that a take of
// other bytes is not cut, and what the tree's list and ledger say. Nobody in the build can hear: how the cut sounds
// is UNKNOWN.
import { afterAll, describe, expect, it } from "vitest";
import { copyFileSync, existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error plain .mjs modules, no types
import { THIRD_HELD, thirdHold, THIRD_CUT, THIRD_CUT_FLAG, thirdCut, makeThirdCut } from "../pipeline/sound/lib/thirdhold.mjs";
// @ts-expect-error plain .mjs modules, no types
import { shipSound, setsOf } from "../pipeline/sound/lib/ship.mjs";
// @ts-expect-error plain .mjs modules, no types
import { decode } from "../pipeline/sound/lib/files.mjs";
// @ts-expect-error plain .mjs modules, no types
import { readLedger } from "../pipeline/sound/lib/ledger.mjs";
// @ts-expect-error plain .mjs modules, no types
import { unitState } from "../pipeline/sound/lib/plan.mjs";
// @ts-expect-error plain .mjs modules, no types
import { heldCostsOf } from "../tools/lib/samplers.mjs";
// @ts-expect-error plain JavaScript helper shared with the tools
import { checkOne, checkSound } from "../tools/lib/audiochecks.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const config = JSON.parse(readFileSync(join(root, "config/showcase.json"), "utf8"));
const format = JSON.parse(readFileSync(join(root, "audio/FORMAT.json"), "utf8"));
const ID = "rocket.launch";
const FILE = "rocket.launch.take1.third.wav";
const TAKE = join(root, "audio/sfx/source", FILE);
const ROW = { id: ID, kind: "one", group: "shop", takes: 2, keep: 1, seconds: 3 };
/** As tests/sound.ship has it: the limit of a row that runs ffmpeg, 30 s and not the runner's 5 s. */
const FFMPEG_MS = 30_000;
const scratch = mkdtempSync(join(tmpdir(), "vr-poker-thirdcut-"));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

/** A tree of the test's own with the row's kept files: the real third take, or `third` in its place. */
const treeOf = (name: string, third: string | null) => {
  const dir = join(scratch, name);
  const sourceDir = join(dir, "audio/sfx/source");
  mkdirSync(sourceDir, { recursive: true });
  // The files of the takes that failed hold nothing: a step that went on to decode one would throw.
  for (const f of ["rocket.launch.take1.wav", "rocket.launch.take1.remake.wav", "rocket.launch.take2.wav", "rocket.launch.take2.remake.wav"]) writeFileSync(join(sourceDir, f), "");
  if (third) copyFileSync(third, join(sourceDir, FILE));
  return { root: dir, sourceDir, cutsDir: join(dir, "audio/voice/cuts"), shipDir: join(dir, "public/audio"), sets: setsOf(format), checks: config.elevenlabs.checks, truePeakMaxDb: config.mix.truePeakMaxDb, workDir: join(dir, "out/work"), state: (_id: string, take: number) => (take === 1 ? "bought" : "failed") };
};
type Shipped = { entries: { id: string; row: string; take: number; seconds: number; take_file: string; source: string; listenFirst?: string[]; thirdCut?: { takeSha256: string; out: { from: number; to: number }; fadeSeconds: number; removedSeconds: number; padSeconds: number; cutSeconds: number; checks: string[] }; files: Record<string, { file: string; seconds: number; peakDb: number }> }[]; notShipped: { row: string; take: number; why: string }[]; lines: string[] };

describe("the third take of rocket.launch ships as a cut (B3654 B)", () => {
  it("no take is held any more: the hold's name is out, and the cut names the row, its take, its file, the take's bytes and the lead's ruling", () => {
    expect(Object.keys(THIRD_HELD)).toEqual([]);
    expect(thirdHold(ID, 1, join("x", FILE))).toBeNull();
    expect(Object.keys(THIRD_CUT)).toEqual([ID]);
    const c = thirdCut(ID, 1, join("x", FILE));
    expect(c.rule).toContain("B3654");
    expect(c.file).toBe(FILE);
    expect(c.sha256).toBe("8d718036776d0eb15ad1d2d1cb6c46acf87e55ffae55f5beee81dc4341645c0a");
    expect([c.out.from, c.out.to, c.fadeSeconds, c.padToSeconds]).toEqual([1.675, 2.255, 0.05, 3]);
    expect(thirdCut(ID, 2, join("x", "rocket.launch.take2.third.wav"))).toBeNull();
    expect(thirdCut(ID, 1, join("x", "rocket.launch.take1.remake.wav"))).toBeNull();
    expect(thirdCut("tape.load", 1, join("x", "tape.load.take1.third.wav"))).toBeNull();
  });

  it("the cut, on a take made by arithmetic: the samples before and after the stretch as they were, a straight fade of 0.05 s each side of the join, then silence to 3 s", () => {
    const rate = 48000;
    const n = 3 * rate;
    // Every sample is its own place in the take, so the cut says where each of its samples came from.
    const ramp = Float32Array.from({ length: n }, (_, i) => (i + 1) / n);
    const def = THIRD_CUT[ID];
    const m = makeThirdCut([ramp, ramp], rate, def);
    const a = Math.round(1.675 * rate);
    const b = Math.round(2.255 * rate);
    const f = Math.round(0.05 * rate);
    expect([m.chans.length, m.chans[0].length, m.seconds, m.cutSeconds]).toEqual([2, n, 3, 2.42]);
    expect(m.removedSeconds).toBeCloseTo(0.58, 9);
    expect(m.padSeconds).toBeCloseTo(0.58, 9);
    const x = m.chans[0];
    // Before the fade down: the take's own samples.
    expect(x[0]).toBe(ramp[0]);
    expect(x[a - f - 1]).toBe(ramp[a - f - 1]);
    // The fade down: whole at its first sample, half way at its middle, and the fade up starts from nothing.
    expect(x[a - f]).toBe(ramp[a - f]);
    expect(x[a - f / 2]).toBeCloseTo(ramp[a - f / 2] * 0.5, 6);
    expect(x[a - 1]).toBeCloseTo(ramp[a - 1] / f, 6);
    expect(x[a]).toBe(0);
    expect(x[a + f / 2]).toBeCloseTo(ramp[b + f / 2] * 0.5, 6);
    // After the fade up: the take's samples from 2.255 s on, to the take's last sample.
    expect(x[a + f]).toBe(ramp[b + f]);
    expect(x[a + (n - b) - 1]).toBe(ramp[n - 1]);
    // Then nothing: every sample 0 to the end.
    expect(x.subarray(a + (n - b)).every((v: number) => v === 0)).toBe(true);
    // The take's own channels are not written to.
    expect(ramp[a - 1]).toBe(Math.fround(a / n)); // the take is 32-bit: the number as the take holds it
  });

  it("the take as it was bought fails \"one sound, no hole\" as the check stands, and the cut made from it passes every check of the kit", () => {
    const d = decode(TAKE);
    expect(checkOne(d.mono, d.rate, config.elevenlabs.checks)[0].pass).toBe(false);
    const m = makeThirdCut(d.chans, d.rate, THIRD_CUT[ID]);
    const mono = Float32Array.from(m.chans[0], (v: number, i: number) => (v + m.chans[1][i]) / 2);
    const kit = checkSound(mono, d.rate, ROW, config.elevenlabs.checks) as { name: string; pass: boolean; detail: string }[];
    expect(kit.filter((l) => !l.pass)).toEqual([]);
    const one = kit.find((l) => l.name === "one sound, no hole")!;
    expect(one.detail).toContain("the longest silence between two that count is 0.430 s");
  }, FFMPEG_MS);

  it("the ship step ships the cut as the row's piece, and its entry and its lines say it is a cut and how; the take's file is not changed", () => {
    const ctx = treeOf("cut", TAKE);
    const before = readFileSync(join(ctx.sourceDir, FILE));
    const got = shipSound(ROW, ctx) as Shipped;
    expect(got.entries.length).toBe(1);
    const e = got.entries[0];
    expect([e.id, e.row, e.take, e.seconds, e.take_file]).toEqual(["rocket.launch.1", ID, 1, 3, FILE]);
    expect(e.listenFirst?.[0].startsWith(THIRD_CUT_FLAG)).toBe(true);
    for (const w of ["B3654", `\`${FILE}\``, "from 0 to 1.675 s", "from 2.255 s to its end", "the 0.580 s between", "over the 0.05 s before the join", "0.580 s of digital silence", "no fourth buy", "How the cut sounds is UNKNOWN"]) expect(e.listenFirst?.[0]).toContain(w);
    expect(e.thirdCut?.takeSha256).toBe(THIRD_CUT[ID].sha256);
    expect([e.thirdCut?.out.from, e.thirdCut?.out.to, e.thirdCut?.fadeSeconds, e.thirdCut?.removedSeconds, e.thirdCut?.padSeconds, e.thirdCut?.cutSeconds]).toEqual([1.675, 2.255, 0.05, 0.58, 0.58, 2.42]);
    expect(e.thirdCut?.checks.every((l) => l.startsWith("PASS"))).toBe(true);
    // Both sets hold a file of the row's 3 s, at or under the kit's true peak.
    for (const set of ctx.sets as { name: string; ext: string }[]) {
      expect(existsSync(join(ctx.shipDir, set.name, "sfx", `rocket.launch.1.${set.ext}`))).toBe(true);
      expect(Math.abs(e.files[set.name].seconds - 3)).toBeLessThan(0.06);
      expect(e.files[set.name].peakDb).toBeLessThanOrEqual(config.mix.truePeakMaxDb);
    }
    // The lossless cut that both sets are encoded from stays; it is 3 s and silent after 2.42 s.
    const own = decode(join(ctx.root, e.source));
    expect(own.seconds).toBe(3);
    expect(own.mono.subarray(Math.round(2.42 * own.rate)).every((v: number) => v === 0)).toBe(true);
    const words = got.lines.join("\n");
    expect(words).toContain("A CUT, not the take as it was bought");
    expect(words).not.toContain("the whole take");
    // Take 2 failed twice and ships nothing, as before.
    expect(got.notShipped.map((n) => n.take)).toEqual([2]);
    expect(readFileSync(join(ctx.sourceDir, FILE)).equals(before)).toBe(true);
  }, FFMPEG_MS);

  it("a kept file of other bytes than the take the ruling was made on is not cut and ships nothing", () => {
    // The take with its last sample's low byte turned: it decodes, it is under the take's name, and it is not the take.
    const ctx = treeOf("other", TAKE);
    const bytes = readFileSync(join(ctx.sourceDir, FILE));
    bytes[bytes.length - 2] ^= 1;
    writeFileSync(join(ctx.sourceDir, FILE), bytes);
    const got = shipSound(ROW, ctx) as Shipped;
    expect(got.entries).toEqual([]);
    expect(got.notShipped.map((n) => n.take)).toEqual([1, 2]);
    expect(got.notShipped[0].why).toContain("other bytes");
    expect(got.notShipped[0].why).toContain("ships nothing");
  }, FFMPEG_MS);

  it("on the tree: the ledger reads the third take as passed, the game's list holds the row's one piece and says it is a cut, and take 2 stays not shipped", () => {
    const rows = readLedger(join(root, "audio/LEDGER.csv"));
    expect(unitState(rows, ID, "sound", 1, 1).state).toBe("bought");
    const list = JSON.parse(readFileSync(join(root, "public/audio/manifest.json"), "utf8")) as { items: Record<string, { pieces: { file: string; seconds: number; id: string }[] }>; notShipped: { row: string; take: number; why: string }[]; record: { sfx: { id: string; row: string; take_file: string; listenFirst?: string[]; thirdCut?: object }[] } };
    expect(list.items[ID].pieces.map((p) => [p.id, p.file, p.seconds])).toEqual([["rocket.launch.1", "sfx/rocket.launch.1", 3]]);
    const mine = list.record.sfx.filter((e) => e.row === ID);
    expect(mine.map((e) => e.take_file)).toEqual([FILE]);
    expect(mine[0].listenFirst?.[0].startsWith(THIRD_CUT_FLAG)).toBe(true);
    expect(mine[0].thirdCut).toBeDefined();
    expect(list.notShipped.filter((n) => n.row === ID).map((n) => n.take)).toEqual([2]);
    for (const set of ["opus/sfx/rocket.launch.1.ogg", "mp3/sfx/rocket.launch.1.mp3"]) expect(existsSync(join(root, "public/audio", set))).toBe(true);
    const record = readFileSync(join(root, "audio/records/rocket.launch.md"), "utf8");
    expect(record).toContain("A CUT, not the take as it was bought");
  });

  it("the ledger's count of the row is what it was: five calls, 165 credits, one of them the third take; no call was made for the cut", () => {
    const text = readFileSync(join(root, "audio/LEDGER.csv"), "utf8");
    const c = heldCostsOf(text, [ID]).get(ID);
    expect([c.calls, c.takes, c.remakes, c.thirds, c.failed]).toEqual([5, 2, 2, 1, 4]);
    expect(c.creditsCharged).toBe(165);
  });
});
