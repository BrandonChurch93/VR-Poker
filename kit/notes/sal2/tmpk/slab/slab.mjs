// Cells of Sal on the bench page (the first builder's y7 recipe), with the body files swapped on the way.
//   node cells.mjs <out dir> <label>=<body dir> [<label>=<body dir> ...] [--tiers film,rough] [--clip]
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { launch } from "/home/user/workspace/vr/tools/lib/browser.mjs";
const ROOT = "/home/user/workspace/vr";
const out = process.argv[2];
const sets = process.argv.slice(3).filter((a) => !a.startsWith("--") && a.includes("=")).map((a) => a.split("="));
const flag = (n) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? null : process.argv[i + 1] ?? "1"; };
const tiers = (flag("tiers") ?? "film,rough").split(",");
const clip = process.argv.includes("--clip");
const nolook = process.argv.includes("--nolook");
const port = 4196;
const vite = spawn("./node_modules/.bin/vite", ["--port", String(port), "--strictPort", "--host", "127.0.0.1"], { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"], detached: true });
const stop = () => { try { process.kill(-vite.pid); } catch { /* gone */ } };
process.on("exit", stop);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const base = `http://127.0.0.1:${port}/src/scenes/sal/built/bench.html`;
let up = false;
for (let i = 0; i < 240 && !up; i++) { try { up = (await fetch(base)).ok; } catch { /* not yet */ } if (!up) await wait(250); }
if (!up) { console.error("vite did not come up"); process.exit(1); }
const { browser, page } = await launch({ width: 640, height: 480 });
let dir = "";
const served = [];
await page.route("**/sal-body.*.glb*", async (route) => {
  const m = /sal-body\.(rough|film)\.glb/.exec(route.request().url());
  const file = path.join(dir, `sal-body.${m[1]}.glb`);
  served.push(file);
  await route.fulfill({ status: 200, contentType: "model/gltf-binary", body: fs.readFileSync(file) });
});
// The page's own scene, camera and renderer are handed out for a second, unlit pass: each px says which mesh it is.
await page.route("**/bench.page.ts*", async (route) => {
  const got = await route.fetch();
  const text = await got.text();
  await route.fulfill({ response: got, body: text + "\n;window.__in = { scene, camera, renderer, THREE, get man() { return man; } };\n;window.__laugh = (name, step, id, frame) => { if (!bench.line(id, frame)) return false; if (!man.names.has(name)) return false; play = { name, step }; return true; };\n" });
});
const ID_PASS = () => {
  const { scene, camera, renderer, THREE } = window.__in;
  const cls = { head: [1, 0, 0], headOther: [1, 1, 0], shirt: [0, 1, 0], tie: [0, 0, 1], vest: [1, 0, 1], jacket: [0, 1, 1], other: [1, 1, 1] };
  const saved = [];
  const flat = (c, side) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c[0], c[1], c[2]), toneMapped: false, side, fog: false });
  scene.traverse((o) => {
    if (!o.isMesh || !o.geometry) return;
    const side = (Array.isArray(o.material) ? o.material[0] : o.material).side;
    const rec = { o, material: o.material, color: null };
    let under = false;
    for (let p = o; p; p = p.parent) if (p.name === "sal_head_mount") under = true;
    if (o.name === "head") o.material = flat(cls.head, side);
    else if (under) o.material = flat(cls.headOther, side);
    else if (o.name === "sal_shirt") o.material = flat(cls.shirt, side);
    else if (o.name === "sal_tie") o.material = flat(cls.tie, side);
    else if (o.name === "sal_waistcoat") o.material = flat(cls.vest, side);
    else if (o.name === "sal_jacket") o.material = flat(cls.jacket, side);
    else if (o.name === "sal_body" && window.bench.tier === "rough" && o.geometry.getAttribute("color")) {
      // The rough tier's one body: each point's kind by the file's own colour (b13717c7's palette).
      const col = o.geometry.getAttribute("color");
      const id = new Float32Array(col.count * 3);
      for (let i = 0; i < col.count; i++) {
        const r = col.getX(i), g = col.getY(i), b = col.getZ(i);
        const k = r > 0.6 && g > 0.4 && b < 0.5 ? cls.shirt : r < 0.2 && b > r && b > 0.1 ? cls.vest : r > 0.2 && r < 0.4 && b > g + 0.06 ? cls.tie : cls.other;
        id[i * 3] = k[0]; id[i * 3 + 1] = k[1]; id[i * 3 + 2] = k[2];
      }
      rec.color = col;
      o.geometry.setAttribute("color", new THREE.BufferAttribute(id, 3));
      o.material = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, side, fog: false });
    } else o.material = flat(cls.other, side);
    saved.push(rec);
  });
  const bg = scene.background;
  scene.background = new THREE.Color(0, 0, 0);
  renderer.render(scene, camera);
  const url = renderer.domElement.toDataURL("image/png");
  scene.background = bg;
  for (const r of saved) { r.o.material = r.material; if (r.color) r.o.geometry.setAttribute("color", r.color); }
  return url;
};

