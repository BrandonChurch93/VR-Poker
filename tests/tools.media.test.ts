// The helper commands mix and clip (kit/05-ARCHITECTURE.md, The helper commands; src/core/CONTRACT.md, E).
// Nothing here sleeps, reads the time or asks the network: each run of a command is waited for.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error plain JavaScript helper command
import { RATE, OWN, MEASURES, plainRow, integratedLufs, levelLufs, truePeakDb, placeOf, classOf, voicesOf, renderMix, wavBytes, bandFilter, narrowBand, levelOf, FROM, CLICK, roomTailOverDryDb, lufsAfterBand } from "../tools/lib/mixer.mjs";
// @ts-expect-error plain JavaScript helper
import { gainDbOf, heldVoicesOf, heldWords } from "../tools/lib/levels.mjs";
// @ts-expect-error plain JavaScript helper command
import { CUT_FADE, OWN_CUT_WITHIN_SECONDS, SOUND_TUNING, bedIdsOf, fallsWithDistance, referenceDistanceM, candidates, decode, listenerOf, mixerGainOf, mixTake, roomOf, LIVE_ROOM, pieceOf, readManifest, roadOf, soundLogOf, songsAfterBandOf, SONGS_WITHIN_DB, speakerBand, whyNot } from "../tools/mix.mjs";
import { TUNING as PLAYER_TUNING } from "../src/sound/tuning";

/** Where a placed sound is as loud as its file: the game's own number, never one of tools/. */
const REF = PLAYER_TUNING.pannerRefDistanceM;
// @ts-expect-error plain JavaScript helper command
import { chunksOf, planOf, whereOf, signatureOf, busyClips, whenOf } from "../tools/clip.mjs";
// @ts-expect-error plain JavaScript helper command
import { filesOf, siteHash } from "../tools/lib/frozen.mjs";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const slow = 300_000; // a limit, not a wait
const cfg = JSON.parse(readFileSync(join(repo, "config", "showcase.json"), "utf8"));
const sha256 = (data: Buffer | string) => createHash("sha256").update(data).digest("hex");
const tool = (name: string, ...args: string[]) => {
  const r = spawnSync(process.execPath, [join(repo, "tools", `${name}.mjs`), ...args], { cwd: repo, encoding: "utf8" });
  return { code: r.status, out: r.stdout.trim(), err: r.stderr.trim() };
};
const sine = (hz: number, seconds: number, db: number) => {
  const x = new Float32Array(Math.round(seconds * RATE));
  const a = 10 ** (db / 20);
  for (let n = 0; n < x.length; n++) x[n] = a * Math.sin((2 * Math.PI * hz * n) / RATE);
  return x;
};
const rms = (x: Float32Array, from = 0, to = x.length) => {
  let s = 0;
  for (let n = from; n < to; n++) s += x[n] * x[n];
  return Math.sqrt(s / (to - from));
};
const probe = (file: string) => JSON.parse(execFileSync("ffprobe", ["-v", "error", "-count_packets", "-show_entries", "stream=codec_type,codec_name,width,height,pix_fmt,r_frame_rate,nb_read_packets,sample_rate,channels", "-of", "json", file], { encoding: "utf8" })).streams as Array<Record<string, string | number>>;

let dir = "";
beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), "vrpoker-media-"));
});
afterAll(() => {
  rmSync(dir, { recursive: true, force: true });
});

describe("the mixer's meters", () => {
  it("reads a 997 Hz tone at -23 dBFS in both channels as -23 LUFS, and a tone's true peak between its samples", () => {
    const tone = sine(997, 3, -23); // BS.1770: a 997 Hz sine peaking at -23 dBFS in left and right reads -23 LUFS
    expect(integratedLufs([tone, tone])).toBeCloseTo(-23, 1);
    expect(integratedLufs([new Float32Array(RATE), new Float32Array(RATE)])).toBe(-Infinity);
    // A quarter-rate sine sampled 45 degrees off its peaks: the samples reach 0.354, the wave reaches 0.5.
    const x = new Float32Array(RATE);
    for (let n = 0; n < x.length; n++) x[n] = 0.5 * Math.sin((Math.PI / 2) * n + Math.PI / 4);
    expect(truePeakDb([x])).toBeGreaterThan(-6.4);
    expect(truePeakDb([x])).toBeLessThan(-5.7);
  });
});

