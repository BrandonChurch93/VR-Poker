// B1067 (2): a guard that a tier did not move. One page; for each "preset:frame" asked the take is made and loaded
// and the seat's view drawn; the page's own PNG is written (<out>/<preset>.f<frame>.png) and its sha256 printed and
// kept in <out>/stills.json with the renderer's counts. Run in two trees (before and after a change) and compare
// the sums; where they differ, far_diff.py reads the two pictures. A reading: nothing is cut or changed in the game.
//   node <this> [--tier film] [--size 1280x720] [--view room.v1] [--draws 2] --stills "hand.before-draw:33;hand.whole:2220,260" --out dir
import { resolve, join } from "node:path";
import { writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
const root = process.cwd();
const lib = (f) => import(pathToFileURL(resolve(root, "tools/lib", f)).href);
const { args, openPage } = await lib("page.mjs");
const { config } = await lib("paths.mjs");
const a = args();
const cfg = config();
const tier = a.flag("tier", "film");
const [width, height] = a.flag("size", "1280x720").split("x").map(Number);
const view = a.flag("view", "room.v1");
const draws = Number(a.flag("draws", "2"));
const stills = a.flag("stills", "hand.before-draw:33").split(";").filter(Boolean).map((s) => { const [preset, f] = s.split(":"); return { preset, frames: f.split(",").map(Number) }; });
const out = resolve(a.flag("out", "out/work/ledger/stills"));
mkdirSync(out, { recursive: true });
const t0 = Date.now();
const { page, close } = await openPage({ width, height, tier, seed: cfg.seed, query: { preset: stills[0].preset } });
const rows = [];
try {
  for (const { preset, frames } of stills) {
    await page.evaluate(async ({ seed, preset }) => {
      const v = window.vrPoker;
      const t = await v.makeTake({ preset, seed });
      await v.loadTake(t.text);
    }, { seed: cfg.seed, preset });
    for (const frame of frames) {
      const got = await page.evaluate(({ view, frame, draws }) => {
        const v = window.vrPoker;
        let url = "";
        for (let i = 0; i < draws; i++) url = v.still(view, frame);
        const s = v.stats();
        return { url, calls: s.calls, triangles: s.triangles };
      }, { view, frame, draws });
      const png = Buffer.from(got.url.slice(got.url.indexOf(",") + 1), "base64");
      const sha256 = createHash("sha256").update(png).digest("hex");
      writeFileSync(join(out, `${preset}.f${frame}.png`), png);
      rows.push({ tier, width, height, view, preset, frame, sha256, bytes: png.length, draws: got.calls, triangles: got.triangles, secondsSinceStart: Math.round((Date.now() - t0) / 1000) });
      console.log(JSON.stringify(rows[rows.length - 1]));
      writeFileSync(join(out, "stills.json"), JSON.stringify(rows, null, 1));
    }
  }
} finally { await close(); }
