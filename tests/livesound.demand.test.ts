// A sound asked for before its file is here (the page's builder's hunk for the lead's B2946 (2), landed
// by the lead's B3032): the loader's `demand` and what the player does with a row it holds for a file.
// The site, the decoder and the line to the site are made up (src/sound/testing); no clock is waited on.
// What a row says is what the code does, MEASURED here; how any of it sounds is UNKNOWN.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { SoundEvent, World } from "../src/core/world";
import { createLoader } from "../src/sound/loader";
import { createPlayer, laterLinesOfRow } from "../src/sound/player";
import { FakeAudio, settle } from "../src/sound/testing/fake-audio";
import { madeUpSite } from "../src/sound/testing/night";
import { TUNING } from "../src/sound/tuning";

const FILES_PER_SECOND = 0.35;

/** A made-up line held to so many files a second: `carry(n)` lets n more files arrive, in the order asked. */
const heldLine = (site: Pick<ReturnType<typeof madeUpSite>, "fetchBytes">) => {
  const onTheWay: { url: string; arrive: () => void }[] = [];
  let carried = 0;
  return {
    fetchBytes(url: string): Promise<ArrayBuffer | null> {
      if (url.endsWith("manifest.json") || url.includes("/probe.")) return site.fetchBytes(url);
      return new Promise((resolve) => onTheWay.push({ url, arrive: () => resolve(site.fetchBytes(url)) }));
    },
    async carry(files: number) {
      for (let i = 0; i < files; i++) {
        carried++;
        onTheWay.shift()?.arrive();
        await settle();
      }
    },
    ms: () => (carried * 1000) / FILES_PER_SECOND,
    onTheWay: () => onTheWay.map((f) => f.url.replace("audio/opus/", "").replace(/\.ogg$/, "")),
  };
};

/** The bed is in; the four slots are busy with the cards' files; the slap and the blast wait behind them. */
const make = async () => {
  const site = madeUpSite({ sounds: ["bed.room_tone", "cards.deal", "hit.slap", "ext.blast"], lines: [], music: [] });
  const line = heldLine(site);
  const audio = new FakeAudio();
  const loader = createLoader({ fetchBytes: (url) => line.fetchBytes(url), decode: (b) => audio.decodeAudioData(b), log: () => {}, now: () => 0 });
  loader.begin();
  await settle();
  await line.carry(1);
  const player = createPlayer({ audio, loader, config, clock: { ...config.clock, faceStepHz: 30 }, guard: false });
  await player.resume();
  const events: SoundEvent[] = [];
  const world = { tick: 1, sound: { events }, hands: { head: { p: [0, 1.15, 0.6], q: [0, 0, 0, 1] } }, things: [] } as unknown as World;
  const row = (over: Partial<SoundEvent> & Pick<SoundEvent, "tick" | "id">): SoundEvent => ({ kind: "sound", action: "play", take: 0, key: null, source: "table", at: [0, 0.8, 0], gain: 1, rate: 1, loop: false, offsetTicks: 0, fadeTicks: 0, ...over });
  const at = (tick: number) => {
    (world as { tick: number }).tick = tick;
    player.sync(world);
  };
  return { line, audio, loader, player, events, row, at };
};

