#!/usr/bin/env node
// What the renderer itself draws in one sample of the game's first seat view, by pass and by thing (the lead's
// word of Dec 2 2026, 4:32 PM MT: "read from the renderer's own list, not guessed"). One page; one still so that
// every thing stands; then every mesh, line and points of the scene gets a wrapper round the two calls three.js
// itself makes before each draw (`onBeforeShadow` for a draw into a light's shadow picture, `onBeforeRender` for a
// draw into the view), and the same still is drawn again. The wrappers only write down who was drawn; they call
// what was there before. The page's own counters (`vrPoker.stats()`) are printed beside the sum.
//   node src/world/bench/drawlist.mjs [--tier rough] [--frame 33]
// It changes no file and writes nothing but its print.
import { args, openPage } from "../../../tools/lib/page.mjs";
import { config } from "../../../tools/lib/paths.mjs";

const a = args();
const cfg = config();
const tier = a.flag("tier", "rough");
const preset = a.flag("preset", "hand.before-draw");
const seed = Number(a.flag("seed", cfg.seed));
const frame = Number(a.flag("frame", "33"));
const { page, close } = await openPage({ width: 1280, height: 720, tier, seed, query: { preset } });
let code = 0;
try {
  await page.evaluate(async ({ preset, seed }) => {
    const t = await window.vrPoker.makeTake({ preset, seed });
    await window.vrPoker.loadTake(t.text);
  }, { preset, seed });
  await page.evaluate((frame) => { window.vrPoker.still("room.v1", frame); }, frame);
  const got = await page.evaluate((frame) => {
    const lights = window.vrPokerWorld.lights;
    let top = lights.group;
    while (top.parent) top = top.parent;
    const cams = new Map();
    top.traverse((o) => { if (o.isLight && o.shadow) cams.set(o.shadow.camera, o.name || o.type); });
    const log = [];
    const say = (o) => {
      let path = o.name || o.userData.standIn || o.type;
      for (let p = o.parent; p && !o.name; p = p.parent) if (p.name) { path = `${p.name} > ${path}`; break; }
      let owner = "";
      for (let p = o; p; p = p.parent) if (p.userData && (p.userData.standIn || p.userData.part)) { owner = String(p.userData.part ?? p.userData.standIn); break; }
      let under = "";
      for (let p = o; p.parent; p = p.parent) if (p.parent === top) under = p.name || p.type;
      return { path: `${path} ${o.geometry.type.replace("Geometry", "").toLowerCase()}`, owner, under };
    };
    const tris = (o, geometry, group) => {
      const index = geometry.index;
      const count = group ? group.count : Math.min(geometry.drawRange.count, index ? index.count : geometry.attributes.position.count);
      return Math.floor(count / 3) * (o.isInstancedMesh ? o.count : 1);
    };
    let things = 0;
    top.traverse((o) => {
      if (!(o.isMesh || o.isLine || o.isPoints)) return;
      things += 1;
      const s0 = o.onBeforeShadow, r0 = o.onBeforeRender;
      o.onBeforeShadow = function (renderer, object, camera, shadowCamera, geometry, depthMaterial, group) {
        log.push({ pass: `shadow of ${cams.get(shadowCamera) ?? "a light not in the scene"}`, ...say(o), triangles: o.isMesh ? tris(o, geometry, group) : 0 });
        return s0.apply(this, arguments);
      };
      o.onBeforeRender = function (renderer, scene, camera, geometry, material, group) {
        log.push({ pass: "view", ...say(o), triangles: o.isMesh ? tris(o, geometry, group) : 0 });
        return r0.apply(this, arguments);
      };
    });
    window.vrPoker.still("room.v1", frame);
    const stats = window.vrPoker.stats();
    const shadows = [];
    top.traverse((o) => {
      if (!o.isLight || !o.shadow) return;
      const m = o.shadow.map, p = o.shadow.mapPass;
      shadows.push({ light: o.name || o.type, casts: o.castShadow, size: o.shadow.mapSize.toArray(), map: !!m, mapTexture: !!(m && m.texture), depthTexture: !!(m && m.depthTexture), mapPass: !!p, type: m && m.texture ? m.texture.type : null, near: o.shadow.camera.near, far: o.shadow.camera.far });
    });
    return { log, stats, things, shadows };
  }, frame);
  const s = got.stats;
  console.log(`The page's own counters (vrPoker.stats()): ${JSON.stringify({ perSample: s.perSample, textures: s.textures, programs: s.programs, geometries: s.geometries, samples: s.samples })}`);
  console.log(`Things wrapped: ${got.things}. Draws written down by the wrappers in one still: ${got.log.length}, triangles ${got.log.reduce((n, r) => n + r.triangles, 0)}.`);
  const passes = new Map();
  for (const r of got.log) {
    const p = passes.get(r.pass) ?? { draws: 0, triangles: 0, by: new Map() };
    p.draws += 1; p.triangles += r.triangles;
    const k = `${r.under} | ${r.owner} | ${r.path}`;
    const e = p.by.get(k) ?? { draws: 0, triangles: 0 };
    e.draws += 1; e.triangles += r.triangles;
    p.by.set(k, e);
    passes.set(r.pass, p);
  }
  for (const [name, p] of passes) {
    console.log(`PASS ${name}: ${p.draws} draws, ${p.triangles} triangles`);
    if (name !== "view" || a.flag("all", "") === "1") for (const [k, e] of p.by) console.log(`  ${k}: ${e.draws} draws, ${e.triangles} triangles`);
    else {
      const under = new Map();
      for (const [k, e] of p.by) { const u = k.split(" | ")[0]; const x = under.get(u) ?? { draws: 0, triangles: 0 }; x.draws += e.draws; x.triangles += e.triangles; under.set(u, x); }
      for (const [u, x] of under) console.log(`  under ${u}: ${x.draws} draws, ${x.triangles} triangles`);
    }
  }
  for (const l of got.shadows) console.log(`LIGHT ${l.light}: casts ${l.casts}; picture ${l.size.join(" by ")}; has a picture ${l.map}, its texture ${l.mapTexture}, a depth texture ${l.depthTexture}, a second picture (mapPass) ${l.mapPass}; near ${l.near} m, far ${l.far} m`);
} catch (e) {
  console.error(e);
  code = 1;
} finally {
  await close();
}
process.exit(code);
