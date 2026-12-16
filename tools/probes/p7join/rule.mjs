import { chromium } from "playwright-core";
import { browserArgs } from "../../../tools/lib/browser.mjs";
import { findBrowser } from "../../../tools/lib/paths.mjs";
const browser = await chromium.launch({ executablePath: findBrowser(), headless: true, args: browserArgs });
const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
await page.goto("about:blank");
const r = await page.evaluate(async () => {
  const S = (ctx, w, h) => { ctx.fillStyle = "#c8b890"; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = "#841715"; ctx.lineWidth = Math.max(1.5, w * 0.0024); ctx.beginPath(); ctx.moveTo(w * 0.055, h * 0.746); ctx.lineTo(w * 0.945, h * 0.746); ctx.stroke(); };
  const mk = () => { const c = document.createElement("canvas"); c.width = 512; c.height = 337; return c; };
  const rows = (c) => { const d = c.getContext("2d").getImageData(200, 249, 1, 5).data; const o = []; for (let i = 0; i < 5; i++) o.push([d[i * 4], d[i * 4 + 1], d[i * 4 + 2]].join(",")); return o.join(" | "); };
  const wait = () => new Promise((res) => requestAnimationFrame(() => setTimeout(res, 50)));
  const out = {};
  { const c = mk(); S(c.getContext("2d"), 512, 337); out.once = rows(c); }
  { const c = mk(); const x = c.getContext("2d"); S(x, 512, 337); S(x, 512, 337); out.twiceAtOnce = rows(c); }
  { const c = mk(); const x = c.getContext("2d"); S(x, 512, 337); await wait(); S(x, 512, 337); out.twiceWithAWait = rows(c); }
  { const c = mk(); const x = c.getContext("2d"); S(x, 512, 337); await wait(); out.onceThenWait = rows(c); }
  { // as the game: drawn, handed to WebGL as a texture, drawn again
    const g = document.createElement("canvas"); g.width = 64; g.height = 64; const gl = g.getContext("webgl2");
    const c = mk(); const x = c.getContext("2d"); S(x, 512, 337);
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.finish();
    const c1 = mk(); S(c1.getContext("2d"), 512, 337); out.fresh2 = rows(c1);
    S(x, 512, 337); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.finish();
    out.drawnTexturedDrawn = rows(c);
  }
  return out;
});
for (const [k, v] of Object.entries(r)) console.log(k.padEnd(20), v);
await browser.close();
