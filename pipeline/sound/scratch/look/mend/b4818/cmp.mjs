// usage: node cmp.mjs <dirA> <dirB> ; compares game.s<seed>.keys.txt tick by tick, by key
import { readFileSync } from "node:fs";
const [A, B] = process.argv.slice(2);
for (const seed of [2, 3, 1987]) {
  const a = readFileSync(`${A}/game.s${seed}.keys.txt`, "utf8").trim().split("\n");
  const b = readFileSync(`${B}/game.s${seed}.keys.txt`, "utf8").trim().split("\n");
  const per = {}; let diffTicks = 0, first = null, last = null; const runs = [];
  const n = Math.min(a.length, b.length);
  let cur = null;
  for (let i = 0; i < n; i++) {
    const pa = a[i].split(" "), pb = b[i].split(" ");
    const tick = Number(pa[0]);
    if (pa[0] !== pb[0]) { console.log(`seed ${seed}: tick names differ at line ${i}`); break; }
    const ka = Object.fromEntries(pa.slice(1).map((s) => { const j = s.lastIndexOf(":"); return [s.slice(0, j), s.slice(j + 1)]; }));
    const kb = Object.fromEntries(pb.slice(1).map((s) => { const j = s.lastIndexOf(":"); return [s.slice(0, j), s.slice(j + 1)]; }));
    const keys = new Set([...Object.keys(ka), ...Object.keys(kb)]);
    const d = [...keys].filter((k) => ka[k] !== kb[k]);
    if (d.length) {
      diffTicks++; first ??= tick; last = tick;
      for (const k of d) { per[k] ??= { ticks: 0, first: tick, last: tick }; per[k].ticks++; per[k].last = tick; }
      const sig = d.sort().join(",");
      if (cur && cur.sig === sig && cur.to === tick - 1) cur.to = tick; else { cur = { from: tick, to: tick, sig }; runs.push(cur); }
    } else cur = null;
  }
  console.log(`seed ${seed}: lines ${a.length} / ${b.length}; ticks that differ ${diffTicks}; first ${first}; last ${last}; runs ${runs.length}`);
  for (const [k, v] of Object.entries(per)) console.log(`   key ${k}: ${v.ticks} ticks, first ${v.first}, last ${v.last}`);
  for (const r of runs.slice(0, 12)) console.log(`   run ${r.from}-${r.to} (${r.to - r.from + 1}): ${r.sig}`);
  if (runs.length > 12) console.log(`   ... ${runs.length - 12} more runs`);
}