describe("a line called while its decode has not landed (the lead's B3654 A)", () => {
  // THE TRIAL of the lead's B3745 (2) (Dec 8, 2026): before it this row read "at the place in its file the night has
  // come to: held 30 ticks here, it starts 500 ms into its file". A held line now starts at its own first sample and
  // runs behind the night by the hold. If the trial is taken back, this row goes back with it.
  it("is held by the player's rule, not skipped and not counted, and starts when the decode lands, at its own first sample: held 30 ticks here, it starts 0 ms into its file, 500 ms behind the night", async () => {
    const site = madeUpSite({ sounds: ["bed.room_tone"], lines: ["E1.01"], music: [], lineSeconds: 7.77 });
    const audio = new FakeAudio();
    let release: () => void = () => {};
    const gate = new Promise<void>((r) => (release = r));
    const isTheLine = (b: ArrayBuffer) => new TextDecoder().decode(new Uint8Array(b)).split(" ")[2] === "7.77";
    const loader = createLoader(
      {
        fetchBytes: site.fetchBytes,
        decode: async (b) => {
          if (isTheLine(b)) await gate;
          return audio.decodeAudioData(b);
        },
        log: () => {},
        now: () => 0,
      },
      { decodedLineBytesPerSecond: audio.sampleRate * 4 },
    );
    loader.begin();
    await settle();
    expect(loader.fileState("E1.01")).toBe("fetched");
    const player = createPlayer({ audio, loader, config, clock: { ...config.clock, faceStepHz: 30 }, guard: false });
    await player.resume();
    const events: SoundEvent[] = [];
    const world = { tick: 1, sound: { events }, hands: { head: { p: [0, 1.15, 0.6], q: [0, 0, 0, 1] } }, things: [] } as unknown as World;
    const at = (tick: number) => {
      (world as { tick: number }).tick = tick;
      player.sync(world);
    };
    // The line is said on tick 1, as the talk writes it: a line, under its speaker's key.
    events.push({ tick: 1, id: "E1.01", kind: "line", action: "play", take: 0, key: "line:Sal", source: "Sal.mouth", at: [0, 1.2, -0.6], gain: 1, rate: 1, loop: false, offsetTicks: 0, fadeTicks: 0 });
    at(2);
    expect([player.stats().started, player.stats().waitingForFile, player.stats().notLoaded, player.stats().late]).toEqual([0, 1, 0, 0]);
    // Thirty ticks go by and the decode has still not landed: the line is still held.
    const heldTicks = 30;
    audio.advance(heldTicks / config.clock.tickHz);
    at(1 + heldTicks);
    expect([player.stats().started, player.stats().waitingForFile]).toEqual([0, 1]);
    release();
    await settle();
    expect(loader.fileState("E1.01")).toBe("loaded");
    at(2 + heldTicks);
    expect([player.stats().started, player.stats().waitingForFile, player.stats().notLoaded, player.stats().late]).toEqual([1, 0, 0, 0]);
    const intoMs = Math.round((audio.starts[0].started?.offset ?? NaN) * 1000);
    const behindMs = Math.round((heldTicks / config.clock.tickHz) * 1000);
    // The made-up clock's own wait, no device's: what it shows is that no ms of the line is left out, and that the
    // line runs behind its mouth by the hold.
    console.log(`E1.01, said on tick 1 while its decode had not landed, was held ${heldTicks} ticks and started ${intoMs} ms into its file, ${behindMs} ms behind the night (made-up clock; how that is heard: UNKNOWN)`);
    expect(intoMs).toBe(0);
    expect(behindMs).toBe(500);
  });
  // The lead's B3771 (3), on the trial of B3745 (2). Before it the next line started on the night's tick and ended
  // the held line 12 ticks (200 ms) before its own end. If the trial is taken back, this row goes with it.
  it("the same man's next line waits by the held line's lag: held 12 ticks, the line plays to its own end and the next starts 12 ticks behind the night, at its own first sample", async () => {
    const seconds = 2;
    const site = madeUpSite({ sounds: ["bed.room_tone"], lines: ["E1.01", "E1.02"], music: [], lineSeconds: seconds });
    const audio = new FakeAudio();
    let release: () => void = () => {};
    const gate = new Promise<void>((r) => (release = r));
    const isALine = (b: ArrayBuffer) => new TextDecoder().decode(new Uint8Array(b)).split(" ")[2] === String(seconds);
    const loader = createLoader(
      {
        fetchBytes: site.fetchBytes,
        decode: async (b) => {
          if (isALine(b)) await gate;
          return audio.decodeAudioData(b);
        },
        log: () => {},
        now: () => 0,
      },
      { decodedLineBytesPerSecond: audio.sampleRate * 4 },
    );
    loader.begin();
    await settle();
    expect([loader.fileState("E1.01"), loader.fileState("E1.02")]).toEqual(["fetched", "fetched"]);
    const hz = config.clock.tickHz;
    const player = createPlayer({ audio, loader, config, clock: { ...config.clock, faceStepHz: 30 }, guard: false });
    await player.resume();
    const events: SoundEvent[] = [];
    const world = { tick: 1, sound: { events }, hands: { head: { p: [0, 1.15, 0.6], q: [0, 0, 0, 1] } }, things: [] } as unknown as World;
    // The made-up clock goes with the night: one tick of it for each tick of the night.
    let now = 2;
    const to = (tick: number) => {
      for (; now < tick; now++) audio.advance(1 / hz);
      (world as { tick: number }).tick = tick;
      player.sync(world);
    };
    const said = (tick: number, id: string): SoundEvent => ({ tick, id, kind: "line", action: "play", take: 0, key: "line:Sal", source: "Sal.mouth", at: [0, 1.2, -0.6], gain: 1, rate: 1, loop: false, offsetTicks: 0, fadeTicks: 0 });
    // Sal says the first line on tick 1; its decode lands 12 ticks later: it starts at its top, 12 ticks behind.
    events.push(said(1, "E1.01"));
    to(2);
    expect([player.stats().started, player.stats().waitingForFile]).toEqual([0, 1]);
    const lag = 12;
    to(1 + lag);
    release();
    await settle();
    expect([loader.fileState("E1.01"), loader.fileState("E1.02")]).toEqual(["loaded", "loaded"]);
    to(2 + lag);
    expect(player.stats().started).toBe(1);
    const first = audio.starts[0];
    expect(first.started?.offset).toBe(0);
    const ownEnd = (first.started?.when ?? NaN) + seconds;
    // The night says his next line on the tick the first one ends by the night: 120 ticks after tick 1.
    const next = 1 + seconds * hz;
    events.push(said(next, "E1.02"));
    to(next + 1);
    // On time by the night, and decoded: it is not started, and the held line is not told to stop.
    // It waits for the line before it, not for a file: the two are counted apart (the lead's B3783 (2)).
    const waits = player.stats();
    expect([waits.started, waits.waitingForFile, waits.waitingForLine, waits.notLoaded, waits.late]).toEqual([1, 0, 1, 0, 0]);
    expect(first.stopped).toBeNull();
    to(next + lag);
    expect(player.stats().started).toBe(1);
    to(next + 1 + lag);
    expect([player.stats().started, player.stats().waitingForFile, player.stats().notLoaded, player.stats().late]).toEqual([2, 0, 0, 0]);
    const second = audio.starts[1];
    expect(second.started?.offset).toBe(0);
    expect(Math.round(((second.started?.when ?? NaN) - (next - 1) / hz) * 1000)).toBe(Math.round((lag / hz) * 1000));
    // The held line was let play to its own end: where it is told to stop at all, its fade begins no sooner.
    if (first.stopped !== null) expect((first.stopped as number) - TUNING.stopFadeSeconds).toBeGreaterThanOrEqual(ownEnd - 1e-9);
    // A third line that comes after a gap as long as the lag starts on the night's tick: the lag is taken up.
    const third = next + seconds * hz + lag;
    events.push(said(third, "E1.01"));
    to(third + 1);
    expect(player.stats().started).toBe(3);
    expect(audio.starts[2].started?.offset).toBe(0);
    expect(second.stopped === null || (second.stopped as number) - TUNING.stopFadeSeconds >= (second.started?.when ?? NaN) + seconds - 1e-9).toBe(true);
  });
});

