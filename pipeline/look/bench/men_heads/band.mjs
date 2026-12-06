#!/usr/bin/env node
// The band between a man's jaw and his collar's rim (the lead's B527 (2), Dec 5, 2026): what of his body, near his
// neck, faces his neck's own axis and is seen (the collar's inner face), how wide it is and how dark.
//   node pipeline/look/bench/men_heads/band.mjs --tier rough|film [--man donnie] [--frame 2638] [--label NAME]
//   python3 pipeline/look/bench/men_heads/band.py out/work/men_heads/<label>
// The same take, frame and three cameras as capture.mjs (the seat's eye at 3x, and the man's own left and right).
// For each camera four pictures are written:
//   <man>_<view>_x3            the game's own picture
//   <man>_<view>_inner         white: the triangles of his body (not his head) within ZONE_M of the upright line
//                              through the middle of his neck ring, from DOWN_M under it to UP_M over it, whose
//                              face looks toward that line (the horizontal part of its normal against the
//                              direction away from the line: less than -FACING). Everything else of him is
//                              drawn black and hides what is behind it.
//   <man>_<view>_outside       white: the triangles in the same heights, OUT_FROM_M or more from the line, whose
//                              face looks away from it (more than +FACING): the collar's outside
//   <man>_<view>_head          white: every shape under his head mount
// The body is drawn for the three masks from its own points as they stand at that frame (skinned, in the world).
// Nothing in the game is changed; the picture after the masks is the game's own again.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { args, openPage, pngOf, now, seconds, writeRecord } from "../../../../tools/lib/page.mjs";
import { root, config } from "../../../../tools/lib/paths.mjs";

