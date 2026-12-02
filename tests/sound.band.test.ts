// The manager's call M39 (Dec 2, 2026, 6:44 AM MT): "a piece that plays through a band is levelled by its loudness
// after that band." The list carries `lufsAfterBand` on every piece that plays through a band, measured at ship
// on the shipped file. No call; the list, the shipped files and a file made here are read.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
// @ts-expect-error a plain module of the pipeline
import { bandOf, bandLevelFaults, levelAfterBand, listLevels, afterBandLines } from "../pipeline/sound/lib/ship.mjs";
// @ts-expect-error a plain module of the pipeline
import { wavHeader } from "../pipeline/sound/lib/files.mjs";
// @ts-expect-error a plain module of the tools
import { levelLufs, narrowBand, lufsAfterBand, RATE } from "../tools/lib/mixer.mjs";
// @ts-expect-error a plain module of the tools
import { speakerBand } from "../tools/mix.mjs";
// @ts-expect-error a plain module of the tools
import { decode as mixDecode } from "../tools/lib/loader.mjs";
import { TUNING } from "../src/sound/tuning";
import { bandOf as gameBandOf, levelClassOf } from "../src/sound/player";

const root = path.join(__dirname, "..");
type Piece = { file: string; lufs?: number; lufsAfterBand?: number };
type Item = { kind: string; pieces: Piece[] };
const list = JSON.parse(fs.readFileSync(path.join(root, "public/audio/manifest.json"), "utf8")) as { sets: { first: { dir: string; ext: string } }; items: Record<string, Item> };
const rowOf = (id: string, item: Item) => ({ id, kind: item.kind });
const through = Object.entries(list.items).filter(([id, item]) => speakerBand(rowOf(id, item)) !== null);

/** A file of two tones, one under the radio's band and one inside it. */
const twoTones = (dir: string) => {
  const n = RATE * 3;
  const pcm = Buffer.alloc(n * 2);
  for (let i = 0; i < n; i += 1) pcm.writeInt16LE(Math.round(32767 * (0.3 * Math.sin((2 * Math.PI * 60 * i) / RATE) + 0.05 * Math.sin((2 * Math.PI * 1000 * i) / RATE))), i * 2);
  const file = path.join(dir, "two-tones.wav");
  fs.writeFileSync(file, Buffer.concat([wavHeader(pcm.length, RATE, 1), pcm]));
  return file;
};

