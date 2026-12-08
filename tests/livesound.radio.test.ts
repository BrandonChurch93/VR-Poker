// The radio with its four pieces (kit/12-SOUND.md, section 7; kit/02-SUBJECT.md, Progressive loading):
// the four recordings of config.music.radio in a seeded order, one after another, a short gap of
// static between, each brought to its level by the one rule (src/sound/levels.ts), out of one small
// speaker at the radio's place, sent to the room; and never fetched in the first load.
// The audio is made up (src/sound/testing): nobody here can hear, and none of these says how
// anything sounds.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { FrameInfo, SoundEvent } from "../src/core/world";
import { radioAt as radioPlace, timing } from "../src/scenes/room/index";
import { createSound } from "../src/sound/index";
import { gainDbOf } from "../src/sound/levels";
import { createLoader } from "../src/sound/loader";
import { readManifest } from "../src/sound/manifest";
import { radioGapSeconds, radioRound } from "../src/sound/radio";
import { FakeAudio, FakeBuffer, FakeConvolver, FakeFilter, FakeGain, FakeNode, FakePanner, FakeSource, settle } from "../src/sound/testing/fake-audio";
import { madeUpSite, stepNight } from "../src/sound/testing/night";
import { TUNING } from "../src/sound/tuning";

const hz = config.clock.tickHz;
const db = (v: number) => Math.pow(10, v / 20);
const FOUR = config.music.radio.map((p) => p.id);
const ticksOf = (id: string) => Math.max(1, Math.round((config.music.radio.find((p) => p.id === id)?.seconds ?? 0) * hz));
const GAP = Math.round(radioGapSeconds() * hz);
/** One round of the four with its four gaps, and a little of the next. */
const ROUND = FOUR.reduce((sum, id) => sum + ticksOf(id) + GAP, 0);
const radioRows = (events: readonly SoundEvent[]) => events.filter((e) => e.kind === "music");

