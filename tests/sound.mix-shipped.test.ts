// THE MIX FROM THE SHIPPED FILES (the lead's B2933 (3), Dec 7, 2026, 4:03 PM MT): "the clip tool mixes the source
// wav and the page plays the shipped file, up to 3.03 dB apart in true peak ... A Test Talk is what Brandon hears
// of the game, so it must be mixed from what the page plays. A row first, seen failing: on a road "b" the mixer's
// input for a row is the shipped opus file as decoded, its sample peak within 0.1 dB of the list's, for C6.09,
// H2.07, D3.23, D2.r04 and H2.05. ... Road "a" stays for comparison."
// tools/mix.mjs already calls a sound's own way to its source road "a" and road "b" (the lead, Dec 2, 2026), so
// in the mix's record the lead's two roads are `mixedFrom`: "the shipped files" (his "b": --shipped, every row
// read from the list's shipped file of the first set that has it, the file the page fetches) and "the source
// files" (his "a": as before, music alone from the shipped file by Decision B64).
// Nobody in the build can hear: these are numbers read off the files.
import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error plain JavaScript helper command
import { MIXED_FROM, mixerInputOf, mixTake, readManifest } from "../tools/mix.mjs";
// @ts-expect-error plain JavaScript helper command
import { RATE } from "../tools/lib/mixer.mjs";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const cfg = JSON.parse(readFileSync(join(repo, "config", "showcase.json"), "utf8"));
const manifest = readManifest(repo);
/** The lead's five rows. */
const ROWS = ["C6.09", "H2.07", "D3.23", "D2.r04", "H2.05"];
/** The lead's bound: the input's sample peak against the list's, in dB. */
const WITHIN_DB = 0.1;
const peakDb = (x: Float32Array) => {
  let m = 0;
  for (let i = 0; i < x.length; i++) m = Math.max(m, Math.abs(x[i]));
  return 20 * Math.log10(m);
};
const lineRow = (id: string) => ({ tick: 0, action: "play", id, kind: "line", at: [0.66, 1.2, 0], source: "Donnie.mouth", gain: 1, take: 0, rate: 1, loop: false, key: null, offsetTicks: 0, fadeTicks: 0 });
const shown = (file: string) => file.replace(/\\/g, "/");

