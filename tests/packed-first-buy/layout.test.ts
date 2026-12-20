import { afterEach, beforeAll, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import events from "../../script/shop_events.json";
import script from "../../script/moments.json";
import { fetchPackedAudio, isPurchaseAudioReady, prefetchDeferredPacks, resetPackCaches } from "../../src/core/packs";
// @ts-expect-error Node build tool
import { packDistAssets } from "../../tools/pack-assets.mjs";

// Exercise the real packer over public inputs, without a site build, a second
// checkout of the assets, or a write to public/. Outputs stay in this worker.
const fixture = vi.hoisted(() => ({ root: "packed-first-buy-fixture", files: new Map<string, Buffer>() }));
vi.mock("node:fs", async (original) => {
  const fs = await original<typeof import("node:fs")>();
  const input = (p: string | URL) => typeof p === "string" && p.startsWith(fixture.root)
    ? "public" + p.slice(fixture.root.length) : p;
  return {
    ...fs,
    mkdirSync() {},
    existsSync: (p: string) => fs.existsSync(input(p)),
    readFileSync: (p: string | URL, enc?: BufferEncoding) => fs.readFileSync(input(p), enc),
    readdirSync: (p: string) => fs.readdirSync(input(p)),
    statSync: (p: string) => fixture.files.has(p) ? { size: fixture.files.get(p)!.length } : fs.statSync(input(p)),
    writeFileSync: (p: string, raw: Buffer | string) => {
      if (!p.startsWith(fixture.root)) throw new Error(p);
      fixture.files.set(p, typeof raw === "string" ? Buffer.from(raw) : raw);
    },
  };
});

const read = (name: string) => fixture.files.get(join(fixture.root, name))!;
const load = (name: string) => JSON.parse(read(name).toString());
let manifest: { audioIndex: string; sizes: Record<string, number>; faces: string; facesLater: string };
let index: { packs: string[]; entries: Record<string, [number, number, number]>; openingPacks: number;
  firstLoadPacks: number; purchaseVoicePacks: number[]; laterVoicePacks: number[] };
beforeAll(() => {
  packDistAssets({ distDir: fixture.root, commitSha: "fixture", compact: true });
  manifest = load("packs/manifest.json");
  index = load(manifest.audioIndex);
});
afterEach(() => { resetPackCaches(); vi.unstubAllGlobals(); });

const ids = new Set(events.events.filter(r => r.moment && (/^buy\./.test(r.event) || /^use\.[^.]+\.catch\./.test(r.event)))
  .map(r => script.moments.find(m => m.id === r.moment)!.entries[0].id));
const codecs = [
  { set: "first", dir: "opus", ext: "ogg", oldBackground: 4 },
  { set: "second", dir: "mp3", ext: "mp3", oldBackground: 5 },
] as const;

it("moves each complete first reply exactly once and keeps the old face boundary", () => {
  expect([...ids]).toEqual(expect.arrayContaining(["G3.07", "G3.08", "G3.10"]));
  expect(index.openingPacks).toBe(2);
  expect(index.firstLoadPacks).toBe(4);
  expect(index.purchaseVoicePacks).toHaveLength(2);
  expect(index.packs.length).toBeLessThanOrEqual(19 + 2);
  const first = load(manifest.faces).rows, later = load(manifest.facesLater).rows;
  for (const id of ids) {
    expect(first[id]).toBeUndefined();
    expect(later[id]).toEqual(JSON.parse(readFileSync("public/faces/" + id + ".json", "utf8")));
  }
  for (const { dir, ext } of codecs) {
    const keys = [...ids].map(id => "audio/" + dir + "/voice/" + id + "." + ext);
    const group = index.entries[keys[0]][0];
    expect(index.purchaseVoicePacks).toContain(group);
    expect(index.laterVoicePacks).toContain(group);
    const members = Object.keys(index.entries).filter(key => index.entries[key][0] === group);
    expect(members.sort()).toEqual(keys.sort());
    const raw = read(index.packs[group]);
    let end = 0;
    for (const key of members.sort((a,b) => index.entries[a][1] - index.entries[b][1])) {
      const [, start, length] = index.entries[key];
      expect(start).toBe(end);
      end += length;
      expect(raw.subarray(start, end).equals(readFileSync(join("public", key))), key).toBe(true);
    }
    expect(end).toBe(raw.length);
    expect(raw.length).toBeLessThanOrEqual(1024 * 1024);
  }
  console.log("packed-first-buy", ids.size, Object.entries(manifest.sizes));
});

it.each(codecs)("uses only the $dir reply group after the welcome, without waiting for effects", async ({ set, dir, ext, oldBackground }) => {
  vi.stubGlobal("document", { querySelector: () => ({}) });
  vi.stubGlobal("__VR_POKER_EMBEDDED__", true);
  const requests: string[] = [];
  const key = (id: string) => "audio/" + dir + "/voice/" + id + "." + ext;
  const pack = (path: string) => index.packs[index.entries[path][0]];
  const welcome = pack(key("A1.01")), reply = pack(key("G3.07"));
  const effects = pack(Object.keys(index.entries).find(k => k.startsWith("audio/" + dir + "/sfx/cards.deal."))!);
  let open!: () => void, release!: () => void;
  const intro = new Promise<void>(r => { open = r; });
  const held = new Promise<void>(r => { release = r; });
  vi.stubGlobal("fetch", async (url: string) => {
    const p = url.replace(/^\.\//, "");
    requests.push(p);
    if (p === welcome) await intro;
    if (p === effects) await held;
    return new Response(new Uint8Array(read(p)));
  });
  expect(isPurchaseAudioReady(key("G3.07"))).toBe(false);
  expect(requests).toHaveLength(0);
  const transfer = prefetchDeferredPacks("./", "first-night", set);
  try {
    await vi.waitFor(() => expect(requests).toContain(welcome));
    expect(requests).not.toContain(reply);
    open();
    await vi.waitFor(() => expect(requests).toContain(effects));
    expect(requests).toContain(reply);
    await vi.waitFor(() => expect(isPurchaseAudioReady(key("G3.07"))).toBe(true));
    expect(isPurchaseAudioReady(key("A1.01"))).toBe(false);
    expect(isPurchaseAudioReady(key("G3.09"))).toBe(false);
    expect(isPurchaseAudioReady(dir === "opus" ? "audio/mp3/voice/G3.07.mp3" : "audio/opus/voice/G3.07.ogg")).toBe(false);
    for (const id of ids) {
      expect(isPurchaseAudioReady(key(id))).toBe(true);
      const data = await fetchPackedAudio(key(id));
      expect(data && Buffer.from(data).equals(readFileSync(join("public", key(id))))).toBe(true);
    }
    expect(isPurchaseAudioReady(key("G3.07"))).toBe(false);
  } finally {
    open();
    release();
    await transfer;
  }
  const audio = requests.filter(p => p.endsWith(".bin"));
  expect(audio).toHaveLength(oldBackground + 1);
  expect(new Set(audio).size).toBe(audio.length);
  for (const [k, [i]] of Object.entries(index.entries)) if (audio.includes(index.packs[i])) {
    expect(k.startsWith("audio/" + dir + "/") && k.endsWith("." + ext) && !k.includes("/music/"), k).toBe(true);
  }
  console.log("packed-first-buy background", set, audio);
});