describe("the mixer", () => {
  const load = (bank: Record<string, Float32Array>) => (row: { id: string }) => bank[row.id] ?? null;
  it("fills in a row of the sound log by the contract's defaults", () => {
    expect(plainRow({ tick: 4, id: "chip.felt" })).toMatchObject({ tick: 4, action: "play", id: "chip.felt", kind: "sound", gain: 1, take: 0, rate: 1 });
    expect(classOf(plainRow({ tick: 0, id: "sal.1", kind: "line" }))).toBe("voice");
    expect(classOf(plainRow({ tick: 0, id: "radio.3", kind: "music" }))).toBe("radio");
    expect(classOf(plainRow({ tick: 0, id: "room.tone" }), new Set(["room.tone"]))).toBe("bed");
    expect(classOf(plainRow({ tick: 0, id: "chip.felt" }), new Set(["room.tone"]))).toBe("sound");
  });
  it("puts a sound between the ears by where it is, and lets it fall with distance", () => {
    const here = [0, 1.2, 0.9];
    const left = placeOf([-1, 1.2, 0.9], here, REF);
    const right = placeOf([1, 1.2, 0.9], here, REF);
    const ahead = placeOf([0, 1.2, -1.1], here, REF);
    expect(left.left).toBeCloseTo(1, 6);
    expect(left.right).toBeCloseTo(0, 6);
    expect(right.right).toBeCloseTo(1, 6);
    expect(ahead.left).toBeCloseTo(ahead.right, 6);
    expect(ahead.distanceM).toBeCloseTo(2, 6);
    expect(ahead.fall).toBeCloseTo(REF / 2, 6);
    expect(placeOf(null, here)).toMatchObject({ distanceM: null, fall: 1 });
  });
  it("ends a keyed sound at its stop, and notes a stop that names nothing", () => {
    const { voices, notes } = voicesOf([{ tick: 0, id: "fan", key: "fan", loop: true }, { tick: 30, action: "set", id: "fan", key: "fan", gain: 0.5 }, { tick: 60, action: "stop", id: "fan", key: "fan", fadeTicks: 6 }, { tick: 70, action: "stop", id: "x", key: "nobody" }], 120);
    expect(voices).toHaveLength(1);
    expect(voices[0]).toMatchObject({ startTick: 0, endTick: 60, fadeOutTicks: 6 });
    expect(voices[0].changes).toHaveLength(2);
    expect(notes).toHaveLength(1);
    expect(notes[0].note).toContain("nothing is playing");
  });
  it("mixes by the numbers of mix: the program level, the peak limit, the voices over the rest; skips a missing file; the same in gives the same bytes", () => {
    const bank = { "sal.hello": sine(300, 2, -30), "room.tone": sine(120, 1, -12), "chip.felt": sine(2000, 0.2, -20) };
    const events = [
      { tick: 0, id: "room.tone", loop: true, key: "bed" },
      { tick: 30, id: "sal.hello", kind: "line", at: [0, 1.2, -1] },
      { tick: 60, id: "chip.felt", at: [-0.8, 0.75, 0.2], gain: 0.8 },
      { tick: 90, id: "not.made.yet", at: [0.3, 0.75, 0] },
      { tick: 100, id: "radio.9", kind: "music" },
    ];
    const once = () => renderMix({ events, ticks: 240, tickHz: 60, mix: cfg.mix, load: load(bank), listener: () => [0, 1.2, 0.9], bedIds: new Set(["room.tone"]), roomSendDb: PLAYER_TUNING.roomSendDb, referenceDistanceM: REF });
    const a = once();
    expect(a.left).toHaveLength(240 * (RATE / 60));
    expect(a.stats.played).toBe(3);
    expect(a.stats.skipped).toBe(2);
    expect(a.skipped.map((s: { id: string }) => s.id).sort()).toEqual(["not.made.yet", "radio.9"]);
    expect(Math.abs(a.stats.lufs - cfg.mix.programLufs)).toBeLessThanOrEqual(0.2);
    expect(a.stats.truePeakDb).toBeLessThanOrEqual(cfg.mix.truePeakMaxDb);
    expect(a.stats.voiceOverRestDb).toBeGreaterThanOrEqual(cfg.mix.voiceOverRestMinDb);
    const b = once();
    expect(sha256(wavBytes(a.left, a.right))).toBe(sha256(wavBytes(b.left, b.right)));
    // The bed alone sits mix.bedsBelowVoiceDb under the voice alone, whatever level its file has.
    const quiet = { ...cfg.mix, programLufs: -60 };
    const dry = { tickHz: 60, ticks: 240, mix: quiet, load: load(bank), listener: () => [0, 1.2, 0.9], bedIds: new Set(["room.tone"]), reverb: false };
    const bed = renderMix({ ...dry, events: [events[0]] });
    const voice = renderMix({ ...dry, events: [{ tick: 0, id: "sal.hello", kind: "line" }] });
    const bedDb = bed.stats.beforeProgram.lufs;
    const voiceDb = voice.stats.beforeProgram.lufs;
    expect(voiceDb).toBeCloseTo(cfg.mix.voiceLufs, 0);
    expect(voiceDb - bedDb).toBeGreaterThan(cfg.mix.bedsBelowVoiceDb - 1.5);
    expect(voiceDb - bedDb).toBeLessThan(cfg.mix.bedsBelowVoiceDb + 1.5);
  });
  it("never gives a voice a gain that puts its own peak over mix.truePeakMaxDb (Decision B50): the smaller of the two gains, said in the levels", () => {
    // A quiet voice with one sharp peak, as C6.21 is (MEASURED on its cut: -26.7 LUFS listed, its peak 6.1 dB over
    // full scale once brought to mix.voiceLufs): a low tone, and a short burst far over it.
    const peaky = sine(300, 3, -30);
    for (let n = RATE; n < RATE + 48; n++) peaky[n] = 0.9 * Math.sin((2 * Math.PI * 1000 * (n - RATE)) / RATE);
    const even = sine(300, 3, -20);
    const bank = { peaky, even };
    const quiet = { ...cfg.mix, programLufs: -60 };
    const one = (id: string) => renderMix({ events: [{ tick: 0, id, kind: "line" }], ticks: 180, tickHz: 60, mix: quiet, load: load(bank), reverb: false });
    const filePeak = truePeakDb([peaky]);
    const fileLufs = levelLufs([peaky]).lufs;
    const byLoudness = cfg.mix.voiceLufs - fileLufs;
    const byPeak = cfg.mix.truePeakMaxDb - filePeak;
    expect(byLoudness).toBeGreaterThan(byPeak + 3); // the test's own voice is one the rule holds
    const held = one("peaky").stats.levels["line|peaky|0"];
    expect(held.gainDb).toBeCloseTo(byPeak, 1);
    expect(held.heldByItsPeakDb).toBeCloseTo(byLoudness - byPeak, 1);
    expect(held.filePeakDb).toBeCloseTo(filePeak, 1);
    // The row as it is played: its own peak at the limit, not over it. (No place: each ear gets 0.707 of it.)
    const played = one("peaky");
    const back = Math.pow(10, -played.stats.programGainDb / 20) * Math.SQRT2;
    expect(truePeakDb([played.left.map((v: number) => v * back)])).toBeLessThanOrEqual(cfg.mix.truePeakMaxDb + 0.05);
    // A voice whose peak has room is brought to mix.voiceLufs as before, and nothing is said to hold it.
    const free = one("even").stats.levels["line|even|0"];
    expect(free.gainDb).toBeCloseTo(cfg.mix.voiceLufs - levelLufs([even]).lufs, 1);
    expect(free.heldByItsPeakDb).toBe(0);
    // Only a voice: a bed or the radio is not held by this rule, and says nothing of it.
    const bed = renderMix({ events: [{ tick: 0, id: "peaky", loop: true, key: "b" }], ticks: 180, tickHz: 60, mix: quiet, load: load(bank), bedIds: new Set(["peaky"]), reverb: false });
    expect(bed.stats.levels["sound|peaky|0"].heldByItsPeakDb).toBeUndefined();
  });
  it("the radio's speaker: the band is the live player's own numbers, on the music and on the static, one channel at its place, and it feeds the room", () => {
    // The numbers are read from src/sound/tuning.ts, never written in tools/.
    expect(SOUND_TUNING.radioBandHz).toEqual(PLAYER_TUNING.radioBandHz);
    expect(speakerBand(plainRow({ tick: 0, id: "radio.3", kind: "music" }))).toBe(PLAYER_TUNING.radioBandHz);
    expect(speakerBand(plainRow({ tick: 0, id: "bed.radio_static" }))).toBe(PLAYER_TUNING.radioBandHz);
    expect(speakerBand(plainRow({ tick: 0, id: "tape.hiss" }))).toBe(PLAYER_TUNING.tapeBandHz);
    expect(speakerBand(plainRow({ tick: 0, id: "bed.fan" }))).toBeNull();
    expect(speakerBand(plainRow({ tick: 0, id: "sal.1", kind: "line" }))).toBeNull();
    for (const f of readdirSync(join(repo, "tools")).filter((n) => n.endsWith(".mjs"))) expect(readFileSync(join(repo, "tools", f), "utf8")).not.toMatch(/\b3400\b/);
    expect(readFileSync(join(repo, "tools", "lib", "mixer.mjs"), "utf8")).not.toMatch(/\b3400\b/);
    // The filters: a highpass and a lowpass of the Web Audio API with Q 1 (in decibels, so each lifts a little
    // near its corner: MEASURED +0.89 dB at 1 kHz for the two together), 12 dB an octave outside the band.
    const [low, high] = PLAYER_TUNING.radioBandHz;
    const through = (hz: number) => 20 * Math.log10(rms(narrowBand(sine(hz, 1, -20), [low, high]), RATE / 2, RATE) / rms(sine(hz, 1, -20), RATE / 2, RATE));
    expect(Math.abs(through(1000))).toBeLessThan(1.2);
    expect(through(low / 4)).toBeLessThan(-20);
    expect(through(high * 4)).toBeLessThan(-20);
    expect(through(low / 4)).toBeGreaterThan(-28);
    expect(bandFilter("lowpass", high).a).toHaveLength(2);
    // In the mix: out of the radio a tone under the band, or over it, is far lower than a tone inside it in the
    // same file; without a band given (the plain renderMix) the two are level.
    const two = (hz: number) => { const other = sine(hz, 2, -20); return sine(1000, 2, -20).map((v, n) => v + other[n]); };
    const bank = { "radio.low": two(low / 4), "radio.mid": sine(1000, 2, -20), "bed.radio_static": two(high * 4) };
    const at = [-1.3, 1.17, -1];
    const base = { ticks: 120, tickHz: 60, mix: { ...cfg.mix, programLufs: -60 }, load: load(bank), listener: () => [0, 1.2, 0.9], bedIds: new Set(["bed.radio_static"]), reverb: false, referenceDistanceM: REF };
    const level = (id: string, band: boolean, kind = "music") => {
      const m = renderMix({ ...base, events: [{ tick: 0, id, kind, at, key: "radio" }], ...(band ? { speakerBand } : {}) });
      const back = Math.pow(10, -m.stats.programGainDb / 20);
      return { db: 20 * Math.log10(rms(m.left, RATE / 2, RATE) * back), m };
    };
    // How much of one tone is in a channel, over the second half second: its size, in decibels.
    const part = (x: Float32Array, hz: number) => {
      let c = 0, q = 0;
      for (let n = RATE / 2; n < RATE; n++) {
        c += x[n] * Math.cos((2 * Math.PI * hz * n) / RATE);
        q += x[n] * Math.sin((2 * Math.PI * hz * n) / RATE);
      }
      return 20 * Math.log10(Math.hypot(c, q));
    };
    const apart = (id: string, hz: number, band: boolean, kind = "music") => {
      const m = level(id, band, kind).m;
      return part(m.left, hz) - part(m.left, 1000);
    };
    expect(Math.abs(apart("radio.low", low / 4, false))).toBeLessThan(0.1);
    expect(apart("radio.low", low / 4, true)).toBeLessThan(-20);
    expect(Math.abs(apart("bed.radio_static", high * 4, false, "sound"))).toBeLessThan(0.1);
    expect(apart("bed.radio_static", high * 4, true, "sound")).toBeLessThan(-20);
    // The manager's call M39 (kit/addenda/011): a piece out of the speaker is levelled by its loudness AFTER
    // the band. A file that is not of the list is measured after its band here, and its level says so.
    for (const [id, kind, target] of [["radio.low", "music", cfg.mix.voiceLufs - cfg.mix.radioBelowVoiceDb], ["radio.mid", "music", cfg.mix.voiceLufs - cfg.mix.radioBelowVoiceDb], ["bed.radio_static", "sound", cfg.mix.voiceLufs - cfg.mix.bedsBelowVoiceDb]] as const) {
      const banded = level(id, true, kind).m.stats.levels[`${kind}|${id}|0`];
      const plain = level(id, false, kind).m.stats.levels[`${kind}|${id}|0`];
      const after = lufsAfterBand(bank[id], PLAYER_TUNING.radioBandHz).lufs;
      expect(banded.lufsFrom).toBe(FROM.measuredAfterBand);
      expect(banded.band).toEqual(PLAYER_TUNING.radioBandHz);
      expect(banded.fileLufs).toBeCloseTo(after, 2);
      expect(banded.gainDb).toBeCloseTo(target - after, 2);
      expect(banded.afterBandAndGainLufs).toBeCloseTo(target, 2);
      expect(plain.lufsFrom).toBe(FROM.measured);
      expect(plain.band).toBeUndefined();
    }
    // So a tone inside the band leaves the speaker as loud with the band as without it, within what the band lifts at 1 kHz and gives back.
    expect(Math.abs(level("radio.mid", true).db - level("radio.mid", false).db)).toBeLessThan(0.5);
    const row = level("radio.mid", true).m.played[0];
    expect(row.bandHz).toEqual(PLAYER_TUNING.radioBandHz);
    // One speaker at a place to the left: more in the left ear.
    const placed = level("radio.mid", true).m;
    expect(rms(placed.left, RATE / 2, RATE)).toBeGreaterThan(rms(placed.right, RATE / 2, RATE) * 1.5);
    // The room: with the reverb on, the radio is still heard after it stopped (it feeds the room); a bed that is
    // not out of the speaker does not.
    const tail = (events: object[], bedIds: Set<string>) => {
      const m = renderMix({ ...base, bedIds, events, reverb: true, roomSendDb: PLAYER_TUNING.roomSendDb, speakerBand });
      return rms(m.left, Math.round(RATE * 1.1), Math.round(RATE * 1.3)) * Math.pow(10, -m.stats.programGainDb / 20);
    };
    const stop = { tick: 60, action: "stop", id: "radio.mid", key: "radio" };
    expect(tail([{ tick: 0, id: "radio.mid", kind: "music", at, key: "radio" }, stop], new Set())).toBeGreaterThan(1e-7);
    expect(tail([{ tick: 0, id: "radio.mid", at, key: "radio", loop: true }, stop], new Set(["radio.mid"]))).toBeLessThan(1e-9);
  });
  it("levels a piece that plays through a band by its loudness after that band, from the list, and stops where the list has no such number (M39, kit/addenda/011)", () => {
    const mix = cfg.mix;
    const radio = PLAYER_TUNING.radioBandHz;
    const game = mix.voiceLufs - mix.radioBelowVoiceDb;
    let asked = 0;
    const samplesOf = () => (asked++, sine(1000, 2, -30));
    // The list's number is used and nothing is decoded.
    const song = levelOf("radio", { lufs: -22, lufsAfterBand: -27.6, measure: MEASURES.gated, listed: true }, samplesOf, mix, gainDbOf, { band: radio, id: "radio.made_up" });
    expect(asked).toBe(0);
    expect(song).toMatchObject({ lufsFrom: FROM.listedAfterBand, fileLufs: -27.6, beforeBandLufs: -22, band: radio, targetLufs: game });
    expect(song.gainDbExact).toBeCloseTo(game + 27.6, 6);
    // The same piece through no band is set from `lufs`, as before.
    const dry = levelOf("radio", { lufs: -22, lufsAfterBand: -27.6, listed: true }, samplesOf, mix, gainDbOf);
    expect(dry).toMatchObject({ lufsFrom: FROM.listed, fileLufs: -22 });
    expect(dry.band).toBeUndefined();
    expect(dry.gainDbExact).toBeCloseTo(game + 22, 6);
    // A row of the list through a band with no number after it stops the mix, and the message names the row.
    expect(() => levelOf("radio", { lufs: -22, listed: true }, samplesOf, mix, gainDbOf, { band: radio, id: "radio.made_up" })).toThrow(/radio\.made_up.*300 to 3400 Hz.*lufsAfterBand.*M39/s);
    expect(() => levelOf("bed", { listed: true }, samplesOf, mix, gainDbOf, { band: radio, id: "bed.radio_static" })).toThrow(/bed\.radio_static.*lufsAfterBand/s);
    expect(asked).toBe(0);
    // The static is a bed through the radio's band: it takes its number after the band too, so B58's 6 dB is 6 dB as heard.
    const still = levelOf("bed", { lufs: -43.2, lufsAfterBand: -41.9, listed: true }, samplesOf, mix, gainDbOf, { band: radio, id: "bed.radio_static" });
    expect(still.gainDbExact).toBeCloseTo(mix.voiceLufs - mix.bedsBelowVoiceDb + 41.9, 6);
    expect(song.fileLufs + song.gainDbExact - (still.fileLufs + still.gainDbExact)).toBeCloseTo(mix.bedsBelowVoiceDb - mix.radioBelowVoiceDb, 6);
    // A plain sound through a band (tape.hiss) is at its file's own level: no loudness sets it, so nothing is asked of the list.
    const hiss = levelOf("sound", { lufs: -30, listed: true }, samplesOf, mix, gainDbOf, { band: PLAYER_TUNING.tapeBandHz, id: "tape.hiss" });
    expect(hiss.gainDbExact).toBe(0);
    expect(hiss.band).toBeUndefined();
    // The measure itself: levelLufs of one channel after narrowBand, as the mixer runs the band.
    const under = sine(100, 2, -30);
    const x = sine(1000, 2, -30).map((v, n) => v + under[n]);
    expect(lufsAfterBand(x, radio)).toEqual(levelLufs([Float32Array.from(narrowBand(x, radio))]));
    expect(lufsAfterBand(x, radio).lufs).toBeLessThan(levelLufs([x]).lufs);

    // The list's number reaches the mix: `candidates` hands it on beside `lufs`.
    const made = { sets: {}, items: { "radio.made_up": { kind: "music", pieces: [{ file: "music/radio.made_up", seconds: 2, loop: null, lufs: -22, lufsAfterBand: -27.6, measure: MEASURES.gated, peakDb: -2, index: 0, id: "radio.made_up", take: 1, source: "audio/music/source/none.mp3" }] } }, facts: new Map() };
    const c = candidates(plainRow({ tick: 0, id: "radio.made_up", kind: "music" }), cfg, { manifest: made });
    expect(c.length).toBeGreaterThan(0);
    for (const one of c) expect(one.listed).toMatchObject({ lufs: -22, lufsAfterBand: -27.6, listed: true });

    // The check of M39 on a made-up list: four songs that the band moves unlike (B85's table) leave the speaker at one level.
    const table: Record<string, [number, number]> = { "radio.a": [-22.07, -24.71], "radio.b": [-21.64, -20.43], "radio.c": [-21.98, -27.59], "radio.d": [-21.29, -26.52] };
    const bank = Object.fromEntries(Object.keys(table).map((id) => [id, sine(1000, 1, -20)]));
    const events = Object.keys(table).map((id, i) => ({ tick: i * 60, id, kind: "music", key: "radio" }));
    const base = { events, ticks: 300, tickHz: 60, mix: { ...mix, programLufs: -60 }, load: load(bank), reverb: false, speakerBand };
    const after = renderMix({ ...base, listed: (r: { id: string }) => ({ lufs: table[r.id][0], lufsAfterBand: table[r.id][1], listed: true }) });
    const check = songsAfterBandOf(after.stats.levels, radio);
    expect(SONGS_WITHIN_DB).toBe(0.5);
    expect(check).toMatchObject({ count: 4, spreadDb: 0, within: true, withinDb: 0.5 });
    for (const one of check.songs) expect(one.afterBandAndGainLufs).toBeCloseTo(game, 2);
    // Set from the loudness before the band (the rule before M39) the same four lie 6.82 dB apart after it: the check says so.
    const before = Object.fromEntries(Object.entries(table).map(([id, [lufs, afterBand]]) => [`music|${id}|0`, { class: "radio", band: radio, fileLufs: afterBand, gainDb: game - lufs }]));
    expect(songsAfterBandOf(before, radio)).toMatchObject({ count: 4, spreadDb: 6.82, within: false });
    // The mix stops on a list without the number.
    expect(() => renderMix({ ...base, listed: (r: { id: string }) => ({ lufs: table[r.id][0], listed: true }) })).toThrow(/radio\.a.*lufsAfterBand/s);
    expect(songsAfterBandOf({}, radio)).toBeNull();

    // The real list. Once it has the number for the four songs: MEASURED here by levelLufs on each shipped file
    // after the band and the gain the rule gives it, the four lie within 0.5 dB of one another (addendum 011,
    // section 3.3). Until it has, the mix of a song stops with the message above.
    const real = readManifest();
    const songs = cfg.music.radio.map((m: { id: string }) => plainRow({ tick: 0, id: m.id, kind: "music" }));
    const has = songs.every((r: { id: string }) => typeof real?.items?.[r.id]?.pieces?.[0]?.lufsAfterBand === "number");
    if (has) {
      const heard = songs.map((r: { id: string }) => {
        const g = mixerGainOf(r, cfg);
        expect(g.lufsFrom).toBe(FROM.listedAfterBand);
        const file = candidates(r, cfg, { manifest: real }).find((x: { file: string }) => existsSync(x.file))!.file;
        const measured = lufsAfterBand(decode(file), radio).lufs;
        expect(measured, `${r.id}: the list's lufsAfterBand against the file`).toBeCloseTo(g.lufs, 0);
        return measured + g.gainDb;
      });
      expect(Math.max(...heard) - Math.min(...heard)).toBeLessThanOrEqual(SONGS_WITHIN_DB);
      for (const h of heard) expect(Math.abs(h - game)).toBeLessThanOrEqual(SONGS_WITHIN_DB);
    } else {
      for (const r of songs) expect(() => mixerGainOf(r, cfg)).toThrow(/lufsAfterBand/);
    }
  }, 60000);
  it("one rule gives a row's gain, and the list's numbers are read before anything is measured (M31)", () => {
    const mix = cfg.mix;
    // The rule, by its signature: gainDbOf(cls, piece, mix).
    expect(gainDbOf("voice", { lufs: -26.7, peakDb: -1.6 }, mix)).toBeCloseTo(mix.truePeakMaxDb + 1.6, 6); // C6.21 as listed
    expect(mix.voiceLufs + 26.7 - gainDbOf("voice", { lufs: -26.7, peakDb: -1.6 }, mix)).toBeCloseTo(7.1, 6); // 7.1 dB less than by loudness alone
    expect(gainDbOf("voice", { lufs: -20, peakDb: -9 }, mix)).toBeCloseTo(mix.voiceLufs + 20, 6);
    expect(gainDbOf("bed", { lufs: -30 }, mix)).toBeCloseTo(mix.voiceLufs - mix.bedsBelowVoiceDb + 30, 6);
    expect(gainDbOf("radio", { lufs: -15.4 }, mix)).toBeCloseTo(mix.voiceLufs - mix.radioBelowVoiceDb + 15.4, 6);
    expect(gainDbOf("sound", { lufs: -30, peakDb: -3 }, mix)).toBe(0);
    expect(gainDbOf("bed", {}, mix)).toBe(0);
    // The level of a piece without mixing: listed numbers are used and nothing is decoded; with none, it measures and says so.
    let asked = 0;
    const samplesOf = () => (asked++, sine(300, 2, -30));
    const listed = levelOf("voice", { lufs: -26.7, peakDb: -1.6 }, samplesOf, mix, gainDbOf);
    expect(asked).toBe(0);
    expect(listed).toMatchObject({ lufsFrom: FROM.listed, peakFrom: FROM.listed, fileLufs: -26.7, filePeakDb: -1.6 });
    expect(listed.gainDbExact).toBeCloseTo(0.6, 6);
    expect(listed.heldDb).toBeCloseTo(7.1, 6);
    const measured = levelOf("bed", null, samplesOf, mix, gainDbOf);
    expect(asked).toBe(1);
    expect(measured.lufsFrom).toBe("measured, not listed");
    expect(measured.gainDbExact).toBeCloseTo(mix.voiceLufs - mix.bedsBelowVoiceDb - levelLufs([sine(300, 2, -30)]).lufs, 6);
    // In the mix: the same file is played by the list's number when it has one, and the levels say which.
    const bank = { hum: sine(300, 2, -30) };
    const base = { events: [{ tick: 0, id: "hum", loop: true, key: "b" }], ticks: 120, tickHz: 60, mix: { ...mix, programLufs: -60 }, load: load(bank), bedIds: new Set(["hum"]), reverb: false };
    const a = renderMix(base).stats.levels["sound|hum|0"];
    const b = renderMix({ ...base, listed: () => ({ lufs: -40, measure: "integrated, gated (BS.1770)" }) }).stats.levels["sound|hum|0"];
    expect(a.lufsFrom).toBe("measured, not listed");
    expect(b).toMatchObject({ lufsFrom: "listed", fileLufs: -40 });
    expect(b.gainDb).toBeCloseTo(mix.voiceLufs - mix.bedsBelowVoiceDb + 40, 2);
    // The rule can be swapped for the game's own in one place: the mix plays by the function it is given.
    const other = renderMix({ ...base, gainOf: () => -3 }).stats.levels["sound|hum|0"];
    expect(other.gainDb).toBe(-3);
  });
  it("the room's send is the game's own number, never one of tools/, and the room is said in one number", () => {
    expect((OWN as Record<string, unknown>).reverbSendDb).toBeUndefined();
    const bank = { tap: sine(1000, 0.1, -20) };
    const base = { events: [{ tick: 0, id: "tap" }], ticks: 120, tickHz: 60, mix: cfg.mix, load: load(bank) };
    expect(() => renderMix(base)).toThrow("roomSendDb");
    expect(() => renderMix({ ...base, roomSendDb: PLAYER_TUNING.roomSendDb })).not.toThrow();
    const files = ["mix.mjs", "clip.mjs", "sampler.mjs", "talkreview.mjs", "lib/mixer.mjs", "lib/levels.mjs", "lib/loader.mjs", "lib/cardvideo.mjs"];
    for (const f of files) expect(readFileSync(join(repo, "tools", f), "utf8"), f).not.toMatch(/send\w*\s*[:=]\s*-\s*(20|14)\b/i);
    const room = roomOf(cfg.mix);
    if (LIVE_ROOM) {
      // M36 (kit/addenda/010): the room is the game's two ears with no send; the one number is the game's own
      // measure, held against the config's. tests/tools.room.test.ts holds the rest.
      expect(room.sendDb).toBeUndefined();
      expect(room.ears).toBe(2);
      expect(room.askedDb).toBe(-cfg.mix.roomTailBelowDryDb);
      expect(room.holds).toBe(true);
    } else {
      expect(room.sendDb).toBe(PLAYER_TUNING.roomSendDb);
      expect(room.click).toEqual(CLICK);
      expect(room.tailOverDryDb).toBeCloseTo(roomTailOverDryDb(cfg.mix.roomReverbSeconds, PLAYER_TUNING.roomSendDb), 1);
    }
    // 6 dB more send is 6 dB more tail; no room, no tail.
    expect(roomTailOverDryDb(0.5, -8) - roomTailOverDryDb(0.5, -14)).toBeCloseTo(6, 3);
    expect(Number.isFinite(room.tailOverDryDb)).toBe(true);
  });
  it("reads the rule whether it answers with a number or with { gainDb } (the game's own, src/sound/levels.ts), and lists the voices held by their peak with one wording", () => {
    const samplesOf = () => { throw new Error("nothing is decoded for a listed row"); };
    const asNumber = levelOf("voice", { lufs: -26.7, peakDb: -1.6 }, samplesOf, cfg.mix, gainDbOf);
    const asObject = levelOf("voice", { lufs: -26.7, peakDb: -1.6 }, samplesOf, cfg.mix, (cls: string, piece: { lufs: number; peakDb: number }, mix: unknown) => ({ class: cls, gainDb: gainDbOf(cls, piece, mix), missing: null }));
    expect(asObject.gainDbExact).toBeCloseTo(asNumber.gainDbExact, 9);
    expect(asObject.heldDb).toBeCloseTo(asNumber.heldDb, 9);
    expect(asNumber.gainDbExact).toBeCloseTo(cfg.mix.truePeakMaxDb + 1.6, 9);
    expect(asNumber.heldDb).toBeCloseTo(cfg.mix.voiceLufs + 26.7 - (cfg.mix.truePeakMaxDb + 1.6), 9);
    expect(heldWords(7.1)).toBe("held by its peak: 7.1 dB under the voice level");
    const items = {
      "A.1": { kind: "line", pieces: [{ lufs: -26.7, peakDb: -1.6 }] }, // held: +0.6 by its peak, not +7.7
      "A.2": { kind: "line", pieces: [{ lufs: -20, peakDb: -6 }] }, // not held: +1 by loudness, +5 by peak
      "A.3": { kind: "line", pieces: [{ lufs: -22, peakDb: -3.5 }] }, // held by 0.5
      "bed.x": { kind: "sound", pieces: [{ lufs: -40, peakDb: -1 }] }, // not a voice
      "A.4": { kind: "line", pieces: [{}] }, // nothing listed: not in the list of the held
    };
    const held = heldVoicesOf(items, cfg.mix);
    expect(held.map((r: { id: string }) => r.id)).toEqual(["A.1", "A.3"]);
    expect(held[0]).toMatchObject({ gainDb: 0.6, heldDb: 7.1, reason: "held by its peak: 7.1 dB under the voice level" });
    expect(held[1]).toMatchObject({ gainDb: 2.5, heldDb: 0.5 });
    // The card of the test talking and the lists use the one wording, and no tool gives a reason of anyone's for the level.
    const talk = readFileSync(join(repo, "tools", "talkreview.mjs"), "utf8");
    expect(talk).toContain("heldWords(");
    for (const f of ["talkreview.mjs", "sampler.mjs", "radiosampler.mjs", "mix.mjs", "clip.mjs", "lib/levels.mjs"]) expect(readFileSync(join(repo, "tools", f), "utf8")).not.toMatch(/sacrifice/i);
  });
  it("holds the finished file's peak in every video the tools finish: the samplers, the test talking, the radio sampler and the clip (Decision B49)", () => {
    for (const f of ["sampler.mjs", "talkreview.mjs", "radiosampler.mjs", "clip.mjs"]) expect(readFileSync(join(repo, "tools", f), "utf8")).toMatch(/holdPeak\(\{[^}]*maxDb: cfg\.mix\.truePeakMaxDb/);
  });
  it("takes the reference distance of a placed sound from the game's panner, never from a number of its own", () => {
    expect(referenceDistanceM).toBe(PLAYER_TUNING.pannerRefDistanceM);
    expect(OWN).not.toHaveProperty("referenceDistanceM");
    const bank = { "chip.felt": sine(2000, 0.5, -20) };
    const placed = { events: [{ tick: 0, id: "chip.felt", at: [0, 1.2, -3.1] }], ticks: 60, tickHz: 60, mix: cfg.mix, load: load(bank), listener: () => [0, 1.2, 0.9], reverb: false };
    expect(() => renderMix(placed)).toThrow("referenceDistanceM");
    // Twice the reference distance: a plain sound half as loud again; a class that does not fall keeps its level.
    // (Each mix is brought to the program level with one gain; the level before it is what is compared.)
    const before = (options: object) => renderMix({ ...placed, ...options }).stats.beforeProgram.lufs;
    expect(before({ referenceDistanceM: 2 }) - before({ referenceDistanceM: 1 })).toBeCloseTo(6.02, 1);
    expect(before({ referenceDistanceM: 1, fallsWithDistance: () => false }) - before({ referenceDistanceM: 1 })).toBeCloseTo(12.04, 1);
    expect(fallsWithDistance("sound")).toBe(true);
    for (const cls of ["voice", "bed", "radio"]) expect(fallsWithDistance(cls)).toBe(false);
  });
  it("says the gain the mix would play a row at without mixing (mixerGainOf), for a listed line and for a bed of the list", () => {
    const line = mixerGainOf({ tick: 0, id: "C6.21", kind: "line" }, cfg, { base: repo });
    if (line.gainDb !== null) {
      expect(line.class).toBe("voice");
      expect(line.gainDb).toBeCloseTo(Math.min(cfg.mix.voiceLufs - line.lufs, cfg.mix.truePeakMaxDb - line.peakDb), 1);
      expect(line.lufsFrom).toBe("listed");
    }
    const beds = [...bedIdsOf(repo)];
    const bed = mixerGainOf({ tick: 0, id: beds[0], loop: true }, cfg, { base: repo });
    expect(bed.class).toBe("bed");
    if (bed.gainDb !== null) expect(bed.gainDb).toBeCloseTo(cfg.mix.voiceLufs - cfg.mix.bedsBelowVoiceDb - bed.lufs, 1);
    expect(mixerGainOf({ tick: 0, id: "no.such.sound" }, cfg, { base: repo })).toMatchObject({ class: "sound", gainDb: null });
  });
  it("puts a placed sound more in the ear it is nearer to", () => {
    const bank = { "chip.felt": sine(2000, 0.5, -20) };
    const m = renderMix({ events: [{ tick: 0, id: "chip.felt", at: [-0.8, 1.2, 0.9] }], ticks: 60, tickHz: 60, mix: cfg.mix, load: load(bank), listener: () => [0, 1.2, 0.9], reverb: false, referenceDistanceM: REF });
    expect(rms(m.left, 0, RATE / 4)).toBeGreaterThan(rms(m.right, 0, RATE / 4) * 20);
  });
  it("hears what is left of a sound that began before tick 0, and never asks for one that had stopped by then", () => {
    const asked: string[] = [];
    const bank: Record<string, Float32Array> = { tone: sine(500, 2, -20), old: sine(500, 2, -20), bed: sine(100, 1, -20) };
    const m = renderMix({
      events: [{ tick: -60, id: "tone" }, { tick: -600, id: "old", key: "k" }, { tick: -500, action: "stop", id: "old", key: "k" }, { tick: -300, id: "old" }, { tick: -6000, id: "bed", loop: true, key: "bed" }, { tick: 500, id: "tone" }],
      ticks: 120, tickHz: 60, mix: { ...cfg.mix, programLufs: -60 }, reverb: false,
      load: (row: { id: string }) => {
        asked.push(row.id);
        return bank[row.id];
      },
    });
    // The tone began a second before and is two seconds long: its second half fills the first second.
    expect(m.played.map((p: { id: string; seconds: number }) => [p.id, p.seconds])).toEqual([["bed", 2], ["tone", 1]]);
    expect(asked.filter((id) => id === "old")).toHaveLength(1); // the stopped one is never asked for; the one that ran out is
    expect(m.notes).toHaveLength(1);
    expect(m.notes[0].note).toContain("after the take's end");
    expect(rms(m.left, 100, RATE - 2000)).toBeGreaterThan(rms(m.left, RATE + 2000, 2 * RATE - 2000) * 1.3);
  });
  it("gives silence of the take's length when no sound has a file", () => {
    const m = renderMix({ events: [{ tick: 3, id: "a" }, { tick: 9, id: "b" }], ticks: 120, tickHz: 60, mix: cfg.mix, load: () => null, roomSendDb: PLAYER_TUNING.roomSendDb });
    expect(m.stats).toMatchObject({ silent: true, played: 0, skipped: 2, samples: 2 * RATE });
    expect(rms(m.left)).toBe(0);
    const bytes = wavBytes(m.left, m.right);
    expect(bytes.length).toBe(44 + 2 * RATE * 2 * 2);
    expect(bytes.toString("latin1", 0, 4)).toBe("RIFF");
  });

  it("sets a bed shorter than one 0.4 s block by its class like a long one: its loudness is of the whole file, with no gate", () => {
    // kit/12-SOUND.md, section 8: beds mix.bedsBelowVoiceDb under the voices. A 0.19 s bed beside a 30 s bed, the same tone.
    const short = sine(997, 0.19, -12);
    const long = sine(997, 30, -12);
    expect(integratedLufs([short])).toBe(-Infinity); // no block to gate: the old rule left it at its file's level
    const a = levelLufs([short]);
    const b = levelLufs([long]);
    expect(a.measure).toBe(MEASURES.whole);
    expect(b.measure).toBe(MEASURES.gated);
    expect(b.lufs).toBe(integratedLufs([long]));
    expect(Math.abs(a.lufs - b.lufs)).toBeLessThan(0.5);
    expect(levelLufs([new Float32Array(Math.round(0.19 * RATE))]).lufs).toBe(-Infinity);
    const m = renderMix({
      events: [{ tick: 0, id: "bed.long", loop: true, key: "bed.long" }, { tick: 60, id: "bed.tick" }, { tick: 120, id: "bed.none" }, { tick: 180, id: "tap" }, { tick: 240, id: "word", kind: "line" }],
      ticks: 600, tickHz: 60, mix: cfg.mix, bedIds: new Set(["bed.long", "bed.tick", "bed.none"]), reverb: false,
      load: (row: { id: string }) => (row.id === "bed.long" ? long : row.id === "bed.none" ? new Float32Array(Math.round(0.19 * RATE)) : short),
    });
    const target = cfg.mix.voiceLufs - cfg.mix.bedsBelowVoiceDb;
    const L = m.stats.levels;
    expect(L["sound|bed.long|0"]).toMatchObject({ class: "bed", measure: MEASURES.gated, targetLufs: target });
    expect(L["sound|bed.tick|0"]).toMatchObject({ class: "bed", measure: MEASURES.whole, targetLufs: target });
    expect(L["sound|bed.tick|0"].gainDb).toBeCloseTo(target - a.lufs, 1);
    expect(Math.abs(L["sound|bed.tick|0"].gainDb - L["sound|bed.long|0"].gainDb)).toBeLessThan(0.5);
    expect(L["sound|bed.tick|0"].gainDb).toBeLessThan(-20); // turned down with its class, not left at 0 dB
    // Silence still gives no gain; a plain sound is not measured; a short voice is set by the voices' level.
    expect(L["sound|bed.none|0"]).toMatchObject({ class: "bed", fileLufs: null, gainDb: 0 });
    expect(L["sound|tap|0"]).toMatchObject({ class: "sound", fileLufs: null, measure: null, targetLufs: null, gainDb: 0 });
    expect(L["line|word|0"]).toMatchObject({ class: "voice", measure: MEASURES.whole, targetLufs: cfg.mix.voiceLufs });
    expect(L["line|word|0"].gainDb).toBeCloseTo(cfg.mix.voiceLufs - a.lufs, 1);
  });
});

describe("mix", () => {
  const take = (events: unknown[], ticks = 120) => ({ format: "vr-poker-take", version: 1, preset: "test.sound", seed: 7, ticks, hands: [], clock: { tickHz: 60, physicsSubsteps: 2, captureFps: 30, puppetStepHz: 15, faceStepHz: 15 }, tracks: {}, events, disturbances: [] });
  // A made-up repo: a list of what ships whose two pieces of one sound lie in one source file, one line the list
  // holds and one it does not hold yet, and files under the old built names that must never be read.
  const madeUp = () => {
    const base = join(dir, "repo");
    const put = (path: string, bytes: Buffer | string) => {
      mkdirSync(dirname(join(base, path)), { recursive: true });
      writeFileSync(join(base, path), bytes);
    };
    const wav = (parts: Array<[number, number, number, number]>, seconds: number) => {
      const x = new Float32Array(Math.round(seconds * RATE));
      for (const [from, to, hz, db] of parts) x.set(sine(hz, to - from, db), Math.round(from * RATE));
      return wavBytes(x, x);
    };
    put("audio/sfx/source/tick.x.take1.remake.wav", wav([[0.5, 0.7, 440, -12], [1.5, 1.8, 880, -12]], 2.5));
    put("audio/sfx/source/tail.x.take1.wav", wav([[0, 1, 300, -12]], 1));
    put("audio/sfx/source/tick.y.take1.wav", wav([[0, 0.2, 500, -12]], 0.2));
    put("audio/voice/cuts/L1.01.wav", wav([[0, 0.5, 200, -12]], 0.5));
    put("audio/voice/cuts/L2.02.wav", wav([[0, 0.4, 250, -12]], 0.4));
    put("audio/voice/source/L3.03.take1.wav", wav([[0, 0.4, 250, -12]], 0.4));
    put("outside.wav", wav([[0, 0.2, 500, -12]], 0.2));
    // A piece's own cut, as the shipping command will write it; a whole take that is as long as its piece but
    // ships turned up; a file in a cuts folder that is not of the piece's length.
    put("audio/sfx/cuts/own.x.piece1.wav", wav([[0, 0.3, 700, -12]], 0.3));
    put("audio/sfx/cuts/loop.x.piece1.wav", wav([[0, 1, 120, -20]], 1));
    put("audio/sfx/source/same.x.take1.wav", wav([[0, 0.3, 700, -12]], 0.3));
    put("audio/sfx/cuts/long.x.piece1.wav", wav([[0.2, 0.5, 700, -12]], 0.8));
    const piece = (id: string, index: number, source: string) => ({ file: `sfx/${id}`, seconds: 0.2, loop: null, index, id, take: 1, source });
    put("public/audio/manifest.json", JSON.stringify({
      version: 1,
      items: {
        "tick.x": { kind: "sound", pieces: [piece("tick.x.1", 0, "audio/sfx/source/tick.x.take1.remake.wav"), piece("tick.x.2", 1, "audio/sfx/source/tick.x.take1.remake.wav")] },
        "tail.x": { kind: "sound", pieces: [piece("tail.x", 0, "audio/sfx/source/tail.x.take1.wav")] },
        "gone.x": { kind: "sound", pieces: [piece("gone.x", 0, "audio/sfx/source/gone.x.take1.wav")] },
        "out.x": { kind: "sound", pieces: [piece("out.x.1", 0, "../outside.wav"), piece("out.x.2", 1, join(base, "outside.wav"))] },
        "own.x": { kind: "sound", pieces: [{ ...piece("own.x.1", 0, "audio/sfx/cuts/own.x.piece1.wav"), seconds: 0.3 }] },
        "loop.x": { kind: "loop", pieces: [{ ...piece("loop.x", 0, "audio/sfx/cuts/loop.x.piece1.wav"), seconds: 2, loop: { start: 0.5, end: 1.5 } }] },
        "same.x": { kind: "sound", pieces: [{ ...piece("same.x", 0, "audio/sfx/source/same.x.take1.wav"), seconds: 0.3 }] },
        "long.x": { kind: "sound", pieces: [{ ...piece("long.x.1", 0, "audio/sfx/cuts/long.x.piece1.wav"), seconds: 0.3 }] },
        "L1.01": { kind: "line", pieces: [{ file: "voice/L1.01", seconds: 0.5, loop: null, index: 0, id: "L1.01", take: 1, source: "audio/voice/cuts/L1.01.wav" }] },
      },
      record: {
        sfx: [
          { id: "tick.x.1", gainDb: 0, cut: { start: 0.5, end: 0.7 }, seconds: 0.2 },
          { id: "tick.x.2", gainDb: -6, cut: { start: 1.5, end: 1.8 }, seconds: 0.3 },
          { id: "tail.x", gainDb: 0, seconds: 0.25 },
          { id: "own.x.1", gainDb: -6, cut: { start: 0.1, end: 0.2 }, seconds: 0.3 },
          { id: "loop.x", gainDb: -3, seconds: 1, loop: { seconds: 1 } },
          { id: "same.x", gainDb: -6, seconds: 0.3 },
          { id: "long.x.1", gainDb: 0, cut: { start: 0.2, end: 0.5 }, seconds: 0.3 },
        ],
        voice: [{ id: "L1.01", gainDb: 0, seconds: 0.5 }],
      },
    }));
    return base;
  };
  it("reads each piece's source from the list of what ships and never builds its path; a line's cut from audio/voice/cuts; never the files that ship", () => {
    const base = madeUp();
    const manifest = readManifest(base);
    expect(readManifest(join(dir, "no-repo"))).toBeNull();
    const of = (row: Record<string, unknown>, o: Record<string, unknown> = {}) => candidates(plainRow({ tick: 0, ...row }), cfg, { base, manifest, ...o });
    // The row's `take` is the piece's `index`; the record says which stretch of the source the piece is.
    expect(of({ id: "tick.x", take: 1 })).toMatchObject([{ file: join(base, "audio/sfx/source/tick.x.take1.remake.wav"), by: "the list's source", piece: { seconds: 0.2, loopSeconds: null }, cut: { start: 1.5, end: 1.8 }, gainDb: -6, seconds: 0.3 }]);
    expect(of({ id: "tick.x" })[0]).toMatchObject({ cut: { start: 0.5, end: 0.7 }, gainDb: 0 });
    // A sound the list does not hold has no file, though one lies under the name the mix used to build.
    expect(existsSync(join(base, "audio/sfx/source/tick.y.take1.wav"))).toBe(true);
    expect(of({ id: "tick.y" })).toEqual([]);
    expect(of({ id: "tick.x", take: 5 })).toEqual([]);
    expect(candidates(plainRow({ tick: 0, id: "tick.x" }), cfg, { base })).toEqual([]);
    // A source that is not a path inside the repo is not read.
    expect(of({ id: "out.x" })).toEqual([]);
    expect(of({ id: "out.x", take: 1 })).toEqual([]);
    // A line: the list's source; a line the list does not hold yet: its cut, and never audio/voice/source.
    expect(of({ id: "L1.01", kind: "line" })).toMatchObject([{ file: join(base, "audio/voice/cuts/L1.01.wav"), by: "the list's source", piece: { seconds: 0.5, loopSeconds: null }, cut: null, gainDb: 0, seconds: 0.5 }]);
    expect(of({ id: "L2.02", kind: "line" })).toEqual([{ file: join(base, "audio/voice/cuts/L2.02.wav"), by: "audio/voice/cuts", piece: null, cut: null, gainDb: 0, seconds: null }]);
    expect(of({ id: "L3.03", kind: "line" }).map((c: { file: string }) => c.file)).toEqual([join(base, "audio/voice/cuts/L3.03.wav")]);
    const music = cfg.music.radio[0];
    expect(of({ id: music.id, kind: "music" })).toEqual([{ file: join(base, cfg.music.sourceDir, music.file), by: "music in the config", piece: null, cut: null, gainDb: 0, seconds: null }]);
    // --sounds DIR is looked in first.
    expect(of({ id: "tick.x" }, { sounds: "/s" }).map((c: { file: string }) => c.file)).toEqual(["/s/tick.x.take1.wav", "/s/tick.x.wav", join(base, "audio/sfx/source/tick.x.take1.remake.wav")]);
    for (const row of [{ id: "tick.x" }, { id: "L1.01", kind: "line" }, { id: "L2.02", kind: "line" }, { id: music.id, kind: "music" }]) for (const c of of(row)) expect(c.file).not.toContain("public/");
    expect(whyNot(plainRow({ tick: 0, id: "tick.y" }), { manifest })).toContain("does not hold this sound");
    expect(whyNot(plainRow({ tick: 0, id: "tick.x", take: 5 }), { manifest })).toContain("none with index 5");
    expect(whyNot(plainRow({ tick: 0, id: "tick.y" }))).toContain("no list of what ships");
    expect(whyNot(plainRow({ tick: 0, id: "L3.03", kind: "line" }), { manifest })).toContain("audio/voice/cuts has no cut of it");
  });
  it("loads a piece of music as the game does: the list's shipped file, first set first, and its source only after (Decision B64)", () => {
    const base = madeUp();
    const music = cfg.music.radio[0];
    const source = `${cfg.music.sourceDir}/${music.file}`;
    const items = { [music.id]: { kind: "music", pieces: [{ file: `music/${music.id}`, seconds: music.seconds, loop: null, lufs: -21.5, peakDb: -1.8, measure: "integrated, gated (BS.1770)", index: 0, id: music.id, take: 1, source }] } };
    const sets = { first: { dir: "opus", ext: "ogg" }, second: { dir: "mp3", ext: "mp3" } };
    const got = candidates(plainRow({ tick: 0, id: music.id, kind: "music" }), cfg, { base, manifest: { items, facts: new Map(), sets } });
    expect(got.map((c: { file: string; by: string }) => [c.file, c.by])).toEqual([
      [join(base, "public", "audio", "opus", "music", `${music.id}.ogg`), "the list's shipped file"],
      [join(base, "public", "audio", "mp3", "music", `${music.id}.mp3`), "the list's shipped file"],
      [join(base, source), "the list's source"],
    ]);
    // Each carries what the list says of the shipped piece's level, and a shipped file is played whole.
    for (const c of got) expect(c.listed).toMatchObject({ lufs: -21.5, measure: "integrated, gated (BS.1770)" });
    expect(roadOf(got[0], music.seconds)).toMatchObject({ road: "whole" });
    expect(roadOf(got[0], music.seconds).why).toContain("the file the game loads");
    // A list with no sets names no shipped file; a sound and a line are never read from the files that ship.
    expect(candidates(plainRow({ tick: 0, id: music.id, kind: "music" }), cfg, { base, manifest: { items, facts: new Map(), sets: null } }).map((c: { by: string }) => c.by)).toEqual(["the list's source"]);
    const manifest = { ...readManifest(base), sets };
    for (const row of [{ id: "tick.x" }, { id: "L1.01", kind: "line" }]) for (const c of candidates(plainRow({ tick: 0, ...row }), cfg, { base, manifest })) expect(c.file).not.toContain("public/");
  });
  it("plays the piece and not the whole source: the stretch the record names, at the level it ships at, when the row says and not later", () => {
    const base = madeUp();
    const source = decode(join(base, "audio/sfx/source/tick.x.take1.remake.wav"));
    expect(source).toHaveLength(2.5 * RATE);
    // A file of two channels that are the same is read at the level of either, not 3 dB over it.
    expect(20 * Math.log10(source.reduce((m: number, v: number) => Math.max(m, Math.abs(v)), 0))).toBeCloseTo(-12, 1);
    const piece = pieceOf(source, { cut: { start: 1.5, end: 1.8 }, gainDb: -6 });
    expect(piece).toHaveLength(0.3 * RATE);
    const mid = (x: Float32Array) => 20 * Math.log10(rms(x, Math.round(0.05 * RATE), x.length - Math.round(0.05 * RATE)));
    // 6 dB under the same stretch of the source as it was decoded.
    expect(mid(piece)).toBeCloseTo(mid(source.slice(1.5 * RATE, 1.8 * RATE)) - 6, 1);
    expect(mid(piece)).toBeGreaterThan(-40);
    expect(piece[0]).toBe(0);
    expect(Math.abs(piece[piece.length - 1])).toBeLessThan(1e-3);
    expect(CUT_FADE).toEqual({ in: 0.005, out: 0.02 });
    // No cut and no gain: the file as it is. A length the record names shorter than the file: it stops there.
    expect(pieceOf(source)).toBe(source);
    expect(pieceOf(source, { seconds: 0.25 })).toHaveLength(0.25 * RATE);
    const take2 = take([{ tick: 6, id: "tick.x", take: 1 }, { tick: 6, id: "tick.y" }, { tick: 6, id: "gone.x" }, { tick: 6, id: "L3.03", kind: "line" }, { tick: 60, id: "L2.02", kind: "line" }, { tick: 90, id: "tail.x" }], 180);
    const m = mixTake(take2, cfg, { base, reverb: false });
    expect(m.list).toContain("manifest.json");
    expect(m.stats).toMatchObject({ played: 3, skipped: 3, silent: false });
    expect(m.used["sound|tick.x|1"]).toMatchObject({ by: "the list's source", cut: { start: 1.5, end: 1.8 }, gainDb: -6, seconds: 0.3 });
    expect(m.used["sound|tick.x|1"].file).toContain("audio/sfx/source/tick.x.take1.remake.wav");
    expect(m.used["line|L2.02|0"]).toMatchObject({ by: "audio/voice/cuts", cut: null, seconds: 0.4 });
    expect(m.used["sound|tail.x|0"]).toMatchObject({ cut: null, seconds: 0.25 });
    expect(Object.keys(m.missing).sort()).toEqual(["line|L3.03|0", "sound|gone.x|0", "sound|tick.y|0"]);
    expect(m.missing["sound|gone.x|0"]).toContain("the list's source of this piece is not there");
    // The piece is 0.3 s long and starts at tick 6 (0.1 s): heard from 0.1 to 0.4 s and silent after, where the
    // whole source (2.5 s, its two sounds at 0.5 and 1.5 s) would still be sounding at 0.6 to 0.8 s.
    const at = (from: number, to: number) => rms(m.left, Math.round(from * RATE), Math.round(to * RATE));
    expect(at(0.15, 0.35)).toBeGreaterThan(0.001);
    expect(at(0.45, 0.95)).toBe(0);
    expect(at(1.0, 1.35)).toBeGreaterThan(0.001); // the line, 1.0 to 1.4 s
    expect(at(1.55, 1.7)).toBeGreaterThan(0.001); // tail.x, 1.5 to 1.75 s
    expect(at(1.8, 3.0)).toBe(0);
    expect(m.used["sound|tick.x|1"]).toMatchObject({ road: "b", sourceSeconds: 2.5 });
    expect(m.used["line|L2.02|0"]).toMatchObject({ road: "whole" });
    const again = mixTake(take2, cfg, { base, reverb: false });
    expect(sha256(wavBytes(again.left, again.right))).toBe(sha256(wavBytes(m.left, m.right)));
  }, slow);
  it("plays a piece's own cut whole, with no gain and no fade added, and names the road each sound took", () => {
    const base = madeUp();
    const manifest = readManifest(base);
    const of = (id: string) => candidates(plainRow({ tick: 0, id }), cfg, { base, manifest })[0];
    expect(OWN_CUT_WITHIN_SECONDS).toBe(0.03);
    // Road a: in a folder named cuts and of the piece's length, within 0.03 s; for a loop shipped wrapped, of its loop's stretch.
    expect(roadOf(of("own.x"), 0.3).road).toBe("a");
    expect(roadOf(of("own.x"), 0.329).road).toBe("a");
    expect(roadOf(of("own.x"), 0.34).road).toBe("b");
    expect(roadOf(of("loop.x"), 1).road).toBe("a");
    expect(roadOf(of("loop.x"), 1.5).road).toBe("b");
    // Road b: a whole take as long as its piece, outside a cuts folder, keeps the gain it ships at; a file in a
    // cuts folder that is not of the piece's length is cut by the record.
    expect(roadOf(of("same.x"), 0.3)).toMatchObject({ road: "b", why: expect.stringContaining("not in a folder named cuts") });
    expect(roadOf(of("long.x"), 0.8)).toMatchObject({ road: "b", why: expect.stringContaining("not of the piece's length") });
    expect(roadOf(of("tick.x"), 2.5).road).toBe("b");
    expect(roadOf(candidates(plainRow({ tick: 0, id: "L1.01", kind: "line" }), cfg, { base, manifest })[0], 0.5).road).toBe("a");
    expect(roadOf(candidates(plainRow({ tick: 0, id: "L2.02", kind: "line" }), cfg, { base, manifest })[0], 0.4).road).toBe("whole");
    const quiet = { ...cfg, mix: { ...cfg.mix, programLufs: -60 } };
    const one = (id: string, kind = "sound") => mixTake(take([{ tick: 0, id, kind }], 60), quiet, { base, reverb: false });
    const own = one("own.x"), same = one("same.x"), long = one("long.x"), line = one("L1.01", "line");
    // The record of the list would cut own.x to 0.1 s and turn it down 6 dB; its own cut is played whole as it is.
    expect(own.used["sound|own.x|0"]).toMatchObject({ road: "a", cut: null, gainDb: 0, seconds: 0.3, sourceSeconds: 0.3 });
    expect(own.used["sound|own.x|0"].file).toContain("audio/sfx/cuts/own.x.piece1.wav");
    expect(same.used["sound|same.x|0"]).toMatchObject({ road: "b", cut: null, gainDb: -6, seconds: 0.3 });
    expect(long.used["sound|long.x|0"]).toMatchObject({ road: "b", cut: { start: 0.2, end: 0.5 }, gainDb: 0, seconds: 0.3, sourceSeconds: 0.8 });
    expect(line.used["line|L1.01|0"]).toMatchObject({ road: "a", seconds: 0.5 });
    // The same tone by the two roads in one mix: the take turned down 6 dB by the record stands 6 dB under the own cut.
    const both = mixTake(take([{ tick: 0, id: "own.x" }, { tick: 30, id: "same.x" }], 60), quiet, { base, reverb: false });
    const db = (m: { left: Float32Array }, from: number, to: number) => 20 * Math.log10(rms(m.left, Math.round(from * RATE), Math.round(to * RATE)));
    expect(db(both, 0.05, 0.25) - db(both, 0.55, 0.75)).toBeCloseTo(6, 1);
    const level = (m: { left: Float32Array }) => db(m, 0.05, 0.25);
    // No fade added to an own cut: its last 0.02 s are as loud as its middle, where a stretch cut by the record is faded out.
    const end = (m: { left: Float32Array }) => db(m, 0.28, 0.3);
    expect(end(own)).toBeGreaterThan(level(own) - 1);
    expect(end(long)).toBeLessThan(level(long) - 3);
  }, slow);
  it("hears from the take's head when it has one, else from the seat", () => {
    const t = { ...take([]), ticks: 2, tracks: { head: { width: 6, rows: [0, 1, 2, 0, 0, 0, 3, 4, 5, 0, 0, 0, 6, 7, 8, 0, 0, 0] } } };
    expect(listenerOf(t, cfg)(1)).toEqual([3, 4, 5]);
    expect(listenerOf(take([]), cfg)(0)).toEqual([0, cfg.seat.eyeHeightM, cfg.seat.tableDiameterM / 2 + 0.3]);
  });
  it("reads a take of the game: the night's rows counted from the take's first tick, the head from world.hands", () => {
    const world = { format: "vr-poker-world-take", version: 1, preset: "hand.ante", seed: 7, startTick: 100, ticks: 60, clock: take([]).clock, sound: [{ tick: 0, id: "bed.room_tone", loop: true, key: "bed" }, { tick: 130, id: "E1.02", kind: "line" }], slices: { hands: [[0, { head: { p: [0, 1.2, 0.9], q: [0, 0, 0, 1] } }], [20, { head: { p: [0.1, 1.25, 0.8], q: [0, 0, 0, 1] } }]] } };
    expect(soundLogOf(world).map((r: { tick: number }) => r.tick)).toEqual([-100, 30]);
    expect(soundLogOf(take([{ tick: 3, id: "a" }]))).toEqual([{ tick: 3, id: "a" }]);
    expect(() => soundLogOf({ ...world, format: "something-else" })).toThrow(/format is something-else/);
    expect(() => soundLogOf({ format: "vr-poker-take" })).toThrow(/Not a take/);
    const head = listenerOf(world, cfg);
    expect(head(-5)).toEqual([0, 1.2, 0.9]);
    expect(head(19)).toEqual([0, 1.2, 0.9]);
    expect(head(20)).toEqual([0.1, 1.25, 0.8]);
    expect(head(59)).toEqual([0.1, 1.25, 0.8]);
    const m = mixTake(world, cfg, { base: join(dir, "no-repo") });
    expect(m.left).toHaveLength(RATE);
    expect(m.stats).toMatchObject({ silent: true, skipped: 2 });
  });
  it("mixes a take with one sound there and one missing: the missing one is logged and skipped, exit 0, the same bytes twice", () => {
    const sounds = join(dir, "sounds");
    execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "sine=frequency=600:duration=0.5", "-ar", "44100", join(dir, "chip.felt.wav")]);
    execFileSync("mkdir", ["-p", sounds]);
    execFileSync("mv", [join(dir, "chip.felt.wav"), join(sounds, "chip.felt.wav")]);
    const file = join(dir, "sound.take.json");
    writeFileSync(file, JSON.stringify(take([{ tick: 6, id: "chip.felt", at: [-0.3, 0.75, 0.1] }, { tick: 30, id: "no.file.yet" }, { tick: 40, action: "stop", id: "x", key: "nothing" }])));
    const out = join(dir, "a.wav");
    const r = tool("mix", "--take", file, "--sounds", sounds, "--out", out);
    expect(r.code, r.err).toBe(0);
    expect(r.out).toContain("1 played, 1 skipped for a missing file, 1 left out with a note");
    expect(r.out).toContain("skipped, no file yet: sound no.file.yet take 1");
    const [audio] = probe(out);
    expect(audio).toMatchObject({ codec_name: "pcm_s16le", sample_rate: "48000", channels: 2 });
    expect(readFileSync(out).length).toBe(44 + 2 * RATE * 4);
    const rec = JSON.parse(readFileSync(`${out}.record.json`, "utf8"));
    expect(rec).toMatchObject({ what: "mix", ticks: 120, seconds: 2, mix: cfg.mix, checks: { truePeak: true, program: true } });
    expect(rec.skipped).toHaveLength(1);
    expect(rec.skipped[0]).toMatchObject({ id: "no.file.yet", tick: 30 });
    expect(Object.values(rec.used)).toHaveLength(1);
    expect(rec.output.sha256).toBe(sha256(readFileSync(out)));
    expect(Math.abs(rec.stats.lufs - cfg.mix.programLufs)).toBeLessThanOrEqual(0.5);
    expect(rec.code && rec.configSha256 && rec.machine).toBeTruthy();
    const again = tool("mix", "--take", file, "--sounds", sounds, "--out", join(dir, "b.wav"));
    expect(again.code).toBe(0);
    expect(sha256(readFileSync(join(dir, "b.wav")))).toBe(rec.output.sha256);
    // A stretch of the take: its length is the ticks asked for.
    const part = tool("mix", "--take", file, "--sounds", sounds, "--out", join(dir, "c.wav"), "--from-tick", "30", "--ticks", "60");
    expect(part.code).toBe(0);
    expect(readFileSync(join(dir, "c.wav")).length).toBe(44 + RATE * 4);
    expect(tool("mix", "--take", file, "--from-tick", "100", "--ticks", "60", "--out", join(dir, "d.wav")).code).toBe(2);
  }, slow);
  it("gives silence, and no failure, for a take whose sounds have no file at all", () => {
    const file = join(dir, "silent.take.json");
    const t = take([{ tick: 6, id: "nothing.here" }], 60);
    writeFileSync(file, JSON.stringify(t));
    const out = join(dir, "silent.wav");
    const r = tool("mix", "--take", file, "--out", out);
    expect(r.code, r.err).toBe(0);
    expect(r.out).toContain("The mix is silence");
    expect(readFileSync(out).subarray(44).every((b) => b === 0)).toBe(true);
    const m = mixTake(t, cfg, { fromTick: 0, ticks: 30 });
    expect(m.left).toHaveLength(RATE / 2);
    expect(tool("mix").code).toBe(2);
    expect(tool("mix", "--take", join(dir, "nowhere.take.json")).code).toBe(1);
  }, slow);
});

