#!/usr/bin/env node
// What it saves and what it changes in the picture if the things that lie flat on the felt cast no shadow of their
// own (the lead's ruling B768, item 3). Run from the repository's root:
//   node pipeline/look/bench/table_pack/flat_noshadow.mjs [--out out/work/table_pack/flat_noshadow] [--size 3840x2160] [--shapes "every cap,every matchbook,every card,ranking_card"] [--view room.v1]
// Method. The rough tier's page draws the take's frame from the seat (view room.v1 unless another is asked, preset
// hand.before-draw, frame 33) and the page's own count of draws and triangles is read (`vrPoker.stats().perSample`). Then `castShadow` is
// set false on every shape under the game's "table" whose own name, or whose parent's name under the table, is one
// of those asked; the frame is drawn twice more and the second is counted. Both pictures are written
// (<out>.cast.png, <out>.flat.png) with the shapes and whether each cast a shadow before. Nothing in src/ is
// changed: the switch is thrown on the loaded page. For each shape set, the box of each of its rows is carried to
// the picture by the camera of the drawing (read on the scene's onBeforeRender) and `rowsInPicture` says how many
// of them fall inside it at all: a thing that is not in the picture cannot show there that its shadow has gone
// (its shadow can still fall on a thing that is).
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
const root = process.cwd();
const lib = (f) => import(pathToFileURL(resolve(root, "tools/lib", f)).href);
const { args, openPage, pngOf } = await lib("page.mjs");
const { config } = await lib("paths.mjs");
const a = args();
const cfg = config();
const out = resolve(a.flag("out", "out/work/table_pack/flat_noshadow"));
const [width, height] = a.flag("size", "3840x2160").split("x").map(Number);
const view = a.flag("view", "room.v1");
const names = a.flag("shapes", "every cap,every matchbook,every card,ranking_card").split(",");
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const { page, close } = await openPage({ width, height, tier: "rough", seed: cfg.seed, query: { preset: "hand.before-draw" } });
try {
  const r = await page.evaluate(async ({ seed, names, view }) => {
    const v = window.vrPoker;
    const t = await v.makeTake({ preset: "hand.before-draw", seed });
    await v.loadTake(t.text);
    v.still(view, 33);
    const count = () => { const png = v.still(view, 33); const st = v.stats(); return { png, draws: Math.round(st.perSample.calls), triangles: Math.round(st.perSample.triangles) }; };
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const table = scene.getObjectByName("the game").children.find((c) => c.name === "table");
    let cam = null;
    const was = scene.onBeforeRender;
    scene.onBeforeRender = function (r, sc, camera, ...rest) { was.call(this, r, sc, camera, ...rest); if (camera.isPerspectiveCamera) cam = { P: [...camera.projectionMatrix.elements], V: [...camera.matrixWorldInverse.elements] }; };
    const cast = count();
    scene.onBeforeRender = was;
    const mulV = (A, p) => [0, 1, 2, 3].map((i) => A[i] * p[0] + A[4 + i] * p[1] + A[8 + i] * p[2] + A[12 + i] * p[3]);
    const inPicture = (o) => {
      if (!cam) return null;
      const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox();
      const b = g.boundingBox; let n = 0;
      const rows = o.isInstancedMesh ? o.count : 1;
      for (let r = 0; r < rows; r++) {
        let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, behind = false;
        for (let k = 0; k < 8; k++) {
          let p = [k & 1 ? b.max.x : b.min.x, k & 2 ? b.max.y : b.min.y, k & 4 ? b.max.z : b.min.z, 1];
          if (o.isInstancedMesh) p = mulV(Array.from(o.instanceMatrix.array.slice(r * 16, r * 16 + 16)), p);
          const c = mulV(cam.P, mulV(cam.V, mulV(o.matrixWorld.elements, p)));
          if (c[3] <= 0) { behind = true; continue; }
          x0 = Math.min(x0, c[0] / c[3]); x1 = Math.max(x1, c[0] / c[3]); y0 = Math.min(y0, c[1] / c[3]); y1 = Math.max(y1, c[1] / c[3]);
        }
        if (!behind && x1 > -1 && x0 < 1 && y1 > -1 && y0 < 1) n++;
      }
      return n;
    };
    const set = [];
    table.traverse((o) => {
      if (!o.isMesh) return;
      let top = o; while (top.parent && top.parent !== table) top = top.parent;
      if (!names.includes(o.name) && !names.includes(top.name)) return;
      const g = o.geometry; const n = Math.floor((g.getIndex() ? Math.min(g.getIndex().count, g.drawRange.count) : g.getAttribute("position").count) / 3);
      set.push({ shape: top === o ? o.name : `${top.name}/${o.name}`, rows: o.isInstancedMesh ? o.count : 1, trianglesOfOne: n, castBefore: o.castShadow, visible: o.visible, rowsInPicture: inPicture(o) });
      o.castShadow = false;
    });
    count();
    const flat = count();
    return { cast, flat, set };
  }, { seed: cfg.seed, names, view });
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out + ".cast.png", pngOf(r.cast.png));
  writeFileSync(out + ".flat.png", pngOf(r.flat.png));
  const record = { commit: git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : ""), size: [width, height], view, asked: names, casting: { draws: r.cast.draws, triangles: r.cast.triangles }, notCasting: { draws: r.flat.draws, triangles: r.flat.triangles }, shapesSet: r.set };
  writeFileSync(out + ".json", JSON.stringify(record, null, 1) + "\n");
  console.log(JSON.stringify(record));
} finally {
  await close();
}
