import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchPackedAudio, getRetainedAudioPackCount, resetPackCaches } from "../src/core/packs.js";
// @ts-expect-error ESM tool without .d.ts
import { packDistAssets } from "../tools/pack-assets.mjs";

describe("B2939 (iii): malformed pack index falls back to the old road without throwing", () => {
  afterEach(() => {
    resetPackCaches();
    vi.unstubAllGlobals();
  });

  it("returns null (triggering direct fetch fallback) when audio-index parses as JSON but lacks entries", async () => {
    // Simulate a packed page (meta tag present) where packs/manifest.json is valid
    // and packs/audio-index.bad.json parses as JSON `{ v: 1 }` with no `entries` field.
    vi.stubGlobal("document", {
      querySelector: (sel: string) => (sel.includes("vr-poker-packs") ? {} : null),
    });
    vi.stubGlobal("window", {
      location: { href: "http://localhost:4173/" },
    });

    const fetched: string[] = [];
    const directBytes = new Uint8Array([0x4f, 0x67, 0x67, 0x53]).buffer;

    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL) => {
        const url = String(input);
        fetched.push(url);
        if (url.endsWith("packs/manifest.json")) {
          return new Response(
            JSON.stringify({
              v: 1,
              commit: "test",
              faces: null,
              audioIndex: "packs/audio-index.bad.json",
              audioPacks: ["packs/audio-0.bad.bin"],
            }),
            { status: 200, headers: { "content-type": "application/json" } },
          );
        }
        if (url.endsWith("packs/audio-index.bad.json")) {
          // Parses cleanly as JSON, but lacks `entries` (and `packs`).
          return new Response(JSON.stringify({ v: 1 }), {
            status: 200,
            headers: { "content-type": "application/json" },
          });
        }
        if (url.endsWith("audio/opus/sfx/bed.room_tone.1.ogg")) {
          return new Response(directBytes, { status: 200, headers: { "content-type": "audio/ogg" } });
        }
        return new Response("not found", { status: 404 });
      }),
    );

    // Caller pattern used by the sound loader: try fetchPackedAudio, fall back to direct fetch on null.
    const fetchAudioWithFallback = async (url: string): Promise<ArrayBuffer | null> => {
      const packed = await fetchPackedAudio(url);
      if (packed) return packed;
      const res = await fetch(url);
      return res.ok ? res.arrayBuffer() : null;
    };

    const result = await fetchAudioWithFallback("audio/opus/sfx/bed.room_tone.1.ogg");
    expect(result).not.toBeNull();
    expect(result!.byteLength).toBe(4);
    expect(fetched.some((u) => u.endsWith("audio/opus/sfx/bed.room_tone.1.ogg"))).toBe(true);
  });
});

