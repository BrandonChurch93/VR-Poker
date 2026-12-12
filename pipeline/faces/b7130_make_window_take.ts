import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { clockNumbers, config } from "../../src/core/config";
import type { SoundEvent, World } from "../../src/core/world";
import { startNight } from "../../src/capture/worldtake";
import { sound as pageSound } from "../../src/sound";

const OUT_JSON = process.argv[2] || "/tmp/b7130_night_later_9_window_take.json";
const CUT_TICK = 92380;
const WINDOW_START_TICK = 92340;
const WINDOW_END_TICK = 92540;
const TAKE_SLICES = ["game", "things", "hands", "men", "room", "talk", "ui", "shop"] as const;
type TakeSlice = (typeof TAKE_SLICES)[number];

const main = async () => {
  const t0 = Date.now();
  const manifestPath = resolve(process.cwd(), "public/audio/manifest.json");
  const manifestBytes = readFileSync(manifestPath);
  const origFetch = globalThis.fetch;
  globalThis.fetch = (async (input: string | URL | Request): Promise<Response> => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    if (url.endsWith("audio/manifest.json")) {
      return new Response(manifestBytes, { status: 200, headers: { "content-type": "application/json" } });
    }
    return new Response(null, { status: 404 });
  }) as typeof fetch;
  const loaded = await pageSound.prepareList();
  globalThis.fetch = origFetch;
  if (!loaded) throw new Error("manifest failed to load");

  const night = startNight({ preset: "night.later", seed: 9, mode: "capture", autoplay: true, captions: false });
  const clock = clockNumbers(config);
  const engine = night.engine;
  const startTick = night.startTick;
  const totalTakeTicks = WINDOW_END_TICK - startTick;
  if (totalTakeTicks <= 0) throw new Error(`startTick ${startTick} >= WINDOW_END_TICK ${WINDOW_END_TICK}`);

  const slices = Object.fromEntries(TAKE_SLICES.map((s) => [s, [] as [number, unknown][]])) as Record<TakeSlice, [number, unknown][]>;
  const last: Partial<Record<TakeSlice, string>> = {};
  const soundCount: [number, number][] = [];

  const writeSnapshot = (at: number, force: boolean) => {
    const world = engine.world as World;
    for (const s of TAKE_SLICES) {
      const text = JSON.stringify(world[s]);
      if (force || text !== last[s]) {
        last[s] = text;
        slices[s].push([at, JSON.parse(text)]);
      }
    }
    const n = world.sound.events.length;
    if (force || !soundCount.length || soundCount[soundCount.length - 1]![1] !== n) {
      soundCount.push([at, n]);
    }
  };

  let foundCutLaugh = false;
  let activeLaughSince: number | null = null;

  writeSnapshot(0, true);
  for (let at = 1; at <= totalTakeTicks; at++) {
    engine.step(1);
    const w = engine.world as World;
    const tick = w.tick;
    const sal = w.men.Sal;
    if (sal.action === "laugh") {
      if (activeLaughSince !== sal.actionSince) activeLaughSince = sal.actionSince;
    } else if (activeLaughSince !== null) {
      if (tick === CUT_TICK && sal.cut && sal.cutOf?.action === "laugh") {
        foundCutLaugh = true;
      }
      activeLaughSince = null;
    }
    if (tick === WINDOW_START_TICK) {
      writeSnapshot(at, true);
    } else if (tick > WINDOW_START_TICK && tick <= WINDOW_END_TICK) {
      writeSnapshot(at, false);
    }
  }

  if (!foundCutLaugh) {
    throw new Error(`Expected Sal cut laugh ending at tick ${CUT_TICK} not found`);
  }

  const take = {
    format: "vr-poker-world-take",
    version: 1,
    preset: night.preset,
    seed: night.seed,
    mode: "capture",
    startTick,
    ticks: totalTakeTicks,
    clock,
    autoplay: night.autoplay,
    cards: null,
    line: null,
    captions: (engine.world as World).ui.captionsOn,
    script: [],
    slices,
    sound: JSON.parse(JSON.stringify((engine.world as World).sound.events)) as SoundEvent[],
    soundCount,
    disturbances: [],
    standIns: [...night.set.standIns],
  };

  const text = JSON.stringify(take) + "\n";
  writeFileSync(OUT_JSON, text);
  const elapsed_s = Number(((Date.now() - t0) / 1000).toFixed(2));
  console.log(
    JSON.stringify({
      outJson: OUT_JSON,
      bytes: Buffer.byteLength(text),
      elapsed_s,
      startTick,
      ticks: totalTakeTicks,
      foundCutLaugh,
      soundEvents: take.sound.length,
      menRows: slices.men.length,
    }),
  );
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
