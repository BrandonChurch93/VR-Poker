import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  beginDeferredFaces,
  clearManifestCache,
  deferFaces,
  isFaceLineReady,
  loadFaceIndex,
  loadPerformances,
} from "../src/faces/store";
import { createSound } from "../src/sound";
import { FakeAudio } from "../src/sound/testing/fake-audio";

const ROOT = resolve(__dirname, "..");
const realIndex = JSON.parse(readFileSync(join(ROOT, "public/faces/index.json"), "utf8")) as {
  v: number;
  hz: number;
  stepHz: number;
  rows: Record<string, { man: string; silent: boolean; seconds: number; bytes: number; checked: boolean }>;
};
const [firstId, secondId] = Object.keys(realIndex.rows);
const firstRaw = readFileSync(join(ROOT, "public/faces", `${firstId}.json`), "utf8");
const secondRaw = readFileSync(join(ROOT, "public/faces", `${secondId}.json`), "utf8");

describe("B2200 (2) live-page deferral: first drawn frame waits for no face or sound clip files", () => {
  afterEach(() => {
    deferFaces(false);
    clearManifestCache();
    vi.restoreAllMocks();
  });

  it("defers faces/index.json and faces/*.json until beginDeferredFaces, gating isFaceLineReady until each file is in", async () => {
    const asked: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        asked.push(url);
        if (url.endsWith("/faces/index.json")) {
          return new Response(
            JSON.stringify({
              v: realIndex.v,
              hz: realIndex.hz,
              stepHz: realIndex.stepHz,
              rows: {
                [firstId!]: realIndex.rows[firstId!],
                [secondId!]: realIndex.rows[secondId!],
              },
            }),
            { status: 200 },
          );
        }
        if (url.endsWith(`/faces/${firstId}.json`)) return new Response(firstRaw, { status: 200 });
        if (url.endsWith(`/faces/${secondId}.json`)) return new Response(secondRaw, { status: 200 });
        return new Response("not found", { status: 404 });
      }),
    );

    deferFaces(true);

    // Simulates loadBuiltSal + loadBuiltDonnie before the first drawn frame.
    const salIdx = await loadFaceIndex("/faces");
    const salLines = await loadPerformances({ url: "/faces", ids: salIdx ? Object.keys(salIdx.rows) : [] });
    const donnieIdx = await loadFaceIndex("/faces");
    const donnieLines = await loadPerformances({ url: "/faces", ids: donnieIdx ? Object.keys(donnieIdx.rows) : [] });

    // Zero face files asked before the first drawn frame.
    expect(asked).toEqual([]);
    expect(isFaceLineReady(firstId!)).toBe(false);
    expect(isFaceLineReady(secondId!)).toBe(false);
    expect(salLines.get(firstId!)).toBeNull();

    // After the first drawn frame, deferred face loading begins.
    await beginDeferredFaces();

    expect(asked).toContain("/faces/index.json");
    expect(asked.filter((u) => u.endsWith("/faces/index.json")).length).toBe(1);
    expect(asked).toContain(`/faces/${firstId}.json`);
    expect(asked).toContain(`/faces/${secondId}.json`);
    expect(isFaceLineReady(firstId!)).toBe(true);
    expect(isFaceLineReady(secondId!)).toBe(true);
    expect(isFaceLineReady("UNLISTED.ROW")).toBe(true);
    expect(salLines.get(firstId!)?.id).toBe(firstId);
    expect(donnieLines.get(secondId!)?.id).toBe(secondId);
  });

  it("defers queued sound clip fetches until beginLoading, keeping lineReady false until arrived", async () => {
    const manifest = {
      version: 1,
      sets: {
        first: { dir: "opus", ext: "ogg", probe: "decode-test" },
        second: { dir: "aac", ext: "m4a", probe: "decode-test" },
      },
      items: {
        "A1.01": { kind: "line", pieces: [{ file: "voice/A1.01", seconds: 1.2 }] },
        "room.bed": { kind: "loop", pieces: [{ file: "sfx/room_bed", seconds: 4.0, loop: { start: 0, end: 4 } }] },
      },
    };
    const asked: string[] = [];
    const encoder = new TextEncoder();
    const manifestBytes = encoder.encode(JSON.stringify(manifest)).buffer;
    const probeBytes = new Uint8Array([1, 2, 3, 4]).buffer;

    const sound = createSound(
      {
        fetchBytes: async (url) => {
          asked.push(url);
          if (url.endsWith("manifest.json")) return manifestBytes;
          return probeBytes;
        },
        decode: async () => ({ length: 48000, duration: 1, sampleRate: 48000, numberOfChannels: 1 } as unknown as AudioBuffer),
        makeAudio: () => new FakeAudio(),
      },
      { manifestUrl: "audio/manifest.json", shipped: true },
    );

    const start = await sound.prepare({ deferLoad: true });
    expect(start.state).toBe("ready");

    // Only manifest and decode-test probe were fetched; zero voice or sfx clips.
    expect(asked).toEqual(["audio/manifest.json", "audio/opus/decode-test.ogg"]);
    expect(sound.lineReady("A1.01")).toBe(false);

    // After the first drawn frame, beginLoading starts the queued clips.
    sound.beginLoading();
    await sound.buttonReady();

    expect(asked).toContain("audio/opus/voice/A1.01.ogg");
    expect(asked).toContain("audio/opus/sfx/room_bed.ogg");
    expect(sound.lineReady("A1.01")).toBe(true);
  });
});