describe("a line that waits for the held line before it, and gets a newer row under its key (the lead's B3783 (2))", () => {
  it("is dropped: the newer row takes its place, the dropped line never starts, late or otherwise, and nothing is counted skipped or late", async () => {
    const seconds = 2;
    const site = madeUpSite({ sounds: ["bed.room_tone"], lines: ["E1.01", "E1.02", "E1.03"], music: [], lineSeconds: seconds });
    const audio = new FakeAudio();
    let release: () => void = () => {};
    const gate = new Promise<void>((r) => (release = r));
    const isALine = (b: ArrayBuffer) => new TextDecoder().decode(new Uint8Array(b)).split(" ")[2] === String(seconds);
    const loader = createLoader(
      {
        fetchBytes: site.fetchBytes,
        decode: async (b) => {
          if (isALine(b)) await gate;
          return audio.decodeAudioData(b);
        },
        log: () => {},
        now: () => 0,
      },
      { decodedLineBytesPerSecond: audio.sampleRate * 4 },
    );
    loader.begin();
    await settle();
    const hz = config.clock.tickHz;
    const player = createPlayer({ audio, loader, config, clock: { ...config.clock, faceStepHz: 30 }, guard: false });
    await player.resume();
    const events: SoundEvent[] = [];
    const world = { tick: 1, sound: { events }, hands: { head: { p: [0, 1.15, 0.6], q: [0, 0, 0, 1] } }, things: [] } as unknown as World;
    let now = 2;
    const to = (tick: number) => {
      for (; now < tick; now++) audio.advance(1 / hz);
      (world as { tick: number }).tick = tick;
      player.sync(world);
    };
    // Each row has its own rate, so that a started voice says which row it is.
    const said = (tick: number, id: string, rate: number): SoundEvent => ({ tick, id, kind: "line", action: "play", take: 0, key: "line:Sal", source: "Sal.mouth", at: [0, 1.2, -0.6], gain: 1, rate, loop: false, offsetTicks: 0, fadeTicks: 0 });
    // Sal's first line is held 12 ticks for its decode and runs 12 ticks behind the night.
    const lag = 12;
    events.push(said(1, "E1.01", 1));
    to(1 + lag);
    release();
    await settle();
    to(2 + lag);
    expect(player.stats().started).toBe(1);
    // His next line comes on the night's tick and waits for the held one.
    const next = 1 + seconds * hz;
    events.push(said(next, "E1.02", 0.99));
    to(next + 1);
    expect(player.stats().started).toBe(1);
    // Three ticks on a newer row comes under his key while the second still waits.
    events.push(said(next + 3, "E1.03", 0.98));
    to(next + 4);
    expect(player.stats().started).toBe(1);
    // Long after: two voices have started in all, the first and the newest; the one between never did.
    for (let tick = next + 5; tick <= next + 3 * seconds * hz; tick++) to(tick);
    const stats = player.stats();
    expect([stats.started, stats.waitingForFile, stats.notLoaded, stats.late, stats.unknown, stats.skipped.length, stats.lateRows.length]).toEqual([2, 0, 0, 0, 0, 0, 0]);
    expect(audio.starts.map((s) => s.playbackRate.value)).toEqual([1, 0.98]);
    expect(audio.starts[1].started?.offset).toBe(0);
  });
});

