// A print, no build (ruling B5272 (1), bar (L1)): the left cuff's width on the screen over the frames of the take.
// seed 1987, preset hand.whole, eyes; the rough tier's mesh (the cloth's faces are the same on both tiers' cuffs to the
// px: left_cuff_print_01.txt). Drawn small (the numbers are said for 2720 x 1530: the points are read off the draw's own
// camera, not off the px). Per frame, for the cuff band's faces (picture rows v 0.03 to 0.17) that face the eye and lie
// on the screen: the band's width along the arm (px at 2720, median and ninth tenth by screen area), their px, the
// distance from the eye. Nothing is taken off for what lies in front of the cuff.
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { args, formatOf, openPage } from "../../../../../tools/lib/page.mjs";
import { config } from "../../../../../tools/lib/paths.mjs";
const a = args(); const cfg = config();
const format = formatOf(a.flag("format", "680x383"), cfg); const out = resolve(a.flag("out", "/tmp/cuff_frames.json"));
const from = Number(a.flag("from", "0")), to = Number(a.flag("to", "1699")), step = Number(a.flag("step", "10")), ticks = Number(a.flag("ticks", "1700"));
const { page, close } = await openPage({ width: format.width, height: format.height, tier: "rough", seed: 1987, query: { preset: "hand.whole" } });
let code = 0;
try {
  const made = await page.evaluate(async (ticks) => { const t = await window.vrPoker.makeTake({ preset: "hand.whole", seed: 1987, ticks }); await window.vrPoker.loadTake(t.text); const i = window.vrPoker.info ? window.vrPoker.info() : null; return { info: i && JSON.stringify(i).slice(0, 600) }; }, ticks);
  console.log("info: " + made.info);
  await page.evaluate(() => window.vrPoker.still("eyes", 833));
  const hooked = await page.evaluate(() => {
    const lights = window.vrPokerWorld && window.vrPokerWorld.lights; if (!lights || !lights.group) return { error: "no lights on the page" };
    let top = lights.group; while (top.parent) top = top.parent; let n = 0; window.__cw = {};
    top.traverse((o) => {
      const side = o.name === "left_hand" ? "left" : o.name === "right_hand" ? "right" : null; if (!side || !o.isMesh) return;
      const geo = o.geometry, pos = geo.getAttribute("position"), uv = geo.getAttribute("uv"), part = geo.getAttribute("_part"), idx = geo.index; if (!pos || !uv || !part || !idx) return; n++;
      const V = o.position.clone().constructor; const tris = [];
      const vd = (i) => 1 - (uv.getY(i) * 768 - 240) / 512, ud = (i) => (uv.getX(i) * 1280 - 736) / 512;
      for (let t = 0; t + 2 < idx.count; t += 3) { const p = [idx.getX(t), idx.getX(t + 1), idx.getX(t + 2)]; if (!p.every((i) => Math.round(part.getX(i)) === 1)) continue; const vm = (vd(p[0]) + vd(p[1]) + vd(p[2])) / 3; if (vm >= 0.03 && vm < 0.17) tris.push(p); }
      o.onBeforeRender = (renderer, scene, cam) => {
        if (!cam.isPerspectiveCamera) return;
        const W = 2720, H = 1530, e = cam.matrixWorld.elements, eye = new V(e[12], e[13], e[14]); const w = new Map(), s = new Map();
        const pt = (i) => { if (!w.has(i)) { const v = new V().fromBufferAttribute(pos, i); if (o.isSkinnedMesh) o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld); w.set(i, v.clone()); v.project(cam); s.set(i, [(v.x * 0.5 + 0.5) * W, (1 - (v.y * 0.5 + 0.5)) * H, v.z]); } return [w.get(i), s.get(i)]; };
        const rows = []; let area = 0, dist = 0;
        for (const p of tris) {
          const [w0, s0] = pt(p[0]), [w1, s1] = pt(p[1]), [w2, s2] = pt(p[2]);
          const n3 = new V().subVectors(w1, w0).cross(new V().subVectors(w2, w0)); const c = new V().addVectors(w0, w1).add(w2).multiplyScalar(1 / 3); const view = new V().subVectors(eye, c);
          if (n3.dot(view) <= 0) continue;
          if (![s0, s1, s2].every((q) => q[0] >= 0 && q[0] < W && q[1] >= 0 && q[1] < H && q[2] < 1)) continue;
          const e1 = [s1[0] - s0[0], s1[1] - s0[1]], e2 = [s2[0] - s0[0], s2[1] - s0[1]]; const ar = Math.abs(e1[0] * e2[1] - e1[1] * e2[0]) / 2; if (ar < 1e-6) continue;
          const d1 = [ud(p[1]) - ud(p[0]), vd(p[1]) - vd(p[0])], d2 = [ud(p[2]) - ud(p[0]), vd(p[2]) - vd(p[0])]; const det = d1[0] * d2[1] - d1[1] * d2[0]; if (Math.abs(det) < 1e-12) continue;
          // J's second column = d(screen)/dv = (-d2u e1 + d1u e2) / det
          const jx = (-d2[0] * e1[0] + d1[0] * e2[0]) / det, jy = (-d2[0] * e1[1] + d1[0] * e2[1]) / det; rows.push([Math.hypot(jx, jy) * 0.184, ar]); area += ar; dist += view.length() * ar;
        }
        rows.sort((x, y) => x[0] - y[0]); const q = (f) => { let c = 0; for (const r of rows) { c += r[1]; if (c >= f * area) return r[0]; } return 0; };
        window.__cw[side] = { faces: rows.length, of: tris.length, px: area, med: q(0.5), hi: q(0.9), mm: area ? (dist / area) * 1000 : 0 };
      };
    });
    return { n };
  });
  if (hooked.error) throw new Error(hooked.error);
  const got = [];
  for (let f = from; f <= to; f += step) {
    const r = await page.evaluate(async (f) => { window.__cw = {}; await window.vrPoker.still("eyes", f); return window.__cw; }, f);
    got.push({ frame: f, ...r });
  }
  writeFileSync(out, JSON.stringify(got));
  console.log(`frames ${got.length}; meshes hooked ${hooked.n}`);
} catch (e) { console.error(String(e && e.stack ? e.stack : e)); code = 1; } finally { await close(); }
process.exit(code);
