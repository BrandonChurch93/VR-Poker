// Live playing (kit/12-SOUND.md, section 8), on a made-up AudioContext: no sound device and no wall
// time. These tests say what was built, connected and started; nobody here can hear, and none of
// them says how anything sounds.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { addSound, type FrameInfo, type SoundEvent, type World } from "../src/core/world";
import { busOf, createSound, levelClassOf, SOUND } from "../src/sound/index";
import { trimGainOf } from "../src/sound/levels";
import { radioRound } from "../src/sound/radio";
import { roomEars, roomTailOverDryDb } from "../src/sound/room";
import { createPlayer, guardCounter, guardCurve, guardOut } from "../src/sound/player";
import { LIMITER_NAME } from "../src/sound/limiter";
import { FakeAnalyser, FakeAudio, FakeConvolver, FakeFilter, FakeGain, FakeNode, FakePanner, FakeShaper, FakeSource, giveWorklet, settle, type FakeBuffer } from "../src/sound/testing/fake-audio";
import { madeUpSite, stepNight, type NightOptions, type SiteOptions } from "../src/sound/testing/night";
import { TUNING } from "../src/sound/tuning";

const live: FrameInfo = { tick: 0, shutter: 0, next: null, frame: -1, seed: 1987, tier: "rough", diagnostic: "none", captions: true };
const db = (v: number) => Math.pow(10, v / 20);
const hz = config.clock.tickHz;

const page = async (options: SiteOptions = {}, sit = true, decodedLinesMb?: number, worklet?: Parameters<typeof giveWorklet>[1]) => {
  const site = madeUpSite(options);
  const audio = new FakeAudio();
  // The limiter's program (M41) is loaded only where a test gives the made-up context the way to.
  const limiter = worklet ? giveWorklet(audio, worklet) : null;
  let contexts = 0;
  const sound = createSound({ makeAudio: () => (contexts++, audio), fetchBytes: site.fetchBytes, log: () => {} }, { shipped: true, decodedLinesMb });
  await sound.prepare();
  await sound.parts().loader?.idle();
  if (sit) {
    sound.sitDown();
    await settle();
  }
  /** A live night: after every tick the made-up clock moves one tick on and a frame is drawn. */
  const night = (ticks: number, more: NightOptions = {}, mode: "live" | "capture" = "live"): World =>
    stepNight(1987, mode, ticks, {
      system: sound.system,
      quietTable: true,
      ...more,
      afterTick(world, tick) {
        more.afterTick?.(world, tick);
        audio.advance(1 / hz);
        sound.system.draw?.(world, { ...live, tick, frame: mode === "capture" ? Math.floor(tick / 2) : -1 });
      },
    });
  return { site, audio, sound, night, limiter, contexts: () => contexts };
};

/** What a started source runs through on its way out: the kinds of the nodes, in order. */
const chain = (source: FakeSource): FakeNode[] => {
  const out: FakeNode[] = [];
  let at: FakeNode = source;
  for (;;) {
    const next = at.outputs.find((o): o is FakeNode => o instanceof FakeNode);
    if (!next) return out;
    out.push(next);
    at = next;
    if (out.length > 12) return out;
  }
};
const fileOf = (s: FakeSource) => (s.buffer as FakeBuffer).duration;
const startsOf = (audio: FakeAudio, seconds: number) => audio.starts.filter((s) => Math.abs(fileOf(s) - seconds) < 1e-6);

describe("silent until Sit down", () => {
  it("plays nothing, and does not wake the audio, before the press", async () => {
    const { audio, sound, night } = await page({}, false);
    night(120);
    expect(audio.state).toBe("suspended");
    expect(audio.resumes).toBe(0);
    expect(audio.starts.length).toBe(0);
    expect((sound.parts().player?.master as FakeGain).gain.value).toBe(0);
    expect(sound.statsLine()).toContain('silent until "Sit down"');
  });
  it("wakes the audio in the press and plays from then on", async () => {
    const { audio, sound, night } = await page({}, false);
    expect(sound.sitDown()).toBe(true);
    await settle();
    expect(audio.resumes).toBe(1);
    expect(audio.state).toBe("running");
    night(120);
    expect(audio.starts.length).toBeGreaterThan(4);
    expect((sound.parts().player?.master as FakeGain).gain.value).toBe(1);
    expect((sound.parts().player?.master as FakeGain).reaches(audio.destination)).toBe(true);
  });
  it("opens the master to mix.pageMasterDb, which is 0 dB today: one number in the config, and no other (M41, point 2)", async () => {
    expect(config.mix.pageMasterDb).toBe(0);
    const { sound } = await page({}, false);
    expect(sound.parts().player?.masterLevel).toBe(1);
    // The player reads the config's number and nothing else: with another number the master opens to it.
    const loader = sound.parts().loader as NonNullable<ReturnType<typeof sound.parts>["loader"]>;
    for (const db of [-3.5, 0, -6]) {
      const audio = new FakeAudio();
      const player = createPlayer({ audio, loader, config: { ...config, mix: { ...config.mix, pageMasterDb: db } }, clock: clockNumbers(config) });
      expect((player.master as FakeGain).gain.value).toBe(0);
      await player.resume();
      audio.advance(1);
      expect(player.masterLevel).toBeCloseTo(Math.pow(10, db / 20), 12);
      expect((player.master as FakeGain).gain.value).toBeCloseTo(Math.pow(10, db / 20), 9);
    }
  });
  it("is silent again when the player stands up, and plays again at the next press", async () => {
    const { audio, sound, night } = await page();
    night(60);
    const before = audio.starts.length;
    sound.standUp();
    expect((sound.parts().player?.master as FakeGain).gain.value).toBe(0);
    expect(sound.parts().player?.stats().playing).toBe(0);
    expect(audio.starts.every((s) => s.stopped !== null)).toBe(true);
    night(60);
    expect(audio.starts.length).toBe(before);
    sound.sitDown();
    await settle();
    night(60);
    expect(audio.starts.length).toBeGreaterThan(before);
    expect((sound.parts().player?.master as FakeGain).gain.value).toBe(1);
  });
  it("holds a browser's audio that runs without a press until the press", async () => {
    const site = madeUpSite();
    const audio = new FakeAudio();
    audio.state = "running";
    const sound = createSound({ makeAudio: () => audio, fetchBytes: site.fetchBytes, log: () => {} }, { shipped: true });
    await sound.prepare();
    expect(audio.state).toBe("suspended");
    expect(audio.resumes).toBe(0);
  });
});

