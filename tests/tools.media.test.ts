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
import { RATE, OWN, plainRow, integratedLufs, truePeakDb, placeOf, classOf, voicesOf, renderMix, wavBytes } from "../tools/lib/mixer.mjs";
// @ts-expect-error plain JavaScript helper command
import { candidates, listenerOf, mixTake, soundLogOf } from "../tools/mix.mjs";
// @ts-expect-error plain JavaScript helper command
import { chunksOf, planOf, whereOf, signatureOf, busyClips } from "../tools/clip.mjs";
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
    const left = placeOf([-1, 1.2, 0.9], here);
    const right = placeOf([1, 1.2, 0.9], here);
    const ahead = placeOf([0, 1.2, -1.1], here);
    expect(left.left).toBeCloseTo(1, 6);
    expect(left.right).toBeCloseTo(0, 6);
    expect(right.right).toBeCloseTo(1, 6);
    expect(ahead.left).toBeCloseTo(ahead.right, 6);
    expect(ahead.distanceM).toBeCloseTo(2, 6);
    expect(ahead.fall).toBeCloseTo(OWN.referenceDistanceM / 2, 6);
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
    const once = () => renderMix({ events, ticks: 240, tickHz: 60, mix: cfg.mix, load: load(bank), listener: () => [0, 1.2, 0.9], bedIds: new Set(["room.tone"]) });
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
  it("puts a placed sound more in the ear it is nearer to", () => {
    const bank = { "chip.felt": sine(2000, 0.5, -20) };
    const m = renderMix({ events: [{ tick: 0, id: "chip.felt", at: [-0.8, 1.2, 0.9] }], ticks: 60, tickHz: 60, mix: cfg.mix, load: load(bank), listener: () => [0, 1.2, 0.9], reverb: false });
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
    const m = renderMix({ events: [{ tick: 3, id: "a" }, { tick: 9, id: "b" }], ticks: 120, tickHz: 60, mix: cfg.mix, load: () => null });
    expect(m.stats).toMatchObject({ silent: true, played: 0, skipped: 2, samples: 2 * RATE });
    expect(rms(m.left)).toBe(0);
    const bytes = wavBytes(m.left, m.right);
    expect(bytes.length).toBe(44 + 2 * RATE * 2 * 2);
    expect(bytes.toString("latin1", 0, 4)).toBe("RIFF");
  });
});

describe("mix", () => {
  const take = (events: unknown[], ticks = 120) => ({ format: "vr-poker-take", version: 1, preset: "test.sound", seed: 7, ticks, hands: [], clock: { tickHz: 60, physicsSubsteps: 2, captureFps: 30, puppetStepHz: 15, faceStepHz: 15 }, tracks: {}, events, disturbances: [] });
  it("reads the WAV sources under audio/, the remake of a take first, never the files that ship", () => {
    const base = "/repo";
    expect(candidates(plainRow({ tick: 0, id: "chip.felt", take: 2 }), cfg, { base })).toEqual(["/repo/audio/sfx/source/chip.felt.take3.remake.wav", "/repo/audio/sfx/source/chip.felt.take3.wav"]);
    expect(candidates(plainRow({ tick: 0, id: "sal.hello", kind: "line" }), cfg, { base })[0]).toBe("/repo/audio/voice/source/sal.hello.take1.wav");
    const piece = cfg.music.radio[0];
    expect(candidates(plainRow({ tick: 0, id: piece.id, kind: "music" }), cfg, { base })).toEqual([join(base, cfg.music.sourceDir, piece.file)]);
    expect(candidates(plainRow({ tick: 0, id: "chip.felt" }), cfg, { base, sounds: "/s" }).slice(0, 2)).toEqual(["/s/chip.felt.take1.wav", "/s/chip.felt.wav"]);
    for (const row of [{ tick: 0, id: "a" }, { tick: 0, id: "b", kind: "line" }, { tick: 0, id: piece.id, kind: "music" }]) for (const f of candidates(plainRow(row), cfg, { base })) expect(f).not.toContain("public/");
  });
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
    expect(tool("clip", "--status", name, "--dir", clips).out).toContain("finished");
    expect(tool("clip", "--status", name).code).toBe(1); // nothing of that name in out/work/clips
    expect(tool("clip", "--preset", "phase0.still", "--format", "65x36").code).toBe(2);
    expect(tool("clip", "--attached", "--detached").code).toBe(2);
  }, slow);
});
