// B2079 (5) / B2095 (3): why a film still counts thousands of draws. One still of the seat's view is drawn in the
// page with counters hung on the scene and on each shape (the shape's own hooks are called first, as before):
// the renderer's running count at the start of every drawing of the scene (one for each sample of the tier), the
// main pass's draws, and each shadow pass's draws by the light whose shadow camera drew them. A reading: the
// hooks are taken off again and nothing in the game is cut or changed.
//   node <this> [--tier film] [--preset hand.whole] [--frame 960] [--size 320x180] [--view room.v1] --out file.json
import { resolve } from "node:path";
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
const root = process.cwd();
const lib = (f) => import(pathToFileURL(resolve(root, "tools/lib", f)).href);
const { args, openPage } = await lib("page.mjs");
const { config } = await lib("paths.mjs");
const a = args();
const cfg = config();
const tier = a.flag("tier", "film");
const [width, height] = a.flag("size", "320x180").split("x").map(Number);
const preset = a.flag("preset", "hand.whole");
const view = a.flag("view", "room.v1");
const frame = Number(a.flag("frame", "960"));
const out = resolve(a.flag("out", "out/work/film_count.json"));
const { page, close } = await openPage({ width, height, tier, seed: cfg.seed, query: { preset } });
try {
  const t0 = Date.now();
  const got = await page.evaluate(async ({ seed, PRESET, view, frame }) => {
    const v = window.vrPoker;
    const t = await v.makeTake({ preset: PRESET, seed });
    await v.loadTake(t.text);
    v.still(view, 0);
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const plain = v.still(view, frame);
    const plainStats = v.stats();
    // The lights that cast, by their shadow camera.
    const lights = new Map();
    const casting = [];
    scene.traverse((o) => { if (o.isLight && o.castShadow && o.shadow) { lights.set(o.shadow.camera, o.name || o.type); casting.push({ name: o.name || o.type, type: o.type, mapPx: o.shadow.mapSize.width }); } });
    const starts = [];
    const main = { draws: 0 };
    const shadow = {};
    const undo = [];
    const sceneBefore = scene.onBeforeRender;
    scene.onBeforeRender = function (...given) {
      const r = given[0].info.render;
      starts.push({ calls: r.calls, triangles: r.triangles, main: main.draws, shadow: Object.values(shadow).reduce((s, n) => s + n, 0) });
      return sceneBefore.apply(this, given);
    };
    undo.push(() => { scene.onBeforeRender = sceneBefore; });
    let shapes = 0, castShapes = 0;
    scene.traverse((o) => {
      if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite)) return;
      shapes++;
      if (o.castShadow) castShapes++;
      const hadR = Object.prototype.hasOwnProperty.call(o, "onBeforeRender"), r0 = o.onBeforeRender;
      const hadS = Object.prototype.hasOwnProperty.call(o, "onBeforeShadow"), s0 = o.onBeforeShadow;
      o.onBeforeRender = function (...given) { main.draws++; return r0.apply(this, given); };
      o.onBeforeShadow = function (...given) { const k = lights.get(given[3]) ?? "a shadow camera of no light found"; shadow[k] = (shadow[k] ?? 0) + 1; return s0.apply(this, given); };
      undo.push(() => { if (hadR) o.onBeforeRender = r0; else delete o.onBeforeRender; if (hadS) o.onBeforeShadow = s0; else delete o.onBeforeShadow; });
    });
    const hooked = v.still(view, frame);
    const stats = v.stats();
    for (const u of undo) u();
    const again = v.still(view, frame);
    return { frames: v.info().take.frames, plainStats, stats, starts, main: main.draws, shadow, casting, shapes, castShapes, sameWithHooks: plain === hooked, sameAfter: plain === again, png: plain };
  }, { seed: cfg.seed, PRESET: preset, view, frame });
  const png = Buffer.from(got.png.slice(got.png.indexOf(",") + 1), "base64");
  delete got.png;
  got.sha256 = createHash("sha256").update(png).digest("hex");
  got.ms = Date.now() - t0;
  got.what = { tier, width, height, preset, view, frame };
  writeFileSync(out, JSON.stringify(got, null, 1));
  const d = got.starts.map((s, i) => (got.starts[i + 1]?.calls ?? got.stats.calls) - s.calls);
  console.log(`${tier} ${width}x${height} ${preset} frame ${frame}: ${got.stats.calls} draws, ${got.stats.triangles} triangles, samples ${got.stats.samples}; the scene drawn ${got.starts.length} times; draws from each start to the next: ${d.join(", ")}; before the first start ${got.starts[0]?.calls}; main pass ${got.main}; shadow ${JSON.stringify(got.shadow)}; same bytes with the hooks ${got.sameWithHooks}, after ${got.sameAfter}; ${got.ms} ms`);
} finally { await close(); }