describe("in capture nothing plays", () => {
  it("starts no source for a capture's world, though the log is written all the same", async () => {
    const { audio, night } = await page();
    const world = night(600, { quietTable: false, lines: [{ tick: 100, speaker: "Sal", lineId: "A1.01", ticks: 90 }] }, "capture");
    expect(world.sound.events.length).toBeGreaterThan(20);
    expect(audio.starts.length).toBe(0);
    expect(audio.made.filter((n) => n instanceof FakeSource).length).toBe(0);
  });
  it("makes no audio context at all where the page never asks for the sound, as a capture does not", () => {
    const site = madeUpSite();
    let contexts = 0;
    const sound = createSound({ makeAudio: () => (contexts++, new FakeAudio()), fetchBytes: site.fetchBytes, log: () => {} });
    const world = stepNight(1987, "capture", 300, { system: sound.system, afterTick: (w, tick) => sound.system.draw?.(w, { ...live, tick, frame: tick }) });
    expect(world.sound.events.length).toBeGreaterThan(5);
    expect(contexts).toBe(0);
    expect(site.asked).toEqual([]);
  });
  it("reads a line's length for a capture from the list alone, the same as live play has it", async () => {
    const site = madeUpSite({ lineSeconds: 2.25 });
    let contexts = 0;
    const capture = createSound({ makeAudio: () => (contexts++, new FakeAudio()), fetchBytes: site.fetchBytes, log: () => {} });
    expect(capture.lineSeconds("A1.01")).toBeUndefined();
    await capture.prepareList();
    expect(capture.lineSeconds("A1.01")).toBe(2.25);
    expect(capture.lineSeconds("B1.01")).toBeUndefined();
    expect(contexts).toBe(0);
    expect(site.asked).toEqual(["audio/manifest.json"]);
    const { sound } = await page({ lineSeconds: 2.25 });
    expect(sound.lineSeconds("A1.01")).toBe(2.25);
  });
  it("leaves the log untouched: the night played live gives the log of the night captured", async () => {
    const lines = [{ tick: 100, speaker: "Sal" as const, lineId: "A1.01", ticks: 90 }];
    const { night } = await page();
    const played = night(900, { quietTable: false, lines });
    const captured = stepNight(1987, "capture", 900, { lines });
    expect(JSON.stringify(played.sound.events)).toBe(JSON.stringify(captured.sound.events));
  });
});

describe("every sound from its place, heard from the player's head", () => {
  it("places a voice at the man's mouth and the beds at their things; the room tone is everywhere", async () => {
    const { audio, night } = await page();
    // Read while he is still speaking: what has ended is taken out of the graph.
    const world = night(140, { lines: [{ tick: 100, speaker: "Vince", lineId: "A1.01", ticks: 90 }] });
    const row = world.sound.events.find((e) => e.kind === "line");
    const voice = startsOf(audio, 1.5)[0];
    const panner = chain(voice).find((n): n is FakePanner => n instanceof FakePanner);
    expect(panner?.at).toEqual(row?.at);
    expect(panner?.panningModel).toBe("HRTF");
    // Vince sits at the player's left.
    expect(panner?.at[0]).toBeLessThan(0);
    const beds = startsOf(audio, 8);
    const placed = beds.filter((s) => chain(s).some((n) => n instanceof FakePanner));
    // Room tone, fan motor, neon, street: all but the room tone have a place. The radio's static is not
    // among them: it sounds only in the gap between two pieces (M57), and no piece has ended yet.
    expect(beds.length).toBe(4);
    expect(placed.length).toBe(3);
  });
  it("moves the listener with the player's head", async () => {
    const { audio, night } = await page();
    // The head a little to the right and turned a quarter turn to the left about the upright axis.
    night(10, { afterTick: (world) => void (world.hands.head = { p: [0.2, 1.3, 0.9], q: [0, Math.SQRT1_2, 0, Math.SQRT1_2] }) });
    const l = audio.listener;
    expect([l.positionX.value, l.positionY.value, l.positionZ.value]).toEqual([0.2, 1.3, 0.9]);
    // Looking down -z, turned a quarter turn about +y: now looking down -x. Up stays up.
    expect(l.forwardX.value).toBeCloseTo(-1, 9);
    expect(l.forwardZ.value).toBeCloseTo(0, 9);
    expect([l.upX.value, l.upY.value, l.upZ.value].map((v) => Math.round(v * 1e9) / 1e9)).toEqual([0, 1, 0]);
  });
  it("follows a sound carried in a hand", async () => {
    const { audio, night } = await page();
    // The made-up night deals a card from the right hand on tick 23; the hand moves on every tick.
    night(30, { quietTable: false, afterTick: (w, tick) => void (w.hands.right.wrist.p = [tick * 0.01, 0.9, 0.3]) });
    const deal = startsOf(audio, 0.4).find((s) => chain(s).some((n) => n instanceof FakePanner)) as FakeSource;
    const panner = chain(deal).find((n): n is FakePanner => n instanceof FakePanner);
    expect(panner?.at[0]).toBeCloseTo(0.3, 9);
    expect(panner?.at[1]).toBe(0.9);
  });
});

