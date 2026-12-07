// B2260 (2), the packer's list (3): the draws of a film still that reach neither of film_count.mjs's hooks, by name,
// and which light's shadow pass draws which head or eyeball. One still of the seat's view is drawn with the
// renderer's own `renderBufferDirect` wrapped (every draw of the page passes through it: the main pass, the
// shadow passes, the shadow maps' blur, the background, the sampler's own) and with the same hooks on the shapes
// as film_count.mjs. A reading: the wrap and the hooks are taken off again and nothing in the game is cut or changed.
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
const out = resolve(a.flag("out", "out/work/film_rest.json"));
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
    // The renderer, from the scene's own hook, on the plain still.
    let renderer = null;
    const sceneBefore = scene.onBeforeRender;
    scene.onBeforeRender = function (...given) { renderer = given[0]; return sceneBefore.apply(this, given); };
    const plain = v.still(view, frame);
    const plainStats = v.stats();
    scene.onBeforeRender = sceneBefore;
    if (!renderer) return { error: "the scene's hook was not called" };
    const lights = new Map();
    scene.traverse((o) => { if (o.isLight && o.castShadow && o.shadow) lights.set(o.shadow.camera, o.name || o.type); });
    const inScene = new Set();
    scene.traverse((o) => inScene.add(o));
    const path = (o) => { const p = []; for (let q = o; q && q !== scene; q = q.parent) p.unshift(q.name || q.type); return p.join("/"); };
    const isHead = (n) => n === "head" || /^eyeball_[LR](_\d+)?$/.test(n);
    // Every draw, by what it is.
    const all = { draws: 0, hookedMain: 0, hookedShadow: 0, rest: 0 };
    const rest = {};
    const uncounted = {}; // calls of renderBufferDirect after which the renderer's own count stood still
    const heads = {};
    let mark = null; // set by a shape's hook just before its draw
    const undo = [];
    scene.traverse((o) => {
      if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite)) return;
      const hadR = Object.prototype.hasOwnProperty.call(o, "onBeforeRender"), r0 = o.onBeforeRender;
      const hadS = Object.prototype.hasOwnProperty.call(o, "onBeforeShadow"), s0 = o.onBeforeShadow;
      o.onBeforeRender = function (...given) { mark = { o, kind: "main" }; return r0.apply(this, given); };
      o.onBeforeShadow = function (...given) { mark = { o, kind: "shadow", light: lights.get(given[3]) ?? "a shadow camera of no light found" }; return s0.apply(this, given); };
      undo.push(() => { if (hadR) o.onBeforeRender = r0; else delete o.onBeforeRender; if (hadS) o.onBeforeShadow = s0; else delete o.onBeforeShadow; });
    });
    const direct = renderer.renderBufferDirect;
    const ownDirect = Object.prototype.hasOwnProperty.call(renderer, "renderBufferDirect");
    renderer.renderBufferDirect = function (camera, sc, geometry, material, object, group) {
      all.draws++;
      const m = mark; mark = null;
      if (m && m.o === object) {
        if (m.kind === "main") all.hookedMain++;
        else {
          all.hookedShadow++;
          if (isHead(object.name)) { const k = `${m.light} | ${path(object)}`; heads[k] = (heads[k] ?? 0) + 1; }
        }
      } else {
        all.rest++;
        const k = [
          inScene.has(object) ? `a shape of the scene: ${path(object)}` : `not in the scene: ${object.type}${object.name ? " " + object.name : ""}`,
          `geometry ${geometry.type}${geometry.name ? " " + geometry.name : ""}`,
          `material ${material.type}${material.name ? " " + material.name : ""} (side ${material.side} at this draw, transparent ${material.transparent}, forceSinglePass ${material.forceSinglePass}, transmission ${material.transmission ?? "none"})`,
          `camera ${camera.type}${lights.has(camera) ? " of " + lights.get(camera) : ""}`,
          sc === null ? "scene null" : sc === scene ? "the scene" : `another scene ${sc?.type ?? typeof sc}`,
          `target ${(() => { const rt = renderer.getRenderTarget(); return rt ? `${rt.width}x${rt.height}${rt.texture?.name ? " " + rt.texture.name : ""}` : "the canvas"; })()}`,
        ].join(" | ");
        rest[k] = (rest[k] ?? 0) + 1;
      }
      const before = renderer.info.render.calls;
      const given = direct.call(this, camera, sc, geometry, material, object, group);
      if (renderer.info.render.calls === before) {
        const idx = geometry.index, pos = geometry.attributes?.position;
        const k = `${inScene.has(object) ? path(object) : "not in the scene: " + object.type} | ${m && m.o === object ? m.kind + (m.light ? " of " + m.light : "") : "no hook"} | geometry ${geometry.type}, index ${idx ? idx.count : "none"}, positions ${pos ? pos.count : "none"}, drawRange ${geometry.drawRange.start}+${geometry.drawRange.count}${group ? `, group ${group.start}+${group.count}` : ""}${object.isInstancedMesh ? `, instances ${object.count}` : ""} | material ${material.type}${material.name ? " " + material.name : ""}`;
        uncounted[k] = (uncounted[k] ?? 0) + 1;
      }
      return given;
    };
    const hooked = v.still(view, frame);
    const stats = v.stats();
    if (ownDirect) renderer.renderBufferDirect = direct; else delete renderer.renderBufferDirect;
    for (const u of undo) u();
    const again = v.still(view, frame);
    return { frames: v.info().take.frames, plainStats, stats, all, rest, uncounted, heads, shadowType: renderer.shadowMap.type, lights: [...lights.values()], sameWithHooks: plain === hooked, sameAfter: plain === again, png: plain };
  }, { seed: cfg.seed, PRESET: preset, view, frame });
  if (got.error) throw new Error(got.error);
  const png = Buffer.from(got.png.slice(got.png.indexOf(",") + 1), "base64");
  delete got.png;
  got.sha256 = createHash("sha256").update(png).digest("hex");
  got.ms = Date.now() - t0;
  got.what = { tier, width, height, preset, view, frame };
  writeFileSync(out, JSON.stringify(got, null, 1));
  console.log(JSON.stringify(got, null, 1));
} finally { await close(); }
