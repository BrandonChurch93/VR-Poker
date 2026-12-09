// Machine-only (B3599). The lead's B4363 (2), Dec 8, 2026: "If the greatest count of loose voices at once over one
// night (seed 1987) can be printed by a scratch that changes no source file, print it beside the whole set".
// It changes no source file. It does NOT run the player: it reads the sound rows of a night kept by
//   npm run -s sound:nightguard -- --seeds 1987 --take-only --keep-take --takes-dir <dir>
// and the lengths of the game's list (public/audio/manifest.json), and counts as src/sound/player.ts keeps its
// set `loose`: a row that plays with no key and is no loop stands from its tick until its file's end
// (seconds * tickHz / rate ticks later). Not counted: a keyed voice's stop fade, which the player also keeps in
// `loose` for TUNING.stopFadeSeconds; a row the player would not start (late, not loaded).
//   node loose.mjs <take.json>      (from the clone's root)
import fs from "node:fs";
const take = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const list = JSON.parse(fs.readFileSync("public/audio/manifest.json", "utf8"));
const hz = JSON.parse(fs.readFileSync("config/showcase.json", "utf8")).clock.tickHz;
const spans = [];
let noLength = 0;
for (const r of take.sound) {
  if (r.action !== "play" || r.key !== null || r.loop) continue;
  const pieces = list.items[r.id]?.pieces ?? [];
  if (!pieces.length) { noLength++; continue; }
  const p = pieces[((r.take % pieces.length) + pieces.length) % pieces.length];
  spans.push({ id: r.id, from: r.tick, to: r.tick + (p.seconds * hz) / Math.max(r.rate, 1e-6) - r.offsetTicks });
}
const most = (rows) => {
  // A voice that ends on a tick is gone before one that starts on it is counted.
  const ev = rows.flatMap((s) => [[s.from, 1, s.id], [s.to, -1, s.id]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  let n = 0, top = 0, at = -1, ticks = 0, last = null;
  const live = new Map();
  let ids = [];
  for (const [t, d, id] of ev) {
    if (last !== null && n === top && top > 0) ticks += 0;
    n += d;
    live.set(id, (live.get(id) ?? 0) + d);
    if (n > top) { top = n; at = t; ids = [...live].filter(([, c]) => c > 0).map(([i, c]) => `${i} x${c}`); }
    last = t;
  }
  return { top, at, ids };
};
const all = most(spans);
const taps = most(spans.filter((s) => s.id === "table.fingertap"));
const without = most(spans.filter((s) => s.id !== "table.fingertap"));
const tapRows = spans.filter((s) => s.id === "table.fingertap");
console.log(`seed ${take.seed}, ${take.linesTimed ?? ""}: ${take.sound.length} sound rows, the night ends in tick ${take.endedAt ?? take.ticks}; ${spans.length} rows that play with no key and are no loop (${tapRows.length} of them table.fingertap); ${noLength} such rows with no item on the list, not counted.`);
console.log(`the greatest count of such voices standing at once: ${all.top}, first at tick ${all.at}: ${all.ids.join(", ")}`);
console.log(`of table.fingertap alone: ${taps.top}, first at tick ${taps.at}`);
console.log(`without table.fingertap: ${without.top}, first at tick ${without.at}: ${without.ids.join(", ")}`);
