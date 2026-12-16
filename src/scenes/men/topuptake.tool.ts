// A TAKE THAT BEGINS JUST BEFORE A MAN'S TOP UP (the lead's B8024 (4), Dec 15, 2026: "a before and after strip
// from the seat on the rough tier"). No preset starts at a top up: it comes when a man is out of money, far into
// a night. This plays `night.first` by the engine alone (autoplay, the sound's list read), finds the first tick a
// named man tops up on, plays the night again to `before` ticks ahead of it and writes the next `ticks` down in
// the page's own take format (src/capture/worldtake.ts, WorldTake), so `node tools/seq.mjs --take FILE` draws it.
//
// Run: npx tsx src/scenes/men/topuptake.tool.ts --man Donnie [--seed 1987] [--nth 1] [--before 30] [--ticks 420] [--out FILE]
//      npx tsx src/scenes/men/topuptake.tool.ts --tick 91800 [--seed 1987] [--before 30] [--ticks 120] [--out FILE]   (around a given tick)
//      --preset night.later: another night than `night.first` (Sal tops up in night.later of seed 1987, in no night.first of seeds 1987 and 3)
// The file goes to out/work/takes/ (never committed). It prints the night's tick of the top up.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { startNight, TAKE_SLICES, worldTakeText, type WorldTake } from "../../capture/worldtake";
import { clockNumbers, config } from "../../core/config";
import type { World } from "../../core/world";
import { readTheList } from "../../sound/testing/listread";

const flag = (name: string, or: string): string => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1]! : or;
};

/** The night's tick on which `man` tops up for the `nth` time (1: the first), or -1 if the night ends first. */
export const topUpTick = (man: string, seed: number, nth = 1, mostTicks = 400_000, preset = "night.first"): number => {
  const night = startNight({ preset, seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  let seen = 0;
  for (let i = 0; i < mostTicks && !world.game.over; i++) {
    night.engine.step(1);
    for (const e of world.game.happenings) if (e.kind === "man_tops_up" && e.man === man && ++seen === nth) return world.tick;
  }
  return -1;
};

/** The take of `ticks` ticks of that night from the tick `from`. */
export const takeFrom = (seed: number, from: number, ticks: number, preset = "night.first"): WorldTake => {
  const night = startNight({ preset, seed, mode: "capture", autoplay: true });
  const { engine } = night;
  while (engine.world.tick < from) engine.step(1);
  const startTick = engine.world.tick;
  night.set.shop.takeEndsAt(startTick + ticks - 1);
  const slices = Object.fromEntries(TAKE_SLICES.map((s) => [s, [] as [number, unknown][]])) as WorldTake["slices"];
  const last: Record<string, string> = {};
  const soundCount: [number, number][] = [];
  const write = (t: number): void => {
    for (const s of TAKE_SLICES) {
      const text = JSON.stringify(engine.world[s]);
      if (text !== last[s]) { last[s] = text; slices[s].push([t, JSON.parse(text)]); }
    }
    const n = engine.world.sound.events.length;
    if (!soundCount.length || soundCount[soundCount.length - 1]![1] !== n) soundCount.push([t, n]);
  };
  write(0);
  for (let t = 1; t <= ticks; t++) { engine.step(1); write(t); }
  return {
    format: "vr-poker-world-take", version: 1, preset: night.preset, seed: night.seed, mode: "capture", startTick, ticks,
    clock: clockNumbers(config), autoplay: night.autoplay, cards: null, line: null, captions: engine.world.ui.captionsOn,
    script: [], slices, sound: JSON.parse(JSON.stringify(engine.world.sound.events)), soundCount, disturbances: [], standIns: [...night.set.standIns],
  };
};

const main = async (): Promise<void> => {
  const man = flag("man", "Donnie"), seed = Number(flag("seed", String(config.seed))), nth = Number(flag("nth", "1"));
  const before = Number(flag("before", "30")), ticks = Number(flag("ticks", "420"));
  const read = await readTheList();
  // --tick N: a take around a tick of the night that is given (any moment, not a top up).
  const given = flag("tick", "");
  const preset = flag("preset", "night.first");
  const at = given ? Number(given) : topUpTick(man, seed, nth, 400_000, preset);
  if (at < 0) { console.log(`${man} does not top up ${nth} time(s) in the night of seed ${seed}.`); process.exit(1); }
  const take = takeFrom(seed, Math.max(0, at - before), ticks, preset);
  const out = resolve(flag("out", given ? `out/work/takes/tick${at}.s${seed}.take.json` : `out/work/takes/topup.${man.toLowerCase()}.s${seed}.n${nth}.take.json`));
  mkdirSync(dirname(out), { recursive: true });
  const text = worldTakeText(take);
  writeFileSync(out, text);
  console.log(`${given ? "The given tick" : `${man} tops up (time ${nth}) on tick`} ${at} of the night of seed ${seed}; list ${String(read.said).slice(0, 60)}`);
  console.log(`Take: ${out}, from tick ${take.startTick}, ${ticks} ticks, ${text.length.toLocaleString("en-US")} characters.`);
};

if (process.argv[1] && process.argv[1].endsWith("topuptake.tool.ts")) void main();
