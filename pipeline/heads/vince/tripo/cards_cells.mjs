#!/usr/bin/env node
// cards_cells.mjs (vince_head_builder, a measuring tool; cards_disc_row.sh copies it into the scratch worktree of the game at
// src/world/bench/cards_cells.mjs, from where its imports resolve; no line of the game's tree is changed for it).
// Vince at his cards AS THE PAGE DRAWS HIM (lead's B2243 (3)): the page is opened in capture at --preset (hand.deal) with
// --seed (2), stepped by the page's own clock to --tick, and drawn by the page's own draw (vrPoker.still("eyes"))
// through the capture's free camera at --place, aimed at the room's point where --aimhead (a point of the head file's own
// frame) stands at that tick, --fov degrees upright, --px px square. The face, the head's turn and the eyeballs' turns
// are the page's: this tool sets no shape and turns nothing, but with --nolook 1 (see NO LOOK AND NO SHAPE below).
//   --raw <his file> --rawframe <metres a unit,origin x,y,z>: his file as it came stands where the built head stands at
//   that tick (holes.mjs's own way: under the head node's parent, the built head hidden), drawn by the same draw.
//   --rawpage 1 (with --raw): his file's material carries the page's own change for the mesh named "head" (B2685 (4)).
//   --discs <json>: {tier: {left, right}}: each ball's painted disc's middle in the ball's own axes (eye_lines.py's
//   reading), and atRestInTheHeadFilesAxes: {tier: {left, right}}: the same disc's direction in the head file's axes
//   with no look laid.
// Written: <out>/<tier>.<name>.png and <out>/<tier>.<name>.json: the tick, his slice's look, the eye shapes on the head's
// skin, each ball's middle in px, the angle between its painted disc and the line to the look's point and the line to the
// lens, and the px of each ball and of its dark disc that show (see THE PX OF EACH BALL below).
// THE HOOK is holes.mjs's: three.js tells a listener named __THREE_DEVTOOLS__ of every renderer it makes; an init script
// keeps the page's renderer and the scene and camera of the last draw that held the node "vince_head".
import { writeFileSync, mkdirSync, createReadStream, statSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { args, openPage, pngOf } from "../../../tools/lib/page.mjs";
const a = args(); const three = (t) => t.split(",").map(Number);
const tier = a.flag("tier", "rough"); const out = a.flag("out"); const PX = Number(a.flag("px", "1920")); const name = a.flag("name", "page");
const seed = Number(a.flag("seed", "2")); const preset = a.flag("preset", "hand.deal"); const tick = Number(a.flag("tick"));
const place = three(a.flag("place")); const aimHead = three(a.flag("aimhead")); const fov = Number(a.flag("fov"));
const discsAll = a.flag("discs") ? JSON.parse(readFileSync(a.flag("discs"), "utf8")) : null; const discs = discsAll ? discsAll[tier] : null; const restDiscs = discsAll && discsAll.atRestInTheHeadFilesAxes ? discsAll.atRestInTheHeadFilesAxes[tier] : null;
mkdirSync(out, { recursive: true });
const { page, close } = await openPage({ width: PX, height: PX, tier, seed, query: { preset, lamp: "1" } });
const hookLib = createServer((q, r) => {
  const p = decodeURIComponent((q.url || "").split("?")[0]);
  if (!/^\/(build|examples\/jsm)\/[A-Za-z0-9_.\/-]+\.js$/.test(p) || p.includes("..")) { r.writeHead(404); r.end(); return; }
  let text; try { text = readFileSync(`node_modules/three${p}`, "utf8"); } catch { r.writeHead(404); r.end(); return; }
  if (p.startsWith("/examples/")) text = text.replace(/from\s+'three'/g, "from '/build/three.module.js'");
  r.writeHead(200, { "Access-Control-Allow-Origin": "*", "Content-Type": "text/javascript" }); r.end(text);
});
await new Promise((ok) => hookLib.listen(0, "127.0.0.1", ok));
const closeAll = async () => { hookLib.close(); if (hookLib.closeAllConnections) hookLib.closeAllConnections(); await close(); };
try {
  await page.addInitScript(() => {
    const seen = { renderers: [], last: null }; window.__seen = seen; const t = new EventTarget(); window.__THREE_DEVTOOLS__ = t;
    t.addEventListener("observe", (e) => { const o = e.detail; if (!o || !o.isWebGLRenderer) return; seen.renderers.push(o); const draw = o.render;
      o.render = function (s, c) { if (s && s.isScene && c && c.isCamera && s.getObjectByName("vince_head")) { seen.last = { scene: s, camera: c };
          // --nolook: straight before every draw, after all the page has set: every shape on the head's meshes at 0 and each ball at the turn its node has in the head file
          const nl = window.__noLook; if (nl) { const root = s.getObjectByName("vince_head"); root.traverse((m) => { if (m.isMesh && m.morphTargetInfluences) { for (let i = 0; i < m.morphTargetInfluences.length; i++) if (m.morphTargetInfluences[i] !== 0) { nl.shapesSetTo0++; m.morphTargetInfluences[i] = 0; } } });
            for (const nm of ["eyeball_L", "eyeball_R"]) { const b = root.getObjectByName(nm); if (b) { b.quaternion.fromArray(nl[nm]); b.updateMatrix(); } } nl.draws++; } }
        return draw.call(this, s, c); }; });
  });
  await page.reload({ waitUntil: "load" });
  await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 600000 });
  await page.evaluate(() => window.vrPoker.ready);
  // --scan: no picture; the page's clock is stepped to --tick one tick at a time and every change of his look, his cards
  // and his action is printed with its tick (to find the ticks at which he looks at his cards)
  if (a.has("scan")) {
    const rows = await page.evaluate((tick) => { const out = []; let was = ""; let t = window.vrPoker.state().tick; out.push({ presetStartsAtTick: t });
      while (t <= tick) { const m = window.vrPoker.state().men.Vince; const now = JSON.stringify([m.lookAt, m.cards, m.action]); if (now !== was) { out.push({ tick: t, lookAt: m.lookAt, cards: m.cards, action: m.action, lookPoint: m.lookPoint, lookSince: m.lookSince }); was = now; } window.vrPoker.step(1); t = window.vrPoker.state().tick; }
      return out; }, tick);
    writeFileSync(`${out}/${tier}.scan.json`, JSON.stringify(rows, null, 1) + "\n"); for (const r of rows) console.log(JSON.stringify(r));
    await closeAll(); process.exit(0);
  }
  // the page's own clock to the tick
  const at = await page.evaluate((tick) => { const t0 = window.vrPoker.state().tick; if (t0 > tick) throw new Error("the preset starts at tick " + t0 + ", past " + tick); window.vrPoker.step(tick - t0); return { presetStartsAtTick: t0, tick: window.vrPoker.state().tick }; }, tick);
  await page.evaluate(() => window.vrPoker.still("eyes"));
  const hook = await page.evaluate(async (base) => {
    const seen = window.__seen; if (!seen || seen.renderers.length !== 1) throw new Error("the hook saw " + (seen ? seen.renderers.length : "no") + " renderers, not one");
    if (!seen.last) throw new Error("the hook saw no draw that held the node vince_head");
    const T = await import(base + "/build/three.module.js"); const { GLTFLoader } = await import(base + "/examples/jsm/loaders/GLTFLoader.js");
    let top = 0; seen.last.scene.traverse((o) => { if (o.geometry && o.geometry.id > top) top = o.geometry.id; });
    let k = 0; do { k = new T.BufferGeometry().id; } while (k < top + 100000);
    window.__dbg = { THREE: T, renderer: seen.renderers[0], GLTFLoader, get g() { return seen.last; } };
    return { pagesOwnGeometriesUpTo: top, thisToolsBeginOver: k };
  }, `http://127.0.0.1:${hookLib.address().port}`);
  // --trace <to tick>,<step>: no picture kept; from --tick the page's clock is stepped on by <step> to <to tick>, each
  // tick drawn by the page's own draw, and the eye shapes on the head's skin and the balls' turns are printed with the
  // tick (to find a tick of the look in which no blink stands)
  if (a.flag("trace")) {
    const [to, by] = three(a.flag("trace")); const rows = [];
    for (let t = tick; t <= to; t += by) {
      rows.push(await page.evaluate((t) => { const t0 = window.vrPoker.state().tick; if (t > t0) window.vrPoker.step(t - t0); window.vrPoker.still("eyes"); const d = window.__dbg; const root = d.g.scene.getObjectByName("vince_head"); const m = window.vrPoker.state().men.Vince; const shapes = {};
        root.traverse((o) => { if (o.isMesh && o.morphTargetDictionary && o.morphTargetInfluences) for (const [k, i] of Object.entries(o.morphTargetDictionary)) if (/^eye/.test(k) && o.morphTargetInfluences[i] > 0.0005) shapes[k] = +o.morphTargetInfluences[i].toFixed(3); });
        return { tick: window.vrPoker.state().tick, lookAt: m.lookAt, lookSince: m.lookSince, shapes, left: root.getObjectByName("eyeball_L").quaternion.toArray().map((x) => +x.toFixed(4)), right: root.getObjectByName("eyeball_R").quaternion.toArray().map((x) => +x.toFixed(4)) }; }, t));
      console.log(JSON.stringify(rows[rows.length - 1]));
    }
    writeFileSync(`${out}/${tier}.trace.json`, JSON.stringify(rows, null, 1) + "\n"); await closeAll(); process.exit(0);
  }
  // --nolook 1: NO LOOK AND NO SHAPE (lead's B2548 (4)): from here on every draw of the page that holds Vince's head is
  // drawn with every shape of the head's meshes at 0 and each ball at the turn its node has in the head file the page
  // loaded (read here from public/assets/men/vince-head.<tier>.glb). The head's own turn and the lens stay the page's.
  let noLook = null;
  if (a.has("nolook")) {
    const buf = readFileSync(`public/assets/men/vince-head.${tier}.glb`); const j = JSON.parse(buf.subarray(20, 20 + buf.readUInt32LE(12)).toString("utf8")); const turn = {};
    for (const n of j.nodes) if (n.name === "eyeball_L" || n.name === "eyeball_R") turn[n.name] = n.rotation || [0, 0, 0, 1];
    if (!turn.eyeball_L || !turn.eyeball_R) throw new Error("the head file names no eyeball_L and eyeball_R");
    noLook = { theBallsTurnsInTheFile: turn };
    await page.evaluate((t) => { window.__noLook = { ...t, shapesSetTo0: 0, draws: 0 }; }, turn);
  }
  let raw = null;
  if (a.flag("raw")) {
    const path = a.flag("raw"); const fr = three(a.flag("rawframe"));
    const srv = createServer((q, r) => { r.writeHead(200, { "Access-Control-Allow-Origin": "*", "Content-Type": "model/gltf-binary", "Content-Length": statSync(path).size }); createReadStream(path).pipe(r); });
    await new Promise((ok) => srv.listen(0, "127.0.0.1", ok));
    raw = await page.evaluate(async ({ url, fr, pageDrawer }) => {
      const d = window.__dbg, T = d.THREE; const root = d.g.scene.getObjectByName("vince_head"); const hn = root.getObjectByName("head");
      const gltf = await new d.GLTFLoader().loadAsync(url); const raw = gltf.scene; let tris = 0, pts = 0;
      raw.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; pts += o.geometry.attributes.position.count; } });
      const wrap = new T.Group(); wrap.name = "his_file_as_it_came"; wrap.position.copy(hn.position); wrap.quaternion.copy(hn.quaternion); wrap.scale.copy(hn.scale);
      raw.scale.setScalar(fr[0]); raw.position.set(-fr[1] * fr[0], -fr[2] * fr[0], -fr[3] * fr[0]); wrap.add(raw); hn.parent.add(wrap); hn.visible = false;
      // --rawpage 1 (lead's B2685 (4), (a)): his file is drawn by the page's own drawer for the mesh named "head": each of his
      // meshes is set into the built head mesh's own axes (its points written there, so that the places the page's change
      // reads are the head's own) and its material, with his file's own pictures and numbers, carries the shader change the
      // page laid on the built head's material (src/world/lights.ts: the felt's light, the brow band's tint, the skin's grade).
      let drawer = { hisFilesMaterial: "as his file's loader gives it; the page's change for the mesh named head is not on it" };
      if (pageDrawer) {
        const pm = Array.isArray(hn.material) ? hn.material[0] : hn.material; const own = (m, k) => Object.prototype.hasOwnProperty.call(m, k);
        if (!own(pm, "onBeforeCompile")) throw new Error("the page's material on the mesh head carries no shader change yet");
        d.g.scene.updateMatrixWorld(true); const inv = new T.Matrix4().copy(wrap.matrixWorld).invert(); const meshes = []; raw.traverse((o) => { if (o.isMesh) meshes.push(o); }); const told = [];
        for (const o of meshes) {
          const M = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld); o.geometry = o.geometry.clone(); o.geometry.applyMatrix4(M);
          wrap.add(o); o.position.set(0, 0, 0); o.quaternion.identity(); o.scale.set(1, 1, 1); o.updateMatrix();
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          const now = mats.map((m) => { const p = m.clone(); p.onBeforeCompile = pm.onBeforeCompile; p.customProgramCacheKey = pm.customProgramCacheKey; p.name = (m.name || "") + "_with_the_pages_change"; p.needsUpdate = true;
            told.push({ name: m.name, kind: m.type, roughness: m.roughness, metalness: m.metalness, envMapIntensity: m.envMapIntensity, pictures: ["map", "normalMap", "roughnessMap", "metalnessMap", "aoMap", "emissiveMap"].filter((k) => !!m[k]) }); return p; });
          o.material = Array.isArray(o.material) ? now : now[0];
        }
        d.g.scene.updateMatrixWorld(true);
        drawer = { hisFilesMaterial: "his file's own pictures and numbers, carrying the page's change for the mesh named head", thePagesChangeTakenFrom: { name: pm.name, kind: pm.type, lettersOfItsShaderChange: String(pm.onBeforeCompile).length, itsOwnProgramKey: own(pm, "customProgramCacheKey") }, hisMaterials: told, hisMeshesSetIntoTheBuiltHeadsAxes: meshes.length };
      }
      return { points: pts, triangles: tris, parent: hn.parent.name, drawer };
    }, { url: `http://127.0.0.1:${srv.address().port}/raw.glb`, fr, pageDrawer: a.has("rawpage") });
    srv.close(); if (srv.closeAllConnections) srv.closeAllConnections();
  }
  // --plain 1: the mesh named "head" is drawn with a material of the kind his file's loader gives his (a plain standard
  // material made here, holding the head file's own pictures and numbers), so that what the page lays on the mesh named
  // "head" alone (src/world/lights.ts: the felt's light, the brow band's tint, the skin's grade) is not in the still. A
  // reading beside, to split the head file's share of a difference from his file's still from the page's own light's.
  let plain = null;
  if (a.has("plain")) plain = await page.evaluate(() => {
    const d = window.__dbg, T = d.THREE; const hn = d.g.scene.getObjectByName("vince_head").getObjectByName("head"); if (!hn.isMesh) throw new Error("the node head is no mesh");
    const own = (m) => Object.prototype.hasOwnProperty.call(m, "onBeforeCompile");
    const mk = (m) => { const p = new T.MeshStandardMaterial();
      for (const k of ["color", "map", "normalMap", "normalScale", "roughness", "metalness", "roughnessMap", "metalnessMap", "aoMap", "aoMapIntensity", "emissive", "emissiveMap", "emissiveIntensity", "side", "transparent", "opacity", "alphaTest", "vertexColors", "flatShading", "envMapIntensity", "depthWrite", "depthTest"]) {
        const v = m[k]; if (v === undefined) continue; if (v && (v.isColor || v.isVector2)) p[k].copy(v); else p[k] = v; }
      p.name = (m.name || "") + "_plain"; return p; };
    const was = Array.isArray(hn.material) ? hn.material : [hn.material]; const now = was.map(mk); hn.material = Array.isArray(hn.material) ? now : now[0]; window.__plain = now;
    return { thePagesMaterials: was.map((m) => ({ name: m.name, kind: m.type, carriedThePagesOwnShaderChange: own(m), roughness: m.roughness, metalness: m.metalness, envMapIntensity: m.envMapIntensity, pictures: ["map", "normalMap", "roughnessMap", "metalnessMap", "aoMap", "emissiveMap"].filter((k) => !!m[k]) })) };
  });
  const aim = await page.evaluate((p) => { const d = window.__dbg; const h = d.g.scene.getObjectByName("vince_head").getObjectByName("head"); d.g.scene.updateMatrixWorld(true); return h.localToWorld(new d.THREE.Vector3(...p)).toArray(); }, aimHead);
  const url = await page.evaluate(({ place, aim, fov }) => { window.vrPoker.setCamera(place, aim, fov); return window.vrPoker.still("eyes"); }, { place, aim, fov });
  writeFileSync(`${out}/${tier}.${name}.png`, pngOf(url));
  const read = await page.evaluate(({ discs, restDiscs, PX }) => {
    const d = window.__dbg, T = d.THREE; const { scene, camera } = d.g; scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
    const root = scene.getObjectByName("vince_head"); const hn = root.getObjectByName("head"); const w = window.vrPoker.state(); const m = w.men.Vince;
    const px = (v) => { const q = v.clone().project(camera); return [+((q.x + 1) / 2 * PX).toFixed(2), +((1 - q.y) / 2 * PX).toFixed(2)]; };
    const cam = camera.getWorldPosition(new T.Vector3()); const DEG = 180 / Math.PI;
    const skins = []; hn.traverse((o) => { if (o.isMesh && !/^eyeball/.test(o.name) && !/^eyeball/.test(o.parent?.name || "")) skins.push(o); });
    const shapes = {}; for (const o of skins) if (o.morphTargetDictionary && o.morphTargetInfluences) for (const [k, i] of Object.entries(o.morphTargetDictionary)) if (/^(eye|cheekSquint|brow)/.test(k) && o.morphTargetInfluences[i] > 0.0005) shapes[k] = +o.morphTargetInfluences[i].toFixed(4);
    const balls = {};
    for (const [side, nm] of [["left", "eyeball_L"], ["right", "eyeball_R"]]) {
      const b = root.getObjectByName(nm); const p = b.getWorldPosition(new T.Vector3()); const q = b.getWorldQuaternion(new T.Quaternion()); const s = b.getWorldScale(new T.Vector3()).x;
      const pa = b.geometry.attributes.position; const ns = []; for (let i = 0; i < pa.count; i++) ns.push(Math.hypot(pa.getX(i), pa.getY(i), pa.getZ(i))); ns.sort((x, y) => x - y); const R = ns[ns.length >> 1] * s;
      const e = { middlePx: px(p), radiusM: +R.toFixed(5), turnInItsParent: b.quaternion.toArray().map((x) => +x.toFixed(5)) };
      if (discs) {
        const dl = new T.Vector3(...discs[side]).normalize(); const dw = dl.clone().applyQuaternion(q);
        if (m.lookPoint) { const line = new T.Vector3(...m.lookPoint).sub(p).normalize(); e.discOffTheLineToTheLookPointDeg = +(dw.angleTo(line) * DEG).toFixed(2); }
        e.discFromTheLineToTheLensDeg = +(dw.angleTo(cam.clone().sub(p).normalize()) * DEG).toFixed(2);
        e.discsMiddlePx = px(p.clone().addScaledVector(dw, R));
        // the disc as the file has it with no look laid (his file's painted eye stands so): its direction in the ball's parent's axes, at this tick's turn of the head
        if (restDiscs) { const rw = new T.Vector3(...restDiscs[side]).normalize().applyQuaternion(b.parent.getWorldQuaternion(new T.Quaternion())); e.discWithNoLookLaidFromTheLineToTheLensDeg = +(rw.angleTo(cam.clone().sub(p).normalize()) * DEG).toFixed(2); if (m.lookPoint) e.discWithNoLookLaidOffTheLineToTheLookPointDeg = +(rw.angleTo(new T.Vector3(...m.lookPoint).sub(p).normalize()) * DEG).toFixed(2); }
      }
      balls[side] = e;
    }
    // the lens and the head's place at this still (lid_fold_drawn.py lays places of the files into the still with them): a place p of
    // the node "head"'s own axes stands at viewProjection x headInTheRoom x p, both written column by column as three.js holds them
    const lens = { viewProjection: new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).toArray(), headInTheRoom: hn.matrixWorld.toArray(), lensInTheRoom: cam.toArray() };
    return { tick: w.tick, vince: { lookAt: m.lookAt, lookPoint: m.lookPoint, lookSince: m.lookSince, action: m.action, cards: m.cards, tells: m.tells }, shapes, balls, skins: skins.map((o) => o.name), headNodeShown: hn.visible, lens };
  }, { discs, restDiscs, PX });
  // THE PX OF EACH BALL (not on his file, which has no ball), in holes.mjs's way: the page's own scene at that tick drawn
  // again through the still's own lens into a picture of the still's size, without light: one ball with its own painted
  // picture, every other thing of the scene plain blue (a px is the ball's where it is not that blue; of the ball's px
  // the dark disc's are those under --darkluma of 255 in the painted picture's own values); once with all parts of the
  // head drawn, once with every part of the head but that ball left undrawn (the ball and its disc as they would show
  // from this lens if no lid, nose, cheek, lash or hair stood before them; the parts keep their places, only their
  // material is one that draws nothing). The colours in the page's own still (drawn before any of this) are read at the
  // same px: the mean of the white's px showing and of the disc's px showing. Every material is put back.
  let pxRead = null;
  if (!raw) {
    pxRead = await page.evaluate(async ({ dark, own: ownUrl, keep }) => {
      const d = window.__dbg, T = d.THREE; const { scene, camera } = d.g; const R = d.renderer; const root = scene.getObjectByName("vince_head"); const hn = root.getObjectByName("head");
      const im = new Image(); im.src = ownUrl; await im.decode(); const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const g2 = c.getContext("2d", { willReadFrequently: true }); g2.drawImage(im, 0, 0);
      const W = im.width, H = im.height; const own = g2.getImageData(0, 0, W, H).data; const res = { stillPx: [W, H], darkUnderLumaOf255: dark, kept: [] };
      const inHead = new Set(); hn.traverse((o) => { if (o.isMesh) inHead.add(o); });
      const blue = new T.MeshBasicMaterial({ color: 0x0000ff, toneMapped: false, fog: false }); const gone = new T.MeshBasicMaterial({ visible: false });
      const rt = new T.WebGLRenderTarget(W, H); rt.texture.colorSpace = T.SRGBColorSpace; const keptRt = R.getRenderTarget(); const keptBg = scene.background; const keptTone = R.toneMapping;
      const all = []; scene.traverse((o) => { if (o.isMesh || o.isPoints || o.isLine || o.isSprite) all.push([o, o.material]); });
      try {
        scene.background = new T.Color(0x0000ff); R.toneMapping = T.NoToneMapping;
        for (const [side, nm] of [["left", "eyeball_L"], ["right", "eyeball_R"]]) {
          const b = root.getObjectByName(nm); const was = all.find(([o]) => o === b)[1]; const painted = new T.MeshBasicMaterial({ map: was.map, side: was.side, toneMapped: false, fog: false }); const e = {};
          for (const [key, hide] of [["asDrawn", false], ["withTheHeadsOtherPartsUndrawn", true]]) {
            for (const [o] of all) o.material = o === b ? painted : hide && inHead.has(o) ? gone : blue;
            R.setRenderTarget(rt); R.clear(); R.render(scene, camera); const buf = new Uint8Array(W * H * 4); R.readRenderTargetPixels(rt, 0, 0, W, H, buf);
            let ball = 0, disc = 0, sx = 0, sy = 0; const wh = [0, 0, 0], dk = [0, 0, 0], pw = [0, 0, 0]; let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
            for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
              const i = ((H - 1 - y) * W + x) * 4; if (buf[i] < 8 && buf[i + 1] < 8 && buf[i + 2] > 247) continue; ball++; const k = (y * W + x) * 4;
              const l = 0.2126 * buf[i] + 0.7152 * buf[i + 1] + 0.0722 * buf[i + 2];
              if (l < dark) { disc++; sx += x; sy += y; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); for (let q = 0; q < 3; q++) dk[q] += own[k + q]; }
              else for (let q = 0; q < 3; q++) { wh[q] += own[k + q]; pw[q] += buf[i + q]; }
            }
            e[key] = { ballsPx: ball, darkDiscsPx: disc, discsMiddlePx: disc ? [+(sx / disc).toFixed(1), +(sy / disc).toFixed(1)] : null, discsBoxPx: disc ? [x1 - x0 + 1, y1 - y0 + 1] : null, meanOfTheWhitesPxInThePaintedPictureItself: ball - disc ? pw.map((v) => Math.round(v / (ball - disc))) : null };
            if (!hide) { e[key].meanColourOfTheWhitesPxInThePagesStill = ball - disc ? wh.map((v) => Math.round(v / (ball - disc))) : null; e[key].meanColourOfTheDiscsPxInThePagesStill = disc ? dk.map((v) => Math.round(v / disc)) : null; }
            if (keep) { const o8 = new Uint8ClampedArray(W * H * 4); for (let y = 0; y < H; y++) o8.set(buf.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4); for (let q = 3; q < o8.length; q += 4) o8[q] = 255; const cc = document.createElement("canvas"); cc.width = W; cc.height = H; cc.getContext("2d").putImageData(new ImageData(o8, W, H), 0, 0); res.kept.push([side + "." + key, cc.toDataURL("image/png")]); }
          }
          painted.dispose(); e.shareOfTheDiscBehindOtherPartsOfTheHead = e.withTheHeadsOtherPartsUndrawn.darkDiscsPx ? +(1 - e.asDrawn.darkDiscsPx / e.withTheHeadsOtherPartsUndrawn.darkDiscsPx).toFixed(3) : null;
          res[side] = e;
        }
      } finally { for (const [o, m] of all) o.material = m; scene.background = keptBg; R.toneMapping = keptTone; R.setRenderTarget(keptRt); rt.dispose(); blue.dispose(); gone.dispose(); }
      return res;
    }, { dark: Number(a.flag("darkluma", "128")), own: url, keep: a.has("keepreads") });
    for (const [k, u] of pxRead.kept) writeFileSync(`${out}/${tier}.${name}.read.${k}.png`, pngOf(u));
    for (const k of ["left", "right"]) read.balls[k].px = pxRead[k];
    read.pxRead = { stillPx: pxRead.stillPx, darkUnderLumaOf255: pxRead.darkUnderLumaOf255 };
  }
  if (noLook) noLook.asDrawn = await page.evaluate(() => { const nl = window.__noLook; const root = window.__dbg.g.scene.getObjectByName("vince_head"); let most = 0; root.traverse((m) => { if (m.isMesh && m.morphTargetInfluences) for (const v of m.morphTargetInfluences) most = Math.max(most, Math.abs(v)); });
    return { drawsHeld: nl.draws, shapeValuesSetTo0OverAllDraws: nl.shapesSetTo0, largestShapeValueLeftOnTheHeadsMeshes: most, ballsTurnsAfterTheLastDraw: { eyeball_L: root.getObjectByName("eyeball_L").quaternion.toArray(), eyeball_R: root.getObjectByName("eyeball_R").quaternion.toArray() } }; });
  if (plain) plain.afterTheLastDraw = await page.evaluate(() => { const hn = window.__dbg.g.scene.getObjectByName("vince_head").getObjectByName("head"); const now = Array.isArray(hn.material) ? hn.material : [hn.material];
    return { stillTheMaterialsMadeHere: now.every((m, i) => m === window.__plain[i]), anyCarriesAShaderChange: now.some((m) => Object.prototype.hasOwnProperty.call(m, "onBeforeCompile")) }; });
  writeFileSync(`${out}/${tier}.${name}.json`, JSON.stringify({ tier, name, preset, seed, at, hook, place, aimHead, noLook, plain, aimInTheRoom: aim.map((x) => +x.toFixed(5)), uprightDeg: fov, px: PX, raw, ...read }, null, 1) + "\n");
  console.log(JSON.stringify({ at, tick: read.tick, vince: read.vince, shapes: read.shapes, balls: read.balls, pxRead: read.pxRead }));
} finally { await closeAll(); }
