import { afterEach, describe, expect, it, vi } from "vitest";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { canFetchLooseAudio, fetchPackedAudio, getFacesLaterPack, getFacesPack, prefetchDeferredPacks, resetPackCaches } from "../src/core/packs";
import { beginDeferredFaces, clearManifestCache, deferFaces, facesButtonReady, isFaceLineReady, loadFaceIndex, loadPerformance, loadPerformances } from "../src/faces/store";
import { actFileOf, forgetActFiles } from "../src/faces/acts";
// @ts-expect-error Node build tool
import { packDistAssets } from "../tools/pack-assets.mjs";
// @ts-expect-error Node build tool
import { embeddedMembers } from "../tools/lib/embedded-packs.mjs";
// @ts-expect-error Node build tool
import { creditRowsOf, soundRow, walk } from "../tools/hostcheck.mjs";

const manifest = {
  sets: { first: { dir: "opus", ext: "ogg", probe: "decode-test" }, second: { dir: "mp3", ext: "mp3", probe: "decode-test" } },
  items: {
    voice: { pieces: [{ file: "voice/A1.01" }] },
    music: { firstLoad: false, pieces: [{ file: "music/radio" }] },
  },
};
const voice = "audio/opus/voice/A1.01.ogg";
const louReplies = ["D4.02", "D4.03", "D4.05", "D5.01", "D5.05", "D5.05a", "D5.08", "D5.08a"];
const other = "audio/mp3/voice/A1.01.mp3";
const timing = { bursts: [[0.2, 0.6]], level30: [0, 0.4], seconds: 1, away: "full timing" };
const row = { id: "A1.01", made: "provenance", timing: { from: "audio", checked: true, take: 2 } };
const first = Buffer.from("OggS-first");
const second = Buffer.from("ID3-second");
let dir = "";
const put = (name: string, data: unknown) => {
  const path = join(dir, name);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, Buffer.isBuffer(data) ? data : JSON.stringify(data));
};
const fixture = (compact = true) => {
  dir = mkdtempSync(join(tmpdir(), "poker-dual-pack-"));
  put("faces/index.json", { rows: { "A1.01": {}, "F1.01": {} } });
  put("faces/A1.01.json", row);
  put("faces/F1.01.json", { id: "F1.01", silent: true });
  put("audio/manifest.json", manifest);
  for (const { dir: folder, ext } of Object.values(manifest.sets)) {
    put(`audio/${folder}/decode-test.${ext}`, Buffer.from("decode"));
    put(`audio/${folder}/voice/A1.01.json`, timing);
    put(`audio/${folder}/music/radio.${ext}`, Buffer.from("radio-" + ext));
  }
  put(voice, first);
  put(other, second);
  const packed = packDistAssets({ distDir: dir, commitSha: "test", compact });
  return JSON.parse(readFileSync(join(dir, packed.audioIndexRel), "utf8"));
};
afterEach(() => {
  deferFaces(false);
  forgetActFiles();
  clearManifestCache();
  resetPackCaches();
  vi.unstubAllGlobals();
  if (dir) rmSync(dir, { recursive: true, force: true });
});

