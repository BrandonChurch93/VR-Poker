// SCRATCH, never committed: at each beginning of F1.33 in the ten nights, Donnie's body action and where he looks.
import { register } from "tsx/esm/api"; import { pathToFileURL } from "node:url"; register();
const at = (p) => pathToFileURL(process.cwd() + "/" + p).href;
const { readTheList } = await import(at("src/sound/testing/listread.ts"));
await readTheList();
const { startNight } = await import(at("src/capture/worldtake.ts"));
for (const seed of process.argv[2].split(",").map(Number)) {
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true }), w = () => night.engine.world;
  let t = 0, prev = "", seen = 0; const moves = [], begun = [];
  while (!w().game.over && t < 60 * 60 * 90) {
    night.engine.step(1); t++;
    const d = w().men.Donnie, a = `${d.action}|${d.lookAt}`;
    if (a !== prev) { moves.push([t, d.action, d.lookAt]); prev = a; }
    const ev = w().sound.events;
    for (; seen < ev.length; seen++) { const e = ev[seen]; if (e.kind === "line" && e.action === "play" && e.id === "F1.33") begun.push(e.tick - night.startTick); }
  }
  for (const b of begun) console.log(JSON.stringify({ seed, begun: b, moves: moves.filter(([k]) => k >= b - 12 && k <= b + 480) }));
}
