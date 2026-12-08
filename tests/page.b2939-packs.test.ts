import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchPackedAudio, resetPackCaches } from "../src/core/packs.js";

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
