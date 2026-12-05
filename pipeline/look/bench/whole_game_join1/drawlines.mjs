#!/usr/bin/env node
// The draws of one frame from the seat, line by line (the lead's ruling B366, item 3, Dec 4, 2026): which mesh or
// group costs how many draws and triangles, which source file makes it, and whether the lamp's shadow pass draws
// it again. Any unit can run it on its own tree; it reads only the page (tools/lib/page.mjs) and names of shapes.
//   node pipeline/look/bench/whole_game_join1/drawlines.mjs [--tier rough|film] [--preset hand.before-draw --frame 33] [--top 20] [--width 1280 --height 720]
// Run from the repository's root. Nothing is cut or changed by it.
// Method: the page's own capture draws the take's frame from the seat (view room.v1). Every shape that is seen is
// put on a line (LINE below: a man's body, his held cards, his glass and his head apart; each group of the table;
// each model of the room; each mesh of a clay hand). A line is drawn ALONE by its shapes' layers
// (layers.mask = 0 on every other shape, as src/capture/gamescene.ts does, never by hiding), twice: as it stands,
// and with castShadow off on its shapes. The renderer's own count is read from vrPoker.stats() for one sample:
// "draws" is the first drawing, "inShadowPass" is the first minus the second (what the lamp's shadow pass adds).
// A see-through shape that bends light (transmission) makes the renderer draw every solid shape of the frame once
// more; that cost shows in the whole frame and is given apart ("the bending pass"), not on a line.
// Writes out/work/whole_game_join1/drawlines_<tier>[_<preset>_<frame>].json and its .record.json (the full
// commit, "+changes" if the tree is not clean), and prints the largest lines by draws.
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
const top = Math.max(1, Math.round(Number(a.flag("top", "20"))));
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const fullCommit = () => git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : "");
const outDir = join(root, "out", "work", "whole_game_join1");
mkdirSync(outDir, { recursive: true });
const { page, close } = await openPage({ width, height, tier, seed: cfg.seed, query: { preset } });
try {
  const out = await page.evaluate(async ({ seed, PRESET, FRAME, VIEW }) => {
    const v = window.vrPoker;
    const t = await v.makeTake({ preset: PRESET, seed });
    await v.loadTake(t.text);
    v.still(VIEW, FRAME);
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const game = scene.getObjectByName("the game");
    // The line a shape is counted on: [owner, line's name, the source file that makes it].
    const LINE = (path, m) => {
      const [topName, second, third] = path;
      const whole = path.join("/");
      const man = /^(sal|vince|donnie)\.built$/.exec(topName)?.[1];
      if (man) {
        const Man = man[0].toUpperCase() + man.slice(1);
        const props = man === "vince" ? "src/scenes/vince/puppet/props.ts" : man === "donnie" ? "src/scenes/donnie/built/props.ts" : "src/scenes/sal/built/man.ts";
        if (/standin_head/.test(whole)) return [Man, `${Man}: stand-in head (${m.name})`, `src/scenes/${man}/built/man.ts`];
        if (/head_mount/.test(whole)) return [Man, `${Man}: head, eyes and cigar (under ${man}_head_mount)`, `src/scenes/${man}/built/man.ts`];
        if (/card/i.test(whole)) return [Man, `${Man}: held cards (${path.find((p) => /card/i.test(p))})`, props];
        if (/glass/i.test(whole)) return [Man, `${Man}: glass (${path.find((p) => /glass/i.test(p))})`, props];
        if (m.isSkinnedMesh) return [Man, `${Man}: body (${second}/${third}, skinned)`, `src/scenes/${man}/built/man.ts`];
        return [Man, `${Man}: other held thing (${path[path.length - 2] ?? m.name})`, props];
      }
      if (topName === "table") return ["table", `table: ${second}${second === "Scene" ? `/${third}` : ""}`, "src/scenes/table/draw.ts"];
      if (topName === "room.smoke-in-the-room") return ["smoke", `smoke: ${third ?? second}`, "src/world/smoke.ts"];
      if (topName.startsWith("room.")) return ["room", `room: ${topName}${second && second !== topName ? `/${third ?? second}` : ""}`, "src/scenes/room/build.ts"];
      if (topName.startsWith("hands.built.")) return ["hands", `hands: ${third ?? second}`, "src/hands/built.ts"];
      if (topName.startsWith("hands.")) return ["hands", `hands: ${topName} (stand-in)`, "src/hands/draw.ts"];
      if (topName.startsWith("shop.")) return ["shop", `shop: ${topName}/${second ?? ""}`, "src/shop/draw3d.ts"];
      if (topName.startsWith("ui.")) return ["the page's words", `words: ${topName}/${second ?? ""}`, "src/ui/words3d.ts"];
      return ["other", `other: ${topName}/${second ?? ""}`, "UNKNOWN"];
    };
    const shapes = [];
    const walk = (o, path, seen) => {
      const here = seen && o.visible;
      const p = [...path, o.name || `(${o.type})`];
      if (here && (o.isMesh || o.isPoints || o.isLine || o.isSprite)) {
        const g = o.geometry;
        const tris = g ? Math.round(((g.index ? g.index.count : (g.attributes.position?.count ?? 0)) / 3) * (o.isInstancedMesh ? o.count : 1)) : 0;
        const mats = [o.material].flat();
        const [owner, line, file] = LINE(p, o);
        shapes.push({ o, mask: o.layers.mask, owner, line, file, tris, materials: mats.length, bends: mats.some((x) => x && x.transmission > 0), casts: !!o.castShadow, seeThrough: mats.some((x) => x && x.transparent) });
      }
      for (const c of o.children) walk(c, p, here);
    };
    for (const c of game.children) walk(c, [], game.visible);
    const count = (keep) => {
      for (const s of shapes) s.o.layers.mask = keep(s) ? s.mask : 0;
      v.still(VIEW, FRAME);
      const st = v.stats();
      return { triangles: Math.round(st.perSample.triangles), draws: Math.round(st.perSample.calls) };
    };
    count(() => true);
    const whole = count(() => true);
    const names = [...new Set(shapes.map((s) => s.line))];
    const lines = names.map((name) => {
      const mine = shapes.filter((s) => s.line === name);
      const alone = count((s) => s.line === name);
      for (const s of mine) s.o.castShadow = false;
      const noShadow = count((s) => s.line === name);
      for (const s of mine) s.o.castShadow = s.casts;
      return {
        owner: mine[0].owner, line: name, file: mine[0].file, shapes: mine.length, materials: mine.reduce((n, s) => n + s.materials, 0),
        draws: alone.draws, triangles: alone.triangles, inMainPass: noShadow.draws, inShadowPass: alone.draws - noShadow.draws,
        trianglesInItsShapes: mine.reduce((n, s) => n + s.tris, 0), castsShadow: mine.some((s) => s.casts), seeThrough: mine.some((s) => s.seeThrough), bendsLight: mine.some((s) => s.bends),
      };
    });
    const noBend = count((s) => !s.bends);
    for (const s of shapes) s.o.layers.mask = s.mask;
    v.still(VIEW, FRAME);
    return { whole, lines, sumOfLines: { draws: lines.reduce((n, l) => n + l.draws, 0), triangles: lines.reduce((n, l) => n + l.triangles, 0) }, withoutShapesThatBendLight: noBend, shapes: shapes.length, info: { samples: v.info().samples, renderer: v.info().renderer } };
  }, { seed: cfg.seed, PRESET: preset, FRAME: frame, VIEW: "room.v1" });
  out.lines.sort((x, y) => y.draws - x.draws || y.triangles - x.triangles);
  const owners = {};
  for (const l of out.lines) { const o = (owners[l.owner] ??= { draws: 0, triangles: 0, inShadowPass: 0 }); o.draws += l.draws; o.triangles += l.triangles; o.inShadowPass += l.inShadowPass; }
  out.owners = Object.entries(owners).map(([owner, n]) => ({ owner, ...n })).sort((x, y) => y.draws - x.draws);
  out.theBendingPass = { draws: out.whole.draws - out.sumOfLines.draws, triangles: out.whole.triangles - out.sumOfLines.triangles };
  const file = join(outDir, `drawlines_${tier}${preset === "hand.before-draw" && frame === 33 ? "" : `_${preset}_${frame}`}.json`);
  writeFileSync(file, JSON.stringify(out, null, 1) + "\n");
  writeRecord(file, { commit: fullCommit(), what: "whole-game join: the draws of one frame from the seat, line by line", tier, format: { width, height }, seed: cfg.seed, view: "room.v1", preset, frame, samples: out.info.samples, renderer: out.info.renderer });
  const pad = (s, n) => String(s).padEnd(n);
  console.log(`${tier} ${width}x${height}, ${preset} frame ${frame}, one sample: the whole frame ${out.whole.draws} draws, ${out.whole.triangles} triangles; ${out.lines.length} lines of ${out.shapes} shapes sum to ${out.sumOfLines.draws} draws, ${out.sumOfLines.triangles} triangles; the rest (${out.theBendingPass.draws} draws, ${out.theBendingPass.triangles} triangles) is the whole frame's own (the pass for shapes that bend light: without them the frame is ${out.withoutShapesThatBendLight.draws} draws).`);
  console.log(`${pad("draws", 7)}${pad("main", 6)}${pad("shadow", 8)}${pad("tri", 9)}${pad("shapes", 8)}${pad("line", 62)}file`);
  for (const l of out.lines.slice(0, top)) console.log(`${pad(l.draws, 7)}${pad(l.inMainPass, 6)}${pad(l.inShadowPass, 8)}${pad(l.triangles, 9)}${pad(l.shapes, 8)}${pad(l.line, 62)}${l.file}`);
  console.log("by owner:");
  for (const o of out.owners) console.log(`${pad(o.draws, 7)}${pad("", 6)}${pad(o.inShadowPass, 8)}${pad(o.triangles, 9)}${pad("", 8)}${o.owner}`);
} finally {
  await close();
}
