#!/usr/bin/env node
// Sal's ears and the hair texels at his temples from the seat at the laugh's peak, in the game's own page (B1469 (7)).
// The way Sal is stood, the camera and the face are Sal's head's builder's (his b1460_pleased_smile.mjs, sent by mail, not in git):
// page ?mode=capture&tier=T&w=1200&h=900&seed=<config>&preset=hand.before-draw&bench=head, the take loaded, the bench's group and the
// page's own Sal hidden, the tree's sal-body.T.glb stood at frameOf("Sal") turned about y only, the head file under sal_head_mount with
// no turn of its own, wearWorld(body, tier); camera at 0,1.32,1.05 aimed 0.04 m over the mount, field 52 / --zoom; the face from
// faceAt on line D2.10 at tick 70 with the dart at 0; frame 33. Mine: four pictures of that one frame:
//   shader   the game's own materials
//   classes  flat paint, no light: the head mesh's rows by class (the ear piece's rows at his right red, at his left green, the head's
//            other rows blue), the head file's other draws (eyes, cigar) magenta, the body cyan, all else black
//   hair     flat paint: the head mesh white where its colour picture's texel is dark hair (red + green + blue under --hairSum), else
//            black; all else black
//   earsOnTop  as classes, but the ear piece's rows drawn last over everything (no depth test): each ear's whole px were nothing before it
// The ear piece's rows are named by --ears first,count (rows of the head mesh in the file's order) or by --earRows file.json ({"rows": [...]},
// for a head whose rows were put in another order: tools/sal_ear_rows.py finds them by their points' places); left and right by the sign of x.
//   node game_sal_ear_px.mjs --root /tmp/join --tier rough --head sal-head.rough.glb (--ears 11009,1320 | --earRows rows.json) [--zoom 3] [--aimUp 0.04] [--hairSum 330] --out DIR
// --aimUp: the aim over the mount, m (his 0.04; at --zoom 6 the ears leave the frame's foot with it: -0.03 holds both ears and the temples).
// No file of the tree is changed (the page's own three is imported by the address vite serves it under).
import { spawn, execSync } from "node:child_process";
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
const flag = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; };
const root = path.resolve(flag("root", "/tmp/join")); const tier = flag("tier", "rough"); const out = path.resolve(flag("out", "/tmp/game_sal_ear_px"));
const headFile = path.resolve(flag("head")); const earRows = flag("earRows", null) ? JSON.parse(fs.readFileSync(flag("earRows"), "utf8")).rows : (() => { const [a, n] = flag("ears").split(",").map(Number); return Array.from({ length: n }, (_, i) => a + i); })(); const zoom = Number(flag("zoom", "3")); const aimUp = Number(flag("aimUp", "0.04")); const hairSum = Number(flag("hairSum", "330"));
const width = 1200, height = 900, preset = "hand.before-draw", lineId = flag("line", "D2.10"), lineTick = Number(flag("tick", "70")); const PORT = Number(flag("port", "4493"));
fs.mkdirSync(out, { recursive: true });
const sha = (f) => createHash("sha256").update(fs.readFileSync(f)).digest("hex");
const git = (c) => execSync(`git ${c}`, { cwd: root }).toString().trim();
const commit = git("rev-parse HEAD"); const changes = git("status --porcelain --untracked-files=no").split("\n").filter(Boolean).length;
const seed = JSON.parse(fs.readFileSync(path.join(root, "config/showcase.json"), "utf8")).seed;
const bodyFile = path.join(root, `public/assets/men/sal-body.${tier}.glb`);
const { chromium } = createRequire(path.join(root, "package.json"))("playwright");
const srv = spawn("npx", ["vite", "--port", String(PORT), "--strictPort"], { cwd: root, stdio: "ignore", detached: true });
const stop = () => { try { process.kill(-srv.pid); } catch { /* gone */ } };
for (let i = 0; i < 120; i++) { try { await fetch(`http://127.0.0.1:${PORT}/`); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist", "--force-color-profile=srgb"] });
const pngOf = (url) => Buffer.from(url.split(",")[1], "base64");
let code = 0;
try {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 }); const page = await ctx.newPage(); const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  // the page's own copy of three: its address as vite hands it to the page's files
  const threeUrl = ((await (await fetch(`http://127.0.0.1:${PORT}/src/world/lights.ts`)).text()).match(/from "(\/node_modules\/\.vite\/deps\/three\.js[^"]*)"/) || [])[1];
  if (!threeUrl) throw new Error("the address of the page's three was not found in src/world/lights.ts as served");
  await page.goto(`http://127.0.0.1:${PORT}/?mode=capture&tier=${tier}&w=${width}&h=${height}&seed=${seed}&preset=${encodeURIComponent(preset)}&bench=head`, { waitUntil: "domcontentloaded", timeout: 300000 });
  await page.waitForFunction(() => Boolean(window.vrPoker && window.vrPoker.ready), null, { timeout: 300000 });
  await page.evaluate(() => window.vrPoker.ready);
  await page.evaluate(async ({ preset, seed }) => { const t = await window.vrPoker.makeTake({ preset, seed }); await window.vrPoker.loadTake(t.text); }, { preset, seed });
  const stood = await page.evaluate(async ({ bodyB64, headB64, tier, zoom, lineId, lineTick, earRows, hairSum, threeUrl, aimUp }) => {
    const THREE = await import(threeUrl); const { GLTFLoader } = await import("/@id/three/examples/jsm/loaders/GLTFLoader.js");
    const { frameOf } = await import("/src/scenes/sal/puppet/pose.ts"); const { wearWorld } = await import("/src/scenes/sal/built/wear.ts");
    const { faceAt } = await import("/src/faces/face.ts"); const { readPerformance } = await import("/src/faces/performance.ts"); const { config: SHOWCASE } = await import("/src/core/config.ts");
    const CFG = structuredClone(SHOWCASE); CFG.faces.live.dartDegrees = { yaw: 0, pitch: 0 };
    const toBuf = (b64) => { const raw = atob(b64); const bytes = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i); return bytes.buffer; };
    let scene = window.vrPokerWorld.bench.group; while (scene.parent) scene = scene.parent; window.vrPokerWorld.bench.group.visible = false;
    scene.traverse((o) => { const tag = String(o.userData?.standIn || o.name || ""); if (tag.startsWith("Sal.") || tag === "Sal" || tag.toLowerCase().includes("standin.sal")) o.visible = false; });
    const loader = new GLTFLoader(); const [bodyGltf, headGltf] = await Promise.all([loader.parseAsync(toBuf(bodyB64), ""), loader.parseAsync(toBuf(headB64), "")]);
    const bodyRoot = bodyGltf.scene, headRoot = headGltf.scene; const mount = bodyRoot.getObjectByName("sal_head_mount"); mount.add(headRoot); headRoot.position.set(0, 0, 0); headRoot.quaternion.identity(); headRoot.scale.set(1, 1, 1);
    const fr = frameOf("Sal"); bodyRoot.position.set(fr.seat[0], fr.seat[1], fr.seat[2]); bodyRoot.rotation.set(0, Math.atan2(fr.f[0], fr.f[2]), 0); bodyRoot.updateMatrixWorld(true);
    wearWorld(bodyRoot, tier);
    bodyRoot.traverse((o) => {
      if (!o.isMesh) return; o.castShadow = o.userData.castShadow !== false; o.receiveShadow = true; if (o.isSkinnedMesh) o.frustumCulled = false;
      let p = o, inHead = false; while (p) { if (p === headRoot) { inHead = true; break; } p = p.parent; }
      if (!inHead && o.geometry?.attributes?.color) for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (m && !m.vertexColors) { m.vertexColors = true; m.needsUpdate = true; }
    });
    scene.add(bodyRoot); bodyRoot.updateMatrixWorld(true);
    const aim = new THREE.Vector3(); mount.getWorldPosition(aim); aim.y += aimUp; const place = [0, 1.32, 1.05]; const fov = 52 / zoom; window.vrPoker.setCamera(place, aim.toArray(), fov);
    const perf = readPerformance(await fetch(`/faces/${lineId}.json`).then((r) => r.json()));
    const world = { seed: CFG.seed ?? 1, men: { Sal: { id: "Sal", mood: "warm", lineId, lineFrom: 0, lineUntil: perf.frames, lookingAt: null, focus: null }, Vince: { id: "Vince" }, Donnie: { id: "Donnie" }, Leo: { id: "Leo" } }, talk: { speaking: [{ man: "Sal", id: lineId, from: 0, until: perf.frames }] } };
    const f = faceAt({ man: "Sal", world, tick: lineTick, config: CFG, performance: perf, stepped: false });
    const shapes = Object.fromEntries(Object.entries(f.shapes).filter(([, v]) => Math.abs(v) > 0.001).map(([k, v]) => [k, Number(v.toFixed(4))]));
    headRoot.traverse((o) => { if (o.isMesh && o.morphTargetDictionary && o.morphTargetInfluences) { o.morphTargetInfluences.fill(0); for (const [k, v] of Object.entries(f.shapes)) { const i = o.morphTargetDictionary[k]; if (i !== undefined) o.morphTargetInfluences[i] = v; } } });
    bodyRoot.updateMatrixWorld(true);
    // the head mesh: the one with the most rows
    let head = null; headRoot.traverse((o) => { if (o.isMesh && (!head || o.geometry.index.count > head.geometry.index.count)) head = o; });
    const rows = head.geometry.index.count / 3; const idx = head.geometry.index.array; const pos = head.geometry.attributes.position;
    // paint: a copy of the head mesh's rows, not indexed, a colour a row
    const isEar = new Uint8Array(rows); for (const r of earRows) isEar[r] = 1;
    const flatGeo = head.geometry.toNonIndexed(); const col = new Float32Array(rows * 9); const side = new Int8Array(rows);
    for (let r = 0; r < rows; r++) {
      let c = [0, 0, 1];
      if (isEar[r]) { const x = (pos.getX(idx[3 * r]) + pos.getX(idx[3 * r + 1]) + pos.getX(idx[3 * r + 2])) / 3; side[r] = x > 0 ? 1 : -1; c = x > 0 ? [0, 1, 0] : [1, 0, 0]; }
      for (let k = 0; k < 3; k++) col.set(c, 9 * r + 3 * k);
    }
    flatGeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const basic = (hex) => new THREE.MeshBasicMaterial({ color: hex, toneMapped: false, fog: false });
    const classMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false });
    // the hair texels of the head's colour picture
    const img = head.material.map.image; const cv = document.createElement("canvas"); cv.width = img.width; cv.height = img.height; const c2 = cv.getContext("2d"); c2.drawImage(img, 0, 0); const d = c2.getImageData(0, 0, cv.width, cv.height); let hairTexels = 0;
    for (let i = 0; i < d.data.length; i += 4) { const h = d.data[i] + d.data[i + 1] + d.data[i + 2] < hairSum; hairTexels += h ? 1 : 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = h ? 255 : 0; d.data[i + 3] = 255; }
    c2.putImageData(d, 0, 0); const tex = new THREE.CanvasTexture(cv); tex.flipY = head.material.map.flipY; tex.colorSpace = THREE.NoColorSpace; tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false; tex.wrapS = head.material.map.wrapS; tex.wrapT = head.material.map.wrapT;
    const hairMat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, fog: false });
    const kept = new Map(); const meshes = []; scene.traverse((o) => { if (o.isMesh || o.isPoints || o.isLine || o.isSprite) meshes.push(o); });
    const under = (o, r) => { let p = o; while (p) { if (p === r) return true; p = p.parent; } return false; };
    const black = basic(0x000000), cyan = basic(0x00ffff), mag = basic(0xff00ff);
    const earsTop = new THREE.Mesh(flatGeo, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false, depthTest: false, depthWrite: false })); earsTop.morphTargetInfluences = head.morphTargetInfluences; earsTop.morphTargetDictionary = head.morphTargetDictionary;
    earsTop.renderOrder = 1e6; earsTop.frustumCulled = false; earsTop.visible = false; earsTop.geometry = flatGeo.clone(); earsTop.geometry.setIndex(earRows.flatMap((r) => [3 * r, 3 * r + 1, 3 * r + 2])); head.parent.add(earsTop); earsTop.position.copy(head.position); earsTop.quaternion.copy(head.quaternion); earsTop.scale.copy(head.scale);
    const bg = scene.background;
    window.__pass = (name) => {
      for (const [o, m] of kept) { o.material = m.material; if (m.geometry) o.geometry = m.geometry; } kept.clear(); earsTop.visible = false; scene.background = bg;
      if (name === "shader") return;
      scene.background = new THREE.Color(0x000000);
      for (const o of meshes) {
        if (o === earsTop) continue; kept.set(o, { material: o.material, geometry: o === head ? o.geometry : null });
        if (o === head) { if (name === "hair") o.material = hairMat; else { o.geometry = flatGeo; o.material = classMat; } }
        else if (name === "hair") o.material = black;
        else o.material = under(o, headRoot) ? mag : under(o, bodyRoot) ? cyan : black;
      }
      if (name === "earsOnTop") earsTop.visible = true;
    };
    return { shapes, rows, points: pos.count, earRows: { hisRight: Array.from(side).filter((s) => s < 0).length, hisLeft: Array.from(side).filter((s) => s > 0).length }, hairTexels, picture: [img.width, img.height], camera: { place, aim: aim.toArray().map((v) => +v.toFixed(4)), fov: +fov.toFixed(4) }, headMesh: head.name, headMaterial: head.material.name, twoSided: head.material.side === THREE.DoubleSide,
      seat: fr.seat, bodyYawDeg: +(Math.atan2(fr.f[0], fr.f[2]) * 180 / Math.PI).toFixed(3) };
  }, { bodyB64: fs.readFileSync(bodyFile).toString("base64"), headB64: fs.readFileSync(headFile).toString("base64"), tier, zoom, lineId, lineTick, earRows, hairSum, threeUrl, aimUp });
  console.log(JSON.stringify(stood));
  for (const name of ["shader", "classes", "hair", "earsOnTop", "shader2"]) {
    await page.evaluate((n) => window.__pass(n === "shader2" ? "shader" : n), name); await page.evaluate(() => window.vrPoker.frame(33)); await new Promise((r) => setTimeout(r, 120));
    const f = `${out}/sal.${tier}.${name}.png`; fs.writeFileSync(f, pngOf(await page.evaluate(() => window.vrPoker.png()))); console.log("wrote", f);
  }
  fs.writeFileSync(`${out}/sal.${tier}.record.json`, JSON.stringify({ tool: "pipeline/look/bench/donnie_hair/tools/game_sal_ear_px.mjs", checkout: { commit, filesThatDifferFromTheCommit: changes }, tier, format: [width, height], zoom, aimOverTheMountM: aimUp, line: lineId, tick: lineTick, frame: 33, hairSum,
    head: { file: headFile, sha256: sha(headFile) }, body: { file: bodyFile, sha256: sha(bodyFile) }, earPiece: { rows: earRows.length, firstRow: Math.min(...earRows), lastRow: Math.max(...earRows), from: flag("earRows", null) || flag("ears") }, stood, pageErrors: errors }, null, 1) + "\n");
  await ctx.close();
} catch (e) { code = 1; console.error("FAILED " + (e.stack || e.message)); } finally { await browser.close(); stop(); }
console.log("SALDONE " + code); process.exit(code);
