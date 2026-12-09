import { heldNight, partsUnderTsx } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/heldnight.mjs";
const parts = await partsUnderTsx();
const t0 = Date.now();
const seed = Number(process.argv[2] ?? 2);
const out = await heldNight(parts, seed, [1, 4, 10]);
for (const r of out) console.log(`seed ${r.seed} x${r.factor}: ticks ${r.ticks}, lines ${r.lines.length}, held ${r.held.length}, never ${r.never.length}, most into ${Math.max(...r.held.map((h) => h.intoSeconds * 1000)).toFixed(1)} ms, with moment ${r.lines.filter((l) => l.momentId).length}, stops ${r.rows.filter((x) => x.stop).length}, not measured ${r.notMeasured.length}, unknown ${r.unknownFiles.length}`);
console.log(`${((Date.now() - t0) / 1000).toFixed(1)} s`);
process.exit(0);
