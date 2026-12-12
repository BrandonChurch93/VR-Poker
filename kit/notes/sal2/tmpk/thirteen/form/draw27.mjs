// SCRATCH after B3618 (2) (draw5.mjs with a list of ages to keep, env KEEP): ticks of a take-off on one tier from the seat (the page's own still "eyes").
// night.later seed 1987, the clippers bought on tick 30, named for the take-off after 600 ticks (as
// tests/scene.sal.head-takeoff-calledoff.test.ts stages it); one still per age 0..AGES.
//   node draw5.mjs <out dir> [tier]
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { launch } from "/home/user/workspace/vr/tools/lib/browser.mjs";
const ROOT = "/home/user/workspace/vr";
const out = process.argv[2];
const tier = process.argv[3] ?? "film";
const port = 4197;
const vite = spawn("./node_modules/.bin/vite", ["--port", String(port), "--strictPort", "--host", "127.0.0.1"], { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"], detached: true });
const stop = () => { try { process.kill(-vite.pid); } catch { /* gone */ } };
process.on("exit", stop);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const base = `http://127.0.0.1:${port}/`;
let up = false;
for (let i = 0; i < 240 && !up; i++) { try { up = (await fetch(base)).ok; } catch { /* not yet */ } if (!up) await wait(250); }
if (!up) { console.error("vite did not come up"); process.exit(1); }
const KEEP = new Set((process.env.KEEP ?? '16,17,36,40,48,59,60,61,64').split(',').map(Number));
const SEAT = !!process.env.SEAT; const CLOSE = !SEAT;
const W = +(process.env.W ?? (SEAT ? 1280 : 768)), H = +(process.env.H ?? (SEAT ? 960 : 768)), AGES = +(process.env.AGES ?? 7);
fs.mkdirSync(out, { recursive: true });
const save = (name, url) => fs.writeFileSync(path.join(out, name), Buffer.from(url.split(",")[1], "base64"));
const { browser, page, consoleLines } = await launch({ width: W, height: H });
let patched = 0;
await page.route("**/src/capture/api.ts*", async (route) => {
  const got = await route.fetch();
  let text = await got.text();
  const a = "gameScene = now.scene;";
  if (text.includes(a)) { text = text.replace(a, a + " window.__gs = now.scene; window.__THREE = THREE; window.__rr = renderer;"); patched++; }
  await route.fulfill({ response: got, body: text });
});
const t0 = Date.now();
await page.goto(`${base}?mode=capture&tier=${tier}&w=${W}&h=${H}&seed=1987&preset=night.later${CLOSE ? '&line=D2.10' : ''}&captions=0`);
await page.waitForFunction(() => window.vrPoker, null, { timeout: 300000 });
await page.evaluate(async () => { await window.vrPoker.ready; });
console.log(`${tier} ready ${((Date.now() - t0) / 1000).toFixed(1)} s; patched ${patched}`);

// SCRATCH B4039 (1): the collar's outline and the head's width in one view: the still, a mask of the cream
// shirt (collar and front) and a mask of the head's skin, both with every other mesh drawn black in front.
// env CAMS = JSON {pos,target,fov}; env FORM = JSON of a form trial (draw alone).
const CAMS = JSON.parse(process.env.CAMS ?? '{"pos":[0,1.25,0.90],"target":[0.03,1.16,-0.58],"fov":30}');
const FORM = process.env.FORM ? JSON.parse(process.env.FORM) : null;
await page.evaluate((n) => { window.__names = n; }, !!process.env.NAMES);
await page.evaluate((n) => { window.__probe = n; }, !!process.env.PROBE);
await page.evaluate((n) => { window.__pre = n; }, process.env.PRE !== "0"); // B4547: one still before the fitting, unless PRE=0
await page.evaluate((n) => { window.__outgeom = n; }, !!process.env.OUTGEOM);
await page.evaluate((n) => { window.__parts = n; }, process.env.PARTS ? JSON.parse(process.env.PARTS) : null);
const GEOM = process.env.GEOM ? JSON.parse(fs.readFileSync(process.env.GEOM, "utf8")) : null;
const got = await page.evaluate(({ tier, cam, form, geom }) => {
  const v = window.vrPoker, T = window.__THREE, renderer = window.__rr, s = window.__gs;
  if (!cam.seat) v.setCamera(cam.pos, cam.target, cam.fov);
  // B4395 (3) print: the form was fitted in the state the page stands in after ready, not in the pose the still draws. PRE=1: one still first, so that the men stand as the still draws them when the form is fitted.
  if (window.__pre) v.still("eyes");
  const shots = {}, lines = []; let parts = null; let partsRun = null;
  const all = []; s.scene.traverse((o) => { if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.material) all.push(o); });
  // B4547: the head's points in the room at the fitting; after the still the largest move is printed, and a draw with more than 0.1 mm is not for a sheet.
  const headFit = all.find((m) => { if (m.name !== "head") return false; for (let p = m.parent; p; p = p.parent) if (p.name === "sal_head_mount") return true; return false; });
  const headAt = () => { if (!headFit) return null; s.scene.updateMatrixWorld(true); const hp0 = headFit.geometry.getAttribute("position"); const o = new Float32Array(hp0.count * 3); const t3 = new T.Vector3(); for (let i = 0; i < hp0.count; i++) { headFit.getVertexPosition(i, t3).applyMatrix4(headFit.matrixWorld); o[i * 3] = t3.x; o[i * 3 + 1] = t3.y; o[i * 3 + 2] = t3.z; } return o; };
  const headWas = form || geom ? headAt() : null; let headMove = null;
  const sal = all.filter((o) => /^sal/i.test(o.name));
  lines.push("sal meshes: " + sal.map((o) => `${o.name}(${o.geometry.getAttribute("position").count}${o.geometry.getAttribute("color") ? ",col" : ""}${o.isSkinnedMesh ? ",skin" : ""})`).join(" "));
  { const cnt = new Map(); for (const o of all) { let p = o, path = []; for (let k = 0; k < 4 && p; k++, p = p.parent) path.push(p.name || p.type); const key = path.join("<"); cnt.set(key, (cnt.get(key) ?? 0) + 1); } if (window.__names) lines.push("all: " + [...cnt].map(([k, c]) => k + " x" + c).join(" | ")); }
  const shirtName = tier === "film" ? "sal_shirt" : "sal_body";
  const shirt = all.find((o) => o.isMesh && o.name === shirtName);
  if (!shirt) return { error: "no mesh " + shirtName, lines };
  // the shirt's islands (faces joined by a shared place); the two wings: over 200 vertices, y from about 0.939 to about 1.078
  const g = shirt.geometry; let pos = g.getAttribute("position"), idx = g.index, n = pos.count;
  const par = new Int32Array(n); for (let i = 0; i < n; i++) par[i] = i;
  const find = (a) => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; };
  const join = (a, b) => { a = find(a); b = find(b); if (a !== b) par[b] = a; };
  const at = new Map();
  for (let i = 0; i < n; i++) { const k = `${Math.round(pos.getX(i) * 20000)},${Math.round(pos.getY(i) * 20000)},${Math.round(pos.getZ(i) * 20000)}`; const w = at.get(k); if (w === undefined) at.set(k, i); else join(w, i); }
  const tris = idx ? idx.count / 3 : n / 3; const vi = (t, k) => (idx ? idx.getX(t * 3 + k) : t * 3 + k);
  for (let t = 0; t < tris; t++) { join(vi(t, 0), vi(t, 1)); join(vi(t, 0), vi(t, 2)); }
  const box = new Map();
  for (let i = 0; i < n; i++) { const r = find(i); let q = box.get(r); if (!q) { q = { c: 0, y0: 9, y1: -9, x0: 9, x1: -9 }; box.set(r, q); } q.c++; q.y0 = Math.min(q.y0, pos.getY(i)); q.y1 = Math.max(q.y1, pos.getY(i)); q.x0 = Math.min(q.x0, pos.getX(i)); q.x1 = Math.max(q.x1, pos.getX(i)); }
  const wingRoots = new Set([...box].filter(([, q]) => q.c > 200 && Math.abs(q.y0 - 0.939) < 0.004 && Math.abs(q.y1 - 1.078) < 0.004 && q.x1 - q.x0 < 0.13).map(([r]) => r));
  const wing = []; for (let i = 0; i < n; i++) if (wingRoots.has(find(i))) wing.push(i);
  lines.push(`wings: ${wingRoots.size} islands, ${wing.length} vertices`);
  const proj = (i) => { const p = new T.Vector3(); if (shirt.isSkinnedMesh && shirt.getVertexPosition) shirt.getVertexPosition(i, p); else p.fromBufferAttribute(pos, i); p.applyMatrix4(shirt.matrixWorld); const w = p.clone(); p.project(s.camera); return [(p.x + 1) / 2 * cam.w, (1 - p.y) / 2 * cam.h, w.x, w.y, w.z]; };
  s.scene.updateMatrixWorld(true); s.camera.updateMatrixWorld(true);
  let dump = null;
  if (cam.dump) dump = wing.map((i) => [pos.getX(i), pos.getY(i), pos.getZ(i), ...proj(i)].map((x) => +x.toFixed(4)));
  let pos0 = Float32Array.from(pos.array);
  if (geom) {
    // SCRATCH B4246: the cloth's whole state as the Node bench made it (tests/zz.wingbench.test.ts, GEOM=<form>): every
    // attribute, the morphs and the index are put in the mesh's place. Held first: the same mesh, the same counts, and the
    // points that are not of the wings where they stand.
    const base = idx ? idx.count : n;
    if (geom.mesh !== shirtName || geom.baseCount !== n || geom.baseIndex !== base) return { error: `geom is of ${geom.mesh} ${geom.baseCount} points ${geom.baseIndex} corners; the page has ${shirtName} ${n} points ${base} corners`, lines };
    const isW = new Uint8Array(n); for (const i of wing) isW[i] = 1;
    let off = 0, movedW = 0, mostW = 0; const GP = geom.arrs.position.data;
    for (let i = 0; i < n; i++) { const d = Math.hypot(GP[i * 3] - pos.getX(i), GP[i * 3 + 1] - pos.getY(i), GP[i * 3 + 2] - pos.getZ(i)); if (!isW[i]) off = Math.max(off, d); else { if (d > 1e-5) movedW++; mostW = Math.max(mostW, d); } }
    if (off > 2e-5) return { error: `geom: a point outside the wings stands ${(off * 1000).toFixed(3)} mm off the page's`, lines };
    for (const k of Object.keys(geom.arrs)) { const was = g.getAttribute(k); if (!was) return { error: "geom: the page's mesh has no attribute " + k, lines }; const A = geom.arrs[k]; g.setAttribute(k, new T.BufferAttribute(new was.array.constructor(A.data), A.size, was.normalized)); }
    for (const k of Object.keys(geom.morphs ?? {})) { const was = g.morphAttributes[k]; g.morphAttributes[k] = geom.morphs[k].map((A, j) => new T.BufferAttribute(new was[j].array.constructor(A.data), A.size, was[j].normalized)); }
    g.setIndex(geom.index); g.computeBoundingSphere(); g.computeBoundingBox();
    pos = g.getAttribute("position"); idx = g.index; const n0 = n; n = pos.count;
    for (let i = n0; i < n; i++) wing.push(i);
    pos0 = Float32Array.from(pos.array);
    s.scene.updateMatrixWorld(true);
    lines.push(`geom ${geom.form.name}: ${n0} -> ${n} points, ${base / 3} -> ${geom.index.length / 3} triangles; ${movedW} wing points moved, the most ${(mostW * 1000).toFixed(1)} mm; points outside the wings off by ${(off * 1e6).toFixed(1)} um at most; ${JSON.stringify(geom.form)}`);
  }
  if (form) {
    // B4421: the file's normals and places before the form, so that only the moved and the added points get normals made again.
    const nrmF = g.getAttribute("normal") ? Float32Array.from(g.getAttribute("normal").array) : null; const posF = Float32Array.from(pos.array); const nF = pos.count;
    // SCRATCH B4039 (1) form trial, the draw alone: each wing's vertices move by w * (side * form.dx, form.dy, form.dz);
    // w = smooth(h) * smooth(u), h = the height over the point's level (form.y0 to form.y1), u = how far out (form.x0 to form.x1)
    const sm = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
    let c = 0, far = 0;
    if (form.facing) {
      // SCRATCH B4724 (the next ONE change, the facing's front ends alone; draw alone): the facing = the shirt's level cloth from the collar
      // band out toward the coat's collar (film: the island about 0.45 m broad at y 1.063 to 1.092; rough: its two kept ends, the islands of
      // 20 points or more at y 1.060 to 1.078 that reach past |x| 0.15). Each of its points within F.a0 deg of the middle of his front goes
      // in, level, to the facing's own inner edge at its angle (the least radius of the facing's points within F.win deg, about x 0, z F.cz);
      // from F.a0 to F.a1 deg the share falls to 0. No other point is moved.
      const F = form.facing; const cz = F.cz ?? -0.021, a0 = F.a0 ?? 80, a1 = F.a1 ?? 110, win = F.win ?? 8;
      const roots = new Set([...box].filter(([, q]) => (tier === "film" ? q.x1 - q.x0 > 0.4 && q.y0 > 1.058 && q.y1 < 1.096 && q.c > 300 : q.c >= 20 && q.y0 >= 1.06 && q.y1 <= 1.078 && Math.max(-q.x0, q.x1) > 0.15)).map(([r]) => r));
      const fp = []; for (let i = 0; i < n; i++) if (roots.has(find(i))) fp.push(i);
      const A = fp.map((i) => Math.atan2(pos.getX(i), pos.getZ(i) - cz) * 180 / Math.PI), R = fp.map((i) => Math.hypot(pos.getX(i), pos.getZ(i) - cz));
      let mv = 0, most = 0; const out = [];
      for (let k = 0; k < fp.length; k++) { const w = 1 - sm((Math.abs(A[k]) - a0) / (a1 - a0)); if (w <= 0) continue; let rin = R[k], yin = pos.getY(fp[k]);
        if (F.tab) { // the inner edge read from the film file (|angle| deg, radius, height), the same for both sides and both tiers
          const t = F.tab, aa = Math.abs(A[k]); let q = 0; while (q < t.length - 2 && t[q + 1][0] < aa) q++; const u = Math.min(1, Math.max(0, (aa - t[q][0]) / (t[q + 1][0] - t[q][0]))); rin = t[q][1] + (t[q + 1][1] - t[q][1]) * u; yin = t[q][2] + (t[q + 1][2] - t[q][2]) * u;
        } else for (let j = 0; j < fp.length; j++) if (Math.abs(A[j] - A[k]) <= win && R[j] < rin) rin = R[j];
        const r2 = F.tab ? R[k] + (rin - R[k]) * w : rin + (R[k] - rin) * (1 - w); const s = R[k] > 1e-9 ? r2 / R[k] : 1; const i = fp[k]; const y2 = pos.getY(i) + (yin - pos.getY(i)) * w; out.push([i, pos.getX(i) * s, y2, cz + (pos.getZ(i) - cz) * s]); const dd = Math.hypot(R[k] - r2, y2 - pos.getY(i)); if (dd > 1e-7) { mv++; most = Math.max(most, dd); } }
      for (const [i, x, y, z] of out) pos.setXYZ(i, x, y, z);
      lines.push(`facing (B4724): ${roots.size} islands, ${fp.length} points; ${mv} moved in to the facing's inner edge, the most ${(most * 1000).toFixed(1)} mm; within ${a0} deg whole, to ${a1} deg none; axis x 0, z ${cz}; ${F.tab ? `the inner edge from a table of ${F.tab.length} places` : `the inner edge from the facing's own points within ${win} deg`}`);
    }
    for (const i of wing) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i); const h = sm((y - form.y0) / (form.y1 - form.y0)), u = form.x1 > form.x0 ? sm((Math.abs(x) - form.x0) / (form.x1 - form.x0)) : 1; const w = Math.pow(h, form.ph ?? 1) * Math.pow(u, form.pu ?? 1); if (w <= 0) continue; const sd = x < 0 ? -1 : 1; pos.setXYZ(i, x + sd * form.dx * w + (form.ox ? sd * form.ox.d * sm((Math.abs(x) - form.ox.a) / (form.ox.b - form.ox.a)) * sm((y - form.ox.y0) / (form.ox.y1 - form.ox.y0)) * (form.ox.t0 != null ? 1 - sm((y - form.ox.t0) / (form.ox.t1 - form.ox.t0)) : 1) : 0), y + form.dy * w, z + (form.dz ?? 0) * (form.dzp ? Math.pow(h, form.dzp) * Math.pow(u, form.pu ?? 1) : w) + (form.dz2 ?? 0) * (form.z2y0 != null ? sm((y - form.z2y0) / (form.z2y1 - form.z2y0)) : Math.pow(h, form.dz2p ?? 6)) * u + (form.wrap ? form.wrap * h * sm((Math.abs(x) - form.wx0) / (form.wx1 - form.wx0)) : 0) + (form.pk ? (form.pk.zt != null ? -Math.max(0, z - form.pk.zt) : form.pk.d) * sm((y - form.pk.y0) / (form.pk.y1 - form.pk.y0)) * sm((Math.abs(x) - form.pk.xa) / (form.pk.xb - form.pk.xa)) * (1 - sm((Math.abs(x) - form.pk.xc) / (form.pk.xd - form.pk.xc))) : 0)); c++; far = Math.max(far, w); }
    if (form.ray) {
      // SCRATCH B4739 (4), the wing in depth (draw alone): each lifted wing point goes back along the ray of the room's eye form.ray.eye
      // through it, form.ray.d m times its lift's weight w (the same w as the lift's). From that eye its place in the picture stays.
      s.scene.updateMatrixWorld(true); shirt.skeleton?.update();
      const eyeR = new T.Vector3(...form.ray.eye), W0 = new T.Vector3(), W1 = new T.Vector3();
      const wAt = (i, out) => { if (shirt.isSkinnedMesh && shirt.getVertexPosition) shirt.getVertexPosition(i, out); else out.fromBufferAttribute(pos, i); return out.applyMatrix4(shirt.matrixWorld); };
      let rc = 0, rmost = 0, off = 0, kept = 0, rz = 0; const movedK = [], locK = []; const by = {}; const TR = [], TN = [];
      if (form.ray.keep != null) { /* the room's triangles near the wing, once (world places at this tick) */
        const bx = new T.Box3(); for (const i of wing) bx.expandByPoint(wAt(i, W0)); bx.expandByScalar(form.ray.d + 0.08); const va = new T.Vector3(), vb = new T.Vector3(), vc = new T.Vector3();
        s.scene.traverse((o) => { if (!o.isMesh || o === shirt || !o.visible) return; for (let q = o.parent; q; q = q.parent) if (!q.visible) return;
          const gp = o.geometry.getAttribute("position"); if (!gp) return; const sph = new T.Sphere(); if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); sph.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld); if (!o.isSkinnedMesh && !bx.intersectsSphere(sph)) return;
          const wp = new Float32Array(gp.count * 3); const inb = new Uint8Array(gp.count); for (let k = 0; k < gp.count; k++) { if (o.isSkinnedMesh && o.getVertexPosition) o.getVertexPosition(k, va); else va.fromBufferAttribute(gp, k); va.applyMatrix4(o.matrixWorld); wp[k * 3] = va.x; wp[k * 3 + 1] = va.y; wp[k * 3 + 2] = va.z; inb[k] = bx.containsPoint(va) ? 1 : 0; }
          const ix = o.geometry.index; const nt = (ix ? ix.count : gp.count) / 3; for (let f = 0; f < nt; f++) { const i0 = ix ? ix.getX(f * 3) : f * 3, i1 = ix ? ix.getX(f * 3 + 1) : f * 3 + 1, i2 = ix ? ix.getX(f * 3 + 2) : f * 3 + 2; if (!(inb[i0] || inb[i1] || inb[i2])) continue; TR.push(wp[i0 * 3], wp[i0 * 3 + 1], wp[i0 * 3 + 2], wp[i1 * 3], wp[i1 * 3 + 1], wp[i1 * 3 + 2], wp[i2 * 3], wp[i2 * 3 + 1], wp[i2 * 3 + 2]); TN.push(o.name); } });
        lines.push(`ray keep: ${TN.length} triangles of the room near the wing`); }
      const firstHit = (O, Dv, near, far, only) => { let best = Infinity, bn = null; for (let f = 0; f < TN.length; f++) { if (only && TN[f] !== only) continue; const k = f * 9; const e1x = TR[k + 3] - TR[k], e1y = TR[k + 4] - TR[k + 1], e1z = TR[k + 5] - TR[k + 2], e2x = TR[k + 6] - TR[k], e2y = TR[k + 7] - TR[k + 1], e2z = TR[k + 8] - TR[k + 2];
          const px = Dv.y * e2z - Dv.z * e2y, py = Dv.z * e2x - Dv.x * e2z, pz = Dv.x * e2y - Dv.y * e2x; const det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-14) continue; const inv = 1 / det;
          const tx = O.x - TR[k], ty = O.y - TR[k + 1], tz = O.z - TR[k + 2]; const u2 = (tx * px + ty * py + tz * pz) * inv; if (u2 < 0 || u2 > 1) continue;
          const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x; const v2 = (Dv.x * qx + Dv.y * qy + Dv.z * qz) * inv; if (v2 < 0 || u2 + v2 > 1) continue;
          const tt = (e2x * qx + e2y * qy + e2z * qz) * inv; if (tt > near && tt < far && tt < best) { best = tt; bn = TN[f]; } } return bn ? { distance: best, name: bn } : null; };
      for (const i of wing) { const xf = posF[i * 3], yf = posF[i * 3 + 1]; const h = sm((yf - form.y0) / (form.y1 - form.y0)), u = form.x1 > form.x0 ? sm((Math.abs(xf) - form.x0) / (form.x1 - form.x0)) : 1; const w = Math.pow(h, form.ray.ph ?? form.ph ?? 1) * Math.pow(u, form.ray.pu ?? form.pu ?? 1); if (w <= 0) continue;
        const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i); wAt(i, W0); const e = 1e-3; const J = [];
        for (let c2 = 0; c2 < 3; c2++) { pos.setXYZ(i, x + (c2 === 0 ? e : 0), y + (c2 === 1 ? e : 0), z + (c2 === 2 ? e : 0)); wAt(i, W1); J.push([(W1.x - W0.x) / e, (W1.y - W0.y) / e, (W1.z - W0.z) / e]); }
        let dWant = form.ray.d * w;
        if (form.ray.rin != null && TN.length) { /* SCRATCH draw27: the move falls off outward: 1 where the eye's ray through the point meets the head, 0 where the head is form.ray.rin m or more inward (toward his middle, in the room's x) of it */
          let sIn = form.ray.rin; const sg = Math.sign(W0.x) || 1; const Pq = new T.Vector3();
          for (let q = 0; q <= 8; q++) { const sq = form.ray.rin * q / 8; Pq.set(W0.x - sg * sq, W0.y, W0.z).sub(eyeR); const tq = Pq.length(); Pq.normalize(); const hq = firstHit(eyeR, Pq, 0.05, tq + 0.3, "head"); if (hq) { sIn = sq; break; } }
          const w2 = 1 - sm(sIn / form.ray.rin); dWant *= w2; if (w2 <= 0) rz++; }
        if (form.ray.keep != null) { /* SCRATCH draw27: the point stops form.ray.keep m in front of the first thing of the room (the shirt aside) that the eye's ray meets behind it */
          const dirK = W0.clone().sub(eyeR); const t0 = dirK.length(); dirK.normalize();
          const hit = firstHit(eyeR, dirK, t0 + 1e-4, t0 + form.ray.d + 0.05); if (hit) { const room = hit.distance - t0 - form.ray.keep; if (room < dWant) { dWant = Math.max(0, room); kept++; by[hit.name] = (by[hit.name] ?? 0) + 1; } } }
        const want = W0.clone().sub(eyeR).normalize().multiplyScalar(dWant);
        const m3 = new T.Matrix3().set(J[0][0], J[1][0], J[2][0], J[0][1], J[1][1], J[2][1], J[0][2], J[1][2], J[2][2]).invert(); const dl = want.clone().applyMatrix3(m3);
        pos.setXYZ(i, x + dl.x, y + dl.y, z + dl.z); wAt(i, W1); off = Math.max(off, W1.clone().sub(W0).sub(want).length()); rc++; rmost = Math.max(rmost, dWant); if (TN.length) { movedK.push(i, W0.x, W0.y, W0.z, W1.x, W1.y, W1.z); locK.push(x, y, z, dl.x, dl.y, dl.z); } }
      if (TN.length) { /* the moved points against the room's triangles near the wing: the least way, before and after, by the thing's name */
        const dist = (px, py, pz, k) => { const ax = TR[k], ay = TR[k + 1], az = TR[k + 2], abx = TR[k + 3] - ax, aby = TR[k + 4] - ay, abz = TR[k + 5] - az, acx = TR[k + 6] - ax, acy = TR[k + 7] - ay, acz = TR[k + 8] - az; const apx = px - ax, apy = py - ay, apz = pz - az;
          const d1 = abx * apx + aby * apy + abz * apz, d2 = acx * apx + acy * apy + acz * apz; let cx, cy, cz;
          if (d1 <= 0 && d2 <= 0) { cx = ax; cy = ay; cz = az; } else { const bpx = apx - abx, bpy = apy - aby, bpz = apz - abz; const d3 = abx * bpx + aby * bpy + abz * bpz, d4 = acx * bpx + acy * bpy + acz * bpz;
            if (d3 >= 0 && d4 <= d3) { cx = ax + abx; cy = ay + aby; cz = az + abz; } else { const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); cx = ax + v * abx; cy = ay + v * aby; cz = az + v * abz; } else { const cpx = apx - acx, cpy = apy - acy, cpz = apz - acz; const d5 = abx * cpx + aby * cpy + abz * cpz, d6 = acx * cpx + acy * cpy + acz * cpz;
              if (d6 >= 0 && d5 <= d6) { cx = ax + acx; cy = ay + acy; cz = az + acz; } else { const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w2 = d2 / (d2 - d6); cx = ax + w2 * acx; cy = ay + w2 * acy; cz = az + w2 * acz; } else { const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w2 = (d4 - d3) / (d4 - d3 + d5 - d6); cx = ax + abx + w2 * (acx - abx); cy = ay + aby + w2 * (acy - aby); cz = az + abz + w2 * (acz - abz); } else { const dn = 1 / (va + vb + vc), v = vb * dn, w2 = vc * dn; cx = ax + abx * v + acx * w2; cy = ay + aby * v + acy * w2; cz = az + abz * v + acz * w2; } } } } } }
          return Math.hypot(px - cx, py - cy, pz - cz); };
        if (form.ray.near != null) { /* SCRATCH draw27: a moved point that stands nearer than form.ray.near m to a thing of the room AND nearer than before goes forward again along its ray (6 halvings) to where it does not */
          const least = (px, py, pz) => { let b = Infinity; for (let f = 0; f < TN.length; f++) { const a = dist(px, py, pz, f * 9); if (a < b) b = a; } return b; }; let gd = 0, gz = 0;
          for (let m = 0, l = 0; m < movedK.length; m += 7, l += 6) { const b1 = least(movedK[m + 4], movedK[m + 5], movedK[m + 6]); if (b1 >= form.ray.near) continue; const b0 = least(movedK[m + 1], movedK[m + 2], movedK[m + 3]); if (b1 >= b0 - 1e-6) continue; const lim = Math.min(form.ray.near, b0 - 1e-6); const i = movedK[m];
            let lo = 0, hi = 1; for (let r = 0; r < 6; r++) { const md = (lo + hi) / 2; pos.setXYZ(i, locK[l] + locK[l + 3] * md, locK[l + 1] + locK[l + 4] * md, locK[l + 2] + locK[l + 5] * md); wAt(i, W1); if (least(W1.x, W1.y, W1.z) >= lim) lo = md; else hi = md; }
            pos.setXYZ(i, locK[l] + locK[l + 3] * lo, locK[l + 1] + locK[l + 4] * lo, locK[l + 2] + locK[l + 5] * lo); wAt(i, W1); movedK[m + 4] = W1.x; movedK[m + 5] = W1.y; movedK[m + 6] = W1.z; gd++; if (lo === 0) gz++; }
          lines.push(`ray near: ${gd} moved points brought forward again along their rays to stand no nearer than ${(form.ray.near * 1000).toFixed(1)} mm (or than before); ${gz} of them back to where they stood`); }
        const st = {}; for (let m = 0; m < movedK.length; m += 7) { const b0 = {}, b1 = {}; for (let f = 0; f < TN.length; f++) { const nm = TN[f]; const a0 = dist(movedK[m + 1], movedK[m + 2], movedK[m + 3], f * 9), a1 = dist(movedK[m + 4], movedK[m + 5], movedK[m + 6], f * 9); if (!(a0 >= b0[nm])) b0[nm] = a0; if (!(a1 >= b1[nm])) b1[nm] = a1; }
          for (const nm of Object.keys(b1)) { const q = (st[nm] ??= { l0: Infinity, l1: Infinity, u1: 0, u2: 0, nearer1: 0 }); q.l0 = Math.min(q.l0, b0[nm]); q.l1 = Math.min(q.l1, b1[nm]); if (b1[nm] < 0.001) q.u1++; if (b1[nm] < 0.002) q.u2++; if (b1[nm] < 0.001 && b1[nm] < b0[nm] - 1e-6) q.nearer1++; } }
        for (const nm of Object.keys(st)) { const q = st[nm]; if (q.l1 < 0.02) lines.push(`ray, moved points to ${nm}: least ${(q.l0 * 1000).toFixed(2)} mm before, ${(q.l1 * 1000).toFixed(2)} mm after; under 1 mm after ${q.u1}, under 2 mm ${q.u2}; under 1 mm AND nearer than before ${q.nearer1}`); } }
      lines.push(`ray (B4739 (4)): ${rc} wing points moved back along the ray of the eye ${JSON.stringify(form.ray.eye)}, the most ${(rmost * 1000).toFixed(1)} mm; the room's move off the wanted one by ${(off * 1e6).toFixed(1)} um at most${form.ray.rin != null ? `; ${rz} of them not moved (the head ${(form.ray.rin * 1000).toFixed(0)} mm or more inward of them)` : ""}${form.ray.keep != null ? `; ${kept} of them held ${(form.ray.keep * 1000).toFixed(1)} mm in front of what lies behind (${JSON.stringify(by)})` : ""}`);
    }
    if (form.split) {
      // SCRATCH B4153 (3), the split road (draw alone): the wing's triangles that span the face's outline as the eye sees it are split in
      // four, form.split.rounds times; then every wing point whose eye ray meets the face (head at or over the file height form.split.h)
      // nearer than form.split.m behind it goes back along the ray to form.split.m behind the face.
      const headM = all.find((m) => { if (m.name !== "head") return false; for (let p = m.parent; p; p = p.parent) if (p.name === "sal_head_mount") return true; return false; });
      headM.geometry.computeBoundingBox(); const hb = headM.geometry.boundingBox;
      pos.needsUpdate = true; s.scene.updateMatrixWorld(true);
      const rc = new T.Raycaster(); const eye = new T.Vector3(...form.split.eye); const p = new T.Vector3(), dir = new T.Vector3();
      const names = Object.keys(g.attributes);
      if (g.morphAttributes && Object.keys(g.morphAttributes).length) lines.push("split: the mesh has morph attributes (not split with it): " + Object.keys(g.morphAttributes));
      lines.push("split: attributes " + names.map((k) => `${k}:${g.getAttribute(k).itemSize}${g.getAttribute(k).isInterleavedBufferAttribute ? "(interleaved)" : ""}`).join(" ") + (idx ? `, index ${idx.count}` : ", no index"));
      const arrs = {}; for (const k of names) { const a = g.getAttribute(k); arrs[k] = { size: a.itemSize, data: Array.from(a.array), ctor: a.array.constructor, norm: a.normalized }; }
      let index = idx ? Array.from(idx.array) : Array.from({ length: n }, (_, i) => i);
      let p0 = Array.from(pos0);
      const isWing = new Set(wing);
      const world = (i) => { const d = arrs.position.data; p.set(d[i * 3], d[i * 3 + 1], d[i * 3 + 2]); if (shirt.isSkinnedMesh) { /* rest pose at tick 0: the bind place moved by the bones */ const sk = new T.Vector4(...arrs.skinIndex.data.slice(i * 4, i * 4 + 4)), sw = new T.Vector4(...arrs.skinWeight.data.slice(i * 4, i * 4 + 4)); const out = new T.Vector3(), tmp = new T.Vector3(), mm = new T.Matrix4(); const base = p.clone().applyMatrix4(shirt.bindMatrix); for (let k = 0; k < 4; k++) { const w = sw.getComponent(k); if (!w) continue; mm.fromArray(shirt.skeleton.boneMatrices, sk.getComponent(k) * 16); out.addScaledVector(tmp.copy(base).applyMatrix4(mm), w); } p.copy(out.applyMatrix4(shirt.bindMatrixInverse)); } return p.applyMatrix4(shirt.matrixWorld); };
      const seen = new Map();
      const look = (i) => { let r = seen.get(i); if (r) return r; world(i); dir.subVectors(p, eye); const dv = dir.length(); dir.normalize(); rc.set(eye, dir); rc.near = 0; rc.far = dv + 1;
        let face = null; for (const h of rc.intersectObject(headM, false)) { const lp = headM.worldToLocal(h.point.clone()); if ((lp.y - hb.min.y) / (hb.max.y - hb.min.y) >= form.split.h) { face = h.distance; break; } }
        r = { dv, face, dir: dir.clone(), in: face !== null }; seen.set(i, r); return r; };
      shirt.skeleton?.update();
      let added = 0;
      for (let round = 0; round < form.split.rounds; round++) {
        const next = []; const mid = new Map();
        const midOf = (a, b) => { const key = a < b ? a + "_" + b : b + "_" + a; let m = mid.get(key); if (m !== undefined) return m; m = arrs.position.data.length / 3;
          for (const k of names) { const A = arrs[k], sz = A.size; for (let c = 0; c < sz; c++) A.data.push(k === "skinIndex" || k === "skinWeight" ? A.data[a * sz + c] : (A.data[a * sz + c] + A.data[b * sz + c]) / 2); }
          for (let c = 0; c < 3; c++) p0.push((p0[a * 3 + c] + p0[b * 3 + c]) / 2);
          isWing.add(m); mid.set(key, m); added++; return m; };
        for (let t = 0; t < index.length; t += 3) { const a = index[t], b = index[t + 1], c = index[t + 2];
          if (!(isWing.has(a) && isWing.has(b) && isWing.has(c))) { next.push(a, b, c); continue; }
          const ia = look(a).in, ib = look(b).in, ic = look(c).in;
          if (ia === ib && ib === ic) { next.push(a, b, c); continue; }
          const ab = midOf(a, b), bc = midOf(b, c), ca = midOf(c, a); next.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca); }
        index = next;
      }
      let moved = 0, most = 0;
      for (const i of isWing) { const r = look(i); if (!r.in) continue; const want = r.face + form.split.m; if (r.dv >= want) continue; const by = want - r.dv;
        // the move is made in the mesh's own space at rest (the root's turn alone; the bones stand as at tick 0)
        const q = new T.Vector3().copy(r.dir).transformDirection(new T.Matrix4().copy(shirt.matrixWorld).invert()).multiplyScalar(by);
        arrs.position.data[i * 3] += q.x; arrs.position.data[i * 3 + 1] += q.y; arrs.position.data[i * 3 + 2] += q.z; moved++; most = Math.max(most, by); }
      const trisWas = idx ? idx.count / 3 : n / 3;
      for (const k of names) { const A = arrs[k]; g.setAttribute(k, new T.BufferAttribute(new A.ctor(A.data), A.size, A.norm)); }
      g.setIndex(index);
      pos = g.getAttribute("position"); idx = g.index; n = pos.count; pos0 = Float32Array.from(p0);
      wing.length = 0; for (const i of isWing) wing.push(i);
      lines.push(`split: ${form.split.rounds} rounds, ${added} points added (${n} in the mesh), triangles ${trisWas} -> ${index.length / 3}; ${moved} wing points moved back behind the face, the most ${(most * 1000).toFixed(1)} mm`);
    }
    if (form.stop) {
      // SCRATCH B4153 (3), the split road, second way (draw alone): no point of the wing goes back. Each wing point takes the share t of
      // the trial's move (0 = as it stands, 1 = the whole move) at which the eye's ray through it (raised form.stop.clear m) first meets
      // the face (the head at or over file height form.stop.h); the wing's triangles that hold a stopped point, or whose edge middles
      // would be stopped, are split in four while their longest edge is over form.stop.edge m, up to form.stop.rounds times.
      const headM = all.find((m) => { if (m.name !== "head") return false; for (let p = m.parent; p; p = p.parent) if (p.name === "sal_head_mount") return true; return false; });
      headM.geometry.computeBoundingBox(); const hb = headM.geometry.boundingBox;
      s.scene.updateMatrixWorld(true); shirt.skeleton?.update();
      // the face as a plain mesh in the room: the head's triangles with a point at or over the height, as drawn
      const hp = headM.geometry.getAttribute("position"), hi = headM.geometry.index; const hw = new Float32Array(hp.count * 3); const tv = new T.Vector3();
      for (let i = 0; i < hp.count; i++) { headM.getVertexPosition(i, tv).applyMatrix4(headM.matrixWorld); hw[i * 3] = tv.x; hw[i * 3 + 1] = tv.y; hw[i * 3 + 2] = tv.z; }
      const hOf = (i) => (hp.getY(i) - hb.min.y) / (hb.max.y - hb.min.y);
      const fidx = []; const hn = hi ? hi.count : hp.count;
      for (let t = 0; t < hn; t += 3) { const a = hi ? hi.getX(t) : t, b = hi ? hi.getX(t + 1) : t + 1, c = hi ? hi.getX(t + 2) : t + 2; const lo = Math.min(hOf(a), hOf(b), hOf(c)), hiH = Math.max(hOf(a), hOf(b), hOf(c)); if (hiH >= form.stop.h && lo <= (form.stop.top ?? 0.7)) fidx.push(a, b, c); }
      const fg = new T.BufferGeometry(); fg.setAttribute("position", new T.BufferAttribute(hw, 3)); fg.setIndex(fidx); fg.computeBoundingSphere(); fg.computeBoundingBox();
      const faceMesh = new T.Mesh(fg, new T.MeshBasicMaterial({ side: T.DoubleSide })); faceMesh.updateMatrixWorld(true);
      const hFile = new Float32Array(hp.count); for (let i = 0; i < hp.count; i++) hFile[i] = hOf(i);
      // the face as a mask from each eye (a flat picture of the face's triangles, grown by form.stop.clear m at the face's distance)
      const masks = (form.stop.eyes ?? [form.stop.eye]).map((e) => { const eye = new T.Vector3(...e); const f = new T.Vector3(...(form.stop.aim ?? [0.02, 1.14, -0.55])).sub(eye).normalize(); const r = new T.Vector3().crossVectors(f, new T.Vector3(0, 1, 0)).normalize(); const u = new T.Vector3().crossVectors(r, f);
        const pj = (x, y, z) => { const dx = x - eye.x, dy = y - eye.y, dz = z - eye.z; const d = dx * f.x + dy * f.y + dz * f.z; return [(dx * r.x + dy * r.y + dz * r.z) / d, (dx * u.x + dy * u.y + dz * u.z) / d, d]; };
        const used = new Set(fidx); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, dm = 0, dn = 0; const q = new Float32Array(hp.count * 2);
        for (const i of used) { const [a, b, d] = pj(hw[i * 3], hw[i * 3 + 1], hw[i * 3 + 2]); q[i * 2] = a; q[i * 2 + 1] = b; x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); dm += d; dn++; }
        const N = 1600, pad = 0.02; x0 -= pad; x1 += pad; y0 -= pad; y1 += pad; const sx = N / (x1 - x0), sy = N / (y1 - y0); const m = new Uint8Array(N * N);
        for (let t = 0; t < fidx.length; t += 3) { const A = fidx[t], B = fidx[t + 1], C = fidx[t + 2]; const ax = (q[A * 2] - x0) * sx, ay = (q[A * 2 + 1] - y0) * sy, bx = (q[B * 2] - x0) * sx, by = (q[B * 2 + 1] - y0) * sy, cx = (q[C * 2] - x0) * sx, cy = (q[C * 2 + 1] - y0) * sy;
          const X0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), X1 = Math.min(N - 1, Math.ceil(Math.max(ax, bx, cx))), Y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), Y1 = Math.min(N - 1, Math.ceil(Math.max(ay, by, cy)));
          const den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy); if (Math.abs(den) < 1e-12) continue;
          for (let Y = Y0; Y <= Y1; Y++) for (let X = X0; X <= X1; X++) { const px = X + 0.5, py = Y + 0.5; const l1 = ((by - cy) * (px - cx) + (cx - bx) * (py - cy)) / den, l2 = ((cy - ay) * (px - cx) + (ax - cx) * (py - cy)) / den; if (l1 >= -0.02 && l2 >= -0.02 && l1 + l2 <= 1.02) m[Y * N + X] = 1; } }
        const box = (src, k, grow) => { if (k <= 0) return src; const a = new Uint8Array(N * N), b2 = new Uint8Array(N * N); const want = grow ? 1 : 0;
          for (let Y = 0; Y < N; Y++) { let run = -1e9; for (let X = 0; X < N; X++) { if (src[Y * N + X] === want) run = X; a[Y * N + X] = X - run <= k ? want : 1 - want; } run = 1e9; for (let X = N - 1; X >= 0; X--) { if (src[Y * N + X] === want) run = X; if (run - X <= k) a[Y * N + X] = want; } }
          for (let X = 0; X < N; X++) { let run = -1e9; for (let Y = 0; Y < N; Y++) { if (a[Y * N + X] === want) run = Y; b2[Y * N + X] = Y - run <= k ? want : 1 - want; } run = 1e9; for (let Y = N - 1; Y >= 0; Y--) { if (a[Y * N + X] === want) run = Y; if (run - Y <= k) b2[Y * N + X] = want; } }
          return b2; };
        const k = Math.round((form.stop.clear / (dm / dn)) * sx), kc = Math.round(((form.stop.close ?? 0) / (dm / dn)) * sx);
        const grown = box(box(box(m, kc, true), kc, false), k, true);
        return { pj, x0, y0, sx, sy, N, m: grown, raw: m, k, px: (dm / dn) / sx }; });
      lines.push("stop: face masks " + masks.map((M) => `${M.N} px a side, ${(M.px * 1000).toFixed(2)} mm a px at the face, grown ${M.k} px`).join("; "));
      const names = Object.keys(g.attributes);
      const arrs = {}; for (const k of names) { const a = g.getAttribute(k); arrs[k] = { size: a.itemSize, data: Array.from(a.array), ctor: a.array.constructor, norm: a.normalized }; }
      const morphs = {}; for (const k of Object.keys(g.morphAttributes ?? {})) morphs[k] = g.morphAttributes[k].map((a) => ({ size: a.itemSize, data: Array.from(a.array), ctor: a.array.constructor, norm: a.normalized }));
      let index = idx ? Array.from(idx.array) : Array.from({ length: n }, (_, i) => i);
      const p0 = Array.from(pos0); const P = arrs.position.data; // P = the whole move's place, p0 = as it stands
      const isWing = new Set(wing);
      const bm = shirt.isSkinnedMesh ? shirt.skeleton.boneMatrices : null; const mm = new T.Matrix4(), base = new T.Vector3(), acc = new T.Vector3(), tmp = new T.Vector3();
      const world = (i, x, y, z, out) => { out.set(x, y, z); if (bm) { base.copy(out).applyMatrix4(shirt.bindMatrix); acc.set(0, 0, 0); for (let k = 0; k < 4; k++) { const w = arrs.skinWeight.data[i * 4 + k]; if (!w) continue; mm.fromArray(bm, arrs.skinIndex.data[i * 4 + k] * 16); acc.addScaledVector(tmp.copy(base).applyMatrix4(mm), w); } out.copy(acc).applyMatrix4(shirt.bindMatrixInverse); } return out.applyMatrix4(shirt.matrixWorld); };
      const wp = new T.Vector3(); let rays = 0;
      const C = form.stop.c ?? [0.02, 1.17];
      // over(i, s): is the wing point i, at its whole move's place pushed s m away from the middle C (in the body's x and y), before the face from any of the eyes
      const overAt = (i, x, y, z) => { world(i, x, y, z, wp); rays++; for (const M of masks) { const [a, b] = M.pj(wp.x, wp.y, wp.z); const X = Math.floor((a - M.x0) * M.sx), Y = Math.floor((b - M.y0) * M.sy); if (X >= 0 && Y >= 0 && X < M.N && Y < M.N && M.m[Y * M.N + X]) return true; } return false; };
      const push = new Map(); let held = 0;
      const pushOf = (i) => { let v = push.get(i); if (v !== undefined) return v; const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
        if (!overAt(i, x, y, z)) v = 0; else if (form.stop.hold && overAt(i, p0[i * 3], p0[i * 3 + 1], p0[i * 3 + 2])) { for (let c = 0; c < 3; c++) P[i * 3 + c] = p0[i * 3 + c]; held++; v = 0; } else { let dxc = x - C[0], dyc = y - C[1]; const L = Math.hypot(dxc, dyc) || 1; dxc /= L; dyc /= L; let lo = 0, hi2 = -1; for (let st = 0.001; st <= 0.2; st += 0.001) { if (!overAt(i, x + dxc * st, y + dyc * st, z)) { hi2 = st; break; } lo = st; }
          if (hi2 < 0) v = 0.2; else { for (let k = 0; k < 5; k++) { const m = (lo + hi2) / 2; if (overAt(i, x + dxc * m, y + dyc * m, z)) lo = m; else hi2 = m; } v = hi2; } }
        push.set(i, v); return v; };
      const shareOf = (i) => (pushOf(i) > 0 ? 0 : 1);
      let added = 0;
      const fin = (i, c) => { const v = pushOf(i); if (!v || c === 2) return P[i * 3 + c]; const dxc = P[i * 3] - C[0], dyc = P[i * 3 + 1] - C[1]; const L = Math.hypot(dxc, dyc) || 1; return P[i * 3 + c] + ((c === 0 ? dxc : dyc) / L) * v; };
      const edgeLen = (a, b) => Math.hypot(fin(a, 0) - fin(b, 0), fin(a, 1) - fin(b, 1), fin(a, 2) - fin(b, 2));
      const keyOf = (i) => `${Math.round(p0[i * 3] * 20000)},${Math.round(p0[i * 3 + 1] * 20000)},${Math.round(p0[i * 3 + 2] * 20000)}`;
      const mid = new Map();
      const midOf = (a, b) => { const key = a < b ? a + "_" + b : b + "_" + a; let m = mid.get(key); if (m !== undefined) return m; m = P.length / 3;
        for (const k of names) { const A = arrs[k], sz = A.size; for (let c = 0; c < sz; c++) A.data.push(k === "skinIndex" || k === "skinWeight" ? A.data[a * sz + c] : (A.data[a * sz + c] + A.data[b * sz + c]) / 2); }
        for (const k of Object.keys(morphs)) for (const A of morphs[k]) for (let c = 0; c < A.size; c++) A.data.push((A.data[a * A.size + c] + A.data[b * A.size + c]) / 2);
        for (let c = 0; c < 3; c++) p0.push((p0[a * 3 + c] + p0[b * 3 + c]) / 2);
        isWing.add(m); mid.set(key, m); added++; return m; };
      let rounds = 0, dropped = 0; const drops = []; const index0 = index.slice();
      const pEdge = (a, b) => Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]);
      for (; rounds <= form.stop.rounds; rounds++) {
        const last = rounds === form.stop.rounds; const next = []; let cut = 0;
        for (let t = 0; t < index.length; t += 3) { const a = index[t], b = index[t + 1], c = index[t + 2];
          if (!(isWing.has(a) && isWing.has(b) && isWing.has(c))) { next.push(a, b, c); continue; }
          const ta = shareOf(a), tb = shareOf(b), tc = shareOf(c); const small = Math.max(form.stop.cut ? pEdge(a, b) : edgeLen(a, b), form.stop.cut ? pEdge(b, c) : edgeLen(b, c), form.stop.cut ? pEdge(c, a) : edgeLen(c, a)) <= form.stop.edge;
          if (form.stop.cut && ta + tb + tc === 0 && (small || last)) { dropped++; drops.push(a, b, c, rounds, 0); continue; }
          if (small || last) { next.push(a, b, c); continue; }
          const ab = midOf(a, b), bc = midOf(b, c), ca = midOf(c, a); const six = ta + tb + tc + shareOf(ab) + shareOf(bc) + shareOf(ca);
          if (six === 6) { next.push(a, b, c); continue; }
          if (form.stop.cut && six === 0) { dropped++; drops.push(a, b, c, rounds, 1); continue; }
          next.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca); cut++; }
        index = next; if (!cut && !last) { rounds = form.stop.rounds - 1; }
      }
      const Plift = P.slice();
      const bmWas = bm ? Float32Array.from(bm) : null; const hwWas = Float32Array.from(hw);
      let stopped = 0, least = 1; const used = new Set(index);
      for (const i of isWing) { if (!used.has(i)) continue; const v = pushOf(i); if (v > 0) { stopped++; least = Math.max(least === 1 ? 0 : least, v); const x = P[i * 3], y = P[i * 3 + 1]; let dxc = x - C[0], dyc = y - C[1]; const L = Math.hypot(dxc, dyc) || 1; P[i * 3] = x + (dxc / L) * v; P[i * 3 + 1] = y + (dyc / L) * v; } }
      const trisWas = idx ? idx.count / 3 : n / 3;
      for (const k of names) { const A = arrs[k]; g.setAttribute(k, new T.BufferAttribute(new A.ctor(A.data), A.size, A.norm)); }
      for (const k of Object.keys(morphs)) g.morphAttributes[k] = morphs[k].map((A) => new T.BufferAttribute(new A.ctor(A.data), A.size, A.norm));
      g.setIndex(index); g.dispose();
      pos = g.getAttribute("position"); idx = g.index; n = pos.count; pos0 = Float32Array.from(p0);
      wing.length = 0; for (const i of isWing) wing.push(i);
      lines.push(`stop: face mesh ${fidx.length / 3} triangles; ${dropped} wing triangles wholly before the face dropped; ${held} points before the face as they stand held where they stand; ${form.stop.rounds} rounds, ${added} points added (${n} in the mesh, ${[...isWing].filter((i) => used.has(i)).length} wing points used), triangles ${trisWas} -> ${index.length / 3}; ${stopped} wing points pushed out from the middle to the face's outline, the most ${(least * 1000).toFixed(1)} mm; ${rays} looks`);
      if (window.__parts) partsRun = () => {
        // SCRATCH B4395 (3): the px of the boxes (still px) by parts. Each wing triangle is laid on the still's px grid by the tool's own
        // skin sum (world()) and the page's camera; kept = the mesh as drawn (index, P), lifted = the file's triangles at the whole lift
        // with no stop (index0, Plift), asis = the file's triangles where they stand (index0, p0), drop = the cut's dropped triangles (Plift).
        const cw = cam.w, ch = cam.h; const q3 = new T.Vector3();
        const scr = (arr, cnt) => { const o = new Float32Array(cnt * 6); for (let i = 0; i < cnt; i++) { if (!isWing.has(i)) continue; world(i, arr[i * 3], arr[i * 3 + 1], arr[i * 3 + 2], q3); o[i * 6 + 3] = q3.x; o[i * 6 + 4] = q3.y; o[i * 6 + 5] = q3.z; q3.project(s.camera); o[i * 6] = (q3.x + 1) / 2 * cw; o[i * 6 + 1] = (1 - q3.y) / 2 * ch; o[i * 6 + 2] = q3.z; } return o; };
        const cnt = P.length / 3; const sFin = scr(P, cnt), sLift = scr(Plift, cnt), sAs = scr(p0, cnt);
        // the tool's skin sum against the page's own (getVertexPosition, with the morphs): the largest px between the two over the used wing points
        let offPx = 0; { const pv = new T.Vector3(); for (const i of isWing) { if (!used.has(i)) continue; if (shirt.isSkinnedMesh && shirt.getVertexPosition) shirt.getVertexPosition(i, pv); else pv.fromBufferAttribute(g.getAttribute("position"), i); pv.applyMatrix4(shirt.matrixWorld).project(s.camera); offPx = Math.max(offPx, Math.hypot((pv.x + 1) / 2 * cw - sFin[i * 6], (1 - pv.y) / 2 * ch - sFin[i * 6 + 1])); } }
        { let dif = 0, tot = 0; for (const [i, v0] of push) { tot++; if ((v0 > 0) !== overAt(i, Plift[i * 3], Plift[i * 3 + 1], Plift[i * 3 + 2])) dif++; }
          let bd = 0; if (bm) for (let j = 0; j < bm.length; j++) bd = Math.max(bd, Math.abs(bm[j] - bmWas[j]));
          let hd = 0; const tv2 = new T.Vector3(); for (let i = 0; i < hp.count; i++) { headM.getVertexPosition(i, tv2).applyMatrix4(headM.matrixWorld); hd = Math.max(hd, Math.hypot(tv2.x - hwWas[i * 3], tv2.y - hwWas[i * 3 + 1], tv2.z - hwWas[i * 3 + 2])); }
          lines.push(`parts: between the stop's own looks and the still: ${dif} of ${tot} wing points answer otherwise now; the shirt's bone matrices differ by ${bd.toExponential(2)} at most; the head's points stand ${(hd * 1000).toFixed(3)} mm off at most`); }
        const wtri = (ix, step) => { const o = []; for (let t = 0; t < ix.length; t += step) if (isWing.has(ix[t]) && isWing.has(ix[t + 1]) && isWing.has(ix[t + 2])) o.push(t); return o; };
        const kT = wtri(index, 3), lT = wtri(index0, 3), dT = wtri(drops, 5);
        const ek = (a, b) => { const ka = keyOf(a), kb = keyOf(b); return ka < kb ? ka + "|" + kb : kb + "|" + ka; };
        const uses = new Map(); for (const t of kT) for (let e = 0; e < 3; e++) { const k = ek(index[t + e], index[t + (e + 1) % 3]); uses.set(k, (uses.get(k) ?? 0) + 1); }
        const uses0 = new Map(); for (const t of lT) for (let e = 0; e < 3; e++) { const k = ek(index0[t + e], index0[t + (e + 1) % 3]); uses0.set(k, (uses0.get(k) ?? 0) + 1); }
        const dEdge = new Set(); for (const t of dT) for (let e = 0; e < 3; e++) dEdge.add(ek(drops[t + e], drops[t + (e + 1) % 3]));
        const hit = (S, a, b, c, px, py) => { const ax = S[a * 6], ay = S[a * 6 + 1], bx = S[b * 6], by = S[b * 6 + 1], cx = S[c * 6], cy = S[c * 6 + 1];
          if (px < Math.min(ax, bx, cx) || px > Math.max(ax, bx, cx) || py < Math.min(ay, by, cy) || py > Math.max(ay, by, cy)) return null;
          const den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy); if (Math.abs(den) < 1e-12) return null;
          const l1 = ((by - cy) * (px - cx) + (cx - bx) * (py - cy)) / den, l2 = ((cy - ay) * (px - cx) + (ax - cx) * (py - cy)) / den, l3 = 1 - l1 - l2; if (l1 < 0 || l2 < 0 || l3 < 0) return null;
          return [l1, l2, l3, l1 * S[a * 6 + 2] + l2 * S[b * 6 + 2] + l3 * S[c * 6 + 2]]; };
        const nearest = (S, ix, list, px, py) => { let best = null; for (const t of list) { const h = hit(S, ix[t], ix[t + 1], ix[t + 2], px, py); if (h && (!best || h[3] < best.z)) best = { t, z: h[3], l: h }; } return best; };
        const un = new T.Vector3(); const rows = [];
        const inMask = (M, w, raw) => { const [a, b] = M.pj(w.x, w.y, w.z); const X = Math.floor((a - M.x0) * M.sx), Y = Math.floor((b - M.y0) * M.sy); return X >= 0 && Y >= 0 && X < M.N && Y < M.N && (raw ? M.raw : M.m)[Y * M.N + X] ? 1 : 0; };
        const pushMm = (i) => +(((push.get(i) ?? 0)) * 1000).toFixed(2);
        for (const [bx0, by0, bx1, by1] of window.__parts) for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
          const px = x + 0.5, py = y + 0.5; const r = { x, y };
          un.set(px / cw * 2 - 1, 1 - py / ch * 2, 0.5).unproject(s.camera); r.m0 = inMask(masks[0], un, false); r.r0 = inMask(masks[0], un, true);
          const k = nearest(sFin, index, kT, px, py);
          if (k) { const a = index[k.t], b = index[k.t + 1], c = index[k.t + 2]; const w = new T.Vector3(); for (let j = 0; j < 3; j++) { const i = [a, b, c][j]; w.x += k.l[j] * sFin[i * 6 + 3]; w.y += k.l[j] * sFin[i * 6 + 4]; w.z += k.l[j] * sFin[i * 6 + 5]; }
            let free = 0, cutb = 0; for (const [u, v2] of [[a, b], [b, c], [c, a]]) { const key = ek(u, v2); if (uses.get(key) === 1) { free++; if (dEdge.has(key)) cutb++; } }
            r.k = { t: k.t / 3, push: [pushMm(a), pushMm(b), pushMm(c)], added: [a, b, c].map((i) => (i >= nF ? 1 : 0)), free, cutb, m1: masks[1] ? inMask(masks[1], w, false) : -1,
              edge: +Math.max(Math.hypot(sFin[a * 6] - sFin[b * 6], sFin[a * 6 + 1] - sFin[b * 6 + 1]), Math.hypot(sFin[b * 6] - sFin[c * 6], sFin[b * 6 + 1] - sFin[c * 6 + 1]), Math.hypot(sFin[c * 6] - sFin[a * 6], sFin[c * 6 + 1] - sFin[a * 6 + 1])).toFixed(2) }; }
          r.lift = nearest(sLift, index0, lT, px, py) ? 1 : 0; r.asis = nearest(sAs, index0, lT, px, py) ? 1 : 0;
          let dc = 0, dr = -1, dk = -1, dt = -1; for (const t of dT) if (hit(sLift, drops[t], drops[t + 1], drops[t + 2], px, py)) { dc++; dr = drops[t + 3]; dk = drops[t + 4]; dt = t; } r.drop = dc; r.dround = dr; r.dkind = dk;
          const eyeOf = (i, M) => { world(i, Plift[i * 3], Plift[i * 3 + 1], Plift[i * 3 + 2], q3); return inMask(M, q3, false); };
          if (dt >= 0) { const tri = [drops[dt], drops[dt + 1], drops[dt + 2]]; r.de = masks.map((M) => tri.reduce((n2, i) => n2 + eyeOf(i, M), 0)); r.dedge = +Math.max(...[[0, 1], [1, 2], [2, 0]].map(([u, v2]) => Math.hypot(sLift[tri[u] * 6] - sLift[tri[v2] * 6], sLift[tri[u] * 6 + 1] - sLift[tri[v2] * 6 + 1]))).toFixed(2); }
          else { const L = nearest(sLift, index0, lT, px, py); if (L) { const tri = [index0[L.t], index0[L.t + 1], index0[L.t + 2]]; r.lpush = tri.map(pushMm); r.le = masks.map((M) => tri.reduce((n2, i) => n2 + eyeOf(i, M), 0)); } }
          rows.push(r); }
        // the kept wing's free edges that a dropped triangle shared (the cut's own border): how many, and their length in px in the still
        let cutEdges = 0; const lens = []; for (const t of kT) for (let e = 0; e < 3; e++) { const u = index[t + e], v2 = index[t + (e + 1) % 3]; const key = ek(u, v2); if (uses.get(key) === 1 && dEdge.has(key)) { cutEdges++; lens.push(Math.hypot(sFin[u * 6] - sFin[v2 * 6], sFin[u * 6 + 1] - sFin[v2 * 6 + 1])); } }
        lens.sort((a, b) => a - b);
        parts = { rows, offPx, kept: kT.length, file: lT.length, dropped: dT.length, cutEdges, cutEdgePx: lens.length ? [lens[0], lens[lens.length >> 1], lens[lens.length - 1]].map((x) => +x.toFixed(2)) : [], maskPx: masks.map((M) => +(M.px * 1000).toFixed(3)), grown: masks.map((M) => M.k) };
        lines.push(`parts: ${rows.length} px; the tool's skin sum against the page's own places: ${offPx.toFixed(3)} px at most; kept wing triangles ${kT.length}, the file's ${lT.length}, dropped ${dT.length}; ${cutEdges} free edges of the kept wing shared with a dropped triangle, in the still ${parts.cutEdgePx} px (least, middle, most)`);
      };
    }
    if (form.back) {
      // SCRATCH B4129, the second trial: a raised wing vertex that stands before the head as the seat's eye sees it goes back along
      // the eye's ray to form.back.m behind the head's surface (weight by its file height from form.back.y0 to y1): the jaw before the collar.
      const headM = all.find((m) => { if (m.name !== "head") return false; for (let p = m.parent; p; p = p.parent) if (p.name === "sal_head_mount") return true; return false; });
      pos.needsUpdate = true; s.scene.updateMatrixWorld(true);
      const rc = new T.Raycaster(); const eye = new T.Vector3(...form.back.eye); const p = new T.Vector3(), dir = new T.Vector3();
      let seen = 0, hit = 0, moved = 0, most = 0;
      for (const i of wing) {
        const wgt = sm((pos.getY(i) - form.back.y0) / (form.back.y1 - form.back.y0)); if (wgt <= 0) continue; seen++;
        if (shirt.isSkinnedMesh && shirt.getVertexPosition) shirt.getVertexPosition(i, p); else p.fromBufferAttribute(pos, i); p.applyMatrix4(shirt.matrixWorld);
        dir.subVectors(p, eye); const dv = dir.length(); dir.normalize();
        rc.set(eye, dir); rc.near = 0; rc.far = dv + 0.5;
        const h = rc.intersectObject(headM, false)[0]; if (!h) continue; hit++;
        if (form.back.h != null) { headM.geometry.computeBoundingBox(); const bb = headM.geometry.boundingBox; const lp = headM.worldToLocal(h.point.clone()); if ((lp.y - bb.min.y) / (bb.max.y - bb.min.y) < form.back.h) continue; }
        const want = h.distance + form.back.m; if (dv >= want) continue;
        const by = (want - dv) * wgt; pos.setXYZ(i, pos.getX(i) + dir.x * by, pos.getY(i) + dir.y * by, pos.getZ(i) + dir.z * by); moved++; most = Math.max(most, by);
      }
      lines.push(`second trial: ${seen} wing vertices over the line, ${hit} with the head on the eye's ray, ${moved} moved back, the most ${(most * 1000).toFixed(1)} mm`);
    }
    pos.needsUpdate = true; if (form.normals !== "file" && form.normals !== "leaf") g.computeVertexNormals(); g.computeBoundingSphere();
    if (form.normals === "leaf") {
      // SCRATCH B4614 (the ONE change, second half): the wings' normals made again smooth inside each leaf and split between the leaves.
      // A leaf = the wing triangles joined over edges (by place in the file) whose own facings IN THE FILE stand under form.leaf.deg apart.
      // Each place of a leaf takes the sum of the leaf's triangles there (by area, as they stand after the form), then form.leaf.rounds
      // rounds of the mean with its neighbours in the leaf. A point takes the normal of its triangles' leaves at its place (by area).
      const L = form.leaf ?? {}; const deg = L.deg ?? 45, rounds = L.rounds ?? 2; const cosL = Math.cos(deg * Math.PI / 180);
      const ix = g.index ? g.index.array : null; const nt = (ix ? ix.length : pos.count) / 3; const vAt = (t, k) => (ix ? ix[t * 3 + k] : t * 3 + k);
      const isW = new Uint8Array(pos.count); for (const i of wing) isW[i] = 1;
      const pid = new Int32Array(pos.count).fill(-1); const places = new Map();
      for (const i of wing) { const k = `${Math.round(pos0[i * 3] * 20000)},${Math.round(pos0[i * 3 + 1] * 20000)},${Math.round(pos0[i * 3 + 2] * 20000)}`; let q = places.get(k); if (q === undefined) { q = places.size; places.set(k, q); } pid[i] = q; }
      const tl = []; for (let t = 0; t < nt; t++) if (isW[vAt(t, 0)] && isW[vAt(t, 1)] && isW[vAt(t, 2)]) tl.push(t);
      const cr = (A, a, b2, c2, get) => { const ax = get(A, a, 0), ay = get(A, a, 1), az = get(A, a, 2); const ux = get(A, b2, 0) - ax, uy = get(A, b2, 1) - ay, uz = get(A, b2, 2) - az, vx = get(A, c2, 0) - ax, vy = get(A, c2, 1) - ay, vz = get(A, c2, 2) - az; return [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; };
      const getArr = (A, i, c2) => A[i * 3 + c2]; const getPos = (A, i, c2) => (c2 === 0 ? A.getX(i) : c2 === 1 ? A.getY(i) : A.getZ(i));
      const f0 = new Float32Array(tl.length * 3), f1 = new Float32Array(tl.length * 3); let flat = 0;
      tl.forEach((t, j) => { const a0 = cr(pos0, vAt(t, 0), vAt(t, 1), vAt(t, 2), getArr); const l0 = Math.hypot(...a0); if (l0 < 1e-14) flat++; f0.set(a0.map((x) => x / (l0 || 1)), j * 3); f1.set(cr(pos, vAt(t, 0), vAt(t, 1), vAt(t, 2), getPos), j * 3); });
      const par2 = new Int32Array(tl.length); for (let j = 0; j < tl.length; j++) par2[j] = j;
      const fnd = (a2) => { while (par2[a2] !== a2) { par2[a2] = par2[par2[a2]]; a2 = par2[a2]; } return a2; };
      const edges = new Map();
      tl.forEach((t, j) => { for (let e = 0; e < 3; e++) { const pa = pid[vAt(t, e)], pb = pid[vAt(t, (e + 1) % 3)]; if (pa === pb) continue; const k = pa < pb ? pa + "_" + pb : pb + "_" + pa; const l = edges.get(k); if (l) l.push(j); else edges.set(k, [j]); } });
      let joins = 0, splits = 0;
      for (const l of edges.values()) for (let a2 = 0; a2 < l.length; a2++) for (let b2 = a2 + 1; b2 < l.length; b2++) { const p = l[a2], q = l[b2]; const d = f0[p * 3] * f0[q * 3] + f0[p * 3 + 1] * f0[q * 3 + 1] + f0[p * 3 + 2] * f0[q * 3 + 2]; if (d >= cosL) { joins++; const rp = fnd(p), rq = fnd(q); if (rp !== rq) par2[rq] = rp; } else splits++; }
      const sums = new Map(); const nb = new Map();
      tl.forEach((t, j) => { const lf = fnd(j); const ks = [0, 1, 2].map((e) => lf + "_" + pid[vAt(t, e)]);
        for (const k of ks) { let v2 = sums.get(k); if (!v2) { v2 = [0, 0, 0]; sums.set(k, v2); nb.set(k, new Set()); } v2[0] += f1[j * 3]; v2[1] += f1[j * 3 + 1]; v2[2] += f1[j * 3 + 2]; }
        for (let e = 0; e < 3; e++) { nb.get(ks[e]).add(ks[(e + 1) % 3]); nb.get(ks[e]).add(ks[(e + 2) % 3]); } });
      const unit = (v2) => { const l = Math.hypot(v2[0], v2[1], v2[2]) || 1; return [v2[0] / l, v2[1] / l, v2[2] / l]; };
      let cur = new Map(); for (const [k, v2] of sums) cur.set(k, unit(v2));
      for (let r = 0; r < rounds; r++) { const nx2 = new Map(); for (const [k, v2] of cur) { const m = [0, 0, 0]; let c2 = 0; for (const o of nb.get(k)) { const w = cur.get(o); m[0] += w[0]; m[1] += w[1]; m[2] += w[2]; c2++; } nx2.set(k, c2 ? unit([v2[0] + m[0] / c2, v2[1] + m[1] / c2, v2[2] + m[2] / c2]) : v2); } cur = nx2; }
      const acc = new Float32Array(pos.count * 3); const leavesOf = new Map();
      tl.forEach((t, j) => { const lf = fnd(j); const ar = Math.hypot(f1[j * 3], f1[j * 3 + 1], f1[j * 3 + 2]); for (let e = 0; e < 3; e++) { const i = vAt(t, e); const w = cur.get(lf + "_" + pid[i]); acc[i * 3] += w[0] * ar; acc[i * 3 + 1] += w[1] * ar; acc[i * 3 + 2] += w[2] * ar; let st = leavesOf.get(i); if (!st) { st = new Set(); leavesOf.set(i, st); } st.add(lf); } });
      const nn = g.getAttribute("normal"); let made = 0, turned = 0, most = 0, two = 0, none = 0;
      for (const i of wing) { const l = Math.hypot(acc[i * 3], acc[i * 3 + 1], acc[i * 3 + 2]); if (l < 1e-12) { none++; continue; } const x = acc[i * 3] / l, y = acc[i * 3 + 1] / l, z = acc[i * 3 + 2] / l;
        if (i < nF && nrmF) { const d = x * nrmF[i * 3] + y * nrmF[i * 3 + 1] + z * nrmF[i * 3 + 2]; const ang = Math.acos(Math.max(-1, Math.min(1, d))) * 180 / Math.PI; if (ang > 30) turned++; most = Math.max(most, ang); }
        nn.setXYZ(i, x, y, z); made++; if ((leavesOf.get(i)?.size ?? 0) > 1) two++; }
      nn.needsUpdate = true;
      const sizes = new Map(); for (let j = 0; j < tl.length; j++) { const r = fnd(j); sizes.set(r, (sizes.get(r) ?? 0) + 1); }
      const big = [...sizes.values()].sort((a2, b2) => b2 - a2);
      lines.push(`normals (B4614, by leaf): ${tl.length} wing triangles in ${sizes.size} leaves (the largest ${big.slice(0, 8).join(", ")} triangles; ${big.filter((x) => x <= 2).length} of 1 or 2), joined over ${joins} edges and split at ${splits} (facings ${deg} deg or more apart in the file); ${places.size} places; ${rounds} rounds of the neighbours' mean; ${made} wing points given a normal (${two} on the border of two leaves take both by area; ${none} left, in no wing triangle); against the file's own: ${turned} points turned over 30 deg, the most ${most.toFixed(0)} deg; ${flat} triangles without area in the file${g.morphAttributes?.normal ? "; THE MESH HAS MORPH NORMALS (not touched)" : ""}`);
    }
    if (form.normals === "file") lines.push(`normals: none made again; the moved points keep the file's normal, the added points the middle of their edge's two`);
    else if (form.normals === "leaf") { /* said above */ }
    else if (nrmF && form.normals !== "whole") {
      const nn = g.getAttribute("normal"); const pp = g.getAttribute("position"); let kept = 0, again = 0;
      for (let i = 0; i < Math.min(nF, pp.count); i++) {
        if (Math.abs(pp.getX(i) - posF[i * 3]) < 1e-9 && Math.abs(pp.getY(i) - posF[i * 3 + 1]) < 1e-9 && Math.abs(pp.getZ(i) - posF[i * 3 + 2]) < 1e-9) { nn.setXYZ(i, nrmF[i * 3], nrmF[i * 3 + 1], nrmF[i * 3 + 2]); kept++; } else again++;
      }
      nn.needsUpdate = true;
      lines.push(`normals (B4421): ${kept} points keep the file's normal, ${again} moved points and ${pp.count - Math.min(nF, pp.count)} added points have theirs made again`);
    } else lines.push(`normals: made again over the whole mesh (${pos.count} points), as draw19 did`);
    lines.push(`form trial: moved ${c} of ${wing.length} wing vertices, largest weight ${far.toFixed(2)}, with ${JSON.stringify(form)}`);
  }
  shots.still = v.still("eyes");
  if (headWas) { const now = headAt(); let hd = 0; for (let i = 0; i < now.length; i += 3) hd = Math.max(hd, Math.hypot(now[i] - headWas[i], now[i + 1] - headWas[i + 1], now[i + 2] - headWas[i + 2])); headMove = hd * 1000; lines.push(`fit (B4547): the head's points moved ${headMove.toFixed(3)} mm at most between the fitting and the still${headMove > 0.1 ? "; OVER 0.1 mm: THIS DRAW IS NOT FOR A SHEET" : ""}`); }
  if (partsRun) { s.scene.updateMatrixWorld(true); s.camera.updateMatrixWorld(true); partsRun(); }
  { const cd = new T.Vector3(); s.camera.getWorldDirection(cd); lines.push(`camera: at ${s.camera.position.toArray().map((x) => x.toFixed(4))}, looks along ${cd.toArray().map((x) => x.toFixed(5))}, fov ${s.camera.fov}, aspect ${s.camera.aspect.toFixed(4)}, near ${s.camera.near}`); }
  const basic = (mat, extra) => new T.MeshBasicMaterial({ side: mat.side, transparent: false, depthWrite: true, toneMapped: false, fog: false, ...extra });
  const mask = (white) => {
    const kept = all.map((m) => m.material); const keptAttr = new Map();
    for (const m of all) {
      const isW = white(m);
      const mk = (mat) => { const x = basic(mat, { color: isW === true ? 0xffffff : 0x000000 }); if (!m.isMesh || (mat.transparent && mat.opacity < 0.5)) x.visible = false; return x; };
      if (isW && isW !== true) { // a per-vertex pick
        const g = m.geometry, col = g.getAttribute("color"), n = col.count, c = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) { const w = isW(col, i) ? 1 : 0; c[i * 3] = w; c[i * 3 + 1] = w; c[i * 3 + 2] = w; }
        keptAttr.set(m, col); g.setAttribute("color", new T.BufferAttribute(c, 3));
        m.material = basic(Array.isArray(m.material) ? m.material[0] : m.material, { vertexColors: true, color: 0xffffff });
      } else m.material = Array.isArray(m.material) ? m.material.map(mk) : mk(m.material);
    }
    const bg = s.scene.background, fogWas = s.scene.fog; s.scene.background = new T.Color(0, 0, 0); s.scene.fog = null;
    renderer.setRenderTarget(null); renderer.autoClear = true; renderer.render(s.scene, s.camera);
    const url = renderer.domElement.toDataURL("image/png");
    s.scene.background = bg; s.scene.fog = fogWas;
    all.forEach((m, j) => { m.material = kept[j]; }); for (const [m, col] of keptAttr) m.geometry.setAttribute("color", col);
    return url;
  };
  const cream = (col, i) => col.getX(i) > 0.55 && col.getY(i) > 0.4;
  shots.shirt = mask((m) => (m === shirt ? (m.geometry.getAttribute("color") ? cream : true) : false));
  // B4129: the wings alone in view (every other mesh and the rest of the shirt black in front)
  { const wset = new Uint8Array(n); for (const i of wing) wset[i] = 1;
    const kept = all.map((m) => m.material); const keptCol = g.getAttribute("color") ?? null;
    const c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = wset[i]; }
    g.setAttribute("color", new T.BufferAttribute(c, 3));
    for (const m of all) { const mk = (mat) => { const x = basic(mat, m === shirt ? { vertexColors: true, color: 0xffffff } : { color: 0x000000 }); if (!m.isMesh || (mat.transparent && mat.opacity < 0.5)) x.visible = false; return x; }; m.material = Array.isArray(m.material) ? m.material.map(mk) : mk(m.material); }
    const bg = s.scene.background, fogWas = s.scene.fog; s.scene.background = new T.Color(0, 0, 0); s.scene.fog = null;
    renderer.setRenderTarget(null); renderer.autoClear = true; renderer.render(s.scene, s.camera);
    shots.wing = renderer.domElement.toDataURL("image/png");
    // the head in view with the wings not drawn (the rest of the shirt and every other mesh black in front)
    { const headM = all.find((m) => { if (m.name !== "head") return false; for (let p = m.parent; p; p = p.parent) if (p.name === "sal_head_mount") return true; return false; });
      const was = all.map((m) => m.material);
      for (const m of all) { const mk = (mat) => { const x = basic(mat, m === shirt ? { vertexColors: true, color: 0xffffff } : { color: m === headM ? 0xffffff : 0x000000 });
          if (m === shirt) { x.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace("#include <dithering_fragment>", "#include <dithering_fragment>\n if (vColor.r > 0.5) discard; gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);"); }; x.customProgramCacheKey = () => "nowing"; }
          if (!m.isMesh || (mat.transparent && mat.opacity < 0.5)) x.visible = false; return x; };
        const k0 = kept[all.indexOf(m)]; m.material = Array.isArray(k0) ? k0.map(mk) : mk(k0); }
      renderer.render(s.scene, s.camera);
      shots.headnowing = renderer.domElement.toDataURL("image/png");
      all.forEach((m, j) => { m.material = was[j]; }); }
    // the head alone (nothing else drawn): red = 1, green = its height in its own file from its lowest (0) to its highest (1) point
    const head = all.find((m) => { if (m.name !== "head") return false; for (let p = m.parent; p; p = p.parent) if (p.name === "sal_head_mount") return true; return false; });
    const vis = all.map((m) => m.visible);
    if (head) {
      head.geometry.computeBoundingBox(); const bb = head.geometry.boundingBox;
      lines.push(`head file box y ${bb.min.y.toFixed(4)} to ${bb.max.y.toFixed(4)}, x ${bb.min.x.toFixed(4)} to ${bb.max.x.toFixed(4)}, z ${bb.min.z.toFixed(4)} to ${bb.max.z.toFixed(4)}`);
      for (const m of all) m.visible = m === head;
      const hm = basic(Array.isArray(kept[all.indexOf(head)]) ? kept[all.indexOf(head)][0] : kept[all.indexOf(head)], { color: 0xffffff });
      hm.onBeforeCompile = (sh) => {
        sh.uniforms.uY = { value: new T.Vector2(bb.min.y, bb.max.y) };
        sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying float vBy;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvBy = position.y;");
        sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vBy; uniform vec2 uY;").replace("#include <dithering_fragment>", "#include <dithering_fragment>\n gl_FragColor = vec4(1.0, clamp((vBy - uY.x) / (uY.y - uY.x), 0.0, 1.0), 0.0, 1.0);");
      };
      hm.customProgramCacheKey = () => "headalone";
      head.material = hm;
      renderer.render(s.scene, s.camera);
      shots.headalone = renderer.domElement.toDataURL("image/png");
    }
    if (window.__probe && head) {
      // SCRATCH B4129 probe: eye depth (0.5 to 2.5 m in red + green) of the wings alone, the head alone, the rest (no head, no wings); the wings' bind place as colour
      const zmat = (mat, mode) => { const x = basic(mat, { color: 0xffffff, vertexColors: mode !== 0 });
        x.onBeforeCompile = (sh) => {
          sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying float vZ;").replace("#include <project_vertex>", "#include <project_vertex>\nvZ = -mvPosition.z;");
          sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vZ;").replace("#include <dithering_fragment>", "#include <dithering_fragment>\n" + (mode === 1 || mode === 3 ? "if (vColor.g < 0.02) discard;\n" : mode === 2 ? "if (vColor.g >= 0.02) discard;\n" : "") + (mode === 3 ? "gl_FragColor = vec4(vColor.rgb, 1.0);" : "float q = clamp((vZ - 0.5) / 2.0, 0.0, 1.0) * 255.0; gl_FragColor = vec4(floor(q) / 255.0, fract(q), 1.0, 1.0);"));
        };
        x.customProgramCacheKey = () => "z" + mode; return x; };
      const cb = new Float32Array(n * 3); for (const i of wing) { cb[i * 3] = (pos0[i * 3] + 0.25) / 0.5; cb[i * 3 + 1] = (pos0[i * 3 + 1] - 0.9) / 0.3; cb[i * 3 + 2] = pos0[i * 3 + 2] / 0.3; }
      g.setAttribute("color", new T.BufferAttribute(cb, 3));
      const k = (m) => { const k0 = kept[all.indexOf(m)]; return Array.isArray(k0) ? k0[0] : k0; };
      const usable = (m) => m.isMesh && !(k(m).transparent && k(m).opacity < 0.5);
      const shoot = (pick) => { for (let j = 0; j < all.length; j++) { const m = all[j]; const md = pick(m); m.visible = vis[j] && md !== null && usable(m); if (m.visible) m.material = zmat(k(m), md); } renderer.render(s.scene, s.camera); return renderer.domElement.toDataURL("image/png"); };
      shots.zwing = shoot((m) => (m === shirt ? 1 : null));
      shots.zhead = shoot((m) => (m === head ? 0 : null));
      shots.zrest = shoot((m) => (m === head ? null : m === shirt ? 2 : 0));
      shots.bind = shoot((m) => (m === shirt ? 3 : null));
    }
    all.forEach((m, j) => { m.material = kept[j]; m.visible = vis[j]; });
    s.scene.background = bg; s.scene.fog = fogWas;
    if (keptCol) g.setAttribute("color", keptCol); else g.deleteAttribute("color"); }
  shots.head = mask((m) => { if (m.name !== "head") return false; for (let p = m.parent; p; p = p.parent) if (p.name === "sal_head_mount") return true; return false; });
  // the collar's wings in the mesh: places of the cream vertices over y 0.93
  const P = shirt.geometry.getAttribute("position"), C = shirt.geometry.getAttribute("color");
  let mn = [9, 9, 9], mx = [-9, -9, -9], c = 0;
  for (let i = 0; i < P.count; i++) { if (C && !cream(C, i)) continue; const p = [P.getX(i), P.getY(i), P.getZ(i)]; if (p[1] < 0.93 || p[2] < 0) continue; c++; for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], p[k]); mx[k] = Math.max(mx[k], p[k]); } }
  lines.push(`cream vertices over y 0.93, z > 0: ${c}; min ${mn.map((x) => x.toFixed(3))}; max ${mx.map((x) => x.toFixed(3))}`);
  // SCRATCH B4691 (e): the cloth's whole state after the form, for the row's 13 eyes in Node (OUTGEOM=1 -> <tier>.geom.json)
  let outgeom = null;
  if (window.__outgeom) { const G = shirt.geometry; const r6 = (a) => Array.from(a, (x) => +(+x).toFixed(6));
    outgeom = { mesh: shirtName, form, wing: Array.from(wing), arrs: Object.fromEntries(Object.keys(G.attributes).map((k) => [k, { size: G.attributes[k].itemSize, data: r6(G.attributes[k].array) }])), morphs: Object.fromEntries(Object.keys(G.morphAttributes ?? {}).map((k) => [k, G.morphAttributes[k].map((A) => ({ size: A.itemSize, data: r6(A.array) }))])), index: G.index ? Array.from(G.index.array) : null }; }
  return { shots, lines, dump, parts, headMove, outgeom, tick: v.state().tick };
}, { tier, cam: { ...CAMS, w: W, h: H, dump: !!process.env.DUMP, seat: SEAT }, form: FORM, geom: GEOM });
if (got.error) { console.log(got.error, got.lines); await browser.close(); stop(); process.exit(1); }
for (const [k, url] of Object.entries(got.shots)) save(`${tier}.${k}.png`, url);
console.log(`${tier}: tick ${got.tick}`);
if (got.outgeom) fs.writeFileSync(path.join(out, `${tier}.geom.json`), JSON.stringify(got.outgeom));
if (got.dump) fs.writeFileSync(path.join(out, `${tier}.wings.json`), JSON.stringify(got.dump));
if (got.parts) fs.writeFileSync(path.join(out, `${tier}.parts.json`), JSON.stringify(got.parts));
for (const l of got.lines) console.log(`${tier} ${l}`);
for (const l of consoleLines.filter((l) => /error/i.test(l)).slice(0, 6)) console.log("page: " + l.slice(0, 300));
await browser.close();
stop();
process.exit(got.headMove != null && got.headMove > 0.1 ? 3 : 0);
