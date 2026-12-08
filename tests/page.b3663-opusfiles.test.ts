// B3663 (2): the built folder keeps each sound of the opus set as a single file under audio/opus/, beside
// the packs that hold the same sounds. The page before the packs (the folder now served) asks for every sound
// singly by that path; a visitor who has it open across a publish must find them.
// (MEASURED Dec 8, 2026, 6:31 to 6:36 AM MT: that page made 199 asks under audio/opus/ in one seated run;
// the folder built from 0b82d322 holds 0 files there, its 936 .ogg being inside packs/audio-*.bin only.)
//
// THE BAR. Written Dec 8, 2026, 6:58 AM MT, before any mend to tools/pack-assets.mjs; it does not move afterwards.
//   After the build's packing step has run over a folder, every audio/opus/**/*.ogg that was in the folder
//   still stands at its own path with the bytes it had, and the pack named for it in the audio index holds
//   those same bytes at its offset and length. 0 missing, 0 changed; the count is printed.
//
// THE SECOND BAR (B3687 (2): every group the page before the packs asks for is kept the same way). Written
// Dec 8, 2026, 7:04 AM MT, before the mend for it; it does not move afterwards.
//   After the packing step, every faces/*.json (faces/index.json among them) and every audio/opus/**/*.json
//   that was in the folder still stands at its own path with the bytes it had, and the packs hold what they
//   held before this bar: packs/faces.*.json the index, the first night's rows and the sidecars,
//   packs/faces-later.*.json the later rows. 0 missing, 0 changed; the count is printed.
//   (MEASURED 7:02 to 7:03 AM MT, outside the repo: the served folder's code, one cold load on rough against
//   a folder built with the first bar's mend alone: 217 answers, 3 of them 404, all three /faces/index.json.)
import { mkdtempSync, mkdirSync, existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
// @ts-expect-error ESM tool without .d.ts
import { packDistAssets } from "../tools/pack-assets.mjs";

describe("B3663 (2): the packing step leaves each audio/opus/**/*.ogg in place as a single file, beside its pack", () => {
  it("every .ogg stands at its path with its bytes, and its pack holds the same bytes", () => {
    const dir = mkdtempSync(join(tmpdir(), "vrp-b3663-opus-"));
    try {
      for (const d of ["sfx", "voice", "music"]) mkdirSync(join(dir, "audio/opus", d), { recursive: true });
      writeFileSync(join(dir, "index.html"), "<html><head></head><body></body></html>");
      writeFileSync(join(dir, "audio/manifest.json"), JSON.stringify({ items: { "radio.one": { kind: "music", firstLoad: false, pieces: [{ file: "music/track1" }] } } }));
      const given: Record<string, Buffer> = {
        "audio/opus/decode-test.ogg": Buffer.alloc(100, 1),
        "audio/opus/sfx/bed.room_tone.1.ogg": Buffer.alloc(200, 2),
        "audio/opus/sfx/chip.toss.1.ogg": Buffer.alloc(150, 3),
        "audio/opus/voice/A1.01.ogg": Buffer.alloc(120, 4),
        "audio/opus/voice/E1.01.ogg": Buffer.alloc(130, 5),
        "audio/opus/voice/C1.01.ogg": Buffer.alloc(120, 6),
        "audio/opus/voice/G1.01.ogg": Buffer.alloc(120, 7),
        "audio/opus/music/track1.ogg": Buffer.alloc(5000, 8),
      };
      for (const [rel, bytes] of Object.entries(given)) writeFileSync(join(dir, rel), bytes);

      const res = packDistAssets({ distDir: dir, commitSha: "testcommit" });
      const idx = JSON.parse(readFileSync(join(dir, res.audioIndexRel!), "utf8")) as { packs: string[]; entries: Record<string, [number, number, number]> };

      const missing: string[] = [];
      const changed: string[] = [];
      const notInPack: string[] = [];
      for (const [rel, bytes] of Object.entries(given)) {
        if (!existsSync(join(dir, rel))) missing.push(rel);
        else if (!readFileSync(join(dir, rel)).equals(bytes)) changed.push(rel);
        const entry = idx.entries[rel];
        if (!entry) {
          notInPack.push(rel);
          continue;
        }
        const [pack, offset, length] = entry;
        if (!readFileSync(join(dir, idx.packs[pack])).subarray(offset, offset + length).equals(bytes)) notInPack.push(rel);
      }
      console.info(`B3663 (2): ${Object.keys(given).length} .ogg given; single files missing after the packing step: ${missing.length}; changed: ${changed.length}; not in a pack with the same bytes: ${notInPack.length}`);
      expect(notInPack, "a sound is not in its pack with its bytes").toEqual([]);
      expect(changed, "a single file's bytes changed").toEqual([]);
      expect(missing, "a single file is gone after the packing step").toEqual([]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("every faces/*.json and audio/opus/**/*.json stands at its path with its bytes, and the packs hold their rows", () => {
    const dir = mkdtempSync(join(tmpdir(), "vrp-b3663-faces-"));
    try {
      mkdirSync(join(dir, "faces"), { recursive: true });
      mkdirSync(join(dir, "audio/opus/voice"), { recursive: true });
      writeFileSync(join(dir, "index.html"), "<html><head></head><body></body></html>");
      writeFileSync(join(dir, "audio/manifest.json"), JSON.stringify({ items: {} }));
      writeFileSync(join(dir, "audio/opus/voice/A1.01.ogg"), Buffer.alloc(120, 4));
      const given: Record<string, Buffer> = {
        "faces/index.json": Buffer.from(JSON.stringify({ rows: ["A1.01", "G1.01"] })),
        "faces/A1.01.json": Buffer.from(JSON.stringify({ id: "A1.01", made: "then", frames: [1, 2, 3] }, null, 1)),
        "faces/G1.01.json": Buffer.from(JSON.stringify({ id: "G1.01", made: "then", frames: [4, 5] }, null, 1)),
        "audio/opus/voice/A1.01.json": Buffer.from(JSON.stringify({ bursts: [[0, 1]], level30: [0.1, 0.2], seconds: 1.5, note: "kept" }, null, 1)),
      };
      for (const [rel, bytes] of Object.entries(given)) writeFileSync(join(dir, rel), bytes);

      const res = packDistAssets({ distDir: dir, commitSha: "testcommit" });
      const manifest = JSON.parse(readFileSync(join(dir, "packs/manifest.json"), "utf8")) as { faces: string; facesLater: string };
      const first = JSON.parse(readFileSync(join(dir, manifest.faces), "utf8")) as { index: unknown; rows: Record<string, unknown>; sidecars: Record<string, unknown> };
      const later = JSON.parse(readFileSync(join(dir, manifest.facesLater), "utf8")) as { rows: Record<string, unknown> };

      const missing = Object.keys(given).filter((rel) => !existsSync(join(dir, rel)));
      const changed = Object.entries(given).filter(([rel, bytes]) => existsSync(join(dir, rel)) && !readFileSync(join(dir, rel)).equals(bytes)).map(([rel]) => rel);
      console.info(`B3687 (2): ${Object.keys(given).length} .json given (faces/ and audio/opus/); single files missing after the packing step: ${missing.length}; changed: ${changed.length}`);
      expect(res.audioIndexRel, "the audio index is written").toBeTruthy();
      expect(first.index).toEqual({ rows: ["A1.01", "G1.01"] });
      expect(Object.keys(first.rows)).toEqual(["A1.01"]);
      expect(Object.keys(later.rows)).toEqual(["G1.01"]);
      expect(Object.keys(first.sidecars)).toEqual(["audio/opus/voice/A1.01.json"]);
      expect(changed, "a single file's bytes changed").toEqual([]);
      expect(missing, "a single file is gone after the packing step").toEqual([]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
