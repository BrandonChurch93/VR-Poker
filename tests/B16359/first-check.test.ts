// Compare genuinely ready playback with the same live hand when all four
// background slots are on effects. Only HTTP and the audio device are fake.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, it, vi } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { isPackedAudioReady, prefetchDeferredPacks, resetPackCaches } from "../../src/core/packs";
import type { Stream } from "../../src/core/random";
import { stillInputs } from "../../src/core/world";
import { wordlessWanted } from "../../src/faces/wordless";
import { pokerKeys } from "../../src/hands/shortcuts";
import { createSound, sound } from "../../src/sound";
import { isFirstNightLine, loadRank } from "../../src/sound/loader";
import type { Manifest } from "../../src/sound/manifest";
import { FakeAudio, settle } from "../../src/sound/testing/fake-audio";
import { readTheList } from "../../src/sound/testing/listread";
import { linesSetOff } from "../../src/talk/system";

// Observe the production streams, including talk's private generator.
// No replacement values, consumption or rewinding.
const generators = vi.hoisted(() => [] as Map<string, Stream>[]);
vi.mock("../../src/core/random", async actual => {
  const original = await actual<typeof import("../../src/core/random")>();
  return { ...original, createRandom(seed: number) {
    const random = original.createRandom(seed);
    const streams = new Map<string, Stream>();
    generators.push(streams);
    return { seed, stream(name: string) {
      const s = random.stream(name);
      streams.set(name, s);
      return s;
    } };
  } };
});

const seed = 16356, check = "A6.08", next = "E2.02";
const { tickHz: hz, maxCatchUpTicks: cap } = config.clock;
const list: Manifest = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
const hash = () => createHash("sha256");

