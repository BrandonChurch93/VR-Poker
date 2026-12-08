// B2946 (2) & B3010 (1):
// 1. At 180 ms/clip (loaderParallel = 4, stand-in for Quest 3; real Quest 3 UNKNOWN),
//    0 clips arrive later than their first use in seeds 2, 1987 and 3 on both night.first and night.later,
//    while keeping PLAYED_AHEAD (including the 6 rank-3 sounds) ahead of the rest of the first night's lines.
// 2. A clip asked for before it is decoded is decoded at once on demand and heard, with the wait printed.
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { startNight } from "../src/capture/worldtake";
import { createLoader, PLAYED_AHEAD } from "../src/sound/loader";
import { readManifest } from "../src/sound/manifest";
import { createPlayer } from "../src/sound/player";
import { FakeAudio, settle } from "../src/sound/testing/fake-audio";
import { madeUpSite } from "../src/sound/testing/night";
import { TUNING } from "../src/sound/tuning";
import type { SoundEvent, World } from "../src/core/world";

const DECODE_MS = 180;
const PARALLEL = TUNING.loaderParallel;
const SEEDS = [2, 1987, 3] as const;
const PRESETS = ["night.first", "night.later"] as const;
const RANK3_AHEAD = [
  "neon.flicker",
  "street.car_pass",
  "street.horn_far",
  "street.siren_pass",
  "lamp.swing",
  "beads.click",
] as const;

