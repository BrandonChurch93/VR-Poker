// The music that ships (pipeline/sound/lib/music.mjs; kit/12-SOUND.md, section 7) and the voice rows held by
// their peak (Decision B50; pipeline/sound/lib/ship.mjs). No call is made by any of this.
import { describe, expect, it } from "vitest";
import { existsSync, mkdtempSync, readFileSync, readdirSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error a plain module with no types
import { musicPieces, creditLine, matchGain, shipMusic } from "../pipeline/sound/lib/music.mjs";
// @ts-expect-error a plain module with no types
import { voiceGain, peakFlags, listenFirstOf, gameManifest, megabytes, setsOf, VOICE_PEAK, VOICE_ORDER, LISTEN_ORDER, PEAK_HOLD_FLAG_DB, TIMING_LATE } from "../pipeline/sound/lib/ship.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const config = JSON.parse(readFileSync(join(root, "config/showcase.json"), "utf8"));
const list = JSON.parse(readFileSync(join(root, "public/audio/manifest.json"), "utf8"));
const sha = (file: string) => createHash("sha256").update(readFileSync(file)).digest("hex");
const mix = { voiceLufs: -19, truePeakMaxDb: -1 };

describe("the pieces of music and their credit lines", () => {
  it("are the radio's pieces in the config's order, then the tape", () => {
    const pieces = musicPieces(config);
    expect(pieces.map((p: { id: string }) => p.id)).toEqual([...config.music.radio.map((p: { id: string }) => p.id), config.music.tape.id]);
    expect(pieces.map((p: { use: string }) => p.use)).toEqual([...config.music.radio.map(() => "radio"), "tape"]);
  });

  it("writes a credit line by music.creditPattern, with the title in its place", () => {
    const line = creditLine(config, "Nile's Blues");
    expect(line).toBe(config.music.creditPattern.replace("<Title>", "Nile's Blues"));
    expect(line).not.toMatch(/<Title>/);
  });
});

describe("the gain that brings a piece to music.matchLufs", () => {
  it("turns a loud piece down and a quiet one up, to the number itself", () => {
    expect(matchGain({ lufs: -10.2, truePeak: 0.3, matchLufs: -18, truePeakMaxDb: -1 })).toEqual({ gainDb: -7.8, peakAfter: -7.5, overPeak: false });
    expect(matchGain({ lufs: -18.1, truePeak: -2.1, matchLufs: -18, truePeakMaxDb: -1 }).gainDb).toBe(0.1);
  });

  it("names a piece that would go over the true peak limit, and does not turn it down", () => {
    const g = matchGain({ lufs: -24, truePeak: -3, matchLufs: -18, truePeakMaxDb: -1 });
    expect(g.gainDb).toBe(6);
    expect(g.overPeak).toBe(true);
  });
});

describe("the music in the list that ships (public/audio/manifest.json)", () => {
  const pieces = musicPieces(config);
  const items = Object.entries(list.items as Record<string, { kind: string; pieces: { file: string; seconds: number; lufs: number; measure?: string; peakDb: number; loop: unknown }[]; credit: string; title: string; firstLoad: boolean }>).filter(([, x]) => x.kind === "music");

  it("holds one item of kind music for each piece of the config, and no other", () => {
    expect(items.map(([id]) => id).sort()).toEqual(pieces.map((p: { id: string }) => p.id).sort());
  });

  it("was made from the files whose hashes the config holds", () => {
    for (const p of pieces) expect([p.id, sha(join(root, config.music.sourceDir, p.file))]).toEqual([p.id, p.sha256]);
    for (const e of list.record.music) expect(e.sourceSha256).toBe(pieces.find((p: { id: string }) => p.id === e.id).sha256);
  });

  it("gives each its id, seconds, lufs, peakDb and its credit line, and keeps it out of the first load", () => {
    for (const [id, item] of items) {
      const p = pieces.find((x: { id: string }) => x.id === id);
      expect(item.pieces.length).toBe(1);
      expect(Math.abs(item.pieces[0].seconds - p.seconds)).toBeLessThanOrEqual(1);
      // Decision B64: the list's lufs is the mix's own reading of the shipped file (one channel), with its measure.
      // The match to music.matchLufs is checked on the record's two-channel reading, in the next test.
      const first = Object.keys(list.record.sets)[0];
      const rec = list.record.music.find((e: { id: string }) => e.id === id).files[first];
      expect(item.pieces[0].lufs).toBe(rec.lufs);
      expect(item.pieces[0].measure).toBe("integrated, gated (BS.1770)");
      expect(item.pieces[0].lufs).toBeLessThanOrEqual(rec.twoChannelLufs);
      expect(item.pieces[0].peakDb).toBeLessThanOrEqual(config.mix.truePeakMaxDb);
      expect(item.pieces[0].loop).toBe(null);
      expect(item.credit).toBe(creditLine(config, p.title));
      expect(item.firstLoad).toBe(false);
    }
  });

  it("has every file of both sets on disk, read back, at the size the list says, none over budgets.site.largestFileMb", () => {
    for (const e of list.record.music) {
      for (const name of Object.keys(list.record.sets)) {
        const f = e.files[name];
        expect(existsSync(join(root, f.file))).toBe(true);
        expect(statSync(join(root, f.file)).size).toBe(f.bytes);
        expect(f.bytes).toBeLessThanOrEqual(config.budgets.site.largestFileMb * 1e6);
        expect(f.readBack.pass).toBe(true);
        expect(Math.abs(f.twoChannelLufs - config.music.matchLufs)).toBeLessThanOrEqual(0.5);
        expect(Math.abs(f.twoChannelLevelLufs - f.twoChannelLufs)).toBeLessThanOrEqual(0.5);
        expect(typeof f.lufs).toBe("number");
      }
    }
    for (const name of Object.keys(list.record.sets)) expect(readdirSync(join(root, "public/audio", name, "music")).length).toBe(pieces.length);
  });

  it("counts the music in the megabytes of each set, and by itself", () => {
    const mb = megabytes(list.record);
    for (const name of Object.keys(list.record.sets)) {
      const music = list.record.music.reduce((t: number, e: { files: Record<string, { bytes: number }> }) => t + e.files[name].bytes, 0);
      expect(mb[name].musicMb).toBeCloseTo(music / 1e6, 6);
      expect(mb[name].largestMb).toBeLessThanOrEqual(config.budgets.site.largestFileMb);
    }
  });

  it("is written into the game's list from the record alone", () => {
    const again = gameManifest(list.record);
    for (const [id, item] of items) expect(again.items[id]).toEqual(item);
  });
});

describe("a source that is not the config's", () => {
  it("is not shipped: a wrong hash throws and no file is written", () => {
    const shipDir = mkdtempSync(join(tmpdir(), "music-"));
    const piece = { ...musicPieces(config)[0], sha256: "0".repeat(64) };
    const sets = setsOf(JSON.parse(readFileSync(join(root, "audio/FORMAT.json"), "utf8")));
    expect(() => shipMusic(piece, { root, shipDir, sets, config })).toThrow(/the config says 0000/);
    expect(readdirSync(shipDir)).toEqual([]);
  });

  it("is not shipped: a missing file throws", () => {
    const shipDir = mkdtempSync(join(tmpdir(), "music-"));
    const piece = { ...musicPieces(config)[0], file: "No Such Piece.mp3" };
    const sets = setsOf(JSON.parse(readFileSync(join(root, "audio/FORMAT.json"), "utf8")));
    expect(() => shipMusic(piece, { root, shipDir, sets, config })).toThrow(/is missing/);
    expect(readdirSync(shipDir)).toEqual([]);
  });
});

describe("a voice row's gain in the mix (Decision B50)", () => {
  it("is the smaller of the way to mix.voiceLufs and the way to mix.truePeakMaxDb", () => {
    expect(voiceGain({ lufs: -22, peakDb: -8 }, mix)).toEqual({ gainDb: 3, by: "loudness", heldDb: 0 });
    expect(voiceGain({ lufs: -26.7, peakDb: -1.6 }, mix)).toEqual({ gainDb: 0.6, by: "peak", heldDb: 7.1 });
    expect(voiceGain({ lufs: -15, peakDb: -0.5 }, mix)).toEqual({ gainDb: -4, by: "loudness", heldDb: 0 });
  });

  it("goes by the peak alone for a file with no measured loudness, and says no amount", () => {
    expect(voiceGain({ peakDb: -4 }, mix)).toEqual({ gainDb: 3, by: "peak", heldDb: null });
  });

  it("flags a row held by more than 1 dB, and no row held by 1 dB or less", () => {
    expect(PEAK_HOLD_FLAG_DB).toBe(1);
    const row = (lufs: number, peakDb: number) => ({ files: { opus: { lufs, peakDb } } });
    expect(peakFlags(row(-26.7, -1.6), mix, "opus")[0]).toMatch(new RegExp(`^${VOICE_PEAK} \\(Decision B50\\).*7\\.1 dB under`));
    expect(peakFlags(row(-21.6, -2.6), mix, "opus")).toEqual([]); // held by 1.0
    expect(peakFlags(row(-22, -8), mix, "opus")).toEqual([]);
    expect(peakFlags({ files: {} }, mix, "opus")).toEqual([]);
  });
});

describe("the list to listen to first, with the rows held by their peak", () => {
  const head = { row: "glass.tip", id: "glass.tip.1", listenFirst: ["the remakes ship by the manager's call M30"] };
  const first = { row: "beer.cap", id: "beer.cap.1", listenFirst: ["the first take ships (M26)"] };
  const flagged = { row: "cards.deal", id: "cards.deal.1", listenFirst: ["a piece far from the others of its row"] };
  const held = { id: "C6.21", piece: "peanut", listenFirst: [`${VOICE_PEAK} (Decision B50): a test`, `${TIMING_LATE} (Decision B48): a test`] };
  const late = { id: "D1.02", piece: "debt", listenFirst: [`${TIMING_LATE} (Decision B48): a test`] };
  const out = listenFirstOf({ sfx: [flagged, first, head], voice: [late, held], notShipped: [] });

  it("puts them behind the head of Decision B43 and before every other row", () => {
    expect(out.map((x: { row: string }) => x.row)).toEqual(["glass.tip", "beer.cap", "C6.21", "cards.deal", "D1.02"]);
    expect(out[2].order).toBe(VOICE_ORDER[4]);
    expect(out[0].order).toBe(LISTEN_ORDER[0]);
    expect(out[1].order).toBe(LISTEN_ORDER[1]);
  });

  it("lists such a row once, with all its reasons", () => {
    expect(out.filter((x: { row: string }) => x.row === "C6.21").length).toBe(1);
    expect(out[2].why.length).toBe(2);
  });

  it("stands so in the list that ships: every voice row held by more than 1 dB, by the list's own numbers", () => {
    const want = Object.entries(list.items as Record<string, { kind: string; pieces: { lufs?: number; peakDb: number }[] }>)
      .filter(([, x]) => x.kind === "line")
      .filter(([, x]) => {
        const g = voiceGain(x.pieces[0], config.mix);
        return g.by === "peak" && g.heldDb !== null && g.heldDb > PEAK_HOLD_FLAG_DB;
      })
      .map(([id]) => id)
      .sort();
    const got = list.listenFirst.filter((x: { order: string }) => x.order === VOICE_ORDER[4]).map((x: { row: string }) => x.row).sort();
    expect(got).toEqual(want);
    const at = list.listenFirst.findIndex((x: { order: string }) => x.order === VOICE_ORDER[4]);
    if (got.length) expect(list.listenFirst.slice(0, at).every((x: { order: string }) => x.order === LISTEN_ORDER[0] || x.order === LISTEN_ORDER[1])).toBe(true);
  });
});