describe("First seat on a host without loose performances", () => {
  const firstId = "A1.01";
  const laterId = "F1.01";
  const sample = (id: string) => JSON.parse(readFileSync(join("public/faces", id + ".json"), "utf8"));
  const index = { v: 1, hz: 60, stepHz: 15, rows: { [firstId]: {}, [laterId]: {} } };
  const firstPack = { v: 1, index, rows: { [firstId]: sample(firstId) }, sidecars: {} };
  const laterPack = { v: 1, rows: { [laterId]: sample(laterId) }, sidecars: {} };
  const packInfo = { v: 1, compact: true, faces: "packs/first.json", facesLater: "packs/second.json", audioPacks: [] };
  const host = (first: (n: number) => Response | Promise<Response>, later = async () => Response.json(laterPack)) => {
    const requests: string[] = [];
    let attempts = 0;
    vi.stubGlobal("document", { querySelector: () => ({}) });
    vi.stubGlobal("fetch", async (url: string) => {
      requests.push(url);
      if (url === "./packs/manifest.json") return Response.json(packInfo);
      if (url === "./packs/first.json") return first(++attempts);
      if (url === "./packs/second.json") return later();
      if (url === "./faces/index.json") return Response.json(index);
      return new Response("", { status: 404 });
    });
    return requests;
  };
  const prepare = async () => {
    deferFaces(true);
    await loadFaceIndex("./faces");
    return loadPerformances({ url: "./faces", ids: [firstId, laterId] });
  };
  it.each([true, false])("has both return greetings, the Lou replies and every silent act before the later pack arrives (compact: %s)", async compact => {
    fixture(compact);
    const all = JSON.parse(readFileSync("public/faces/index.json", "utf8"));
    const silent = Object.keys(all.rows).filter(id => all.rows[id].silent === true);
    expect(silent.length).toBeGreaterThan(0);
    const earlyLines = ["E1.01", "E3.02", "E3.04", "E3.07", "B12.22", ...louReplies];
    const ids = [firstId, laterId, ...earlyLines, ...silent];
    put("faces/index.json", { ...all, rows: Object.fromEntries(ids.map(id => [id, all.rows[id]])) });
    for (const id of ids) put(`faces/${id}.json`, sample(id));
    packDistAssets({ distDir: dir, commitSha: "acts", compact });
    const packs = JSON.parse(readFileSync(join(dir, "packs/manifest.json"), "utf8"));
    const opening = JSON.parse(readFileSync(join(dir, packs.faces), "utf8"));
    const later = JSON.parse(readFileSync(join(dir, packs.facesLater), "utf8"));
    expect(Object.keys(later.rows)).toEqual([laterId]);
    expect(Object.keys(opening.rows).sort()).toEqual([firstId, ...earlyLines, ...silent].sort());
    let release!: () => void;
    const gate = new Promise<void>(r => { release = r; });
    const calls = host(() => Response.json(opening), async () => { await gate; return Response.json(later); });
    forgetActFiles();
    const loaded = await prepare();
    const run = beginDeferredFaces();
    try {
      await facesButtonReady();
      expect(isFaceLineReady(laterId)).toBe(false);
      for (const id of earlyLines) {
        expect(isFaceLineReady(id), id).toBe(true);
        expect(loaded.get(id)?.id, id).toBe(id);
        expect(loaded.get(id)?.silent, id).toBe(false);
      }
      for (const id of silent) {
        expect(isFaceLineReady(id), id).toBe(true);
        expect(loaded.get(id)?.silent, id).toBe(true);
        expect(actFileOf(id), id).toBe(loaded.get(id));
      }
      expect(calls.some(url => url.startsWith("./faces/"))).toBe(false);
    } finally {
      release();
      await run;
    }
    expect(isFaceLineReady(laterId)).toBe(true);
  });
  it("does not seat when a return greeting is promised but absent from the required pack", async () => {
    const withWelcome = { ...index, rows: { ...index.rows, "E3.02": { silent: false } } };
    const calls = host(() => Response.json({ ...firstPack, index: withWelcome }));
    await prepare();
    await beginDeferredFaces();
    await expect(facesButtonReady()).rejects.toThrow(/performances/);
    expect(calls).not.toContain("./packs/second.json");
    expect(isFaceLineReady("E3.02")).toBe(false);
  });
  it("does not seat without a promised opening reaction on a packed-only host", async () => {
    const withAct = { ...index, rows: { ...index.rows, "F1.07": { silent: true } } };
    const calls = host(() => Response.json({ ...firstPack, index: withAct }));
    await prepare();
    await beginDeferredFaces();
    await expect(facesButtonReady()).rejects.toThrow(/performances/);
    expect(calls).not.toContain("./packs/second.json");
    expect(isFaceLineReady("F1.07")).toBe(false);
  });
  it.each(["interrupted", "truncated", "broken index"])("shares just one retry after an %s first pack, even when prefetched", async (fault) => {
    let release!: () => void;
    const wait = new Promise<void>((resolve) => { release = resolve; });
    const calls = host((n) => {
      if (n === 2) return Response.json(firstPack);
      if (fault === "interrupted") throw new TypeError("interrupted");
      if (fault === "truncated") return new Response('{"v":1,');
      return Response.json({ ...firstPack, index: {} });
    }, async () => { await wait; return Response.json(laterPack); });
    const perfs = await prepare();
    prefetchDeferredPacks("./");
    const run = beginDeferredFaces();
    const together = Array.from({length: 8}, () => getFacesPack());
    await facesButtonReady();
    expect((await Promise.all(together)).every((p) => p?.rows[firstId])).toBe(true);
    expect(perfs.get(firstId)?.id).toBe(firstId);
    expect(isFaceLineReady(firstId)).toBe(true);
    expect(isFaceLineReady(laterId)).toBe(false);
    release();
    await run;
    expect(isFaceLineReady(laterId)).toBe(true);
    expect(perfs.get(laterId)?.id).toBe(laterId);
    expect(calls.filter((s) => s === "./packs/first.json")).toHaveLength(2);
    expect(calls.filter((s) => s === "./packs/second.json")).toHaveLength(1);
    expect(calls.filter((s) => s.startsWith("./faces/"))).toEqual([]);
  });
  it("does not label missing voices ready on persistent loss, or ask for removed files, and starts after a reload", async () => {
    const calls = host((n) => n <= 2 ? new Response("", { status: 503 }) : Response.json(firstPack));
    await prepare();
    await beginDeferredFaces();
    await expect(facesButtonReady()).rejects.toThrow(/performances/);
    expect(isFaceLineReady(firstId)).toBe(false);
    expect(isFaceLineReady(laterId)).toBe(false);
    expect(await loadPerformance("./faces", firstId)).toBeNull();
    expect(calls).toEqual(["./packs/manifest.json", "./packs/first.json", "./packs/first.json"]);
    deferFaces(false);
    expect(await loadFaceIndex("./faces")).toEqual(index);
    resetPackCaches();
    const perfs = await prepare();
    await beginDeferredFaces();
    await facesButtonReady();
    expect(perfs.get(firstId)?.id).toBe(firstId);
    expect(calls.filter((s) => s.startsWith("./faces/"))).toEqual(["./faces/index.json"]);
  });
  it("does not mistake a damaged performance for a playable row", async () => {
    host(() => Response.json({ ...firstPack, rows: { [firstId]: {} } }));
    await prepare();
    await beginDeferredFaces();
    await expect(facesButtonReady()).rejects.toThrow(/performances/);
    expect(isFaceLineReady(firstId)).toBe(false);
  });
  it("ignores a late failure from a discarded start while the new second pack is still in flight", async () => {
    const complete: ((response: Response) => void)[] = [];
    const calls = host(() => Response.json(firstPack), () => new Promise(resolve => complete.push(resolve)));
    await prepare();
    const oldRun = beginDeferredFaces();
    await facesButtonReady();
    await vi.waitFor(() => expect(complete).toHaveLength(1));
    resetPackCaches();
    const active = await prepare();
    const currentRun = beginDeferredFaces();
    await facesButtonReady();
    await vi.waitFor(() => expect(complete).toHaveLength(2));
    const currentTransfer = getFacesLaterPack();
    complete[0]!(new Response("", { status: 503 }));
    await oldRun;
    expect(isFaceLineReady(firstId)).toBe(true);
    expect(isFaceLineReady(laterId)).toBe(false);
    expect(getFacesLaterPack()).toBe(currentTransfer);
    complete[1]!(Response.json(laterPack));
    await currentRun;
    expect(active.get(laterId)?.id).toBe(laterId);
    expect(calls.filter(url => url.endsWith("second.json"))).toHaveLength(2);
  });
  it("retries an incomplete embedded manifest without fetching the loose rows", async () => {
    vi.stubGlobal("__VR_POKER_EMBEDDED__", true);
    vi.stubGlobal("document", { querySelector: () => ({}) });
    let n = 0;
    const calls = vi.fn(async (url: string) => {
      if (url.endsWith("manifest.json")) return Response.json(++n === 1 ? { v: 1 } :
        { ...packInfo, audioIndex: "packs/audio.json", audioPacks: ["packs/a.bin"] });
      if (url.endsWith("first.json")) return Response.json(firstPack);
      if (url.endsWith("second.json")) return Response.json(laterPack);
      return new Response("", { status: 404 });
    });
    vi.stubGlobal("fetch", calls);
    const rows = await prepare();
    await beginDeferredFaces();
    await facesButtonReady();
    expect(rows.get(firstId)?.id).toBe(firstId);
    expect(rows.get(laterId)?.id).toBe(laterId);
    expect(calls.mock.calls.map(([url]) => url).filter(s => s.startsWith("./faces/"))).toEqual([]);
    expect(calls.mock.calls.filter(([url]) => url === "./packs/manifest.json")).toHaveLength(2);
  });
  it("never guesses there are loose clips when the embedded manifest is unreachable", async () => {
    vi.stubGlobal("__VR_POKER_EMBEDDED__", true);
    vi.stubGlobal("document", { querySelector: () => ({}) });
    const calls = vi.fn(async (_url: string) => new Response("", { status: 503 }));
    vi.stubGlobal("fetch", calls);
    await prepare();
    await beginDeferredFaces();
    await expect(facesButtonReady()).rejects.toThrow(/performances/);
    expect(await canFetchLooseAudio(voice)).toBe(false);
    expect(calls.mock.calls.map(([url]) => url)).toEqual(["./packs/manifest.json", "./packs/manifest.json"]);
  });
  it("continues to load loose rows on the standalone page when its optional pack is missing", async () => {
    vi.stubGlobal("document", { querySelector: () => ({}) });
    vi.stubGlobal("fetch", async (url: string) => {
      if (url.endsWith("packs/manifest.json")) return Response.json({ ...packInfo, compact: false });
      if (url.endsWith("faces/index.json")) return Response.json(index);
      if (url.endsWith("faces/A1.01.json")) return Response.json(firstPack.rows[firstId]);
      if (url.endsWith("faces/F1.01.json")) return Response.json(laterPack.rows[laterId]);
      return new Response("", { status: 404 });
    });
    const perfs = await prepare();
    await beginDeferredFaces();
    await facesButtonReady();
    expect(perfs.get(firstId)?.id).toBe(firstId);
    expect(perfs.get(laterId)?.id).toBe(laterId);
    expect(await canFetchLooseAudio(voice)).toBe(true);
  });
});

