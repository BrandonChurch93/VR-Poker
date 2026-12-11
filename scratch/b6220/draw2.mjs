// SCRATCH B6245 (2): ONE page, ONE tick: two PLAIN stills of night.first, env SEED, at env AGE of Sal's "take the keys": the seat's eye,
// then the free camera 200 mm toward Sal and 150 mm up with the same direction of look. No pose is changed, no file of the tree is written.
// Counted in the page per still: the sleeve's pixels painted alone over all (M), where it is first as drawn (V), and what is first elsewhere.
//   node draw2.mjs <out dir> <tier>
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { launch } from "/home/user/workspace/vr/tools/lib/browser.mjs";
const ROOT = "/home/user/workspace/vr";
const out = process.argv[2];
const tier = process.argv[3] ?? "film";
const SEED = +(process.env.SEED ?? 7), AGE = +(process.env.AGE ?? 8);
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
  const T = window.__THREE, renderer = window.__rr, s = window.__gs, W = renderer.domElement.width, H = renderer.domElement.height;
  const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  const out = { stills: [], notes: [] };
  const E1 = v.still("eyes");
  s.scene.updateMatrixWorld(true); s.camera.updateMatrixWorld(true);
  const seatAt = s.camera.getWorldPosition(new T.Vector3()), seatDir = s.camera.getWorldDirection(new T.Vector3()), fov = s.camera.fov;
  // The sleeve's triangles at their drawn place.
  const arm = new Set(["upper_arm_R", "forearm_R"]);
  const tris = [], inBody = [], byMesh = {}; let elbow = null;
  s.scene.traverse((o) => {
    if (!o.isSkinnedMesh || !["sal_jacket", "sal_shirt", "sal_buttons"].includes(o.name)) return;
    const g = o.geometry, si = g.getAttribute("skinIndex"), sw = g.getAttribute("skinWeight"), ix = g.getIndex(); if (!si || !sw) return;
    if (!elbow) { const e = o.skeleton.bones.find((q) => q.name === "forearm_R"); if (e) elbow = e.getWorldPosition(new T.Vector3()); }
    const wOf = (i) => { let w = 0; for (let k = 0; k < 4; k++) { const q = o.skeleton.bones[si.getComponent(i, k)]; if (q && arm.has(q.name)) w += sw.getComponent(i, k); } return w; };
    const cnt = ix ? ix.count : si.count; let nt = 0;
    for (let t = 0; t + 2 < cnt; t += 3) {
      const i0 = ix ? ix.getX(t) : t, i1 = ix ? ix.getX(t + 1) : t + 1, i2 = ix ? ix.getX(t + 2) : t + 2;
      if (wOf(i0) <= 0.5 || wOf(i1) <= 0.5 || wOf(i2) <= 0.5) continue;
      o.getVertexPosition(i0, a).applyMatrix4(o.matrixWorld); o.getVertexPosition(i1, b).applyMatrix4(o.matrixWorld); o.getVertexPosition(i2, c).applyMatrix4(o.matrixWorld);
      const mx = (a.x + b.x + c.x) / 3, my = (a.y + b.y + c.y) / 3, mz = (a.z + b.z + c.z) / 3, r = Math.hypot(mx, mz);
      const inside = (r <= 0.6 && my < 0.752 && r >= 0.517) || (r < 0.517 && my < 0.74);
      const arr = [a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z]; tris.push(...arr); if (inside) inBody.push(...arr); nt++;
    }
    byMesh[o.name] = nt;
  });
  out.sleeveTris = tris.length / 9; out.inBodyTris = inBody.length / 9; out.byMesh = byMesh; out.elbow = elbow ? elbow.toArray() : null;
  out.inside = (() => {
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
    return { n: ins.length, byMesh, skins };
  })();
  const geoOf = (arr, pull, camAt) => { const f = new Float32Array(arr.length); for (let i = 0; i < arr.length; i += 3) { a.set(arr[i], arr[i + 1], arr[i + 2]); if (pull) { b.subVectors(camAt, a).normalize().multiplyScalar(pull); a.add(b); } f[i] = a.x; f[i + 1] = a.y; f[i + 2] = a.z; } const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(f, 3)); return g; };
  const pathOf = (o) => { const p = []; for (let q = o; q; q = q.parent) p.push(q.name || q.type); return p.reverse().slice(-3).join("/"); };
  const shot = (rt) => { const was = renderer.getRenderTarget(), tm = renderer.toneMapping, ocs = renderer.outputColorSpace; renderer.toneMapping = T.NoToneMapping; renderer.outputColorSpace = T.LinearSRGBColorSpace; renderer.setRenderTarget(rt); renderer.clear(); renderer.render(s.scene, s.camera); const buf = new Uint8Array(W * H * 4); renderer.readRenderTargetPixels(rt, 0, 0, W, H, buf); renderer.setRenderTarget(was); renderer.toneMapping = tm; renderer.outputColorSpace = ocs; return buf; };
  const count = (plain, label) => {
    s.scene.updateMatrixWorld(true); s.camera.updateMatrixWorld(true);
    const camAt = s.camera.getWorldPosition(new T.Vector3());
    const one = { label, plain, cam: { at: camAt.toArray(), dir: s.camera.getWorldDirection(new T.Vector3()).toArray(), fov: s.camera.fov } };
    if (elbow) { a.copy(elbow).project(s.camera); one.elbowPx = [Math.round(((a.x + 1) / 2) * W - 0.5), Math.round(((1 - a.y) / 2) * H - 0.5)]; }
    // C: the sleeve painted flat over all, as a still (for the count's proof).
    const gC = geoOf(tris, 0, camAt), mC = new T.MeshBasicMaterial({ color: 0xff00ff, fog: false, toneMapped: false, side: T.DoubleSide, depthTest: false, depthWrite: false, transparent: true });
    const meshC = new T.Mesh(gC, mC); meshC.frustumCulled = false; meshC.renderOrder = 99999; meshC.name = "b6245paint"; s.scene.add(meshC);
    one.C = v.still("eyes"); s.scene.remove(meshC); mC.dispose();
    // The flat pictures: by part as drawn (the sleeve's copy 0.5 mm nearer, its own colour), then the sleeve alone, then its in-body triangles alone.
    const all = []; s.scene.traverse((o) => { if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.material) all.push(o); });
    const kept = all.map((o) => o.material), vis = all.map((o) => o.visible), bg = s.scene.background, fogWas = s.scene.fog;
    all.forEach((o, j) => { if (!o.isMesh) o.visible = false; else o.material = new T.MeshBasicMaterial({ color: new T.Color(((j + 1) & 255) / 255, (((j + 1) >> 8) & 255) / 255, 0), fog: false, toneMapped: false, side: Array.isArray(kept[j]) ? T.FrontSide : kept[j].side }); });
    s.scene.background = new T.Color(0, 0, 1); s.scene.fog = null;
    const sid = all.length + 1;
    const gN = geoOf(tris, 0.0005, camAt), mN = new T.MeshBasicMaterial({ color: new T.Color((sid & 255) / 255, ((sid >> 8) & 255) / 255, 0), fog: false, toneMapped: false, side: T.DoubleSide });
    const meshN = new T.Mesh(gN, mN); meshN.frustumCulled = false; s.scene.add(meshN);
    const rt = new T.WebGLRenderTarget(W, H, { depthBuffer: true, colorSpace: T.NoColorSpace });
    const ids = shot(rt);
    all.forEach((o) => { o.visible = false; });
    const maskM = shot(rt);
    s.scene.remove(meshN);
    let maskI = null;
    if (inBody.length) { const gI = geoOf(inBody, 0, camAt); const meshI = new T.Mesh(gI, mN); meshI.frustumCulled = false; s.scene.add(meshI); maskI = shot(rt); s.scene.remove(meshI); gI.dispose(); }
    rt.dispose(); gN.dispose(); gC.dispose(); mN.dispose();
    all.forEach((o, j) => { if (o.isMesh) o.material.dispose(); o.material = kept[j]; o.visible = vis[j]; }); s.scene.background = bg; s.scene.fog = fogWas;
    const nameAt = (k) => { const id = ids[k] + ids[k + 1] * 256; return ids[k + 2] > 128 ? "(nothing)" : id === sid ? "THE SLEEVE" : all[id - 1] ? pathOf(all[id - 1]) : `id ${id}`; };
    let M = 0, I = 0; const first = {}, firstI = {}; let x0 = W, x1 = -1, y0 = H, y1 = -1; const hid = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const k = ((H - 1 - y) * W + x) * 4;
      if (maskM[k + 2] < 128) { M++; const nm = nameAt(k); first[nm] = (first[nm] ?? 0) + 1; if (/tablerail|tabletable|tablefelt/.test(nm)) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
      if (maskI && maskI[k + 2] < 128) { I++; const nm = nameAt(k); firstI[nm] = (firstI[nm] ?? 0) + 1; }
    }
    one.M = M; one.first = first; one.I = I; one.firstI = firstI; one.tableFirstBox = x1 < 0 ? null : [x0, x1, y0, y1];
    return one;
  };
  let one = null;
  try { one = count(E1, "seat"); } catch (e) { one = { label: "seat", plain: E1, error: String(e && e.stack ? e.stack : e).slice(0, 600) }; }
  out.stills.push(one);
  const place = [seatAt.x, seatAt.y + 0.15, seatAt.z + seatDir.z / Math.abs(seatDir.z) * 0.2], aim = [place[0] + seatDir.x, place[1] + seatDir.y, place[2] + seatDir.z];
  out.free = v.setCamera(place, aim, fov);
  const E2 = v.still("eyes");
  try { one = count(E2, "200 toward, 150 up"); } catch (e) { one = { label: "200 toward, 150 up", plain: E2, error: String(e && e.stack ? e.stack : e).slice(0, 600) }; }
  out.stills.push(one);
  v.setCamera(null);
  const w = v.state(); out.tick = w.tick; out.action = w.men.Sal.action; out.since = w.men.Sal.actionSince; out.W = W; out.H = H; out.seat = { at: seatAt.toArray(), dir: seatDir.toArray(), fov };
  return out;
}, { n: found.since + AGE - found.tick });
const save = (name, url) => { if (url) fs.writeFileSync(path.join(out, name), Buffer.from(url.split(",")[1], "base64")); };
got.stills.forEach((o, i) => { save(`E${i + 1}.png`, o.plain); save(`C${i + 1}.png`, o.C); delete o.plain; delete o.C; });
fs.writeFileSync(path.join(out, "draw2.json"), JSON.stringify({ tier, SEED, AGE, lost: found.lost, ...got }));
console.log(`DRAW2 ${tier} seed ${SEED} age ${AGE}: tick ${got.tick} (since ${got.since}, action "${got.action}"); sleeve triangles ${got.sleeveTris} ${JSON.stringify(got.byMesh)}, in the table's body ${got.inBodyTris}; INSIDE points ${got.inside.n} ${JSON.stringify(got.inside.byMesh)}; ${((Date.now() - t0) / 1000).toFixed(1)} s`);
for (const o of got.stills) console.log(`STILL ${o.label}: ${o.error ? "COUNT FAILED " + o.error : `eye ${o.cam.at.map((x) => (x * 1000).toFixed(1)).join(",")} fov ${o.cam.fov}; elbow px ${o.elbowPx}; M ${o.M}; first ${JSON.stringify(o.first)}; in-body px ${o.I}; first there ${JSON.stringify(o.firstI)}; table-first box ${o.tableFirstBox}`}`);
for (const l of consoleLines.filter((l) => /error/i.test(l)).slice(0, 6)) console.log("page: " + l.slice(0, 300));
await browser.close();
stop();
process.exit(0);