describe("a row's later lines are asked for at the row's start (the lead's B3771 (2))", () => {
  it("names the later lines by the row's own play: a sequence the lines after it, a pick the lines that answer, a who those and the other men's", () => {
    // E1.m01 is a sequence of 13 lines: after its second, the eleven behind it, in the file's order.
    expect(laterLinesOfRow("E1.m01", "E1.02").slice(0, 3)).toEqual(["E1.03", "E1.04", "E1.05"]);
    expect(laterLinesOfRow("E1.m01", "E1.02")).not.toContain("E1.01");
    // D4.m01 is a pick: D4.03 answers D4.05; D4.02 is another pick and is not asked for.
    expect(laterLinesOfRow("D4.m01", "D4.05")).toEqual(["D4.03"]);
    // A6.m03 is a who (Call): after Sal's, the other two men's own lines.
    expect(laterLinesOfRow("A6.m03", "A6.29")).toEqual(["A6.34", "A6.38", "A6.39", "A6.43"]);
    expect(laterLinesOfRow("no.such.row", "E1.01")).toEqual([]);
  });

  it("while the row's first line is speaking its next line is decoded, a line of no row is not, and the next line starts on its own tick, not held", async () => {
    const seconds = 2;
    const site = madeUpSite({ sounds: ["bed.room_tone"], lines: ["E1.01", "E1.02", "A1.01"], music: [], lineSeconds: seconds });
    const audio = new FakeAudio();
    // No room for a decoded line at load: every line is fetched and waits for a want, as a night's later lines do.
    const loader = createLoader({ fetchBytes: site.fetchBytes, decode: (b) => audio.decodeAudioData(b), log: () => {}, now: () => 0 }, { decodedLinesMb: 0, decodedLineBytesPerSecond: audio.sampleRate * 4 });
    loader.begin();
    await settle();
    expect([loader.fileState("E1.01"), loader.fileState("E1.02"), loader.fileState("A1.01")]).toEqual(["fetched", "fetched", "fetched"]);
    const hz = config.clock.tickHz;
    const player = createPlayer({ audio, loader, config, clock: { ...config.clock, faceStepHz: 30 }, guard: false });
    await player.resume();
    const events: SoundEvent[] = [];
    const spoken = (id: string, speaker: string, start: number) => ({ lineId: id, speaker, what: "line", startTick: start, endTick: start + seconds * hz, cutTick: null, momentId: "E1.m01" });
    const talk = { started: [] as unknown[], speaking: [] as unknown[], coming: [] };
    const world = { tick: 1, sound: { events }, talk, hands: { head: { p: [0, 1.15, 0.6], q: [0, 0, 0, 1] } }, things: [] } as unknown as World;
    let now = 2;
    const to = (tick: number) => {
      for (; now < tick; now++) audio.advance(1 / hz);
      (world as { tick: number }).tick = tick;
      player.sync(world);
    };
    const said = (tick: number, id: string, man: string): SoundEvent => ({ tick, id, kind: "line", action: "play", take: 0, key: `line:${man}`, source: `${man}.mouth`, at: [0, 1.2, -0.6], gain: 1, rate: 1, loop: false, offsetTicks: 0, fadeTicks: 0 });
    // Donnie says the row's first line on tick 1. The row's first line is held as before: the talk tells of it on its tick.
    events.push(said(1, "E1.01", "Donnie"));
    talk.speaking = [spoken("E1.01", "Donnie", 1)];
    to(2);
    await settle();
    expect([loader.fileState("E1.01"), loader.fileState("E1.02"), loader.fileState("A1.01")]).toEqual(["loaded", "loaded", "fetched"]);
    to(3);
    expect(player.stats().started).toBe(1);
    // Sal answers on the tick the first line ends by the night: his line is decoded, and starts on that read.
    const next = 1 + seconds * hz;
    events.push(said(next, "E1.02", "Sal"));
    talk.speaking = [spoken("E1.02", "Sal", next)];
    to(next + 1);
    expect([player.stats().started, player.stats().waitingForFile, player.stats().notLoaded, player.stats().late]).toEqual([2, 0, 0, 0]);
    expect(audio.starts[1].started?.offset).toBe(0);
  });
});