describe("the mix from the shipped files (B2933 (3))", () => {
  it("names its two roads", () => {
    expect(MIXED_FROM).toEqual({ shipped: "the shipped files", source: "the source files" });
  });

  it.each(ROWS)("%s: with --shipped the mixer's input is the shipped opus file as decoded, its sample peak within 0.1 dB of the list's", (id) => {
    const listed = manifest.items[id].pieces[0];
    const input = mixerInputOf(lineRow(id), cfg, { base: repo, manifest, shipped: true });
    expect(input).not.toBeNull();
    expect(shown(input.file)).toBe(shown(join(repo, "public", "audio", "opus", `voice/${id}.ogg`)));
    expect(input.by).toBe("the list's shipped file");
    expect(input.road.road).toBe("shipped");
    const apart = peakDb(input.samples) - listed.peakDb;
    console.log(`B2933 (3), MEASURED: ${id} shipped opus as decoded: sample peak ${peakDb(input.samples).toFixed(3)} dB, the list's ${listed.peakDb} dB, apart ${apart.toFixed(3)} dB; ${(input.samples.length / RATE).toFixed(3)} s (the list's ${listed.seconds} s)`);
    expect(Math.abs(apart)).toBeLessThanOrEqual(WITHIN_DB);
    expect(Math.abs(input.samples.length / RATE - listed.seconds)).toBeLessThanOrEqual(0.03);
  });

  it.each(ROWS)("%s: without --shipped the input is the list's source, as it was (the first road stays)", (id) => {
    const listed = manifest.items[id].pieces[0];
    const input = mixerInputOf(lineRow(id), cfg, { base: repo, manifest });
    expect(shown(input.file)).toBe(shown(join(repo, listed.source)));
    expect(input.by).toBe("the list's source");
    expect(input.road.road).toBe("a");
  });

  it("a mix of a take says which files it was mixed from, and each sound's record names the file", () => {
    const id = "C6.09";
    const ticks = Math.ceil(manifest.items[id].pieces[0].seconds * 60) + 6;
    const take = { format: "vr-poker-take", clock: { tickHz: 60 }, ticks, events: [lineRow(id)] };
    const b = mixTake(take, cfg, { base: repo, shipped: true });
    const a = mixTake(take, cfg, { base: repo });
    expect(b.mixedFrom).toBe(MIXED_FROM.shipped);
    expect(a.mixedFrom).toBe(MIXED_FROM.source);
    const key = `line|${id}|0`;
    expect(b.used[key].file).toMatch(/public\/audio\/opus\/voice\/C6\.09\.ogg$/);
    expect(b.used[key].road).toBe("shipped");
    expect(a.used[key].file).toMatch(/audio\/voice\/cuts\/C6\.09\.wav$/);
    expect(a.used[key].road).toBe("a");
    expect(b.stats.played).toBe(1);
    expect(b.left.length).toBe(a.left.length);
  });

  it("a loop from the shipped files is the list's stretch of the file, the one the page loops (bed.room_tone)", () => {
    const piece = manifest.items["bed.room_tone"].pieces[0];
    const row = { tick: 0, action: "play", id: "bed.room_tone", kind: "sound", at: null, source: "room", gain: 0.5, take: 0, rate: 1, loop: true, key: "bed.room_tone", offsetTicks: 0, fadeTicks: 30 };
    const b = mixerInputOf(row, cfg, { base: repo, manifest, shipped: true });
    expect(b.by).toBe("the list's shipped file");
    expect(b.samples.length).toBe(Math.round((piece.loop.end - piece.loop.start) * RATE));
    const a = mixerInputOf(row, cfg, { base: repo, manifest });
    expect(a.by).toBe("the list's source");
    expect(Math.abs(a.samples.length - b.samples.length)).toBeLessThanOrEqual(0.03 * RATE);
  });

  it("a piece of music is read from the shipped file on both roads (Decision B64)", () => {
    const id = cfg.music.radio[0].id;
    const row = { tick: 0, action: "play", id, kind: "music", at: null, source: "radio", gain: 1, take: 0, rate: 1, loop: false, key: "radio", offsetTicks: 0, fadeTicks: 0 };
    const a = mixerInputOf(row, cfg, { base: repo, manifest });
    const b = mixerInputOf(row, cfg, { base: repo, manifest, shipped: true });
    expect(a.by).toBe("the list's shipped file");
    expect(b.file).toBe(a.file);
  });

  // A FAULT of the ninth owner's, named to the lead Dec 7, 2026: the levels' count with --shipped mixed
  // from the shipped files but its record's "file" block still measured the source wav. Mended: the block measures
  // the file the mix read, and names it.
  it("the levels' count measures, in its record's file block, the file the mix read (D2.r04, both roads)", () => {
    const dir = mkdtempSync(join(tmpdir(), "sound-count-shipped-"));
    try {
      const run = (name: string, more: string[]) => {
        const out = join(dir, name);
        execFileSync(process.execPath, [join(repo, "pipeline/sound/reports/levels/count.mjs"), out, "--only", "D2.r04", ...more], { cwd: repo, stdio: "ignore" });
        return JSON.parse(readFileSync(out, "utf8").trim());
      };
      const listed = manifest.items["D2.r04"].pieces[0].peakDb;
      const b = run("b.jsonl", ["--shipped"]);
      expect(b.failed).toBeUndefined();
      expect(b.mixedFrom).toBe(MIXED_FROM.shipped);
      expect(b.file.measuredOn).toBe("public/audio/opus/voice/D2.r04.ogg");
      expect(Math.abs(b.file.samplePeakDbMeasured - listed)).toBeLessThanOrEqual(WITHIN_DB);
      expect(b.stages.fileTruePeakDb).toBe(b.file.truePeakDbMeasured);
      const a = run("a.jsonl", []);
      expect(a.failed).toBeUndefined();
      expect(a.mixedFrom).toBe(MIXED_FROM.source);
      expect(a.file.measuredOn).toBe("audio/voice/cuts/D2.r04.wav");
      expect(a.file.source).toBe("audio/voice/cuts/D2.r04.wav");
      // The two files are not the same samples: the source's peak is more than the bound from the list's here.
      expect(Math.abs(a.file.samplePeakDbMeasured - listed)).toBeGreaterThan(WITHIN_DB);
      // The take is the same take on both roads: its length is the source file's.
      expect(b.ticks).toBe(a.ticks);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
