// SCRATCH, never committed (the lead's B1512 (4)): over ten nights, for every row a man says: the row's ticks, where
// the speaker looks through them, his body's action through them. One JSON line a saying. The list is read first.
import { register } from "tsx/esm/api"; import { pathToFileURL } from "node:url"; register();
const at = (p) => pathToFileURL(process.cwd() + "/" + p).href;
const { readTheList } = await import(at("src/sound/testing/listread.ts"));
await readTheList();
const { startNight } = await import(at("src/capture/worldtake.ts"));
const MEN = ["Sal", "Vince", "Donnie"];
for (const seed of process.argv[2].split(",").map(Number)) {
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true }), w = () => night.engine.world;
  let t = 0; const open = {}, done = [];
  const shut = (man) => { if (open[man]) { done.push(open[man]); open[man] = null; } };
  while (!w().game.over && t < 60 * 60 * 90) {
    night.engine.step(1); t++;
    for (const man of MEN) {
      const m = w().men[man];
      if (!m.lineId) { shut(man); continue; }
      const key = m.lineId + "@" + m.lineSince;
      if (!open[man] || open[man].key !== key) { shut(man); open[man] = { seed, man, row: m.lineId, key, since: m.lineSince - night.startTick, rowTicks: m.lineUntil - m.lineSince, counted: 0, look: {}, act: {}, firstLook: m.lookAt ?? "none", order: [] }; }
      const s = open[man], l = m.lookAt ?? "none";
      s.counted++; s.look[l] = (s.look[l] ?? 0) + 1; s.act[m.action] = (s.act[m.action] ?? 0) + 1;
      const o = l + "/" + m.action; if (s.order[s.order.length - 1] !== o) s.order.push(o);
    }
  }
  for (const man of MEN) shut(man);
  for (const s of done) console.log(JSON.stringify(s));
}
