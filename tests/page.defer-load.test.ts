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
import { emptyWorld } from "../src/core/world";
import { createSound, isFirstNightLine, loadRank } from "../src/sound";
import { createPlayer } from "../src/sound/player";
import { FakeAudio } from "../src/sound/testing/fake-audio";
import { talkJoin } from "../src/talk";
import { gameSystem } from "../src/game/system";
import { config } from "../src/core/config";
import { BUTTON_DECODE_BOUND_MS, openingLineIds, waitForButtonLines } from "../src/ui/page/button-decode";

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
    const nightIds = Object.keys(realIndex.rows).filter((id) => !realIndex.rows[id]!.silent && loadRank(id, "line").stage === "night").slice(0, 2);
    expect(buttonIds.length).toBe(2);
    expect(nightIds.length).toBe(2);
    const act = Object.keys(realIndex.rows).find(id => realIndex.rows[id]!.silent && loadRank(id, "line").stage === "night")!;
    expect(act).toBeTruthy();
    buttonIds.push(act);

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
    const askedIdsBeforeRelease = asked.filter((u) => u.includes("/faces/") && !u.endsWith("index.json")).map((u) => u.split("/").pop()!.replace(/\.json$/, ""));
    expect(askedIdsBeforeRelease.sort()).toEqual([...buttonIds].sort());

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

  it("B2258 (3): a row held as silent whose voice file comes in during its silent length plays nothing of that file", async () => {
    const manifestRaw = JSON.parse(readFileSync(join(ROOT, "public/audio/manifest.json"), "utf8"));
    const encoder = new TextEncoder();
    const manifestBytes = encoder.encode(JSON.stringify(manifestRaw)).buffer;
    const voiceBytes = new Uint8Array([1, 2, 3, 4]).buffer;
    const otherBytes = new Uint8Array([0, 2, 3, 4]).buffer;
    const fakeAudio = new FakeAudio();
    let releaseVoice: (() => void) | null = null;
    const voiceGate = new Promise<void>((r) => {
      releaseVoice = r;
    });

    const testSound = createSound(
      {
        fetchBytes: async (url) => {
          if (url.endsWith("manifest.json")) return manifestBytes;
          if (url.includes("/voice/")) {
            await voiceGate;
            return voiceBytes;
          }
          return otherBytes;
        },
        decode: async (bytes) => {
          const isVoice = new Uint8Array(bytes)[0] === 1;
          const duration = isVoice ? 7.77 : 4.0;
          return { length: Math.round(48000 * duration), duration, sampleRate: 48000, numberOfChannels: 1 } as unknown as AudioBuffer;
        },
        makeAudio: () => fakeAudio,
      },
      { manifestUrl: "audio/manifest.json", shipped: true },
    );

    const start = await testSound.prepare({ deferLoad: true });
    expect(start.state).toBe("ready");
    testSound.beginLoading();
    expect(testSound.sitDown()).toBe(true);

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

    // Step until the first spoken line starts while its voice file is still held back (talk holds it silent).
    let silentRow: { lineId: string; startTick: number; endTick: number } | null = null;
    let tick = 0;
    const drawFrame = () => {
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
    };

    for (; tick < 300; tick++) {
      engine.step(1);
      drawFrame();
      const started = engine.world.talk.speaking.find((s) => s.what === "line");
      if (started) {
        expect(testSound.lineReady(started.lineId)).toBe(false);
        silentRow = { lineId: started.lineId, startTick: started.startTick, endTick: started.endTick };
        tick++;
        break;
      }
    }
    expect(silentRow).not.toBeNull();
    expect(silentRow!.endTick - silentRow!.startTick).toBeGreaterThan(10);

    // Let the voice file arrive mid-way through the row's silent length.
    releaseVoice!();
    await testSound.buttonReady();
    expect(testSound.lineReady(silentRow!.lineId)).toBe(true);

    // Step through the rest of that row's silent length (stopping before any later row starts).
    const voiceStartsBefore = fakeAudio.starts.filter((src) => src.buffer?.duration === 7.77).length;
    expect(voiceStartsBefore).toBe(0);
    for (; tick < silentRow!.endTick; tick++) {
      engine.step(1);
      drawFrame();
      const otherLineStarted = engine.world.talk.speaking.some((s) => s.what === "line" && s.lineId !== silentRow!.lineId);
      if (otherLineStarted) break;
      expect(fakeAudio.starts.filter((src) => src.buffer?.duration === 7.77).length).toBe(0);
    }

    // B2264 (3): the passed-over silent row is counted in the player's stats and named in skipped.
    const stats = testSound.parts().player!.stats();
    expect(stats.notLoaded).toBeGreaterThanOrEqual(1);
    expect(stats.skipped.some((s) => s.id === silentRow!.lineId)).toBe(true);

    // B2264 (2) case 2: replacing the sound log resets the player's cursor to 0 after the voice file arrived;
    // the row that started silent must still not be played from its middle.
    engine.world.sound.events = [...engine.world.sound.events];
    drawFrame();
    expect(fakeAudio.starts.filter((src) => src.buffer?.duration === 7.77).length).toBe(0);
  });

  it("B2264 (2)-(3): a line started silent plays nothing and is counted when sync() takes it up late after files arrive", async () => {
    const manifestRaw = JSON.parse(readFileSync(join(ROOT, "public/audio/manifest.json"), "utf8"));
    const encoder = new TextEncoder();
    const manifestBytes = encoder.encode(JSON.stringify(manifestRaw)).buffer;
    const voiceBytes = new Uint8Array([1, 2, 3, 4]).buffer;
    const otherBytes = new Uint8Array([0, 2, 3, 4]).buffer;
    const fakeAudio = new FakeAudio();
    let releaseVoice: (() => void) | null = null;
    const voiceGate = new Promise<void>((r) => {
      releaseVoice = r;
    });

    const testSound = createSound(
      {
        fetchBytes: async (url) => {
          if (url.endsWith("manifest.json")) return manifestBytes;
          if (url.includes("/voice/")) {
            await voiceGate;
            return voiceBytes;
          }
          return otherBytes;
        },
        decode: async (bytes) => {
          const isVoice = new Uint8Array(bytes)[0] === 1;
          const duration = isVoice ? 7.77 : 4.0;
          return { length: Math.round(48000 * duration), duration, sampleRate: 48000, numberOfChannels: 1 } as unknown as AudioBuffer;
        },
        makeAudio: () => fakeAudio,
      },
      { manifestUrl: "audio/manifest.json", shipped: true },
    );

    const start = await testSound.prepare({ deferLoad: true });
    expect(start.state).toBe("ready");
    testSound.beginLoading();
    expect(testSound.sitDown()).toBe(true);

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

    // Step WITHOUT calling testSound.system.draw (player not running) until a spoken line starts silent.
    let silentRow: { lineId: string; startTick: number; endTick: number } | null = null;
    for (let tick = 0; tick < 300; tick++) {
      engine.step(1);
      const started = engine.world.talk.started.find((s) => s.what === "line");
      if (started) {
        expect(testSound.lineReady(started.lineId)).toBe(false);
        expect(started.notLoaded).toBe(true);
        silentRow = { lineId: started.lineId, startTick: started.startTick, endTick: started.endTick };
        break;
      }
    }
    expect(silentRow).not.toBeNull();

    // Advance a few ticks into the silent length, still without running player sync(), then let the voice file arrive.
    engine.step(5);
    releaseVoice!();
    await testSound.buttonReady();
    expect(testSound.lineReady(silentRow!.lineId)).toBe(true);

    // Now sync() takes the row up late, after the voice file has arrived: it must play nothing and count it as skipped.
    fakeAudio.currentTime = (engine.world.tick + 1) / config.clock.tickHz;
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

    expect(fakeAudio.starts.filter((src) => src.buffer?.duration === 7.77).length).toBe(0);
    const stats = testSound.parts().player!.stats();
    expect(stats.notLoaded).toBeGreaterThanOrEqual(1);
    expect(stats.skipped.some((s) => s.id === silentRow!.lineId)).toBe(true);
  });

  it("B2286 (4): page order (night made before first frame, button share loaded, Sit down, first tick) plays E1.01", async () => {
    // Stub fetch for faces/index.json and faces/*.json (button share includes E1.01).
    const e101FaceRaw = readFileSync(join(ROOT, "public/faces/E1.01.json"), "utf8");
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      if (url.endsWith("faces/index.json")) {
        return new Response(JSON.stringify(realIndex), { status: 200, headers: { "content-type": "application/json" } });
      }
      if (url.endsWith("faces/E1.01.json")) {
        return new Response(e101FaceRaw, { status: 200, headers: { "content-type": "application/json" } });
      }
      return new Response(firstRaw, { status: 200, headers: { "content-type": "application/json" } });
    });

    const manifestRaw = JSON.parse(readFileSync(join(ROOT, "public/audio/manifest.json"), "utf8"));
    const encoder = new TextEncoder();
    const manifestBytes = encoder.encode(JSON.stringify(manifestRaw)).buffer;
    const voiceBytes = new Uint8Array([1, 2, 3, 4]).buffer;
    const otherBytes = new Uint8Array([0, 2, 3, 4]).buffer;
    const fakeAudio = new FakeAudio();

    // 1. Page startup order (src/main.ts): defer faces and sound clip fetches BEFORE making the night.
    deferFaces(true);
    const testSound = createSound(
      {
        fetchBytes: async (url) => {
          if (url.endsWith("manifest.json")) return manifestBytes;
          if (url.includes("/voice/")) return voiceBytes;
          return otherBytes;
        },
        decode: async (bytes) => {
          const isVoice = new Uint8Array(bytes)[0] === 1;
          const duration = isVoice ? 7.77 : 4.0;
          return { length: Math.round(48000 * duration), duration, sampleRate: 48000, numberOfChannels: 1 } as unknown as AudioBuffer;
        },
        makeAudio: () => fakeAudio,
      },
      { manifestUrl: "audio/manifest.json", shipped: true },
    );
    testSound.setExtraLineReady((lineId) => isFaceLineReady(lineId));
    const start = await testSound.prepare({ deferLoad: true });
    expect(start.state).toBe("ready");

    // 2. Make the night BEFORE first drawn frame and BEFORE loading begins (game.init queues E1.01 while lineReady is false).
    await loadFaceIndex("faces");
    expect(testSound.lineReady("E1.01")).toBe(false);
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

    // 3. First frame drawn -> begin deferred loading of both sound and faces, then wait for button share (Sit down gate).
    testSound.beginLoading();
    const facesLoadP = beginDeferredFaces();
    try {
      await Promise.all([testSound.buttonReady(), facesButtonReady()]);
      const decodeWait = await waitForButtonLines(engine.world, testSound);
      expect(decodeWait.timedOut).toBe(false);
      expect(testSound.lineReady("E1.01")).toBe(true);
      expect(testSound.isLineLoaded("E1.01")).toBe(true);

      // 4. Sit down and step the first tick: E1.01 must already be decoded before Sit down, so its source starts
      // at offset 0 on the first tick's draw with no wait on a decode after Sit down (B2309 (3)-(4)).
      expect(testSound.sitDown()).toBe(true);
      engine.step(1);
      fakeAudio.currentTime = 1 / config.clock.tickHz;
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

      // 5. E1.01 must NOT be stamped notLoaded, its play row must NOT be marked silent, and its voice file must
      // start at offset 0 on the first tick's draw.
      const e101Started = engine.world.talk.started.find((s) => s.lineId === "E1.01");
      expect(e101Started).toBeDefined();
      expect(e101Started?.notLoaded).toBeUndefined();
      const e101Play = engine.world.sound.events.find((e) => e.id === "E1.01" && e.action === "play");
      expect(e101Play).toBeDefined();
      expect(e101Play?.silent).toBeUndefined();
      const e101Starts = fakeAudio.starts.filter((src) => src.buffer?.duration === 7.77);
      expect(e101Starts.length).toBeGreaterThanOrEqual(1);
      expect(e101Starts[0]!.started?.offset).toBe(0);
    } finally {
      await facesLoadP;
      fetchSpy.mockRestore();
    }
  });

  it("B2309 (3): past the button decode bound, Sit down proceeds and the player's standing rule plays E1.01 when decode lands", async () => {
    const e101FaceRaw = readFileSync(join(ROOT, "public/faces/E1.01.json"), "utf8");
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      if (url.endsWith("faces/index.json")) {
        return new Response(JSON.stringify(realIndex), { status: 200, headers: { "content-type": "application/json" } });
      }
      if (url.endsWith("faces/E1.01.json")) {
        return new Response(e101FaceRaw, { status: 200, headers: { "content-type": "application/json" } });
      }
      return new Response(firstRaw, { status: 200, headers: { "content-type": "application/json" } });
    });

    const manifestRaw = JSON.parse(readFileSync(join(ROOT, "public/audio/manifest.json"), "utf8"));
    const encoder = new TextEncoder();
    const manifestBytes = encoder.encode(JSON.stringify(manifestRaw)).buffer;
    const e101VoiceBytes = new Uint8Array([2, 2, 3, 4]).buffer;
    const voiceBytes = new Uint8Array([1, 2, 3, 4]).buffer;
    const otherBytes = new Uint8Array([0, 2, 3, 4]).buffer;
    const fakeAudio = new FakeAudio();
    let releaseDecode: () => void = () => {};
    const decodeGate = new Promise<void>((r) => {
      releaseDecode = r;
    });

    deferFaces(true);
    const testSound = createSound(
      {
        fetchBytes: async (url) => {
          if (url.endsWith("manifest.json")) return manifestBytes;
          if (url.includes("E1.01")) return e101VoiceBytes;
          if (url.includes("/voice/")) return voiceBytes;
          return otherBytes;
        },
        decode: async (bytes) => {
          const tag = new Uint8Array(bytes)[0];
          if (tag === 2) await decodeGate;
          const duration = tag === 2 ? 7.77 : tag === 1 ? 5.0 : 4.0;
          return { length: Math.round(48000 * duration), duration, sampleRate: 48000, numberOfChannels: 1 } as unknown as AudioBuffer;
        },
        makeAudio: () => fakeAudio,
      },
      { manifestUrl: "audio/manifest.json", shipped: true },
    );
    testSound.setExtraLineReady((lineId) => isFaceLineReady(lineId));
    const start = await testSound.prepare({ deferLoad: true });
    expect(start.state).toBe("ready");

    await loadFaceIndex("faces");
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

    testSound.beginLoading();
    const facesLoadP = beginDeferredFaces();
    try {
      await Promise.all([testSound.buttonReady(), facesButtonReady()]);
      // Decode is held past the button's bound: waitForButtonLines must resolve timedOut without throwing.
      const decodeWait = await waitForButtonLines(engine.world, testSound, { boundMs: 25, pollMs: 5 });
      expect(decodeWait.timedOut).toBe(true);
      expect(testSound.isLineLoaded("E1.01")).toBe(false);

      // Sit down proceeds; on tick 1 E1.01 is not marked silent, and once decode finishes the player's standing rule plays it.
      expect(testSound.sitDown()).toBe(true);
      engine.step(1);
      const drawAt = (tickNum: number) => {
        fakeAudio.currentTime = tickNum / config.clock.tickHz;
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
      };
      drawAt(1);
      expect(fakeAudio.starts.filter((src) => src.buffer?.duration === 7.77).length).toBe(0);

      releaseDecode();
      for (let i = 0; i < 16 && !testSound.isLineLoaded("E1.01"); i++) {
        await Promise.resolve();
      }
      expect(testSound.isLineLoaded("E1.01")).toBe(true);
      engine.step(1);
      drawAt(2);
      const e101Play = engine.world.sound.events.find((e) => e.id === "E1.01" && e.action === "play");
      expect(e101Play).toBeDefined();
      expect(e101Play?.silent).toBeUndefined();
      expect(fakeAudio.starts.filter((src) => src.buffer?.duration === 7.77).length).toBeGreaterThanOrEqual(1);
    } finally {
      releaseDecode();
      await facesLoadP;
      fetchSpy.mockRestore();
    }
  });

  it("B2359 (6): waitForButtonLines re-wants pending ids on every poll so a line fetched after the 96 MB decoded budget is full decodes inside the bound", async () => {
    const world = emptyWorld(config, 1987);
    let fetched = false;
    let decoded = false;
    const wantCalls: string[][] = [];
    const soundStub = {
      want(ids: readonly string[]) {
        wantCalls.push([...ids]);
        if (!ids.includes("E1.01")) return;
        if (!fetched) {
          // First want starts fetch while 96 MB decoded budget is full; decode only happens when wanted again after fetch finishes.
          setTimeout(() => {
            fetched = true;
          }, 12);
        } else {
          decoded = true;
        }
      },
      isLineLoaded: (id: string) => id === "E1.01" && decoded,
      lineSeconds: (id: string) => (id === "E1.01" ? 5.0 : undefined),
    };

    const res = await waitForButtonLines(world, soundStub, { boundMs: 200, pollMs: 5 });
    expect(res.wanted).toEqual(["E1.01"]);
    expect(res.timedOut).toBe(false);
    expect(decoded).toBe(true);
    expect(wantCalls.length).toBeGreaterThanOrEqual(2);
    expect(wantCalls.every((call) => call.includes("E1.01"))).toBe(true);
  });

  it("B12310: asks only for the after-bust greeting on that return and still lets the player sit after two seconds", async () => {
    const world = emptyWorld(config, 1987);
    expect(openingLineIds(world)).toEqual(["E1.01"]);
    world.talk.memory = { nightsPlayed: 5, lastNightBust: true, heard: [] };
    expect(openingLineIds(world)).toEqual(["B12.22"]);
    expect(BUTTON_DECODE_BOUND_MS).toBe(2000);
    vi.useFakeTimers();
    try {
      let finished = false;
      const want = vi.fn();
      const wait = waitForButtonLines(world, { want, isLineLoaded: () => false });
      void wait.then(() => { finished = true; });
      await vi.advanceTimersByTimeAsync(1999);
      expect(finished).toBe(false);
      expect(want).toHaveBeenCalledWith(["B12.22"]);
      expect(want.mock.calls.every(([ids]) => ids.length === 1 && ids[0] === "B12.22")).toBe(true);
      await vi.advanceTimersByTimeAsync(1);
      expect(finished).toBe(true);
      await expect(wait).resolves.toEqual({ wanted: ["B12.22"], timedOut: true });
    } finally {
      vi.useRealTimers();
    }
  });

  it("B2359 (6): later night opening (E3.02, E3.04, E3.07) re-wants pending ids on every poll until all three decode inside the bound", async () => {
    const world = emptyWorld(config, 1987);
    world.talk.memory = { nightsPlayed: 1, lastNightBust: false, heard: [] };
    expect(openingLineIds(world)).toEqual(["E3.02", "E3.04", "E3.07"]);

    const fetchDelayMs: Record<string, number> = { "E3.02": 8, "E3.04": 16, "E3.07": 24 };
    const fetchStarted = new Set<string>();
    const fetched = new Set<string>();
    const decoded = new Set<string>();
    const wantCalls: string[][] = [];

    const soundStub = {
      want(ids: readonly string[]) {
        wantCalls.push([...ids]);
        for (const id of ids) {
          if (decoded.has(id)) continue;
          if (!fetchStarted.has(id)) {
            fetchStarted.add(id);
            setTimeout(() => fetched.add(id), fetchDelayMs[id] ?? 10);
          } else if (fetched.has(id)) {
            decoded.add(id);
          }
        }
      },
      isLineLoaded: (id: string) => decoded.has(id),
      lineSeconds: (id: string) => (id in fetchDelayMs ? 4.0 : undefined),
    };

    // B4198 (3b), a TEST change: this row's stub and the wait's poll run on the test's own clock (fake timers),
    // so the fetches come due at 8, 16 and 24 ms and the polls at 5, 10, 15, ... ms of that clock whatever the
    // machine is doing. No expectation is touched and no limit is changed. Why: on real timers a poll that came
    // late, after both the 16 ms and the 24 ms fetch were due, re-wanted E3.04 and E3.07 in one call, and the
    // last line below failed ("expected [ 'E3.04', 'E3.07' ] to deeply equal [ 'E3.07' ]"): once in six reads
    // of the unit page files together (Dec 8, 2026), and once more when the poll was made late on purpose.
    vi.useFakeTimers();
    let res: Awaited<ReturnType<typeof waitForButtonLines>>;
    try {
      const waiting = waitForButtonLines(world, soundStub, { boundMs: 250, pollMs: 5 });
      await vi.advanceTimersByTimeAsync(250);
      res = await waiting;
    } finally {
      vi.useRealTimers();
    }
    expect(res.wanted).toEqual(["E3.02", "E3.04", "E3.07"]);
    expect(res.timedOut).toBe(false);
    expect(["E3.02", "E3.04", "E3.07"].every((id) => decoded.has(id))).toBe(true);
    expect(wantCalls.length).toBeGreaterThanOrEqual(3);
    // Later polls only re-want the still-pending subset.
    expect(wantCalls[wantCalls.length - 1]).toEqual(["E3.07"]);
  });
});
