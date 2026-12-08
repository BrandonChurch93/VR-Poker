// samples_read.mjs (B3891, lead, Dec 8): the sample counts read from the machine, not from a tool's line. For each tier the capture page is opened two ways:
// "tool" as far_frame_j.mjs opens it (tools/lib/page.mjs openPage: a built copy of the site) and "page" as the row tests/world.donnie.fardots.test.ts opens it
// (vite's own server, the address with mode=capture). The page is stepped to the tick, the camera set as the far frame's, and one still("eyes") is drawn with
// the count on. Read at every draw call of that still: gl.getParameter(gl.SAMPLES) and gl.SAMPLE_BUFFERS on the framebuffer bound for drawing, and its viewport.
// Read beside it: every renderbufferStorageMultisample the page asked (asked and what GL gave), what the canvas's context was asked for and holds, each render
// target three's renderer was set to during the still with its own `samples` field, and the page's own vrPoker.stats().samples. Changes nothing; judges nothing.
import { writeFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { openPage } from "../../tools/lib/page.mjs";
const argv = process.argv.slice(2); const flag = (n, d = null) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const OUT = resolve(flag("out")); const tick = Number(flag("tick", "71")); const W = 1280, H = 720; const from = [0, 1.25, 0.898]; const at = [640, 400]; const fov = 13.3; const ways = flag("ways", "tool,page").split(",");
const sub = (a, b) => a.map((v, i) => v - b[i]); const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0); const norm = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const px = (p, aim) => { const f = norm(sub(aim, from)); const r = norm(cross(f, [0, 1, 0])); const u = cross(r, f); const d = sub(p, from); const t = Math.tan((fov * Math.PI) / 360); return [W / 2 + (dot(d, r) / dot(d, f) / t) * (H / 2), H / 2 - (dot(d, u) / dot(d, f) / t) * (H / 2)]; };
const aimFor = (p) => { let aim = p.slice(); for (let i = 0; i < 40; i++) { const f = norm(sub(aim, from)); const r = norm(cross(f, [0, 1, 0])); const u = cross(r, f); const got = px(p, aim); const k = (Math.tan((fov * Math.PI) / 360) * Math.hypot(...sub(p, from))) / (H / 2); aim = aim.map((v, j) => v + r[j] * (got[0] - at[0]) * k - u[j] * (got[1] - at[1]) * k); } return aim; };
const hook = () => {
  const w = window; w.__rec = false; w.__draws = {}; w.__rbs = []; w.__ctx = []; w.__blits = 0; w.__rts = {}; w.__seen = [];
  const t = new EventTarget(); t.addEventListener("observe", (e) => w.__seen.push(e.detail)); w.__THREE_DEVTOOLS__ = t;
  const P = WebGL2RenderingContext.prototype;
  for (const n of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced", "drawRangeElements"]) { const o = P[n]; P[n] = function (...a) { if (w.__rec) { const fb = this.getParameter(this.DRAW_FRAMEBUFFER_BINDING); const vp = this.getParameter(this.VIEWPORT); const k = `${fb ? "a framebuffer of the page's" : "the canvas"} | gl.SAMPLES ${this.getParameter(this.SAMPLES)} | gl.SAMPLE_BUFFERS ${this.getParameter(this.SAMPLE_BUFFERS)} | viewport ${vp[2]}x${vp[3]}`; w.__draws[k] = (w.__draws[k] || 0) + 1; } return o.apply(this, a); }; }
  const o1 = P.renderbufferStorageMultisample; P.renderbufferStorageMultisample = function (tg, n, f, wd, ht) { const r = o1.call(this, tg, n, f, wd, ht); w.__rbs.push({ asked: n, gave: this.getRenderbufferParameter(this.RENDERBUFFER, this.RENDERBUFFER_SAMPLES), format: f, w: wd, h: ht, duringTheStill: w.__rec }); return r; };
  const o2 = P.blitFramebuffer; P.blitFramebuffer = function (...a) { if (w.__rec) w.__blits++; return o2.apply(this, a); };
  const o3 = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (type, attrs) { const c = o3.call(this, type, attrs); try { if (c && String(type).startsWith("webgl")) w.__ctx.push({ type, asked: attrs ?? null, holds: c.getContextAttributes(), samplesOfTheCanvas: c.getParameter(c.SAMPLES), maxSamples: c.getParameter(c.MAX_SAMPLES), canvas: `${this.width}x${this.height}` }); } catch (e) { w.__ctx.push({ type, error: String(e) }); } return c; };
};
const readOne = async (page) => {
  await page.waitForFunction(() => Boolean(window.vrPoker && window.vrPoker.ready), null, { timeout: 600000 }); await page.evaluate(() => window.vrPoker.ready);
  const back = await page.evaluate((tick) => { const s = window.vrPoker.state().tick; window.vrPoker.step(tick - s); const w = window.vrPoker.state(); return { tick: w.tick, lineId: w.men.Donnie.lineId, mouth: Array.from(w.men.Donnie.mouth) }; }, tick);
  const aim = aimFor(back.mouth).map((v) => Math.round(v * 1e5) / 1e5);
  return await page.evaluate((c) => {
    const w = window; w.vrPoker.setCamera(c.from, c.aim, c.fov); const rend = w.__seen.find((x) => x && x.isWebGLRenderer);
    let undo = () => {}; if (rend) { const o = rend.setRenderTarget; rend.setRenderTarget = function (rt, ...a) { if (w.__rec) { const k = rt ? `a render target ${rt.width}x${rt.height}, its samples field ${rt.samples}` : "the canvas (null)"; w.__rts[k] = (w.__rts[k] || 0) + 1; } return o.call(this, rt, ...a); }; undo = () => { rend.setRenderTarget = o; }; }
    w.__rec = true; w.vrPoker.still("eyes"); w.__rec = false; undo(); const st = w.vrPoker.stats();
    return { tick: c.tick, line: c.lineId, drawCallsOfTheStillByWhatWasBound: w.__draws, multisampleStoresAskedOfGL: w.__rbs, blitsDuringTheStill: w.__blits, contexts: w.__ctx,
      renderTargetsThreeWasSetToDuringTheStill: w.__rts, threeRendererFound: Boolean(rend), threeContextAttributes: rend ? rend.getContextAttributes() : null, pageStats: { calls: st.calls, triangles: st.triangles, samples: st.samples } };
  }, { from, aim, fov, tick: back.tick, lineId: back.lineId });
};
const out = {};
for (const way of ways) for (const tier of ["rough", "film"]) {
  const key = `${way} ${tier}`;
  try {
    if (way === "tool") {
      const { page, close } = await openPage({ width: W, height: H, tier, seed: 2, query: { preset: "night.open", captions: "0" } });
      try { await page.addInitScript(hook); await page.reload({ waitUntil: "domcontentloaded" }); out[key] = await readOne(page); } finally { await close(); }
    } else {
      const require = createRequire(resolve("package.json")); const { chromium } = require("playwright"); const port = 5300 + Math.floor(Math.random() * 400);
      const srv = spawn("npx", ["vite", "--port", String(port), "--strictPort", "--bypass-lock"], { cwd: resolve("."), stdio: "ignore", detached: true });
      const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
      try {
        for (let i = 0; i < 60; i++) { try { await fetch(`http://127.0.0.1:${port}/`); break; } catch { await new Promise((r) => setTimeout(r, 300)); } }
        const ctx = await browser.newContext({ viewport: { width: W, height: H } }); const page = await ctx.newPage(); await page.addInitScript(hook);
        await page.goto(`http://127.0.0.1:${port}/?mode=capture&tier=${tier}&w=${W}&h=${H}&preset=night.open&captions=0&seed=2`, { waitUntil: "domcontentloaded", timeout: 120000 });
        out[key] = await readOne(page); await ctx.close();
      } finally { await browser.close(); try { process.kill(-srv.pid); } catch { /* gone */ } }
    }
  } catch (e) { out[key] = { error: String(e).slice(0, 400) }; }
  writeFileSync(OUT, JSON.stringify(out, null, 1)); console.log(key, JSON.stringify(out[key]).slice(0, 300));
}