describe("levels by mix", () => {
  it("sets no level on a bus: the four stand at 1, and the row's own gain carries the level of its class", async () => {
    const { sound } = await page();
    const buses = sound.parts().player?.buses as unknown as Record<string, FakeGain>;
    for (const name of ["voice", "effects", "beds", "radio"]) expect(buses[name].gain.value, name).toBe(1);
    expect(busOf({ id: "A1.01", kind: "line" })).toBe("voice");
    expect(busOf({ id: "bed.street", kind: "sound" })).toBe("beds");
    expect(busOf({ id: "fan.tick", kind: "sound" })).toBe("beds");
    expect(busOf({ id: "cards.deal", kind: "sound" })).toBe("effects");
    // A loop of a thing done at the table is no bed (decision B60).
    expect(busOf({ id: "pour.stream", kind: "sound" })).toBe("effects");
    expect(busOf({ id: "radio.apero_hour", kind: "music" })).toBe("radio");
    // The static is a bed by its level and comes out of the radio's speaker.
    expect(busOf({ id: "bed.radio_static", kind: "sound" })).toBe("radio");
    expect(levelClassOf({ id: "bed.radio_static", kind: "sound" })).toBe("bed");
    expect(levelClassOf({ id: "tape.hiss", kind: "sound" })).toBe("sound");
  });
  it("brings a bed to mix.bedsBelowVoiceDb under mix.voiceLufs by its listed loudness, wherever it is", async () => {
    const listed = { "bed.street": [{ lufs: -31.5, peakDb: -12 }], "bed.radio_static": [{ lufs: -50, lufsAfterBand: -47.5, peakDb: -30 }], "bed.room_tone": [{ lufs: -43 }] };
    const { audio, sound, night } = await page({ listed });
    const world = night(30);
    const gainOf = (id: string) => {
      const at = world.sound.events.filter((e) => e.action === "play").findIndex((e) => e.id === id);
      // The made-up night starts its beds in the log's order; every one is an 8 s file.
      const source = audio.starts.filter((s) => fileOf(s) === 8)[world.sound.events.filter((e) => e.action === "play" && SOUND.get(e.id)?.loop).findIndex((e) => e.id === id)];
      expect(at).toBeGreaterThanOrEqual(0);
      return { gain: chain(source)[0] as FakeGain, panner: chain(source).find((n): n is FakePanner => n instanceof FakePanner) };
    };
    const target = config.mix.voiceLufs - config.mix.bedsBelowVoiceDb;
    // Each bed stands its own trim of config mix.trimDb under the level of its class (M58): the trim is in the row's gain.
    const trim = (id: string) => trimGainOf(id, config.mix);
    expect(gainOf("bed.street").gain.gain.value).toBeCloseTo(db(target - -31.5) * trim("bed.street"), 12);
    expect(gainOf("bed.room_tone").gain.gain.value).toBeCloseTo(1 * trim("bed.room_tone"), 12);
    // A bed keeps its place and its level: the panner does not turn it down with distance.
    expect(gainOf("bed.street").panner?.rolloffFactor).toBe(0);
    // A bed the list gives no loudness plays as before M31 (24 dB down, falling with distance) and is counted.
    expect(gainOf("bed.neon").gain.gain.value).toBeCloseTo(db(-config.mix.bedsBelowVoiceDb) * trim("bed.neon"), 12);
    expect(gainOf("bed.neon").panner?.rolloffFactor).toBe(TUNING.pannerRolloff);
    const stats = sound.parts().player?.stats();
    // bed.fan_motor and bed.neon, and each fan.tick so far.
    expect(stats?.noLevel).toBe(2 + world.sound.events.filter((e) => e.id === "fan.tick").length);
    expect(sound.statsLine()).toContain(`${stats?.noLevel} played with no listed level`);
  });
  it("holds a line under mix.truePeakMaxDb by its listed peak, and counts it (decision B50)", async () => {
    // By loudness the line would get +7 dB; its peak of -3 allows +2.
    const { audio, sound, night } = await page({ listed: { "A1.01": [{ lufs: -26, peakDb: -3 }], "A1.02": [{ lufs: -17, peakDb: -6 }] } });
    // Read while both still speak: what has ended is taken out of the graph.
    night(150, { lines: [{ tick: 100, speaker: "Sal", lineId: "A1.01", ticks: 90 }, { tick: 120, speaker: "Vince", lineId: "A1.02", ticks: 90 }] });
    const [held, free] = startsOf(audio, 1.5).map((s) => chain(s)[0] as FakeGain);
    const top = (g: FakeGain) => Math.max(...g.gain.calls.map((c) => c.value));
    expect(top(held)).toBeCloseTo(db(config.mix.truePeakMaxDb - -3), 12);
    expect(top(free)).toBeCloseTo(db(config.mix.voiceLufs - -17), 12);
    expect(sound.parts().player?.stats().heldByPeak).toBe(1);
    expect(sound.statsLine()).toContain("1 lines held by their peak");
  });
  it("turns the table's sounds down by mix.voiceOverRestMinDb while a voice sounds, and back after", async () => {
    const { sound, night } = await page();
    const effects = (sound.parts().player?.buses as unknown as Record<string, FakeGain>).effects;
    const seen: number[] = [];
    // The made-up line's file is 1.5 seconds: 90 ticks from tick 100.
    night(260, { lines: [{ tick: 100, speaker: "Sal", lineId: "A1.01", ticks: 90 }], afterTick: (_w, tick) => void (tick === 99 || tick === 150 || tick === 259 ? seen.push(effects.gain.value) : 0) });
    // Read before that tick's frame: tick 99 before the line, 150 inside it, 259 after it.
    expect(seen[0]).toBe(1);
    expect(seen[1]).toBeCloseTo(db(-config.mix.voiceOverRestMinDb), 12);
    expect(seen[2]).toBe(1);
  });
  it("brings a line to mix.voiceLufs from its measured loudness, and plays a sound at the level in its row", async () => {
    const { audio, night } = await page();
    const world = night(140, { quietTable: false, lines: [{ tick: 100, speaker: "Sal", lineId: "A1.01", ticks: 90 }] });
    const voiceGain = chain(startsOf(audio, 1.5)[0])[0] as FakeGain;
    // The made-up list says the line measures -23 LUFS.
    expect(voiceGain.gain.value).toBeCloseTo(db(config.mix.voiceLufs - -23), 12);
    const deals = world.sound.events.filter((e) => e.id === "cards.deal");
    expect(deals.length).toBeGreaterThan(3);
    // Every gain node that was made, by the level it was last sent to before any fade out.
    const levels = audio.made.filter((n): n is FakeGain => n instanceof FakeGain).map((g) => g.gain.calls.find((c) => c.value > 0)?.value);
    for (const d of deals) expect(levels).toContain(d.gain);
  });
});

