// B795 (2): the page's night of a seed, one row on every tick on which the row changes.
import { readFileSync, writeFileSync } from "node:fs";
import { openPage } from "../../../../../../tools/lib/page.mjs";
const seed = Number(process.argv[2] ?? 2), out = process.argv[3], limit = Number(process.argv[4] ?? 80000);
const rowSrc = readFileSync(new URL("./rowfn.txt", import.meta.url), "utf8");
const { page, close } = await openPage({ width: 320, height: 180, tier: "rough", seed, query: { preset: "night.first" } });
try {
  const got = await page.evaluate(async ({ seed, rowSrc, limit }) => {
    const row = (0, eval)(rowSrc);
    const v = window.vrPoker;
    v.reset(seed, "night.first");
    await v.ready;
    const info0 = JSON.stringify(v.info().game);
    const w0 = v.step(0);
    const first = [[w0.tick, "BEFORE setAutoplay: " + row(w0)]];
    v.setAutoplay(true);
    const rows = [...first];
    let last = "";
    let w = w0;
    for (let i = 0; i < limit; i++) {
      w = v.step(1);
      const r = row(w);
      if (r !== last) { rows.push([w.tick, r]); last = r; }
      if (w.game.over) break;
    }
    return { rows, tick: w.tick, over: w.game.over, info0, seed: w.seed, mode: w.mode, preset: w.preset };
  }, { seed, rowSrc, limit });
  writeFileSync(out, got.rows.map(([t, r]) => `${t}\t${r}`).join("\n") + "\n");
  console.log(`page: seed ${got.seed} mode ${got.mode} preset ${got.preset}; ${got.rows.length} rows; last tick ${got.tick}; over ${got.over}; game at reset ${got.info0}`);
} finally { await close(); }
