import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  beginDeferredFaces,
  clearManifestCache,
  deferFaces,
  facesButtonReady,
  isFaceLineReady,
  loadFaceIndex,
  loadPerformances,
} from "../src/faces/store";
import { createEngine } from "../src/core/engine";
import { createSound, isFirstNightLine, loadRank } from "../src/sound";
import { createPlayer } from "../src/sound/player";
import { FakeAudio } from "../src/sound/testing/fake-audio";
import { talkJoin } from "../src/talk";
import { gameSystem } from "../src/game/system";
import { config } from "../src/core/config";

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

  it("B2250 (3): live-page night with faces held back plays 0 voice sounds for silent rows and never overlaps a man's rows", async () => {
    const manifestRaw = JSON.parse(readFileSync(join(ROOT, "public/audio/manifest.json"), "utf8"));
    const encoder = new TextEncoder();
    const manifestBytes = encoder.encode(JSON.stringify(manifestRaw)).buffer;
    const voiceBytes = new Uint8Array([1, 2, 3, 4]).buffer;
    const otherBytes = new Uint8Array([0, 2, 3, 4]).buffer;
    const fakeAudio = new FakeAudio();
    const testSound = createSound(
      {
        fetchBytes: async (url) => (url.endsWith("manifest.json") ? manifestBytes : url.includes("/voice/") ? voiceBytes : otherBytes),
        decode: async (bytes) => {
          const isVoice = new Uint8Array(bytes)[0] === 1;
          const duration = isVoice ? 7.77 : 4.0;
          return { length: Math.round(48000 * duration), duration, sampleRate: 48000, numberOfChannels: 1 } as unknown as AudioBuffer;
        },
        makeAudio: () => fakeAudio,
      },
      { manifestUrl: "audio/manifest.json", shipped: true },
    );

    // Hold back face fetches indefinitely while voice files load cleanly.
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise<Response>(() => {})),
    );
    deferFaces(true);
    await loadFaceIndex("/faces");
    testSound.setExtraLineReady(isFaceLineReady);

    const start = await testSound.prepare({ deferLoad: true });
    expect(start.state).toBe("ready");
    testSound.beginLoading();
    await testSound.buttonReady();
    expect(testSound.sitDown()).toBe(true);

    // Every voice file in the button share is loaded, yet the unified lineReady flag is false because faces are held back.
    const firstNightRow = Object.keys(realIndex.rows).find((id) => isFirstNightLine(id))!;
    expect(testSound.parts().loader!.lineReady(firstNightRow)).toBe(true);
    expect(isFaceLineReady(firstNightRow)).toBe(false);
    expect(testSound.lineReady(firstNightRow)).toBe(false);

    // Run a live night with talk and sound player reading the ONE lineReady flag.
    const talk = talkJoin({
      lineSeconds: testSound.lineSeconds,
      lineReady: testSound.lineReady,
    });
    const game = gameSystem({ hook: talk.hook });
    const engine = createEngine({
      seed: 1987,
      mode: "live",
      systems: [game, talk.system, testSound.system],
      config,
    });

    const speakerLastEnd = new Map<string, { lineId: string; endTick: number }>();
    let sawLineRow = false;
    for (let tick = 0; tick < 600; tick++) {
      engine.step(1);
      // Advance FakeAudio clock and draw live sound on every tick.
      fakeAudio.currentTime = (tick + 1) / config.clock.tickHz;
      testSound.system.draw?.(engine.world, {
        tick: engine.world.tick,
        shutter: 0,
        next: null,
        frame: -1,
        seed: 1987,
        tier: "rough",
        diagnostic: "none",
        captions: true,
      });

      // Check every speaking line: no row of a man begins before his row before it has ended,
      // and at no tick does a row's sound play while talk holds that row as silent (lineReady false).
      for (const s of engine.world.talk.speaking) {
        if (s.what !== "line") continue;
        sawLineRow = true;
        if (s.startTick === tick) {
          const prev = speakerLastEnd.get(s.speaker);
          if (prev && prev.lineId !== s.lineId) {
            expect(s.startTick).toBeGreaterThanOrEqual(prev.endTick);
          }
          speakerLastEnd.set(s.speaker, { lineId: s.lineId, endTick: s.cutTick ?? s.endTick });
        }
      }
      const lineEvents = engine.world.sound.events.filter((e) => e.kind === "line" && e.action === "play");
      for (const e of lineEvents) {
        if (!testSound.lineReady(e.id)) {
          // Player must NOT have started a voice for any row whose unified lineReady is false.
          const playingLines = fakeAudio.starts.filter((src) => src.buffer?.duration === 7.77);
          expect(playingLines.length).toBe(0);
        }
      }
    }
    expect(sawLineRow).toBe(true);
    // Zero voice clips were started while faces were held back (room beds still played).
    expect(fakeAudio.starts.filter((src) => src.buffer?.duration === 7.77).length).toBe(0);
    expect(fakeAudio.starts.filter((src) => src.buffer?.duration === 4.0).length).toBeGreaterThan(0);
    // Keep createPlayer imported check clean.
    expect(typeof createPlayer).toBe("function");
  });

  it("B2250 (3): deferred faces fetch in the night's order (button share first) and facesButtonReady gates Sit down until button share is in", async () => {
    const buttonIds = Object.keys(realIndex.rows).filter((id) => loadRank(id, "line").stage === "button").slice(0, 2);
    const nightIds = Object.keys(realIndex.rows).filter((id) => loadRank(id, "line").stage === "night").slice(0, 2);
    expect(buttonIds.length).toBe(2);
    expect(nightIds.length).toBe(2);

    const asked: string[] = [];
    let releaseButton: (() => void) | null = null;
    const buttonGate = new Promise<void>((r) => {
      releaseButton = r;
    });
    let releaseNight: (() => void) | null = null;
    const nightGate = new Promise<void>((r) => {
      releaseNight = r;
    });

    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        asked.push(url);
        if (url.endsWith("/faces/index.json")) {
          // Put nightIds FIRST in the JSON to prove store sorts by night order (button share first).
          const rows: Record<string, (typeof realIndex.rows)[string]> = {};
          for (const id of [...nightIds, ...buttonIds]) rows[id] = realIndex.rows[id];
          return new Response(JSON.stringify({ v: realIndex.v, hz: realIndex.hz, stepHz: realIndex.stepHz, rows }), {
            status: 200,
          });
        }
        const id = url.split("/").pop()!.replace(/\.json$/, "");
        if (buttonIds.includes(id)) await buttonGate;
        if (nightIds.includes(id)) await nightGate;
        return new Response(readFileSync(join(ROOT, "public/faces", `${id}.json`), "utf8"), { status: 200 });
      }),
    );

    deferFaces(true);
    await loadFaceIndex("/faces");

    let buttonSettled = false;
    const btnP = facesButtonReady().then(() => {
      buttonSettled = true;
    });
    const runP = beginDeferredFaces();

    // Flush microtasks: index fetched, button share started, night share NOT started yet, button NOT ready yet.
    await new Promise((r) => setTimeout(r, 20));
    expect(buttonSettled).toBe(false);
    const askedIdsBeforeRelease = asked.filter((u) => !u.endsWith("index.json")).map((u) => u.split("/").pop()!.replace(/\.json$/, ""));
    expect(askedIdsBeforeRelease.every((id) => buttonIds.includes(id))).toBe(true);

    // Release button share: facesButtonReady resolves even while night share is still held back.
    releaseButton!();
    await btnP;
    expect(buttonSettled).toBe(true);
    for (const id of buttonIds) expect(isFaceLineReady(id)).toBe(true);

    // Release night share and finish.
    releaseNight!();
    await runP;
    for (const id of nightIds) expect(isFaceLineReady(id)).toBe(true);
  });
});