describe("the pieces and the loops", () => {
  it("plays the piece the row names", async () => {
    const { audio, sound, night } = await page();
    const world = night(400, { quietTable: false });
    const loader = sound.parts().loader;
    const deals = world.sound.events.filter((e) => e.id === "cards.deal");
    const buffers = audio.starts.map((s) => s.buffer);
    expect(new Set(deals.map((d) => d.take)).size).toBeGreaterThan(1);
    for (const d of deals) expect(buffers).toContain(loader?.buffer("cards.deal", d.take));
  });
  it("loops a bed between the list's loop points", async () => {
    const { audio, night } = await page();
    night(5);
    const beds = startsOf(audio, 8);
    // The four beds of the room; the static waits for the radio's first gap (M57).
    expect(beds.length).toBe(4);
    for (const b of beds) {
      expect(b.loop).toBe(true);
      expect(b.loopStart).toBe(1);
      expect(b.loopEnd).toBe(7);
      expect(b.stopped).toBeNull();
    }
    expect(startsOf(audio, 0.4).every((s) => !s.loop)).toBe(true);
  });
  it("stops a line that is cut off, and lets go of what has ended", async () => {
    const { audio, sound, night } = await page();
    night(700, { lines: [{ tick: 100, speaker: "Sal", lineId: "A1.01", ticks: 90, cut: 130 }, { tick: 300, speaker: "Sal", lineId: "A1.02", ticks: 90 }] });
    const [cut, whole] = startsOf(audio, 1.5);
    expect(cut.stopped).not.toBeNull();
    // The cut is in the log on tick 130; its fade is a whole number of ticks.
    expect(cut.stopped as number).toBeCloseTo((130 + Math.round(TUNING.lineCutFadeSeconds * hz)) / hz, 9);
    expect(whole.stopped).toBeNull();
    // Both have ended by now and were taken out of the graph.
    expect(cut.connected).toBe(false);
    expect(whole.connected).toBe(false);
    expect(sound.parts().player?.sounding()).not.toContain("line:Sal");
  });
  // THE TRIAL of the lead's B3745 (2) (Dec 8, 2026): before it this row ended "and starts it where the night has come
  // to" and read nine ticks into the file. If the trial is taken back, this row goes back with it.
  it("holds a line that is fetched and not decoded, decodes it, and starts it at its own first sample", async () => {
    // Room for one decoded line of 1.5 s (0.27 MB at 48 kHz, one channel): the two others stay as they came.
    // (No music on this made-up site: the line is the one thing that can be held.)
    const { audio, sound, night } = await page({ music: [] }, true, 0.3);
    const loader = sound.parts().loader;
    expect(loader?.fileState("A1.01")).toBe("loaded");
    expect(loader?.fileState("A1.02")).toBe("fetched");
    expect(sound.isLineLoaded("A1.02")).toBe(false);
    // It may be called all the same: its bytes are here.
    expect(sound.lineReady("A1.02")).toBe(true);
    const world = night(110, { lines: [{ tick: 100, speaker: "Sal", lineId: "A1.02", ticks: 90 }] });
    // The decoder has not answered inside the night's steps: the line is held, not skipped.
    expect(startsOf(audio, 1.5).length).toBe(0);
    expect(sound.parts().player?.stats().waitingForFile).toBe(1);
    expect(sound.parts().player?.stats().notLoaded).toBe(0);
    await settle();
    expect(loader?.fileState("A1.02")).toBe("loaded");
    // To make room the loader let go of a line not played yet, and never more than the budget stays decoded.
    expect(loader?.fileState("A1.01")).toBe("fetched");
    expect(loader?.stats().decodedLineMegabytes).toBeLessThanOrEqual(0.3);
    sound.system.draw?.(world, { ...live, tick: 110, frame: -1 });
    const [line] = startsOf(audio, 1.5);
    // Said on tick 100, started on the frame of tick 110: from its top, nine ticks behind the night.
    expect(line.started?.offset).toBe(0);
    expect(sound.parts().player?.stats().waitingForFile).toBe(0);
    // The log holds the line on the tick it was said, as it does with every file loaded.
    expect(world.sound.events.find((e) => e.id === "A1.02")?.tick).toBe(100);
  });
  // THE TAIL (the lead's B3771 (3), B3783 (1), (2)): the wait is by the held line's lag and no longer than what is
  // left of the held line. The same row on the loader and the player alone is in tests/livesound.demand.
  it("makes the same man's next line wait for a held line by its lag: held nine ticks, the next starts nine ticks behind the night at its own first sample, and is counted as waiting for a line, not for a file", async () => {
    const { audio, sound, night } = await page({ music: [] }, true, 0.3);
    const world = night(110, { lines: [{ tick: 100, speaker: "Sal", lineId: "A1.02", ticks: 90 }] });
    await settle();
    sound.system.draw?.(world, { ...live, tick: 110, frame: -1 });
    const [held] = startsOf(audio, 1.5);
    expect(held.started?.offset).toBe(0);
    const draw = (tick: number) => {
      audio.advance(1 / hz);
      (world as { tick: number }).tick = tick;
      world.talk.started = [];
      sound.system.draw?.(world, { ...live, tick, frame: -1 });
    };
    for (let tick = 111; tick <= 190; tick++) draw(tick);
    // Sal's next line, on the tick the first ends by the night: the row of the first with another id and tick. A row
    // of tick 190 is played on the draw of tick 191, as every row is.
    const row = world.sound.events.find((e) => e.id === "A1.02");
    expect(row?.key).toBe("line:Sal");
    world.sound.events.push({ ...(row as NonNullable<typeof row>), tick: 190, id: "D2.01" });
    draw(191);
    const waits = () => sound.parts().player?.stats() ?? { waitingForFile: NaN, waitingForLine: NaN };
    expect(startsOf(audio, 1.5).length).toBe(1);
    expect([waits().waitingForFile, waits().waitingForLine]).toEqual([0, 1]);
    await settle();
    for (let tick = 192; tick < 200; tick++) draw(tick);
    // Eight ticks on it has not started and the held line has not been told to stop.
    expect(startsOf(audio, 1.5).length).toBe(1);
    expect(held.stopped).toBeNull();
    draw(200);
    const [, next] = startsOf(audio, 1.5);
    expect(next.started?.offset).toBe(0);
    expect([waits().waitingForFile, waits().waitingForLine]).toEqual([0, 0]);
    // The next one starts no sooner than the held line's own end.
    expect(next.started?.when ?? NaN).toBeGreaterThanOrEqual((held.started?.when ?? NaN) + 1.5 - 1e-9);
  });
  it("skips a sound whose file is not loaded, counts it, and goes on", async () => {
    const { audio, sound, night } = await page({ without: [1, 2, 3, 4, 5].map((n) => `audio/opus/sfx/cards.deal.${n}.ogg`) });
    const world = night(200, { quietTable: false });
    const deals = world.sound.events.filter((e) => e.id === "cards.deal").length;
    expect(deals).toBeGreaterThan(3);
    expect(sound.parts().player?.stats().notLoaded).toBe(deals);
    expect(startsOf(audio, 8).length).toBe(4);
    expect(sound.statsLine()).toContain(`${deals} skipped for a file not loaded`);
    // The first of them are kept by name, with the tick and the state the file was in.
    const skipped = sound.parts().player?.stats().skipped ?? [];
    expect(skipped.length).toBe(Math.min(deals, TUNING.skippedKept));
    const first = world.sound.events.find((e) => e.id === "cards.deal");
    expect(skipped[0]).toEqual({ id: "cards.deal", tick: first?.tick, piece: first?.take, file: "missing" });
    expect(sound.statsLine()).toContain(`cards.deal piece ${(first?.take ?? 0) + 1} at tick ${first?.tick}: its file was missing`);
  });
});