describe("the radio's four pieces in the log of a night", () => {
  it("plays the four of config.music.radio once each in the seed's order, one after another", () => {
    expect(FOUR.length).toBe(4);
    const world = stepNight(1987, "live", ROUND + 600, { quietTable: true });
    const plays = radioRows(world.sound.events).filter((e) => e.action === "play");
    const stops = radioRows(world.sound.events).filter((e) => e.action === "stop");
    expect(plays.slice(0, 4).map((e) => e.id)).toEqual(radioRound(1987, 0, config));
    expect([...plays.slice(0, 4).map((e) => e.id)].sort()).toEqual([...FOUR].sort());
    // The fifth is the next round's first, and it is not the piece that has just ended.
    expect(plays.length).toBe(5);
    expect(plays[4].id).toBe(radioRound(1987, 1, config)[0]);
    expect(plays[4].id).not.toBe(plays[3].id);
    for (const [n, row] of plays.entries()) {
      // Each is music from the radio's own place, under the one key of the radio, at the row's full gain.
      expect(row, row.id).toMatchObject({ kind: "music", source: "radio", key: "radio", gain: 1, loop: false, at: [...radioPlace] });
      if (n === 0) continue;
      // One after another: a piece starts one short gap after the one before it stopped, and runs its whole length.
      expect(stops[n - 1].id).toBe(plays[n - 1].id);
      expect(row.tick - stops[n - 1].tick, `the gap before ${row.id}`).toBe(GAP);
      expect(row.offsetTicks).toBe(0);
      if (n > 1) expect(stops[n - 1].tick - plays[n - 1].tick, `the length of ${plays[n - 1].id}`).toBe(ticksOf(plays[n - 1].id));
    }
  });
  it("has no gap of its own: the made-up night's gap is the low end of the room's span (decision B65)", () => {
    expect(radioGapSeconds()).toBe(timing.radio.gapSeconds[0]);
    expect(radioGapSeconds()).toBeLessThanOrEqual(timing.radio.gapSeconds[1]);
    expect((TUNING as Record<string, unknown>).radioGapSeconds).toBeUndefined();
  });
  it("sounds the static only in every gap between two pieces, never under a piece (M57)", () => {
    const world = stepNight(1987, "live", ROUND + 600, { quietTable: true });
    const hiss = world.sound.events.filter((e) => e.id === "bed.radio_static");
    const music = radioRows(world.sound.events);
    const stops = music.filter((e) => e.action === "stop");
    const plays = music.filter((e) => e.action === "play");
    const FADE = Math.round(config.mix.radioStaticFadeSeconds * hz);
    // One start and one stop for each gap: up on the tick the piece stops, its fade out over on the tick the next starts.
    expect(stops.length).toBe(4);
    expect(hiss.map((e) => e.action)).toEqual(stops.flatMap(() => ["play", "stop"]));
    const ups = hiss.filter((e) => e.action === "play");
    const downs = hiss.filter((e) => e.action === "stop");
    expect(ups.map((e) => e.tick)).toEqual(stops.map((e) => e.tick));
    expect(downs.map((e) => e.tick + e.fadeTicks)).toEqual(plays.slice(1).map((e) => e.tick));
    for (const up of ups) expect(up).toMatchObject({ kind: "sound", loop: true, source: "radio", at: [...radioPlace], fadeTicks: FADE });
    for (const down of downs) expect(down.fadeTicks).toBe(FADE);
    // The gap's level: the static's trim of config mix.trimDb, 6 dB under the level it had.
    for (const up of ups) expect(20 * Math.log10(up.gain)).toBeCloseTo(config.mix.trimDb["bed.radio_static"], 4);
    expect(config.mix.trimDb["bed.radio_static"]).toBe(-6);
  });
  it("gives the same order for the same seed and another for another seed", () => {
    const order = (seed: number) => radioRows(stepNight(seed, "live", ROUND, { quietTable: true }).sound.events).filter((e) => e.action === "play").map((e) => e.id).join(" ");
    expect(order(1987)).toBe(order(1987));
    const orders = new Set([1, 2, 3, 4, 5, 6, 7, 8].map(order));
    expect(orders.size).toBeGreaterThan(2);
    for (const o of orders) expect(o.split(" ").slice(0, 4).sort()).toEqual([...FOUR].sort());
  });
});

const live: FrameInfo = { tick: 0, shutter: 0, next: null, frame: -1, seed: 1987, tier: "rough", diagnostic: "none", captions: true };
/** The made-up list says a loudness of its own for each of the four, as the shipped list does. */
// Each song carries two numbers: its loudness as the file stands, and after the radio's band (M39). They differ on purpose.
const LISTED: Record<string, { lufs: number; lufsAfterBand: number; peakDb: number }[]> = { [FOUR[0]]: [{ lufs: -18, lufsAfterBand: -20.5, peakDb: -1.8 }], [FOUR[1]]: [{ lufs: -14.5, lufsAfterBand: -13.4, peakDb: -1.1 }], [FOUR[2]]: [{ lufs: -21.25, lufsAfterBand: -26.75, peakDb: -4 }], [FOUR[3]]: [{ lufs: -18, lufsAfterBand: -23, peakDb: -6.7 }] };
const chain = (source: FakeSource): FakeNode[] => {
  const out: FakeNode[] = [];
  let at: FakeNode = source;
  for (;;) {
    const next = at.outputs.find((o): o is FakeNode => o instanceof FakeNode);
    if (!next || out.length > 12) return out;
    out.push(next);
    at = next;
  }
};

