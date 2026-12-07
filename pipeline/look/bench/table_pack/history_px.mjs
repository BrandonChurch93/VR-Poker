// B2540 (3): the same frame gives other bytes by what was drawn before it on the page. One bounded test: the frame
// drawn as a page's first still, and drawn last after other frames on a fresh page, for each order given; the px
// that differ from the first order's still are counted and boxed (clumps: px touching, corners too). Only numbers
// leave the page; the stills are held in memory and no picture is written.
//   node <this> [--tier rough] [--preset hand.whole] [--size 1280x720] [--view room.v1]
//               --orders "2612;802,902,1884,2612;802,2612" --out file.json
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
const tier = a.flag("tier", "rough");
const [width, height] = a.flag("size", "1280x720").split("x").map(Number);
const preset = a.flag("preset", "hand.whole");
const view = a.flag("view", "room.v1");
const orders = a.flag("orders", "2612;802,902,1884,2612").split(";").map((o) => o.split(",").map(Number));
const seed = Number(a.flag("seed", String(cfg.seed)));
const out = resolve(a.flag("out", "out/work/history_px.json"));
const sha = (url) => createHash("sha256").update(Buffer.from(url.slice(url.indexOf(",") + 1), "base64")).digest("hex");
let ref = null; const rows = [];
for (const frames of orders) {
  const { page, close } = await openPage({ width, height, tier, seed, query: { preset } });
  try {
    const t0 = Date.now();
    const got = await page.evaluate(async ({ seed, PRESET, view, frames, ref }) => {
      const v = window.vrPoker;
      if (v.ready) await v.ready;
      const t = await v.makeTake({ preset: PRESET, seed });
      await v.loadTake(t.text);
      const pixels = async (url) => {
        const bmp = await createImageBitmap(await (await fetch(url)).blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
        const c = new OffscreenCanvas(bmp.width, bmp.height);
        const g = c.getContext("2d", { willReadFrequently: true });
        g.drawImage(bmp, 0, 0);
        return { w: bmp.width, h: bmp.height, d: g.getImageData(0, 0, bmp.width, bmp.height).data };
      };
      let url = null; const stills = [];
      for (const f of frames) { const t1 = performance.now(); url = v.still(view, f); const s = v.stats(); stills.push({ frame: f, draws: s.calls, triangles: s.triangles, ms: Math.round(performance.now() - t1) }); }
      let cmp = null;
      if (ref && ref !== url) {
        const P = await pixels(ref), Q = await pixels(url); const W = P.w, H = P.h;
        const step = new Uint8Array(W * H); let all = 0, largest = 0; const hist = {};
        for (let i = 0, k = 0; k < W * H; i += 4, k++) {
          const d = Math.max(Math.abs(P.d[i] - Q.d[i]), Math.abs(P.d[i + 1] - Q.d[i + 1]), Math.abs(P.d[i + 2] - Q.d[i + 2]), Math.abs(P.d[i + 3] - Q.d[i + 3]));
          if (!d) continue; step[k] = d; all++; if (d > largest) largest = d; const b = d === 1 ? "1" : d <= 3 ? "2-3" : d <= 9 ? "4-9" : d <= 29 ? "10-29" : "30+"; hist[b] = (hist[b] ?? 0) + 1;
        }
        const seen = new Uint8Array(W * H); const clumps = []; const all4 = [W, H, -1, -1];
        for (let k = 0; k < W * H; k++) {
          if (!step[k] || seen[k]) continue;
          const stack = [k]; seen[k] = 1; const c = { px: 0, box: [W, H, -1, -1], largestStep: 0 };
          while (stack.length) {
            const q = stack.pop(); const x = q % W, y = (q - x) / W;
            c.px++; if (step[q] > c.largestStep) c.largestStep = step[q];
            if (x < c.box[0]) c.box[0] = x; if (y < c.box[1]) c.box[1] = y; if (x > c.box[2]) c.box[2] = x; if (y > c.box[3]) c.box[3] = y;
            for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
              const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
              const n = ny * W + nx; if (step[n] && !seen[n]) { seen[n] = 1; stack.push(n); }
            }
          }
          if (c.box[0] < all4[0]) all4[0] = c.box[0]; if (c.box[1] < all4[1]) all4[1] = c.box[1]; if (c.box[2] > all4[2]) all4[2] = c.box[2]; if (c.box[3] > all4[3]) all4[3] = c.box[3];
          clumps.push(c);
        }
        clumps.sort((p, q) => q.px - p.px);
        cmp = { px: all, of: W * H, largestStep: largest, bySteps: hist, boxOfAll: all4, clumps: clumps.length, clumpsOf10OrMore: clumps.filter((c) => c.px >= 10).length, largestClumps: clumps.slice(0, 8) };
      }
      return { url, stills, cmp, sameBytesAsFirstOrder: ref ? ref === url : null };
    }, { seed, PRESET: preset, view, frames, ref });
    const row = { order: frames.join(","), sha256: sha(got.url), sameBytesAsFirstOrder: got.sameBytesAsFirstOrder, stills: got.stills, differs: got.cmp, ms: Date.now() - t0 };
    if (!ref) ref = got.url;
    rows.push(row);
    console.log(JSON.stringify(row));
  } finally { await close(); }
}
writeFileSync(out, JSON.stringify({ what: { tier, width, height, preset, view, seed, orders }, rows }, null, 1));
console.log(JSON.stringify({ done: true }));
