// SCRATCH, never committed (the lead's B1476 (2)): over ten nights, does the game itself begin D2.10, C6.21, F1.33?
// The nights as src/sound/testing/nightguard.mjs runs them: night.first, capture, autoplay, THE SOUND'S LIST READ FIRST.
// node _scratch_nights20.mjs 1,2,...   (one JSON line a night)
import { register } from "tsx/esm/api"; import { pathToFileURL } from "node:url"; register();
const at = (p) => pathToFileURL(process.cwd() + "/" + p).href;
const { readTheList } = await import(at("src/sound/testing/listread.ts"));
const read = await readTheList();
const { startNight } = await import(at("src/capture/worldtake.ts"));
const rows = ["D2.10", "C6.21", "F1.33"];
for (const seed of process.argv[2].split(",").map(Number)) {
  const t0 = Date.now(), night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true }), w = () => night.engine.world;
  let t = 0; const LIMIT = 60 * 60 * 90;
  while (!w().game.over && t < LIMIT) { night.engine.step(1); t++; }
  for (let more = 0; more < 120; more++) { night.engine.step(1); t++; }
  const lines = w().sound.events.filter((e) => e.kind === "line" && e.action === "play");
  const count = (p) => lines.filter(p).length;
  console.log(JSON.stringify({ seed, ticks: t, minutes: +(t / 3600).toFixed(1), over: w().game.over, timed: read.timed ?? null, lines: lines.length, begun: Object.fromEntries(rows.map((r) => [r, lines.filter((e) => e.id === r).map((e) => e.tick - night.startTick)])),
    F1: count((e) => e.id.startsWith("F1.")), F1Donnie: [...new Set(lines.filter((e) => e.id.startsWith("F1.") && e.key === "line:Donnie").map((e) => e.id))].sort().join(" "), D2: count((e) => e.id.startsWith("D2.")), C6: count((e) => e.id.startsWith("C6.")), runSeconds: +((Date.now() - t0) / 1000).toFixed(1) }));
}
