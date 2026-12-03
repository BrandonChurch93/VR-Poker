// The radio sampler (kit/12-SOUND.md, section 9; Decision B52): its plan, its rows and its words. Nothing here
// renders, sleeps or asks the network.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error plain JavaScript helper command
import { OWN, STATIC_ID, cardsOf, creditOf, gapWords, levelWords, planRadio, rowsOf, staticOf, staticWords, afterBandWords } from "../tools/radiosampler.mjs";
// @ts-expect-error plain JavaScript helper
import { RADIO, RADIO_M57, samplerNumberOf } from "../tools/lib/samplers.mjs";
// @ts-expect-error plain JavaScript helper command
import { exportName } from "../tools/keep.mjs";
// @ts-expect-error plain JavaScript helper command
import { speakerBand } from "../tools/mix.mjs";
// @ts-expect-error plain JavaScript helper
import { classOf, plainRow, voicesOf } from "../tools/lib/mixer.mjs";
// @ts-expect-error plain JavaScript helper
import { bedIdsOf } from "../tools/lib/loader.mjs";
import { TUNING } from "../src/sound/tuning";
import { timing } from "../src/scenes/room/layout";
import { radioAt, RADIO_KEY } from "../src/scenes/room/room";
import { createSoundSystem, STATIC_KEY } from "../src/sound/system";
import { emptyWorld, stillInputs } from "../src/core/world";
import { createRandom } from "../src/core/random";
import { clockNumbers, config as gameConfig } from "../src/core/config";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const cfg = JSON.parse(readFileSync(join(repo, "config", "showcase.json"), "utf8"));
const tickHz = cfg.clock.tickHz;
const GAP = OWN.gapSeconds;
const plan = planRadio(cfg.music, tickHz, GAP);
// The game's own code, as the command reads it through tsx (`game` of tools/radiosampler.mjs).
const GAME = { config: gameConfig, clock: clockNumbers(gameConfig), emptyWorld, stillInputs, createRandom, createSoundSystem, staticKey: STATIC_KEY };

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
  it("writes no row itself: it tells the game's sound system which piece plays at each tick and keeps the radio's rows that system writes (M57)", () => {
    // A made-up sound system that writes down what it is told, and three rows: a bed, a piece and the static.
    const seen: { tick: number; pieceId: string | null; since: number; offsetTicks: number; nextAt: number }[] = [];
    const made = {
      ...GAME,
      createSoundSystem: (options: { gameSounds?: boolean }) => ({
        init: (world: { sound: { events: object[] } }) => {
          expect(options.gameSounds).toBe(false);
          world.sound = { events: [{ tick: 0, action: "play", id: "bed.room_tone", kind: "sound", at: [0, 0, 0] }] };
        },
        step: (world: { tick: number; room: { radio: { pieceId: string | null; since: number }; radioQueue: { offsetTicks: number; nextAt: number } }; sound: { events: object[] } }, _i: unknown, tick: number) => {
          expect(world.tick).toBe(tick);
          seen.push({ tick, ...world.room.radio, offsetTicks: world.room.radioQueue.offsetTicks, nextAt: world.room.radioQueue.nextAt });
          if (tick === 400) world.sound.events.push({ tick, action: "play", id: cfg.music.radio[0].id, kind: "music", at: [1, 2, 3] }, { tick, action: "play", id: STATIC_ID, kind: "sound", at: null });
        },
      }),
    };
    const got = rowsOf(plan, made);
    expect(got.rows.map((r: { id: string }) => r.id)).toEqual([cfg.music.radio[0].id, STATIC_ID]);
    expect(got.leftOut).toEqual({ "bed.room_tone": 1 });
    expect(seen).toHaveLength(plan.ticks);
    const at = (tick: number) => seen[tick - 1];
    const [p1, p2] = plan.pieces;
    const last = plan.pieces[plan.pieces.length - 1];
    // Before the first piece: no piece, and no piece was said to be due.
    expect(at(p1.startTick - 1)).toMatchObject({ pieceId: null, since: 0, nextAt: 0 });
    // A piece: from its first tick to the tick before its stop, started where the plan starts it.
    expect(at(p1.startTick)).toMatchObject({ pieceId: p1.id, since: p1.startTick - p1.offsetTicks, offsetTicks: p1.offsetTicks });
    expect(at(p1.stopTick - 1)).toMatchObject({ pieceId: p1.id, since: p1.startTick - p1.offsetTicks });
    // The gap: no piece since the stop, and the next piece's first tick is what the room would say is due.
    expect(at(p1.stopTick)).toMatchObject({ pieceId: null, since: p1.stopTick, nextAt: p2.startTick });
    expect(at(p2.startTick - 1)).toMatchObject({ pieceId: null, since: p1.stopTick, nextAt: p2.startTick });
    expect(at(p2.startTick)).toMatchObject({ pieceId: p2.id, since: p2.startTick - p2.offsetTicks, offsetTicks: p2.offsetTicks });
    // After the last piece no piece is due: the tick stays where it stood, in the past.
    expect(at(plan.ticks)).toMatchObject({ pieceId: null, since: last.stopTick, nextAt: last.startTick });
    // The tool's file writes no row: nothing in it builds a row of the log.
    const source = readFileSync(join(repo, "tools", "radiosampler.mjs"), "utf8");
    expect(source).not.toMatch(/action: "(play|stop)"/);
    // And no number of M57 is copied into it: the trim and the fade are the config's, read by the game.
    expect(source).not.toMatch(/0\.501|\b0\.3\b|-6\b/);
  });
  it("the rows the game's own sound system writes: each piece on the radio's key at the radio's place from its offset, and the static by the rule of the tree", () => {
    const { rows, leftOut } = rowsOf(plan, GAME);
    const plays = rows.filter((r: { kind: string; action: string }) => r.kind === "music" && r.action === "play");
    const stops = rows.filter((r: { kind: string; action: string }) => r.kind === "music" && r.action === "stop");
    expect(plays.map((r: { id: string }) => r.id)).toEqual(cfg.music.radio.map((p: { id: string }) => p.id));
    expect(plays.map((r: { tick: number }) => r.tick)).toEqual(plan.pieces.map((p: { startTick: number }) => p.startTick));
    expect(stops.map((r: { tick: number }) => r.tick)).toEqual(plan.pieces.map((p: { stopTick: number }) => p.stopTick));
    expect(plays.map((r: { offsetTicks: number }) => r.offsetTicks)).toEqual(plan.pieces.map((p: { offsetTicks: number }) => p.offsetTicks));
    for (const r of plays) {
      expect(r).toMatchObject({ key: RADIO_KEY, loop: false, gain: 1 });
      r.at.forEach((v: number, i: number) => expect(v).toBeCloseTo(radioAt[i], 9));
    }
    // The beds the system also writes are not the radio's and are left out.
    expect(Object.keys(leftOut).sort()).toEqual(["bed.fan_motor", "bed.neon", "bed.room_tone", "bed.street"]);
    expect(rows.every((r: { kind: string; id: string }) => r.kind === "music" || r.id === STATIC_KEY)).toBe(true);
    // As the mix reads them: the music is class radio, the static a bed, both out of the speaker's band; one piece at a time.
    const beds = bedIdsOf(repo);
    const still = rows.filter((r: { id: string }) => r.id === STATIC_ID);
    expect(still.length).toBeGreaterThan(0);
    expect(classOf(plainRow(plays[0]), beds)).toBe("radio");
    expect(classOf(plainRow(still[0]), beds)).toBe("bed");
    expect(speakerBand(plainRow(plays[0]))).toEqual(TUNING.radioBandHz);
    expect(speakerBand(plainRow(still[0]))).toEqual(TUNING.radioBandHz);
    const { voices, notes } = voicesOf(rows, plan.ticks);
    expect(notes).toHaveLength(0);
    const music = voices.filter((v: { row: { kind: string } }) => v.row.kind === "music");
    expect(music).toHaveLength(4);
    music.forEach((v: { startTick: number; endTick: number }, i: number) => {
      expect(v.endTick - v.startTick).toBe(20 * tickHz);
      if (i > 0) expect(v.startTick).toBeGreaterThan(music[i - 1].endTick);
    });
    const st = staticOf(rows, plan.ticks, tickHz);
    if (typeof cfg.mix.radioStaticFadeSeconds === "number") {
      // A tree with M57: the static in the three gaps and nowhere else, at the config's trim and fade.
      const fade = Math.round(cfg.mix.radioStaticFadeSeconds * tickHz);
      expect(st.checks).toEqual({ staticInAGap: true, staticUnderNoPiece: true, noStaticBeforeTheFirstPiece: true, noStaticAfterTheLastPiece: true });
      expect(st.sounds).toHaveLength(plan.gaps.length);
      st.sounds.forEach((x: { fromSeconds: number; toSeconds: number; fadeInSeconds: number; fadeOutSeconds: number; gain: number; afterPiece: string; beforePiece: string }, i: number) => {
        expect(x.fromSeconds).toBeCloseTo(plan.pieces[i].stopTick / tickHz, 6);
        expect(x.toSeconds).toBeCloseTo(plan.pieces[i + 1].startTick / tickHz, 6);
        expect(x.fadeInSeconds).toBeCloseTo(fade / tickHz, 6);
        expect(x.fadeOutSeconds).toBeCloseTo(fade / tickHz, 6);
        expect(x.gain).toBeCloseTo(10 ** ((cfg.mix.trimDb?.[STATIC_ID] ?? 0) / 20), 6);
        expect([x.afterPiece, x.beforePiece]).toEqual([plan.pieces[i].id, plan.pieces[i + 1].id]);
      });
      expect(gapWords(st)).toContain("only in the gap between two pieces, never under a piece");
    } else {
      // A tree from before M57: the game still plays the static under its music, and the checks say so.
      expect(st.checks.staticUnderNoPiece).toBe(false);
      expect(st.checks.staticInAGap).toBe(false);
      expect(st.underAPiece.length).toBeGreaterThan(0);
      expect(gapWords(st)).toContain("does not keep to the gaps");
    }
  });
  it("says where the static sounds from the rows, and holds it with four checks (M57; the lead's word of Dec 2, 2026, 1:31 PM MT)", () => {
    const music = (tick: number, action: string, id: string, fadeTicks = 0) => ({ tick, action, id, kind: "music", fadeTicks, gain: action === "play" ? 1 : 0 });
    const still = (tick: number, action: string, fadeTicks: number, gain = 0.501187) => ({ tick, action, id: STATIC_ID, kind: "sound", fadeTicks, gain: action === "play" ? gain : 0 });
    // Two pieces, 60 ticks a second: a from 2 s to 5 s, b from 8 s to 11 s; the video ends at 12 s.
    const pieces = [music(120, "play", "a"), music(300, "stop", "a", 3), music(480, "play", "b"), music(660, "stop", "b", 3)];
    const kept = staticOf([...pieces, still(300, "play", 18), still(462, "stop", 18)], 720, 60);
    expect(kept.checks).toEqual({ staticInAGap: true, staticUnderNoPiece: true, noStaticBeforeTheFirstPiece: true, noStaticAfterTheLastPiece: true });
    expect(kept.sounds).toEqual([{ fromSeconds: 5, fullFromSeconds: 5.3, fullToSeconds: 7.7, toSeconds: 8, fadeInSeconds: 0.3, fadeOutSeconds: 0.3, gain: 0.501187, gainDb: -6, afterPiece: "a", beforePiece: "b" }]);
    // The piece's own short fade after its stop row is named, and is not counted as under a piece.
    expect(kept.overAPiecesOwnFadeOut).toEqual([{ id: "a", fromSeconds: 5, toSeconds: 5.05 }]);
    expect(kept.underAPiece).toEqual([]);
    expect(gapWords(kept)).toBe("The radio's static sounds only in the gap between two pieces, never under a piece (the manager's call M57): at 5.0 to 8.0 s of this video. It comes up over 0.3 s from the tick its piece stops and goes down over 0.3 s, to end on the next piece's first tick. Its row's own gain is -6.00 dB. None before the first piece and none after the last.");
    // The static of before M57: from the first tick, never stopped. Every check but none is false.
    const old = staticOf([still(0, "play", 30, 1), ...pieces], 720, 60);
    expect(old.checks).toEqual({ staticInAGap: false, staticUnderNoPiece: false, noStaticBeforeTheFirstPiece: false, noStaticAfterTheLastPiece: false });
    expect(old.underAPiece).toEqual([{ id: "a", fromSeconds: 2, toSeconds: 5 }, { id: "b", fromSeconds: 8, toSeconds: 11 }]);
    expect(old.beforeTheFirstPiece).toEqual([{ fromSeconds: 0, toSeconds: 2 }]);
    expect(old.afterTheLastPiece).toEqual([{ fromSeconds: 11, toSeconds: 12 }]);
    // A fade that runs one tick into the next piece is under a piece.
    const late = staticOf([...pieces, still(300, "play", 18), still(463, "stop", 18)], 720, 60);
    expect(late.checks.staticUnderNoPiece).toBe(false);
    expect(late.checks.staticInAGap).toBe(false);
    expect(late.underAPiece).toEqual([{ id: "b", fromSeconds: 8, toSeconds: 8.0167 }]);
    // Static after the last piece, where no piece follows, fails its own check.
    const after = staticOf([...pieces, still(660, "play", 18), still(700, "stop", 18)], 720, 60);
    expect(after.checks).toMatchObject({ noStaticAfterTheLastPiece: false, staticInAGap: false, staticUnderNoPiece: true });
    // No static at all: the film holds no gap with static in it, so staticInAGap is false.
    expect(staticOf(pieces, 720, 60).checks).toEqual({ staticInAGap: false, staticUnderNoPiece: true, noStaticBeforeTheFirstPiece: true, noStaticAfterTheLastPiece: true });
    expect(gapWords(staticOf(pieces, 720, 60))).toBe("The game's sound system wrote no row of the radio's static for this video.");
  });
  it("the cards say of the static what the rows say: only in the gaps with M57, silence under the opening card, none after the last piece", () => {
    const fps = cfg.formats.preview.fps;
    const fade = 18;
    const rows = plan.pieces.flatMap((p: { id: string; startTick: number; stopTick: number }, i: number) => [
      { tick: p.startTick, action: "play", id: p.id, kind: "music", fadeTicks: 0, gain: 1 }, { tick: p.stopTick, action: "stop", id: p.id, kind: "music", fadeTicks: 3, gain: 0 },
      ...(i + 1 < plan.pieces.length ? [{ tick: p.stopTick, action: "play", id: STATIC_ID, kind: "sound", fadeTicks: fade, gain: 0.501187 }, { tick: plan.pieces[i + 1].startTick - fade, action: "stop", id: STATIC_ID, kind: "sound", fadeTicks: fade, gain: 0 }] : []),
    ]);
    const st = staticOf(rows, plan.ticks, tickHz);
    const cards = cardsOf(plan, "/tmp/x", { nn: 10, fps, tickHz, level: "LEVEL.", gapSeconds: GAP, gameGapSeconds: timing.radio.gapSeconds, st });
    expect(cards[0].header).toBe("VR Poker  |  Sound Sampler 10  |  The Radio");
    const opening = cards[0].blocks.map((b: { text: string }) => b.text).join(" ");
    expect(opening).toContain("Static only in the gap between two pieces, never under a piece");
    expect(opening).toContain("Nothing sounds under this card.");
    expect(opening).toContain("not a take of the game");
    expect(opening).not.toContain("Static under it all");
    const gaps = cards.filter((c: { title: string }) => c.title === "Static alone");
    expect(gaps).toHaveLength(3);
    gaps.forEach((c: { blocks: { text: string }[]; footer: string }, i: number) => {
      const from = (plan.pieces[i].stopTick / tickHz).toFixed(1);
      const to = (plan.pieces[i + 1].startTick / tickHz).toFixed(1);
      expect(c.blocks[0].text).toContain(`The radio's static sounds here, alone: from ${from} s to ${to} s of this video, up over 0.3 s and down over 0.3 s.`);
      expect(c.footer).toBe(`${STATIC_ID}  |  from ${from} s of this video`);
    });
    const end = cards[cards.length - 1];
    expect(end.title).toBe("After the last piece");
    expect(end.blocks[0].text).toBe("No piece follows in this video, so the game plays no static here.");
    expect(end.footer.startsWith("no static")).toBe(true);
    // With the trim in its row the level's sentence sets the static beside a piece, the trim counted.
    expect(staticWords(-37, -43, true, -6)).toBe("The static is set 12 dB under a piece's level after the speaker's band, as heard (the static at -49 LUFS: a bed at -43 LUFS, its row's gain -6.00 dB; a piece at -37 LUFS).");
    for (const c of cards) expect(JSON.stringify(c)).not.toMatch(/sounds? (good|right|clear|natural)/i);
  });
  it("its number is 10, a number of its own: 08 stays the film of before M57", () => {
    expect(samplerNumberOf(RADIO_M57)).toBe(10);
    expect(samplerNumberOf(RADIO)).toBe(8);
    expect(exportName(cfg, { key: "radioSampler", nn: samplerNumberOf(RADIO_M57), resolution: "1280x720" })).toBe("VR Poker - Sound Sampler 10 - The Radio - 1280x720");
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

