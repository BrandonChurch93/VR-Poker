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
const got = await page.evaluate(({ tier, cam, form }) => {
  const v = window.vrPoker, T = window.__THREE, renderer = window.__rr, s = window.__gs;
  if (!cam.seat) v.setCamera(cam.pos, cam.target, cam.fov);
  const shots = {}, lines = [];
  const all = []; s.scene.traverse((o) => { if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.material) all.push(o); });
  const sal = all.filter((o) => /^sal/i.test(o.name));
  lines.push("sal meshes: " + sal.map((o) => `${o.name}(${o.geometry.getAttribute("position").count}${o.geometry.getAttribute("color") ? ",col" : ""}${o.isSkinnedMesh ? ",skin" : ""})`).join(" "));
  { const cnt = new Map(); for (const o of all) { let p = o, path = []; for (let k = 0; k < 4 && p; k++, p = p.parent) path.push(p.name || p.type); const key = path.join("<"); cnt.set(key, (cnt.get(key) ?? 0) + 1); } if (window.__names) lines.push("all: " + [...cnt].map(([k, c]) => k + " x" + c).join(" | ")); }
  const shirtName = tier === "film" ? "sal_shirt" : "sal_body";
  const shirt = all.find((o) => o.isMesh && o.name === shirtName);
  if (!shirt) return { error: "no mesh " + shirtName, lines };
  // the shirt's islands (faces joined by a shared place); the two wings: over 200 vertices, y from about 0.939 to about 1.078
  const g = shirt.geometry, pos = g.getAttribute("position"), idx = g.index, n = pos.count;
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
  if (form) {
    // SCRATCH B4039 (1) form trial, the draw alone: each wing's vertices move by w * (side * form.dx, form.dy, form.dz);
    // w = smooth(h) * smooth(u), h = the height over the point's level (form.y0 to form.y1), u = how far out (form.x0 to form.x1)
    const sm = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
    let c = 0, far = 0;
    for (const i of wing) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i); const h = sm((y - form.y0) / (form.y1 - form.y0)), u = form.x1 > form.x0 ? sm((Math.abs(x) - form.x0) / (form.x1 - form.x0)) : 1; const w = Math.pow(h, form.ph ?? 1) * Math.pow(u, form.pu ?? 1); if (w <= 0) continue; const sd = x < 0 ? -1 : 1; pos.setXYZ(i, x + sd * form.dx * w, y + form.dy * w, z + (form.dz ?? 0) * w); c++; far = Math.max(far, w); }
    pos.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
    lines.push(`form trial: moved ${c} of ${wing.length} wing vertices, largest weight ${far.toFixed(2)}, with ${JSON.stringify(form)}`);
  }
  shots.still = v.still("eyes");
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
  shots.head = mask((m) => { if (m.name !== "head") return false; for (let p = m.parent; p; p = p.parent) if (p.name === "sal_head_mount") return true; return false; });
  // the collar's wings in the mesh: places of the cream vertices over y 0.93
  const P = shirt.geometry.getAttribute("position"), C = shirt.geometry.getAttribute("color");
  let mn = [9, 9, 9], mx = [-9, -9, -9], c = 0;
  for (let i = 0; i < P.count; i++) { if (C && !cream(C, i)) continue; const p = [P.getX(i), P.getY(i), P.getZ(i)]; if (p[1] < 0.93 || p[2] < 0) continue; c++; for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], p[k]); mx[k] = Math.max(mx[k], p[k]); } }
  lines.push(`cream vertices over y 0.93, z > 0: ${c}; min ${mn.map((x) => x.toFixed(3))}; max ${mx.map((x) => x.toFixed(3))}`);
  return { shots, lines, dump, tick: v.state().tick };
}, { tier, cam: { ...CAMS, w: W, h: H, dump: !!process.env.DUMP, seat: SEAT }, form: FORM });
if (got.error) { console.log(got.error, got.lines); await browser.close(); stop(); process.exit(1); }
for (const [k, url] of Object.entries(got.shots)) save(`${tier}.${k}.png`, url);
console.log(`${tier}: tick ${got.tick}`);
if (got.dump) fs.writeFileSync(path.join(out, `${tier}.wings.json`), JSON.stringify(got.dump));
for (const l of got.lines) console.log(`${tier} ${l}`);
for (const l of consoleLines.filter((l) => /error/i.test(l)).slice(0, 6)) console.log("page: " + l.slice(0, 300));
await browser.close();
stop();
process.exit(0);
