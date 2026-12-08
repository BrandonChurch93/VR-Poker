// film16.mjs (B3880 (5), lead, Dec 8): "read what film adds over its 16 samples". The page is opened as far_frame_j.mjs opens it, tier film, with each head file of
// --heads name=file in turn (the two flat-colour files of the row: with the piece and without). At the tick, with the far frame's camera, one still("eyes") is drawn;
// three's renderer.render is wrapped for that still, and after each draw made with a perspective camera (one of the still's samples) the box --box x0,y0,x1,y1 is read
// back from the framebuffer then bound (gl.readPixels RGBA FLOAT, before the samples are laid together and before the grade), with the camera's own offsets of that
// sample (projection elements 8 and 9, the eye's place). Written: <out>/<name>.samples.json. film16.py counts. Changes nothing of the page's state by hand.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage, pngOf } from "../../tools/lib/page.mjs";
const argv = process.argv.slice(2); const flag = (n, d = null) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const OUT = resolve(flag("out")); const tier = flag("tier", "film"); const tick = Number(flag("tick", "125")); const HEADS = flag("heads").split(",").map((k) => k.split("=")); const box = flag("box", "380,340,660,390").split(",").map(Number);
const W = 1280, H = 720; const from = [0, 1.25, 0.898]; const at = [640, 400]; const fov = 13.3;
const sub = (a, b) => a.map((v, i) => v - b[i]); const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0); const norm = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const px = (p, aim) => { const f = norm(sub(aim, from)); const r = norm(cross(f, [0, 1, 0])); const u = cross(r, f); const d = sub(p, from); const t = Math.tan((fov * Math.PI) / 360); return [W / 2 + (dot(d, r) / dot(d, f) / t) * (H / 2), H / 2 - (dot(d, u) / dot(d, f) / t) * (H / 2)]; };
const aimFor = (p) => { let aim = p.slice(); for (let i = 0; i < 40; i++) { const f = norm(sub(aim, from)); const r = norm(cross(f, [0, 1, 0])); const u = cross(r, f); const got = px(p, aim); const k = (Math.tan((fov * Math.PI) / 360) * Math.hypot(...sub(p, from))) / (H / 2); aim = aim.map((v, j) => v + r[j] * (got[0] - at[0]) * k - u[j] * (got[1] - at[1]) * k); } return aim; };
mkdirSync(OUT, { recursive: true });
const { page, close } = await openPage({ width: W, height: H, tier, seed: 2, query: { preset: "night.open", captions: "0" } });
try {
  await page.addInitScript(() => { window.__seen = []; const t = new EventTarget(); t.addEventListener("observe", (e) => window.__seen.push(e.detail)); window.__THREE_DEVTOOLS__ = t; });
  const pat = `**/donnie-head.${tier}.glb*`;
  for (const [name, file] of HEADS) {
    const body = readFileSync(resolve(file)); let served = 0; await page.unroute(pat).catch(() => {});
    await page.route(pat, (route) => { served++; return route.fulfill({ status: 200, contentType: "model/gltf-binary", body }); });
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => Boolean(window.vrPoker && window.vrPoker.ready), null, { timeout: 600000 }); await page.evaluate(() => window.vrPoker.ready);
    const back = await page.evaluate((tick) => { const s = window.vrPoker.state().tick; window.vrPoker.step(tick - s); const w = window.vrPoker.state(); return { tick: w.tick, lineId: w.men.Donnie.lineId, mouth: Array.from(w.men.Donnie.mouth) }; }, tick);
    const aim = aimFor(back.mouth).map((v) => Math.round(v * 1e5) / 1e5);
    const got = await page.evaluate((c) => {
      const w = window; w.vrPoker.setCamera(c.from, c.aim, c.fov); const rend = w.__seen.find((x) => x && x.isWebGLRenderer); if (!rend) return { error: "no renderer" };
      const gl = rend.getContext(); const [x0, y0, x1, y1] = c.box; const bw = x1 - x0 + 1, bh = y1 - y0 + 1; const samples = []; const o = rend.render;
      const b64 = (arr) => { const u = new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength); let t = ""; for (let i = 0; i < u.length; i += 0x8000) t += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(t); };
      rend.render = function (scene, camera) {
        const r = o.call(this, scene, camera);
        if (camera && camera.isPerspectiveCamera) {
          const buf = new Float32Array(bw * bh * 4); const fb = gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING); gl.readPixels(x0, c.H - 1 - y1, bw, bh, gl.RGBA, gl.FLOAT, buf); const err = gl.getError();
          const head = []; scene.traverse((s) => { if (s.isMesh && s.name === "head" && s.morphTargetDictionary) head.push(Object.fromEntries(Object.entries(s.morphTargetDictionary).map(([k, i]) => [k, s.morphTargetInfluences[i]]).filter(([, v]) => v !== 0))); });
          samples.push({ glError: err, boundAFramebuffer: Boolean(fb), glSamples: gl.getParameter(gl.SAMPLES), e8: camera.projectionMatrix.elements[8], e9: camera.projectionMatrix.elements[9], eye: camera.position.toArray(), headShapes: head[0] ?? null, box: b64(buf) });
        }
        return r;
      };
      const url = w.vrPoker.still("eyes"); rend.render = o; const st = w.vrPoker.stats();
      return { url, samples, pageStatsSamples: st.samples };
    }, { from, aim, fov, box, H });
    if (got.error) throw new Error(got.error);
    writeFileSync(`${OUT}/${name}.png`, pngOf(got.url)); writeFileSync(`${OUT}/${name}.samples.json`, JSON.stringify({ name, file, served, tick: back.tick, line: back.lineId, eye: from, aim, fov, W, H, box, pageStatsSamples: got.pageStatsSamples, samples: got.samples }));
    console.log(`${name}: served ${served}, tick ${back.tick}, line ${back.lineId}, draws with a perspective camera ${got.samples.length}, gl errors ${got.samples.filter((s) => s.glError).length}, the page's stats().samples ${got.pageStatsSamples}`);
  }
} finally { await close(); }