describe("clip", () => {
  it("--status names the start as the start and the true finish as the finish", () => {
    // A state as the tool wrote it before: `finished` holds the time the run STARTED.
    const old = { started: "Dec 2, 2026, 2:54 AM MT", finished: "Dec 2, 2026, 2:54 AM MT" };
    expect(whenOf(old, "Dec 2, 2026, 3:09 AM MT")).toBe("started at Dec 2, 2026, 2:54 AM MT, finished at Dec 2, 2026, 3:09 AM MT");
    // Without the clip's file the start is never passed off as the finish.
    expect(whenOf(old, null)).toBe("started at Dec 2, 2026, 2:54 AM MT, finished, at a time that is not known (the clip's file is not there)");
    // A state as it is written now holds the finish itself; the file's own time, when it can be read, comes first.
    const now = { ...old, finishedAt: "Dec 2, 2026, 3:09 AM MT" };
    expect(whenOf(now, null)).toBe("started at Dec 2, 2026, 2:54 AM MT, finished at Dec 2, 2026, 3:09 AM MT");
    expect(whenOf(now, "Dec 2, 2026, 3:10 AM MT")).toContain("finished at Dec 2, 2026, 3:10 AM MT");
    // A state carried on in a second run: the start is the first run's.
    expect(whenOf({ started: "Dec 2, 2026, 1:00 AM MT", finished: "Dec 2, 2026, 2:00 AM MT" }, "Dec 2, 2026, 2:30 AM MT")).toBe("started at Dec 2, 2026, 1:00 AM MT, finished at Dec 2, 2026, 2:30 AM MT");
  });
  it("plans a frame count equal to the length times the rate, inside the take, in chunks", () => {
    const p = planOf({ ticks: 240, tickHz: 60, fps: 30, seconds: 3, from: 15, chunk: 40, width: 1280, height: 720 });
    expect(p).toMatchObject({ from: 15, frames: 90, fps: 30, seconds: 3, ticksPerFrame: 2, fromTick: 30, ticks: 180, chunk: 40 });
    expect(p.chunks).toEqual([{ index: 0, from: 15, count: 40 }, { index: 1, from: 55, count: 40 }, { index: 2, from: 95, count: 10 }]);
    // With no length given, the take from that frame to its end.
    expect(planOf({ ticks: 240, tickHz: 60, fps: 30, width: 64, height: 36 })).toMatchObject({ frames: 120, seconds: 4, chunk: 15 });
    expect(planOf({ ticks: 240, tickHz: 60, fps: 30, from: 100, width: 64, height: 36 }).frames).toBe(20);
    expect(() => planOf({ ticks: 240, tickHz: 60, fps: 30, seconds: 0.05, width: 64, height: 36 })).toThrow(/not a whole number of frames/);
    expect(() => planOf({ ticks: 240, tickHz: 60, fps: 30, seconds: 4, from: 1, width: 64, height: 36 })).toThrow(/not all inside/);
    expect(() => planOf({ ticks: 240, tickHz: 60, fps: 30, seconds: 1, width: 65, height: 36 })).toThrow(/even width and height/);
    expect(() => planOf({ ticks: 240, tickHz: 60, fps: 25, seconds: 1, width: 64, height: 36 })).toThrow(/do not divide evenly/);
    expect(chunksOf(0, 5, 2)).toEqual([{ index: 0, from: 0, count: 2 }, { index: 1, from: 2, count: 2 }, { index: 2, from: 4, count: 1 }]);
    expect(chunksOf(0, 4, 4)).toHaveLength(1);
  });
  it("goes detached when the work would outrun one step, unless told where to run", () => {
    const stepMinutes = cfg.work.stepMinutes;
    expect(whereOf({ estimateSeconds: stepMinutes * 60 - 1, stepMinutes })).toBe("here");
    expect(whereOf({ estimateSeconds: stepMinutes * 60 + 1, stepMinutes })).toBe("detached");
    expect(whereOf({ estimateSeconds: 1e6, stepMinutes, attached: true })).toBe("here");
    expect(whereOf({ estimateSeconds: 1, stepMinutes, detached: true })).toBe("detached");
    expect(() => whereOf({ estimateSeconds: 1, stepMinutes, attached: true, detached: true })).toThrow(/not both/);
    expect(signatureOf({ take: "a", frames: 30 })).toBe(signatureOf({ take: "a", frames: 30 }));
    expect(signatureOf({ take: "a", frames: 30 })).not.toBe(signatureOf({ take: "a", frames: 31 }));
  });
  it("counts the clips a living process is drawing, but for the one asked about", () => {
    const clips = join(dir, "clips");
    const put = (name: string, state: object) => {
      mkdirSync(join(clips, name), { recursive: true });
      writeFileSync(join(clips, name, "clip.state.json"), JSON.stringify(state));
    };
    put("a", { pid: 11, finished: null });
    put("b", { pid: 12, finished: null });
    put("c", { pid: 13, finished: "Dec 2" });
    put("d", { pid: null, finished: null });
    put("e", { pid: 14, finished: null });
    mkdirSync(join(clips, "no-state"), { recursive: true });
    const living = (pid: number) => pid !== 14;
    expect(busyClips(clips, null, living)).toEqual(["a", "b"]);
    expect(busyClips(clips, "a", living)).toEqual(["b"]);
    expect(busyClips(join(dir, "nowhere"), null, living)).toEqual([]);
  });
  it("hashes a built site by each file's path and bytes, in the order of the paths", () => {
    const site = join(dir, "a-site");
    mkdirSync(join(site, "assets"), { recursive: true });
    writeFileSync(join(site, "index.html"), "<p>hello</p>");
    writeFileSync(join(site, "assets", "b.js"), "b");
    writeFileSync(join(site, "assets", "a.js"), "a");
    expect(filesOf(site)).toEqual(["assets/a.js", "assets/b.js", "index.html"]);
    const expected = createHash("sha256").update("assets/a.js\n").update("a").update("assets/b.js\n").update("b").update("index.html\n").update("<p>hello</p>").digest("hex");
    expect(siteHash(site)).toEqual({ sha256: expected, files: 3, bytes: 14 });
    writeFileSync(join(site, "assets", "a.js"), "A");
    expect(siteHash(site).sha256).not.toBe(expected);
  });
  it("draws a short clip in two runs: the first stops after one chunk, the second uses it again; H.264 in MP4 with AAC, every frame there, the frames deleted", () => {
    const name = "test.clip";
    const clips = join(dir, "made-clips"); // its own folder: what else this machine is drawing does not count
    const args = ["--preset", "phase0.still", "--seconds", "0.5", "--tier", "rough", "--format", "64x36", "--chunk", "8", "--name", name, "--dir", clips, "--attached"];
    const first = tool("clip", ...args, "--max-chunks", "1");
    expect(first.code, first.err).toBe(0);
    expect(first.out).toContain("1 of 2 chunks are done");
    expect(existsSync(join(clips, `${name}.mp4`))).toBe(false);
    expect(readdirSync(join(clips, name)).sort()).toEqual(["chunk-0000.mp4", "clip.state.json", "site", "take.json"]);
    const begun = JSON.parse(readFileSync(join(clips, name, "clip.state.json"), "utf8"));
    expect(begun.site.sha256).toBe(siteHash(join(clips, name, "site")).sha256);
    expect(existsSync(join(clips, name, "site", "index.html"))).toBe(true);
    const status = tool("clip", "--status", name, "--dir", clips);
    expect(status.out).toContain("1 of 2 chunks, 8 of 15 frames");
    const second = tool("clip", ...args);
    expect(second.code, second.err).toBe(0);
    expect(second.out).toContain("15 frames = 0.5 s x 30");
    expect(second.out).toContain("1 chunks used again");
    expect(second.out).toContain("carrying on, 1 of 2 chunks are done");
    const out = join(clips, `${name}.mp4`);
    const streams = probe(out);
    const video = streams.find((s) => s.codec_type === "video")!;
    const audio = streams.find((s) => s.codec_type === "audio")!;
    expect(video).toMatchObject({ codec_name: "h264", width: 64, height: 36, pix_fmt: "yuv420p", r_frame_rate: "30/1", nb_read_packets: "15" });
    expect(audio).toMatchObject({ codec_name: "aac", sample_rate: "48000", channels: 2 });
    const rec = JSON.parse(readFileSync(`${out}.record.json`, "utf8"));
    expect(rec).toMatchObject({ what: "clip", frames: 15, fps: 30, seconds: 0.5, frameCountIsLengthTimesRate: true, drawnAlone: true, chunks: 2, chunksUsedAgain: 1, framesDeleted: true, tier: "rough", view: "eyes" });
    expect(rec.format).toMatchObject({ width: 64, height: 36 });
    expect(rec.site.sha256).toBe(begun.site.sha256); // drawn from the built copy the clip began with
    expect(rec.output.sha256).toBe(sha256(readFileSync(out)));
    expect(rec.code && rec.configSha256 && rec.machine && rec.browser && rec.take.sha256).toBeTruthy();
    expect(readdirSync(join(clips, name)).sort()).toEqual(["clip.state.json", "sound.wav", "take.json"]);
    // Asked again, nothing is drawn again.
    const third = tool("clip", ...args);
    expect(third.code).toBe(0);
    expect(third.out).toContain("is already made");
    const ended = tool("clip", "--status", name, "--dir", clips).out;
    expect(ended).toContain("started at ");
    expect(ended).toContain(", finished at ");
    expect(tool("clip", "--status", name).code).toBe(1); // nothing of that name in out/work/clips
    expect(tool("clip", "--preset", "phase0.still", "--format", "65x36").code).toBe(2);
    expect(tool("clip", "--attached", "--detached").code).toBe(2);
  }, slow);
});
