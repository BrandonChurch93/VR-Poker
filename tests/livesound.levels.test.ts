// The one rule of levels (src/sound/levels.ts; kit/12-SOUND.md, section 8; the manager's call M31).
// Arithmetic on listed numbers: nobody here can hear, and none of these says how anything sounds.
import { describe, expect, it } from "vitest";
import soundsRaw from "../sound/sounds.json";
import { config } from "../src/core/config";
import { BED_IDS } from "../src/sound/book";
import { bedIdsFrom, classOf, fallsWithDistance, gainDbOf, isBedRow, plainDbOf, targetLufsOf, type LevelClass } from "../src/sound/levels";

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
