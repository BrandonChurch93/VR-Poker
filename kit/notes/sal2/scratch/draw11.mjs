// SCRATCH for B3729 (4): the palm in the thing while he carries, in px from the seat's two eyes.
// Stage of draw5.mjs (night.later seed 1987, the clippers bought on tick 30, named after 600 ticks).
// At each age of env KEEP: the palm points (0.5 or more of the weight on hand_<side>, under 0.25 on its finger
// bones) that stand more than 1 mm in the thing's box (thingSignedDepth of serve.ts); their px box from each eye
// (the page's "eyes" camera moved half of IPD to each side, eyes parallel); and an id draw from each eye:
// red = man's triangles on in-thing palm points, green = the rest of the man, blue = the thing, all else black;
// then the thing alone.
//   node draw11.mjs <out dir> [tier]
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
const KEEP = (process.env.KEEP ?? "80,110,140").split(",").map(Number);
const IPD = +(process.env.IPD ?? 0.063);
const W = 1280, H = 960;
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
await page.goto(`${base}?mode=capture&tier=${tier}&w=${W}&h=${H}&seed=1987&preset=night.later&captions=0`);
await page.waitForFunction(() => window.vrPoker, null, { timeout: 300000 });
await page.evaluate(async () => { await window.vrPoker.ready; });
console.log(`${tier} ready ${((Date.now() - t0) / 1000).toFixed(1)} s; patched ${patched}`);
const staged = await page.evaluate(async () => {
  const v = window.vrPoker;
  v.hands([{ tick: 30, presses: ["shop.buy:clippers"] }]);
  v.step(600);
  const w = v.state();
  const thing = w.things.list.find((t) => typeof t.data?.bought === "string" && t.where === "table");
  if (!thing) return { error: `no bought thing on the table at tick ${w.tick}` };
  window.__named = { thing: thing.id, since: w.tick + 1 };
  window.__serve = await import("/src/scenes/sal/built/serve.ts");
  window.__kinds = await import("/src/scenes/table/kinds.ts");
  let root = null; window.__gs.scene.traverse((o) => { if (!root && (o.name === "sal.built" || o.name === "sal_skeleton")) root = o; });
  const side = thing.p[0] < 0 ? "R" : "L";
  let hand = null; root.traverse((o) => { if (!hand && o.name === `hand_${side}`) hand = o; });
  window.__hand = hand; window.__side = side;
  return { tick: w.tick, thing: thing.id, kind: thing.kind, p: thing.p, side, hand: !!hand };
});
console.log(`${tier}: staged ${JSON.stringify(staged)}`);
if (staged.error) { await browser.close(); stop(); process.exit(1); }
let age = -1;
for (const want of KEEP) {
  const got = await page.evaluate(({ want, age0, ipd }) => {
    const v = window.vrPoker, T = window.__THREE, renderer = window.__rr, s = window.__gs;
    let age = age0, w = v.state();
    while (age < want) { v.step(1); w = v.state(); w.shop.takeOff = { ...window.__named }; age = w.tick - window.__named.since; }
    const still = v.still("eyes");
    w = v.state();
    const live = w.things.list.find((t) => t.id === window.__named.thing);
    const lines = [];
    if (!live) return { age, error: "the thing is gone" };
    const kind = window.__kinds.kindOf(live.kind);
    const side = window.__side;
    const FINGER = new RegExp(`^(thumb|index|middle|ring|little)_[123]_${side}$`);
    const HAND = `hand_${side}`;
    // Sal's skinned meshes
    const sal = [];
    s.scene.traverse((o) => { if (o.isSkinnedMesh && o.skeleton && o.skeleton.bones.includes(window.__hand)) sal.push(o); });
    const pt = new T.Vector3();
    const inPts = []; let palmN = 0, deepest = -9, fingerIn = 0;
    const marks = [];
    for (const m of sal) {
      const pos = m.geometry.getAttribute("position"), sI = m.geometry.getAttribute("skinIndex"), sW = m.geometry.getAttribute("skinWeight");
      const names = m.skeleton.bones.map((b) => b.name);
      const mark = new Uint8Array(pos.count);
      m.skeleton.update();
      for (let i = 0; i < pos.count; i++) {
        let wF = 0, wH = 0;
        for (let k = 0; k < 4; k++) { const bw = sW.getComponent(i, k); if (bw <= 0) continue; const nm = names[sI.getComponent(i, k)]; if (FINGER.test(nm)) wF += bw; else if (nm === HAND) wH += bw; }
        const isF = wF >= 0.25, isP = !isF && wH >= 0.5;
        if (!isF && !isP) continue;
        pt.fromBufferAttribute(pos, i); m.applyBoneTransform(i, pt); pt.applyMatrix4(m.matrixWorld);
        const d = window.__serve.thingSignedDepth([pt.x, pt.y, pt.z], live.p, live.q, kind.shape, kind.size);
        if (isP) { palmN++; mark[i] = 1; if (d > deepest) deepest = d; if (d > 0.001) { inPts.push([pt.x, pt.y, pt.z, d]); } }
        else { mark[i] = 2; if (d > 0.001) fingerIn++; }
      }
      marks.push(mark);
    }
    // the thing's meshes
    let thingObj = null; s.scene.traverse((o) => { if (!thingObj && (o.name === live.id || o.name === `shop.prop.${live.kind}`)) thingObj = o; });
    const dbg = []; s.scene.traverse((o) => { if (/clipp|every|bought|shop/i.test(o.name)) dbg.push(o.name + ":" + o.type + (o.count !== undefined ? ":" + o.count : "")); }); const thingMeshes = new Set(); if (thingObj) thingObj.traverse((o) => { if (o.isMesh) thingMeshes.add(o); });
    const all = []; s.scene.traverse((o) => { if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.material) all.push(o); });
    const basic = (mat, extra) => new T.MeshBasicMaterial({ side: mat.side, transparent: false, depthWrite: true, toneMapped: false, fog: false, ...extra });
    const kept = all.map((m) => [m.material, m.visible]);
    const keptCol = sal.map((m) => m.geometry.getAttribute("color") ?? null);
    sal.forEach((m, j) => {
      const n = m.geometry.getAttribute("position").count, c = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { const k = marks[j][i]; c[i * 3] = k === 1 ? 1 : 0; c[i * 3 + 1] = k === 2 ? 1 : 0; c[i * 3 + 2] = 0; }
      m.geometry.setAttribute("color", new T.BufferAttribute(c, 3));
    });
    for (const m of all) {
      const one = (mat) => {
        if (sal.includes(m)) {
          const x = basic(mat, { vertexColors: true, color: 0xffffff });
          x.onBeforeCompile = (sh) => {
            sh.uniforms.uC = { value: new T.Vector3(live.p[0], live.p[1], live.p[2]) };
            sh.uniforms.uQ = { value: new T.Vector4(-live.q[0], -live.q[1], -live.q[2], live.q[3]) };
            sh.uniforms.uH = { value: new T.Vector3(kind.size[0] / 2, kind.size[1] / 2, kind.size[2] / 2) };
            sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWp;").replace("#include <project_vertex>", "#include <project_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;");
            sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vWp; uniform vec3 uC; uniform vec4 uQ; uniform vec3 uH;").replace("#include <dithering_fragment>", `#include <dithering_fragment>
              vec3 dd = vWp - uC; vec3 tt = 2.0 * cross(uQ.xyz, dd); vec3 ll = dd + uQ.w * tt + cross(uQ.xyz, tt);
              vec3 e3 = uH - abs(ll); float dep = min(e3.x, min(e3.y, e3.z));
              vec3 oc = vec3(0.0, 1.0, 0.0);
              if (dep > 0.001) { oc = vColor.r > 0.5 ? vec3(1.0, 0.0, 0.0) : vColor.g > 0.5 ? vec3(1.0, 1.0, 0.0) : vec3(1.0, 1.0, 1.0); }
              gl_FragColor = vec4(oc, 1.0);`);
          };
          return x;
        }
        if (thingMeshes.has(m)) return basic(mat, { color: 0x0000ff });
        const x = basic(mat, { color: 0x000000 }); if (!m.isMesh || (mat.transparent && mat.opacity < 0.5)) x.visible = false; return x;
      };
      m.material = Array.isArray(m.material) ? m.material.map(one) : one(m.material);
    }
    const bg = s.scene.background, fogWas = s.scene.fog; s.scene.background = new T.Color(0, 0, 0); s.scene.fog = null;
    const cam = s.camera; cam.updateMatrixWorld(true);
    const home = cam.position.clone();
    const right = new T.Vector3(1, 0, 0).applyQuaternion(cam.quaternion);
    const gl = renderer.getContext();
    const bw = gl.drawingBufferWidth, bh = gl.drawingBufferHeight;
    const buf = new Uint8Array(bw * bh * 4);
    const count = () => {
      gl.readPixels(0, 0, bw, bh, gl.RGBA, gl.UNSIGNED_BYTE, buf);
      const c = { red: 0, yellow: 0, white: 0, green: 0, blue: 0, rb: [1e9, 1e9, -1, -1], bb: [1e9, 1e9, -1, -1], gb: [1e9, 1e9, -1, -1] };
      for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
        const o = (y * bw + x) * 4, r = buf[o], g = buf[o + 1], b = buf[o + 2]; const yy = bh - 1 - y;
        const put = (bx) => { if (x < bx[0]) bx[0] = x; if (yy < bx[1]) bx[1] = yy; if (x > bx[2]) bx[2] = x; if (yy > bx[3]) bx[3] = yy; };
        if (r > 128 && g > 128 && b > 128) c.white++; else if (b > 128) { c.blue++; put(c.bb); } else if (r > 128 && g < 128) { c.red++; put(c.rb); } else if (r > 128 && g > 128) c.yellow++; else if (g > 128) { c.green++; }
      }
      return c;
    };
    const eyes = {};
    const shots = { still };
    for (const [name, sgn] of [["left", -1], ["right", 1]]) {
      cam.position.copy(home).addScaledVector(right, sgn * ipd / 2); cam.updateMatrixWorld(true);
      // the in-thing palm points' px box
      const box = [1e9, 1e9, -1e9, -1e9]; const px = new Set(); let dist = 0;
      for (const p of inPts) { pt.set(p[0], p[1], p[2]); dist += pt.distanceTo(cam.position); pt.project(cam); const x = (pt.x + 1) / 2 * bw, y = (1 - pt.y) / 2 * bh; box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y); px.add(Math.floor(x) + "," + Math.floor(y)); }
      dist = inPts.length ? dist / inPts.length : 0;
      const focal = bh / 2 / Math.tan((cam.fov * Math.PI) / 360);
      for (const m of all) m.visible = true;
      all.forEach((m, j) => { m.visible = kept[j][1]; });
      renderer.setRenderTarget(null); renderer.autoClear = true; renderer.render(s.scene, cam);
      const withMan = count();
      shots["id." + name] = renderer.domElement.toDataURL("image/png");
      for (const m of sal) m.visible = false;
      renderer.render(s.scene, cam);
      const alone = count();
      sal.forEach((m) => { m.visible = true; });
      for (const m of thingMeshes) m.visible = false;
      renderer.render(s.scene, cam);
      const bare = count();
      shots["bare." + name] = renderer.domElement.toDataURL("image/png");
      for (const m of thingMeshes) m.visible = true;
      eyes[name] = { box: box.map((x) => +x.toFixed(1)), pxOfPoints: px.size, dist: +dist.toFixed(3), pxPerMm: +(focal / dist / 1000).toFixed(3), withMan, alone, bare };
    }
    cam.position.copy(home); cam.updateMatrixWorld(true);
    s.scene.background = bg; s.scene.fog = fogWas;
    all.forEach((m, j) => { m.material = kept[j][0]; m.visible = kept[j][1]; });
    sal.forEach((m, j) => { if (keptCol[j]) m.geometry.setAttribute("color", keptCol[j]); else m.geometry.deleteAttribute("color"); });
    return { age, tick: w.tick, where: live.where, buf: [bw, bh], fov: cam.fov, cam: home.toArray().map((x) => +x.toFixed(3)), sal: sal.map((m) => m.name), thingMeshes: thingMeshes.size, palmN, inThing: inPts.length, deepestMm: +(deepest * 1000).toFixed(1), fingerIn, eyes, shots };
  }, { want, age0: age, ipd: IPD });
  if (got.error) { console.log(`${tier} age ${got.age}: ${got.error}`); break; }
  age = got.age;
  for (const [k, url] of Object.entries(got.shots)) save(`${tier}.age${got.age}.${k}.png`, url);
  delete got.shots;
  console.log(`PALM ${tier} ${JSON.stringify(got)}`);
}
for (const l of consoleLines.filter((l) => /error/i.test(l)).slice(0, 6)) console.log("page: " + l.slice(0, 300));
await browser.close();
stop();
process.exit(0);
