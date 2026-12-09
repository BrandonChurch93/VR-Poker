#!/usr/bin/env node
// node cuff_px.mjs --tier film|rough --format 2720x1530 --out file.json   (cwd: the repo)
// A print, no build: for the cloth of both cuffs as the page DRAWS it at seed 1987, frame 833 from the seat's eyes
// (the camera is taken from the draw itself, by the mesh's onBeforeRender): each triangle's three points on the screen (px),
// its three places in the cloth's picture (uv), and whether it faces the eye. Numbers alone; nothing of the page is changed.
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { args, formatOf, openPage } from "../../../../../tools/lib/page.mjs";
import { config } from "../../../../../tools/lib/paths.mjs";
const a = args(); const cfg = config();
const tier = a.flag("tier", "film"); const format = formatOf(a.flag("format", "2720x1530"), cfg);
const out = resolve(a.flag("out", "/tmp/cuff_px.json"));
const { page, close, consoleLines } = await openPage({ width: format.width, height: format.height, tier, seed: 1987, query: { preset: "hand.whole" } });
let code = 0;
try {
  await page.evaluate(async () => { const t = await window.vrPoker.makeTake({ preset: "hand.whole", seed: 1987, ticks: 1700 }); await window.vrPoker.loadTake(t.text); });
  // a first draw brings the scene to the frame and lets us find the meshes; the hook is set, then the frame is drawn again
  await page.evaluate(() => window.vrPoker.still("eyes", 833));
  const hooked = await page.evaluate(() => {
    const lights = window.vrPokerWorld && window.vrPokerWorld.lights;
    if (!lights || !lights.group) return { error: "the room's live lights are not on the page" };
    let top = lights.group; while (top.parent) top = top.parent;
    const under = (o, name) => { for (let n = o; n; n = n.parent) if (n.name === name) return true; return false; };
    window.__cuffPx = {}; const names = [];
    top.traverse((o) => {
      if (!o.isMesh) return;
      const side = under(o, "hands.built.left") ? "left" : under(o, "hands.built.right") ? "right" : null;
      if (!side || /shadow/i.test(o.name)) return;
      const geo = o.geometry, pos = geo.getAttribute("position"), uv = geo.getAttribute("uv"), part = geo.getAttribute("_part"), idx = geo.index;
      if (!pos || !uv || !idx) return;
      const cloth = (i) => (part ? Math.round(part.getX(i)) === 1 : /cuff|sleeve|denim/i.test(o.name) && !/watch|button/i.test(o.name));
      let any = false; for (let i = 0; i < pos.count && !any; i++) any = cloth(i);
      names.push(`${side}:${o.name}:${pos.count}:${part ? "part" : "name"}:${any}:${o.material && o.material.map ? o.material.map.image.width + "x" + o.material.map.image.height : "nomap"}`);
      if (!any) return;
      const V = o.position.clone().constructor;
      o.onBeforeRender = (renderer, scene, cam) => {
        if (!cam.isPerspectiveCamera) return;
        const v = new V(), tris = [];
        const sx = [], sy = [], sz = [], us = [], vs = [], w = [];
        const at = new Map(); const ids = [];
        for (let i = 0; i < pos.count; i++) if (cloth(i)) { at.set(i, ids.length); ids.push(i); }
        for (const i of ids) {
          v.fromBufferAttribute(pos, i); if (o.isSkinnedMesh) o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld);
          w.push(v.x, v.y, v.z); v.project(cam); sx.push(v.x); sy.push(v.y); sz.push(v.z); us.push(uv.getX(i)); vs.push(uv.getY(i));
        }
        for (let t = 0; t + 2 < idx.count; t += 3) { const p = [idx.getX(t), idx.getX(t + 1), idx.getX(t + 2)]; if (p.every((i) => at.has(i))) tris.push(at.get(p[0]), at.get(p[1]), at.get(p[2])); }
        const e = cam.matrixWorld.elements;
        (window.__cuffPx[side] ??= []).push({ mesh: o.name, fov: cam.fov, aspect: cam.aspect, eye: [e[12], e[13], e[14]], sx, sy, sz, us, vs, w, tris,
          map: o.material && o.material.map ? [o.material.map.image.width, o.material.map.image.height, o.material.map.flipY] : null });
      };
    });
    return { names };
  });
  if (hooked.error) throw new Error(hooked.error);
  await page.evaluate(() => { window.__cuffPx = {}; return window.vrPoker.still("eyes", 833); });
  const got = await page.evaluate(() => { const g = window.__cuffPx; const o = {}; for (const k of Object.keys(g)) o[k] = g[k].map((d) => ({ ...d })); return o; });
  writeFileSync(out, JSON.stringify({ tier, width: format.width, height: format.height, names: hooked.names, got }));
  for (const k of Object.keys(got)) console.log(`${tier} ${k}: ${got[k].length} draws caught; ` + got[k].map((d) => `${d.mesh} ${d.sx.length} points ${d.tris.length / 3} triangles fov ${d.fov.toFixed(2)} aspect ${d.aspect.toFixed(3)}`).join(" | "));
  console.log(hooked.names.join("\n"));
} catch (e) { code = 1; console.error("failed: " + e.message); for (const l of consoleLines.slice(-10)) console.error("  page " + l); } finally { await close(); }
process.exit(code);