describe("B2939 (ii): packDistAssets orders audio packs by first need and isolates music", () => {
  it("puts decode-test.ogg + beds in pack 0, opening voice before later voice, and isolates music at the end", () => {
    const dir = mkdtempSync(join(tmpdir(), "vrp-b2939-pack-"));
    try {
      mkdirSync(join(dir, "audio/opus/sfx"), { recursive: true });
      mkdirSync(join(dir, "audio/opus/voice"), { recursive: true });
      mkdirSync(join(dir, "audio/opus/music"), { recursive: true });
      writeFileSync(join(dir, "index.html"), "<html><head></head><body></body></html>");
      writeFileSync(
        join(dir, "audio/manifest.json"),
        JSON.stringify({
          items: {
            "radio.one": { kind: "music", firstLoad: false, pieces: [{ file: "music/track1" }] },
          },
        }),
      );
      writeFileSync(join(dir, "audio/opus/decode-test.ogg"), Buffer.alloc(100, 1));
      writeFileSync(join(dir, "audio/opus/sfx/bed.room_tone.1.ogg"), Buffer.alloc(200, 2));
      writeFileSync(join(dir, "audio/opus/sfx/chip.toss.1.ogg"), Buffer.alloc(150, 3));
      writeFileSync(join(dir, "audio/opus/voice/A1.01.ogg"), Buffer.alloc(120, 4));
      writeFileSync(join(dir, "audio/opus/voice/E3.02.ogg"), Buffer.alloc(120, 8));
      writeFileSync(join(dir, "audio/opus/voice/B12.22.ogg"), Buffer.alloc(120, 9));
      writeFileSync(join(dir, "audio/opus/voice/C1.01.ogg"), Buffer.alloc(120, 5));
      writeFileSync(join(dir, "audio/opus/voice/G1.01.ogg"), Buffer.alloc(120, 6));
      writeFileSync(join(dir, "audio/opus/music/track1.ogg"), Buffer.alloc(5000, 7));

      const res = packDistAssets({ distDir: dir, commitSha: "testcommit" });
      const manifest = JSON.parse(readFileSync(join(dir, "packs/manifest.json"), "utf8"));
      const idx = JSON.parse(readFileSync(join(dir, res.audioIndexRel!), "utf8"));

      const packOf = (k: string) => idx.entries[k][0];
      // Pack 0 has decode-test.ogg and bed.room_tone, and NOT music
      expect(packOf("audio/opus/decode-test.ogg")).toBe(0);
      expect(packOf("audio/opus/sfx/bed.room_tone.1.ogg")).toBe(0);
      // Opening voice (A1) comes before remaining first-night voice (C1), which comes before later-night voice (G1)
      expect(packOf("audio/opus/voice/A1.01.ogg")).toBeGreaterThan(0);
      expect(packOf("audio/opus/voice/E3.02.ogg")).toBe(packOf("audio/opus/voice/A1.01.ogg"));
      expect(packOf("audio/opus/voice/B12.22.ogg")).toBe(packOf("audio/opus/voice/A1.01.ogg"));
      expect(packOf("audio/opus/voice/A1.01.ogg")).toBeLessThan(packOf("audio/opus/voice/C1.01.ogg"));
      expect(packOf("audio/opus/voice/C1.01.ogg")).toBeLessThan(packOf("audio/opus/voice/G1.01.ogg"));
      // Music is strictly in its own pack at the end and excluded from manifest.totalBytes
      const musicPack = packOf("audio/opus/music/track1.ogg");
      expect(musicPack).toBeGreaterThan(packOf("audio/opus/voice/G1.01.ogg"));
      expect(musicPack).toBeGreaterThan(packOf("audio/opus/sfx/chip.toss.1.ogg"));
      const musicPackRel = idx.packs[musicPack];
      const allPackBytes = Object.values(manifest.sizes as Record<string, number>).reduce((a, b) => a + b, 0);
      expect(manifest.totalBytes).toBeLessThan(allPackBytes);
      expect(manifest.totalBytes).toBeLessThanOrEqual(allPackBytes - manifest.sizes[musicPackRel]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("B2939 (i): completed audio packs are released from memory once all files are handed out", () => {
  afterEach(() => {
    resetPackCaches();
    vi.unstubAllGlobals();
  });

  it("releases a pack buffer after every entry in that pack is served, and still serves a later re-request", async () => {
    vi.stubGlobal("document", {
      querySelector: (sel: string) => (sel.includes("vr-poker-packs") ? {} : null),
    });
    vi.stubGlobal("window", {
      location: { href: "http://localhost:4173/" },
    });

    const packBytes = new Uint8Array([10, 11, 12, 13, 20, 21, 22, 23]);
    let packFetches = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL) => {
        const url = String(input);
        if (url.endsWith("packs/manifest.json")) {
          return new Response(
            JSON.stringify({
              v: 1,
              commit: "test",
              faces: null,
              audioIndex: "packs/audio-index.ok.json",
              audioPacks: ["packs/audio-0.ok.bin"],
            }),
            { status: 200, headers: { "content-type": "application/json" } },
          );
        }
        if (url.endsWith("packs/audio-index.ok.json")) {
          return new Response(
            JSON.stringify({
              v: 1,
              packs: ["packs/audio-0.ok.bin"],
              entries: {
                "audio/opus/decode-test.ogg": [0, 0, 4],
                "audio/opus/sfx/bed.room_tone.1.ogg": [0, 4, 4],
              },
            }),
            { status: 200, headers: { "content-type": "application/json" } },
          );
        }
        if (url.endsWith("packs/audio-0.ok.bin")) {
          packFetches++;
          return new Response(packBytes, { status: 200, headers: { "content-type": "application/octet-stream" } });
        }
        return new Response("not found", { status: 404 });
      }),
    );

    // Fetch first of 2 entries -> pack stays retained so second entry reuses it
    const a = await fetchPackedAudio("audio/opus/decode-test.ogg");
    expect(new Uint8Array(a!)).toEqual(new Uint8Array([10, 11, 12, 13]));
    expect(getRetainedAudioPackCount()).toBe(1);
    expect(packFetches).toBe(1);

    // Fetch second (final) entry -> pack is reused (still 1 fetch) and then immediately released
    const b = await fetchPackedAudio("audio/opus/sfx/bed.room_tone.1.ogg");
    expect(new Uint8Array(b!)).toEqual(new Uint8Array([20, 21, 22, 23]));
    expect(packFetches).toBe(1);
    expect(getRetainedAudioPackCount()).toBe(0);

    // A later re-request still works seamlessly (re-fetches from SW/HTTP cache)
    const aAgain = await fetchPackedAudio("audio/opus/decode-test.ogg");
    expect(new Uint8Array(aAgain!)).toEqual(new Uint8Array([10, 11, 12, 13]));
    expect(packFetches).toBe(2);
  });
});
