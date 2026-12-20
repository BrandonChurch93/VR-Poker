import { afterEach, describe, expect, it, vi } from "vitest";
import { createSound } from "../src/sound/index.js";
import { FakeAudio, fakeFile } from "../src/sound/testing/fake-audio.js";
import {
  canFetchLooseAudio, fetchPackedAudio, getRetainedAudioPackCount,
  prefetchDeferredPacks, resetPackCaches,
} from "../src/core/packs.js";

// The player keeps the probes, but not a second copy of each line. Consecutive
// files in one binary include a complete first file even in the short response.
const first = "audio/opus/voice/A1.01.ogg";
const last = "audio/opus/voice/A1.02.ogg";
const catalog = "packs/index.json";
const bin = "packs/audio-1.bin";
const packs = ["packs/probe.bin", bin];
const index = { v: 1, packs, firstLoadPacks: 2, entries: {
  "audio/opus/decode-test.ogg": [0, 0, 1], [first]: [1, 0, 2], [last]: [1, 2, 2],
} };
const manifest = { v: 1, compact: true, faces: "packs/face.json", facesLater: "packs/later.json",
  audioPacks: packs, audioIndex: catalog, sizes: { [bin]: 4, [packs[0]]: 1 } };
const complete = () => new Response(Uint8Array.of(20, 21, 22, 23));
type Fault = (file: string, attempt: number) => Response | Promise<Response> | undefined;
const host = (fault: Fault) => {
  vi.stubGlobal("__VR_POKER_EMBEDDED__", true);
  vi.stubGlobal("document", { querySelector: () => ({}) });
  const calls: { file: string; cache?: RequestCache }[] = [];
  const forFile = (file: string) => calls.filter(c => c.file === file);
  const listeners = new Map<string, (() => void)[]>();
  const requested = (file: string) => new Promise<void>(resolve => {
    if (forFile(file).length) return resolve();
    listeners.set(file, [...(listeners.get(file) ?? []), resolve]);
  });
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    const file = url.replace(/^\.\//, "");
    calls.push({ file, cache: init?.cache });
    for (const resolve of listeners.get(file) ?? []) resolve();
    listeners.delete(file);
    const answer = fault(file, forFile(file).length);
    if (answer) return answer;
    if (file === "packs/manifest.json") return Response.json(manifest);
    if (file === catalog) return Response.json(index);
    if (file === bin) return complete();
    return new Response("", { status: 404 });
  });
  return { calls, forFile, requested };
};
const both = () => Promise.all([first, last].map(async name => {
  const data = await fetchPackedAudio(name);
  return data && Array.from(new Uint8Array(data));
}));

