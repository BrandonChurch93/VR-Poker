#!/usr/bin/env node
// Vince's and Donnie's built heads on their bodies, seen from the seat (the lead's ruling B480, Dec 4, 2026).
//   node pipeline/look/bench/men_heads/capture.mjs --tier rough|film [--lamp 0] [--label NAME] [--frame 1300]
//        [--only seat,front,sides] [--size 1280x720]
// One page of the whole game is opened in capture on the named tier (with `?lamp=0` for the lamp off), the take
// hand.whole with the config's seed is loaded and one frame of it is drawn (1300: both men idle). Pictures:
//   seat_frame                 the seat's own view, room.v1
//   <man>_front_x3(+_man)      the seat's eye turned to the man's neck ring, field of view narrowed three times
//   <man>_left_x3, _right_x3   the eye put at the man's own left and at his own right (he faces the table's middle), at
//     (+_man)                  AIM_UP_M above the neck's height, at SIDE_M from it, with the field of view that gives the neck
//                              the same millimetres per pixel as the front picture
// `_man` is the man alone, lit white by his own materials (every other shape left out by its layer), from which
// gaps.py reads whether the background shows between the neck and the collar. Beside each picture the camera is
// written (place, matrices) with where the neck ring and the two eyeballs are, how far each eyeball's +z stands
// off the line to the seat's eye, what the man does and where the engine says he looks.
// Written to out/work/men_heads/<label>/ (not tracked) with a record naming the commit (read when the page is
// opened, with "+changes" if the tree was not clean, and read again when the record is written).
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { args, openPage, pngOf, now, seconds, writeRecord } from "../../../../tools/lib/page.mjs";
import { root, config } from "../../../../tools/lib/paths.mjs";

const a = args();
const cfg = config();
const tier = a.flag("tier", "rough");
const lamp = a.flag("lamp");
const label = a.flag("label", lamp === undefined ? tier : `${tier}_lamp${lamp}`);
// Frame 2638 of hand.whole: both men do "idle" and the engine has both look at "You" (Vince since frame 2400,
// Donnie since 2620), between two of the reader's darts (eyes.mjs steps the frames round it).
const frame = Number(a.flag("frame", "2638"));
const only = a.flag("only", "seat,front,sides").split(",");
const [width, height] = a.flag("size", "1280x720").split("x").map(Number);
const TAKE = "hand.whole";
/** The middle of each head's neck ring, in its mount's own space (metres), as its builder gave it (STATED). */
const NECK = { vince: [0, -0.2379, -0.0136], donnie: [0, -0.2173, -0.0336] };
const SIDE_M = 0.45;
/** The x3 pictures aim this far above the neck ring, so that the collar and the whole head are both in. */
const AIM_UP_M = 0.1;
const outDir = join(root, "out", "work", "men_heads", label);
mkdirSync(outDir, { recursive: true });
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const fullCommit = () => git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : "");

