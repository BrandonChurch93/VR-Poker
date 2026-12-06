#!/usr/bin/env node
// What each unit of the joined scene costs to draw (kit/notes/whole_game_join.md, the lead's mail of 2:19 PM MT).
//   node pipeline/look/bench/whole_game_join1/units.mjs --tier rough|film [--width 1280 --height 720] [--preset night.first --frame 300] [--times 3]
// Run from the repository's root. The page's own capture draws the take hand.before-draw, frame 33, from the
// seat (view room.v1; another take and frame can be named, for a frame with a caption up), and the renderer's own count is read from vrPoker.stats() (for one sample of the frame).
// Method: a shape is left out of a drawing by its layer (layers.mask = 0), as src/capture/gamescene.ts does for
// `npm run draws`, never by hiding it. For each unit the frame is drawn twice: with ONLY that unit's shapes
// ("alone"), and with every shape BUT that unit's ("without"). "share" is the whole frame minus "without":
// what the whole frame stops costing when the unit goes. The two differ where a shape's cost hangs on another's:
// the lamp's shadow pass draws every shadow-casting shape again, and a see-through material that bends light
// (transmission) makes the renderer draw every solid shape once more. The last rows leave out those shapes only.
// Each drawing is made three times and the middle time is kept (--times 1 draws each once: the counts are the same,
// the one time is kept; for the film tier, where one drawing is many samples). Milliseconds are this machine's software WebGL (no graphics card): they rank the units, they say nothing of a headset.
// Writes out/work/whole_game_join1/units_<tier>.json and its .record.json (the full commit, "+changes" if not clean).
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
const root = process.cwd();
const lib = (f) => import(pathToFileURL(resolve(root, "tools/lib", f)).href);
const { args, openPage, writeRecord } = await lib("page.mjs");
const { config } = await lib("paths.mjs");
const a = args();
const cfg = config();
const tier = a.flag("tier", "rough");
const width = Number(a.flag("width", "1280"));
const height = Number(a.flag("height", "720"));
const preset = a.flag("preset", "hand.before-draw");
const frame = Number(a.flag("frame", "33"));
const times = Math.max(1, Math.round(Number(a.flag("times", "3"))));
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const fullCommit = () => git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : "");
const outDir = join(root, "out", "work", "whole_game_join1");
mkdirSync(outDir, { recursive: true });
const { page, close } = await openPage({ width, height, tier, seed: cfg.seed, query: { preset } });
try {
  const out = await page.evaluate(async ({ seed, PRESET, FRAME, VIEW, TIMES }) => {
    const v = window.vrPoker;
    const t = await v.makeTake({ preset: PRESET, seed });
    await v.loadTake(t.text);
    v.still(VIEW, FRAME);
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const game = scene.getObjectByName("the game");
    const unitOf = (top, m) => {
      if (top === "room.smoke-in-the-room") return "smoke";
      if (top.startsWith("room.")) return "room";
      if (top === "table") return "table things";
      if (top === "sal.built") return m.name.startsWith("sal_") ? "Sal body" : "Sal head (head, eyes, cigar)";
      if (top === "vince.built") return m.name === "vince_standin_head" ? "the two stand-in heads" : "Vince body (with his cards and glass)";
      if (top === "donnie.built") return m.name === "donnie_standin_head" ? "the two stand-in heads" : "Donnie body (with his cards and glass)";
      if (top.startsWith("hands.built.")) return "clay hands";
      if (top.startsWith("shop.")) return "shop things";
      if (top.startsWith("ui.")) return "in-world words";
      return `other: ${top}`;
    };
    const shapes = [];
    const walk = (o, top, seen) => {
      const here = seen && o.visible;
      if (here && (o.isMesh || o.isPoints || o.isLine || o.isSprite)) {
        const g = o.geometry;
        const tris = g ? Math.round(((g.index ? g.index.count : (g.attributes.position?.count ?? 0)) / 3) * (o.isInstancedMesh ? o.count : 1)) : 0;
        const mats = [o.material].flat();
        shapes.push({ o, mask: o.layers.mask, unit: unitOf(top, o), tris, skinned: !!o.isSkinnedMesh, bends: mats.some((x) => x && x.transmission > 0), shadow: !!o.castShadow });
      }
      for (const c of o.children) walk(c, top, here);
    };
    for (const c of game.children) walk(c, c.name || "(no name)", game.visible);
    const pngMs = (() => { const s = performance.now(); v.png(); return performance.now() - s; })();
    const drawWith = (keep) => {
      for (const s of shapes) s.o.layers.mask = keep(s) ? s.mask : 0;
      const times = [];
      for (let i = 0; i < TIMES; i++) {
        const s0 = performance.now();
        v.still(VIEW, FRAME);
        times.push(performance.now() - s0 - pngMs);
      }
      const st = v.stats();
      return { triangles: Math.round(st.perSample.triangles), draws: Math.round(st.perSample.calls), ms: Math.round([...times].sort((x, y) => x - y)[Math.floor((TIMES - 1) / 2)]), msEach: times.map((x) => Math.round(x)) };
    };
    drawWith(() => true);
    const whole = drawWith(() => true);
    const units = [...new Set(shapes.map((s) => s.unit))];
    const rows = units.map((u) => {
      const mine = shapes.filter((s) => s.unit === u);
      const alone = drawWith((s) => s.unit === u);
      const without = drawWith((s) => s.unit !== u);
      return { unit: u, shapes: mine.length, skinnedShapes: mine.filter((s) => s.skinned).length, trianglesInItsShapes: mine.reduce((n, s) => n + s.tris, 0), alone, without, share: { triangles: whole.triangles - without.triangles, draws: whole.draws - without.draws, ms: whole.ms - without.ms } };
    });
    const bending = shapes.filter((s) => s.bends);
    const noBend = drawWith((s) => !s.bends);
    const again = drawWith(() => true);
    for (const s of shapes) s.o.layers.mask = s.mask;
    v.still(VIEW, FRAME);
    return { whole, wholeAgain: again, pngMs: Math.round(pngMs), rows, shapes: shapes.length, trianglesInAllShapes: shapes.reduce((n, s) => n + s.tris, 0),
      bendingShapes: bending.map((s) => `${s.unit}: ${s.o.name || s.o.parent?.name || "(no name)"}`), withoutBendingShapes: noBend, stats: v.stats(), info: { samples: v.info().samples, renderer: v.info().renderer } };
  }, { seed: cfg.seed, PRESET: preset, FRAME: frame, VIEW: "room.v1", TIMES: times });
  const file = join(outDir, `units_${tier}${preset === "hand.before-draw" ? "" : `_${preset}_${frame}`}.json`);
  writeFileSync(file, JSON.stringify(out, null, 1) + "\n");
  writeRecord(file, { commit: fullCommit(), what: "whole-game join: what each unit costs to draw", tier, format: { width, height }, seed: cfg.seed, view: "room.v1", preset, frame, timesEachDrawing: times, samples: out.info.samples, renderer: out.info.renderer });
  const pad = (s, n) => String(s).padEnd(n);
  console.log(`${tier} ${width}x${height}, one sample: the whole frame ${out.whole.triangles} triangles, ${out.whole.draws} draws, ${out.whole.ms} ms (again: ${out.wholeAgain.ms} ms); ${out.shapes} shapes holding ${out.trianglesInAllShapes} triangles`);
  console.log(`${pad("unit", 40)}${pad("in shapes", 11)}${pad("alone tri", 11)}${pad("draws", 7)}${pad("ms", 7)}${pad("share tri", 11)}${pad("draws", 7)}ms`);
  for (const r of out.rows) console.log(`${pad(r.unit, 40)}${pad(r.trianglesInItsShapes, 11)}${pad(r.alone.triangles, 11)}${pad(r.alone.draws, 7)}${pad(r.alone.ms, 7)}${pad(r.share.triangles, 11)}${pad(r.share.draws, 7)}${r.share.ms}`);
  console.log(`without the ${out.bendingShapes.length} shapes that bend light (${out.bendingShapes.join("; ")}): ${out.withoutBendingShapes.triangles} triangles, ${out.withoutBendingShapes.draws} draws, ${out.withoutBendingShapes.ms} ms`);
} finally {
  await close();
}
