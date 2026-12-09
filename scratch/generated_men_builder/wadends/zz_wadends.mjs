// PROBE (the lead's B5227 (5)): is the wad drawn alike at its two ends? Vince's ante wad (stack.Vince.14) at rest
// (seed 2, rough, tick 3,600): a still as it is, the same still again (the null count), and a still with the wad's
// own instances turned by 180 degrees about the wad's own upright (the shortest side of its box) through the
// middle of its box; from the pot's side (the strip's eye, aimed at the wad) and from the seat. The px that differ.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { args, openPage, pngOf } from "../../../../tools/lib/page.mjs";

const a = args();
const seed = Number(a.flag("seed", "2"));
const tier = a.flag("tier", "rough");
const tick = Number(a.flag("tick", "3600"));
const id = a.flag("id", "stack.Vince.14");
const outDir = a.flag("out", "/tmp/gen/wr/wadends");
mkdirSync(outDir, { recursive: true });
const { page, close } = await openPage({ width: 1280, height: 720, tier, seed, query: { preset: "night.first" } });
let code = 0;
try {
  const got = await page.evaluate(async ({ seed, tick, id }) => {
    const v = window.vrPoker;
    v.reset(seed, "night.first");
    await v.ready;
    v.setAutoplay(true);
    v.setCaptions(false);
    let at = v.state().tick;
    while (at < tick) { const n = Math.min(500, tick - at); v.step(n); at += n; }
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const V3 = scene.position.constructor;
    const M4 = scene.matrixWorld.constructor;
    v.setCamera(null);
    v.still("room.v1");
    // The wad's instances.
    const found = [];
    scene.traverse((o) => {
      if (!o.isInstancedMesh || !Array.isArray(o.userData.rows)) return;
      o.userData.rows.forEach((r, i) => { if (r === id && i < o.count) found.push({ mesh: o, row: i }); });
    });
    const m = new M4(), t = new M4(), wrote = new Map();
    const about = found.map(({ mesh, row }) => {
      mesh.geometry.computeBoundingBox();
      const b = mesh.geometry.boundingBox;
      const size = b.getSize(new V3()).toArray();
      const mid = b.getCenter(new V3());
      const up = size.indexOf(Math.min(...size));
      mesh.getMatrixAt(row, m);
      const world = mid.clone().applyMatrix4(m).applyMatrix4(mesh.matrixWorld);
      const e = m.elements;
      const upWorld = [e[up * 4], e[up * 4 + 1], e[up * 4 + 2]];
      const n = Math.hypot(...upWorld);
      return { name: mesh.name, parent: mesh.parent?.name ?? null, row, count: mesh.count, boxMm: size.map((x) => +(x * 1000).toFixed(2)), midLocalMm: mid.toArray().map((x) => +(x * 1000).toFixed(2)), upAxis: "xyz"[up], upInWorld: upWorld.map((x) => +(x / n).toFixed(4)), midWorldMm: world.toArray().map((x) => +(x * 1000).toFixed(2)), meshWorld: mesh.matrixWorld.elements.map((x) => +x.toFixed(4)), material: Array.isArray(mesh.material) ? mesh.material.map((q) => q.name) : mesh.material?.name ?? null };
    });
    let turned = false;
    const turn = () => {
      if (!turned) return;
      for (const { mesh, row } of found) {
        const key = `${mesh.uuid}|${row}`;
        mesh.getMatrixAt(row, m);
        const last = wrote.get(key);
        if (last && last.every((x, i) => x === m.elements[i])) continue;
        const b = mesh.geometry.boundingBox, mid = b.getCenter(new V3()), size = b.getSize(new V3()).toArray();
        const up = size.indexOf(Math.min(...size));
        // m' = m * T(mid) * R(up, 180) * T(-mid): the box keeps its place, its two ends change places.
        const d = [-1, -1, -1]; d[up] = 1;
        t.makeScale(d[0], d[1], d[2]);
        t.setPosition(mid.x - d[0] * mid.x, mid.y - d[1] * mid.y, mid.z - d[2] * mid.z);
        m.multiply(t);
        mesh.setMatrixAt(row, m);
        mesh.instanceMatrix.needsUpdate = true;
        wrote.set(key, Array.from(m.elements));
      }
    };
    const was = scene.onBeforeRender;
    scene.onBeforeRender = (...x) => { turn(); return was.apply(scene, x); };
    const data = (png) => new Promise((res, rej) => { const im = new Image(); im.onload = () => { const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0); res(g.getImageData(0, 0, im.width, im.height)); }; im.onerror = rej; im.src = png; });
    const differ = (A, B) => {
      let n = 0, n8 = 0, n32 = 0, most = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
      for (let p = 0; p < A.data.length; p += 4) {
        const d = Math.max(Math.abs(A.data[p] - B.data[p]), Math.abs(A.data[p + 1] - B.data[p + 1]), Math.abs(A.data[p + 2] - B.data[p + 2]));
        if (d > 0) { n++; if (d > 8) n8++; if (d > 32) n32++; if (d > most) most = d; const x = (p / 4) % A.width, y = Math.floor(p / 4 / A.width); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      }
      return { px: A.width * A.height, differ: n, over8: n8, over32: n32, most, box: n ? [x0, y0, x1, y1] : null };
    };
    const wad = about[0]?.midWorldMm.map((x) => x / 1000) ?? [-0.0153, 0.749, 0.0095];
    const views = [
      { name: "pot's side close (the strip's eye, aimed at the wad, fov 14)", cam: [[0.2, 1.17, -0.02], wad, 14] },
      { name: "pot's side, the strip's aim (fov 50)", cam: [[0.2, 1.17, -0.02], [-0.209, 0.731, -0.005], 50] },
      { name: "the seat", cam: null },
    ];
    const out = [];
    for (const w of views) {
      const shot = () => { if (w.cam) v.setCamera(w.cam[0], w.cam[1], w.cam[2]); else v.setCamera(null); return v.still("room.v1"); };
      turned = false;
      const p0 = shot(), p1 = shot();
      turned = true;
      const p2 = shot(), p3 = shot();
      turned = false;
      const p4 = shot();
      const [d0, d1, d2, d3, d4] = await Promise.all([p0, p1, p2, p3, p4].map(data));
      out.push({ name: w.name, again: differ(d0, d1), turned: differ(d0, d2), turnedAgain: differ(d2, d3), back: differ(d0, d4), stills: [p0, p2] });
    }
    scene.onBeforeRender = was;
    v.setCamera(null);
    return { tick: at, id, instances: about, wroteKeys: wrote.size, views: out };
  }, { seed, tick, id });
  for (const [i, w] of got.views.entries()) { writeFileSync(join(outDir, `view${i}.asis.png`), pngOf(w.stills[0])); writeFileSync(join(outDir, `view${i}.turned.png`), pngOf(w.stills[1])); delete w.stills; }
  writeFileSync(join(outDir, `wadends.${tier}.json`), JSON.stringify({ seed, tier, ...got }, null, 1) + "\n");
  console.log(JSON.stringify({ seed, tier, ...got }));
} catch (e) { console.error(e); code = 1; } finally { await close(); }
process.exit(code);
