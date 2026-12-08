// A sound asked for before its file is here (the page's builder's hunk for the lead's B2946 (2), landed
// by the lead's B3032): the loader's `demand` and what the player does with a row it holds for a file.
// The site, the decoder and the line to the site are made up (src/sound/testing); no clock is waited on.
// What a row says is what the code does, MEASURED here; how any of it sounds is UNKNOWN.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { SoundEvent, World } from "../src/core/world";
import { createLoader } from "../src/sound/loader";
import { createPlayer } from "../src/sound/player";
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