describe("B2946 (2): first-need decode order at 180 ms/clip and immediate on-demand decode", () => {
  it("0 clips arrive later than their first use at 180 ms/clip in seeds 2, 1987 and 3 (night.first & night.later)", async () => {
    const rawManifest = JSON.parse(fs.readFileSync("public/audio/manifest.json", "utf8"));
    const { manifest } = readManifest(rawManifest);

    // Keep all 6 rank-3 PLAYED_AHEAD sounds ahead.
    for (const id of RANK3_AHEAD) expect(PLAYED_AHEAD).toContain(id);

    // Drive the real loader with instant fake bytes + virtual 180 ms/clip timing to observe its exact
    // button-stage set and background queue order.
    const urlToKey = new Map<string, string>();
    for (const [id, item] of Object.entries(manifest.items)) {
      item.pieces.forEach((p, i) => {
        urlToKey.set(`audio/opus/${p.file}.ogg`, `${id}#${i}`);
      });
    }

    const askedOrder: string[] = [];
    const buttonSet = new Set<string>();
    let buttonResolved = false;

    const loader = createLoader(
      {
        fetchBytes: async (url) => {
          if (url === "audio/manifest.json") return new TextEncoder().encode(JSON.stringify(rawManifest)).buffer;
          if (url.includes("/probe.")) return new ArrayBuffer(16);
          const key = urlToKey.get(url);
          if (key) askedOrder.push(key);
          return new ArrayBuffer(16);
        },
        decode: async () => ({ duration: 1.5, length: 72000, numberOfChannels: 1, sampleRate: 48000, getChannelData: () => new Float32Array(72000) }),
        log: () => {},
        now: () => 0,
      },
      { decodedLinesMb: 1024 },
    );

    loader.buttonReady.then(() => {
      buttonResolved = true;
      for (const k of askedOrder) buttonSet.add(k);
    });
    loader.begin();
    await loader.idle();
    expect(buttonResolved).toBe(true);

    // Button share must stay small (opening beds + immediate opening lines <= 27 pieces) so Sit down isn't blocked
    // by hundreds of clips.
    const buttonPieces = buttonSet.size;
    const backgroundOrder = askedOrder.filter((k) => !buttonSet.has(k));

    // Compute exact ready-at time (seconds after Sit down) at 180 ms/clip across PARALLEL=4 workers.
    const readyAtSec = new Map<string, number>();
    for (const k of buttonSet) readyAtSec.set(k, 0);
    const slotFree = new Array<number>(PARALLEL).fill(0);
    for (const k of backgroundOrder) {
      let best = 0;
      for (let i = 1; i < PARALLEL; i++) if (slotFree[i] < slotFree[best]) best = i;
      slotFree[best] += DECODE_MS;
      readyAtSec.set(k, slotFree[best] / 1000);
    }

    const summary: string[] = [];
    const allLate: string[] = [];

    for (const preset of PRESETS) {
      for (const seed of SEEDS) {
        const { engine } = startNight({ preset, seed, autoplay: true });
        let ticks = 0;
        const maxTicks = 60 * 60 * 12;
        while (!engine.world.game.over && ticks < maxTicks) {
          engine.step(60);
          ticks += 60;
        }
        const firstUse = new Map<string, number>();
        for (const e of engine.world.sound.events) {
          if (e.action !== "play" || e.kind === "music") continue;
          const pieces = manifest.items[e.id]?.pieces;
          if (!pieces?.length) continue;
          const piece = e.kind === "line" ? 0 : ((e.take % pieces.length) + pieces.length) % pieces.length;
          const key = `${e.id}#${piece}`;
          const sec = e.tick / config.clock.tickHz;
          if (!firstUse.has(key)) firstUse.set(key, sec);
        }
        let lateCount = 0;
        let minSlack = Infinity;
        let tightest = "";
        for (const [key, useSec] of firstUse) {
          const rSec = readyAtSec.get(key) ?? Infinity;
          const slack = useSec - rSec;
          if (slack < minSlack) {
            minSlack = slack;
            tightest = `${key}@${useSec.toFixed(2)}s(ready=${rSec.toFixed(2)}s)`;
          }
          if (slack < 0) {
            lateCount++;
            allLate.push(`${preset}/seed=${seed} ${key} use=${useSec.toFixed(2)}s ready=${rSec.toFixed(2)}s`);
          }
        }
        summary.push(`${preset} s=${seed}: late=${lateCount} minSlack=${minSlack.toFixed(2)}s [${tightest}]`);
      }
    }

    console.log(`B2946 (2) 180ms/clip MEASURED (buttonPieces=${buttonPieces}, bgPieces=${backgroundOrder.length}):\n  ${summary.join("\n  ")}`);
    expect(buttonPieces, `button stage must be <= 27 pieces (got ${buttonPieces})`).toBeLessThanOrEqual(27);
    expect(allLate, `late clips at 180 ms/clip:\n${allLate.slice(0, 15).join("\n")}`).toEqual([]);
  }, 60000);

  it("a clip asked for before it is decoded is decoded at once on demand and heard, with the wait printed", async () => {
    // 20 background lines ahead of a one-shot sound ("hit.slap") that is asked for early while all 4
    // background slots are busy with slow 180 ms decodes.
    const bgLines = [
      "A1.01", "A1.02", "A1.06", "A2.01", "A2.03",
      "A3.01", "A3.02", "A3.07", "A5.01", "A5.05",
      "A6.01", "A6.05", "B1.01", "B1.06", "B7.01",
      "C2.12", "D1.01", "D1.02", "D1.03", "D1.04",
    ];
    const site = madeUpSite({ sounds: ["bed.room_tone", "hit.slap"], lines: bgLines, music: [] });
    const audio = new FakeAudio();

    const waitMs = 180;
    let fakeNowMs = 0;
    const timers: Array<{ at: number; run: () => void }> = [];
    const schedule = (delayMs: number, run: () => void) => {
      timers.push({ at: fakeNowMs + delayMs, run });
    };
    const advanceMs = async (ms: number) => {
      const target = fakeNowMs + ms;
      while (true) {
        timers.sort((a, b) => a.at - b.at);
        const next = timers[0];
        if (!next || next.at > target) break;
        timers.shift();
        fakeNowMs = next.at;
        next.run();
        await settle();
      }
      fakeNowMs = target;
      await settle();
    };

    let probed = false;
    const loader = createLoader(
      {
        fetchBytes: (url) => site.fetchBytes(url),
        decode: (bytes) =>
          new Promise((resolve, reject) => {
            if (!probed) {
              probed = true;
              // Probe decodes immediately.
              audio.decodeAudioData(bytes).then(resolve, reject);
              return;
            }
            schedule(waitMs, () => {
              audio.decodeAudioData(bytes).then(resolve, reject);
            });
          }),
        log: () => {},
        now: () => fakeNowMs / 1000,
      },
    );

    loader.begin();
    await advanceMs(200); // bed.room_tone ready, background lines busy in all 4 slots
    expect(loader.fileState("hit.slap", 0)).toBe("waiting");

    const player = createPlayer({
      audio,
      loader,
      config,
      clock: { ...config.clock, faceStepHz: 30 },
      guard: false,
    });
    await player.resume();

    const askTimeMs = fakeNowMs;
    const events: SoundEvent[] = [
      {
        tick: 1,
        kind: "sound",
        action: "play",
        id: "hit.slap",
        take: 0,
        key: null,
        source: "table",
        at: [0, 0.8, 0],
        gain: 1,
        rate: 1,
        loop: false,
        offsetTicks: 0,
        fadeTicks: 0,
      },
    ];
    const fakeWorld = {
      tick: 1,
      sound: { events },
      hands: { head: { p: [0, 1.15, 0.6], q: [0, 0, 0, 1] } },
      things: [],
    } as unknown as World;

    // Ask for hit.slap at tick 1 while it is still "waiting".
    player.sync(fakeWorld);
    expect(player.stats().started).toBe(0);

    // Advance in 1-tick (16.67 ms) steps until heard (or 600 ms timeout).
    let heardAtMs: number | null = null;
    for (let step = 1; step <= 36; step++) {
      await advanceMs(1000 / 60);
      audio.advance(1 / 60);
      fakeWorld.tick = 1 + step;
      player.sync(fakeWorld);
      if (player.stats().started >= 1) {
        heardAtMs = fakeNowMs - askTimeMs;
        break;
      }
    }

    console.log(
      `B2946 (2) early-asked clip MEASURED: id=hit.slap started=${player.stats().started} notLoaded=${player.stats().notLoaded} waitMs=${heardAtMs !== null ? heardAtMs.toFixed(1) : "NEVER_HEARD"}`,
    );
    expect(heardAtMs, "early-asked clip must be heard on demand").not.toBeNull();
    expect(player.stats().started).toBeGreaterThanOrEqual(1);
    expect(player.stats().notLoaded).toBe(0);
    // Must arrive in ~180 ms (one on-demand decode), NOT after waiting behind 20 background clips (~900 ms).
    expect(heardAtMs as number).toBeLessThanOrEqual(250);
  });
});
