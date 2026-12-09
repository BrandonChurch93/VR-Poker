// B3657 (2) SCRATCH, a trace and no change: Sal as he stands at tick 124 of the collar row's take, from the row's
// camera ("close") on each tier, drawn (1) as the page's renderer draws it plain, (2) each mesh and material slot a
// flat colour of its own, (3) the paint with no light (map, vertex colours, colour), (4) back faces marked,
// (5) one light at a time, with and without its shadow, (6) all lights with no shadows.
//   node trace6.mjs <out dir> [tiers]
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { launch } from "/home/user/workspace/vr/tools/lib/browser.mjs";
const ROOT = "/home/user/workspace/vr";
const out = process.argv[2];
const tiers = (process.argv[3] ?? "rough,film").split(",");
const port = 4196;
const vite = spawn("./node_modules/.bin/vite", ["--port", String(port), "--strictPort", "--host", "127.0.0.1"], { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"], detached: true });
const stop = () => { try { process.kill(-vite.pid); } catch { /* gone */ } };
process.on("exit", stop);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const base = `http://127.0.0.1:${port}/`;
let up = false;
for (let i = 0; i < 240 && !up; i++) { try { up = (await fetch(base)).ok; } catch { /* not yet */ } if (!up) await wait(250); }
if (!up) { console.error("vite did not come up"); process.exit(1); }
const W = 1024, H = 768;
const EYE = [0, 1.25, 0.90], AIM = [0.04, 1.01, -0.58], FOV = 18, TICK = +(process.env.TICK ?? 124);
fs.mkdirSync(out, { recursive: true });
const POINTS = JSON.parse(fs.readFileSync("/tmp/k/thirteen/trace/points8.json", "utf8"));
const save = (name, url) => fs.writeFileSync(path.join(out, name), Buffer.from(url.split(",")[1], "base64"));
for (const tier of tiers) {
  const { browser, page, consoleLines } = await launch({ width: W, height: H });
  let patched = 0;
  await page.route("**/src/capture/api.ts*", async (route) => {
    const got = await route.fetch();
    let text = await got.text();
    const a = "gameScene = now.scene;";
    if (text.includes(a)) { text = text.replace(a, a + " window.__gs = now.scene; window.__gm = now.men; window.__THREE = THREE; window.__rr = renderer;"); patched++; }
    await route.fulfill({ response: got, body: text });
  });
  const t0 = Date.now();
  await page.goto(`${base}?mode=capture&tier=${tier}&w=${W}&h=${H}&seed=1987&preset=night.later&line=D2.10&captions=0`);
  await page.waitForFunction(() => window.vrPoker, null, { timeout: 300000 });
  await page.evaluate(async () => { await window.vrPoker.ready; });
  console.log(`${tier} ready ${((Date.now() - t0) / 1000).toFixed(1)} s; patched ${patched}`);
  const got = await page.evaluate(({ tick, eye, aim, fov, points }) => {
    const v = window.vrPoker, T = window.__THREE, renderer = window.__rr, s = window.__gs;
    v.still("eyes"); v.step(tick); v.setCamera(eye, aim, fov); v.still("eyes");
    const shots = {}, lines = [];
    const plain = () => { renderer.setRenderTarget(null); renderer.autoClear = true; renderer.render(s.scene, s.camera); return renderer.domElement.toDataURL("image/png"); };
    shots.stands = plain();
    // every drawn mesh and its material slots
    const meshes = [];
    s.scene.traverse((o) => { if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.material) meshes.push(o); });
    const under = (o) => { const names = []; for (let p = o; p; p = p.parent) if (p.name) names.push(p.name); return names.slice(0, 4).join(" < "); };
    const slots = [];
    for (const m of meshes) { const mats = Array.isArray(m.material) ? m.material : [m.material]; mats.forEach((mat, k) => slots.push({ m, k, mat })); }
    const LEV = [0, 36, 72, 108, 144, 180, 216, 252];
    const idOf = (i) => { const j = i + 1; return [LEV[j % 8], LEV[Math.floor(j / 8) % 8], LEV[Math.floor(j / 64) % 8]]; };
    const table = slots.map(({ m, k, mat }, i) => ({ i, rgb: idOf(i), name: under(m), slot: k, visible: m.visible, type: mat.type, mat: mat.name, side: mat.side, transparent: mat.transparent, opacity: mat.opacity, depthWrite: mat.depthWrite, vcol: !!mat.vertexColors, map: !!mat.map, colour: mat.color ? "#" + mat.color.getHexString() : "", casts: m.castShadow, receives: m.receiveShadow, skinned: !!m.isSkinnedMesh, order: m.renderOrder }));
    const swap = (make) => {
      const kept = meshes.map((m) => m.material);
      let i = 0;
      for (const m of meshes) {
        if (Array.isArray(m.material)) m.material = m.material.map((mat) => make(mat, i++, m)); else m.material = make(m.material, i++, m);
      }
      const url = plain();
      meshes.forEach((m, j) => { const made = m.material; m.material = kept[j]; for (const x of Array.isArray(made) ? made : [made]) x.dispose(); });
      return url;
    };
    const basic = (mat, extra) => new T.MeshBasicMaterial({ side: mat.side, transparent: false, depthWrite: true, depthTest: mat.depthTest, toneMapped: false, fog: false, ...extra });
    const bg = s.scene.background; const fogWas = s.scene.fog;
    s.scene.background = new T.Color(0, 0, 0); s.scene.fog = null;
    const only = (m) => m.isMesh;
    shots.id = swap((mat, i, m) => { const [r, g, b] = idOf(i); const x = only(m) ? basic(mat, { color: new T.Color().setRGB(r / 255, g / 255, b / 255, T.SRGBColorSpace) }) : basic(mat, { color: 0x000000 }); if (!only(m)) x.visible = false; if (mat.transparent && mat.opacity < 0.5) x.visible = false; return x; });
    shots.paint = swap((mat, i, m) => { const x = basic(mat, { color: mat.color ? mat.color.clone() : new T.Color(1, 1, 1), map: mat.map ?? null, vertexColors: !!mat.vertexColors }); if (!only(m) || (mat.transparent && mat.opacity < 0.5)) x.visible = false; return x; });
    shots.facing = swap((mat, i, m) => {
      const x = basic(mat, { color: 0x808080 });
      x.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace("#include <dithering_fragment>", "#include <dithering_fragment>\n gl_FragColor = vec4(gl_FrontFacing ? vec3(0.0, 0.6, 0.0) : vec3(1.0, 0.0, 1.0), 1.0);"); };
      x.customProgramCacheKey = () => "facing";
      if (!only(m) || (mat.transparent && mat.opacity < 0.5)) x.visible = false; return x;
    });
    s.scene.background = bg; s.scene.fog = fogWas;
    const rc = new T.Raycaster(); const salMeshes = meshes.filter((m) => m.isMesh && m.visible && /sal/.test(under(m)));
    const size = renderer.getSize(new T.Vector2());
    const kinds = {}; const ys = {};
    for (const [px, py] of points) {
      rc.setFromCamera(new T.Vector2(((px + 0.5) / size.x) * 2 - 1, -(((py + 0.5) / size.y) * 2 - 1)), s.camera);
      const h = rc.intersectObjects(salMeshes, false)[0];
      let kind = "nothing";
      if (h) {
        kind = h.object.name;
        if ((h.object.name === "sal_body" || h.object.name === "sal_shirt") && h.face) {
          const pos = h.object.geometry.getAttribute("position"), col = h.object.geometry.getAttribute("color");
          const P = [h.face.a, h.face.b, h.face.c].map((i) => new T.Vector3().fromBufferAttribute(pos, i));
          const n = new T.Vector3().subVectors(P[1], P[0]).cross(new T.Vector3().subVectors(P[2], P[0])).normalize();
          const yMean = (P[0].y + P[1].y + P[2].y) / 3, level = Math.abs(n.y) >= Math.SQRT1_2;
          const cream = !col || (col.getX(h.face.a) > 0.55 && col.getY(h.face.a) > 0.4);
          kind += !cream ? " (not the collar's paint)" : level ? (yMean >= 1.05 ? ": level face, in the file at 1.05 m or over (the collar's upper side)" : ": level face under 1.05 m in the file (the top's closing piece)") : ": standing face";
          const k2 = kind; (ys[k2] ??= []).push(yMean);
        }
      }
      kinds[kind] = (kinds[kind] ?? 0) + 1;
    }
    for (const [k, c] of Object.entries(kinds).sort((a, b) => b[1] - a[1])) { const y = ys[k]; lines.push(`${c} of ${points.length} rays: ${k}${y ? `; file height ${Math.min(...y).toFixed(3)} to ${Math.max(...y).toFixed(3)} m` : ""}`); }
    const st = v.state();
    return { shots, lines, table, lights: [], tone: renderer.toneMapping, exposure: renderer.toneMappingExposure, env: !!s.scene.environment, envI: s.scene.environmentIntensity, tick: st.tick, sal: st.men && st.men.Sal ? `${st.men.Sal.action} since ${st.men.Sal.actionSince}` : "" };
  }, { tick: TICK, eye: EYE, aim: AIM, fov: FOV, points: POINTS[tier] });
  for (const [k, url] of Object.entries(got.shots)) save(`${tier}.${k}.png`, url);
  for (const l of got.lines) console.log(`${tier} ${l}`);
  if (0) fs.writeFileSync(path.join(out, `${tier}.table.json`), JSON.stringify({ table: got.table, lights: got.lights, tone: got.tone, exposure: got.exposure, env: got.env, envI: got.envI }, null, 1));
  console.log(`${tier}: tick ${got.tick}; Sal ${got.sal}; ${got.table.length} slots; ${got.lights.length} lights; tone ${got.tone} exposure ${got.exposure}; environment ${got.env}; shots ${Object.keys(got.shots).join(" ")}`);
  for (const l of got.lights) console.log(`${tier} light ${JSON.stringify(l)}`);
  for (const l of consoleLines.filter((l) => /error/i.test(l)).slice(0, 6)) console.log("page: " + l.slice(0, 300));
  await browser.close();
  await wait(10000);
}
stop();
process.exit(0);
