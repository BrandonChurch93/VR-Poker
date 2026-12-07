// B2317 (3): why a head's shape is or is not drawn into a light's shadow map. One still of a view is drawn; at
// every update of every shadow-casting light's shadow camera (three's WebGLShadowMap calls
// `shadow.updateMatrices(light)` just before it walks the scene for that light) the four things three's walk asks
// of a shape are read for every shape named `head` or `eyeball_*`: seen (itself and every parent `visible`),
// layers (the shape's against the view camera's), `castShadow`, and `frustumCulled` with the shadow camera's
// frustum against the shape's bounding sphere. `onBeforeShadow` on the same shapes counts the draws that happened.
// A reading: the wraps are taken off again and nothing in the game is cut or changed. No picture is kept.
//   node <this> [--tier film] [--preset hand.whole] [--frame 960] [--size 320x180] [--view room.v1] --out file.json
import { resolve } from "node:path";
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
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
const out = resolve(a.flag("out", "out/work/head_cast.json"));
const { page, close } = await openPage({ width, height, tier, seed: cfg.seed, query: { preset } });
try {
  const t0 = Date.now();
  const got = await page.evaluate(async ({ seed, PRESET, view, frame }) => {
    const v = window.vrPoker;
    const t = await v.makeTake({ preset: PRESET, seed });
    await v.loadTake(t.text);
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const path = (o) => { const p = []; for (let q = o; q && q !== scene; q = q.parent) p.unshift(q.name || q.type); return p.join("/"); };
    const isHead = (n) => n === "head" || /^eyeball_[LR](_\d+)?$/.test(n);
    const r3 = (x) => Math.round(x * 1000) / 1000;
    let viewCamera = null;
    const sceneBefore = scene.onBeforeRender;
    scene.onBeforeRender = function (...given) { viewCamera = given[2]; return sceneBefore.apply(this, given); };
    const shapes = [];
    const lights = [];
    const undo = [];
    const rows = {}; // "light | shape" -> what three's walk would find, counted over the still's passes
    const row = (k) => (rows[k] ??= { passes: 0, drawn: 0, seen: 0, layers: 0, castShadow: 0, notCulledOrInside: 0, inside: 0, worstOutsideM: 0 });
    scene.traverse((o) => {
      if (o.isMesh && isHead(o.name)) shapes.push(o);
      if (o.isLight && o.castShadow && o.shadow) lights.push(o);
    });
    const byCamera = new Map(lights.map((l) => [l.shadow.camera, l]));
    for (const o of shapes) {
      const had = Object.prototype.hasOwnProperty.call(o, "onBeforeShadow"), s0 = o.onBeforeShadow;
      o.onBeforeShadow = function (...given) { const l = byCamera.get(given[3]); row(`${l ? l.name || l.type : "a shadow camera of no light found"} | ${path(o)}`).drawn++; return s0.apply(this, given); };
      undo.push(() => { if (had) o.onBeforeShadow = s0; else delete o.onBeforeShadow; });
    }
    for (const l of lights) {
      const sh = l.shadow;
      const had = Object.prototype.hasOwnProperty.call(sh, "updateMatrices"), u0 = sh.updateMatrices;
      sh.updateMatrices = function (...given) {
        const r = u0.apply(this, given);
        const frustum = this.getFrustum();
        for (const o of shapes) {
          const k = row(`${l.name || l.type} | ${path(o)}`);
          k.passes++;
          let seen = true; for (let q = o; q; q = q.parent) if (q.visible === false) seen = false;
          if (seen) k.seen++;
          if (!viewCamera || o.layers.test(viewCamera.layers)) k.layers++;
          if (o.castShadow) k.castShadow++;
          // The sphere three tests: the shape's own if it has one, else its geometry's, moved by the shape's world matrix.
          const src = o.boundingSphere !== undefined ? o.boundingSphere : o.geometry.boundingSphere;
          let inside = true, worst = 0;
          if (src) {
            const c = src.center.clone().applyMatrix4(o.matrixWorld);
            const rad = src.radius * o.matrixWorld.getMaxScaleOnAxis();
            for (const p of frustum.planes) { const d = p.distanceToPoint(c); if (d < -rad) { inside = false; worst = Math.max(worst, -rad - d); } }
          }
          if (inside) k.inside++;
          if (!o.frustumCulled || inside) k.notCulledOrInside++;
          k.worstOutsideM = Math.max(k.worstOutsideM, r3(worst));
        }
        return r;
      };
      undo.push(() => { if (had) sh.updateMatrices = u0; else delete sh.updateMatrices; });
    }
    v.still(view, frame);
    const stats = v.stats();
    scene.onBeforeRender = sceneBefore;
    for (const u of undo) u();
    // After the still: each shape as it stands, and each light.
    const shapeFacts = shapes.map((o) => {
      const g = o.geometry, src = o.boundingSphere !== undefined ? o.boundingSphere : g.boundingSphere;
      const w = src ? src.center.clone().applyMatrix4(o.matrixWorld) : null;
      const origin = o.position.clone().setFromMatrixPosition(o.matrixWorld);
      // The middle of the shape's own points as they stand in the file (not skinned), moved by the world matrix.
      const pos = g.attributes.position; let mx = 0, my = 0, mz = 0;
      for (let i = 0; i < pos.count; i++) { mx += pos.getX(i); my += pos.getY(i); mz += pos.getZ(i); }
      const mid = origin.clone().set(mx / pos.count, my / pos.count, mz / pos.count).applyMatrix4(o.matrixWorld);
      return {
        path: path(o), type: o.type, skinned: !!o.isSkinnedMesh, visible: o.visible, castShadow: o.castShadow,
        userDataCastShadow: o.userData.castShadow ?? "not set", receiveShadow: o.receiveShadow, frustumCulled: o.frustumCulled, layersMask: o.layers.mask,
        material: `${o.material?.type ?? "array"} ${o.material?.name ?? ""}`.trim(), points: pos.count,
        sphereOf: o.boundingSphere !== undefined ? "the shape" : "the geometry",
        sphereCenterLocal: src ? [r3(src.center.x), r3(src.center.y), r3(src.center.z)] : null, sphereRadiusLocal: src ? r3(src.radius) : null,
        worldScale: r3(o.matrixWorld.getMaxScaleOnAxis()),
        sphereCenterWorld: w ? [r3(w.x), r3(w.y), r3(w.z)] : null, sphereRadiusWorld: src ? r3(src.radius * o.matrixWorld.getMaxScaleOnAxis()) : null,
        originWorld: [r3(origin.x), r3(origin.y), r3(origin.z)], pointsMiddleWorld: [r3(mid.x), r3(mid.y), r3(mid.z)],
      };
    });
    const lightFacts = lights.map((l) => {
      const p = l.position.clone().setFromMatrixPosition(l.matrixWorld), c = l.shadow.camera;
      const tp = l.target ? l.position.clone().setFromMatrixPosition(l.target.matrixWorld) : null;
      return { name: l.name || l.type, type: l.type, positionWorld: [r3(p.x), r3(p.y), r3(p.z)], targetWorld: tp ? [r3(tp.x), r3(tp.y), r3(tp.z)] : null,
        angleDeg: l.angle !== undefined ? r3((l.angle * 180) / Math.PI) : null, shadowCamera: { type: c.type, fov: c.fov ?? null, aspect: c.aspect ?? null, near: r3(c.near), far: r3(c.far), layersMask: c.layers.mask },
        shadowFocus: l.shadow.focus ?? null, mapSize: [l.shadow.mapSize.x, l.shadow.mapSize.y] };
    });
    return { frames: v.info().take.frames, stats, viewCameraLayersMask: viewCamera ? viewCamera.layers.mask : null, shapes: shapeFacts, lights: lightFacts, rows };
  }, { seed: cfg.seed, PRESET: preset, view, frame });
  got.ms = Date.now() - t0;
  got.what = { tier, width, height, preset, view, frame };
  writeFileSync(out, JSON.stringify(got, null, 1));
  console.log(JSON.stringify(got.rows, null, 1));
} finally { await close(); }