describe("the radio and the one short room", () => {
  it("plays the radio as one small speaker: one channel, a narrow band, from its place", async () => {
    const { audio, sound, night } = await page();
    const first = radioRound(1987, 0, config)[0];
    const seconds = config.music.radio.find((p) => p.id === first)?.seconds ?? 0;
    // The piece is fetched when the radio comes to it; the made-up site answers once the test lets it.
    const world = night(120);
    expect(startsOf(audio, seconds).length).toBe(0);
    expect(sound.parts().player?.stats().waitingForFile).toBe(1);
    await sound.parts().loader?.idle();
    audio.advance(1 / hz);
    sound.system.draw?.(world, live);
    const music = startsOf(audio, seconds)[0];
    // It starts where the tune is by now, not at its beginning.
    expect(music.started?.offset).toBeCloseTo(119 / hz, 9);
    const nodes = chain(music);
    const [gain, highpass, lowpass, panner, bus] = nodes;
    expect((gain as FakeGain).channelCount).toBe(1);
    expect((gain as FakeGain).channelCountMode).toBe("explicit");
    expect([(highpass as FakeFilter).type, (highpass as FakeFilter).frequency.value]).toEqual(["highpass", TUNING.radioBandHz[0]]);
    expect([(lowpass as FakeFilter).type, (lowpass as FakeFilter).frequency.value]).toEqual(["lowpass", TUNING.radioBandHz[1]]);
    expect((panner as FakePanner).at).toEqual(world.sound.events.find((e) => e.kind === "music")?.at);
    expect(bus).toBe(sound.parts().player?.buses.radio);
    // The made-up list gives the piece no loudness, so it plays at the plain level of its class.
    expect((gain as FakeGain).gain.value).toBeCloseTo(db(-config.mix.radioBelowVoiceDb), 12);
    // No static under the piece (M57): nothing else is on the radio's speaker while it plays.
    expect(startsOf(audio, 8).filter((s) => chain(s).includes(bus)).length).toBe(0);
    expect(world.sound.events.filter((e) => e.id === "bed.radio_static")).toEqual([]);
  });
  it("plays the static of the radio's gap through the same small speaker, at the beds' level less its trim (M57)", async () => {
    // The static plays through the radio's band: it is brought to the beds' level by its loudness after the band (M39).
    const { audio, sound, night } = await page({ listed: { "bed.radio_static": [{ lufs: -50, lufsAfterBand: -47.5, peakDb: -30 }] } });
    const first = radioRound(1987, 0, config)[0];
    const seconds = config.music.radio.find((p) => p.id === first)?.seconds ?? 0;
    // To one second into the gap after the first piece: the static is up and its fade in is over.
    const world = night(Math.round((seconds + 1) * hz));
    const row = world.sound.events.find((e) => e.id === "bed.radio_static" && e.action === "play");
    expect(row?.tick).toBe(world.sound.events.find((e) => e.kind === "music" && e.action === "stop")?.tick);
    const bus = sound.parts().player?.buses.radio as unknown as FakeNode;
    const hiss = startsOf(audio, 8).find((s) => chain(s).includes(bus)) as FakeSource;
    expect(hiss).toBeDefined();
    expect(chain(hiss).filter((n) => n instanceof FakeFilter).length).toBe(2);
    const target = config.mix.voiceLufs - config.mix.bedsBelowVoiceDb;
    expect(row?.gain).toBe(trimGainOf("bed.radio_static", config.mix));
    expect((chain(hiss)[0] as FakeGain).gain.value).toBeCloseTo(db(target - -47.5) * trimGainOf("bed.radio_static", config.mix), 12);
  });
  it("plays Donnie's tape from the thing that plays it, through a wider band than the radio's and above it", async () => {
    const tape = config.music.tape;
    const { audio, sound, night } = await page({ music: [tape.id] });
    const at: [number, number, number] = [0.4, 0.8, -0.2];
    const world = night(60, {
      afterTick(w, tick) {
        if (tick === 50) addSound(w, { id: tape.id, kind: "music", key: "tape", source: "thing:boombox", at });
      },
    });
    // The tape is fetched when it is first played, and starts where it is by then.
    expect(startsOf(audio, tape.seconds).length).toBe(0);
    await sound.parts().loader?.idle();
    audio.advance(1 / hz);
    sound.system.draw?.(world, live);
    const [music] = startsOf(audio, tape.seconds);
    expect(music.started?.offset).toBeCloseTo(9 / hz, 9);
    const [gain, highpass, lowpass, panner, bus] = chain(music);
    expect((gain as FakeGain).channelCount).toBe(1);
    expect([(highpass as FakeFilter).frequency.value, (lowpass as FakeFilter).frequency.value]).toEqual(TUNING.tapeBandHz);
    expect(TUNING.tapeBandHz[0]).toBeLessThan(TUNING.radioBandHz[0]);
    expect(TUNING.tapeBandHz[1]).toBeGreaterThan(TUNING.radioBandHz[1]);
    expect((panner as FakePanner).at).toEqual(at);
    expect(bus).toBe(sound.parts().player?.buses.radio);
    expect((gain as FakeGain).gain.value).toBeCloseTo(db(TUNING.tapeAboveRadioDb - config.mix.radioBelowVoiceDb), 12);
  });
  it("feeds the voices, the table and the radio to one room of mix.roomReverbSeconds; the beds stay dry (M36)", async () => {
    const { audio, sound } = await page();
    const rooms = audio.made.filter((n): n is FakeConvolver => n instanceof FakeConvolver);
    expect(rooms.length).toBe(1);
    // The room is the one of both players: the answer of `roomEars`, one channel an ear, not scaled by the browser.
    expect(rooms[0].buffer?.duration).toBeCloseTo(config.mix.roomReverbSeconds * 2, 6);
    expect(rooms[0].buffer?.numberOfChannels).toBe(2);
    expect(rooms[0].normalize).toBe(false);
    // It is fed one channel: fed two, the browser would play each side through one ear's answer only.
    expect([rooms[0].channelCount, rooms[0].channelCountMode, rooms[0].channelInterpretation]).toEqual([1, "explicit", "speakers"]);
    expect(rooms[0].reaches(audio.destination)).toBe(true);
    // The buses carry placed sound: none of them runs into the room. The feeds do, each at 1, and the return is at 1.
    const buses = sound.parts().player?.buses as unknown as Record<string, FakeGain>;
    for (const name of ["voice", "effects", "radio", "beds"]) {
      expect(buses[name].reaches(rooms[0]), name).toBe(false);
      expect(buses[name].reaches(audio.destination), name).toBe(true);
    }
    const room = sound.parts().player?.room as unknown as { feeds: Record<string, FakeGain>; node: FakeConvolver; back: FakeGain };
    expect(room.node).toBe(rooms[0]);
    expect(Object.keys(room.feeds).sort()).toEqual(["effects", "radio", "voice"]);
    for (const name of ["voice", "effects", "radio"]) {
      expect(room.feeds[name].gain.value, name).toBe(1);
      expect(room.feeds[name].outputs, name).toEqual([rooms[0]]);
    }
    expect(room.back.gain.value).toBe(1);
    expect(rooms[0].outputs).toEqual([room.back]);
    // The answer is made from the config's numbers alone: the same on every visit, the very samples of room.ts.
    const again = (await page()).audio.made.find((n): n is FakeConvolver => n instanceof FakeConvolver);
    const ears = roomEars(config.mix.roomReverbSeconds, audio.sampleRate, config.mix.roomTailBelowDryDb);
    for (const [ch, ear] of [ears.left, ears.right].entries()) {
      const a = rooms[0].buffer?.getChannelData(ch) as Float32Array;
      expect(Array.from(again?.buffer?.getChannelData(ch) ?? [])).toEqual(Array.from(a));
      expect(Array.from(a)).toEqual(Array.from(ear));
    }
    // THE SEND'S LEVEL: with every gain on the way at 1, the level is the buffer's own. By the click measure it is mix.roomTailBelowDryDb.
    const held = { left: rooms[0].buffer?.getChannelData(0) as Float32Array, right: rooms[0].buffer?.getChannelData(1) as Float32Array };
    expect(Math.abs(roomTailOverDryDb(held, config.mix.roomReverbSeconds, audio.sampleRate) + config.mix.roomTailBelowDryDb)).toBeLessThanOrEqual(config.mix.roomTailToleranceDb);
  });
  it("takes a sound's feed to the room before its place: the panner never runs into the room (M36 point 4)", async () => {
    const { audio, sound } = await page();
    const player = sound.parts().player;
    const room = player?.room as unknown as { feeds: Record<string, FakeGain>; node: FakeConvolver };
    const at: [number, number, number] = [0.4, 0.9, -0.2];
    const row = (r: Partial<SoundEvent> & Pick<SoundEvent, "id" | "kind">): SoundEvent => ({ tick: 1, action: "play", at, source: null, gain: 1, take: 0, rate: 1, loop: false, key: null, offsetTicks: 0, fadeTicks: 0, ...r }) as SoundEvent;
    const world = { tick: 2, hands: { head: { p: [0, 1.2, 0.9], q: [0, 0, 0, 1] } }, things: { list: [] }, sound: { events: [row({ id: "cards.deal", kind: "sound" }), row({ id: "bed.room_tone", kind: "sound", loop: true, key: "bed:room_tone" })] } } as unknown as World;
    const before = audio.made.length;
    player?.sync(world);
    const made = audio.made.slice(before);
    const panners = made.filter((n): n is FakePanner => n instanceof FakePanner);
    expect(player?.stats().started).toBeGreaterThanOrEqual(1);
    expect(panners.length).toBeGreaterThanOrEqual(1);
    // No panner reaches the room: what the room is fed has no place and has not fallen with distance.
    for (const p of panners) expect(p.reaches(room.node)).toBe(false);
    // The plain sound's own gain runs into the effects feed and into its panner, side by side.
    const gains = made.filter((n): n is FakeGain => n instanceof FakeGain);
    const fed = gains.filter((g) => g.outputs.includes(room.feeds.effects));
    expect(fed.length).toBe(1);
    expect(fed[0].outputs.some((o) => o instanceof FakePanner)).toBe(true);
    // A bed feeds nothing to the room.
    expect(gains.filter((g) => g.outputs.some((o) => Object.values(room.feeds).includes(o as FakeGain))).length).toBe(1);
  });
  it("names each row it counts late, with why: past its file's end, or read too long after its tick (the manager's call 191, M101)", async () => {
    const { sound } = await page();
    const player = sound.parts().player;
    const at: [number, number, number] = [0.4, 0.9, -0.2];
    const row = (r: Partial<SoundEvent> & Pick<SoundEvent, "id" | "kind">): SoundEvent => ({ tick: 1, action: "play", at, source: null, gain: 1, take: 0, rate: 1, loop: false, key: null, offsetTicks: 0, fadeTicks: 0, ...r }) as SoundEvent;
    const hz = config.clock.tickHz;
    // The made-up file of cards.deal lasts 0.4 s. One row asks for a place one second into it; one row is on time.
    const events = [row({ id: "cards.deal", kind: "sound", offsetTicks: hz, key: "far" }), row({ id: "cards.deal", kind: "sound" })];
    const world = { tick: 2, hands: { head: { p: [0, 1.2, 0.9], q: [0, 0, 0, 1] } }, things: { list: [] }, sound: { events } } as unknown as World;
    player?.sync(world);
    expect(player?.stats().late).toBe(1);
    expect(player?.stats().started).toBe(1);
    expect(player?.stats().lateRows).toEqual([{ id: "cards.deal", key: "far", tick: 1, why: "past the file's end", intoSeconds: 1, fileSeconds: 0.4 }]);
    // A one-shot read too long after its tick (TUNING.lateSeconds) is not started, and is named.
    const lateBy = Math.round(TUNING.lateSeconds * hz) + 10;
    events.push(row({ id: "money.push", kind: "sound", tick: 3 }));
    player?.sync({ ...world, tick: 3 + 1 + lateBy } as unknown as World);
    expect(player?.stats().late).toBe(2);
    expect(player?.stats().lateRows[1]).toEqual({ id: "money.push", key: null, tick: 3, why: "came too late", intoSeconds: lateBy / hz, fileSeconds: null });
  });
});