const commitAtStart = fullCommit();
const opened = now();
const query = { preset: "hand.before-draw", ...(lamp === undefined ? {} : { lamp }) };
const { page, close } = await openPage({ width, height, tier, seed: cfg.seed, query });
let code = 0;
try {
  const loadSeconds = seconds(opened);
  const take = await page.evaluate(async ({ preset, seed }) => {
    const t = await window.vrPoker.makeTake({ preset, seed });
    await window.vrPoker.loadTake(t.text);
    return { sha256: t.sha256 };
  }, { preset: TAKE, seed: cfg.seed });
  const info = await page.evaluate(() => window.vrPoker.info());
  const started = now();
  const got = await page.evaluate(async ({ frame, NECK, SIDE_M, AIM_UP_M, only }) => {
    const v = window.vrPoker;
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    v.still("room.v1", frame);
    const shapes = [];
    scene.traverse((o) => { if (o.isMesh || o.isPoints || o.isLine || o.isSprite) shapes.push({ o, mask: o.layers.mask }); });
    // The camera, read as the renderer has it while it draws: from a mesh of the man in the picture, never culled.
    let cam = null;
    const V3 = scene.position.constructor;
    const Q = scene.quaternion.constructor;
    const spies = {};
    for (const man of ["vince", "donnie"]) {
      const built = scene.getObjectByName(`${man}.built`);
      if (!built) throw new Error(`${man}.built is not in the scene`);
      let spy = null;
      built.traverse((o) => { if (!spy && o.isSkinnedMesh && o.visible) spy = o; });
      spies[man] = { o: spy, before: spy.onBeforeRender, culled: spy.frustumCulled };
      spy.frustumCulled = false;
      spy.onBeforeRender = (_r, _s, camera) => { cam = { place: camera.getWorldPosition(new V3()).toArray(), fov: camera.fov, aspect: camera.aspect, worldInverse: camera.matrixWorldInverse.toArray(), projection: camera.projectionMatrix.toArray() }; };
    }
    const draw = () => { cam = null; const png = v.still("room.v1", frame); return { png, camera: cam }; };
    const pictures = {};
    const facts = { frame, tick: v.state().tick, men: {} };
    const first = draw();
    if (only.includes("seat")) pictures.seat_frame = first;
    const eye = first.camera.place;
    const fov3 = (2 * Math.atan(Math.tan((first.camera.fov * Math.PI) / 360) / 3) * 180) / Math.PI;
    const world = v.state();
    for (const man of ["vince", "donnie"]) {
      const Man = man[0].toUpperCase() + man.slice(1);
      const built = scene.getObjectByName(`${man}.built`);
      const mount = scene.getObjectByName(`${man}_head_mount`);
      if (!built || !mount) throw new Error(`${man}.built or ${man}_head_mount is not in the scene`);
      const neck = mount.localToWorld(new V3(...NECK[man])).toArray();
      const inMan = (o) => { for (let x = o; x; x = x.parent) if (x === built) return true; return false; };
      const underMount = [];
      mount.traverse((o) => { if (o.isMesh) underMount.push({ name: o.name, material: (Array.isArray(o.material) ? o.material : [o.material]).map((m) => m.name), castShadow: o.castShadow, triangles: (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3 }); });
      const eyes = {};
      for (const side of ["L", "R"]) {
        const o = mount.getObjectByName(`eyeball_${side}`);
        if (!o) { eyes[side] = null; continue; }
        const at = o.getWorldPosition(new V3());
        const looks = new V3(0, 0, 1).applyQuaternion(o.getWorldQuaternion(new Q()));
        eyes[side] = { at: at.toArray(), degreesOffTheSeatsEye: (looks.angleTo(new V3(...eye).sub(at)) * 180) / Math.PI };
      }
      const slice = world.men[Man];
      facts.men[Man] = { does: slice.action, lookAt: slice.lookAt ?? null, lookPoint: slice.lookPoint ?? null, neck, eyes, underMount, standInLeft: !!built.getObjectByName(`${man}_standin_head`) || !!built.getObjectByName("standin_head") };
      // The man's own left and right: he faces the middle of the table (x 0, z 0), so his left is up x forward.
      const dx = eye[0] - neck[0];
      const dz = eye[2] - neck[2];
      const far = Math.hypot(neck[0], neck[2]);
      const fx = -neck[0] / far;
      const fz = -neck[2] / far;
      const lx = fz;
      const lz = -fx;
      const range = Math.hypot(dx, eye[1] - neck[1], dz);
      // The same millimetres per pixel at the neck as the front picture: tan(fov/2) scales with the range.
      const sideFov = (2 * Math.atan((Math.tan((fov3 * Math.PI) / 360) * range) / SIDE_M) * 180) / Math.PI;
      const cams = {
        front: { eye, fov: fov3 },
        left: { eye: [neck[0] + lx * SIDE_M, neck[1] + AIM_UP_M, neck[2] + lz * SIDE_M], fov: sideFov },
        right: { eye: [neck[0] - lx * SIDE_M, neck[1] + AIM_UP_M, neck[2] - lz * SIDE_M], fov: sideFov },
      };
      const white = new Map();
      const lit = (o) => {
        const list = Array.isArray(o.material) ? o.material : [o.material];
        const made = list.map((m) => { const c = m.clone(); if (c.emissive) { c.emissive.setRGB(1, 1, 1); c.emissiveIntensity = 40; c.emissiveMap = null; } if (c.color) c.color.setRGB(1, 1, 1); c.transparent = false; c.opacity = 1; c.map = null; c.vertexColors = false; return c; });
        white.set(o, { was: o.material, made });
        o.material = Array.isArray(o.material) ? made : made[0];
      };
      for (const [name, c] of Object.entries(cams)) {
        if (name === "front" ? !only.includes("front") : !only.includes("sides")) continue;
        v.setCamera(c.eye, [neck[0], neck[1] + AIM_UP_M, neck[2]], c.fov);
        pictures[`${man}_${name}_x3`] = draw();
        for (const s of shapes) { const keep = inMan(s.o); s.o.layers.mask = keep ? s.mask : 0; if (keep) lit(s.o); }
        pictures[`${man}_${name}_x3_man`] = draw();
        for (const s of shapes) s.o.layers.mask = s.mask;
        for (const [o, w] of white) { o.material = w.was; for (const m of w.made) m.dispose(); }
        white.clear();
        v.setCamera(null);
      }
    }
    for (const spy of Object.values(spies)) { spy.o.onBeforeRender = spy.before; spy.o.frustumCulled = spy.culled; }
    v.still("room.v1", frame);
    return { facts, pictures };
  }, { frame, NECK, SIDE_M, AIM_UP_M, only });
  const drawSeconds = seconds(started);
  const numbers = { tier, lamp: lamp ?? "on", label, size: { width, height }, take: TAKE, takeSha256: take.sha256, seed: cfg.seed, samples: info.samples, sideM: SIDE_M, aimUpM: AIM_UP_M, ...got.facts, drawSeconds, cameras: {} };
  for (const [name, p] of Object.entries(got.pictures)) {
    writeFileSync(join(outDir, `${name}.png`), pngOf(p.png));
    numbers.cameras[name] = p.camera;
  }
  const men = await page.evaluate(() => { const o = {}; for (const [n, v] of Object.entries(window.vrPoker.info().men ?? {})) o[n] = v; return o; });
  const out = join(outDir, "capture.json");
  writeFileSync(out, JSON.stringify(numbers, null, 1) + "\n");
  writeRecord(out, { commit: commitAtStart, commitWhenWritten: fullCommit(), what: `men's heads on their bodies: ${tier} tier, lamp ${lamp ?? "on"}, the seat pictures (${label})`, tier, samples: info.samples, format: { width, height }, seed: cfg.seed, take: TAKE, takeSha256: take.sha256, frame, loadSeconds, men });
  console.log(`${Object.keys(got.pictures).length} pictures in ${drawSeconds.toFixed(1)} s; ${relative(root, out)}  commit ${commitAtStart}`);
  for (const [n, m] of Object.entries(got.facts.men)) console.log(`${n}: does "${m.does}", looks at ${m.lookAt}; stand-in left: ${m.standInLeft}; under the mount: ${m.underMount.map((u) => `${u.name} ${u.triangles}`).join(", ")}; eyeballs off the seat's eye: L ${m.eyes.L?.degreesOffTheSeatsEye.toFixed(1)}, R ${m.eyes.R?.degreesOffTheSeatsEye.toFixed(1)} degrees`);
} catch (e) {
  console.error(e);
  code = 1;
} finally {
  await close();
}
process.exit(code);