// Packed byte identities instead of playable samples. Keep the list's
// durations, first-load flags and separate room/opening/first-night/effect
// tiers. Later packs are grouped; this hand does not need them.
function network(slow: boolean) {
  const packs = ["room", "opening", "first", "effects", "later", "music"].map(n => "packs/" + n + ".bin");
  const groups = packs.map(() => [] as number[]);
  const clips: { id: string; seconds: number }[] = [];
  const entries: Record<string, number[]> = {};
  function add(tier: number, id: string, file: string, seconds: number) {
    entries["audio/opus/" + file + ".ogg"] = [tier, groups[tier].length * 4, 4];
    groups[tier].push(clips.length);
    clips.push({ id, seconds });
  }
  add(0, "probe", list.sets.first!.probe, 0.25);
  for (const [id, item] of Object.entries(list.items)) {
    const tier = item.firstLoad === false || item.kind === "music" ? 5 :
      item.kind !== "line" ? (loadRank(id, item.kind).rank === 0 ? 0 : 3) :
      /^(A1|E[123]|D[45])\.|^(B12\.22|E9\.0[345])$/.test(id) ? 1 : isFirstNightLine(id) ? 2 : 4;
    for (const piece of item.pieces) add(tier, id, piece.file, piece.seconds);
  }
  const data = groups.map(g => new Uint8Array(new Uint32Array(g).buffer));
  const requests: string[] = [];
  let stream!: ReadableStreamDefaultController<Uint8Array>, sent = 0;
  vi.stubGlobal("document", { querySelector: () => ({}) });
  vi.stubGlobal("fetch", async (url: string) => {
    const path = url.replace(/^\.\//, "");
    requests.push(path);
    if (path === "audio/manifest.json") return Response.json(list);
    if (path === "packs/manifest.json") return Response.json({ v: 1, audioPacks: packs, audioIndex: "index" });
    if (path === "index") return Response.json({ v: 1, entries, packs, openingPacks: 2, firstLoadPacks: 4 });
    if (slow && path === packs[3]) return new Response(new ReadableStream<Uint8Array>({ start(c) { stream = c; } }));
    return data[packs.indexOf(path)] ? new Response(data[packs.indexOf(path)]) : new Response(null, { status: 404 });
  });
  return {
    requests, clips,
    advance(tick: number) {
      if (slow && tick % (10 * hz) === 0) stream.enqueue(data[3].slice(sent, ++sent));
    },
    finish() {
      if (slow) { stream.enqueue(data[3].slice(sent)); stream.close(); }
    },
  };
}

async function hand(slow: boolean) {
  const site = network(slow), audio = new FakeAudio();
  const ids = new Map<unknown, string>();
  let now = 0, complete = -1, release: (() => void) | undefined;
  let closing = false;
  const calls: [string, number][] = [];
  const page = createSound({ makeAudio: () => audio, now: () => audio.currentTime,
    decode: async bytes => {
      const clip = site.clips[new Uint32Array(bytes)[0]];
      if (clip.id.startsWith("A6.")) calls.push([clip.id, now]);
      if (slow && !closing && clip.id === check) {
        // Spend two game ticks decoding the slice after the resident read.
        complete = now + 2;
        await new Promise<void>(done => { release = done; });
      }
      const buffer = audio.createBuffer(1, Math.round(clip.seconds * audio.sampleRate), audio.sampleRate);
      ids.set(buffer, clip.id);
      return buffer;
    } }, { shipped: true });
  expect((await page.prepare({ deferLoad: true })).state).toBe("ready");
  const warm = prefetchDeferredPacks("./", "first-night", "first");
  await settle();
  expect(page.sitDown()).toBe(true);
  await page.buttonReady();
  const loader = page.parts().loader!;
  if (slow) await settle(2000);
  else { await warm; await loader.idle(); }
  expect(loader.fileState(check)).toBe(slow ? "waiting" : "loaded");
  // The ready reference has served every slice and released the pack.
  // Only the stalled case must still have the compressed bytes in memory.
  expect(isPackedAudioReady("audio/opus/voice/A6.08.ogg")).toBe(slow);
  vi.spyOn(sound, "lineReady").mockImplementation(page.lineReady);
  page.setLinesSetOff(linesSetOff);
  page.setSoundsWanted(wordlessWanted);
  generators.length = 0;
  const night = startNight({ mode: "live", preset: "night.first", seed, byHands: true, autoplay: false, captions: true });
  const w = night.engine.world, keys = pokerKeys();
  const inputLog: [number, string][] = [];
  night.setSource({ name: "scripted", at(tick) {
    const input = stillInputs(tick, config);
    if (tick === 3569 || tick === 4800) {
      const press = keys.press(w, tick === 3569 ? "a" : "b");
      if (!press) throw Error("shortcut unavailable at " + tick);
      inputLog.push([tick, press]);
      input.presses.push(press);
    }
    return input;
  } });
  const hashes = { game: hash(), hands: hash(), talk: hash(), captions: hash(), inputs: hash() };
  const starts = [], lines = [], captions = new Set<string>();
  let frame = 0, cursor = 0, seen = -1, loaded = -1, before: string[] = [];
  try {
    while (w.tick < 4810) {
      const span = 1 + frame++ % cap;
      for (let n = 0; n < span; n++) {
        night.engine.step(1);
        now = w.tick;
        site.advance(now);
        if (now === complete) { release?.(); await settle(); }
        hashes.game.update(JSON.stringify(w.game));
        hashes.hands.update(JSON.stringify(w.hands));
        hashes.talk.update(JSON.stringify(w.talk));
        hashes.captions.update(JSON.stringify(w.ui.captions));
        hashes.inputs.update(JSON.stringify(night.engine.lastInputs));
        for (const l of w.talk.started) if (l.lineId === check || l.lineId === next) lines.push({ ...l });
        for (const c of w.ui.captions) if (c.lineId === check || c.lineId === next)
          captions.add([c.lineId, c.fromTick, c.toTick].join(":"));
      }
      if (seen < 0 && linesSetOff(w).includes(check)) {
        seen = now;
        before = [...site.requests];
      }
      audio.advance(span / hz);
      page.system.draw!(w, { tick: w.tick, seed, frame: -1, shutter: 0, next: null,
        tier: "rough", diagnostic: "none", captions: true });
      await settle(40);
      if (seen >= 0 && loaded < 0 && loader.isLineLoaded(check)) loaded = now;
      for (; cursor < audio.starts.length; cursor++) {
        const source = audio.starts[cursor], id = ids.get(source.buffer);
        if (id && list.items[id]?.kind === "line") starts.push({ id, at: w.tick, ...source.started });
      }
    }
    const rng = generators.map(streams => Array.from(streams, ([name, s]) => [name, s.save()]));
    const v = w.game.view!;
    const result = {
      inputLog, tick: now, lines, captions: [...captions], starts,
      hashes: Object.fromEntries(Object.entries(hashes).map(([k, h]) => [k, h.digest("hex")])),
      events: hash().update(JSON.stringify(night.set.game.night()!.events)).digest("hex"),
      sound: hash().update(JSON.stringify(w.sound.events)).digest("hex"),
      rng: hash().update(JSON.stringify(rng)).digest("hex"),
      pot: v.potDollars, dollars: v.seats.You.dollars, seats: v.seats,
    };
    const names = [...generators.flatMap(g => [...g.keys()])];
    console.log(JSON.stringify({ slow, seen, loaded, calls: slow ? [...calls] : calls.length, complete,
      requests: site.requests, ...result, seats: undefined, starts: starts.slice(-4), streams: names.length }));
    expect.soft(names).toEqual(expect.arrayContaining(["deal", "talk", "pace", "man.Donnie", "man.Sal", "man.Vince"]));
    expect.soft(site.requests).toEqual(before);
    expect.soft(new Set(site.requests).size).toBe(site.requests.length);
    return { result, seen, loaded, calls: [...calls], complete };
  } finally {
    closing = true;
    page.standUp();
    release?.();
    site.finish();
    await warm;
    await loader.idle();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    resetPackCaches();
  }
}

it("one local check matches the ready table through Sal's instruction and the player's bet", async () => {
  const read = await readTheList();
  console.log(read.said);
  const ready = await hand(false), local = await hand(true);
  expect(ready.result.lines.map(l => l.lineId)).toEqual([check, next]);
  expect(ready.result.lines[0]).toMatchObject({ speaker: "Donnie", startTick: 4358, endTick: 4398 });
  expect(ready.result.lines[1].endTick).toBeLessThan(4800);
  expect(ready.result.captions.some(c => c.startsWith(check + ":"))).toBe(true);
  expect(ready.result.captions.some(c => c.startsWith(next + ":"))).toBe(true);
  expect(ready.result.starts.filter(s => s.id === check)).toEqual([expect.objectContaining({ at: 4360, offset: 0 })]);
  expect(ready.result.pot).toBe(50);
  expect(ready.result.dollars).toBe(180);
  for (const seat of Object.values(ready.result.seats)) expect(seat.cards).toHaveLength(5);
  expect(local.calls).toEqual([[check, local.seen]]);
  expect(local.complete).toBe(local.seen + 2);
  expect(local.loaded).toBeLessThan(ready.result.lines[0].startTick);
  expect(local.loaded).toBeGreaterThanOrEqual(local.complete);
  expect(local.result).toEqual(ready.result);
}, 120_000);
