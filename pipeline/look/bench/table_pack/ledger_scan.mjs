// B1019 (2): which frame of a take is the rough frame's worst. Every STEPth frame of the take is drawn from the
// seat (view room.v1) and the renderer's own count (vrPoker.stats().calls and .triangles, one sample) is written.
// A reading: nothing is cut or changed. Run in a tree of the game:
//   node <this> [--tier rough] [--preset hand.whole] [--step 10] [--size 640x360] --out file.json
import { resolve } from "node:path";
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const root = process.cwd();
const lib = (f) => import(pathToFileURL(resolve(root, "tools/lib", f)).href);
const { args, openPage } = await lib("page.mjs");
const { config } = await lib("paths.mjs");
const a = args();
const cfg = config();
const tier = a.flag("tier", "rough");
const [width, height] = a.flag("size", "640x360").split("x").map(Number);
const preset = a.flag("preset", "hand.whole");
const step = Number(a.flag("step", "10"));
const from = Number(a.flag("from", "0"));
const to = Number(a.flag("to", "-1"));
const out = a.flag("out", "");
const { page, close } = await openPage({ width, height, tier, seed: cfg.seed, query: { preset } });
try {
  const got = await page.evaluate(async ({ seed, PRESET, STEP, FROM, TO }) => {
    const v = window.vrPoker;
    const t = await v.makeTake({ preset: PRESET, seed });
    await v.loadTake(t.text);
    const frames = v.info().take.frames;
    const last = TO < 0 ? frames - 1 : Math.min(TO, frames - 1);
    const rows = [];
    for (let f = FROM; f <= last; f += STEP) {
      v.still("room.v1", f);
      const st = v.stats();
      rows.push([f, st.calls, st.triangles, st.samples]);
    }
    return { frames, rows };
  }, { seed: cfg.seed, PRESET: preset, STEP: step, FROM: from, TO: to });
  const by = (i) => got.rows.reduce((m, r) => (r[i] > m[i] ? r : m), got.rows[0]);
  const least = (i) => got.rows.reduce((m, r) => (r[i] < m[i] ? r : m), got.rows[0]);
  const rec = { tier, width, height, preset, step, from, framesOfTheTake: got.frames, framesDrawn: got.rows.length, columns: ["frame", "draws", "triangles", "samples"],
    mostDraws: by(1), mostTriangles: by(2), leastDraws: least(1), leastTriangles: least(2), rows: got.rows };
  if (out) writeFileSync(out, JSON.stringify(rec) + "\n");
  console.log(`${tier} ${width}x${height} ${preset}: ${got.rows.length} of ${got.frames} frames drawn (every ${step}th from ${from}); the renderer's own count, the frame's own draw in it`);
  console.log(`most draws: frame ${rec.mostDraws[0]}: ${rec.mostDraws[1]} draws, ${rec.mostDraws[2]} triangles`);
  console.log(`most triangles: frame ${rec.mostTriangles[0]}: ${rec.mostTriangles[1]} draws, ${rec.mostTriangles[2]} triangles`);
  console.log(`least: ${rec.leastDraws[1]} draws (frame ${rec.leastDraws[0]}), ${rec.leastTriangles[2]} triangles (frame ${rec.leastTriangles[0]})`);
} finally { await close(); }
