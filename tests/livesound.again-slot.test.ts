import { afterEach, describe, expect, it, vi } from "vitest";
import { createSound } from "../src/sound/index.js";
import { FakeAudio, fakeFile } from "../src/sound/testing/fake-audio.js";
import { resetPackCaches } from "../src/core/packs.js";
import { TUNING } from "../src/sound/tuning.js";

// B12374. A packed site on a slow link: the first set's voice pack is lost, the other set's test is lost
// twice, and the background's places are all taken by sounds of one big pack that is still on its way.
// MEASURED by the joiner on the packed player site at 1,600 kbit/s (Dec 19, 2026): the other set's pack was
// not asked again for 80 s, until the big pack landed; 26 of 26 lines were said with no voice.
// The cause: the one failed file being asked again was put in the queue behind those places and kept the
// one-at-a-time latch, so no other failed file could be asked, by `want` or by `demand`.
// Nothing here waits on wall time: the clock is a number the test sets.
const lines = ["E1.02", "E1.03", "E1.04"];
const sounds = Array.from({ length: TUNING.loaderParallel + 2 }, (_, i) => "qa.thing" + i);
const lostPack = "packs/opus-voices.bin";
const otherPack = "packs/mp3-voices.bin";
const otherTest = "packs/mp3-test.bin";
const looseTest = "audio/mp3/decode-test.mp3";
const bigPack = "packs/opus-things.bin";
const turn = () => new Promise<void>((go) => setImmediate(go));
const turns = async (n = 12) => {
  for (let i = 0; i < n; i++) await turn();
};

