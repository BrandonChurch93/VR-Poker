#!/usr/bin/env node
// What is drawn into each live light's shadow picture on the game's first seat view (the lead's word of Dec 2 2026,
// 12:16 PM MT: "the 26 draws: list what they are"). One page, one still drawn so every matrix is set, then the
// scene is walked the way three.js walks it for a shadow (node_modules/three/src/renderers/webgl/WebGLShadowMap.js,
// renderObject): a thing is drawn if it and all above it are shown, it is a mesh, a line or points, it casts, and
// the picture's own test says it meets the picture's box (for the wide light that is the box rule of lights.ts,
// B223), or it is never culled. One draw a material. Layers are not read here: nothing in the game sets them.
//   node src/world/bench/casters.mjs [--tier rough] [--frame 33]
// It changes nothing and writes nothing but its print.
import { args, openPage } from "../../../tools/lib/page.mjs";
import { config } from "../../../tools/lib/paths.mjs";

const a = args();
const cfg = config();
const tier = a.flag("tier", "rough");
const preset = a.flag("preset", "hand.before-draw");
const seed = Number(a.flag("seed", cfg.seed));
const frame = Number(a.flag("frame", "33"));
const { page, close } = await openPage({ width: 1280, height: 720, tier, seed, query: { preset, bench: "men", lamp: "1" } });
let code = 0;
try {
  await page.evaluate(async ({ preset, seed }) => {
    const t = await window.vrPoker.makeTake({ preset, seed });
    await window.vrPoker.loadTake(t.text);
  }, { preset, seed });
  await page.evaluate((frame) => window.vrPoker.still("room.v1", frame), frame);
  const lists = await page.evaluate(() => {
    const lights = window.vrPokerWorld.lights;
    let top = lights.group;
    while (top.parent) top = top.parent;
    const out = {};
    for (const light of [lights.lamp, lights.wide]) {
      const rows = [];
      if (light.castShadow) {
        const frustum = light.shadow.getFrustum();
        const walk = (o) => {
          if (o.visible === false) return;
          if ((o.isMesh || o.isLine || o.isPoints) && o.castShadow && (!o.frustumCulled || frustum.intersectsObject(o))) {
            const draws = Array.isArray(o.material) ? o.geometry.groups.filter((g) => o.material[g.materialIndex]?.visible).length : 1;
            const index = o.geometry.index;
            const triangles = Math.floor((index ? index.count : o.geometry.attributes.position.count) / 3) * (o.isInstancedMesh ? o.count : 1);
            let path = o.name || o.userData.standIn || o.type;
            for (let p = o.parent; p && !o.name; p = p.parent) if (p.name) { path = `${p.name} > ${path}`; break; }
            o.geometry.computeBoundingBox();
            const box = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
            path += ` ${o.geometry.type.replace("Geometry", "").toLowerCase()} ${box.min.y.toFixed(2)}-${box.max.y.toFixed(2)} m`;
            rows.push({ name: path, part: o.userData.part ?? o.userData.standIn ?? "", draws, triangles, culled: o.frustumCulled });
          }
          for (const c of o.children) walk(c);
        };
        walk(top);
      }
      out[light.name] = { casts: light.castShadow, near: light.shadow.camera.near, far: light.shadow.camera.far, at: light.position.toArray().map((v) => Math.round(v * 1000) / 1000), rows };
    }
    return out;
  });
  for (const [name, l] of Object.entries(lists)) {
    const draws = l.rows.reduce((s, r) => s + r.draws, 0);
    const triangles = l.rows.reduce((s, r) => s + r.triangles, 0);
    console.log(`${name}: casts ${l.casts}; at ${l.at.join(", ")}; near ${l.near} m, far ${l.far} m; ${l.rows.length} things, ${draws} draws, ${triangles} triangles into its picture.`);
    const by = new Map();
    for (const r of l.rows) {
      const k = r.name;
      const e = by.get(k) ?? { n: 0, draws: 0, triangles: 0 };
      e.n += 1; e.draws += r.draws; e.triangles += r.triangles;
      by.set(k, e);
    }
    for (const [k, e] of by) console.log(`  ${k}: ${e.n} things, ${e.draws} draws, ${e.triangles} triangles`);
  }
} catch (e) {
  console.error(e);
  code = 1;
} finally {
  await close();
}
process.exit(code);
