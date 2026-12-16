import { afterEach, describe, expect, it, vi } from "vitest";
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
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    const file = url.replace(/^\.\//, "");
    calls.push({ file, cache: init?.cache });
    const answer = fault(file, forFile(file).length);
    if (answer) return answer;
    if (file === "packs/manifest.json") return Response.json(manifest);
    if (file === catalog) return Response.json(index);
    if (file === bin) return complete();
    return new Response("", { status: 404 });
  });
  return { calls, forFile };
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
    await vi.waitFor(() => expect(h.forFile(bin)).toHaveLength(1));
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
