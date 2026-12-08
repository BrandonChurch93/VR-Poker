// skinalone.mjs (B3880 (5), lead, Dec 8): "draw the skin alone over a magenta clear at ticks 40, 71, 100 and 125 on rough and count the magenta px inside the
// head's outline". The page is opened as far_frame_j.mjs opens it (tools/lib/page.mjs), with the head file given (--head: a file whose mouth's piece and teeth are
// made to nothing, join_variants.py nopiece). At each tick the page is stepped by its own step and the far frame's camera set; then every mesh, line, point and
// sprite of the scene that holds <man>.built (not of the page's own scene of one quad, which lays the drawn frame onto the canvas: hiding that one gave a frame of
// nothing but the clear, my run of 11:30 AM, void), but the mesh named head under <man>.built, is put on no layer, the scene's background is taken off and the renderer's clear
// colour set: one still with magenta (255,0,255) and one with green (0,255,0). Both are written; skinalone.py counts. Nothing of the men's state is set by hand.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage, pngOf } from "../../tools/lib/page.mjs";
const argv = process.argv.slice(2); const flag = (n, d = null) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const OUT = resolve(flag("out")); const tier = flag("tier", "rough"); const ticks = flag("ticks", "40,71,100,125").split(",").map(Number); const head = resolve(flag("head")); const S0 = argv.includes("--samples0");
const W = 1280, H = 720; const from = [0, 1.25, 0.898]; const at = [640, 400]; const fov = 13.3;
const sub = (a, b) => a.map((v, i) => v - b[i]); const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0); const norm = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const px = (p, aim) => { const f = norm(sub(aim, from)); const r = norm(cross(f, [0, 1, 0])); const u = cross(r, f); const d = sub(p, from); const t = Math.tan((fov * Math.PI) / 360); return [W / 2 + (dot(d, r) / dot(d, f) / t) * (H / 2), H / 2 - (dot(d, u) / dot(d, f) / t) * (H / 2)]; };
const aimFor = (p) => { let aim = p.slice(); for (let i = 0; i < 40; i++) { const f = norm(sub(aim, from)); const r = norm(cross(f, [0, 1, 0])); const u = cross(r, f); const got = px(p, aim); const k = (Math.tan((fov * Math.PI) / 360) * Math.hypot(...sub(p, from))) / (H / 2); aim = aim.map((v, j) => v + r[j] * (got[0] - at[0]) * k - u[j] * (got[1] - at[1]) * k); } return aim; };
mkdirSync(OUT, { recursive: true });
const { page, close } = await openPage({ width: W, height: H, tier, seed: 2, query: { preset: "night.open", captions: "0" } });
try {
  await page.addInitScript((s0) => { window.__seen = []; const t = new EventTarget(); t.addEventListener("observe", (e) => window.__seen.push(e.detail)); window.__THREE_DEVTOOLS__ = t;
    window.__rbs = []; const o = WebGL2RenderingContext.prototype.renderbufferStorageMultisample; WebGL2RenderingContext.prototype.renderbufferStorageMultisample = function (tg, n, f, w, h) { window.__rbs.push(n); return o.call(this, tg, s0 ? 0 : n, f, w, h); }; }, S0);
  let served = 0; await page.route(`**/donnie-head.${tier}.glb*`, (route) => { served++; return route.fulfill({ status: 200, contentType: "model/gltf-binary", body: readFileSync(head) }); });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => Boolean(window.vrPoker && window.vrPoker.ready), null, { timeout: 600000 }); await page.evaluate(() => window.vrPoker.ready);
  const log = { head, served, tier, samplesOff: S0, ticks: [] };
  for (const tick of ticks) {
    const back = await page.evaluate((tick) => { const s = window.vrPoker.state().tick; window.vrPoker.step(tick - s); const w = window.vrPoker.state(); return { tick: w.tick, lineId: w.men.Donnie.lineId, mouth: Array.from(w.men.Donnie.mouth) }; }, tick);
    const aim = aimFor(back.mouth).map((v) => Math.round(v * 1e5) / 1e5);
    const got = await page.evaluate((c) => {
      const w = window; w.vrPoker.setCamera(c.from, c.aim, c.fov); const rend = w.__seen.find((x) => x && x.isWebGLRenderer); const scenes = w.__seen.filter((x) => x && x.isScene);
      let keep = null; let world = null; for (const sc of scenes) sc.traverse((o) => { if (o.name === "donnie.built") o.traverse((s) => { if (s.isMesh && s.name === "head") { keep = s; world = sc; } }); });
      if (!keep || !rend) return { error: `head ${Boolean(keep)} renderer ${Boolean(rend)}` };
      const was = []; let hidden = 0; world.traverse((o) => { if ((o.isMesh || o.isLine || o.isPoints || o.isSprite) && o !== keep) { was.push([o, o.layers.mask]); o.layers.mask = 0; hidden++; } });
      const bg = scenes.map((sc) => sc.background); scenes.forEach((sc) => { sc.background = null; });
      const urls = {}; for (const [n, hex] of [["magenta", 0xff00ff], ["green", 0x00ff00]]) { rend.setClearColor(hex, 1); urls[n] = w.vrPoker.still("eyes"); }
      scenes.forEach((sc, i) => { sc.background = bg[i]; }); was.forEach(([o, m]) => { o.layers.mask = m; });
      return { urls, hidden, scenes: scenes.length, asked: Array.from(new Set(w.__rbs)), headPoints: keep.geometry.attributes.position.count };
    }, { from, aim, fov });
    if (got.error) throw new Error(got.error);
    for (const n of ["magenta", "green"]) writeFileSync(`${OUT}/t${tick}.${n}.png`, pngOf(got.urls[n]));
    log.ticks.push({ ...back, aim, hidden: got.hidden, scenes: got.scenes, multisampleStoresAskedOfGL: got.asked, headPoints: got.headPoints });
    console.log(`tick ${back.tick}, line ${back.lineId}: ${got.hidden} things put on no layer in ${got.scenes} scenes; the page asked GL for ${got.asked.join(" and ") || "no multisample store"}`);
  }
  writeFileSync(`${OUT}/skinalone.json`, JSON.stringify(log, null, 1));
} finally { await close(); }
