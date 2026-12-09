// SCRATCH B4454: a print by parts of the px under Sal's chin at m335's frame (the head's builder's render_b4385.mjs
// staging, word for word: night.first, seed 1988, line F1.03, frame 124, dart=0, captions off, eye [0,1.25,0.898],
// target the eyes' midpoint with y -0.04, fov 26.3, 480x360). Writes only into the out dir; nothing in the tree.
//   HEADREF=<git ref|""> npx tsx slit.mts <out dir> <rough|film>
// Passes (to a target with one sample a px, so each px has one surface): id (which mesh, front or back face),
// paint (the unlit base colour: colour x map x vertex colour, linear), depth (m from the eye), wing (the collar's
// two islands of the shirt mesh).
import fs from "node:fs";
import path from "node:path";
import { spawn, execFileSync } from "node:child_process";
const ROOT = "/home/user/workspace/vr";
const { launch } = await import(path.join(ROOT, "tools/lib/browser.mjs"));
const { readTheList } = await import(path.join(ROOT, "src/sound/testing/listread.ts"));
const { makeWorldTake, worldTakeText } = await import(path.join(ROOT, "src/capture/worldtake.ts"));
const out = process.argv[2];
const tier = process.argv[3] ?? "rough";
const HEADREF = process.env.HEADREF ?? "";
await readTheList();
const takeText = worldTakeText(makeWorldTake({ preset: "night.first", seed: 1988, line: "F1.03", captions: false }));
const W = 480, H = 360, SEAT_EYE = [0, 1.25, 0.898];
const port = 4197;
const vite = spawn("./node_modules/.bin/vite", ["--port", String(port), "--strictPort", "--host", "127.0.0.1"], { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"], detached: true });
const stop = () => { try { process.kill(-vite.pid!); } catch { /* gone */ } };
process.on("exit", stop);
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const base = `http://127.0.0.1:${port}/`;
let up = false;
for (let i = 0; i < 240 && !up; i++) { try { up = (await fetch(base)).ok; } catch { /* not yet */ } if (!up) await wait(250); }
if (!up) { console.error("vite did not come up"); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const { browser, page, consoleLines } = await launch({ width: W, height: H });
let patched = 0;
await page.route("**/src/capture/api.ts*", async (route: any) => {
  const got = await route.fetch();
  let text = await got.text();
  const a = "gameScene = now.scene;";
  if (text.includes(a)) { text = text.replace(a, a + " window.__gs = now.scene; window.__THREE = THREE; window.__rr = renderer;"); patched++; }
  await route.fulfill({ response: got, body: text });
});
if (HEADREF) {
  const buf = execFileSync("git", ["show", `${HEADREF}:public/assets/men/sal-head.${tier}.glb`], { cwd: ROOT, maxBuffer: 1 << 28 });
  console.log(`${tier}: the head file is ${HEADREF}'s, ${buf.length} bytes`);
  await page.route(`**/assets/men/sal-head.${tier}.glb*`, (route: any) => route.fulfill({ status: 200, contentType: "model/gltf-binary", body: buf }));
} else console.log(`${tier}: the head file is the tree's own`);
const t0 = Date.now();
await page.goto(`${base}?mode=capture&preset=night.first&line=F1.03&seed=1988&tier=${tier}&dart=0&width=64&height=48`, { waitUntil: "domcontentloaded", timeout: 300000 });
await page.waitForFunction(() => Boolean((window as any).vrPoker?.ready), null, { timeout: 300000 });
await page.evaluate(() => (window as any).vrPoker.ready);
console.log(`${tier} ready ${((Date.now() - t0) / 1000).toFixed(1)} s; patched ${patched}`);
await page.evaluate("globalThis.__name = (f) => f;"); // tsx names functions with a helper the page does not have
const got = await page.evaluate(async ({ seatEye, w, h, tkText, tier, dark }: any) => {
  const v = (window as any).vrPoker, T = (window as any).__THREE, renderer = (window as any).__rr, s = (window as any).__gs;
  const lines: string[] = [];
  v.setCaptions(false);
  await v.loadTake(tkText);
  v.setFormat(64, 48);
  await v.frame(124);
  const root = s.scene; root.updateMatrixWorld(true);
  const mount = root.getObjectByName("sal_head_mount");
  const eL = mount.getObjectByName("eyeball_L").matrixWorld.elements, eR = mount.getObjectByName("eyeball_R").matrixWorld.elements;
  const mid = [(eL[12] + eR[12]) * 0.5, (eL[13] + eR[13]) * 0.5, (eL[14] + eR[14]) * 0.5];
  v.setFormat(w, h);
  v.setCamera(seatEye, [mid[0], mid[1] - 0.04, mid[2]], 26.3);
  const fr = await v.frame(124);
  const still = await v.png();
  lines.push(`frame ${JSON.stringify(fr)}; eyes' midpoint ${mid.map((x: number) => x.toFixed(4))}; canvas ${renderer.domElement.width}x${renderer.domElement.height}`);
  { const cd = new T.Vector3(); s.camera.getWorldDirection(cd); lines.push(`camera: at ${s.camera.position.toArray().map((x: number) => x.toFixed(4))}, looks along ${cd.toArray().map((x: number) => x.toFixed(5))}, fov ${s.camera.fov}, aspect ${s.camera.aspect.toFixed(4)}`); }
  const all: any[] = []; s.scene.traverse((o: any) => { if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.material) all.push(o); });
  const names = all.map((o: any) => { const p: string[] = []; for (let q = o, k = 0; q && k < 4; q = q.parent, k++) p.push(q.name || q.type); return p.join("<"); });
  // the collar's two islands of the shirt mesh (as the draw tool finds them)
  const shirtName = tier === "film" ? "sal_shirt" : "sal_body";
  const shirt = all.find((o: any) => o.isMesh && o.name === shirtName);
  const g = shirt.geometry, pos = g.getAttribute("position"), idx = g.index, n = pos.count;
  const par = new Int32Array(n); for (let i = 0; i < n; i++) par[i] = i;
  const find = (a: number) => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; };
  const join = (a: number, b: number) => { a = find(a); b = find(b); if (a !== b) par[b] = a; };
  const at = new Map<string, number>();
  for (let i = 0; i < n; i++) { const k = `${Math.round(pos.getX(i) * 20000)},${Math.round(pos.getY(i) * 20000)},${Math.round(pos.getZ(i) * 20000)}`; const q = at.get(k); if (q === undefined) at.set(k, i); else join(q, i); }
  const tris = idx ? idx.count / 3 : n / 3; const vi = (t: number, k: number) => (idx ? idx.getX(t * 3 + k) : t * 3 + k);
  for (let t = 0; t < tris; t++) { join(vi(t, 0), vi(t, 1)); join(vi(t, 0), vi(t, 2)); }
  const box = new Map<number, any>();
  for (let i = 0; i < n; i++) { const r = find(i); let q = box.get(r); if (!q) { q = { c: 0, y0: 9, y1: -9, x0: 9, x1: -9 }; box.set(r, q); } q.c++; q.y0 = Math.min(q.y0, pos.getY(i)); q.y1 = Math.max(q.y1, pos.getY(i)); q.x0 = Math.min(q.x0, pos.getX(i)); q.x1 = Math.max(q.x1, pos.getX(i)); }
  const wingRoots = new Set([...box].filter(([, q]) => q.c > 200 && Math.abs(q.y0 - 0.939) < 0.004 && Math.abs(q.y1 - 1.078) < 0.004 && q.x1 - q.x0 < 0.13).map(([r]) => r));
  const wset = new Float32Array(n * 3); let wc = 0; for (let i = 0; i < n; i++) if (wingRoots.has(find(i))) { wset[i * 3] = wset[i * 3 + 1] = wset[i * 3 + 2] = 1; wc++; }
  lines.push(`shirt mesh ${shirtName}: ${n} points, ${tris} triangles, vertex colour ${g.getAttribute("color") ? "yes" : "no"}; wing islands ${wingRoots.size}, ${wc} points`);
  // the passes
  const kept = all.map((m: any) => m.material), vis = all.map((m: any) => m.visible);
  const bg = s.scene.background, fogWas = s.scene.fog; s.scene.background = null; s.scene.fog = null;
  const rt = new T.WebGLRenderTarget(w, h, { depthBuffer: true, samples: 0 });
  const clearWas = new T.Color(); renderer.getClearColor(clearWas); const alphaWas = renderer.getClearAlpha();
  const tails: Record<string, string> = {
    id: "gl_FragColor = vec4(uId.x, uId.y, gl_FrontFacing ? 1.0 : 0.0, 1.0);",
    paint: "gl_FragColor = vec4(clamp(diffuseColor.rgb, 0.0, 1.0), 1.0);",
    depth: "float uu = min(65535.0, floor((1.0 / gl_FragCoord.w) * 20000.0)); gl_FragColor = vec4(floor(uu / 256.0) / 255.0, mod(uu, 256.0) / 255.0, 0.0, 1.0);",
    wing: "gl_FragColor = vec4(uId.x > 2.0 ? vColor.rgb : vec3(0.0), 1.0);",
    bind: "gl_FragColor = vec4(uId.x > 2.0 ? vColor.rgb : vec3(0.0), 1.0);",
  };
  // bind: the shirt mesh's file place of each px, x (x + 0.25) / 0.5, y (y - 0.9) / 0.3, z (z + 0.05) / 0.3
  const bset = new Float32Array(n * 3); for (let i = 0; i < n; i++) { bset[i * 3] = Math.min(1, Math.max(0, (pos.getX(i) + 0.25) / 0.5)); bset[i * 3 + 1] = Math.min(1, Math.max(0, (pos.getY(i) - 0.9) / 0.3)); bset[i * 3 + 2] = Math.min(1, Math.max(0, (pos.getZ(i) + 0.05) / 0.3)); }
  const shoot = (pass: string) => {
    const keptCol = g.getAttribute("color") ?? null;
    const own = pass === "wing" || pass === "bind";
    if (own) g.setAttribute("color", new T.BufferAttribute(pass === "wing" ? wset : bset, 3));
    all.forEach((m: any, j: number) => {
      const mk = (mat: any) => {
        if (pass === "normal" || pass === "flat") { const xn = new T.MeshNormalMaterial({ side: mat.side, flatShading: pass === "flat" }); if (!m.isMesh || (mat.transparent && mat.opacity < 0.5) || mat.visible === false) xn.visible = false; return xn; }
        const hasCol = !!m.geometry.getAttribute("color") && (own ? m === shirt : !!mat.vertexColors);
        const x = new T.MeshBasicMaterial({ side: mat.side, transparent: false, depthWrite: true, toneMapped: false, fog: false, vertexColors: hasCol });
        if (mat.color) x.color.copy(mat.color);
        if (mat.map) x.map = mat.map;
        if (mat.alphaTest > 0) x.alphaTest = mat.alphaTest;
        if (mat.alphaMap) x.alphaMap = mat.alphaMap;
        if (!m.isMesh || (mat.transparent && mat.opacity < 0.5) || mat.visible === false) x.visible = false;
        const isShirt = m === shirt;
        x.onBeforeCompile = (sh: any) => {
          sh.uniforms.uId = { value: own ? new T.Vector2(isShirt ? 3 : 0, 0) : new T.Vector2((j & 255) / 255, (j >> 8) / 255) };
          sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec2 uId;").replace("#include <dithering_fragment>", "#include <dithering_fragment>\n " + (own && !hasCol ? "gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);" : tails[pass]));
        };
        x.customProgramCacheKey = () => "slit." + pass + (hasCol ? ".c" : "");
        return x;
      };
      m.material = Array.isArray(kept[j]) ? kept[j].map(mk) : mk(kept[j]);
    });
    renderer.setRenderTarget(rt); renderer.setClearColor(0xffffff, 1); renderer.autoClear = true; renderer.clear(); renderer.render(s.scene, s.camera);
    const buf = new Uint8Array(w * h * 4); renderer.readRenderTargetPixels(rt, 0, 0, w, h, buf);
    renderer.setRenderTarget(null);
    all.forEach((m: any, j: number) => { m.material = kept[j]; m.visible = vis[j]; });
    if (own) { if (keptCol) g.setAttribute("color", keptCol); else g.deleteAttribute("color"); }
    let bin = ""; for (let i = 0; i < buf.length; i += 32768) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 32768) as any);
    return btoa(bin);
  };
  const passes: Record<string, string> = {};
  for (const p of ["id", "paint", "depth", "wing", "bind", "normal", "flat"]) passes[p] = shoot(p);
  renderer.setClearColor(clearWas, alphaWas); s.scene.background = bg; s.scene.fog = fogWas; rt.dispose();
  // the still again after the passes: must be the first still px for px
  await v.frame(124);
  const again = await v.png();
  lines.push(`the still drawn again after the passes is ${again === still ? "the same" : "NOT the same as"} the first, byte for byte`);
  // B4454: the wing's triangles under the named px at this frame, by CPU (no draw): the face's own normal with and without the collarYield move, and the stored normals the lights see.
  let tri: any = null;
  if (dark) {
    s.scene.updateMatrixWorld(true); s.camera.updateMatrixWorld(true);
    const dict = shirt.morphTargetDictionary, infl = shirt.morphTargetInfluences, cy = dict && typeof dict.collarYield === "number" ? dict.collarYield : -1;
    const inflNow = cy >= 0 ? infl[cy] : null, nA = g.getAttribute("normal"), mw = shirt.matrixWorld;
    const wingT: number[] = []; for (let t = 0; t < tris; t++) if (wset[vi(t, 0) * 3] > 0) wingT.push(t);
    const used = new Set<number>(); for (const t of wingT) for (let k = 0; k < 3; k++) used.add(vi(t, k));
    const place = () => { const m = new Map<number, any>(); for (const i of used) { const p3 = new T.Vector3(); shirt.getVertexPosition(i, p3); p3.applyMatrix4(mw); m.set(i, p3); } return m; };
    const withM = place(); let noM = withM; if (cy >= 0) { infl[cy] = 0; noM = place(); infl[cy] = inflNow; }
    const nrmW = new Map<number, any>(); for (const i of used) { const a = new T.Vector3().fromBufferAttribute(pos, i), b = a.clone().add(new T.Vector3().fromBufferAttribute(nA, i).multiplyScalar(0.001)); shirt.applyBoneTransform(i, a); shirt.applyBoneTransform(i, b); a.applyMatrix4(mw); b.applyMatrix4(mw); nrmW.set(i, b.sub(a).normalize()); }
    const fnOf = (m: Map<number, any>, t: number) => { const a = m.get(vi(t, 0)), b = m.get(vi(t, 1)), c = m.get(vi(t, 2)); return new T.Vector3().subVectors(b, a).cross(new T.Vector3().subVectors(c, a)).normalize(); };
    const deg = (a: any, b: any) => (Math.acos(Math.min(1, Math.max(-1, a.dot(b)))) * 180) / Math.PI;
    const scr = new Map<number, any>(); for (const i of used) { const q = withM.get(i).clone().project(s.camera); scr.set(i, [((q.x + 1) / 2) * w, ((1 - q.y) / 2) * h, q.z]); }
    const hit = (x: number, y: number) => { let best = -1, bz = 9; for (const t of wingT) { const [ax, ay, az] = scr.get(vi(t, 0)), [bx, by, bzz] = scr.get(vi(t, 1)), [cx, cy2, cz] = scr.get(vi(t, 2)); const d = (by - cy2) * (ax - cx) + (cx - bx) * (ay - cy2); if (Math.abs(d) < 1e-9) continue; if (fnOf(withM, t).dot(new T.Vector3().subVectors(s.camera.position, withM.get(vi(t, 0)))) <= 0) continue; /* the material draws front faces alone */ const l0 = ((by - cy2) * (x - cx) + (cx - bx) * (y - cy2)) / d, l1 = ((cy2 - ay) * (x - cx) + (ax - cx) * (y - cy2)) / d, l2 = 1 - l0 - l1; if (l0 < 0 || l1 < 0 || l2 < 0) continue; const z = l0 * az + l1 * bzz + l2 * cz; if (z < bz) { bz = z; best = t; } } return best; };
    const per = new Map<number, number>(); let none = 0; for (const [y, x] of dark) { const t = hit(x + 0.5, y + 0.5); if (t < 0) none++; else per.set(t, (per.get(t) ?? 0) + 1); }
    const r3 = (a: any) => a.toArray().map((x: number) => +x.toFixed(3));
    const rows = [...per].map(([t, px]) => { const f1 = fnOf(withM, t), f0 = fnOf(noM, t); const ids = [0, 1, 2].map((k) => vi(t, k)); return { t, px, ids, file: ids.map((i) => [pos.getX(i), pos.getY(i), pos.getZ(i)].map((x) => +x.toFixed(4))), moveMm: ids.map((i) => +(withM.get(i).distanceTo(noM.get(i)) * 1000).toFixed(2)), faceWith: r3(f1), faceWithout: r3(f0), faceTurnDeg: +deg(f1, f0).toFixed(1), stored: ids.map((i) => r3(nrmW.get(i))), toFaceWith: ids.map((i) => +deg(nrmW.get(i), f1).toFixed(0)), toFaceWithout: ids.map((i) => +deg(nrmW.get(i), f0).toFixed(0)) }; });
    let overWith = 0, overWithout = 0, moved = 0, turnMost = 0; for (const t of wingT) { const f1 = fnOf(withM, t), f0 = fnOf(noM, t); let a = false, b = false; for (let k = 0; k < 3; k++) { const nn = nrmW.get(vi(t, k)); if (deg(nn, f1) > 90) a = true; if (deg(nn, f0) > 90) b = true; } if (a) overWith++; if (b) overWithout++; const tn = deg(f1, f0); if (tn > 1) moved++; turnMost = Math.max(turnMost, tn); }
    let mvMost = 0, mvN = 0; for (const i of used) { const dd = withM.get(i).distanceTo(noM.get(i)) * 1000; if (dd > 0.01) mvN++; mvMost = Math.max(mvMost, dd); }
    tri = { influence: inflNow, morphNormals: !!(g.morphAttributes && g.morphAttributes.normal), wingTriangles: wingT.length, none, rows, overWith, overWithout, turnedOver1Deg: moved, turnMost: +turnMost.toFixed(1), movedPoints: mvN, wingPoints: used.size, moveMostMm: +mvMost.toFixed(2) };
  }
  const lights: any[] = []; s.scene.traverse((o: any) => { if (!o.isLight) return; const wp = new T.Vector3(); o.getWorldPosition(wp); const tp = o.target ? o.target.getWorldPosition(new T.Vector3()).toArray() : null; lights.push({ type: o.type, name: o.name, at: wp.toArray(), target: tp, intensity: o.intensity, color: o.color?.toArray?.(), shadow: !!o.castShadow, visible: o.visible, distance: o.distance, angle: o.angle, sky: o.groundColor ? o.groundColor.toArray() : undefined }); });
  const camM = s.camera.matrixWorld.toArray(), projI = s.camera.projectionMatrixInverse.toArray();
  const mats = all.map((m: any) => { const k = Array.isArray(m.material) ? m.material[0] : m.material; return { type: k.type, side: k.side, transparent: !!k.transparent, opacity: k.opacity, vc: !!k.vertexColors, map: !!k.map, normalMap: !!k.normalMap, flat: !!k.flatShading, shadowed: !!m.receiveShadow, casts: !!m.castShadow, color: k.color ? k.color.toArray().map((x: number) => +x.toFixed(4)) : null, visible: m.visible, skinned: !!m.isSkinnedMesh, mesh: !!m.isMesh }; });
  return { still, passes, names, mats, lines, tri, lights, camM, projI, toneMapping: renderer.toneMapping, exposure: renderer.toneMappingExposure, shadowMap: renderer.shadowMap.enabled, tick: v.state().tick };
}, { seatEye: SEAT_EYE, w: W, h: H, tkText: takeText, tier, dark: process.env.TRI ? JSON.parse(fs.readFileSync(process.env.TRI, "utf8")) : null });
fs.writeFileSync(path.join(out, `${tier}.still.png`), Buffer.from(got.still.split(",")[1], "base64"));
for (const [k, b64] of Object.entries(got.passes)) fs.writeFileSync(path.join(out, `${tier}.${k}.rgba`), Buffer.from(b64 as string, "base64"));
fs.writeFileSync(path.join(out, `${tier}.names.json`), JSON.stringify({ names: got.names, mats: got.mats, lights: got.lights, camM: got.camM, projI: got.projI, toneMapping: got.toneMapping, exposure: got.exposure, shadowMap: got.shadowMap, w: W, h: H, head: HEADREF || "tree" }));
if (got.tri) fs.writeFileSync(path.join(out, `${tier}.tri.json`), JSON.stringify(got.tri));
console.log(`${tier}: tick ${got.tick}`);
for (const l of got.lines) console.log(`${tier} ${l}`);
for (const l of consoleLines.filter((l: string) => /error/i.test(l)).slice(0, 6)) console.log("page: " + l.slice(0, 300));
await browser.close();
stop();
process.exit(0);
