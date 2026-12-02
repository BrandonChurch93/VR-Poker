// Live playing (kit/12-SOUND.md, section 8), on a made-up AudioContext: no sound device and no wall
// time. These tests say what was built, connected and started; nobody here can hear, and none of
// them says how anything sounds.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { addSound, type FrameInfo, type World } from "../src/core/world";
import { busOf, createSound, levelClassOf, SOUND } from "../src/sound/index";
import { radioRound } from "../src/sound/radio";
import { roomImpulse } from "../src/sound/room";
import { guardCurve, guardOut } from "../src/sound/player";
import { FakeAudio, FakeConvolver, FakeFilter, FakeGain, FakeNode, FakePanner, FakeShaper, FakeSource, settle, type FakeBuffer } from "../src/sound/testing/fake-audio";
import { madeUpSite, stepNight, type NightOptions, type SiteOptions } from "../src/sound/testing/night";
import { TUNING } from "../src/sound/tuning";

const live: FrameInfo = { tick: 0, shutter: 0, next: null, frame: -1, seed: 1987, tier: "rough", diagnostic: "none", captions: true };
const db = (v: number) => Math.pow(10, v / 20);
const hz = config.clock.tickHz;

const page = async (options: SiteOptions = {}, sit = true, decodedLinesMb?: number) => {
  const site = madeUpSite(options);
  const audio = new FakeAudio();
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
  return { site, audio, sound, night, contexts: () => contexts };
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
    // Room tone, fan motor, neon, street, radio static: all but the room tone have a place.
    expect(beds.length).toBe(5);
    expect(placed.length).toBe(4);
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
    const listed = { "bed.street": [{ lufs: -31.5, peakDb: -12 }], "bed.radio_static": [{ lufs: -50, peakDb: -30 }], "bed.room_tone": [{ lufs: -43 }] };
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
    expect(gainOf("bed.street").gain.gain.value).toBeCloseTo(db(target - -31.5), 12);
    expect(gainOf("bed.radio_static").gain.gain.value).toBeCloseTo(db(target - -50), 12);
    expect(gainOf("bed.room_tone").gain.gain.value).toBeCloseTo(1, 12);
    // A bed keeps its place and its level: the panner does not turn it down with distance.
    expect(gainOf("bed.street").panner?.rolloffFactor).toBe(0);
    // A bed the list gives no loudness plays as before M31 (24 dB down, falling with distance) and is counted.
    expect(gainOf("bed.neon").gain.gain.value).toBeCloseTo(db(-config.mix.bedsBelowVoiceDb), 12);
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
    expect(beds.length).toBe(5);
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
  it("holds a line that is fetched and not decoded, decodes it, and starts it where the night has come to", async () => {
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
    // Said on tick 100, started on the frame of tick 110: nine ticks into its file, never from its top.
    expect(line.started?.offset).toBeCloseTo(9 / hz, 9);
    expect(sound.parts().player?.stats().waitingForFile).toBe(0);
    // The log holds the line on the tick it was said, as it does with every file loaded.
    expect(world.sound.events.find((e) => e.id === "A1.02")?.tick).toBe(100);
  });
  it("skips a sound whose file is not loaded, counts it, and goes on", async () => {
    const { audio, sound, night } = await page({ without: [1, 2, 3, 4, 5].map((n) => `audio/opus/sfx/cards.deal.${n}.ogg`) });
    const world = night(200, { quietTable: false });
    const deals = world.sound.events.filter((e) => e.id === "cards.deal").length;
    expect(deals).toBeGreaterThan(3);
    expect(sound.parts().player?.stats().notLoaded).toBe(deals);
    expect(startsOf(audio, 8).length).toBe(5);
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
  it("plays the radio as one small speaker: one channel, a narrow band, from its place, static under it", async () => {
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
    // The static runs through the same small speaker. It is a bed, at the beds' level; the made-up
    // list gives neither a loudness, so each plays at the plain level of its class.
    const hiss = startsOf(audio, 8).find((s) => chain(s).includes(bus)) as FakeSource;
    expect(chain(hiss).filter((n) => n instanceof FakeFilter).length).toBe(2);
    expect((chain(hiss)[0] as FakeGain).gain.value).toBeCloseTo(db(-config.mix.bedsBelowVoiceDb), 12);
    expect((gain as FakeGain).gain.value).toBeCloseTo(db(-config.mix.radioBelowVoiceDb), 12);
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
  it("sends the voices, the table and the radio to one room of mix.roomReverbSeconds; the beds stay dry", async () => {
    const { audio, sound } = await page();
    const rooms = audio.made.filter((n): n is FakeConvolver => n instanceof FakeConvolver);
    expect(rooms.length).toBe(1);
    // The room is the one of both players (decision B73): the impulse of src/sound/room.ts, one channel, not scaled by the browser.
    expect(rooms[0].buffer?.duration).toBeCloseTo(config.mix.roomReverbSeconds * TUNING.roomImpulseOverReverb, 6);
    expect(rooms[0].buffer?.numberOfChannels).toBe(1);
    expect(rooms[0].normalize).toBe(false);
    expect(rooms[0].reaches(audio.destination)).toBe(true);
    const buses = sound.parts().player?.buses as unknown as Record<string, FakeGain>;
    for (const name of ["voice", "effects", "radio"]) expect(buses[name].reaches(rooms[0]), name).toBe(true);
    expect(buses.beds.reaches(rooms[0])).toBe(false);
    for (const name of ["voice", "effects", "radio", "beds"]) expect(buses[name].reaches(audio.destination), name).toBe(true);
    // The tail is made from the config's length alone: the same on every visit, the very impulse of room.ts, and it dies away.
    const again = (await page()).audio.made.find((n): n is FakeConvolver => n instanceof FakeConvolver);
    const a = rooms[0].buffer?.getChannelData(0) as Float32Array;
    expect(Array.from(again?.buffer?.getChannelData(0) ?? [])).toEqual(Array.from(a));
    expect(Array.from(a)).toEqual(Array.from(roomImpulse(config.mix.roomReverbSeconds, audio.sampleRate, config.mix.roomReverbSeconds * TUNING.roomImpulseOverReverb)));
    const loud = (from: number, to: number) => Math.max(...Array.from(a.slice(from, to)).map(Math.abs));
    expect(loud(a.length - 500, a.length)).toBeLessThan(loud(0, 2000) / 100);
    // The tail's level is the send's alone: each send at TUNING.roomSendDb, the return at 1.
    const room = sound.parts().player?.room as unknown as { sends: Record<string, FakeGain>; back: FakeGain };
    for (const name of ["voice", "effects", "radio"]) expect(room.sends[name].gain.value, name).toBeCloseTo(db(TUNING.roomSendDb), 12);
    expect(room.back.gain.value).toBe(1);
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
  it("never works on a voice that sounds alone: its threshold is mix.truePeakMaxDb, its ceiling over that and under full scale", () => {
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
    // Nothing of the master goes round the guard.
    expect(master.outputs.length).toBe(1);
    expect(master.outputs[0]).not.toBe(audio.destination);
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
