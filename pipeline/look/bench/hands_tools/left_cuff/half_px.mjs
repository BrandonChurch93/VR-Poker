// A print, no build, no bar (ruling B5272 (2)): seed 1987, frame 833, eyes, hand.whole, the tier that draws once (rough),
// drawn again with the eye's picture moved half a px (the camera's own view offset, set on the page alone before the
// draw; no file of the game is touched). Draws: as it stands; the hook set and nothing moved; half a px across; half a
// px down; one whole px across (a null: moved back by one px it must read as the first); nothing moved again.
// Beside them the cloth's faces as the unmoved draw's camera sees them, for the reader's masks: each sleeve's cuff band
// (picture rows v 0.03 to 0.17) and its body next to it (v 0.21 to 0.50).
import { writeFileSync, mkdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { args, formatOf, openPage, pngOf } from "../../../../../tools/lib/page.mjs";
import { config } from "../../../../../tools/lib/paths.mjs";
const a = args(); const cfg = config();
const format = formatOf(a.flag("format", "2720x1530"), cfg); const outDir = resolve(a.flag("out", "/tmp/half_px")); mkdirSync(outDir, { recursive: true });
const { page, close } = await openPage({ width: format.width, height: format.height, tier: "rough", seed: 1987, query: { preset: "hand.whole" } });
let code = 0;
try {
  await page.evaluate(async () => { const t = await window.vrPoker.makeTake({ preset: "hand.whole", seed: 1987, ticks: 1700 }); await window.vrPoker.loadTake(t.text); });
  writeFileSync(join(outDir, "as_it_stands.png"), pngOf(await page.evaluate(() => window.vrPoker.still("eyes", 833))));
  const hooked = await page.evaluate(([W, H]) => {
    const lights = window.vrPokerWorld && window.vrPokerWorld.lights; if (!lights || !lights.group) return { error: "no lights on the page" };
    let top = lights.group; while (top.parent) top = top.parent;
    window.__shift = [0, 0]; window.__seen = { cams: 0, own: 0 }; window.__faces = null; window.__catch = false;
    const before = top.onBeforeRender;
    top.onBeforeRender = function (renderer, scene, cam, ...r) {
      if (cam && cam.isPerspectiveCamera) {
        window.__seen.cams++;
        if (cam.view && cam.view.enabled && !cam.__mine) window.__seen.own++;
        else if (window.__shift[0] || window.__shift[1]) { cam.setViewOffset(W, H, window.__shift[0], window.__shift[1], W, H); cam.__mine = true; }
        else if (cam.__mine) { cam.clearViewOffset(); cam.__mine = false; }
      }
      if (before) before.call(this, renderer, scene, cam, ...r);
    };
    let n = 0;
    top.traverse((o) => {
      const side = o.name === "left_hand" ? "left" : o.name === "right_hand" ? "right" : null; if (!side || !o.isMesh) return;
      const geo = o.geometry, pos = geo.getAttribute("position"), uv = geo.getAttribute("uv"), part = geo.getAttribute("_part"), idx = geo.index; if (!pos || !uv || !part || !idx) return; n++;
      const V = o.position.clone().constructor; const tris = [];
      const vd = (i) => 1 - (uv.getY(i) * 768 - 240) / 512;
      for (let t = 0; t + 2 < idx.count; t += 3) { const p = [idx.getX(t), idx.getX(t + 1), idx.getX(t + 2)]; if (!p.every((i) => Math.round(part.getX(i)) === 1)) continue; const vm = (vd(p[0]) + vd(p[1]) + vd(p[2])) / 3; const reg = vm >= 0.03 && vm < 0.17 ? "cuff" : vm >= 0.21 && vm < 0.50 ? "body" : null; if (reg) tris.push([p, reg]); }
      const was = o.onBeforeRender;
      o.onBeforeRender = function (renderer, scene, cam, ...r) {
        if (window.__catch && cam.isPerspectiveCamera) {
          const e = cam.matrixWorld.elements, eye = new V(e[12], e[13], e[14]); const out = { cuff: [], body: [] }; const w = new Map(), s = new Map();
          const pt = (i) => { if (!w.has(i)) { const v = new V().fromBufferAttribute(pos, i); if (o.isSkinnedMesh) o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld); w.set(i, v.clone()); v.project(cam); s.set(i, [(v.x * 0.5 + 0.5) * W, (1 - (v.y * 0.5 + 0.5)) * H, v.z]); } return [w.get(i), s.get(i)]; };
          for (const [p, reg] of tris) {
            const [w0, s0] = pt(p[0]), [w1, s1] = pt(p[1]), [w2, s2] = pt(p[2]);
            const n3 = new V().subVectors(w1, w0).cross(new V().subVectors(w2, w0)); const c = new V().addVectors(w0, w1).add(w2).multiplyScalar(1 / 3);
            if (n3.dot(new V().subVectors(eye, c)) <= 0 || s0[2] >= 1 || s1[2] >= 1 || s2[2] >= 1) continue;
            out[reg].push([s0[0], s0[1], s1[0], s1[1], s2[0], s2[1]].map((x) => Math.round(x * 100) / 100));
          }
          (window.__faces ??= {})[side] = out;
        }
        if (was) was.call(this, renderer, scene, cam, ...r);
      };
    });
    return { n, isScene: !!top.isScene };
  }, [format.width, format.height]);
  if (hooked.error) throw new Error(hooked.error);
  const draw = async (name, shift, grab) => {
    const url = await page.evaluate(([s, g]) => { window.__shift = s; window.__catch = g; return window.vrPoker.still("eyes", 833); }, [shift, !!grab]);
    writeFileSync(join(outDir, name + ".png"), pngOf(url)); console.log("drawn: " + name);
  };
  await draw("hook_set_nothing_moved", [0, 0], true);
  const faces = await page.evaluate(() => { window.__catch = false; return window.__faces; });
  writeFileSync(join(outDir, "faces.json"), JSON.stringify(faces));
  await draw("half_px_across", [0.5, 0]); await draw("half_px_down", [0, 0.5]); await draw("one_px_across", [1, 0]); await draw("nothing_moved_again", [0, 0]);
  const seen = await page.evaluate(() => window.__seen);
  console.log(`scene ${hooked.isScene}; meshes hooked ${hooked.n}; the eye's camera seen ${seen.cams} times; with a view offset of the page's own ${seen.own}`);
  for (const k of Object.keys(faces || {})) console.log(`  ${k}: cuff band faces ${faces[k].cuff.length}, body faces ${faces[k].body.length}`);
} catch (e) { console.error(String(e && e.stack ? e.stack : e)); code = 1; } finally { await close(); }
process.exit(code);
