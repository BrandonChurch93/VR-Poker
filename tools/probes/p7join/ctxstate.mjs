// With OPS=1: every call and every setting made on that context during each frame's draw is kept, and the list of
// one draw is compared with the list of the next (equal lists mean the page asked the same drawing twice).
// A probe (B8620): what the 2D context of the shop's card canvas is left holding after a draw (no pixels are read:
// reading them changes how the browser draws the canvas afterwards).
//   node tools/probes/p7join/ctxstate.mjs <siteDir> <take.json> <tier> <frame,frame,...>
import { chromium } from "playwright-core";
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { browserArgs } from "../../../tools/lib/browser.mjs";
import { findBrowser } from "../../../tools/lib/paths.mjs";
import { serveDirs } from "../../../tools/lib/frozen.mjs";
const [site, takeFile, tier, frames] = process.argv.slice(2);
const handed = join(tmpdir(), `ctxstate.${process.pid}`);
mkdirSync(handed, { recursive: true });
writeFileSync(join(handed, "clip-take.json"), readFileSync(takeFile));
const served = await serveDirs([resolve(site), handed]);
const browser = await chromium.launch({ executablePath: findBrowser(), headless: true, args: browserArgs });
try {
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 })).newPage();
  await page.addInitScript(() => {
    window.__ops = [];
    const P = CanvasRenderingContext2D.prototype;
    const fmt = (v) => (typeof v === "number" ? String(Math.round(v * 1e6) / 1e6) : typeof v === "string" ? v : Array.isArray(v) ? "[" + v.map(fmt).join(",") + "]" : v && v.constructor ? v.constructor.name : String(v));
    for (const name of Object.getOwnPropertyNames(P)) {
      const d = Object.getOwnPropertyDescriptor(P, name);
      if (typeof d.value === "function" && !["getTransform", "getLineDash", "measureText", "getImageData", "getContextAttributes", "isPointInPath", "isPointInStroke"].includes(name)) {
        const f = d.value;
        P[name] = function (...a) { if (this.canvas.width === 512 || this.canvas.width === 1024) window.__ops.push(name + "(" + a.map(fmt).join(",") + ")"); return f.apply(this, a); };
      } else if (d.set) {
        Object.defineProperty(P, name, { get: d.get, set(v) { if (this.canvas.width === 512 || this.canvas.width === 1024) window.__ops.push(name + "=" + fmt(v)); d.set.call(this, v); }, configurable: true, enumerable: d.enumerable });
      }
    }
    const real = HTMLCanvasElement.prototype.getContext;
    window.__ctx2d = [];
    HTMLCanvasElement.prototype.getContext = function (kind, ...rest) {
      const c = real.call(this, kind, ...rest);
      if (kind === "2d" && c && !window.__ctx2d.includes(c)) window.__ctx2d.push(c);
      return c;
    };
  });
  await page.goto(`${served.address}?mode=capture&tier=${tier}&w=1280&h=720`, { waitUntil: "load" });
  await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 1200000 });
  await page.evaluate(() => window.vrPoker.ready);
  await page.evaluate(async () => { const text = await (await fetch("/clip-take.json", { cache: "no-store" })).text(); await window.vrPoker.loadTake(text); window.vrPoker.setCaptions(true); });
  let prev = null;
  for (const f of frames.split(",").map(Number)) {
    const r = await page.evaluate((i) => {
      window.__ops = [];
      window.vrPoker.still("eyes", i);
      const ops = window.__ops.slice();
      const key = window.vrPokerShop && window.vrPokerShop.lastRenderKey ? window.vrPokerShop.lastRenderKey() : null;
      return { key, ops, ctxs: window.__ctx2d.map((c) => { const t = c.getTransform(); return { size: [c.canvas.width, c.canvas.height], lineWidth: c.lineWidth, lineCap: c.lineCap, lineJoin: c.lineJoin, miterLimit: c.miterLimit, dash: c.getLineDash(), dashOffset: c.lineDashOffset, alpha: c.globalAlpha, op: c.globalCompositeOperation, shadow: [c.shadowColor, c.shadowBlur, c.shadowOffsetX, c.shadowOffsetY], filter: c.filter, t: [t.a, t.b, t.c, t.d, t.e, t.f], smooth: [c.imageSmoothingEnabled, c.imageSmoothingQuality], font: c.font, align: c.textAlign, base: c.textBaseline, fill: String(c.fillStyle), stroke: String(c.strokeStyle), spacing: [c.letterSpacing, c.wordSpacing, c.fontKerning, c.textRendering] }; }) };
    }, f);
    console.log(`after frame ${f}: ${r.ctxs.length} 2D contexts` + (r.key ? `; card key ${r.key}` : ""));
    if (process.env.OPS) {
      console.log(`  ${r.ops.length} calls and settings on the card's context in this draw`);
      if (prev && r.ops.length) { let i = 0; while (i < prev.length && i < r.ops.length && prev[i] === r.ops[i]) i += 1; console.log(i === prev.length && i === r.ops.length ? "  the same list as the draw before, item for item" : `  first difference from the draw before at item ${i}: before ${prev[i]} | now ${r.ops[i]}`); const a = prev.filter((o, j) => o !== r.ops[j]).length; console.log(`  items that differ in place: ${a}`); }
      if (r.ops.length) { prev = r.ops; writeFileSync(`/tmp/ops.f${f}.txt`, r.ops.join("\n")); }
    }
    for (const c of r.ctxs) if (c.size[0] === 512 || c.size[0] === 1024) console.log("  " + JSON.stringify(c));
  }
} finally {
  await browser.close().catch(() => {});
  await served.close();
  rmSync(handed, { recursive: true, force: true });
}
