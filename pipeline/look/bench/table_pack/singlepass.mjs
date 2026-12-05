#!/usr/bin/env node
// What the table's see-through, double-sided materials cost in draws, and what one pass in place of two changes in
// the picture (the lead's ruling B727, item 2b). Run from the repository's root:
//   node pipeline/look/bench/table_pack/singlepass.mjs [--out out/work/table_pack/singlepass] [--only <material,material>] [--size 3840x2160]
// --only (B759, item 1: "the ashtray's glass alone in a single pass"): the switch is thrown on the materials named
// and on no other. --size: the picture's size (1280x720 unless said).
// Method. The rough tier's page draws the take's frame from the seat (view room.v1, preset hand.before-draw, frame
// 33) and the page's own count of draws is read (`vrPoker.stats().perSample.calls`, as drawlines.mjs reads it). Then
// every material under the game's "table" that is see-through and double-sided has three.js's `forceSinglePass` set
// (three.js draws such a material twice, back faces then front faces, unless it is set), the frame is drawn again
// and counted again. Both pictures are written (<out>.two.png, <out>.one.png) with the materials' names. Nothing in
// src/ is changed: the switch is thrown on the loaded page.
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
const out = resolve(a.flag("out", "out/work/table_pack/singlepass"));
const only = a.flag("only", "").split(",").filter(Boolean);
const [width, height] = a.flag("size", "1280x720").split("x").map(Number);
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const { page, close } = await openPage({ width, height, tier: "rough", seed: cfg.seed, query: { preset: "hand.before-draw" } });
try {
  const r = await page.evaluate(async ({ seed, only }) => {
    const v = window.vrPoker;
    const t = await v.makeTake({ preset: "hand.before-draw", seed });
    await v.loadTake(t.text);
    v.still("room.v1", 33);
    const count = () => { const png = v.still("room.v1", 33); const st = v.stats(); return { png, draws: Math.round(st.perSample.calls), triangles: Math.round(st.perSample.triangles) }; };
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const table = scene.getObjectByName("the game").children.find((c) => c.name === "table");
    const two = count();
    const set = [];
    table.traverse((o) => {
      if (!o.isMesh) return;
      for (const m of [o.material].flat()) if (m && m.transparent && m.side === 2 && !m.forceSinglePass && (only.length === 0 || only.includes(m.name))) { m.forceSinglePass = true; m.needsUpdate = true; set.push({ shape: o.name, material: m.name || m.type, visible: o.visible, depthWrite: m.depthWrite }); }
    });
    count();
    const one = count();
    return { two, one, set };
  }, { seed: cfg.seed, only });
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out + ".two.png", pngOf(r.two.png));
  writeFileSync(out + ".one.png", pngOf(r.one.png));
  const record = { commit: git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : ""), size: [width, height], only, twoPasses: { draws: r.two.draws, triangles: r.two.triangles }, onePass: { draws: r.one.draws, triangles: r.one.triangles }, materialsSet: r.set };
  writeFileSync(out + ".json", JSON.stringify(record, null, 1) + "\n");
  console.log(JSON.stringify(record));
} finally {
  await close();
}
