// B2907 (3): what a night asks of the loader in its first minutes: the first play of every sound id and line,
// the made-up player, the list read. Reads; writes nothing in the clone.
// usage: node first.mjs SEEDS PRESET SECONDS
import { join } from "node:path";
import { pathToFileURL } from "node:url";
const { register } = await import("file:///home/user/workspace/VR-Poker/node_modules/tsx/dist/esm/api/index.mjs");
const root = "/home/user/workspace/VR-Poker";
register();
const imp = (p) => import(pathToFileURL(join(root, p)).href);
const { readTheList } = await imp("src/sound/testing/listread.ts");
await readTheList();
const { startNight } = await imp("src/capture/worldtake.ts");
const { loadRank } = await imp("src/sound/loader.ts");
const { LINE } = await imp("src/talk/data.ts");
const { SOUND } = await imp("src/sound/book.ts");
const preset = process.argv[3] ?? "night.first";
const secs = Number(process.argv[4] ?? 150);
for (const seed of (process.argv[2] ?? "1987,2,3").split(",").map(Number)) {
  const night = startNight({ preset, seed, mode: "capture", autoplay: true });
  const hz = night.engine.ctx.clock.tickHz;
  const t0 = night.engine.world.tick;
  for (let t = 0; t < hz * secs; t++) night.engine.step(1);
  const first = new Map();
  for (const e of night.engine.world.sound.events) if (e.action === "play" && !first.has(e.id)) first.set(e.id, e);
  const rows = [...first.values()].map((e) => {
    const kind = e.kind === "line" ? "line" : e.kind === "music" ? "music" : "sound";
    const r = loadRank(e.id, kind);
    const l = LINE.get(e.id);
    const row = SOUND.get(e.id);
    // The hunk's rule: a line of block E1, or a sound of order 0 or 1, stays in the button's share.
    const keeps = kind === "line" ? l?.block === "E1" : kind === "sound" && !!row && row.group !== "shop" && row.order <= 1;
    const after = keeps ? "button" : kind === "line" ? (r.stage === "button" ? "night 3" : `night ${r.rank}`) : kind === "music" ? `night ${r.rank}` : !row || row.group === "shop" ? "night 6" : row.order === 2 ? "night 2" : "night 4";
    return { id: e.id, kind: e.kind, s: (e.tick - t0) / hz, now: `${r.stage} ${r.rank}${r.ahead ? " ahead" : ""}`, block: l?.block ?? "", order: row?.order ?? "", keeps, after };
  });
  console.log(`seed ${seed} ${preset}: the first ${secs} s; ids played ${rows.length}; kinds ${JSON.stringify(rows.reduce((m, r) => { m[r.kind] = (m[r.kind] ?? 0) + 1; return m; }, {}))}`);
  console.log(" the first plays of ids the hunk does not keep in the button's share:");
  for (const r of rows.filter((r) => !r.keeps).sort((a, b) => a.s - b.s).slice(0, 12)) console.log(`  ${r.s.toFixed(2)} s ${r.id} (${r.kind}${r.block ? ", block " + r.block : ""}${r.order !== "" ? ", order " + r.order : ""}); today ${r.now}; in the hunk ${r.after}`);
  const inb = rows.filter((r) => r.keeps).sort((a, b) => a.s - b.s);
  console.log(` ids played that the hunk keeps in the button's share: ${inb.length}; the first: ${inb.slice(0, 5).map((r) => `${r.id}@${r.s.toFixed(2)}`).join(" ")}`);
}