describe("the guard at the master (decision B74)", () => {
  const threshold = db(config.mix.truePeakMaxDb);
  const ceiling = db(TUNING.guardCeilingDb);
  it("gives a sample under mix.truePeakMaxDb back as it is, and never passes its ceiling", () => {
    for (const v of [0, 0.001, 0.1, 0.5, db(-2), threshold]) {
      expect(guardOut(v, threshold, ceiling)).toBe(v);
      expect(guardOut(-v, threshold, ceiling)).toBe(-v);
    }
    let last = threshold;
    for (let v = threshold; v <= db(TUNING.guardReachDb); v += 0.001) {
      const out = guardOut(v, threshold, ceiling);
      expect(out).toBeGreaterThanOrEqual(last);
      expect(out).toBeLessThanOrEqual(ceiling);
      expect(guardOut(-v, threshold, ceiling)).toBe(-out);
      last = out;
    }
    // No step at the threshold: just over it the answer is just over it.
    expect(guardOut(threshold + 1e-6, threshold, ceiling) - threshold).toBeCloseTo(1e-6, 8);
  });
  // The manager's call M41, point 4: B74's sentence "the guard never works on a voice that sounds
  // alone" is withdrawn (A6.34 alone at Vince's mouth is over mix.truePeakMaxDb, MEASURED in B102). In
  // its stead: "when the guard works it does not bend the wave". That is the limiter's doing, held on
  // samples in tests/livesound.limiter.test.ts and tests/livesound.browser.test.ts. What this test
  // holds is where the fixed curve starts and stops.
  it("starts to work at mix.truePeakMaxDb and not under it, by one sample over the other (M41: when the guard works it does not bend the wave: the limiter in front turns the sum down); the curve's ceiling is over that and under full scale", () => {
    const threshold = db(config.mix.truePeakMaxDb);
    const ceiling = db(TUNING.guardCeilingDb);
    for (const v of [0, 0.001, 0.25, threshold * 0.999, threshold]) expect(guardOut(v, threshold, ceiling)).toBe(v);
    expect(guardOut(threshold * 1.01, threshold, ceiling)).toBeLessThan(threshold * 1.01);
    expect(TUNING.guardCeilingDb).toBeGreaterThan(config.mix.truePeakMaxDb);
    expect(TUNING.guardCeilingDb).toBeLessThanOrEqual(-0.1);
    expect(TUNING.guardReachDb).toBeGreaterThan(0);
  });
  it("is one fixed table between the master and the output, made from the config and the tuning alone", async () => {
    const { audio, sound } = await page();
    const shapers = audio.made.filter((n): n is FakeShaper => n instanceof FakeShaper);
    expect(shapers.length).toBe(1);
    const master = sound.parts().player?.master as FakeGain;
    expect(master.reaches(shapers[0])).toBe(true);
    expect(shapers[0].reaches(audio.destination)).toBe(true);
    // Nothing of the master goes round the guard: its one way to the output is the guard's. Its other
    // output is the guard's count (M37), which only reads and runs into nothing that plays.
    expect(master.outputs.length).toBe(2);
    expect(master.outputs[0]).not.toBe(audio.destination);
    expect((master.outputs[0] as FakeNode).reaches(shapers[0])).toBe(true);
    expect((master.outputs[1] as FakeNode).kind).toBe("splitter");
    expect((master.outputs[1] as FakeNode).reaches(audio.destination)).toBe(false);
    expect(shapers[0].oversample).toBe(TUNING.guardOversample);
    const curve = shapers[0].curve as Float32Array;
    expect(curve.length).toBe(TUNING.guardPoints);
    expect(Array.from(curve)).toEqual(Array.from(guardCurve(config.mix.truePeakMaxDb, TUNING.guardCeilingDb, TUNING.guardReachDb, TUNING.guardPoints)));
    // The table reads a sample brought down by the reach: its middle is silence, and it is the same both ways.
    const mid = (curve.length - 1) / 2;
    expect(curve[mid]).toBe(0);
    const reach = db(TUNING.guardReachDb);
    for (const i of [0, 100, 5000, mid - 1]) expect(curve[i]).toBeCloseTo(-curve[curve.length - 1 - i], 7);
    // A point under the threshold gives its own sample back; the last point is held under the ceiling.
    const at = mid + 400;
    expect(curve[at]).toBeCloseTo(reach * ((2 * at) / (curve.length - 1) - 1), 6);
    // The table holds 32-bit numbers: the ceiling as such a number.
    expect(curve[curve.length - 1]).toBeLessThanOrEqual(Math.fround(db(TUNING.guardCeilingDb)));
    expect(curve[curve.length - 1]).toBeGreaterThan(db(config.mix.truePeakMaxDb));
  });
});