const a = args();
const cfg = config();
const tier = a.flag("tier", "rough");
const man = a.flag("man", "donnie");
const label = a.flag("label", `band_${man}_${tier}`);
const frame = Number(a.flag("frame", "2638"));
const [width, height] = a.flag("size", "1280x720").split("x").map(Number);
const TAKE = "hand.whole";
/** The middle of each head's neck ring, in its mount's own space (metres), as its builder gave it (STATED). */
const NECK = { vince: [0, -0.2379, -0.0136], donnie: [0, -0.2173, -0.0336] };
const SIDE_M = 0.45;
const AIM_UP_M = 0.1;
const ZONE = { zoneM: 0.125, downM: 0.06, upM: 0.14, outFromM: 0.084, facing: 0.3 };
const outDir = join(root, "out", "work", "men_heads", label);
mkdirSync(outDir, { recursive: true });
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const fullCommit = () => git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : "");
const commitAtStart = fullCommit();
const { page, close } = await openPage({ width, height, tier, seed: cfg.seed, query: { preset: "hand.before-draw" } });
let code = 0;
try {
  const take = await page.evaluate(async ({ preset, seed }) => {
    const t = await window.vrPoker.makeTake({ preset, seed });
    await window.vrPoker.loadTake(t.text);
    return { sha256: t.sha256 };
  }, { preset: TAKE, seed: cfg.seed });
  const started = now();
  const got = await page.evaluate(({ frame, man, NECK, SIDE_M, AIM_UP_M, ZONE }) => {
    const v = window.vrPoker;
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    v.still("room.v1", frame);
    scene.updateMatrixWorld(true);
    const V3 = scene.position.constructor;
    const built = scene.getObjectByName(`${man}.built`);
    const mount = scene.getObjectByName(`${man}_head_mount`);
    if (!built || !mount) throw new Error(`${man}.built or ${man}_head_mount is not in the scene`);
    const under = (o, top) => { for (let x = o; x; x = x.parent) if (x === top) return true; return false; };
    const shapes = [];
    scene.traverse((o) => { if (o.isMesh || o.isPoints || o.isLine || o.isSprite) shapes.push({ o, mask: o.layers.mask }); });
    let cam = null;
    let spy = null;
    built.traverse((o) => { if (!spy && o.isSkinnedMesh && o.visible) spy = o; });
    const spyWas = { before: spy.onBeforeRender, culled: spy.frustumCulled };
    spy.frustumCulled = false;
    spy.onBeforeRender = (_r, _s, camera) => { cam = { place: camera.getWorldPosition(new V3()).toArray(), fov: camera.fov, aspect: camera.aspect, worldInverse: camera.matrixWorldInverse.toArray(), projection: camera.projectionMatrix.toArray() }; };
    const draw = () => { cam = null; const png = v.still("room.v1", frame); return { png, camera: cam }; };
    const first = draw();
    const eye = first.camera.place;
    const fov3 = (2 * Math.atan(Math.tan((first.camera.fov * Math.PI) / 360) / 3) * 180) / Math.PI;
    const neck = mount.localToWorld(new V3(...NECK[man])).toArray();

    // His body's meshes (not under the mount), each remade from its points as they stand now, in the world.
    const bodies = [];
    built.traverse((o) => { if (o.isMesh && o.visible && !under(o, mount)) bodies.push(o); });
    const Mesh = Object.getPrototypeOf(Object.getPrototypeOf(spy)).constructor;
    const Geo = spy.geometry.constructor;
    const flat = (m) => { const c = m.clone(); if (c.emissive) { c.emissive.setRGB(0, 0, 0); c.emissiveMap = null; } if (c.color) c.color.setRGB(0, 0, 0); c.map = null; c.normalMap = null; c.roughnessMap = null; c.metalnessMap = null; c.aoMap = null; c.transparent = false; c.opacity = 1; c.vertexColors = false; if ("roughness" in c) c.roughness = 1; if ("metalness" in c) c.metalness = 0; if ("envMapIntensity" in c) c.envMapIntensity = 0; if ("sheen" in c) c.sheen = 0; if ("clearcoat" in c) c.clearcoat = 0; if ("specularIntensity" in c) c.specularIntensity = 0; c.side = 0; return c; };
    const black = flat(Array.isArray(spy.material) ? spy.material[0] : spy.material);
    const white = flat(Array.isArray(spy.material) ? spy.material[0] : spy.material);
    if (white.emissive) { white.emissive.setRGB(1, 1, 1); white.emissiveIntensity = 40; }
    const counts = { triangles: 0, inner: 0, outside: 0 };
    const remade = [];
    const p = new V3(), pa = new V3(), pb = new V3(), pc = new V3(), n = new V3(), mid = new V3();
    for (const o of bodies) {
      const g = o.geometry;
      const pos = g.attributes.position;
      const world = new Float32Array(pos.count * 3);
      for (let i = 0; i < pos.count; i++) {
        if (o.isSkinnedMesh) o.getVertexPosition(i, p); else p.fromBufferAttribute(pos, i);
        p.applyMatrix4(o.matrixWorld);
        world[i * 3] = p.x; world[i * 3 + 1] = p.y; world[i * 3 + 2] = p.z;
      }
      const tri = g.index ? g.index.count / 3 : pos.count / 3;
      const at = (t, k) => (g.index ? g.index.getX(t * 3 + k) : t * 3 + k);
      const cls = new Uint8Array(tri);
      for (let t = 0; t < tri; t++) {
        const ia = at(t, 0), ib = at(t, 1), ic = at(t, 2);
        pa.fromArray(world, ia * 3); pb.fromArray(world, ib * 3); pc.fromArray(world, ic * 3);
        mid.copy(pa).add(pb).add(pc).multiplyScalar(1 / 3);
        n.copy(pb).sub(pa).cross(p.copy(pc).sub(pa));
        const len = n.length();
        if (len === 0) continue;
        n.multiplyScalar(1 / len);
        const dx = mid.x - neck[0], dz = mid.z - neck[2], dy = mid.y - neck[1];
        const far = Math.hypot(dx, dz);
        if (far > ZONE.zoneM || far < 1e-6 || dy < -ZONE.downM || dy > ZONE.upM) continue;
        const facing = (n.x * dx + n.z * dz) / far;
        if (facing < -ZONE.facing) cls[t] = 1;
        else if (facing > ZONE.facing && far >= ZONE.outFromM) cls[t] = 2;
      }
      counts.triangles += tri;
      const make = (want) => {
        const idx = new Uint32Array(tri * 3);
        let w = 0;
        for (const pass of [true, false]) for (let t = 0; t < tri; t++) if ((cls[t] === want) === pass) { idx[w++] = at(t, 0); idx[w++] = at(t, 1); idx[w++] = at(t, 2); }
        let many = 0;
        for (let t = 0; t < tri; t++) if (cls[t] === want) many++;
        const geo = new Geo();
        geo.setAttribute("position", new pos.constructor(world, 3));
        geo.setIndex(new (g.index ? g.index.constructor : pos.constructor)(idx, 1));
        geo.computeVertexNormals();
        geo.addGroup(0, many * 3, 0);
        geo.addGroup(many * 3, (tri - many) * 3, 1);
        const mesh = new Mesh(geo, [white, black]);
        mesh.frustumCulled = false;
        mesh.castShadow = false;
        mesh.receiveShadow = false;
        mesh.visible = false;
        scene.add(mesh);
        return { mesh, many };
      };
      const inner = make(1), outside = make(2), none = make(3);
      counts.inner += inner.many; counts.outside += outside.many;
      remade.push({ inner: inner.mesh, outside: outside.mesh, none: none.mesh });
    }
    const far = Math.hypot(neck[0], neck[2]);
    const fx = -neck[0] / far, fz = -neck[2] / far;
    const lx = fz, lz = -fx;
    const range = Math.hypot(eye[0] - neck[0], eye[1] - neck[1], eye[2] - neck[2]);
    const sideFov = (2 * Math.atan((Math.tan((fov3 * Math.PI) / 360) * range) / SIDE_M) * 180) / Math.PI;
    const cams = {
      front: { eye, fov: fov3 },
      left: { eye: [neck[0] + lx * SIDE_M, neck[1] + AIM_UP_M, neck[2] + lz * SIDE_M], fov: sideFov },
      right: { eye: [neck[0] - lx * SIDE_M, neck[1] + AIM_UP_M, neck[2] - lz * SIDE_M], fov: sideFov },
    };
    const pictures = {};
    const heads = [];
    mount.traverse((o) => { if (o.isMesh) heads.push(o); });
    const only = (keep) => { for (const s of shapes) s.o.layers.mask = keep(s.o) ? s.mask : 0; };
    const swap = (list, mat) => { const was = list.map((o) => o.material); list.forEach((o) => { o.material = Array.isArray(o.material) ? o.material.map(() => mat) : mat; }); return () => list.forEach((o, i) => { o.material = was[i]; }); };
    for (const [name, c] of Object.entries(cams)) {
      const aim = [neck[0], neck[1] + AIM_UP_M, neck[2]];
      v.setCamera(c.eye, aim, c.fov);
      pictures[`${man}_${name}_x3`] = draw();
      // the masks: nothing but the man; his head's own shapes black (or white), his body remade
      only((o) => under(o, mount));
      for (const which of ["inner", "outside", "head"]) {
        const back = swap(heads, which === "head" ? white : black);
        for (const r of remade) { r.inner.visible = which === "inner"; r.outside.visible = which === "outside"; r.none.visible = which === "head"; }
        pictures[`${man}_${name}_${which}`] = draw();
        back();
      }
      for (const r of remade) { r.inner.visible = false; r.outside.visible = false; r.none.visible = false; }
      for (const s of shapes) s.o.layers.mask = s.mask;
      pictures[`${man}_${name}_x3`].rangeM = Math.hypot(c.eye[0] - aim[0], c.eye[1] - aim[1], c.eye[2] - aim[2]);
      pictures[`${man}_${name}_x3`].fovDegrees = c.fov;
      v.setCamera(null);
    }
    for (const r of remade) for (const m of [r.inner, r.outside, r.none]) { scene.remove(m); m.geometry.dispose(); }
    black.dispose(); white.dispose();
    spy.onBeforeRender = spyWas.before; spy.frustumCulled = spyWas.culled;
    v.still("room.v1", frame);
    const s = v.state().men[man[0].toUpperCase() + man.slice(1)];
    return { pictures, neck, counts, does: s.action, bodies: bodies.map((o) => o.name) };
  }, { frame, man, NECK, SIDE_M, AIM_UP_M, ZONE });
  const numbers = { tier, man, label, size: { width, height }, take: TAKE, takeSha256: take.sha256, seed: cfg.seed, frame, zone: ZONE, sideM: SIDE_M, aimUpM: AIM_UP_M, neck: got.neck, does: got.does, bodies: got.bodies, counts: got.counts, drawSeconds: seconds(started), cameras: {} };
  for (const [name, p] of Object.entries(got.pictures)) {
    writeFileSync(join(outDir, `${name}.png`), pngOf(p.png));
    numbers.cameras[name] = { ...p.camera, ...(p.rangeM ? { rangeM: p.rangeM, fovDegrees: p.fovDegrees } : {}) };
  }
  const out = join(outDir, "band.json");
  writeFileSync(out, JSON.stringify(numbers, null, 1) + "\n");
  writeRecord(out, { tool: "pipeline/look/bench/men_heads/band.mjs", commit: commitAtStart, commitWhenWritten: fullCommit(), tier, man, frame, format: { width, height }, seed: cfg.seed });
  console.log(`${Object.keys(got.pictures).length} pictures in ${numbers.drawSeconds.toFixed(1)} s; ${relative(root, out)}  commit ${commitAtStart}; ${man} does "${got.does}"; body ${JSON.stringify(got.counts)}`);
} catch (e) {
  console.error(e);
  code = 1;
} finally {
  await close();
}
process.exit(code);
