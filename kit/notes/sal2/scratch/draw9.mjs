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
const CLOSE = process.env.CAM === 'close';
const W = +(process.env.W ?? (CLOSE ? 512 : 1280)), H = +(process.env.H ?? (CLOSE ? 384 : 960)), AGES = +(process.env.AGES ?? 7);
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
// SCRATCH (B3902): the collar's points from the seat at tick 600: (1) the still as it stands; (2) a map of the
// cream mesh's islands (faces joined by a shared place) in the box; (3) with env PAINT (a JSON list of island
// numbers) those islands painted as the waistcoat, and the still again.
const BOX = [585, 425, 705, 500];
const PAINT = process.env.PAINT ? JSON.parse(process.env.PAINT) : null;
const got = await page.evaluate(({ box, paint, tier, close, cut }) => {
  const v = window.vrPoker, T = window.__THREE, renderer = window.__rr, s = window.__gs;
  if (close) { v.setCamera([0, 1.25, 0.90], [0.04, 1.01, -0.58], 18); }
  else { v.hands([{ tick: 30, presses: ["shop.buy:clippers"] }]); v.step(600); }
  const shots = {}, lines = [];
  shots.before = v.still("eyes");
  const name = tier === "film" ? "sal_shirt" : "sal_body";
  let mesh = null; const others = [];
  s.scene.traverse((o) => { if (o.isMesh && o.name === name && !mesh) mesh = o; else if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.material) others.push(o); });
  if (!mesh) return { error: "no mesh " + name };
  const g = mesh.geometry, pos = g.getAttribute("position"), col = g.getAttribute("color"), idx = g.index;
  const n = pos.count, par = new Int32Array(n); for (let i = 0; i < n; i++) par[i] = i;
  const find = (a) => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; };
  const join = (a, b) => { a = find(a); b = find(b); if (a !== b) par[b] = a; };
  const at = new Map();
  for (let i = 0; i < n; i++) { const k = `${Math.round(pos.getX(i) * 20000)},${Math.round(pos.getY(i) * 20000)},${Math.round(pos.getZ(i) * 20000)}`; const w = at.get(k); if (w === undefined) at.set(k, i); else join(w, i); }
  const tris = idx ? idx.count / 3 : n / 3; const vi = (t, k) => (idx ? idx.getX(t * 3 + k) : t * 3 + k);
  for (let t = 0; t < tris; t++) { join(vi(t, 0), vi(t, 1)); join(vi(t, 0), vi(t, 2)); }
  const roots = new Map(); const isl = new Int32Array(n).fill(-1);
  for (let t = 0; t < tris; t++) for (let k = 0; k < 3; k++) { const r = find(vi(t, k)); if (!roots.has(r)) roots.set(r, roots.size); }
  for (let i = 0; i < n; i++) { const r = find(i); isl[i] = roots.has(r) ? roots.get(r) : -1; }
  const N = roots.size;
  const stat = Array.from({ length: N }, () => ({ verts: 0, min: [9, 9, 9], max: [-9, -9, -9], c: [0, 0, 0] }));
  for (let i = 0; i < n; i++) { if (isl[i] < 0) continue; const q = stat[isl[i]]; q.verts++; const p = [pos.getX(i), pos.getY(i), pos.getZ(i)]; for (let k = 0; k < 3; k++) { q.min[k] = Math.min(q.min[k], p[k]); q.max[k] = Math.max(q.max[k], p[k]); } if (col) { q.c[0] += col.getX(i); q.c[1] += col.getY(i); q.c[2] += col.getZ(i); } }
  // the id draw: the cream mesh by island, cream paint alone (other paint of the mesh grey), all else black
  const idOf = (j) => [8 + 16 * (j % 16), 8 + 16 * (Math.floor(j / 16) % 16), 8 + 16 * (Math.floor(j / 256) % 16)];
  const lin = new T.Color();
  const idCol = new Float32Array(n * 3);
  const cream = (i) => !col || (col.getX(i) > 0.55 && col.getY(i) > 0.4);
  for (let i = 0; i < n; i++) { const [r, gg, b] = isl[i] < 0 ? [0, 0, 0] : cream(i) ? idOf(isl[i] + 1) : [4, 4, 4]; lin.setRGB(r / 255, gg / 255, b / 255, T.SRGBColorSpace); idCol[i * 3] = lin.r; idCol[i * 3 + 1] = lin.g; idCol[i * 3 + 2] = lin.b; }
  const keptCol = col; const keptMat = mesh.material;
  const idAttr = new T.BufferAttribute(idCol, 3);
  const basic = (mat, extra) => new T.MeshBasicMaterial({ side: mat.side, transparent: false, depthWrite: true, toneMapped: false, fog: false, ...extra });
  const kept = others.map((m) => m.material);
  for (const m of others) { const mk = (mat) => { const x = basic(mat, { color: 0x000000 }); if (!m.isMesh || (mat.transparent && mat.opacity < 0.5)) x.visible = false; return x; }; m.material = Array.isArray(m.material) ? m.material.map(mk) : mk(m.material); }
  g.setAttribute("color", idAttr);
  const idMat = basic(Array.isArray(keptMat) ? keptMat[0] : keptMat, { vertexColors: true, color: 0xffffff }); idMat.flatShading = false;
  mesh.material = idMat;
  const bg = s.scene.background, fogWas = s.scene.fog; s.scene.background = new T.Color(0, 0, 0); s.scene.fog = null;
  renderer.setRenderTarget(null); renderer.autoClear = true; renderer.render(s.scene, s.camera);
  shots.id = renderer.domElement.toDataURL("image/png");
  s.scene.background = bg; s.scene.fog = fogWas;
  others.forEach((m, j) => { m.material = kept[j]; });
  mesh.material = keptMat; if (keptCol) g.setAttribute("color", keptCol); else g.deleteAttribute("color");
  // the waistcoat's paint as this mesh would carry it
  let paintRgb = null;
  if (tier === "film") {
    let w = null; s.scene.traverse((o) => { if (o.isMesh && o.name === "sal_waistcoat" && !w) w = o; });
    const wm = Array.isArray(w.material) ? w.material[0] : w.material, sm = Array.isArray(keptMat) ? keptMat[0] : keptMat;
    paintRgb = [wm.color.r / sm.color.r, wm.color.g / sm.color.g, wm.color.b / sm.color.b];
    lines.push(`film: waistcoat ${"#" + wm.color.getHexString()} over shirt ${"#" + sm.color.getHexString()}: vertex colour ${paintRgb.map((x) => x.toFixed(3)).join(" ")}`);
  }
  const table = stat.map((q, j) => ({ j, id: idOf(j + 1), verts: q.verts, min: q.min.map((x) => +x.toFixed(4)), max: q.max.map((x) => +x.toFixed(4)), c: q.c.map((x) => +(x / q.verts).toFixed(3)) }));
  if (paint && keptCol) {
    const set = new Set(paint.islands);
    const rgb = paint.rgb ?? paintRgb;
    let c = 0;
    for (let i = 0; i < n; i++) if (set.has(isl[i]) && cream(i) && (!paint.yMax || pos.getY(i) <= paint.yMax) && (!paint.yMin || pos.getY(i) >= paint.yMin)) { keptCol.setXYZ(i, rgb[0], rgb[1], rgb[2]); c++; }
    keptCol.needsUpdate = true;
    lines.push(`painted ${c} of ${n} vertices as ${rgb.map((x) => x.toFixed(3)).join(" ")}`);
    shots.after = v.still("eyes");
  }
  if (cut) {
    // SCRATCH B3975 kind C: the waistcoat's opening cut lower and wider in the draw alone (its triangles inside a V left out)
    const inCut = (i, P) => { const x = P.getX(i), y = P.getY(i); return y > cut.yMin && Math.abs(x) < cut.x0 + cut.k * (y - cut.yMin); };
    const cutMesh = (m, isW) => { const G = m.geometry, P = G.getAttribute("position"), I = G.index; const keep = []; let c = 0; for (let t = 0; t < I.count / 3; t++) { const a = I.getX(t * 3), b = I.getX(t * 3 + 1), d = I.getX(t * 3 + 2); if (isW(a) && isW(b) && isW(d) && inCut(a, P) && inCut(b, P) && inCut(d, P)) { c++; continue; } keep.push(a, b, d); } G.setIndex(keep); return [c, I.count / 3, G.groups.length]; };
    let got = [0, 0, 0];
    if (cut.d) { /* move, below */ } else if (tier === "film") { let w = null; s.scene.traverse((o) => { if (o.isMesh && o.name === "sal_waistcoat" && !w) w = o; }); got = cutMesh(w, () => true); }
    else { const near = (i) => Math.abs(keptCol.getX(i) - 0.128) < 0.04 && Math.abs(keptCol.getY(i) - 0.087) < 0.04 && Math.abs(keptCol.getZ(i) - 0.165) < 0.04; got = cutMesh(mesh, near); }
    lines.push(`cut ${got[0]} of ${got[1]} triangles (groups ${got[2]}) with ${JSON.stringify(cut)}`);
    shots.cut = v.still("eyes");
    if (cut.d) {
      // the opening's edge moved outward by d (the edge at |x| = k (y - y0)); vertices within 2 d of it squeezed; down to yLow
      const mv = (m, isW) => { const P = m.geometry.getAttribute("position"); let c = 0; for (let i = 0; i < P.count; i++) { if (!isW(i)) continue; const x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (z < 0.1 || y < cut.yLow || y > 1.2) continue; const xe = Math.max(0, cut.k * (y - cut.y0)); const u = Math.abs(x) - xe; if (u < -0.006 || u >= 2 * cut.d) continue; const nx = xe + cut.d + Math.max(0, u) / 2; P.setX(i, (x < 0 ? -1 : 1) * nx); c++; } P.needsUpdate = true; return c; };
      let c2;
      if (tier === "film") { let w = null; s.scene.traverse((o) => { if (o.isMesh && o.name === "sal_waistcoat" && !w) w = o; }); c2 = mv(w, () => true); }
      else { const near = (i) => Math.abs(keptCol.getX(i) - 0.128) < 0.04 && Math.abs(keptCol.getY(i) - 0.087) < 0.04 && Math.abs(keptCol.getZ(i) - 0.165) < 0.04; c2 = mv(mesh, near); }
      lines.push(`moved ${c2} vertices of the waistcoat with ${JSON.stringify(cut)}`);
      shots.cut = v.still("eyes");
    }
  }
  return { shots, lines, table, islands: N, verts: n, tris, tick: v.state().tick, hasCol: !!col };
}, { box: BOX, paint: PAINT ? PAINT[tier] : null, tier, close: CLOSE, cut: process.env.CUT ? JSON.parse(process.env.CUT) : null });
if (got.error) { console.log(got.error); await browser.close(); stop(); process.exit(1); }
for (const [k, url] of Object.entries(got.shots)) save(`${tier}.${k}.png`, url);
fs.writeFileSync(path.join(out, `${tier}.islands.json`), JSON.stringify(got.table));
console.log(`${tier}: tick ${got.tick}; ${got.verts} vertices, ${got.tris} triangles, ${got.islands} islands; colour attr ${got.hasCol}`);
for (const l of got.lines) console.log(`${tier} ${l}`);
for (const l of consoleLines.filter((l) => /error/i.test(l)).slice(0, 6)) console.log("page: " + l.slice(0, 300));
await browser.close();
stop();
process.exit(0);
