// The radio sampler (kit/12-SOUND.md, section 9; Decision B52): its plan, its rows and its words. Nothing here
// renders, sleeps or asks the network.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error plain JavaScript helper command
import { OWN, STATIC_ID, cardsOf, creditOf, levelWords, planRadio, rowsOf, staticWords, afterBandWords } from "../tools/radiosampler.mjs";
// @ts-expect-error plain JavaScript helper command
import { speakerBand } from "../tools/mix.mjs";
// @ts-expect-error plain JavaScript helper
import { classOf, plainRow, voicesOf } from "../tools/lib/mixer.mjs";
// @ts-expect-error plain JavaScript helper
import { bedIdsOf } from "../tools/lib/loader.mjs";
import { TUNING } from "../src/sound/tuning";
import { timing } from "../src/scenes/room/layout";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const cfg = JSON.parse(readFileSync(join(repo, "config", "showcase.json"), "utf8"));
const tickHz = cfg.clock.tickHz;
const GAP = OWN.gapSeconds;
const plan = planRadio(cfg.music, tickHz, GAP);

describe("the radio sampler", () => {
  it("plays the four pieces of music.radio in the config's order, 20 s of each from one quarter of its length, 3 s of static alone between two", () => {
    expect(OWN).toMatchObject({ stretchSeconds: 20, startShare: 0.25 });
    expect(plan.pieces.map((p: { id: string }) => p.id)).toEqual(cfg.music.radio.map((p: { id: string }) => p.id));
    expect(plan.pieces).toHaveLength(4);
    expect(plan.pieces.some((p: { id: string }) => p.id === cfg.music.tape.id)).toBe(false); // Donnie's tape is not the radio
    plan.pieces.forEach((p: { fromSeconds: number; toSeconds: number; lengthSeconds: number; startTick: number; stopTick: number; offsetTicks: number }, i: number) => {
      expect(Math.abs(p.fromSeconds - cfg.music.radio[i].seconds / 4)).toBeLessThanOrEqual(1 / tickHz);
      expect(p.toSeconds - p.fromSeconds).toBeCloseTo(20, 6);
      expect(p.toSeconds).toBeLessThan(p.lengthSeconds);
      expect(p.stopTick - p.startTick).toBe(20 * tickHz);
      expect(p.offsetTicks).toBe(Math.round((cfg.music.radio[i].seconds / 4) * tickHz));
      if (i > 0) expect(p.startTick - plan.pieces[i - 1].stopTick).toBe(GAP * tickHz);
    });
    expect(plan.gaps).toHaveLength(3);
    expect(plan.ticks).toBe(Math.round((OWN.openSeconds + 4 * 20 + 3 * GAP + OWN.endSeconds) * tickHz));
    // The gap is one number of the sampler inside the game's own span (timing.radio.gapSeconds, Decision B65).
    const [low, high] = timing.radio.gapSeconds;
    expect(GAP).toBe(3);
    expect(GAP).toBeGreaterThanOrEqual(low);
    expect(GAP).toBeLessThanOrEqual(high);
    expect(readFileSync(join(repo, "tools", "radiosampler.mjs"), "utf8")).not.toContain("radioGapSeconds");
    // A piece too short for its stretch is refused, not shortened.
    expect(() => planRadio({ ...cfg.music, radio: [{ ...cfg.music.radio[0], seconds: 22 }] }, tickHz, 3)).toThrow("does not fit");
  });
  it("writes rows in the game's own shape: the static from the first tick under all of it, each piece on the radio's key at the radio's place, stopped with the room's fade", () => {
    const at = [-0.99, 0.98, -0.89];
    const rows = rowsOf(plan, { at, key: "radio", source: "radio", stopFadeTicks: 6, staticFadeTicks: 30 });
    expect(rows).toHaveLength(1 + 2 * 4);
    expect(rows[0]).toMatchObject({ tick: 0, action: "play", id: STATIC_ID, kind: "sound", loop: true, key: STATIC_ID, at });
    const plays = rows.filter((r: { kind: string; action: string }) => r.kind === "music" && r.action === "play");
    expect(plays.map((r: { id: string }) => r.id)).toEqual(cfg.music.radio.map((p: { id: string }) => p.id));
    for (const r of plays) expect(r).toMatchObject({ key: "radio", at, loop: false, gain: 1 });
    expect(plays.map((r: { offsetTicks: number }) => r.offsetTicks)).toEqual(plan.pieces.map((p: { offsetTicks: number }) => p.offsetTicks));
    // As the mix reads them: the music is class radio, the static a bed, both out of the speaker's band; one piece at a time.
    const beds = bedIdsOf(repo);
    expect(classOf(plainRow(plays[0]), beds)).toBe("radio");
    expect(classOf(plainRow(rows[0]), beds)).toBe("bed");
    expect(speakerBand(plainRow(plays[0]))).toEqual(TUNING.radioBandHz);
    expect(speakerBand(plainRow(rows[0]))).toEqual(TUNING.radioBandHz);
    const { voices, notes } = voicesOf(rows, plan.ticks);
    expect(notes).toHaveLength(0);
    const music = voices.filter((v: { row: { kind: string } }) => v.row.kind === "music");
    expect(music).toHaveLength(4);
    music.forEach((v: { startTick: number; endTick: number }, i: number) => {
      expect(v.endTick - v.startTick).toBe(20 * tickHz);
      if (i > 0) expect(v.startTick).toBeGreaterThan(music[i - 1].endTick);
    });
    const still = voices.find((v: { row: { id: string } }) => v.row.id === STATIC_ID);
    expect(still.startTick).toBe(0);
    expect(still.endTick).toBeNull(); // it plays to the end
  });
  it("gives each piece one card with its title, its seconds and its credit line by music.creditPattern, and says the game's level and the gain on the opening card", () => {
    expect(creditOf(cfg.music, cfg.music.radio[0])).toBe(`"${cfg.music.radio[0].title}" Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0. https://creativecommons.org/licenses/by/4.0/`);
    const words = levelWords({ lufs: -18.07, truePeakDb: -2.18, programGainDb: 19.73, heldByPeak: false }, cfg.mix, [-5.6, 1.1]);
    expect(words).toContain(`${cfg.mix.voiceLufs - cfg.mix.radioBelowVoiceDb} LUFS`);
    expect(words).toContain("+19.73 dB");
    expect(words).toContain("-18.07 LUFS");
    expect(words).toContain("-5.6 to +1.1 dB");
    expect(words).not.toMatch(/sacrifice|sounds? (good|right|clear|natural)/i);
    const fps = cfg.formats.preview.fps;
    const cards = cardsOf(plan, "/tmp/x", { nn: 8, fps, tickHz, level: words, gapSeconds: GAP, gameGapSeconds: timing.radio.gapSeconds });
    expect(cards).toHaveLength(1 + 2 * 4);
    expect(cards.reduce((a: number, c: { frames: number }) => a + c.frames, 0)).toBe(Math.round((plan.ticks / tickHz) * fps));
    const own = cards.filter((c: { counter: string }) => /^piece \d of 4$/.test(c.counter));
    expect(own).toHaveLength(4);
    own.forEach((c: { title: string; frames: number; blocks: { text: string }[] }, i: number) => {
      const p = plan.pieces[i];
      expect(c.title).toBe(cfg.music.radio[i].title);
      expect(c.frames).toBe(20 * fps);
      expect(c.blocks[0].text).toBe(`seconds ${p.fromSeconds.toFixed(1)} to ${p.toSeconds.toFixed(1)} of ${p.lengthSeconds.toFixed(1)}`);
      expect(c.blocks[1].text).toBe(creditOf(cfg.music, cfg.music.radio[i]));
    });
    const opening = cards[0].blocks.map((b: { text: string }) => b.text).join(" ");
    expect(opening).toContain("not a take of the game");
    expect(opening).toContain(`${GAP} s here; in the game ${timing.radio.gapSeconds[0]} to ${timing.radio.gapSeconds[1]} s, drawn by the seed`);
  });
  it("says on the opening card how far the static plays under its music, from the levels the mix sets, and leads that block with the mark", () => {
    const music = cfg.mix.voiceLufs - cfg.mix.radioBelowVoiceDb;
    const bed = cfg.mix.voiceLufs - cfg.mix.bedsBelowVoiceDb;
    const under = staticWords(music, bed);
    expect(under).toBe(`The static plays ${music - bed} dB under its music before the speaker's band (the static at ${bed} LUFS as a bed, a piece at ${music} LUFS).`);
    expect(music - bed).toBe(6);
    expect(staticWords(-40, -37)).toContain("3 dB over its music");
    // M39: with both levelled after the band the 6 dB is as heard, and the card says so.
    expect(staticWords(music, bed, true)).toBe(`The static plays ${music - bed} dB under its music after the speaker's band, as heard (the static at ${bed} LUFS as a bed, a piece at ${music} LUFS).`);
    expect(staticWords(undefined, bed)).toBe("");
    expect(under).not.toMatch(/sounds? (good|right|clear|natural)/i);
    const fps = cfg.formats.preview.fps;
    const args = { nn: 8, fps, tickHz, level: "LEVEL.", gapSeconds: GAP, gameGapSeconds: timing.radio.gapSeconds };
    const plain = cardsOf(plan, "/tmp/x", args)[0];
    const full = cardsOf(plan, "/tmp/x", { ...args, underMusic: under, mark: "made before M36's room" })[0];
    expect(full.blocks).toHaveLength(plain.blocks.length);
    expect(plain.blocks.some((b: { text: string }) => b.text === "LEVEL.")).toBe(true);
    expect(full.blocks.some((b: { text: string }) => b.text === `Mark: made before M36's room. LEVEL. ${under}`)).toBe(true);
  });
  it("the beds are the ten rows of group beds and no others (Decision B60)", () => {
    expect([...bedIdsOf(repo)].sort()).toEqual(["bed.fan_motor", "bed.neon", "bed.radio_static", "bed.room_tone", "bed.street", "fan.tick", "neon.flicker", "street.car_pass", "street.horn_far", "street.siren_pass"]);
    for (const id of ["pour.stream", "lighter.flame", "tape.hiss", "spray.stream", "flare.burn", "ext.blast", "clip.buzz", "clip.cut"]) expect(classOf(plainRow({ tick: 0, id, loop: true }), bedIdsOf(repo))).toBe("sound");
  });
});
describe("the radio sampler's card after M39 (kit/addenda/011)", () => {
  const moves = [
    { title: "Last Kiss Goodnight", lufs: -22.07, lufsAfterBand: -24.71, tape: false },
    { title: "In Your Arms", lufs: -21.64, lufsAfterBand: -20.43, tape: false },
    { title: "Apero Hour", lufs: -21.98, lufsAfterBand: -27.59, tape: false },
    { title: "Nile's Blues", lufs: -21.29, lufsAfterBand: -26.52, tape: false },
    { title: "Two Finger Johnny", lufs: -23.44, lufsAfterBand: -22.85, tape: true },
  ];
  it("gives the rule in one sentence and the five numbers, each the loudness after the band less the loudness before it", () => {
    const game = cfg.mix.voiceLufs - cfg.mix.radioBelowVoiceDb;
    const w = afterBandWords(cfg.mix, moves);
    expect(w).toBe(`In the game a piece is levelled by its loudness after its speaker's band, so every song leaves the radio at ${game} LUFS, ${cfg.mix.radioBelowVoiceDb} dB under a voice. The band moves a piece's loudness, in dB: Last Kiss Goodnight -2.64, In Your Arms +1.21, Apero Hour -5.61, Nile's Blues -5.23; the tape's band, Two Finger Johnny +0.59.`);
    expect(w).not.toMatch(/sounds? (good|right|clear|natural)|Brandon/i);
    // Where a row carries the move taken before rounding, the card gives that one (In Your Arms: +1.20, not +1.21).
    expect(afterBandWords(cfg.mix, moves.map((m, i) => (i === 1 ? { ...m, bandMovesDb: 1.2 } : m)))).toContain("In Your Arms +1.20,");
    // While the list has no such number for one piece the sentence is not written.
    expect(afterBandWords(cfg.mix, [...moves.slice(0, 4), { title: "x", lufs: -23, lufsAfterBand: undefined, tape: true }])).toBe("");
    expect(afterBandWords(cfg.mix, [])).toBe("");
    // On the card it stands in place of "by its whole file" and of the band's range.
    const stats = { lufs: -18.07, truePeakDb: -2.18, programGainDb: 19.73, heldByPeak: false };
    const after = levelWords(stats, cfg.mix, [-5.6, 1.1], w);
    expect(after.startsWith(w)).toBe(true);
    expect(after).not.toContain("by its whole file");
    expect(after).not.toContain("-5.6 to +1.1 dB");
    expect(after).toContain("-18.07 LUFS");
    expect(levelWords(stats, cfg.mix, [-5.6, 1.1])).toContain("by its whole file");
  });
});

