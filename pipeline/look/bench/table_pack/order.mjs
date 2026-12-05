#!/usr/bin/env node
// The order the table's see-through shapes are drawn in, read from the page as it stands (the lead's ruling B681,
// item 4, Dec 5, 2026). Run from the repository's root:
//   node pipeline/look/bench/table_pack/order.mjs [--out out/work/table_pack/order.json]
// Method: the rough tier's page draws the take's frame from the seat (view room.v1, preset hand.before-draw,
// frame 33), as drawlines.mjs does. Every see-through mesh under the game's "table" gets a note taken each time
// the renderer is about to draw it (three's onBeforeRender, the mesh's own one still called): its name, its
// renderOrder and the side its material has at that moment (three draws a two-sided see-through shape twice, back
// then front, unless forceSinglePass). The frame is then drawn once more and the notes are written in the order
// they were taken, with each mesh's flags. Nothing is cut or changed by it.
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
const root = process.cwd();
const lib = (f) => import(pathToFileURL(resolve(root, "tools/lib", f)).href);
const { args, openPage } = await lib("page.mjs");
const { config } = await lib("paths.mjs");
const a = args();
const cfg = config();
const outFile = resolve(a.flag("out", "out/work/table_pack/order.json"));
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
    const SIDE = ["front", "back", "both"];
    const meshes = [];
    const notes = [];
    const walk = (o, path, seen) => {
      const here = seen && o.visible;
      const p = [...path, o.name || `(${o.type})`];
      const mats = [o.material].flat().filter(Boolean);
      if (here && o.isMesh && mats.some((m) => m.transparent)) {
        const name = p.slice(1).join("/");
        meshes.push({ name, renderOrder: o.renderOrder, instances: o.isInstancedMesh ? o.count : null, castShadow: !!o.castShadow,
          materials: mats.map((m) => ({ name: m.name, type: m.type, transparent: m.transparent, depthWrite: m.depthWrite, depthTest: m.depthTest, side: SIDE[m.side], forceSinglePass: m.forceSinglePass, opacity: m.opacity, hasMap: !!m.map })) });
        const own = o.onBeforeRender;
        o.onBeforeRender = function (renderer, s, camera, geometry, material, group) {
          notes.push({ name, renderOrder: o.renderOrder, side: SIDE[material.side], material: material.name });
          return own.call(this, renderer, s, camera, geometry, material, group);
        };
      }
      for (const c of o.children) walk(c, p, here);
    };
    walk(table, [], true);
    notes.length = 0;
    v.still("room.v1", 33);
    return { meshes, drawn: notes.slice() };
  }, { seed: cfg.seed });
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, JSON.stringify(out, null, 1) + "\n");
  console.log(`${out.meshes.length} see-through meshes under the table; ${out.drawn.length} drawings of them in the frame:`);
  out.drawn.forEach((n, i) => console.log(`${String(i + 1).padStart(3)}  order ${n.renderOrder}  ${n.side.padEnd(5)}  ${n.name}`));
} finally {
  await close();
}
