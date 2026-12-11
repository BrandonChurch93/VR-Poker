// SCRATCH B6220 (4): ONE page, ONE tick: the seat's own still ("eyes") of night.first, env SEED, at env AGE of Sal's "take the keys",
// with the arm's skin points that lie inside the table's drawn rail, slab and felt painted in one flat colour. No pose is changed,
// no file of the tree is written. Kept: A (as drawn), B (paint under the depth test), C (paint over all), and a json of numbers.
//   node draw.mjs <out dir> <tier>
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { launch } from "/home/user/workspace/vr/tools/lib/browser.mjs";
const ROOT = "/home/user/workspace/vr";
const out = process.argv[2];
const tier = process.argv[3] ?? "film";
const SEED = +(process.env.SEED ?? 7), AGE = +(process.env.AGE ?? 56);
const W = 1280, H = 960, port = 4196;
const vite = spawn("./node_modules/.bin/vite", ["--port", String(port), "--strictPort", "--host", "127.0.0.1"], { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"], detached: true });
const stop = () => { try { process.kill(-vite.pid); } catch { /* gone */ } };
process.on("exit", stop);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const base = `http://127.0.0.1:${port}/`;
let up = false;
for (let i = 0; i < 240 && !up; i++) { try { up = (await fetch(base)).ok; } catch { /* not yet */ } if (!up) await wait(250); }
if (!up) { console.error("vite did not come up"); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const { browser, page, consoleLines } = await launch({ width: W, height: H });
let patched = 0;
await page.route("**/src/capture/api.ts*", async (route) => {
  const got = await route.fetch(); let text = await got.text();
  const a = "gameScene = now.scene;";
  if (text.includes(a)) { text = text.replace(a, a + " window.__gs = now.scene; window.__THREE = THREE; window.__rr = renderer;"); patched++; }
  await route.fulfill({ response: got, body: text });
});
const t0 = Date.now();
await page.goto(`${base}?mode=capture&tier=${tier}&w=${W}&h=${H}&seed=${SEED}&preset=night.first&captions=0`);
await page.waitForFunction(() => window.vrPoker, null, { timeout: 300000 });
await page.evaluate(async () => { await window.vrPoker.ready; });
console.log(`${tier} ready ${((Date.now() - t0) / 1000).toFixed(1)} s; patched ${patched}`);
const found = await page.evaluate(() => {
  const v = window.vrPoker; const auto = v.setAutoplay(true);
  const shown = (k) => v.state().game.happenings.some((h) => h.kind === k);
  let lost = -1; const t = performance.now();
  for (let i = 0; i < 400000 && !v.state().game.over; i++) { v.step(1); if (shown("keys_lost")) { lost = v.state().tick; break; } }
  let since = -1, act = "";
  for (let i = 0; i < 40 && since < 0; i++) { const sal = v.state().men && v.state().men.Sal; act = sal ? sal.action : "no men in state"; if (sal && sal.action === "take the keys") since = sal.actionSince; else v.step(1); }
  return { auto, lost, since, act, ms: performance.now() - t, tick: v.state().tick };
});
console.log(`autoplay ${found.auto}; keys_lost shown at tick ${found.lost}; "take the keys" since tick ${found.since} (action "${found.act}"); the page stands at tick ${found.tick}; stepped in ${(found.ms / 1000).toFixed(1)} s`);
if (found.since < 0) { console.log("THE ACTION WAS NOT FOUND: stopped"); await browser.close(); stop(); process.exit(2); }
const got = await page.evaluate(({ n }) => {
  const v = window.vrPoker; if (n > 0) v.step(n);
  const A = v.still("eyes");
  const T = window.__THREE, renderer = window.__rr, s = window.__gs, W = renderer.domElement.width, H = renderer.domElement.height;
  s.scene.updateMatrixWorld(true); s.camera.updateMatrixWorld(true);
  const a = new T.Vector3();
  const three = [], names = [];
  s.scene.traverse((o) => {
    if (!o.isMesh || !["tablerail", "tabletable", "tablefelt"].includes(o.name)) return;
    const g = o.geometry, pos = g.getAttribute("position"), ix = g.getIndex(); const cnt = ix ? ix.count : pos.count; const tri = new Float64Array(cnt * 3);
    for (let i = 0; i < cnt; i++) { a.fromBufferAttribute(pos, ix ? ix.getX(i) : i).applyMatrix4(o.matrixWorld); tri[i * 3] = a.x; tri[i * 3 + 1] = a.y; tri[i * 3 + 2] = a.z; }
    three.push({ name: o.name, tri, n: cnt / 3 }); names.push(`${o.name} ${cnt / 3}`);
  });
  const rayTri = (o, d, t, k) => {
    const ax = t[k], ay = t[k + 1], az = t[k + 2];
    const e1x = t[k + 3] - ax, e1y = t[k + 4] - ay, e1z = t[k + 5] - az, e2x = t[k + 6] - ax, e2y = t[k + 7] - ay, e2z = t[k + 8] - az;
    const px = d[1] * e2z - d[2] * e2y, py = d[2] * e2x - d[0] * e2z, pz = d[0] * e2y - d[1] * e2x;
    const det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-14) return -1;
    const inv = 1 / det, tx = o[0] - ax, ty = o[1] - ay, tz = o[2] - az; const u = (tx * px + ty * py + tz * pz) * inv; if (u < 0 || u > 1) return -1;
    const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x; const w = (d[0] * qx + d[1] * qy + d[2] * qz) * inv; if (w < 0 || u + w > 1) return -1;
    const tt = (e2x * qx + e2y * qy + e2z * qz) * inv; return tt > 1e-7 ? tt : -1;
  };
  const anyHit = (o, d) => { for (const b of three) for (let k = 0; k < b.n; k++) if (rayTri(o, d, b.tri, k * 9) > 0) return true; return false; };
  const arm = new Set(["upper_arm_R", "forearm_R"]);
  const ins = [], skins = [], byMesh = {};
  s.scene.traverse((o) => {
    if (!o.isSkinnedMesh || !o.name.startsWith("sal_")) return;
    const si = o.geometry.getAttribute("skinIndex"), sw = o.geometry.getAttribute("skinWeight"); if (!si || !sw) return;
    let npts = 0;
    for (let i = 0; i < si.count; i++) {
      let w = 0; for (let k = 0; k < 4; k++) { const b = o.skeleton.bones[si.getComponent(i, k)]; if (b && arm.has(b.name)) w += sw.getComponent(i, k); }
      if (w <= 0.5) continue; npts++;
      o.getVertexPosition(i, a).applyMatrix4(o.matrixWorld);
      const r = Math.hypot(a.x, a.z); if (r > 0.64 || a.y > 0.7535) continue;
      const p = [a.x, a.y, a.z];
      if (anyHit(p, [0, 1, 0]) && anyHit(p, [a.x / r, 0, a.z / r])) { ins.push(p); byMesh[o.name] = (byMesh[o.name] ?? 0) + 1; }
    }
    if (npts) skins.push(`${o.name} ${npts}`);
  });
  const camAt = s.camera.getWorldPosition(new T.Vector3());
  const px = ins.map((p) => { a.set(p[0], p[1], p[2]).project(s.camera); return [Math.round(((a.x + 1) / 2) * W - 0.5), Math.round(((1 - a.y) / 2) * H - 0.5)]; });
  const flat = new Float32Array(ins.length * 3);
  ins.forEach((p, i) => { a.set(p[0], p[1], p[2]); const d = new T.Vector3().subVectors(camAt, a).normalize().multiplyScalar(0.0005); flat[i * 3] = p[0] + d.x; flat[i * 3 + 1] = p[1] + d.y; flat[i * 3 + 2] = p[2] + d.z; });
  const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.BufferAttribute(flat, 3));
  const mat = new T.PointsMaterial({ color: 0xff00ff, size: 3, sizeAttenuation: false, fog: false, toneMapped: false });
  const pts = new T.Points(geo, mat); pts.frustumCulled = false; pts.name = "b6220paint"; s.scene.add(pts);
  const B = ins.length ? v.still("eyes") : A;
  mat.depthTest = false; mat.depthWrite = false; mat.transparent = true; mat.needsUpdate = true; pts.renderOrder = 99999;
  const C = ins.length ? v.still("eyes") : A;
  s.scene.remove(pts); geo.dispose(); mat.dispose();
  // What is drawn at each inside point's pixel: one flat-colour picture by part (every mesh its own colour, no light, no fog).
  const all = []; s.scene.traverse((o) => { if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.material) all.push(o); });
  const pathOf = (o) => { const p = []; for (let q = o; q; q = q.parent) p.push(q.name || q.type); return p.reverse().slice(-3).join("/"); };
  const kept = all.map((o) => o.material), vis = all.map((o) => o.visible), bg = s.scene.background, fog = s.scene.fog;
  all.forEach((o, j) => { if (!o.isMesh) o.visible = false; else o.material = new T.MeshBasicMaterial({ color: new T.Color(((j + 1) & 255) / 255, (((j + 1) >> 8) & 255) / 255, 0), fog: false, toneMapped: false, side: Array.isArray(kept[j]) ? T.FrontSide : kept[j].side }); });
  s.scene.background = new T.Color(0, 0, 1); s.scene.fog = null;
  const rt = new T.WebGLRenderTarget(W, H, { depthBuffer: true, colorSpace: T.NoColorSpace }); const was = renderer.getRenderTarget(); const tm = renderer.toneMapping; const ocs = renderer.outputColorSpace; renderer.toneMapping = T.NoToneMapping; renderer.outputColorSpace = T.LinearSRGBColorSpace;
  renderer.setRenderTarget(rt); renderer.clear(); renderer.render(s.scene, s.camera);
  const buf = new Uint8Array(W * H * 4); renderer.readRenderTargetPixels(rt, 0, 0, W, H, buf); renderer.setRenderTarget(was); renderer.toneMapping = tm; renderer.outputColorSpace = ocs; rt.dispose();
  all.forEach((o, j) => { o.material.dispose(); o.material = kept[j]; o.visible = vis[j]; }); s.scene.background = bg; s.scene.fog = fog;
  const atPx = {}; let offFrame = 0;
  for (const [x, y] of px) { if (x < 0 || y < 0 || x >= W || y >= H) { offFrame++; continue; } const k = ((H - 1 - y) * W + x) * 4; const id = buf[k] + buf[k + 1] * 256 - 1; const nm = buf[k + 2] > 128 ? "(nothing)" : all[id] ? pathOf(all[id]) : `id ${id}`; atPx[nm] = (atPx[nm] ?? 0) + 1; }
  const w = v.state();
  return { A, B, C, tick: w.tick, action: w.men.Sal.action, since: w.men.Sal.actionSince, n: ins.length, byMesh, skins, names, px, atPx, offFrame, W, H,
    cam: { fov: s.camera.fov, at: camAt.toArray(), q: s.camera.getWorldQuaternion(new T.Quaternion()).toArray() } };
}, { n: found.since + AGE - found.tick });
const save = (name, url) => fs.writeFileSync(path.join(out, name), Buffer.from(url.split(",")[1], "base64"));
save("A.png", got.A); save("B.png", got.B); save("C.png", got.C);
const { A, B, C, ...rest } = got;
fs.writeFileSync(path.join(out, "draw.json"), JSON.stringify({ tier, SEED, AGE, lost: found.lost, ...rest }));
console.log(`DRAW ${tier} seed ${SEED} age ${AGE}: tick ${got.tick} (since ${got.since}, action "${got.action}"); table meshes ${got.names.join(", ")}; arm skin ${got.skins.join(", ")}; INSIDE ${got.n} by mesh ${JSON.stringify(got.byMesh)}; at the points' pixels ${JSON.stringify(got.atPx)}; off the frame ${got.offFrame}; eye ${got.cam.at.map((x) => (x * 1000).toFixed(1))} fov ${got.cam.fov}; ${((Date.now() - t0) / 1000).toFixed(1)} s`);
for (const l of consoleLines.filter((l) => /error/i.test(l)).slice(0, 6)) console.log("page: " + l.slice(0, 300));
await browser.close();
stop();
process.exit(0);
