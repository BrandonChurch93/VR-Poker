// B1019 (2c): what the lamp's pass costs for a group of shapes, and whether the seat's picture moves without it.
// A reading: nothing is cut or changed in the game. For each group (a name and a regular expression on the shape's
// path under "the game"), castShadow is put off on its shapes in the page, the frame is drawn from the seat's
// views, and put back. The pictures are written as <out>/<group>/<view>.png; <out>/base and <out>/base2 are the
// frame as it stands, drawn twice (the control: they must be the same bytes). The renderer's own count of the v1
// frame is written for each. Compare the folders with far_diff.py.
//   node <this> [--tier rough] [--preset hand.before-draw] [--frame 33] [--size 1280x720] --groups "sal.head=sal_head_mount;hands=^hands\." --out dir
import { resolve, join } from "node:path";
import { writeFileSync, mkdirSync } from "node:fs";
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
const frame = Number(a.flag("frame", "33"));
const views = a.flag("views", "room.v1,room.v2,room.v3").split(",").filter(Boolean);
const groups = a.flag("groups", "").split(";").filter(Boolean).map((s) => { const i = s.indexOf("="); return { name: s.slice(0, i), re: s.slice(i + 1) }; });
const out = resolve(a.flag("out", "out/work/ledger/noshadow"));
const { page, close } = await openPage({ width, height, tier, seed: cfg.seed, query: { preset } });
const pngOf = (url) => Buffer.from(url.slice(url.indexOf(",") + 1), "base64");
try {
  await page.evaluate(async ({ seed, PRESET, FRAME }) => {
    const v = window.vrPoker;
    const t = await v.makeTake({ preset: PRESET, seed });
    await v.loadTake(t.text);
    v.still("room.v1", FRAME);
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const game = scene.getObjectByName("the game");
    const shapes = [];
    const walk = (o, path, seen) => {
      const here = seen && o.visible;
      const p = [...path, o.name || `(${o.type})`];
      if (here && (o.isMesh || o.isPoints || o.isLine || o.isSprite)) shapes.push({ o, path: p.join("/"), casts: !!o.castShadow });
      for (const c of o.children) walk(c, p, here);
    };
    for (const c of game.children) walk(c, [], game.visible);
    window.__ns = { shapes, FRAME };
  }, { seed: cfg.seed, PRESET: preset, FRAME: frame });
  const record = { tier, width, height, preset, frame, views, groups: {} };
  const draw = async (name, re) => {
    const got = await page.evaluate(async ({ re, views }) => {
      const v = window.vrPoker;
      const { shapes, FRAME } = window.__ns;
      const mine = re ? shapes.filter((s) => s.casts && new RegExp(re).test(s.path)) : [];
      for (const s of mine) s.o.castShadow = false;
      const urls = {};
      let count = null;
      for (const view of views) { v.still(view, FRAME); urls[view] = v.still(view, FRAME); if (!count) { const st = v.stats(); count = { draws: st.calls, triangles: st.triangles }; } }
      for (const s of mine) s.o.castShadow = true;
      return { urls, count, shapesPutOff: mine.map((s) => s.path) };
    }, { re, views });
    mkdirSync(join(out, name), { recursive: true });
    for (const [view, url] of Object.entries(got.urls)) writeFileSync(join(out, name, `${view}.png`), pngOf(url));
    record.groups[name] = { re, count: got.count, shapesPutOff: got.shapesPutOff };
    console.log(`${name}: ${got.shapesPutOff.length} shapes put off; v1 frame ${got.count.draws} draws, ${got.count.triangles} triangles`);
  };
  await draw("base", "");
  for (const g of groups) await draw(g.name, g.re);
  await draw("base2", "");
  writeFileSync(join(out, "record.json"), JSON.stringify(record, null, 1) + "\n");
} finally { await close(); }