describe("the limiter in front of the fixed curve (the manager's call M41, point 4)", () => {
  const partsOf = (audio: FakeAudio, sound: Awaited<ReturnType<typeof page>>["sound"]) => {
    const shaper = audio.made.find((n): n is FakeShaper => n instanceof FakeShaper) as FakeShaper;
    const master = sound.parts().player?.master as FakeGain;
    const into = master.outputs.filter((o): o is FakeNode => o instanceof FakeNode && o.kind !== "splitter");
    return { shaper, master, into };
  };

  it("where the browser cannot run it, the graph is master -> curve as before, and the stats line says so", async () => {
    const { audio, sound } = await page();
    const { shaper, master, into } = partsOf(audio, sound);
    expect(audio.made.some((n) => n.kind === "worklet")).toBe(false);
    // The master's one way to the output is the curve's own way in, then the curve, then the output.
    expect(into.length).toBe(1);
    expect(into[0].outputs).toEqual([shaper]);
    expect(shaper.outputs.length).toBe(1);
    expect((shaper.outputs[0] as FakeNode).reaches(audio.destination)).toBe(true);
    expect(master.reaches(audio.destination)).toBe(true);
    const stats = sound.stats().player;
    expect(stats?.limiter).toBe("off");
    expect(stats?.limiterWhy).toBe("this browser has no program on the sound's thread (audioWorklet)");
    expect(sound.statsLine()).toContain("limiter NOT on (this browser has no program on the sound's thread (audioWorklet)): the fixed curve alone");
    expect(sound.statsLine()).not.toContain("limiter on");
  });

  it("where it loads before \"Sit down\", the graph is master -> limiter -> curve -> output, with nothing round it", async () => {
    const { audio, sound, limiter } = await page({}, true, undefined, {});
    const { shaper, master, into } = partsOf(audio, sound);
    expect(limiter?.loaded.length).toBe(1);
    expect(limiter?.nodes.length).toBe(1);
    const made = limiter?.nodes[0];
    expect(made?.name).toBe(LIMITER_NAME);
    // Two channels in and two out, whatever comes: one gain for both ears needs both.
    expect(made?.options.outputChannelCount).toEqual([2]);
    expect(made?.options.channelCount).toBe(2);
    expect(made?.options.channelCountMode).toBe("explicit");
    // Its numbers are the config's and the tuning's, and no other.
    // The threshold was db(config.mix.truePeakMaxDb) until the lead's B8041 (2)(b) (Dec 15, 2026): the limiter's
    // ceiling now stands TUNING.limiterUnderDb under it, -1.35 dB by sample (0.8560517117200946 for 0.8912509381337456).
    expect(config.mix.truePeakMaxDb - TUNING.limiterUnderDb).toBeCloseTo(-1.35, 9);
    expect(made?.options.processorOptions).toEqual({ threshold: db(config.mix.truePeakMaxDb - TUNING.limiterUnderDb), lookSeconds: TUNING.limiterLookSeconds, releaseSeconds: TUNING.limiterReleaseSeconds, landOver: TUNING.limiterLandOver });
    const node = made?.node as FakeNode;
    // The master's one way out is the limiter; the limiter's one way out is the curve's way in.
    expect(into).toEqual([node]);
    expect(node.outputs.length).toBe(1);
    expect((node.outputs[0] as FakeNode).outputs).toEqual([shaper]);
    expect(master.reaches(audio.destination)).toBe(true);
    // The count (M37) still reads the master itself: before the limiter.
    expect(master.outputs.some((o) => o instanceof FakeNode && o.kind === "splitter")).toBe(true);
    expect(sound.stats().player?.limiter).toBe("on");
    expect(sound.stats().player?.limiterWhy).toBe(null);
    expect(sound.statsLine()).toContain("limiter on, the fixed curve behind it");
  });

  it("where its program does not load, the graph is master -> curve as before, and the stats line says why", async () => {
    const { audio, sound, limiter } = await page({}, true, undefined, { fails: "no such file" });
    const { shaper, into } = partsOf(audio, sound);
    expect(limiter?.loaded.length).toBe(1);
    expect(limiter?.nodes.length).toBe(0);
    expect(into.length).toBe(1);
    expect(into[0].outputs).toEqual([shaper]);
    expect(sound.stats().player?.limiter).toBe("off");
    expect(sound.statsLine()).toContain("limiter NOT on (it did not load: no such file): the fixed curve alone");
  });

  it("where its program fails on the sound's thread, it is taken out at once and the curve stands alone", async () => {
    const { audio, sound, limiter } = await page({}, true, undefined, {});
    const node = limiter?.nodes[0].node as FakeNode & { onprocessorerror?: () => void };
    expect(sound.stats().player?.limiter).toBe("on");
    node.onprocessorerror?.();
    const { shaper, master, into } = partsOf(audio, sound);
    expect(into.length).toBe(1);
    expect(into[0]).not.toBe(node);
    expect(into[0].outputs).toEqual([shaper]);
    expect(node.outputs.length).toBe(0);
    expect(master.reaches(audio.destination)).toBe(true);
    expect(sound.stats().player?.limiter).toBe("off");
    expect(sound.statsLine()).toContain("limiter NOT on (its program failed on the sound's thread): the fixed curve alone");
  });

  it("where it loads only after \"Sit down\", it is not put in under a sound: the curve alone until the next \"Sit down\"", async () => {
    let letGo: () => void = () => {};
    const hold = new Promise<void>((done) => (letGo = done));
    const { audio, sound, limiter } = await page({}, true, undefined, { hold });
    expect(sound.stats().player?.limiter).toBe("loading");
    expect(sound.statsLine()).toContain("limiter loading, the fixed curve alone until it is in");
    let parts = partsOf(audio, sound);
    expect(parts.into.length).toBe(1);
    expect(parts.into[0].outputs).toEqual([parts.shaper]);
    letGo();
    await settle();
    // Loaded, and the night is on: the graph is not touched.
    expect(limiter?.nodes.length).toBe(1);
    expect(sound.stats().player?.limiter).toBe("late");
    parts = partsOf(audio, sound);
    expect(parts.into.length).toBe(1);
    expect(parts.into[0].outputs).toEqual([parts.shaper]);
    // The player stands up and sits down again: now it is in.
    sound.parts().player?.standUp();
    await sound.parts().player?.resume();
    parts = partsOf(audio, sound);
    expect(parts.into).toEqual([limiter?.nodes[0].node]);
    expect(sound.stats().player?.limiter).toBe("on");
  });
});

