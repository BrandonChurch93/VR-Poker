// SCRATCH, never committed (B1463 (2)): which preset leaves a man's body to the row said at its start. Nothing in src/ changes.
import { register } from "tsx/esm/api"; import { pathToFileURL } from "node:url"; register();
const at = (p) => pathToFileURL(process.cwd() + "/" + p).href;
const { startNight } = await import(at("src/capture/worldtake.ts"));
const { manPose } = await import(at("src/scenes/sal/puppet/api.ts"));
const rows = [["D2.10", "Sal", 240], ["C6.21", "Vince", 270], ["F1.33", "Donnie", 510]];
for (const preset of process.argv.slice(2)) for (const [row, man, ticks] of rows) {
  let night; try { night = startNight({ preset, seed: 1987, mode: "capture", line: row }); } catch (e) { console.log(preset, row, "FAILED " + e.message.slice(0, 80)); continue; }
  const acts = [], plays = []; let travel = 0, first = null, n0 = 0;
  for (let i = 0; i <= ticks; i++) {
    const w = night.engine.world, p = manPose(w, man), a = w.men[man].action;
    if (acts[acts.length - 1]?.[0] !== a) acts.push([a, i]);
    first ??= [...p.head]; travel = Math.max(travel, Math.hypot(p.head[0] - first[0], p.head[1] - first[1], p.head[2] - first[2]));
    for (const e of w.sound.events.slice(n0)) if (e.kind === "line") plays.push([e.id, i]); n0 = w.sound.events.length;
    if (i < ticks) night.engine.step(1);
  }
  console.log(JSON.stringify({ preset, row, man, startTick: night.startTick, actions: acts, linesAfterTick0: plays.filter((p) => p[1] > 0), headTravelM: +travel.toFixed(3), others: Object.fromEntries(["Sal","Vince","Donnie"].filter((m) => m !== man).map((m) => [m, night.engine.world.men[m].action])) }));
}
