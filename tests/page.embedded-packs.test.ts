import { afterEach, describe, expect, it, vi } from "vitest";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { canFetchLooseAudio, fetchPackedAudio, getFacesLaterPack, getFacesPack, prefetchDeferredPacks, resetPackCaches } from "../src/core/packs";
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
  resetPackCaches();
  vi.unstubAllGlobals();
  if (dir) rmSync(dir, { recursive: true, force: true });
});

describe("The smaller public preview keeps both decoder sets and every performance", () => {
  it("reads each set, sidecar and later silent row without loose files, and checks actual music credits", async () => {
    const idx = fixture();
    const members = embeddedMembers(dir, true);
    expect(members).toHaveLength(11);
    for (const { file, probe } of members) if (!probe) unlinkSync(join(dir, file));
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
