// No visitor, rendering or hearing claim. Distinguish first observation of
// an old event from a decoder that actually stays pending through sync().
import { readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { isPackedAudioReady, prefetchDeferredPacks, resetPackCaches } from "../../src/core/packs";
import { addSound, emptyWorld, stillInputs } from "../../src/core/world";
import { wordlessWanted } from "../../src/faces/wordless";
import { pokerKeys } from "../../src/hands/shortcuts";
import { createSound, sound } from "../../src/sound";
import { isFirstNightLine, loadRank } from "../../src/sound/loader";
import type { Manifest } from "../../src/sound/manifest";
import { lineKey } from "../../src/sound/system";
import { FakeAudio, settle } from "../../src/sound/testing/fake-audio";
import { readTheList } from "../../src/sound/testing/listread";
import { madeUpSite } from "../../src/sound/testing/night";
import { TUNING } from "../../src/sound/tuning";
import { linesSetOff } from "../../src/talk/system";

const { tickHz: hz, maxCatchUpTicks: cap } = config.clock;
const list: Manifest = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
const seed = 16356;
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); resetPackCaches(); });

for (const [id, age] of [["D4.02", 79], ["E2.03", 45]] as const) {
  it(id + ": frame age and pending decode have different signatures", async () => {
    const grace = Math.floor(hz * TUNING.lateSeconds);
    const observations = [];
    for (const delay of [...Array.from({ length: cap }, (_, n) => n), grace, grace + 1, age, null]) {
      const audio = new FakeAudio();
      const site = madeUpSite({ sounds: [], music: [], lines: [id], lineSeconds: list.items[id].pieces[0].seconds });
      let unlock!: () => void;
      const gate = new Promise<void>(resolve => { unlock = resolve; });
      const page = createSound({ makeAudio: () => audio, fetchBytes: site.fetchBytes, now: () => audio.currentTime,
        decode: async bytes => {
          // The only other file is the format probe.
          if (delay === null && site.asked.some(url => url.includes("voice/" + id))) await gate;
          return audio.decodeAudioData(bytes);
        } });
      await page.prepare();
      expect(page.sitDown()).toBe(true);
      await settle();
      const { loader, player } = page.parts();
      const w = emptyWorld(config, seed, "live");
      w.tick = 1;
      addSound(w, { id, kind: "line", key: lineKey("Sal"), source: "Sal.mouth", at: [0, 1.2, -0.6] });
      const sync = (n: number) => { w.tick += n; audio.advance(n / hz); player!.sync(w); };
      const state = loader!.fileState(id);
      if (delay === null) {
        expect(state).toBe("fetched");
        for (let n = 0; n < age; n++) sync(1);
        expect(audio.starts).toHaveLength(0);
        unlock();
        await loader!.idle();
        sync(1);
      } else {
        expect(state).toBe("loaded");
        sync(1 + delay);
      }
      const starts = audio.starts.filter(s => s.buffer === loader!.buffer(id));
      expect(starts).toHaveLength(1);
      const offset = starts[0].started!.offset;
      expect(offset).toBeCloseTo(delay !== null && delay > grace ? delay / hz : 0, 9);
      observations.push({ state, age: w.tick - 2, offset });
      page.standUp();
    }
    console.log(JSON.stringify({ id, cap, grace, observations }));
  });
}

