// SCRATCH, never committed (B1463 (2)): the presets and seeds in which a row said at the start plays whole, with no
// other line under it and the man's body in "idle" or "laugh" alone. Nothing in src/ changes.
import { register } from "tsx/esm/api"; import { pathToFileURL } from "node:url"; register();
const at = (p) => pathToFileURL(process.cwd() + "/" + p).href;
const { startNight } = await import(at("src/capture/worldtake.ts"));
const rows = [["F1.33", "Donnie", 469], ["C6.21", "Vince", 230], ["D2.10", "Sal", 207]];
const presets = ["hand.before-draw", "hand.deal", "hand.pot", "hand.showdown", "night.later", "night.first", "night.later-after-bust", "hand.after-draw"];
const seeds = [1987, 1, 2, 3, 4, 5];
for (const [row, man, sounding] of rows) for (const preset of presets) for (const seed of seeds) {
  let night; try { night = startNight({ preset, seed, mode: "capture", line: row }); } catch (e) { console.log(JSON.stringify({ row, preset, seed, failed: e.message.slice(0, 60) })); break; }
  const n0 = night.engine.world.sound.events.length, acts = []; let said = false;
  const until = sounding + 30;
  for (let i = 0; i <= until; i++) { const w = night.engine.world, a = w.men[man].action; if (acts[acts.length - 1]?.[0] !== a) acts.push([a, i]); if (i < until) night.engine.step(1); }
  const ev = night.engine.world.sound.events.slice(n0).filter((e) => e.kind === "line").map((e) => [e.id, e.tick - night.startTick, e.key]);
  said = ev.some((e) => e[0] === row);
  const others = ev.filter((e) => e[0] !== row), firstOther = others.length ? Math.min(...others.map((e) => e[1])) : null, firstOwn = others.filter((e) => e[2] === "line:" + man).map((e) => e[1])[0] ?? null;
  const firstAct = acts.find((a) => a[0] !== "idle" && a[0] !== "laugh")?.[1] ?? null;
  console.log(JSON.stringify({ row, preset, seed, said, whole: said && firstOther === null && firstAct === null, firstOtherLineTick: firstOther, firstOwnKeyTick: firstOwn, firstOtherActionTick: firstAct, actions: acts.map((a) => a.join("@")).join(" ") }));
}
