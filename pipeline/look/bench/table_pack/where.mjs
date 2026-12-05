#!/usr/bin/env node
// Where each of the table's things lies in the seat's picture (the lead's ruling B681, item 3: "say what is left and
// where"). Run from the repository's root:
//   node pipeline/look/bench/table_pack/where.mjs [--out out/work/table_pack/where.json]
// Method: the rough tier's page draws the take's frame from the seat (view room.v1, preset hand.before-draw, frame 33)
// as order.mjs does; the camera is taken from the renderer as it draws; for every visible mesh under the game's
// "table" (each instance of an instanced one) the eight corners of its shape's box are carried to the picture and
// the box that holds them is written, in parts of the picture's width and height (0..1, x to the right, y down).
// It is a box, not an outline: a pixel is counted to the smallest box that holds it (diff_where.py).
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
const root = process.cwd();
const lib = (f) => import(pathToFileURL(resolve(root, "tools/lib", f)).href);
const { args, openPage } = await lib("page.mjs");
const { config } = await lib("paths.mjs");
const a = args();
const cfg = config();
const outFile = resolve(a.flag("out", "out/work/table_pack/where.json"));
const { page, close } = await openPage({ width: 1280, height: 720, tier: "rough", seed: cfg.seed, query: { preset: "hand.before-draw" } });
try {
  const out = await page.evaluate(async ({ seed }) => {
    const v = window.vrPoker;
    const t = await v.makeTake({ preset: "hand.before-draw", seed });
    await v.loadTake(t.text);
    v.still("room.v1", 33);
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const table = scene.getObjectByName("the game").children.find((c) => c.name === "table");
    let cam = null;
    const meshes = [];
    const walk = (o, path, seen) => {
      const here = seen && o.visible;
      const p = [...path, o.name || `(${o.type})`];
      if (here && o.isMesh) {
        meshes.push({ o, name: p.slice(1).join("/") });
        if (!cam) { const own = o.onBeforeRender; o.onBeforeRender = function (r, s, camera, ...rest) { if (camera.isPerspectiveCamera && !cam) cam = { view: [...camera.matrixWorldInverse.elements], proj: [...camera.projectionMatrix.elements] }; return own.call(this, r, s, camera, ...rest); }; }
      }
      for (const c of o.children) walk(c, p, here);
    };
    walk(table, [], true);
    v.still("room.v1", 33);
    if (!cam) throw new Error("no camera seen");
    const mul = (m, p) => [0, 1, 2, 3].map((r) => m[r] * p[0] + m[4 + r] * p[1] + m[8 + r] * p[2] + m[12 + r] * p[3]);
    const boxes = [];
    for (const { o, name } of meshes) {
      const g = o.geometry;
      if (!g.boundingBox) g.computeBoundingBox();
      const b = g.boundingBox;
      const n = o.isInstancedMesh ? o.count : 1;
      for (let k = 0; k < n; k++) {
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, behind = false;
        for (let c = 0; c < 8; c++) {
          let p = [c & 1 ? b.max.x : b.min.x, c & 2 ? b.max.y : b.min.y, c & 4 ? b.max.z : b.min.z, 1];
          if (o.isInstancedMesh) p = mul(Array.from(o.instanceMatrix.array.slice(k * 16, k * 16 + 16)), p);
          p = mul(cam.proj, mul(cam.view, mul(o.matrixWorld.elements, p)));
          if (p[3] <= 0) { behind = true; continue; }
          const x = (p[0] / p[3]) * 0.5 + 0.5, y = 0.5 - (p[1] / p[3]) * 0.5;
          x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        }
        if (!behind && x1 > 0 && x0 < 1 && y1 > 0 && y0 < 1) boxes.push({ name: n > 1 ? `${name} #${k}` : name, box: [x0, y0, x1, y1].map((x) => +x.toFixed(5)) });
      }
    }
    return { boxes };
  }, { seed: cfg.seed });
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, JSON.stringify(out, null, 1) + "\n");
  console.log(`${out.boxes.length} boxes written to ${outFile}`);
} finally {
  await close();
}
