// One still of a take's frame from a named view, as the page draws it: the PNG, its sha256 and the page's count.
//   node <this> [--tier film] [--preset hand.whole] [--frame 2280] [--size 1280x720] [--view room.v1] [--query headsCast=1] --out file.png
import { resolve } from "node:path";
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
const root = process.cwd();
const lib = (f) => import(pathToFileURL(resolve(root, "tools/lib", f)).href);
const { args, openPage } = await lib("page.mjs");
const { config } = await lib("paths.mjs");
const a = args();
const cfg = config();
const tier = a.flag("tier", "film");
const [width, height] = a.flag("size", "1280x720").split("x").map(Number);
const preset = a.flag("preset", "hand.whole");
const view = a.flag("view", "room.v1");
const frame = Number(a.flag("frame", "2280"));
const out = resolve(a.flag("out", "out/work/still.png"));
const extra = Object.fromEntries(a.flag("query", "").split("&").filter(Boolean).map((kv) => kv.split("=")));
const { page, close } = await openPage({ width, height, tier, seed: cfg.seed, query: { preset, ...extra } });
try {
  const t0 = Date.now();
  const got = await page.evaluate(async ({ seed, PRESET, view, frame }) => {
    const v = window.vrPoker;
    const t = await v.makeTake({ preset: PRESET, seed });
    await v.loadTake(t.text);
    v.still(view, 0);
    const png = v.still(view, frame);
    return { png, stats: v.stats(), frames: v.info().take.frames };
  }, { seed: cfg.seed, PRESET: preset, view, frame });
  const png = Buffer.from(got.png.slice(got.png.indexOf(",") + 1), "base64");
  writeFileSync(out, png);
  console.log(JSON.stringify({ tier, width, height, query: extra, preset, view, frame, seed: cfg.seed, frames: got.frames, draws: got.stats.calls, triangles: got.stats.triangles, samples: got.stats.samples, sha256: createHash("sha256").update(png).digest("hex"), bytes: png.length, ms: Date.now() - t0 }));
} finally { await close(); }