afterEach(() => {
  resetPackCaches();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("B12362: recover a failed voice pack without changing the selected sound set", () => {
  const primary = "packs/first-voices.bin";
  const backup = "packs/second-voices.bin";
  const firstProbe = "packs/first-test.bin";
  const secondProbe = "packs/second-test.bin";
  const ids = ["A1.01", "A1.02", "D2.01"];
  const listen = async (fault: Fault, options: {
    reject?: string[]; budget?: number; now?: () => number; opening?: string[]; separate?: string;
  } = {}) => {
    const audio = new FakeAudio();
    for (const codec of options.reject ?? []) audio.decodes.delete(codec);
    const opening = options.opening ?? ids.slice(0, 2);
    const separate = options.separate ?? ids[2];
    const voices = [...opening, separate];
    const list = {
      version: 1,
      sets: {
        first: { dir: "opus", ext: "ogg", mime: "audio/ogg", probe: "decode-test" },
        second: { dir: "mp3", ext: "mp3", mime: "audio/mpeg", probe: "decode-test" },
      },
      items: Object.fromEntries(voices.map((id, i) =>
        [id, { kind: "line", pieces: [{ file: "voice/" + id, seconds: i + 1, loop: null, lufs: -23 }] }])),
    };
    const bins = new Map<string, Uint8Array>();
    const entries: Record<string, number[]> = {};
    for (const [dir, ext, probe, voices] of [["opus", "ogg", firstProbe, primary], ["mp3", "mp3", secondProbe, backup]]) {
      const pack = (name: string, parts: [string, number][]) => {
        const data: number[] = [];
        for (const [path, seconds] of parts) {
          const bytes = new Uint8Array(fakeFile(dir, seconds));
          entries["audio/" + dir + "/" + path + "." + ext] = [bins.size, data.length, bytes.length];
          data.push(...bytes);
        }
        bins.set(name, Uint8Array.from(data));
      };
      pack(probe, [["decode-test", 0.25]]);
      pack(voices, opening.map((id, i) => ["voice/" + id, i + 1]));
      pack("packs/" + dir + "-other.bin", [["voice/" + separate, opening.length + 1]]);
    }
    const files = [...bins.keys()];
    const h = host((file, n) => {
      if (file === "audio/manifest.json") return Response.json(list);
      if (file === "packs/manifest.json") return Response.json({ ...manifest, audioPacks: files, sizes: {} });
      if (file === catalog) return Response.json({ v: 1, packs: files, entries, firstLoadPacks: 3, openingPacks: 2 });
      return fault(file, n) ?? (bins.has(file) ? new Response(bins.get(file)!.slice()) : undefined);
    });
    const said: string[] = [];
    const sound = createSound({ makeAudio: () => audio, now: options.now, log: s => said.push(s) },
      { shipped: true, decodedLinesMb: options.budget });
    const start = await sound.prepare();
    const loader = sound.parts().loader!;
    const loose = () => h.calls.filter(c => /\.(mp3|ogg)$/.test(c.file));
    return { ...h, start, sound, loader, loose, said, audio };
  };
  const down = () => new Response("", { status: 503 });
  const lost: Fault = file => file === primary ? down() : undefined;
  const looseTest = "audio/mp3/decode-test.mp3";

  it.each([1000, 5000, Infinity])("rechecks a lost alternate probe only on a due ask; back at %s ms", async back => {
    let ms = 0;
    vi.spyOn(performance, "now").mockImplementation(() => ms);
    const h = await listen((file, n) => {
      if (file === secondProbe && ms < back) return down();
      if (file === looseTest) throw new TypeError("connection lost");
      return lost(file, n);
    }, { now: () => ms / 1000, opening: [ids[0]] });
    await h.loader.idle();
    expect(h.sound.sitDown()).toBe(true);
    for (const [at, asks] of [[0, 1], [999, 1], [1000, 2], [4999, 2], [5000, 3], [9001, 3]]) {
      ms = at;
      await Promise.all(Array.from({ length: 8 }, () => h.loader.demand(ids[0])));
      await h.loader.idle();
      const attempts = Math.min(asks, back === 1000 ? 2 : 3);
      expect(h.forFile(secondProbe)).toHaveLength(1 + attempts); // Initial clean retry, then one per ask.
      expect(h.forFile(looseTest)).toHaveLength(attempts - Number(ms >= back));
      expect(h.forFile(backup)).toHaveLength(Number(ms >= back));
      expect(h.loader.stats()).toMatchObject({ set: "first", failedAsks: attempts - Number(ms >= back) });
    }
    if (back === Infinity) {
      expect(h.loader.fileState(ids[0])).toBe("failed");
      h.loader.broughtBack();
      expect(h.forFile(looseTest)).toHaveLength(3);
      await h.loader.demand(ids[0]);
      expect(h.forFile(looseTest)).toHaveLength(4);
    } else {
      expect(h.loader.buffer(ids[0])).toMatchObject({ format: "mp3", duration: 1 });
    }
    expect(h.loose().every(c => c.file === looseTest)).toBe(true);
    expect(h.loader.buffer(ids[2])).toMatchObject({ format: "opus" });
  });

  it("shares a lost test across more than one recovery slot and uses the loose test on return", async () => {
    let ms = 0;
    vi.spyOn(performance, "now").mockImplementation(() => ms);
    const opening = ["A1.01", "A1.02", "A1.06", "A1.10", "A1.11", "E3.02"];
    const h = await listen((file, n) => {
      if (file === secondProbe) return down();
      if (file === looseTest) return ms ? new Response(fakeFile("mp3", 0.25)) : down();
      return lost(file, n);
    }, { opening, now: () => ms / 1000 });
    await h.loader.idle();
    expect(h.forFile(looseTest)).toHaveLength(1);
    expect(h.loader.stats().failedAsks).toBe(opening.length);
    ms = 1000;
    await Promise.all(opening.map(id => h.loader.demand(id)));
    await h.loader.idle();
    expect(h.forFile(looseTest)).toHaveLength(2);
    expect(h.forFile(backup)).toHaveLength(1);
    for (const id of opening) expect(h.loader.buffer(id)).toMatchObject({ format: "mp3" });
    expect(getRetainedAudioPackCount()).toBe(0);
  });

  it.each(["missing", "refused", "empty", "undecodable"])("keeps an alternate test verdict of %s across later asks", async problem => {
    let ms = 0;
    vi.spyOn(performance, "now").mockImplementation(() => ms);
    const h = await listen((file, n) => {
      if (file === secondProbe) return down();
      if (file !== looseTest) return lost(file, n);
      if (problem === "missing") return new Response("", { status: 404 });
      if (problem === "refused") return new Response("", { status: 403 });
      return new Response(problem === "empty" ? fakeFile("mp3", 0) : fakeFile("bad", 1));
    }, { now: () => ms / 1000, opening: [ids[0]] });
    await h.loader.idle();
    for (const at of [1000, 5000, 9001]) {
      ms = at;
      if (at === 9001) h.loader.broughtBack();
      await h.loader.demand(ids[0]);
      await h.loader.idle();
    }
    expect(h.forFile(primary)).toHaveLength(5);
    expect(h.forFile(secondProbe)).toHaveLength(2);
    expect(h.forFile(looseTest)).toHaveLength(1);
    expect(h.forFile(backup)).toHaveLength(0);
    expect(h.loader.stats().set).toBe("first");
  });

  it("shares the clean retry, then a single new probe and alternate pack for both clips", async () => {
    const h = await listen(lost);
    await Promise.all([h.loader.idle(), h.loader.demand(ids[0]), h.loader.demand(ids[1]), h.loader.buttonReady]);
    expect(h.start).toMatchObject({ state: "ready", set: "first", probes: [{ set: "first", result: "decoded" }] });
    expect(h.forFile(primary).map(c => c.cache)).toEqual([undefined, "reload"]);
    expect(h.calls.filter(c => [primary, secondProbe, backup].includes(c.file)).map(c => c.file))
      .toEqual([primary, primary, secondProbe, backup]);
    for (const [i, id] of ids.entries()) {
      expect(h.loader.buffer(id)).toMatchObject({ format: i === 2 ? "opus" : "mp3", duration: i + 1 });
    }
    expect(h.loader.stats()).toMatchObject({ loaded: 3, failedAsks: 0, set: "first" });
    expect(h.forFile("packs/mp3-other.bin")).toHaveLength(0);
    expect(h.loose()).toEqual([]);
    expect(getRetainedAudioPackCount()).toBe(0);
  });

  it.each([0, 1])("does not ask for another codec if the original succeeds after %i interruptions", async drops => {
    const h = await listen((file, n) => file === primary && n <= drops ? down() : undefined);
    await h.loader.idle();
    expect(h.forFile(primary)).toHaveLength(1 + drops);
    expect(h.forFile(secondProbe)).toHaveLength(0);
    expect(h.forFile(backup)).toHaveLength(0);
    expect(h.loader.buffer(ids[0])).toMatchObject({ format: "opus", duration: 1 });
    expect(h.loose()).toEqual([]);
  });

  it("keeps recovered bytes under the line budget and decodes on demand without re-fetching", async () => {
    const h = await listen(lost, { budget: 0 });
    await h.loader.idle();
    expect(h.loader.fileState(ids[1])).toBe("fetched");
    const n = h.calls.length;
    await h.loader.demand(ids[1]);
    expect(h.loader.buffer(ids[1])).toMatchObject({ format: "mp3", duration: 2 });
    expect(h.calls).toHaveLength(n);
  });

  it("does not fetch clips in an alternate format the browser cannot decode", async () => {
    const h = await listen(lost, { reject: ["mp3"] });
    await h.loader.idle();
    expect(h.forFile(secondProbe)).toHaveLength(1);
    expect(h.forFile(backup)).toHaveLength(0);
    expect(h.loader.stats().failedAsks).toBe(2);
    expect(h.loader.buffer(ids[2])).toMatchObject({ format: "opus" });
    expect(h.loose()).toEqual([]);
  });

  it("never retries an Opus decoder already rejected at start", async () => {
    const h = await listen(file => file === backup ? down() : undefined, { reject: ["opus"] });
    await h.loader.idle();
    expect(h.start.set).toBe("second");
    expect(h.forFile(firstProbe)).toHaveLength(1);
    expect(h.forFile(primary)).toHaveLength(0);
    expect(h.loader.stats().failedAsks).toBe(2);
    expect(h.loose()).toEqual([]);
  });

  it("still refuses to start if neither decoder works", async () => {
    const h = await listen(lost, { reject: ["opus", "mp3"] });
    expect(h.start.state).toBe("cannot-decode");
    expect(h.sound.sitDown()).toBe(false);
    expect(h.forFile(primary)).toHaveLength(0);
    expect(h.forFile(backup)).toHaveLength(0);
  });

  it.each([secondProbe, backup])("a whole pack held at %s cannot starve the last greeting or finish idle early", async held => {
    const opening = ["A1.01", "A1.02", "A1.06", "A1.10", "A1.11", "E3.02"];
    let release!: () => void;
    const gate = new Promise<void>(go => { release = go; });
    const h = await listen((file, n) => file === held ? gate.then(() =>
      new Response(held === secondProbe ? fakeFile("mp3", 0.25) :
        new Blob(opening.map((_, i) => fakeFile("mp3", i + 1))))) : lost(file, n),
    { opening, separate: "E1.01" });
    try {
      let idle = false, demanded = false, ready = false;
      const done = h.loader.idle().then(() => { idle = true; });
      const button = h.loader.buttonReady.then(() => { ready = true; });
      await Promise.all([h.requested(held), button]);
      await h.loader.demand("E1.01");
      expect(h.forFile(held)).toHaveLength(1);
      expect(ready).toBe(true);
      expect(h.loader.buffer("E1.01")).toMatchObject({ format: "opus", duration: opening.length + 1 });
      const requests = Promise.all(opening.map(id => h.loader.demand(id))).then(() => { demanded = true; });
      await Promise.resolve();
      expect(idle).toBe(false);
      expect(demanded).toBe(false);
      expect(h.sound.sitDown()).toBe(true);
      release();
      await Promise.all([done, button, requests]);
      for (const [i, id] of opening.entries()) {
        expect(h.loader.buffer(id)).toMatchObject({ format: "mp3", duration: i + 1 });
      }
      expect(h.forFile(primary)).toHaveLength(2);
      expect(h.forFile(secondProbe)).toHaveLength(1);
      expect(h.forFile(backup)).toHaveLength(1);
      expect(h.loader.stats()).toMatchObject({ set: "first", loaded: 7, failedAsks: 0 });
      expect(getRetainedAudioPackCount()).toBe(0);
      expect(h.loose()).toEqual([]);
    } finally {
      release();
    }
  });

  it.each([false, true])("counts two dead packs as one failed ask, last attempt recovers=%s", async recovers => {
    let ms = 0;
    vi.spyOn(performance, "now").mockImplementation(() => ms);
    const h = await listen((file, n) => file === primary || (file === backup && (!recovers || n < 4))
      ? down() : undefined, { now: () => ms / 1000, opening: [ids[0]] });
    await h.loader.idle();
    for (const [at, asks, wire] of [[0, 1, 2], [999, 1, 2], [1000, 2, 3], [4999, 2, 3], [5000, 3, 4], [9001, 3, 4]]) {
      ms = at;
      await Promise.all(Array.from({ length: 8 }, () => h.loader.demand(ids[0])));
      await h.loader.idle();
      expect(h.loader.stats().failedAsks).toBe(recovers && asks === 3 ? 2 : asks);
      expect(h.forFile(primary)).toHaveLength(wire);
      expect(h.forFile(backup)).toHaveLength(wire);
      expect(h.forFile(secondProbe)).toHaveLength(1);
    }
    expect(h.loader.fileState(ids[0])).toBe(recovers ? "loaded" : "failed");
    expect(h.loader.buffer(ids[2])).toMatchObject({ format: "opus" });
    expect(h.loader.stats().set).toBe("first");
    expect(h.loose()).toEqual([]);
  });

  it.each([secondProbe, backup])("Sit does not wait for %s; a reset abandons the pending response", async held => {
    let resume!: () => void;
    const wait = new Promise<void>(resolve => { resume = resolve; });
    const h = await listen((file, n) => file === held ? wait.then(() =>
      new Response(held === secondProbe ? fakeFile("mp3", 0.25) :
        new Blob([fakeFile("mp3", 1), fakeFile("mp3", 2)]))) : lost(file, n));
    try {
      await h.requested(held);
      expect(h.forFile(held)).toHaveLength(1);
      await h.loader.buttonReady;
      expect(h.sound.sitDown()).toBe(true);
      const count = h.calls.length;
      resetPackCaches();
      resume();
      await h.loader.idle();
      expect(h.calls).toHaveLength(count);
      expect(h.loader.buffer(ids[0])).toBeUndefined();
      expect(h.loose()).toEqual([]);
    } finally {
      resume();
    }
  });
});

describe("B12346: deferred audio follows the decoder that passed the probe", () => {
  // One Opus effects pack corresponds to two MP3 packs. Layout and order of
  // the index entries are deliberately different from the real build.
  const files = Array.from({ length: 12 }, (_, i) => "packs/group-" + i + ".bin");
  const entries = {
    "audio/opus/decode-test.ogg": [0, 0, 1],
    [first]: [1, 0, 1],
    [last]: [1, 1, 1],
    "audio/opus/sfx/chip.ogg": [2, 0, 1],
    "audio/opus/sfx/beer.ogg": [2, 1, 1],
    "audio/opus/voice/F1.03.ogg": [3, 0, 1],
    "audio/opus/music/tape.ogg": [4, 0, 1],
    "audio/mp3/decode-test.mp3": [5, 0, 1],
    "audio/mp3/sfx/beer.mp3": [8, 0, 1],
    "audio/mp3/voice/A1.01.mp3": [6, 0, 1],
    "audio/mp3/voice/A1.02.mp3": [6, 1, 1],
    "audio/mp3/sfx/chip.mp3": [7, 0, 1],
    "audio/mp3/voice/F1.03.mp3": [9, 0, 1],
    "audio/mp3/music/tape.mp3": [10, 0, 1],
    "audio/mp3/voice/A1.01.json": [11, 0, 1],
  };
  const dual = (openingPacks?: number, laterVoicePacks?: number[]) => host((file, n) => {
    if (file === "packs/manifest.json") return Response.json({ ...manifest, audioPacks: files, sizes: {} });
    if (file === catalog) return Response.json({ v: 1, packs: files, entries, firstLoadPacks: 3, openingPacks, laterVoicePacks });
    if (file === files[6] && n === 1) return new Response("", { status: 503 });
    if (files.includes(file)) return new Response(new Uint8Array([1, 2, 6].includes(files.indexOf(file)) ? 2 : 1));
  });
  it.each([
    { set: "first" as const, count: 2, expected: [1] },
    { set: "second" as const, count: 2, expected: [6, 6] },
    { set: "first" as const, count: undefined, expected: [1] },
    { set: "first" as const, count: 1, expected: [] },
    { set: "first" as const, count: 3, expected: [1, 2] },
  ])("warms only the opening by default for $set with $count opening packs", async ({ set, count, expected }) => {
    const h = dual(count);
    await prefetchDeferredPacks("./", undefined, set);
    expect(h.forFile(catalog)).toHaveLength(1);
    expect(h.calls.filter(c => c.file.endsWith(".bin")).map(c => files.indexOf(c.file))).toEqual(expected);
  });
  it.each([
    { set: "first" as const, expected: [1, 2] },
    { set: "second" as const, expected: [6, 6, 7, 8] },
    { set: null, expected: [] },
  ])("warms the welcome before first-night groups only in the selected set: $set", async ({ set, expected }) => {
    const h = dual(2);
    await prefetchDeferredPacks("./", "first-night", set);
    expect(h.forFile(manifest.faces)).toHaveLength(1);
    expect(h.calls.filter(c => c.file.endsWith(".bin")).map(c => files.indexOf(c.file))).toEqual(expected);
  });
  it.each([
    { set: "first" as const, expected: [1, 2, 3] },
    { set: "second" as const, expected: [6, 6, 7, 8, 9] },
    { set: null, expected: [] },
  ])("follows the first-night transfers with only the marked voices for $set", async ({ set, expected }) => {
    // Even a bad hint cannot select the probe, music, sidecars or a foreign codec.
    const h = dual(2, [0, 3, 4, 9, 9, 10, 11, 12, -1]);
    await prefetchDeferredPacks("./", "first-night", set);
    expect(h.calls.filter(c => c.file.endsWith(".bin")).map(c => files.indexOf(c.file))).toEqual(expected);
  });
  it("never guesses later groups from file names, or expands a numeric limit", async () => {
    const h = dual(2, [3]);
    await prefetchDeferredPacks("./", 99, "first");
    expect(h.calls.filter(c => c.file.endsWith(".bin")).map(c => files.indexOf(c.file))).toEqual([1, 2]);
    await prefetchDeferredPacks("./", "first-night", "second");
    expect(h.forFile(files[9])).toHaveLength(0);
  });
  it("does not start the later voice group after the page drops this generation", async () => {
    const h = dual(2, [3, 9]);
    const pending = prefetchDeferredPacks("./", "first-night", "first");
    await h.requested(files[2]);
    resetPackCaches();
    await pending;
    expect(h.forFile(files[3])).toHaveLength(0);
  });
  it("keeps later sound cold when an older index has no first-load boundary", async () => {
    const h = host(file => {
      if (file === "packs/manifest.json") return Response.json({ ...manifest, audioPacks: files, sizes: {} });
      if (file === catalog) return Response.json({ v: 1, packs: files, entries, openingPacks: 2 });
      if (file === files[1]) return new Response(new Uint8Array(2));
    });
    await prefetchDeferredPacks("./", "first-night", "first");
    expect(h.calls.filter(c => c.file.endsWith(".bin")).map(c => files.indexOf(c.file))).toEqual([1]);
  });
  it("warms both split groups and shares the retry with the MP3 reader, never asking for the rejected set", async () => {
    const h = dual();
    const prefetch = prefetchDeferredPacks("./", 99, "second");
    await h.requested(files[8]);
    expect(h.forFile(files[8])).toHaveLength(1);
    expect(await fetchPackedAudio("audio/mp3/voice/A1.01.mp3")).toHaveProperty("byteLength", 1);
    await prefetch;
    expect(h.forFile(files[6]).map(c => c.cache)).toEqual([undefined, "reload"]);
    expect(h.forFile(manifest.faces)).toHaveLength(1);
    expect(h.calls.filter(c => c.file.endsWith(".bin")).map(c => files.indexOf(c.file)).sort()).toEqual([6, 6, 7, 8]);
  });
  it.each([
    { set: "first" as const, limit: 99, expected: [1, 2] },
    { set: "second" as const, limit: 1, expected: [6, 6] },
    { set: null, limit: 99, expected: [] },
  ])("respects the first-load selection for $set at limit $limit", async ({ set, limit, expected }) => {
    const h = dual();
    await prefetchDeferredPacks("./", limit, set);
    expect(h.forFile(manifest.faces)).toHaveLength(1);
    expect(h.calls.filter(c => c.file.endsWith(".bin")).map(c => files.indexOf(c.file))).toEqual(expected);
  });
});

describe("B9279: the public player's packed voices recover as a group", () => {
  it.each(["offline", "not JSON", "no entries", "missing tail", "wrong binary"])(
    "shares one clean index retry after %s, including with prefetch", async (problem) => {
      const h = host((file, n) => {
        if (file !== catalog || n > 1) return;
        if (problem === "offline") throw new TypeError("offline");
        if (problem === "not JSON") return new Response("{");
        if (problem === "no entries") return Response.json({ v: 1, packs });
        if (problem === "missing tail") return Response.json({ ...index, entries: { [first]: [1, 0, 2] } });
        return Response.json({ ...index, packs: [packs[0], "packs/old.bin"] });
      });
      prefetchDeferredPacks();
      expect(await both()).toEqual([[20, 21], [22, 23]]);
      expect(h.forFile(catalog).map(c => c.cache)).toEqual([undefined, "reload"]);
      expect(h.forFile(bin)).toHaveLength(1);
      expect(h.forFile("packs/old.bin")).toHaveLength(0);
      expect(getRetainedAudioPackCount()).toBe(0);
    },
  );

  it.each(["503", "cut off", "page", "empty", "overlong"])(
    "never gives even a valid-looking first line from a %s pack", async (problem) => {
      const h = host((file, n) => {
        if (file !== bin || n > 1) return;
        if (problem === "503") return new Response("", { status: 503 });
        if (problem === "page") return new Response("html", { headers: { "content-type": "text/html" } });
        if (problem === "empty") return new Response("");
        return new Response(Uint8Array.from(problem === "cut off" ? [1, 2] : [1, 2, 3, 4, 5]));
      });
      prefetchDeferredPacks();
      expect(await both()).toEqual([[20, 21], [22, 23]]);
      expect(h.forFile(bin).map(c => c.cache)).toEqual([undefined, "reload"]);
      expect(getRetainedAudioPackCount()).toBe(0);
      // Another use after release should be an ordinary cacheable request.
      expect(await both()).toEqual([[20, 21], [22, 23]]);
      expect(h.forFile(bin).map(c => c.cache)).toEqual([undefined, "reload", undefined]);
    },
  );

  it.each([catalog, bin])("bounds repeated requests to %s during an outage and recovers on demand", async (lost) => {
    let time = 1;
    vi.spyOn(performance, "now").mockImplementation(() => time);
    const h = host((file, n) => file === lost && n <= 3 ? new Response("", { status: 503 }) : undefined);
    for (let i = 0; i < 100; i++) expect(await both()).toEqual([null, null]);
    expect(h.forFile(lost)).toHaveLength(2);
    expect(await canFetchLooseAudio(first)).toBe(false);
    expect(getRetainedAudioPackCount()).toBe(0);
    time += 1000;
    expect(await both()).toEqual([null, null]);
    time += 3999;
    expect(await both()).toEqual([null, null]);
    expect(h.forFile(lost)).toHaveLength(3);
    time++;
    expect(await both()).toEqual([[20, 21], [22, 23]]);
    expect(h.forFile(lost)).toHaveLength(4);
    expect(h.calls.every(c => c.file.startsWith("packs/"))).toBe(true);
  });

  it("does not let a discarded request evict or retry over a newer start", async () => {
    let answer!: (res: Response) => void;
    const old = new Promise<Response>(resolve => { answer = resolve; });
    const h = host((file, n) => file === bin && n === 1 ? old : undefined);
    const previous = fetchPackedAudio(first);
    await h.requested(bin);
    expect(h.forFile(bin)).toHaveLength(1);
    resetPackCaches();
    expect(await fetchPackedAudio(first)).not.toBeNull();
    answer(new Response("", { status: 503 }));
    expect(await previous).toBeNull();
    expect(await fetchPackedAudio(last)).not.toBeNull();
    expect(h.forFile(bin)).toHaveLength(2);
    expect(getRetainedAudioPackCount()).toBe(0);
  });

  it("lets the direct list proceed without waiting for an optional pack index", async () => {
    const h = host(() => undefined);
    expect(await fetchPackedAudio("./audio/manifest.json")).toBeNull();
    expect(await canFetchLooseAudio("./audio/manifest.json")).toBe(true);
    expect(h.calls).toEqual([]);
  });
});