describe("the radio in the live player", () => {
  it("brings each of the four to mix.radioBelowVoiceDb under the voices by its own listed loudness, out of one speaker at the radio's place, sent to the room", async () => {
    const site = madeUpSite({ listed: LISTED });
    const audio = new FakeAudio();
    const sound = createSound({ makeAudio: () => audio, fetchBytes: site.fetchBytes, log: () => {} }, { shipped: true });
    await sound.prepare();
    const loader = sound.parts().loader;
    const player = sound.parts().player;
    await loader?.idle();
    // The four are fetched before this night so that each starts on its own tick: the made-up site
    // answers only between two runs of a night, and this night is run in one go.
    loader?.want(FOUR);
    await loader?.idle();
    sound.sitDown();
    await settle();
    const seen: { id: string; gain: number; lufs: number; nodes: FakeNode[]; at: readonly number[] | undefined; rolloff: number | undefined; fed: (FakeNode | undefined)[] }[] = [];
    const quiet: { tick: number; music: number; hiss: number }[] = [];
    const playing = (seconds: number) => audio.starts.filter((s) => Math.abs((s.buffer as FakeBuffer).duration - seconds) < 1e-6 && s.outputs.length > 0);
    let last: SoundEvent | null = null;
    const world = stepNight(1987, "live", ROUND, {
      system: sound.system,
      quietTable: true,
      afterTick(w, tick) {
        audio.advance(1 / hz);
        sound.system.draw?.(w, { ...live, tick });
        const row = [...w.sound.events].reverse().find((e) => e.kind === "music") ?? null;
        if (!row) return;
        last = row;
        // Read while it still plays: a sound that has ended is taken out of the graph.
        if (row.action === "play" && tick === row.tick + hz) {
          const seconds = config.music.radio.find((p) => p.id === row.id)?.seconds ?? 0;
          const source = playing(seconds)[0];
          const nodes = source ? chain(source) : [];
          const panner = nodes.find((n): n is FakePanner => n instanceof FakePanner);
          seen.push({ id: row.id, gain: (nodes[0] as FakeGain | undefined)?.gain.value ?? Number.NaN, lufs: LISTED[row.id][0].lufsAfterBand, nodes, at: panner?.at, rolloff: panner?.rolloffFactor, fed: [...((nodes[2] as FakeNode | undefined)?.outputs ?? [])] as FakeNode[] });
        }
        // In the middle of a gap: no music sounds, and the static does.
        if (row.action === "stop" && tick === row.tick + Math.round(GAP / 2)) quiet.push({ tick, music: FOUR.reduce((n, id) => n + playing(config.music.radio.find((p) => p.id === id)?.seconds ?? 0).length, 0), hiss: playing(8).filter((s) => chain(s).includes(player?.buses.radio as unknown as FakeNode)).length });
      },
    });
    expect(last).not.toBeNull();
    expect(seen.map((s) => s.id)).toEqual(radioRound(1987, 0, config));
    const target = config.mix.voiceLufs - config.mix.radioBelowVoiceDb;
    for (const s of seen) {
      // The level: the one rule's answer, and with the piece's own loudness it comes to one number for all four.
      expect(s.gain, s.id).toBeCloseTo(db(gainDbOf("radio", LISTED[s.id][0], config.mix, { band: TUNING.radioBandHz, id: s.id }).gainDb), 12);
      // By its loudness after the band (M39), not by the file's own: here `s.lufs` is the list's lufsAfterBand.
      expect(s.gain, s.id).not.toBeCloseTo(db(gainDbOf("radio", LISTED[s.id][0], config.mix).gainDb), 3);
      expect(20 * Math.log10(s.gain) + s.lufs, s.id).toBeCloseTo(target, 9);
      // One speaker: one channel, the narrow band; from the radio's place; no fall with distance (B61).
      const [gain, highpass, lowpass, panner, bus] = s.nodes;
      // Two channels are made one by the browser's own rule for "speakers": the mean of the two
      // (0.5 x (left + right)), as the list's lufs and the mixer have it (decision B64). The sum in a
      // real browser is measured in tests/livesound.browser.test.ts.
      expect([(gain as FakeGain).channelCount, (gain as FakeGain).channelCountMode, (gain as FakeGain).channelInterpretation]).toEqual([1, "explicit", "speakers"]);
      expect([(highpass as FakeFilter).type, (highpass as FakeFilter).frequency.value]).toEqual(["highpass", TUNING.radioBandHz[0]]);
      expect([(lowpass as FakeFilter).type, (lowpass as FakeFilter).frequency.value]).toEqual(["lowpass", TUNING.radioBandHz[1]]);
      expect(panner).toBeInstanceOf(FakePanner);
      expect(s.at).toEqual([...radioPlace]);
      expect(s.rolloff).toBe(0);
      expect(bus).toBe(player?.buses.radio);
      // The feed to the room (M36): taken off the speaker's band, before the place, at 1 (read while the piece played).
      const feeds = (player?.room as unknown as { feeds: Record<string, FakeGain> }).feeds;
      expect(s.fed, "what the speaker's band runs into").toEqual([panner, feeds.radio]);
      expect(feeds.radio.gain.value, "the radio's feed to the room").toBe(1);
      expect(feeds.radio.outputs.every((x) => x instanceof FakeConvolver)).toBe(true);
      // The bus itself carries placed sound and does not run into the room.
      expect((bus as FakeNode).outputs.some((o) => o instanceof FakeGain && o.outputs.some((x) => x instanceof FakeConvolver))).toBe(false);
    }
    expect(seen.length).toBe(4);
    // Four gaps in a round, each with the static alone.
    expect(quiet.length).toBe(4);
    for (const q of quiet) expect(q, `the gap at tick ${q.tick}`).toMatchObject({ music: 0, hiss: 1 });
    expect(player?.stats().noLevel).toBeGreaterThanOrEqual(0);
    expect(world.tick).toBe(ROUND);
  });
});