describe("a piece that plays through a band carries its loudness after that band (M39)", () => {
  it("which row takes which band is the mixer's rule, with the game's numbers", () => {
    expect(bandOf({ id: "tape.donnie", kind: "music" })).toEqual(TUNING.tapeBandHz);
    expect(bandOf({ id: "radio.apero_hour", kind: "music" })).toEqual(TUNING.radioBandHz);
    expect(bandOf({ id: "bed.radio_static", kind: "loop" })).toEqual(TUNING.radioBandHz);
    expect(bandOf({ id: "bed.room_tone", kind: "loop" })).toBeNull();
    expect(bandOf({ id: "chips.bet", kind: "sound" })).toBeNull();
    for (const [id, item] of Object.entries(list.items)) expect(bandOf(rowOf(id, item)), id).toEqual(speakerBand(rowOf(id, item)));
  });

  it("the number is the mix's own measure of the file after the mixer's own band, to a hundredth", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sound-band-"));
    try {
      const file = twoTones(dir);
      const samples = mixDecode(file);
      const a = levelAfterBand(file, TUNING.radioBandHz);
      expect(a.bandHz).toEqual(TUNING.radioBandHz);
      expect(a.lufsAfterBand).toBeCloseTo(levelLufs([narrowBand(samples, TUNING.radioBandHz)], RATE).lufs, 2);
      expect(a.lufsBeforeBand).toBeCloseTo(levelLufs([samples], RATE).lufs, 2);
      expect(Math.abs(a.bandChangesDb - (a.lufsAfterBand - a.lufsBeforeBand))).toBeLessThanOrEqual(0.011);
      // The band takes the 60 Hz tone away: the file is quieter after it.
      expect(a.bandChangesDb).toBeLessThan(-1);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it("the number after the band is the mixer's own `lufsAfterBand` of the same file, to the last digit shown, for both bands", () => {
    // The lead, Dec 2, 2026, 9:36 AM MT: `levelAfterBand` calls the mixer's own export, so the two cannot drift.
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sound-band-"));
    try {
      const file = twoTones(dir);
      const samples = mixDecode(file);
      for (const band of [TUNING.radioBandHz, TUNING.tapeBandHz]) {
        const mixers = lufsAfterBand(samples, band).lufs;
        expect(Number.isFinite(mixers)).toBe(true);
        expect(levelAfterBand(file, band).lufsAfterBand).toBe(Math.round(mixers * 100) / 100);
      }
      // A silent file has no number, as before.
      const silent = path.join(dir, "silent.wav");
      fs.writeFileSync(silent, Buffer.concat([wavHeader(RATE * 2 * 2, RATE, 1), Buffer.alloc(RATE * 2 * 2)]));
      expect("lufsAfterBand" in levelAfterBand(silent, TUNING.radioBandHz)).toBe(false);
      expect(levelAfterBand(silent, TUNING.radioBandHz).bandHz).toEqual(TUNING.radioBandHz);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it("at ship a row through a band gets the number on every set's file, and a row through none gets none", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sound-band-"));
    try {
      const file = twoTones(dir);
      const ctx = { root: dir, sets: [{ name: "opus" }, { name: "mp3" }] };
      const entry = () => [{ id: "x.1", files: { opus: { file: "two-tones.wav" }, mp3: { file: "two-tones.wav" } } }];
      const band = listLevels({ id: "bed.radio_static", kind: "loop" }, entry(), ctx);
      for (const set of ["opus", "mp3"]) expect(typeof band[0].files[set].lufsAfterBand, set).toBe("number");
      const plain = listLevels({ id: "chips.bet", kind: "sound" }, entry(), ctx);
      for (const set of ["opus", "mp3"]) expect("lufsAfterBand" in plain[0].files[set], set).toBe(false);
      const lines = afterBandLines({ sfx: band, music: [] }, ctx.sets, "now").join("\n");
      expect(lines).toContain("Rows through a band: 1. With `lufsAfterBand` on every set's file: 1.");
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it("B152: the check names a band row whose piece has lufs and no lufsAfterBand, and nothing else (no file read)", () => {
    const items = {
      "radio.apero_hour": { kind: "music", pieces: [{ file: "music/radio.apero_hour", lufs: -22, lufsAfterBand: -27.59 }] },
      "radio.niles_blues": { kind: "music", pieces: [{ file: "music/radio.niles_blues", lufs: -21.3 }] },
      "bed.radio_static": { kind: "loop", pieces: [{ file: "sfx/bed.radio_static", lufs: -43.2, lufsAfterBand: Number.NaN }] },
      "tape.donnie": { kind: "music", pieces: [{ file: "music/tape.donnie", lufsAfterBand: -22.85 }] },
      "bed.room_tone": { kind: "loop", pieces: [{ file: "sfx/bed.room_tone", lufs: -37.2 }] },
      "chips.bet": { kind: "sound", pieces: [{ file: "sfx/chips.bet.1" }, { file: "sfx/chips.bet.2" }] },
    };
    const faults = bandLevelFaults(items) as string[];
    expect(faults.length).toBe(2);
    expect(faults[0]).toContain("the row radio.niles_blues plays through a band (300 to 3400 Hz) and its piece music/radio.niles_blues has lufs -21.3 and no lufsAfterBand");
    expect(faults[1]).toContain("the row bed.radio_static plays through a band");
    // A list with nothing wrong, an empty list and no list at all: no fault.
    expect(bandLevelFaults({ "radio.apero_hour": items["radio.apero_hour"], "bed.room_tone": items["bed.room_tone"] })).toEqual([]);
    expect(bandLevelFaults({})).toEqual([]);
    expect(bandLevelFaults(undefined)).toEqual([]);
    // The band rule can be handed in: with the game's numbers for one row only, only that row is asked.
    expect(bandLevelFaults(items, (r: { id: string }) => (r.id === "bed.room_tone" ? [1, 2] : null))).toEqual([expect.stringContaining("the row bed.room_tone plays through a band (1 to 2 Hz)")]);
    // The live list has no such piece.
    expect(bandLevelFaults(list.items)).toEqual([]);
  });

  it("B173: the mixer's rule and the game's give the same band for every row of sound/sounds.json and every item of the list", () => {
    const sounds = JSON.parse(fs.readFileSync(path.join(root, "sound/sounds.json"), "utf8")).sounds as { id: string; kind: string }[];
    const game = (id: string, kind: string) => gameBandOf({ id, kind, source: null } as Parameters<typeof gameBandOf>[0]);
    expect(sounds.length).toBeGreaterThan(100);
    // A row of sounds.json, by its kind there and by each kind the list gives a sound (the game reads the list's).
    for (const s of sounds) for (const kind of [s.kind, "sound", "loop"]) expect(speakerBand({ id: s.id, kind }), `${s.id} as ${kind}`).toEqual(game(s.id, kind));
    for (const [id, item] of Object.entries(list.items)) expect(speakerBand(rowOf(id, item)), id).toEqual(game(id, item.kind));
    // What the shop showed: the tape's hiss comes out of the tape's speaker; a hand on the machine does not.
    expect(speakerBand({ id: "tape.hiss", kind: "loop" })).toEqual(TUNING.tapeBandHz);
    expect(speakerBand({ id: "tape.buttons", kind: "sound" })).toBeNull();
    expect(speakerBand({ id: "tape.load", kind: "sound" })).toBeNull();
  });

  it("the list: every piece that plays through a band has lufsAfterBand, and no other piece has it", () => {
    // Which rows: from the rule, and the rule is the game's (the test above). No count is typed here.
    const byGame = Object.entries(list.items).filter(([id, item]) => gameBandOf({ id, kind: item.kind, source: null } as Parameters<typeof gameBandOf>[0]) !== null).map(([id]) => id);
    expect(through.map(([id]) => id).sort()).toEqual(byGame.sort());
    expect(through.map(([id]) => id)).toEqual(expect.arrayContaining(["bed.radio_static", "radio.apero_hour", "radio.in_your_arms", "radio.last_kiss_goodnight", "radio.niles_blues", "tape.donnie"]));
    for (const [id, item] of Object.entries(list.items)) {
      const band = speakerBand(rowOf(id, item));
      // A class the list levels (a voice, a bed, the radio's music: kit/12-SOUND.md, section 8) has `lufs`; a plain
      // sound has none (Decision B60: `tape.hiss` plays at its file's own level), and the ship lists none for it (B173).
      const levelled = levelClassOf({ id, kind: item.kind } as Parameters<typeof levelClassOf>[0]) !== "sound";
      for (const p of item.pieces) {
        if (band) {
          expect(typeof p.lufsAfterBand === "number" && Number.isFinite(p.lufsAfterBand), `${id} ${p.file} has lufsAfterBand`).toBe(true);
          if (levelled) expect(typeof p.lufs, `${id} ${p.file} has lufs too`).toBe("number");
          else expect("lufs" in p, `${id} ${p.file}, a plain sound through a band, has no lufs`).toBe(false);
        } else expect("lufsAfterBand" in p, `${id} ${p.file} has no lufsAfterBand`).toBe(false);
      }
    }
  });

  it("the list's number is the shipped file's: measured again here on the first set's file, it is the same", () => {
    for (const [id, item] of through) {
      for (const p of item.pieces) {
        const file = path.join(root, "public/audio", list.sets.first.dir, `${p.file}.${list.sets.first.ext}`);
        const again = levelLufs([narrowBand(mixDecode(file), speakerBand(rowOf(id, item)))], RATE).lufs;
        expect(Math.abs(again - (p.lufsAfterBand as number)), `${id}: ${again.toFixed(3)} measured against ${p.lufsAfterBand} listed`).toBeLessThanOrEqual(0.006);
        // And it is the mixer's own `lufsAfterBand` of that file, to the last digit the list shows.
        const mixers = lufsAfterBand(mixDecode(file), speakerBand(rowOf(id, item))).lufs;
        expect(Math.round(mixers * 100) / 100, `${id}: the mixer's own lufsAfterBand, to a hundredth`).toBe(p.lufsAfterBand);
      }
    }
  }, 120000);
});
