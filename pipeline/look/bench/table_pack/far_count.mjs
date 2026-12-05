// B886: the table's draws line by line, main pass and shadow pass, read from the renderer's own count
// (vrPoker.stats().calls, not perSample) with the frame's own draws measured on an empty frame.
// Run in a tree of the game:  node <this> [--tier rough] [--preset hand.before-draw] [--frame 33] [--query "a=1;b=x,y"] --out file.json
import { resolve } from "node:path";
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const root = process.cwd();
const lib = (f) => import(pathToFileURL(resolve(root, "tools/lib", f)).href);
const { args, openPage } = await lib("page.mjs");
const { config } = await lib("paths.mjs");
const a = args();
const cfg = config();
const tier = a.flag("tier", "rough");
const [width, height] = a.flag("size", "1280x720").split("x").map(Number);
const preset = a.flag("preset", "hand.before-draw");
const frame = a.flag("frame", "33"); // a number, a number under 0 (from the take's end), or "50%" of the take
const out = a.flag("out", "");
const query = { preset };
for (const kv of a.flag("query", "").split(";").filter(Boolean)) { const i = kv.indexOf("="); query[i < 0 ? kv : kv.slice(0, i)] = i < 0 ? "1" : kv.slice(i + 1); }
const { page, close } = await openPage({ width, height, tier, seed: cfg.seed, query });
try {
  const got = await page.evaluate(async ({ seed, PRESET, FRAME }) => {
    const v = window.vrPoker;
    const t = await v.makeTake({ preset: PRESET, seed });
    await v.loadTake(t.text);
    FRAME = String(FRAME).endsWith("%") ? Math.round((v.info().take.frames - 1) * parseFloat(FRAME) / 100) : Number(FRAME) < 0 ? Math.max(0, v.info().take.frames + Number(FRAME)) : Math.min(Number(FRAME), v.info().take.frames - 1);
    v.still("room.v1", FRAME);
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const game = scene.getObjectByName("the game");
    const shapes = [];
    const walk = (o, path, seen) => {
      const here = seen && o.visible;
      const p = [...path, o.name || `(${o.type})`];
      if (here && (o.isMesh || o.isPoints || o.isLine || o.isSprite)) {
        // B967: the caster hangs beside the table's group and is the table's.
        const owner = p[0] === "table" || o.name === "table.caster" ? "table" : "other";
        const line = owner === "table" ? (o.name === "table.caster" ? o.name : p[1] === "Scene" ? `Scene/${p[2]}` : p[1]) : "other";
        shapes.push({ o, mask: o.layers.mask, owner, line, casts: !!o.castShadow, name: o.name });
      }
      for (const c of o.children) walk(c, p, here);
    };
    for (const c of game.children) walk(c, [], game.visible);
    const count = (keep) => {
      for (const s of shapes) s.o.layers.mask = keep(s) ? s.mask : 0;
      v.still("room.v1", FRAME);
      const st = v.stats();
      return { draws: st.calls, triangles: st.triangles, samples: st.samples };
    };
    count(() => true);
    const whole = count(() => true);
    const empty = count(() => false);
    const tableOnly = count((s) => s.owner === "table");
    for (const s of shapes) if (s.owner === "table") s.o.castShadow = false;
    const tableNoShadow = count((s) => s.owner === "table");
    for (const s of shapes) s.o.castShadow = s.casts;
    const noTable = count((s) => s.owner !== "table");
    const names = [...new Set(shapes.filter((s) => s.owner === "table").map((s) => s.line))];
    const lines = names.map((name) => {
      const mine = shapes.filter((s) => s.line === name);
      const alone = count((s) => s.line === name);
      for (const s of mine) s.o.castShadow = false;
      const noShadow = count((s) => s.line === name);
      for (const s of mine) s.o.castShadow = s.casts;
      return { line: name, shapes: mine.length, main: noShadow.draws - empty.draws, shadow: alone.draws - noShadow.draws, triangles: alone.triangles - empty.triangles, trianglesMain: noShadow.triangles - empty.triangles };
    });
    for (const s of shapes) s.o.layers.mask = s.mask;
    v.still("room.v1", FRAME);
    return {
      frameDrawn: FRAME, framesOfTheTake: v.info().take.frames,
      whole, empty, perSampleOfThePage: v.stats().perSample,
      table: { draws: tableOnly.draws - empty.draws, main: tableNoShadow.draws - empty.draws, shadow: tableOnly.draws - tableNoShadow.draws, triangles: tableOnly.triangles - empty.triangles, trianglesMain: tableNoShadow.triangles - empty.triangles },
      wholeWithoutTheTable: noTable, lines,
    };
  }, { seed: cfg.seed, PRESET: preset, FRAME: frame });
  got.lines.sort((x, y) => y.main + y.shadow - x.main - x.shadow || y.triangles - x.triangles);
  const rec = { tier, width, height, preset, frame, query, ...got };
  if (out) writeFileSync(out, JSON.stringify(rec, null, 1) + "\n");
  console.log(`${tier} ${width}x${height} ${preset} frame ${got.frameDrawn} of ${got.framesOfTheTake}: whole frame ${got.whole.draws} draws ${got.whole.triangles} triangles (an empty frame ${got.empty.draws} draws ${got.empty.triangles} triangles; the page's perSample says ${got.perSampleOfThePage.calls} / ${got.perSampleOfThePage.triangles})`);
  console.log(`table: ${got.table.draws} draws (${got.table.main} main, ${got.table.shadow} shadow), ${got.table.triangles} triangles (${got.table.trianglesMain} main); the frame without the table ${got.wholeWithoutTheTable.draws} draws`);
  for (const l of got.lines) console.log(`${String(l.main).padStart(3)} main ${String(l.shadow).padStart(2)} shadow ${String(l.triangles).padStart(6)} tri  ${l.line}`);
} finally { await close(); }
