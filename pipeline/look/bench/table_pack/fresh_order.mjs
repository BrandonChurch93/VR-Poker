// B1112 (2), the cause: is the fresh page's unsteadiness the ORDER in which solid shapes are drawn? three sorts the
// solid shapes of a frame by renderOrder, then by the material's id, then by depth, then by the shape's id; the ids
// are handed out as things are made, and the files of a page do not always arrive in the same order.
// Opens --pages fresh pages one after another on one frozen site. On each: the list of the solid shapes' materials
// in the order of their ids (its sha256 says whether two pages made their materials in the same order), then the
// take's frame from each view in these states (--states):
//   stands  as the page stands
//   before  shape --a asked to draw before shape --b (a.renderOrder = -1)
//   after   shape --a asked to draw after it (a.renderOrder = 1)
//   pinned  every solid shape given a renderOrder that is its place in the list of the shapes' paths by name, so
//           the order no longer hangs on any id (the picture is then not the game's picture; it is only read for
//           whether it is the same bytes on every page)
//   sorted  the renderer given the sort the lead named in B1246 (1) for its solid shapes: group order, render order,
//           the material's NAME, three's own material variant, depth, then the shape's name; never an id. The
//           renderer is not handed to the page, so it is caught from the scene's onBeforeRender on one drawing.
//           Pairs the sort could not tell apart (same names, same depth, two shapes) are counted and named.
// After each drawing the page's own count of draws and triangles is read (vrPoker.stats()) and the wall time of
// the still. Every state is undone before the next. The sha256 of each drawing is printed and each new picture kept once.
// A reading: nothing is cut or changed in the game.
//   node <this> [--tier rough] [--size 3840x2160] [--preset hand.before-draw] [--frame 33] [--views room.v1,room.v2,room.v3]
//        [--pages 3] [--states stands,pinned] [--a tablethe-line] [--b tablefelt] --out dir
import { resolve, join } from "node:path";
import { writeFileSync, mkdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
const root = process.cwd();
const lib = (f) => import(pathToFileURL(resolve(root, "tools/lib", f)).href);
const { args, openPage } = await lib("page.mjs");
const { config } = await lib("paths.mjs");
const a = args();
const cfg = config();
const tier = a.flag("tier", "rough");
const [width, height] = a.flag("size", "3840x2160").split("x").map(Number);
const preset = a.flag("preset", "hand.before-draw");
const frame = Number(a.flag("frame", "33"));
const views = a.flag("views", "room.v1,room.v2,room.v3").split(",").filter(Boolean);
const pages = Number(a.flag("pages", "3"));
const states = a.flag("states", "stands,pinned").split(",").filter(Boolean);
const nameA = a.flag("a", "tablethe-line");
const nameB = a.flag("b", "tablefelt");
const out = resolve(a.flag("out", "out/work/fresh/order"));
mkdirSync(out, { recursive: true });
const sha = (b) => createHash("sha256").update(b).digest("hex");
const rows = [];
const lists = [];
for (let p = 1; p <= pages; p++) {
  const { page, close } = await openPage({ width, height, tier, seed: cfg.seed, query: { preset } });
  try {
    const got = await page.evaluate(async ({ seed, preset, nameA, nameB }) => {
      const v = window.vrPoker;
      const t = await v.makeTake({ preset, seed });
      await v.loadTake(t.text);
      let scene = window.vrPokerWorld.lights.group;
      while (scene.parent) scene = scene.parent;
      const solid = [];
      const walk = (o, path) => {
        if (!o.visible) return;
        const here = path + "/" + (o.name || o.type);
        if (o.isMesh || o.isLine || o.isPoints) {
          const ms = Array.isArray(o.material) ? o.material : [o.material];
          if (ms.every((m) => m && !m.transparent && !(m.transmission > 0))) solid.push({ o, path: here, id: o.id, materials: ms.map((m) => ({ name: m.name || m.type, id: m.id })) });
        }
        o.children.forEach((c, i) => walk(c, here + "#" + i));
      };
      walk(scene, "");
      const byPath = solid.slice().sort((x, y) => (x.path < y.path ? -1 : x.path > y.path ? 1 : 0));
      window.__fo = { scene, a: scene.getObjectByName(nameA), solid: byPath.map((s) => s.o), was: byPath.map((s) => s.o.renderOrder), renderer: null, ties: new Map() };
      window.__fo.sort = (x, y) => {
        if (x.groupOrder !== y.groupOrder) return x.groupOrder - y.groupOrder;
        if (x.renderOrder !== y.renderOrder) return x.renderOrder - y.renderOrder;
        const mx = x.material.name, my = y.material.name;
        if (mx !== my) return mx < my ? -1 : 1;
        if (x.materialVariant !== y.materialVariant) return x.materialVariant - y.materialVariant;
        if (x.z !== y.z) return x.z - y.z;
        const nx = x.object.name, ny = y.object.name;
        if (nx !== ny) return nx < ny ? -1 : 1;
        if (x.object !== y.object) { const k = `${mx || "(no name)"} | ${nx || "(no name)"}`; window.__fo.ties.set(k, (window.__fo.ties.get(k) || 0) + 1); }
        return 0;
      };
      window.__fo.traversal = solid.map((s) => s.path);
      const mats = new Map();
      for (const s of solid) for (const m of s.materials) mats.set(m.id, m.name);
      const one = (n) => { const s = solid.find((s) => s.o.name === n); return s ? { id: s.id, materialId: s.materials[0].id, material: s.materials[0].name } : null; };
      return {
        solidShapes: solid.length,
        materialsById: [...mats.entries()].sort((x, y) => x[0] - y[0]).map(([id, name]) => name),
        shapesById: solid.slice().sort((x, y) => x.id - y.id).map((s) => s.path),
        traversal: solid.map((s) => s.path),
        a: one(nameA), b: one(nameB),
      };
    }, { seed: cfg.seed, preset, nameA, nameB });
    const list = { page: p, solidShapes: got.solidShapes, materials: got.materialsById.length, materialsOrderSha: sha(JSON.stringify(got.materialsById)).slice(0, 16), shapesOrderSha: sha(JSON.stringify(got.shapesById)).slice(0, 16), treeOrderSha: sha(JSON.stringify(got.traversal)).slice(0, 16), a: got.a, b: got.b };
    lists.push({ ...list, materialsById: got.materialsById });
    console.log(JSON.stringify(list));
    for (const state of states) {
      for (const view of views) {
        const got = await page.evaluate(({ view, frame, state }) => {
          const f = window.__fo;
          if (state === "sorted") {
            if (!f.renderer) {
              const was = f.scene.onBeforeRender;
              f.scene.onBeforeRender = function (r) { f.renderer = r; return was.apply(this, arguments); };
              window.vrPoker.still(view, frame);
              f.scene.onBeforeRender = was;
            }
            f.ties.clear();
            f.renderer.setOpaqueSort(f.sort);
          }
          const t0 = performance.now();
          if (state === "before") f.a.renderOrder = -1;
          if (state === "after") f.a.renderOrder = 1;
          if (state === "pinned") f.solid.forEach((o, i) => { o.renderOrder = i - f.solid.length; });
          const url = window.vrPoker.still(view, frame);
          const ms = Math.round(performance.now() - t0);
          const st = window.vrPoker.stats();
          f.solid.forEach((o, i) => { o.renderOrder = f.was[i]; });
          if (f.renderer) f.renderer.setOpaqueSort(null);
          return { url, ms, calls: st.calls, triangles: st.triangles, samples: st.samples, ties: state === "sorted" ? [...f.ties.entries()] : undefined };
        }, { view, frame, state });
        const url = got.url;
        const png = Buffer.from(url.slice(url.indexOf(",") + 1), "base64");
        const sum = sha(png);
        const file = join(out, `${view}.${sum.slice(0, 12)}.png`);
        if (!existsSync(file)) writeFileSync(file, png);
        rows.push({ page: p, state, view, sha256: sum, ms: got.ms, calls: got.calls, triangles: got.triangles, samples: got.samples, ties: got.ties });
        console.log(JSON.stringify(rows[rows.length - 1]));
        writeFileSync(join(out, "order.json"), JSON.stringify({ tier, width, height, preset, frame, lists, rows }, null, 1));
      }
    }
  } finally { await close(); }
}