describe("The smaller public preview keeps both decoder sets and every performance", () => {
  it("packs all of the room's planned first sounds, not the whole effects library, with each probe", () => {
    fixture();
    // A piece need not be named after its row. Nor does a bed-like file name override firstLoad:false.
    const ticks = ["sfx/fan.tick.1", "sfx/fan.tick.2", "sfx/fan-alternate"];
    const deferred = "sfx/bed.radio_static";
    const otherEffect = "sfx/cards.deal.1";
    put("audio/manifest.json", {
      ...manifest,
      items: {
        ...manifest.items,
        "fan.tick": { kind: "sound", pieces: ticks.map(file => ({ file })) },
        "bed.radio_static": { kind: "loop", firstLoad: false, pieces: [{ file: deferred }] },
        "cards.deal": { kind: "sound", pieces: [{ file: otherEffect }] },
      },
    });
    for (const { dir: folder, ext } of Object.values(manifest.sets)) {
      for (const file of [...ticks, deferred, otherEffect]) {
        put("audio/" + folder + "/" + file + "." + ext, Buffer.from(file + ext));
      }
    }
    const packed = packDistAssets({ distDir: dir, commitSha: "first-sounds", compact: true });
    const idx = JSON.parse(readFileSync(join(dir, packed.audioIndexRel), "utf8"));
    for (const { dir: folder, ext } of Object.values(manifest.sets)) {
      const at = (name: string) => idx.entries["audio/" + folder + "/" + name + "." + ext];
      const bed = at("decode-test")[0];
      const opening = at("voice/A1.01")[0];
      for (const file of ticks) {
        const [n, offset, length] = at(file);
        expect(n, folder + "/" + file).toBe(bed);
        const bytes = readFileSync(join(dir, idx.packs[n]));
        expect(bytes.subarray(offset, offset + length)).toEqual(Buffer.from(file + ext));
      }
      expect(at(otherEffect)[0]).toBeGreaterThan(opening);
      expect(at(deferred)[0]).toBe(at("music/radio")[0]);
      expect(bed).toBeLessThan(opening);
    }
    expect(idx.openingPacks).toBe(2);
    expect(idx.firstLoadPacks).toBe(3);
  });
  it("packs each return with the opening for either codec, leaving music, overrides and other stories separate", () => {
    fixture();
    const openings = ["E1.01", "E2.05", "E3.02", "E3.04", "E3.07", "B12.22"];
    const ids = [...openings, ...louReplies, "B12.21", "D1.01", "E9.01", "F1.01", "E3.99", "D5.99"];
    put("audio/manifest.json", {
      ...manifest,
      items: {
        ...manifest.items,
        ...Object.fromEntries(ids.map(id => [id, {
          kind: "line", pieces: [{ file: "voice/" + id }], ...(id.endsWith(".99") ? { firstLoad: false } : {}),
        }])),
      },
    });
    for (const { dir: folder, ext } of Object.values(manifest.sets)) {
      for (const id of ids) put("audio/" + folder + "/voice/" + id + "." + ext, Buffer.from(id + ext));
    }
    const pack = () => packDistAssets({ distDir: dir, commitSha: "welcomes", compact: true });
    const packed = pack();
    const idx = JSON.parse(readFileSync(join(dir, packed.audioIndexRel), "utf8"));
    const order = [];
    for (const { dir: folder, ext } of Object.values(manifest.sets)) {
      const at = (name: string): number => idx.entries["audio/" + folder + "/" + name + "." + ext][0];
      const beds = at("decode-test");
      const opening = at("voice/A1.01");
      const firstNight = at("voice/B12.21");
      const later = at("voice/F1.01");
      const music = at("music/radio");
      for (const id of openings) expect(at("voice/" + id), folder + " " + id).toBe(opening);
      for (const id of louReplies) expect(at("voice/" + id), folder + " " + id).toBe(opening);
      for (const id of ["D1.01", "E9.01"]) expect(at("voice/" + id), folder + " " + id).toBe(firstNight);
      expect(at("voice/E3.99")).toBe(music);
      expect(at("voice/D5.99")).toBe(music);
      order.push(beds, opening, firstNight, later, music);
    }
    expect(order).toEqual([...new Set(order)].sort((a, b) => a - b));
    // The last two voices were explicitly deferred. Neither those nor the
    // music sharing their group may be fetched as background dialogue.
    expect(idx.laterVoicePacks).toEqual([order[3], order[8]]);
    expect(pack().audioIndexRel).toBe(packed.audioIndexRel);
  });
  it("reads each set, sidecar and later silent row without loose files, and checks actual music credits", async () => {
    const idx = fixture();
    const members = embeddedMembers(dir, true);
    expect(members).toHaveLength(11);
    for (const { file, direct } of members) if (!direct) unlinkSync(join(dir, file));
    const packed = embeddedMembers(dir);
    expect(soundRow(manifest, [...walk(dir), ...packed], { strict: true }).pass).toBe(true);
    const music = { radio: [{ title: "Test Radio" }], tape: { title: "Test Tape" }, artist: "Band", licence: "Open", licenceUrl: "https://example.test/", creditPattern: "<Title>, Band, Open, https://example.test/" };
    expect(creditRowsOf(dir, music)[0]).toMatchObject({ music: 2, pass: false });
    put("script.js", "Test Radio, Band, Open, https://example.test/");
    expect(creditRowsOf(dir, music)[0]).toMatchObject({ music: 2, pass: false });
    put("script.js", "Test Radio, Band, Open, https://example.test/; Test Tape, Band, Open, https://example.test/");
    expect(creditRowsOf(dir, music)[0]).toMatchObject({ music: 2, pass: true });
    vi.stubGlobal("document", { querySelector: () => ({}) });
    const fetched = new Set<string>();
    vi.stubGlobal("fetch", async (url: string) => {
      const rel = url.replace(/^\.\//, "");
      fetched.add(rel);
      return new Response(new Uint8Array(readFileSync(join(dir, rel))));
    });
    const pack = (k: string) => idx.packs[idx.entries[k][0]];
    prefetchDeferredPacks("./", 99);
    expect(Buffer.from((await fetchPackedAudio(voice))!)).toEqual(first);
    expect(fetched.has(pack(other))).toBe(false);
    expect(fetched.has(pack("audio/opus/music/radio.ogg"))).toBe(false);
    expect(fetched.has(pack("audio/opus/voice/A1.01.json"))).toBe(false);
    expect(await canFetchLooseAudio(voice)).toBe(false);
    expect(await canFetchLooseAudio("audio/mp3/decode-test.mp3")).toBe(true);
    expect(Buffer.from((await fetchPackedAudio(other))!)).toEqual(second);
    expect((await getFacesPack())?.rows["A1.01"]).toEqual(row);
    expect((await getFacesLaterPack())?.rows["F1.01"]).toMatchObject({ silent: true });
    expect((await getFacesPack())?.sidecars["audio/mp3/voice/A1.01.json"]).toMatchObject({ level30: timing.level30 });
    expect(JSON.parse(Buffer.from((await fetchPackedAudio("audio/mp3/voice/A1.01.json"))!).toString())).toEqual(timing);
    expect([...fetched].every(file => file.startsWith("packs/"))).toBe(true);
  });
  it("keeps the direct discovery index and verifies it even after removing loose performances", () => {
    fixture();
    const keep = [];
    for (const { file, direct } of embeddedMembers(dir, true)) {
      if (direct) keep.push(file);
      else unlinkSync(join(dir, file));
    }
    expect(keep.sort()).toEqual(["audio/mp3/decode-test.mp3", "audio/opus/decode-test.ogg", "faces/index.json"]);
    expect(embeddedMembers(dir)).toHaveLength(11);
    put("faces/index.json", { rows: { "A1.01": {} } });
    expect(() => embeddedMembers(dir)).toThrow(/contents of faces\/index/);
    unlinkSync(join(dir, "faces/index.json"));
    expect(() => embeddedMembers(dir)).toThrow(/index\.json/);
  });
  it("rejects missing originals and changed contents before deleting a duplicate", () => {
    fixture();
    put(other, Buffer.from("ID3-broken"));
    expect(() => embeddedMembers(dir, true)).toThrow(/contents of audio\/mp3/);
    unlinkSync(join(dir, other));
    expect(() => embeddedMembers(dir, true)).toThrow();
    expect(readFileSync(join(dir, voice))).toEqual(first);
  });
  it("rejects a truncated, corrupted or missing hosted pack even when its audio index is intact", () => {
    const idx = fixture();
    const path = idx.packs[idx.entries[voice][0]];
    const data = readFileSync(join(dir, path));
    put(path, data.subarray(1));
    expect(() => embeddedMembers(dir)).toThrow(/size of/);
    data[0] = data[0]! ^ 1;
    put(path, data);
    expect(() => embeddedMembers(dir)).toThrow(/hash of/);
    unlinkSync(join(dir, path));
    expect(() => embeddedMembers(dir)).toThrow();
  });
  it("does not silently switch the standalone page to the compact layout", () => {
    const idx = fixture(false);
    expect(embeddedMembers(dir)).toEqual([]);
    expect(idx.entries[other]).toBeUndefined();
    expect(readFileSync(join(dir, other))).toEqual(second);
    expect(readFileSync(join(dir, voice))).toEqual(first);
  });
});
