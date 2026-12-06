#!/usr/bin/env node
// seat_probe.mjs: which draw and which triangle of Donnie's head stands under each point of a seat still (pipeline/heads/donnie/tripo; a
// measuring tool, it changes no file of the checkout it reads in).
//
//   node pipeline/heads/donnie/tripo/seat_probe.mjs --root CHECKOUT --tier film|rough --head a.glb --box x0,y0,x1,y1 --faces '{"rest":{}}'
//        --out DIR [--place x,y,z] [--aim x,y,z] [--fov 17] [--eyes-at-rest] [--world [--world-near 0.45]] [--cols x,x,..] [--posed-near 0.2] [--port N]
//
// The page, the head's standing, the camera and the faces are seat_pair.mjs's own (the page's request for the head file answered with
// --head; the take of the config's seed, frame 33; the seat at 3x). After the still of a face is drawn, a ray goes from the camera through
// the middle of every point of --box (the still's own points, 1280 by 720 unless the page's format differs) and three's own raycast (which
// carries the shapes) says the nearest triangle of the draws under donnie_head_mount. Kept per face: NAME.probe.json with, for each point of
// the box, the draw's number and the triangle's number (-1 for none), the three corners' indexes, the place hit in the draw's own frame in
// mm, and the cosine between the triangle's own facing and the way to the camera; and the still itself, NAME.png. Nothing is drawn on it.
// --cols: only these columns of the box are read. --world: the ray is also cast at every other seen draw of the room whose own middle
// (its bounding ball's, in the room) lies within --world-near m of the head's mount (the body's neck under the head): those draws stand after the head's
// in the list of draws, and each row then carries three more: the place hit in the room's frame in mm, the way from the camera in mm, and
// the nearest hit behind that is of the other kind (the head's draws against the room's) as [draw, triangle, mm behind].
import { spawn, execSync } from "node:child_process";
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const flag = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; };
const root = path.resolve(flag("root", "."));
const tier = flag("tier", "rough");
const out = path.resolve(flag("out", "/tmp/seat_probe"));
const three = (t) => t.split(",").map(Number);
const place = three(flag("place", "0,1.25,0.898"));
const aim = three(flag("aim", "0.827,1.285,0.0"));
const fov = Number(flag("fov", "17"));
const box = flag("box", "380,390,620,490").split(",").map(Number);
const faces = JSON.parse(flag("faces", '{"rest":{}}'));
const file = path.resolve(flag("head", ""));
const eyesAtRest = process.argv.includes("--eyes-at-rest");
const world = process.argv.includes("--world");
const worldNear = Number(flag("world-near", "0.45"));
const dumpNear = Number(flag("posed-near", "0"));
const cols = flag("cols", "") ? flag("cols", "").split(",").map(Number) : null;
fs.mkdirSync(out, { recursive: true });
const sha = (f) => createHash("sha256").update(fs.readFileSync(f)).digest("hex");
const git = (c) => execSync(`git ${c}`, { cwd: root }).toString().trim();
const commit = git("rev-parse HEAD");
const changes = git("status --porcelain").split("\n").filter(Boolean).length;
const seed = JSON.parse(fs.readFileSync(path.join(root, "config/showcase.json"), "utf8")).seed;
const { chromium } = createRequire(path.join(root, "package.json"))("playwright");
const VITE = Number(flag("port", String(4401 + (tier === "film" ? 0 : 2))));
const srv = spawn("npx", ["vite", "--port", String(VITE), "--strictPort", "--bypass-lock"], { cwd: root, stdio: "ignore", detached: true });
const stop = () => { try { process.kill(-srv.pid); } catch { /* gone */ } };
for (let i = 0; i < 60; i++) { try { await fetch(`http://127.0.0.1:${VITE}/`); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
try {
  const ctx = await browser.newContext({ viewport: { width: 960, height: 960 } });
  const page = await ctx.newPage();
  await page.route("**/src/world/lights.ts*", async (route) => {
    const resp = await route.fetch();
    const body = (await resp.text()).replace("while (rootObj.parent) rootObj = rootObj.parent;", "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;");
    if (!body.includes("__WORLD_ROOT")) throw new Error("src/world/lights.ts has no place for the hook");
    return route.fulfill({ response: resp, body });
  });
  let served = 0;
  await page.route(`**/assets/men/donnie-head.${tier}.glb*`, (route) => { served++; return route.fulfill({ status: 200, contentType: "model/gltf-binary", body: fs.readFileSync(file) }); });
  await page.goto(`http://127.0.0.1:${VITE}/?mode=capture&tier=${tier}&preset=hand.before-draw`, { waitUntil: "domcontentloaded", timeout: 300000 });
  await page.waitForFunction(() => Boolean(window.vrPoker && window.vrPoker.ready), { timeout: 300000 });
  await page.evaluate(() => window.vrPoker.ready);
  await page.evaluate(async ({ seed }) => { const t = await window.vrPoker.makeTake({ preset: "hand.before-draw", seed }); await window.vrPoker.loadTake(t.text); window.vrPoker.still("room.v1", 33); }, { seed });
  await page.evaluate(({ place, aim, fov }) => window.vrPoker.setCamera(place, aim, fov), { place, aim, fov });
  if (!served) throw new Error(`the page did not ask for donnie-head.${tier}.glb`);
  for (const [fname, shapes] of Object.entries(faces)) {
    const r = await page.evaluate(({ shapes, eyesAtRest, box, place, aim, fov, world, worldNear, cols, dumpNear }) => {
      const T = window.__THREE_REF; const mount = window.__WORLD_ROOT.getObjectByName("donnie_head_mount"); if (!mount) throw new Error("no donnie_head_mount");
      const meshes = []; mount.traverse((o) => { if (o.isMesh && o.visible) meshes.push(o); });
      const balls = ["eyeball_L", "eyeball_R"].map((n) => mount.getObjectByName(n)).filter(Boolean);
      if (eyesAtRest) for (const b of balls) b.quaternion.multiply = function () { return this; };
      const kept = meshes.map((m) => (m.morphTargetInfluences ? m.morphTargetInfluences.slice() : null));
      for (const m of meshes) if (m.morphTargetDictionary) for (const [k, i] of Object.entries(m.morphTargetDictionary)) m.morphTargetInfluences[i] = shapes[k] ?? 0;
      const real = meshes.map((m) => m.morphTargetInfluences);
      meshes.forEach((m) => { if (m.morphTargetInfluences) m.morphTargetInfluences = new Proxy(m.morphTargetInfluences, { set: () => true }); });
      const url = window.vrPoker.still("eyes", 33);
      const img = new Image(); const cv = document.querySelector("canvas"); const W = cv.width, H = cv.height;
      const cam = new T.PerspectiveCamera(fov, W / H, 0.01, 50); cam.position.set(...place); cam.lookAt(new T.Vector3(...aim)); cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
      window.__WORLD_ROOT.updateMatrixWorld(true);
      meshes.forEach((m, i) => { m.morphTargetInfluences = real[i]; });
      const others = [];
      if (world) {
        const mp = new T.Vector3(); mount.getWorldPosition(mp); const c0 = new T.Vector3();
        window.__WORLD_ROOT.traverse((o) => {
          if (!o.isMesh || meshes.includes(o)) return; for (let p = o; p; p = p.parent) if (!p.visible) return;
          if (o.isSkinnedMesh) { o.computeBoundingSphere(); c0.copy(o.boundingSphere.center).applyMatrix4(o.matrixWorld); if (c0.distanceTo(mp) - o.boundingSphere.radius < worldNear) others.push(o); return; }
          if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); c0.copy(o.geometry.boundingSphere.center).applyMatrix4(o.matrixWorld);
          if (c0.distanceTo(mp) < worldNear) others.push(o);
        });
      }
      const all = meshes.concat(others); const nHead = meshes.length;
      const rc = new T.Raycaster(); const rows = []; const inv = all.map((m) => new T.Matrix4().copy(m.matrixWorld).invert()); const v = new T.Vector3(); const n = new T.Vector3();
      for (let y = box[1]; y < box[3]; y++) for (let x = box[0]; x < box[2]; x++) {
        if (cols && !cols.includes(x)) continue;
        rc.setFromCamera(new T.Vector2(((x + 0.5) / W) * 2 - 1, 1 - ((y + 0.5) / H) * 2), cam);
        const hits = rc.intersectObjects(all, false);
        if (!hits.length) { rows.push([x, y, -1, -1]); continue; }
        const h = hits[0]; const mi = all.indexOf(h.object); v.copy(h.point).applyMatrix4(inv[mi]);
        n.copy(h.face.normal).transformDirection(h.object.matrixWorld); const c = -n.dot(rc.ray.direction);
        const second = hits.length > 1 ? [all.indexOf(hits[1].object), hits[1].faceIndex, +((hits[1].distance - h.distance) * 1000).toFixed(2)] : null;
        const row = [x, y, mi, h.faceIndex, h.face.a, h.face.b, h.face.c, +(v.x * 1000).toFixed(2), +(v.y * 1000).toFixed(2), +(v.z * 1000).toFixed(2), +c.toFixed(3), second];
        if (world) {
          const o2 = hits.find((q) => (all.indexOf(q.object) < nHead) !== (mi < nHead));
          row.push([+(h.point.x * 1000).toFixed(2), +(h.point.y * 1000).toFixed(2), +(h.point.z * 1000).toFixed(2)], +(h.distance * 1000).toFixed(2), o2 ? [all.indexOf(o2.object), o2.faceIndex, +((o2.distance - h.distance) * 1000).toFixed(2)] : null);
        }
        rows.push(row);
      }
      let posed = null;
      if (dumpNear > 0) {
        const mp = new T.Vector3(); mount.getWorldPosition(mp); const q = new T.Vector3();
        posed = all.map((m, mi) => {
          const pos = m.geometry.attributes.position; const keep = new Int32Array(pos.count).fill(-1); const pts = []; const at = [];
          for (let i = 0; i < pos.count; i++) { m.getVertexPosition(i, q); q.applyMatrix4(m.matrixWorld); if (mi < nHead || q.distanceTo(mp) < dumpNear) { keep[i] = at.length; at.push(i); pts.push(+(q.x * 1000).toFixed(3), +(q.y * 1000).toFixed(3), +(q.z * 1000).toFixed(3)); } }
          const ix = m.geometry.index; const nT = (ix ? ix.count : pos.count) / 3; const tris = [];
          for (let t = 0; t < nT; t++) { const a = ix ? ix.getX(3 * t) : 3 * t, b = ix ? ix.getX(3 * t + 1) : 3 * t + 1, c = ix ? ix.getX(3 * t + 2) : 3 * t + 2; if (keep[a] >= 0 && keep[b] >= 0 && keep[c] >= 0) tris.push(t, keep[a], keep[b], keep[c]); }
          return { name: m.name, pointRows: at, roomMm: pts, trianglesRowAndCorners: tris };
        });
      }
      for (const b of balls) if (eyesAtRest) delete b.quaternion.multiply;
      meshes.forEach((m, i) => { if (kept[i]) for (let k = 0; k < kept[i].length; k++) m.morphTargetInfluences[k] = kept[i][k]; });
      return { url, W, H, headDraws: nHead, posed, draws: all.map((m) => ({ name: m.name, material: Array.isArray(m.material) ? m.material.map((q) => q.name).join('+') : m.material.name, points: m.geometry.attributes.position.count, side: m.material.side, castsShadow: m.castShadow, takesShadow: m.receiveShadow })), rows };
    }, { shapes, eyesAtRest, box, place, aim, fov, world, worldNear, cols, dumpNear });
    const f = `${out}/${path.basename(file, ".glb")}.${fname}`;
    fs.writeFileSync(f + ".png", Buffer.from(r.url.split(",")[1], "base64"));
    if (r.posed) fs.writeFileSync(f + ".posed.json", JSON.stringify({ tool: "pipeline/heads/donnie/tripo/seat_probe.mjs", is: "every draw the probe reads, as it stands in the room in this face (shapes and bones applied): the head's draws whole, the others' points within --posed-near m of the head's mount; trianglesRowAndCorners is row in the draw, then three places in pointRows", face: { name: fname, shapes }, headDraws: r.headDraws, draws: r.posed }));
    fs.writeFileSync(f + ".probe.json", JSON.stringify({ tool: "pipeline/heads/donnie/tripo/seat_probe.mjs", commitLabel: `${commit}${changes ? `+${changes}changes` : ""}`, tier, head: { file, sha256: sha(file) }, face: { name: fname, shapes }, eyesAtRest, camera: { placeM: place, aimM: aim, fovDeg: fov }, stillPx: [r.W, r.H], box, draws: r.draws,
      rowIs: "x, y, draw (-1 none), triangle, corner a, b, c, place hit in the draw's frame mm x, y, z, cosine of the triangle's facing to the camera, [the next draw behind, its triangle, mm behind]; with --world three more: [place hit in the room's frame mm], mm from the camera, [the nearest draw behind of the other kind (head's draws are the first headDraws of draws), its triangle, mm behind]", headDraws: r.headDraws, rows: r.rows }) + "\n");
    console.log(JSON.stringify({ wrote: f + ".probe.json", points: r.rows.length, none: r.rows.filter((q) => q[2] < 0).length }));
  }
  await ctx.close();
} finally { await browser.close(); stop(); }