afterEach(() => {
  resetPackCaches();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const site = async (o: { buttonLine?: boolean; keptOut?: string; bad?: string; otherPackLostAsks?: number; otherPackHeld?: boolean } = {}) => {
  const at = { ms: 0, testBackAt: 900, shut: false };
  vi.spyOn(performance, "now").mockImplementation(() => at.ms);
  vi.stubGlobal("__VR_POKER_EMBEDDED__", true);
  vi.stubGlobal("document", { querySelector: () => ({}) });
  const list = {
    version: 1,
    sets: {
      first: { dir: "opus", ext: "ogg", mime: "audio/ogg", probe: "decode-test" },
      second: { dir: "mp3", ext: "mp3", mime: "audio/mpeg", probe: "decode-test" },
    },
    items: Object.fromEntries([
      ...lines.map((id, i) => [id, { kind: "line", ...(id === o.keptOut ? { firstLoad: false } : {}), pieces: [{ file: "voice/" + id, seconds: i + 1, loop: null, lufs: -23 }] }]),
      // The button's own line (the first greeting), in the big pack: while it is on its way the button's share is not in.
      ...(o.buttonLine ? [["E1.01", { kind: "line", pieces: [{ file: "voice/E1.01", seconds: 4, loop: null, lufs: -23 }] }]] : []),
      ...sounds.map((id) => [id, { kind: "sound", pieces: [{ file: "thing/" + id, seconds: 0.5, loop: null, lufs: -23 }] }]),
    ]),
  };
  const bins = new Map<string, Uint8Array>();
  const entries: Record<string, number[]> = {};
  for (const [dir, ext] of [["opus", "ogg"], ["mp3", "mp3"]]) {
    const pack = (file: string, parts: [string, number][]) => {
      const data: number[] = [];
      for (const [path, seconds] of parts) {
        // `bad`: the other set's copy of that line is not sound the decoder knows.
        const bytes = new Uint8Array(fakeFile(dir === "mp3" && path === "voice/" + o.bad ? "noise" : dir, seconds));
        entries["audio/" + dir + "/" + path + "." + ext] = [bins.size, data.length, bytes.length];
        data.push(...bytes);
      }
      bins.set(file, Uint8Array.from(data));
    };
    pack("packs/" + dir + "-test.bin", [["decode-test", 0.25]]);
    pack("packs/" + dir + "-voices.bin", lines.map((id, i) => ["voice/" + id, i + 1]));
    pack("packs/" + dir + "-things.bin", [...sounds.map((id): [string, number] => ["thing/" + id, 0.5]), ...(o.buttonLine ? [["voice/E1.01", 4] as [string, number]] : [])]);
  }
  const files = [...bins.keys()];
  const asks: string[] = [];
  const held: (() => void)[] = [];
  const heldOther: (() => void)[] = [];
  const down = () => new Response("", { status: 503 });
  vi.stubGlobal("fetch", async (url: string) => {
    const file = url.replace(/^\.\//, "");
    asks.push(file);
    if (file === "audio/manifest.json") return Response.json(list);
    if (file === "packs/manifest.json") return Response.json({ v: 1, compact: true, faces: "packs/face.json", facesLater: "packs/later.json", audioPacks: files, audioIndex: "packs/index.json", sizes: {} });
    if (file === "packs/index.json") return Response.json({ v: 1, packs: files, entries, firstLoadPacks: 3, openingPacks: 2 });
    if (file === lostPack) return down();
    if (file === otherPack && asks.filter((f) => f === otherPack).length <= (o.otherPackLostAsks ?? 0)) return down();
    if ((file === otherTest || file === looseTest) && at.ms < at.testBackAt) return down();
    if (file === looseTest) return new Response(fakeFile("mp3", 0.25));
    // The slow link: the big pack is on its way until the test lets it land.
    if (file === bigPack) await new Promise<void>((go) => held.push(go));
    if (file === otherPack && o.otherPackHeld) await new Promise<void>((go) => heldOther.push(go));
    return bins.has(file) ? new Response(bins.get(file)!.slice()) : new Response("", { status: 404 });
  });
  const audio = new FakeAudio();
  const sound = createSound({ makeAudio: () => audio, now: () => at.ms / 1000, log: () => {}, letGo: () => at.shut }, { shipped: true });
  const start = await sound.prepare();
  const loader = sound.parts().loader!;
  await turns();
  const count = (file: string) => asks.filter((f) => f === file).length;
  return { at, start, loader, sound, audio, count, asks, land: () => held.splice(0).forEach((go) => go()), heldNow: () => held.length, landOther: () => heldOther.splice(0).forEach((go) => go()), otherHeldNow: () => heldOther.length };
};

describe("B12374: a failed voice that is asked again does not wait behind the background's places", () => {
  it("is asked at once by a want, and the next by a demand, while one big pack holds every place", async () => {
    const h = await site();
    expect(h.start).toMatchObject({ state: "ready", set: "first" });
    // Where the loss leaves it: every voice failed once (the other set's test was lost), the big pack is on its way.
    expect(h.heldNow()).toBe(1);
    expect(lines.map((id) => h.loader.fileState(id))).toEqual(["waiting", "waiting", "waiting"]);
    expect(h.loader.stats().failedAsks).toBe(lines.length);
    expect(h.count(otherPack)).toBe(0);
    // A second later the page wants the first line (the talk is coming to it). The big pack is still on its way.
    h.at.ms = 1000;
    h.loader.want([lines[0]]);
    await turns();
    expect(h.heldNow()).toBe(1);
    expect(h.count(otherPack)).toBe(1);
    expect(h.loader.buffer(lines[0])).toMatchObject({ format: "mp3", duration: 1 });
    // The rest follow one at a time from there, with no further ask of any pack: nothing is asked twice.
    await h.loader.demand(lines[2]);
    await turns();
    for (const [i, id] of lines.entries()) expect(h.loader.buffer(id)).toMatchObject({ format: "mp3", duration: i + 1 });
    expect(h.count(otherPack)).toBe(1);
    expect(h.count(bigPack)).toBe(1);
    expect(h.loader.stats().failedAsks).toBe(lines.length);
    // The big pack lands: its sounds are loaded once each, in the first set, and the loader comes to rest.
    h.land();
    await h.loader.idle();
    for (const id of sounds) expect(h.loader.buffer(id)).toMatchObject({ format: "opus" });
    expect(h.count(bigPack)).toBe(1);
    expect(h.count(otherPack)).toBe(1);
    expect(h.loader.stats()).toMatchObject({ set: "first", failedAsks: lines.length });
  });

  it("CONTROL: with places free the same loss is recovered as before, by the same asks", async () => {
    const h = await site();
    h.land();
    await h.loader.idle();
    expect(h.count(otherPack)).toBe(0);
    h.at.ms = 1000;
    h.loader.want([lines[0]]);
    await h.loader.idle();
    for (const [i, id] of lines.entries()) expect(h.loader.buffer(id)).toMatchObject({ format: "mp3", duration: i + 1 });
    expect(h.count(otherPack)).toBe(1);
    expect(h.loader.stats()).toMatchObject({ set: "first", failedAsks: lines.length });
  });

  it("a demand for the file being asked again, while every place is taken, is given the one load: nothing is asked or decoded twice", async () => {
    const h = await site();
    expect(h.heldNow()).toBe(1);
    const before = { decoded: h.audio.decoded, lost: h.count(lostPack), test: h.count(otherTest) };
    h.at.ms = 1000;
    // The want takes the failed file; eight demands for it come in the same turn, and eight more a turn later.
    h.loader.want([lines[0]]);
    const first = Array.from({ length: 8 }, () => h.loader.demand(lines[0]));
    await turn();
    const second = Array.from({ length: 8 }, () => h.loader.demand(lines[0]));
    await Promise.all([...first, ...second]);
    await turns();
    expect(h.heldNow()).toBe(1);
    for (const [i, id] of lines.entries()) expect(h.loader.buffer(id)).toMatchObject({ format: "mp3", duration: i + 1 });
    // One decode of the other set's test and one of each line; one more ask of the lost pack (its wait was over),
    // one of the other set's test, one of the other pack. No failed ask more.
    expect(h.audio.decoded - before.decoded).toBe(1 + lines.length);
    expect(h.count(lostPack) - before.lost).toBe(1);
    expect(h.count(otherTest) - before.test).toBe(1);
    expect(h.count(otherPack)).toBe(1);
    expect(h.loader.stats().failedAsks).toBe(lines.length);
    h.land();
    await h.loader.idle();
    expect(h.audio.decoded - before.decoded).toBe(1 + lines.length + sounds.length);
  });

  it("a file the list keeps out of the first load is not asked again before the button's share is in, as before", async () => {
    const kept = lines[2];
    const h = await site({ buttonLine: true, keptOut: kept });
    expect(h.heldNow()).toBe(1);
    // It is demanded once (and fails, the other set's test being lost), so it stands with the files to ask again.
    await h.loader.demand(kept);
    await turns();
    expect(h.loader.fileState(kept)).toBe("waiting");
    const failed = h.loader.stats().failedAsks;
    h.at.ms = 1000;
    h.loader.want([kept]);
    await turns();
    // The big pack (with the button's own line in it) is still on its way: the kept-out file is not asked.
    expect(h.heldNow()).toBe(1);
    expect(h.count(otherPack)).toBe(0);
    expect(h.loader.buffer(kept)).toBeFalsy();
    h.land();
    await h.loader.idle();
    expect(h.loader.buffer("E1.01")).toMatchObject({ format: "opus" });
    for (const [i, id] of lines.entries()) expect(h.loader.buffer(id)).toMatchObject({ format: "mp3", duration: i + 1 });
    expect(h.count(otherPack)).toBe(1);
    expect(h.loader.stats().failedAsks).toBe(failed);
  });

  it("the latch is let go when the asked-again file does not decode, and when its second pack is lost too", async () => {
    // Its other copy does not decode: it is given up as undecodable, and the next failed file is asked.
    const a = await site({ bad: lines[0] });
    a.at.ms = 1000;
    a.loader.want([lines[0]]);
    await turns();
    expect(a.heldNow()).toBe(1);
    expect(a.loader.fileState(lines[0])).toBe("undecodable");
    expect(a.loader.buffer(lines[1])).toMatchObject({ format: "mp3", duration: 2 });
    expect(a.loader.buffer(lines[2])).toMatchObject({ format: "mp3", duration: 3 });
    expect(a.count(otherPack)).toBe(1);
    a.land();
    await a.loader.idle();
    resetPackCaches();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    // The other pack is lost at its first ask and at the pack reader's one retry: one more failed ask of that
    // line, no file is being asked, and after the wait the next asking brings every line.
    const b = await site({ otherPackLostAsks: 2 });
    b.at.ms = 1000;
    b.loader.want([lines[0]]);
    await turns();
    expect(b.heldNow()).toBe(1);
    expect(b.count(otherPack)).toBe(2);
    expect(b.loader.stats().failedAsks).toBe(lines.length + 1);
    expect(lines.map((id) => b.loader.fileState(id))).toEqual(["waiting", "waiting", "waiting"]);
    b.at.ms = 5000;
    await b.loader.demand(lines[1]);
    await turns();
    expect(b.heldNow()).toBe(1);
    for (const [i, id] of lines.entries()) expect(b.loader.buffer(id)).toMatchObject({ format: "mp3", duration: i + 1 });
    expect(b.count(otherPack)).toBe(3);
    expect(b.loader.stats().failedAsks).toBe(lines.length + 1);
    b.land();
    await b.loader.idle();
  });

  it("TEARDOWN with every place taken: after the page is shut for good nothing is fetched, decoded or started, whatever lands or is asked", async () => {
    const h = await site({ otherPackHeld: true });
    h.at.ms = 1000;
    h.loader.want([lines[0]]);
    await turns();
    // The asked-again line is on its way through the other pack; the big pack holds every place.
    expect(h.heldNow()).toBe(1);
    expect(h.otherHeldNow()).toBe(1);
    expect(h.count(otherPack)).toBe(1);
    const before = { asks: h.asks.length, decoded: h.audio.decoded, failed: h.loader.stats().failedAsks };
    // The page is shut for good.
    h.at.shut = true;
    // Asked for after that, by every way a file is asked for: nothing.
    h.loader.want(lines);
    await Promise.all(lines.map((id) => h.loader.demand(id)));
    await turns();
    expect(h.asks.length).toBe(before.asks);
    // What was on its way lands: the other pack first, then the big pack. Nothing is kept, decoded or followed.
    h.landOther();
    await turns();
    h.land();
    await turns();
    h.at.ms = 20000;
    h.loader.want(lines);
    await Promise.all(lines.map((id) => h.loader.demand(id)));
    await h.loader.idle();
    await turns();
    expect(h.asks.length).toBe(before.asks);
    expect(h.audio.decoded).toBe(before.decoded);
    expect(h.loader.stats().failedAsks).toBe(before.failed);
    for (const id of [...lines, ...sounds]) expect(h.loader.buffer(id)).toBeFalsy();
    expect(h.audio.starts).toHaveLength(0);
  });

  it("CONTROL for the teardown: with the page not shut the same landings are kept and decoded, and a later want is asked", async () => {
    const h = await site({ otherPackHeld: true });
    h.at.ms = 1000;
    h.loader.want([lines[0]]);
    await turns();
    expect(h.heldNow()).toBe(1);
    expect(h.otherHeldNow()).toBe(1);
    const before = { asks: h.asks.length, decoded: h.audio.decoded };
    h.landOther();
    await turns();
    h.land();
    await turns();
    h.at.ms = 20000;
    h.loader.want(lines);
    await h.loader.idle();
    await turns();
    expect(h.audio.decoded).toBeGreaterThan(before.decoded);
    expect(h.loader.buffer(lines[0])).toBeTruthy();
  });
});