const make = (options = {}) => {
  const site = madeUpSite(options);
  const audio = new FakeAudio();
  const loader = createLoader({ fetchBytes: site.fetchBytes, decode: (b) => audio.decodeAudioData(b), log: () => {} }, { decodedLineBytesPerSecond: audio.sampleRate * 4 });
  return { site, loader };
};

describe("music is never in the first load", () => {
  it("reads firstLoad: false from the list, and nothing else as that", () => {
    const read = readManifest({ version: 2, sets: { first: { dir: "opus", ext: "ogg", probe: "p" } }, items: {
      a: { kind: "music", firstLoad: false, pieces: [{ file: "music/a", seconds: 9 }] },
      b: { kind: "sound", firstLoad: true, pieces: [{ file: "sfx/b", seconds: 1 }] },
      c: { kind: "sound", firstLoad: "no", pieces: [{ file: "sfx/c", seconds: 1 }] },
      d: { kind: "sound", pieces: [{ file: "sfx/d", seconds: 1 }] },
    } }).manifest;
    expect(read.items.a.firstLoad).toBe(false);
    expect([read.items.b.firstLoad, read.items.c.firstLoad, read.items.d.firstLoad]).toEqual([undefined, undefined, undefined]);
  });
  it("fetches no music while the button's share loads, nor after it, until the radio asks", async () => {
    const { site, loader } = make();
    expect(Object.values(site.manifest.items).filter((i) => i.kind === "music").every((i) => i.firstLoad === false)).toBe(true);
    loader.begin();
    await loader.buttonReady;
    expect(site.asked.filter((u) => u.includes("music/"))).toEqual([]);
    await loader.idle();
    expect(site.asked.filter((u) => u.includes("music/"))).toEqual([]);
    expect(loader.stats().onShelf).toBe(4);
    loader.want([FOUR[2]]);
    await loader.idle();
    expect(site.asked.filter((u) => u.includes("music/"))).toEqual([`audio/opus/music/${FOUR[2]}.ogg`]);
  });
  it("keeps any item the list marks firstLoad: false until the button's share is in, even when it is asked for", async () => {
    const sounds = ["bed.room_tone", "cards.deal", "money.push"];
    const plain = make({ sounds, lines: ["A1.01"], music: [] });
    plain.loader.begin();
    await plain.loader.idle();
    const marked = make({ sounds, lines: ["A1.01"], music: [], afterFirstLoad: ["cards.deal"] });
    // Asked for before anything is loaded, as a thing just bought would be.
    await marked.loader.start();
    marked.loader.want(["cards.deal"]);
    marked.loader.begin();
    await marked.loader.idle();
    const isDeal = (u: string) => u.includes("cards.deal");
    // Unmarked, the deal is not the last file asked for. Marked, it comes after all of the button's share.
    expect(plain.site.asked.findIndex(isDeal)).toBeLessThan(plain.site.asked.length - plain.site.asked.filter(isDeal).length);
    const first = marked.site.asked.findIndex(isDeal);
    expect(first).toBeGreaterThan(0);
    // THE OLD ORDER (until the lead's B2946 (2), landed by B3032): the bed, money.push and A1.01 were all
    // the button's share, so the marked deal, asked for, came after all three and was the last asked:
    //   expect(marked.site.asked.slice(first).every(isDeal)).toBe(true);
    //   for (const id of ["bed.room_tone", "money.push", "A1.01"]) expect(...slice(0, first)...).toBe(true);
    // THE NEW ORDER: the button's share is the bed and A1.01 (a line of the night's opening); money.push is
    // the night's now. The marked deal, asked for, still waits for all of the button's share; while it
    // waits, the two slots the share leaves free take the night's next files (money.push 1 and 2); once
    // the share is in, the deal goes ahead of what is left of the night's (money.push 3 and 4).
    for (const id of ["bed.room_tone", "A1.01"]) expect(marked.site.asked.slice(0, first).some((u) => u.includes(id)), id).toBe(true);
    expect(marked.site.asked.map((u) => u.replace("audio/opus/", "").replace(/\.ogg$/, "")).slice(2)).toEqual([
      "sfx/bed.room_tone.1",
      "voice/A1.01",
      "sfx/money.push.1",
      "sfx/money.push.2",
      ...[1, 2, 3, 4, 5].map((n) => `sfx/cards.deal.${n}`),
      "sfx/money.push.3",
      "sfx/money.push.4",
    ]);
    // It is loaded all the same once the button's share is in.
    expect(marked.loader.fileState("cards.deal")).toBe("loaded");
    expect(marked.loader.stats().loaded).toBe(plain.loader.stats().loaded);
  });
  it("holds the shipped list's first load inside budgets.site.firstLoadMb with no music in it", async () => {
    // The real list and the real files' sizes, through the real loader; the decoder is made up.
    const list = JSON.parse(readFileSync("public/audio/manifest.json", "utf8")) as { items: Record<string, { kind: string; firstLoad?: boolean }> };
    const asked: string[] = [];
    const loader = createLoader({
      fetchBytes: async (url) => {
        asked.push(url);
        const file = `public/${url}`;
        if (!existsSync(file)) return null;
        const b = readFileSync(file);
        return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
      },
      decode: async () => new FakeBuffer(1, 48000, 48000),
      log: () => {},
    });
    loader.begin();
    await loader.buttonReady;
    const atButton = { ...loader.stats(), asked: asked.length, music: asked.filter((u) => u.includes("/music/")).length };
    await loader.idle();
    const after = loader.stats();
    const music = Object.entries(list.items).filter(([, i]) => i.kind === "music");
    console.log(`The first load of the shipped list (${atButton.set} set): ${atButton.buttonMegabytes.toFixed(2)} MB of the button's share, ${atButton.megabytes.toFixed(2)} MB fetched in all when the button's share was in; ${after.megabytes.toFixed(2)} MB when nothing was left to load; ${music.length} music items on the list, ${after.onShelf} not fetched.`);
    expect(atButton.music).toBe(0);
    expect(asked.filter((u) => u.includes("/music/"))).toEqual([]);
    expect(atButton.buttonMegabytes).toBeLessThanOrEqual(config.budgets.site.firstLoadMb);
    expect(after.onShelf).toBe(music.length);
    // Every music item the list ships says so itself.
    expect(music.filter(([, i]) => i.firstLoad !== false).map(([id]) => id)).toEqual([]);
  });
});