describe("a sound asked for before its file is here", () => {
  it("is fetched at once, beside the four files on their way and not behind them", async () => {
    const { line, loader, events, row, at } = await make();
    expect(loader.fileState("bed.room_tone")).toBe("loaded");
    expect(line.onTheWay()).toEqual(["sfx/cards.deal.1", "sfx/cards.deal.2", "sfx/cards.deal.3", "sfx/cards.deal.4"]);
    expect(line.onTheWay().length).toBe(TUNING.loaderParallel);
    expect(loader.fileState("hit.slap")).toBe("waiting");
    events.push(row({ tick: 1, id: "hit.slap" }));
    at(2);
    // A demand takes no slot of loaderParallel: it is a fifth file on the way, and a second demand a sixth.
    expect(line.onTheWay()).toEqual(["sfx/cards.deal.1", "sfx/cards.deal.2", "sfx/cards.deal.3", "sfx/cards.deal.4", "sfx/hit.slap.1"]);
    events.push(row({ tick: 2, id: "ext.blast", key: "ext.blast" }));
    at(3);
    expect(line.onTheWay().length).toBe(TUNING.loaderParallel + 2);
    // Asked for again while it is on its way, it is not fetched twice.
    events.push(row({ tick: 3, id: "hit.slap" }));
    at(4);
    expect(line.onTheWay().filter((f) => f === "sfx/hit.slap.1").length).toBe(1);
  });

  it("with no key and its file here within TUNING.lateSeconds of its row starts at its first sample; a tick past it, it is counted late and not played (a TRIAL for the lead's B3520 (4), not ruled)", async () => {
    expect(TUNING.lateSeconds).toBe(0.25);
    const lastTick = 1 + 1 + TUNING.lateSeconds * config.clock.tickHz;
    {
      // Read in the last tick that is on time: 15 ticks after the tick it would have been read in, 0.25 s.
      const { line, audio, player, events, row, at } = await make();
      events.push(row({ tick: 1, id: "hit.slap" }));
      at(2);
      expect(player.stats().waitingForFile).toBe(1);
      await line.carry(5);
      audio.advance(TUNING.lateSeconds);
      at(lastTick);
      const stats = player.stats();
      expect([stats.started, stats.notLoaded, stats.late, stats.waitingForFile]).toEqual([1, 0, 0, 0]);
      expect(audio.starts.map((s) => s.started?.offset)).toEqual([0]);
    }
    {
      // One tick later: late by the same rule as a row whose file was here all along (`play`).
      const { line, audio, player, events, row, at } = await make();
      events.push(row({ tick: 1, id: "hit.slap" }));
      at(2);
      await line.carry(5);
      audio.advance(TUNING.lateSeconds + 1 / config.clock.tickHz);
      at(lastTick + 1);
      const stats = player.stats();
      expect([stats.started, stats.notLoaded, stats.late, stats.waitingForFile]).toEqual([0, 0, 1, 0]);
      expect(stats.lateRows.map((r) => [r.id, r.tick, r.why])).toEqual([["hit.slap", 1, "came too late"]]);
      expect(audio.starts.length).toBe(0);
    }
  });

  it("with no key and its file 14,286 ms behind its row (a line held to 0.35 files a second) is not played: three rows of one piece half a second apart are each counted late, none starts, and the file is loaded for the next asking (the TRIAL; before it all three started in one instant)", async () => {
    const { line, audio, loader, player, events, row, at } = await make();
    events.push(row({ tick: 1, id: "hit.slap" }));
    at(2);
    events.push(row({ tick: 31, id: "hit.slap" }));
    at(32);
    events.push(row({ tick: 61, id: "hit.slap" }));
    at(62);
    expect(player.stats().started).toBe(0);
    const before = line.ms();
    await line.carry(5);
    const waitedMs = line.ms() - before;
    expect(Math.round(waitedMs)).toBe(14286);
    const ticks = Math.round((waitedMs / 1000) * config.clock.tickHz);
    expect(ticks).toBe(857);
    audio.advance(waitedMs / 1000);
    at(62 + ticks);
    const stats = player.stats();
    expect([stats.started, stats.notLoaded, stats.late, stats.waitingForFile]).toEqual([0, 0, 3, 0]);
    expect(stats.lateRows.map((r) => [r.id, r.tick, r.why])).toEqual([
      ["hit.slap", 1, "came too late"],
      ["hit.slap", 31, "came too late"],
      ["hit.slap", 61, "came too late"],
    ]);
    expect(audio.starts.length).toBe(0);
    // The asking was not lost on the loader: the next row of the piece finds its file and plays on time.
    expect(loader.fileState("hit.slap")).toBe("loaded");
    events.push(row({ tick: 62 + ticks, id: "hit.slap" }));
    at(63 + ticks);
    expect(player.stats().started).toBe(1);
    expect(audio.starts.map((s) => s.started?.offset)).toEqual([0]);
  });

  it("under a key is let go by its stop row: the file comes all the same and nothing starts (seen red on the hunk as it came: started 1)", async () => {
    const { line, audio, loader, player, events, row, at } = await make();
    // As the shop writes the extinguisher's blast: a key, no loop on the row, then a stop under the key.
    events.push(row({ tick: 1, id: "ext.blast", key: "ext.blast", source: "extinguisher" }));
    at(2);
    expect(player.stats().waitingForFile).toBe(1);
    expect(line.onTheWay()).toContain("sfx/ext.blast.1");
    events.push(row({ tick: 3, id: "ext.blast", key: "ext.blast", action: "stop", source: "extinguisher" }));
    at(4);
    expect(player.stats().waitingForFile).toBe(0);
    await line.carry(5);
    audio.advance(1);
    at(64);
    expect(loader.fileState("ext.blast")).toBe("loaded");
    expect([player.stats().started, player.stats().playing]).toEqual([0, 0]);
    expect(audio.starts.length).toBe(0);
  });

  it("under a key and not stopped starts when its file comes, at the place in its file the night has come to, as a loop held for its file does", async () => {
    const { line, audio, player, events, row, at } = await make();
    events.push(row({ tick: 1, id: "ext.blast", key: "ext.blast", source: "extinguisher" }));
    at(2);
    await line.carry(5);
    audio.advance(1);
    at(62);
    expect(player.stats().started).toBe(1);
    // Row of tick 1 read in tick 62: 60 ticks into its file, one second.
    expect(audio.starts[0].started?.offset).toBe(1);
  });
});