// A pass in which every triangle of one mesh says its own number (exact: no smoothing, no colour change), everything else black but still in the way.
const TRI_PASS = (meshName) => {
  const { scene, camera, renderer, THREE } = window.__in;
  const size = renderer.getSize(new THREE.Vector2()); const w = size.x, h = size.y;
  const rt = new THREE.WebGLRenderTarget(w, h, { samples: 0, depthBuffer: true });
  const saved = []; let target = null;
  const black = (side) => new THREE.MeshBasicMaterial({ color: 0x000000, toneMapped: false, side, fog: false });
  scene.traverse((o) => {
    if (!o.isMesh || !o.geometry) return;
    const side = (Array.isArray(o.material) ? o.material[0] : o.material).side;
    saved.push({ o, material: o.material, geometry: o.geometry });
    if (o.name === meshName && !target) {
      target = o;
      const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      const n = g.getAttribute("position").count; const col = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { const id = Math.floor(i / 3) + 1; col[i * 3] = (id & 255) / 255; col[i * 3 + 1] = ((id >> 8) & 255) / 255; col[i * 3 + 2] = ((id >> 16) & 255) / 255; }
      g.setAttribute("color", new THREE.BufferAttribute(col, 3));
      o.geometry = g;
      o.material = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, side, fog: false });
    } else o.material = black(side);
  });
  const bg = scene.background; scene.background = new THREE.Color(0, 0, 0);
  renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, camera);
  const buf = new Uint8Array(w * h * 4); renderer.readRenderTargetPixels(rt, 0, 0, w, h, buf);
  renderer.setRenderTarget(null); scene.background = bg;
  // per triangle: px count and box (picture rows from the top), rest points, drawn points in the room, the file's colour
  const g = target.geometry, pos = g.getAttribute("position"), colA = saved.find((r) => r.o === target).geometry.getAttribute("color");
  const src = saved.find((r) => r.o === target).geometry; const idx = src.index;
  const seen = new Map();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = ((h - 1 - y) * w + x) * 4; const id = buf[p] | (buf[p + 1] << 8) | (buf[p + 2] << 16);
    if (!id) continue;
    let r = seen.get(id); if (!r) { r = { t: id - 1, px: 0, x0: x, x1: x, y0: y, y1: y }; seen.set(id, r); }
    r.px++; if (x < r.x0) r.x0 = x; if (x > r.x1) r.x1 = x; if (y < r.y0) r.y0 = y; if (y > r.y1) r.y1 = y;
  }
  const v = new THREE.Vector3(); const out = [];
  for (const r of seen.values()) {
    const rest = [], room = [], cols = [], vi = [];
    for (let k = 0; k < 3; k++) {
      const i = r.t * 3 + k; rest.push([+pos.getX(i).toFixed(4), +pos.getY(i).toFixed(4), +pos.getZ(i).toFixed(4)]);
      if (target.getVertexPosition) { target.getVertexPosition(i, v); v.applyMatrix4(target.matrixWorld); } else v.fromBufferAttribute(pos, i).applyMatrix4(target.matrixWorld);
      room.push([+v.x.toFixed(4), +v.y.toFixed(4), +v.z.toFixed(4)]);
      const si = idx ? idx.getX(i) : i; vi.push(si);
      if (colA) cols.push([+colA.getX(si).toFixed(3), +colA.getY(si).toFixed(3), +colA.getZ(si).toFixed(3)]);
    }
    out.push({ ...r, rest, room, cols, vi });
  }
  // the picture of numbers as px, for reading against the other passes
  let bin = ""; const ids = new Uint8Array(w * h * 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = ((h - 1 - y) * w + x) * 4, q = (y * w + x) * 3; ids[q] = buf[p]; ids[q + 1] = buf[p + 1]; ids[q + 2] = buf[p + 2]; }
  for (let i = 0; i < ids.length; i += 32768) bin += String.fromCharCode.apply(null, ids.subarray(i, i + 32768));
  for (const r of saved) { r.o.material = r.material; r.o.geometry = r.geometry; }
  rt.dispose();
  return { w, h, tris: out, ids: btoa(bin), triangles: pos.count / 3, hasGet: !!target.getVertexPosition };
};
const save = (label, name, url) => { fs.mkdirSync(path.join(out, label), { recursive: true }); fs.writeFileSync(path.join(out, label, `${name}.png`), Buffer.from(url.split(",")[1], "base64")); };
const TURN = JSON.parse(flag("turn") ?? "[-0.6,1.25,0.9]");
const poses = (flag("poses") ?? "rest,turn,cards,laugh").split(",");
for (const tier of tiers) {
  for (const [label, bodyDir] of sets) {
    dir = bodyDir;
    const t0 = Date.now();
    await page.goto(`${base}?still=1&grade=aces&tier=${tier}`);
    await page.waitForFunction(() => window.bench && window.bench.ready, null, { timeout: 180000 });
    await page.evaluate(() => window.bench.ready);
    if (process.argv.includes("--sides")) { console.log(tier + " sides: " + JSON.stringify(await page.evaluate(() => { const r = []; window.__in.scene.traverse((o) => { if (o.isMesh && (/^sal_|^head$/.test(o.name))) { const m = Array.isArray(o.material) ? o.material[0] : o.material; r.push([o.name, m.side, m.type, !!m.transparent, o.isSkinnedMesh ? "skinned" : "", o.geometry.index ? o.geometry.index.count / 3 : o.geometry.getAttribute("position").count / 3]); } }); return r; }))); continue; }
    for (const pose of poses) for (const fov of [26.3]) {
      const got = await page.evaluate(({ pose, fov, TURN }) => {
        const b = window.bench;
        if (pose === "rest") b.rest();
        else if (pose === "turn") { b.rest(); b.lookAt(TURN[0], TURN[1], TURN[2]); }
        else if (pose === "laugh") { if (!window.__laugh("sal.action.laugh.1", 5, "F1.02", 12)) throw new Error("no laugh"); }
        else { if (!b.performance("sal.action.look-at-his-cards.2", 20)) throw new Error("no such performance"); b.lookAt(0, 0.74, -0.30); }
        b.view("head", fov);
        const picture = b.picture();
        const man = window.__in.man; const q = new window.__in.THREE.Quaternion(); const e = new window.__in.THREE.Euler();
        const turns = {}; for (const n of ["head", "neck", "chest"]) { const o = man.root.getObjectByName(n); if (o) { o.getWorldQuaternion(q); e.setFromQuaternion(q, "YXZ"); turns[n] = [e.x, e.y, e.z].map((r) => +(r * 180 / Math.PI).toFixed(1)); } }
        const hm = man.root.getObjectByName("sal_head_mount"); if (hm) { hm.getWorldQuaternion(q); e.setFromQuaternion(q, "YXZ"); turns.mount = [e.x, e.y, e.z].map((r) => +(r * 180 / Math.PI).toFixed(1)); }
        return { picture, numbers: b.numbers(), turns };
      }, { pose, fov, TURN });
      const name = `${tier}.${pose}`;
      save(label, name, got.picture);
      save(label, `${name}.id`, await page.evaluate(ID_PASS));
      const tri = await page.evaluate(TRI_PASS, tier === "rough" ? "sal_body" : "sal_shirt");
      fs.writeFileSync(path.join(out, label, `${name}.tri.json`), JSON.stringify({ w: tri.w, h: tri.h, triangles: tri.triangles, hasGet: tri.hasGet, turns: got.turns, tris: tri.tris }));
      fs.writeFileSync(path.join(out, label, `${name}.tri.rgb`), Buffer.from(tri.ids, "base64"));
      console.log(`${label} ${name}: turns (pitch, yaw, roll) ${JSON.stringify(got.turns)}; mesh triangles ${tri.triangles}, seen ${tri.tris.length}; getVertexPosition ${tri.hasGet}`);
    }
    console.log(`${label} ${tier}: ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  }
}
await browser.close();
stop();
process.exit(0);