// The browser boundary is modeled: one four-byte identity per clip instead
// of encoded samples. Keep the shipped list, pack reader, loader, timing,
// live talk/keys and player. Only the effects stream remains in flight;
// its regular progress must not trigger the 30-second stall detector.
it("observes a first ante and bet with the opening and first-night packs local", async () => {
  const read = await readTheList();
  const packs = ["room", "opening", "first", "effects", "later", "music"].map(n => "packs/" + n + ".bin");
  const clips: { id: string; seconds: number }[] = [];
  const groups = packs.map(() => [] as number[]);
  const entries: Record<string, number[]> = {};
  function put(i: number, id: string, file: string, seconds: number) {
    entries["audio/opus/" + file + ".ogg"] = [i, groups[i].length * 4, 4];
    groups[i].push(clips.length);
    clips.push({ id, seconds });
  }
  put(0, "probe", list.sets.first!.probe, 0.25);
  for (const [id, item] of Object.entries(list.items)) {
    const tier = item.firstLoad === false || item.kind === "music" ? 5 :
      item.kind !== "line" ? (loadRank(id, item.kind).rank === 0 ? 0 : 3) :
      /^(A1|E[123]|D[45])\.|^(B12\.22|E9\.0[345])$/.test(id) ? 1 : isFirstNightLine(id) ? 2 : 4;
    for (const p of item.pieces) put(tier, id, p.file, p.seconds);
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
    if (path === packs[3]) return new Response(new ReadableStream<Uint8Array>({ start(c) { stream = c; } }));
    return data[packs.indexOf(path)] ? new Response(data[packs.indexOf(path)]) : new Response(null, { status: 404 });
  });
  const audio = new FakeAudio();
  const ids = new Map<unknown, string>();
  const page = createSound({ makeAudio: () => audio, now: () => audio.currentTime,
    decode: async bytes => {
      const clip = clips[new Uint32Array(bytes)[0]];
      const buffer = audio.createBuffer(1, Math.round(clip.seconds * audio.sampleRate), audio.sampleRate);
      ids.set(buffer, clip.id);
      return buffer;
    } }, { shipped: true });
  expect((await page.prepare({ deferLoad: true })).state).toBe("ready");
  const warm = prefetchDeferredPacks("./", "first-night", "first");
  await settle();
  expect(page.sitDown()).toBe(true);
  await page.buttonReady();
  await settle(2000);
  const loader = page.parts().loader!;
  const initial = Object.fromEntries(["E1.23", "E2.01", "D4.02", "D4.05", "E2.03", "A2.01", "A6.23"].map(id => [id, loader.fileState(id)]));
  vi.spyOn(sound, "lineReady").mockImplementation(page.lineReady);
  page.setLinesSetOff(linesSetOff);
  page.setSoundsWanted(wordlessWanted);
  const night = startNight({ mode: "live", preset: "night.first", seed, byHands: true, autoplay: false });
  const w = night.engine.world, keys = pokerKeys();
  const presses: string[] = [];
  night.setSource({ name: "scripted", at(tick) {
    const input = stillInputs(tick, config);
    input.presses.push(...presses.splice(0));
    return input;
  } });
  const seen = new Map<string, unknown>(), starts = [], spoken = [];
  let frame = 0, cursor = 0, ante = -1, turn = -1;
  try {
    while (w.tick < 120 * hz && (turn < 0 || w.tick < turn + 5 * hz)) {
      const span = 1 + frame++ % cap;
      for (let step = 0; step < span; step++) {
        const pending = w.game.pending;
        if (pending?.actor === "You" && pending.what === "ante" && ante < 0) {
          ante = w.tick;
          const pay = keys.press(w, "a");
          if (!pay) throw Error("Ante shortcut unavailable");
          presses.push(pay);
        }
        if (pending?.actor === "You" && pending.what === "turn" && turn < 0) turn = w.tick;
        night.engine.step(1);
        if (!(w.tick % (10 * hz))) stream.enqueue(data[3].slice(sent, ++sent));
        for (const l of w.talk.started) spoken.push({ id: l.lineId, at: l.startTick, end: l.endTick,
          off: l.setOffTick, state: loader.fileState(l.lineId), silent: !!l.notLoaded, notice: seen.get(l.lineId) });
      }
      audio.advance(span / hz);
      for (const id of [...linesSetOff(w), ...w.talk.coming.map(l => l.lineId)]) {
        if (!seen.has(id)) seen.set(id, { at: w.tick, state: loader.fileState(id),
          local: isPackedAudioReady("audio/opus/voice/" + id + ".ogg") });
      }
      page.system.draw!(w, { tick: w.tick, seed, frame: -1, shutter: 0, next: null,
        tier: "rough", diagnostic: "none", captions: true });
      await settle(40);
      for (; cursor < audio.starts.length; cursor++) {
        const source = audio.starts[cursor], id = ids.get(source.buffer);
        if (id && list.items[id]?.kind === "line") starts.push({ id, at: w.tick, offset: source.started!.offset });
      }
    }
    console.log(JSON.stringify({ seed, list: read.said, initial, ante, turn, sent, requests, spoken, starts }));
    expect(ante).toBeGreaterThan(0);
    expect(turn).toBeGreaterThan(ante);
    expect(requests.filter(p => p === packs[3])).toHaveLength(1);
    for (const id of ["E1.23", "E2.01", "D4.02", "E2.03"]) expect(initial[id], id).toBe("loaded");
    for (const id of ["E1.23", "E2.01"]) {
      const row = spoken.find(l => l.id === id)!;
      const played = starts.filter(l => l.id === id);
      expect(played).toHaveLength(1);
      expect(played[0].offset).toBe(0);
      expect(played[0].at - row.at).toBeGreaterThanOrEqual(1);
      expect(played[0].at - row.at).toBeLessThanOrEqual(cap);
    }
  } finally {
    page.standUp();
    stream.enqueue(data[3].slice(sent));
    stream.close();
    await warm;
    await loader.idle();
  }
}, 90_000);