describe("the guard keeps count (the manager's call M37)", () => {
  const threshold = db(config.mix.truePeakMaxDb);
  const ceiling = db(TUNING.guardCeilingDb);
  const rate = 48000;
  const counter = () => guardCounter(threshold, ceiling, rate, TUNING.guardHoldJoinSeconds);
  it("counts nothing under the threshold, and nothing at it", () => {
    const c = counter();
    c.take([Float32Array.from([0, 0.5, -0.5, threshold, -threshold]), Float32Array.from([0.1, 0.2, 0.3, 0.4, 0.5])], 0);
    expect(c.counts()).toEqual({ holds: 0, heldSeconds: 0, deepestDb: 0, unseenSeconds: 0 });
  });
  it("counts one hold for samples close together, how long it lasted, and how deep the highest sample was taken", () => {
    const c = counter();
    const left = new Float32Array(4800);
    const right = new Float32Array(4800);
    // Three samples over the threshold within 1 ms, on either side: one hold, from frame 100 to frame 140.
    left[100] = 0.95;
    right[120] = -1.2;
    left[140] = 0.9;
    c.take([left, right], 0);
    const got = c.counts();
    expect(got.holds).toBe(1);
    expect(got.heldSeconds).toBeCloseTo(41 / rate, 12);
    expect(got.deepestDb).toBeCloseTo(20 * Math.log10(guardOut(1.2, threshold, ceiling) / 1.2), 5);
    expect(got.deepestDb).toBeLessThan(-2);
  });
  it("counts two holds when the samples lie TUNING.guardHoldJoinSeconds apart or more, across two stretches", () => {
    const c = counter();
    const join = Math.round(TUNING.guardHoldJoinSeconds * rate);
    const a = new Float32Array(1000);
    a[10] = 0.95;
    const b = new Float32Array(3 * join);
    b[join - 991] = 0.95; // frame 1000 + join - 991 = join + 9: one frame short of a join after frame 10, the same hold
    b[2 * join - 991] = 0.95; // frame 2 join + 9: a whole join after the last, a new hold
    c.take([a], 0);
    c.take([b], 1000);
    expect(c.counts().holds).toBe(2);
    // The first hold lasts from frame 10 to frame join + 9; the second is one frame.
    expect(c.counts().heldSeconds).toBeCloseTo((join + 1) / rate, 12);
  });
  it("counts a stretch handed over twice once, and says how much it never saw", () => {
    const once = counter();
    const twice = counter();
    const x = new Float32Array(3000);
    for (const i of [5, 700, 2999]) x[i] = 1.1;
    once.take([x], 0);
    twice.take([x.subarray(0, 2000)], 0);
    twice.take([x.subarray(1000, 3000)], 1000);
    expect(twice.counts()).toEqual(once.counts());
    const gap = counter();
    gap.take([x.subarray(0, 1000)], 0);
    gap.take([x.subarray(2000, 3000)], 2000);
    expect(gap.counts().unseenSeconds).toBeCloseTo(1000 / rate, 12);
  });
  it("reads the master's two sides just before the guard at every drawn frame, and hands the counts out in the stats and the stats line", async () => {
    const { audio, sound } = await page();
    const player = sound.parts().player;
    const watchers = audio.made.filter((n): n is FakeAnalyser => n instanceof FakeAnalyser);
    expect(watchers.length).toBe(2);
    for (const w of watchers) expect(w.fftSize).toBe(TUNING.guardWatchFrames);
    const master = player?.master as FakeGain;
    const split = master.outputs[1] as FakeNode;
    expect(split.outputs).toEqual(watchers);
    expect(split.outputOf).toEqual([0, 1]);
    for (const w of watchers) expect(w.outputs.length).toBe(0);
    expect(player?.stats()).toMatchObject({ guardWatched: true, guardHolds: 0, guardHeldSeconds: 0, guardDeepestDb: 0, guardUnseenSeconds: 0 });
    expect(sound.statsLine()).toContain("guard held 0 times, 0.0 ms in all, deepest 0.00 dB");
    // One drawn frame with nothing over the threshold, then one in which the left side went over it for 3 samples.
    const world = { tick: 1, hands: { head: { p: [0, 1.2, 0.9], q: [0, 0, 0, 1] } }, things: { list: [] }, sound: { events: [] } } as unknown as World;
    audio.advance(0.05);
    player?.sync(world);
    expect(player?.stats().guardHolds).toBe(0);
    audio.advance(1 / hz);
    const heard = new Float32Array(TUNING.guardWatchFrames);
    heard.set([0.93, 1.0, 0.93], heard.length - 300);
    watchers[0].heard = heard;
    player?.sync(world);
    // The same samples are still in the look-back a frame later: they are not counted again.
    audio.advance(1 / hz);
    const later = new Float32Array(TUNING.guardWatchFrames);
    later.set(heard.subarray(Math.round(audio.sampleRate / hz)), 0);
    watchers[0].heard = later;
    player?.sync(world);
    const stats = player?.stats();
    expect(stats?.guardHolds).toBe(1);
    expect(stats?.guardHeldSeconds).toBeCloseTo(3 / audio.sampleRate, 12);
    expect(stats?.guardDeepestDb).toBeCloseTo(20 * Math.log10(guardOut(1, threshold, ceiling)), 9);
    expect(stats?.guardUnseenSeconds).toBe(0);
    expect(sound.statsLine()).toContain(`guard held 1 times, ${((3 / audio.sampleRate) * 1000).toFixed(1)} ms in all, deepest ${(20 * Math.log10(guardOut(1, threshold, ceiling))).toFixed(2)} dB`);
  });
  it("M37: the stats take a reading of their own when they are asked for: what came since the last drawn frame is counted, or told as not seen", async () => {
    const { audio, sound } = await page();
    const player = sound.parts().player;
    const watchers = audio.made.filter((n): n is FakeAnalyser => n instanceof FakeAnalyser);
    const world = { tick: 1, hands: { head: { p: [0, 1.2, 0.9], q: [0, 0, 0, 1] } }, things: { list: [] }, sound: { events: [] } } as unknown as World;
    audio.advance(0.05);
    player?.sync(world);
    expect(player?.stats()).toMatchObject({ guardHolds: 0, guardUnseenSeconds: 0 });
    // One second goes by with no drawn frame (the last second of a render of the tools). Three samples over the
    // threshold stand in the newest look-back. The stats are asked for and nothing else is called.
    audio.advance(1);
    const heard = new Float32Array(TUNING.guardWatchFrames);
    heard.set([0.93, 1.0, 0.93], heard.length - 300);
    watchers[0].heard = heard;
    const stats = player?.stats();
    expect(stats?.guardHolds).toBe(1);
    expect(stats?.guardHeldSeconds).toBeCloseTo(3 / audio.sampleRate, 12);
    expect(stats?.guardDeepestDb).toBeCloseTo(20 * Math.log10(guardOut(1, threshold, ceiling)), 9);
    // Of that second, the look-back holds its last TUNING.guardWatchFrames frames: the rest was not seen, and the stats say so.
    expect(stats?.guardUnseenSeconds).toBeCloseTo(1 - TUNING.guardWatchFrames / audio.sampleRate, 9);
    // Asked again at the same moment: the same numbers, nothing counted twice.
    expect(player?.stats()).toMatchObject({ guardHolds: 1, guardUnseenSeconds: stats?.guardUnseenSeconds });
    // After the player has stood up nothing is read: the numbers stay.
    player?.standUp();
    audio.advance(1);
    expect(player?.stats()).toMatchObject({ guardHolds: 1, guardUnseenSeconds: stats?.guardUnseenSeconds });
  });
  it("keeps no count on a player made without the guard, and says so", async () => {
    const { createPlayer } = await import("../src/sound/player");
    const audio = new FakeAudio();
    const loader = { pieces: () => [], buffer: () => undefined, want: () => {}, release: () => {}, fileState: () => "absent" } as never;
    const player = createPlayer({ audio, loader, config, clock: { tickHz: hz } as never, guard: false });
    expect(player.stats().guardWatched).toBe(false);
    expect(audio.made.some((n) => n instanceof FakeAnalyser)).toBe(false);
  });
});
