#!/usr/bin/env node
// holes.mjs (vince_head_builder, a measuring tool; the proof scripts copy it into the scratch worktree of the game at
// src/world/bench/holes.mjs, from where its imports resolve; it needs no line of the game's tree changed: see THE HOOK
// below): Vince's head on his body in the game's
// scene from nine places, at three faces: pixels of the head file where a triangle's back is the first hit, and of those
// the pixels where no front of the head lies behind (the room or the body shows through).
import { writeFileSync, mkdirSync, createReadStream, statSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { args, openPage, pngOf } from "../../../tools/lib/page.mjs";
import { config } from "../../../tools/lib/paths.mjs";
const a = args(); const cfg = config();
// the eyeballs' rest turns as the head's file gives them (its nodes' own rotations, XYZW; none is no turn): what a face
// with eyesAtRest holds the balls at, and what every row's ballsFromTheFilesRestDeg is counted from
const fileRest = (t) => { try { const b = readFileSync(`public/assets/men/vince-head.${t}.glb`); const j = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString("utf8")); return ["eyeball_L", "eyeball_R"].map((n) => { const x = j.nodes.find((y) => y.name === n); return x ? (x.rotation || [0, 0, 0, 1]) : null; }); } catch { return [null, null]; } };
const tier = a.flag("tier", "rough"); const out = a.flag("out", "/tmp/vh/holes"); const W = Number(a.flag("px", "960")), H = W, TW = 1536, TH = 1536, HALF = 0.288;
mkdirSync(out, { recursive: true });
const faces = JSON.parse(a.flag("faces"));
// the toothpick's ride. The page lays a man's own thing by its file's extras.rideM (rest + the sum of weight x move, a move
// only: src/faces/names.ts rideOf) and only for a man its OWN_THING names. --ride page (the default) lays it here exactly
// when the page of this tree would: never a picture of what the game does not do. --ride file lays it always (a trial
// of the file's ride, said in every row); --ride none never.
const ownNamed = (() => { try { const m = readFileSync("src/faces/names.ts", "utf8").match(/OWN_THING[^=]*=\s*\{([^}]*)\}/); return !!m && /Vince\s*:\s*"toothpick"/.test(m[1]); } catch { return false; } })();
const rideFlag = a.flag("ride", "page"); const layRide = rideFlag === "file" || (rideFlag === "page" && ownNamed);
const pickRest = (t) => { try { const b = readFileSync(`public/assets/men/vince-head.${t}.glb`); const j = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString("utf8")); const x = j.nodes.find((y) => y.name === "toothpick"); return x ? (x.translation || [0, 0, 0]) : null; } catch { return null; } };
const seat = [0, 1.2, 0.9];
const places = [["seat", seat]];
for (const dx of [-0.30, 0.30]) for (const dy of [-0.15, 0.15]) for (const dz of [-0.35, 0.10])
  places.push([`corner_x${dx > 0 ? "plus" : "minus"}30_y${dy > 0 ? "plus" : "minus"}15_z${dz < 0 ? "forward35" : "back10"}`, [seat[0] + dx, seat[1] + dy, seat[2] + dz]]);
const three = (t) => (t ? t.split(",").map(Number) : null);
const one = a.flag("place") ? { place: three(a.flag("place")), aim: three(a.flag("aim")), fov: Number(a.flag("fov")), name: a.flag("name", "one") } : null;
if (one && !a.flag("add")) places.length = 0;
if (a.flag("only")) { const keep = a.flag("only").split(","); for (let i = places.length - 1; i >= 0; i--) if (!keep.some((k) => places[i][0].includes(k))) places.splice(i, 1); }
if (one) places.push([one.name, one.place, one]);
// --place2 --aim2 --fov2 --name2: a second place of one's own in the same run (the eye read nearer, lead's B1230 (5))
if (a.flag("place2")) { const two = { place: three(a.flag("place2")), aim: three(a.flag("aim2")), fov: Number(a.flag("fov2")), name: a.flag("name2", "two"), follows: a.flag("aim2follows") && a.flag("aim2head") ? three(a.flag("aim2head")) : null }; places.push([two.name, two.place, two]); }
const { page, close } = await openPage({ width: W, height: H, tier, seed: cfg.seed, query: { preset: "hand.before-draw", lamp: "1" } });
const rows = [];
// THE HOOK, set by this tool from outside the page's source (lead's B2017 (3)); no line of the game's tree is changed for
// it. three.js tells a listener named __THREE_DEVTOOLS__ of every renderer it makes: an init script of this tool sets that
// listener before the page's own script runs, keeps the page's one WebGLRenderer, and wraps its render so that the scene
// and the camera of the last draw that held the node "vince_head" are kept. The page is then loaded once more so that the
// script is in before it. The classes this tool builds with (vectors, turns, a flat material, a point row, the glTF
// loader for --raw) are a second copy of the tree's own node_modules/three, served to the page by this process; its
// geometries' numbers are first run up past the page's own (the renderer keeps its vertex bindings by that number).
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
      o.render = function (s, c) { if (s && s.isScene && c && c.isCamera && s.getObjectByName("vince_head")) seen.last = { scene: s, camera: c }; return draw.call(this, s, c); }; });
  });
  await page.reload({ waitUntil: "load" });
  await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 600000 });
  await page.evaluate(() => window.vrPoker.ready);
  const setHook = () => page.evaluate(async (base) => {
    const seen = window.__seen; if (!seen || seen.renderers.length !== 1) throw new Error("the hook saw " + (seen ? seen.renderers.length : "no") + " renderers, not one");
    if (!seen.last) throw new Error("the hook saw no draw that held the node vince_head");
    const T = await import(base + "/build/three.module.js"); const { GLTFLoader } = await import(base + "/examples/jsm/loaders/GLTFLoader.js");
    let top = 0; seen.last.scene.traverse((o) => { if (o.geometry && o.geometry.id > top) top = o.geometry.id; });
    let k = 0; do { k = new T.BufferGeometry().id; } while (k < top + 100000);
    window.__dbg = { THREE: T, renderer: seen.renderers[0], GLTFLoader, get g() { return seen.last; } };
    return { pagesOwnGeometriesUpTo: top, thisToolsBeginOver: k };
  }, `http://127.0.0.1:${hookLib.address().port}`);
  await page.evaluate(async ({ seed }) => { const t = await window.vrPoker.makeTake({ preset: "hand.before-draw", seed }); await window.vrPoker.loadTake(t.text); }, { seed: cfg.seed });
  await page.evaluate(() => window.vrPoker.still("room.v1", 33));
  console.log("the hook, set from outside the page's source: " + JSON.stringify(await setHook()));
  const centre = await page.evaluate(() => { const d = window.__dbg; const h = d.g.scene.getObjectByName("vince_head"); d.g.scene.updateMatrixWorld(true); const b = new d.THREE.Box3().setFromObject(h); const v = b.getCenter(new d.THREE.Vector3()); return [v.x, v.y, v.z, b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z]; });
  // --raw <his file> --rawframe <metres a unit,origin x,y,z in his units>: his file as it came stands where the built head
  // stands, the built head hidden. Nothing of his file is changed: it is loaded by the page's own glTF loader with its own
  // material and pictures; the OBJECT is scaled and stepped into the frame the built head's points are in (tripo.json
  // frame) under the built head's own "head" node's parent, and it casts and takes shadows as the built head does. The
  // file is served to the page from this process and is never in the tree.
  if (a.flag("raw")) {
    const path = a.flag("raw"); const fr = a.flag("rawframe").split(",").map(Number);
    const srv = createServer((q, r) => { r.writeHead(200, { "Access-Control-Allow-Origin": "*", "Content-Type": "model/gltf-binary", "Content-Length": statSync(path).size }); createReadStream(path).pipe(r); });
    await new Promise((ok) => srv.listen(0, "127.0.0.1", ok));
    const info = await page.evaluate(async ({ url, fr }) => {
      const d = window.__dbg, T = d.THREE; const root = d.g.scene.getObjectByName("vince_head"); const hn = root.getObjectByName("head");
      const gltf = await new d.GLTFLoader().loadAsync(url); const raw = gltf.scene;
      let tris = 0, pts = 0; raw.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; pts += o.geometry.attributes.position.count; } });
      const wrap = new T.Group(); wrap.name = "his_file_as_it_came"; wrap.position.copy(hn.position); wrap.quaternion.copy(hn.quaternion); wrap.scale.copy(hn.scale);
      raw.scale.setScalar(fr[0]); raw.position.set(-fr[1] * fr[0], -fr[2] * fr[0], -fr[3] * fr[0]); wrap.add(raw); hn.parent.add(wrap); hn.visible = false;
      d.g.scene.updateMatrixWorld(true);
      return { points: pts, triangles: tris, headNodeStep: hn.position.toArray(), headNodeScale: hn.scale.toArray(), parent: hn.parent.name };
    }, { url: `http://127.0.0.1:${srv.address().port}/raw.glb`, fr });
    srv.close(); if (srv.closeAllConnections) srv.closeAllConnections(); console.log("his file as it came stands for the built head: " + JSON.stringify(info));
    writeFileSync(`${out}/raw.json`, JSON.stringify(info, null, 1));
  }
  if (a.flag("noshadow")) await page.evaluate(() => { const d = window.__dbg; d.g.scene.traverse((o) => { if (o.isLight) o.castShadow = false; }); });
  if (a.flag("pre")) { const r = await page.evaluate(readFileSync(a.flag("pre"), "utf8")); console.log("pre: " + JSON.stringify(r)); }
  if (a.flag("nonormalmap")) await page.evaluate(() => { const d = window.__dbg; const h = d.g.scene.getObjectByName("vince_head"); h.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) { if (m.normalMap) { m.normalMap = null; m.needsUpdate = true; } } }); });
  // --aim2head x,y,z: the second place aims at this point of the head file's own frame (metres, the head mesh's points),
  // taken through the "head" node as it stands in the scene at rest (the ear read nearer, lead's B1254 (4))
  if (a.flag("aim2head") && a.flag("place2")) {
    const p = three(a.flag("aim2head"));
    const w = await page.evaluate((p) => { const d = window.__dbg; const root = d.g.scene.getObjectByName("vince_head"); const h = root.getObjectByName("head"); d.g.scene.updateMatrixWorld(true); return h.localToWorld(new d.THREE.Vector3(...p)).toArray(); }, p);
    places[places.length - 1][2].aim = w; console.log("aim2head " + JSON.stringify(p) + " is in the room " + JSON.stringify(w.map((x) => +x.toFixed(4))));
  }
  console.log("head box centre, min, max", centre.map((x) => x.toFixed(3)).join(","));
  for (const [pn, place, o] of places) {
    for (const [fname, face] of Object.entries(faces)) {
      // face.at: the places this face is drawn from (all of them where it is not given)
      if (face.at && !face.at.includes(pn)) continue;
      const aim = o ? o.aim : [centre[0], centre[1], centre[2]];
      const dist = Math.hypot(place[0] - aim[0], place[1] - aim[1], place[2] - aim[2]);
      const fov = o ? o.fov : 2 * Math.atan(HALF / dist) * 180 / Math.PI;
      await page.evaluate(({ place, aim, fov }) => { const c = window.__dbg.g.camera; c.position.set(...place); c.up.set(0, 1, 0); c.lookAt(...aim); c.fov = fov; c.aspect = 1; c.updateProjectionMatrix(); c.updateMatrixWorld(true); }, { place, aim, fov });
      const r = await page.evaluate(({ face, W, H, probeAt, PUSH, wantNormals, twoAt, litOnly, rest, aimHead, layRide, pickRest0 }) => {
        const d = window.__dbg, T = d.THREE, g = d.g, R = d.renderer;
        const head = g.scene.getObjectByName("vince_head");
        const meshes = []; head.traverse((o) => { if (o.isMesh) meshes.push(o); });
        // the face
        const keptInfl = meshes.map((m) => (m.morphTargetInfluences ? m.morphTargetInfluences.slice() : null));
        for (const m of meshes) if (m.morphTargetDictionary) for (const [k, i] of Object.entries(m.morphTargetDictionary)) m.morphTargetInfluences[i] = face.shapes[k] ?? 0;
        // the toothpick, as the page lays a man's own thing: its file's rest place + the sum of weight x extras.rideM
        const pick = head.getObjectByName("toothpick"); const keptPick = pick ? pick.position.clone() : null; let pickRode = null;
        if (pick && layRide && pickRest0 && pick.userData && pick.userData.rideM) { const at = pickRest0.slice(); for (const [k, mv] of Object.entries(pick.userData.rideM)) { const w = face.shapes[k] ?? 0; if (w) for (let i = 0; i < 3; i++) at[i] += w * mv[i]; } pick.position.set(at[0], at[1], at[2]); pick.updateMatrixWorld(true); pickRode = at.map((x, i) => +((x - pickRest0[i]) * 1000).toFixed(2)); }
        // face.eyesMatte: the eyeballs' materials drawn with no point of light for this face (roughness 1, no clear coat, no
        // specular), for the pair of lead's B1230 (5)(v); the file is not changed and the materials are put back after
        const mattes = [];
        if (face.eyesMatte) for (const n of ["eyeball_L", "eyeball_R"]) { const b = head.getObjectByName(n); if (b) b.traverse((o) => { if (o.isMesh) for (const x of [].concat(o.material)) { mattes.push([x, x.roughness, x.clearcoat, x.specularIntensity]); x.roughness = 1; if ("clearcoat" in x) x.clearcoat = 0; if ("specularIntensity" in x) x.specularIntensity = 0; x.needsUpdate = true; } }); }
        // face.eyesFlat: the eyeballs drawn in one flat unlit colour (255, 0, 255) for this face, so that the pixels at which a
        // ball is seen can be counted in the lit picture (the blink read from the seat; the opening's width and height)
        const flats = [];
        // face.eyesUnlit: the eyeballs drawn in their file's own texels with no light on them (a MeshBasicMaterial carrying the
        // ball's own colour picture), so that the file's colours can be seen beside what the room's light makes of them
        if (face.eyesUnlit) for (const n of ["eyeball_L", "eyeball_R"]) { const b = head.getObjectByName(n); if (b) b.traverse((o) => { if (o.isMesh) { flats.push([o, o.material]); const m0 = [].concat(o.material)[0]; o.material = new T.MeshBasicMaterial({ map: m0.map, color: m0.color, toneMapped: false, fog: false }); } }); }
        // face.lightsOff [a light's name, ...]: those lights of the scene are not seen for this face (put back after)
        const lightsOff = [];
        if (face.lightsOff) g.scene.traverse((o) => { if (o.isLight && o.visible && face.lightsOff.includes(o.name)) { lightsOff.push(o); o.visible = false; } });
        if (face.eyesFlat) { const fm = new T.MeshBasicMaterial({ color: 0xff00ff, toneMapped: false, fog: false }); for (const n of ["eyeball_L", "eyeball_R"]) { const b = head.getObjectByName(n); if (b) b.traverse((o) => { if (o.isMesh) { flats.push([o, o.material]); o.material = fm; } }); } }
        // the head thrown back: the bones head and neck turned about his left-right axis, in the room
        const mount = head.parent; let hb = mount; while (hb && hb.name !== "head") hb = hb.parent; const nb = hb ? hb.parent : null;
        const kept = [hb, nb].map((b) => (b ? b.quaternion.clone() : null));
        const turn = (b, deg) => {
          if (!b || !deg) return;
          head.updateWorldMatrix(true, false);
          const axis = new T.Vector3(1, 0, 0).applyQuaternion(head.getWorldQuaternion(new T.Quaternion())).normalize();
          const q = new T.Quaternion().setFromAxisAngle(axis, -deg * Math.PI / 180);
          const w = b.getWorldQuaternion(new T.Quaternion()); const pw = b.parent.getWorldQuaternion(new T.Quaternion());
          b.quaternion.copy(pw.invert().multiply(q.multiply(w)));
          b.updateWorldMatrix(false, true);
        };
        turn(nb, face.neckBackDeg || 0); turn(hb, face.headBackDeg || 0);
        // the eyeballs turned by the face's own angles (face.eyes.left / .right: yawToHisLeftDeg, pitchDownDeg), as the game
        // turns them (src/faces/head.ts applyFace: the ball's rest turn times Euler(pitch, yaw, 0, "YXZ"))
        const balls = ["eyeball_L", "eyeball_R"].map((n) => head.getObjectByName(n)); const keptBalls = balls.map((b) => (b ? b.quaternion.clone() : null));
        // where the game holds each ball at this still, counted from the file's rest turn (down and to his left, degrees),
        // and face.eyesAtRest: the balls held at the file's rest turn for this face, as his file's own eye is (it cannot
        // turn), so that the disc's place is read beside his file without the game's gaze in it
        const fromRest = balls.map((b, i) => { if (!b || !rest[i]) return null; const q = new T.Quaternion(...rest[i]).invert().multiply(b.quaternion); const f = new T.Vector3(0, 0, 1).applyQuaternion(q); return { down: +(-Math.asin(f.y) * 180 / Math.PI).toFixed(2), toHisLeft: +(Math.atan2(f.x, f.z) * 180 / Math.PI).toFixed(2) }; });
        if (face.eyesAtRest) balls.forEach((b, i) => { if (b && rest[i]) b.quaternion.set(...rest[i]); });
        balls.forEach((b, i) => { const e = face.eyes && face.eyes[i ? "right" : "left"]; if (b && e) b.quaternion.multiply(new T.Quaternion().setFromEuler(new T.Euler((e.pitchDownDeg || 0) * Math.PI / 180, (e.yawToHisLeftDeg || 0) * Math.PI / 180, 0, "YXZ"))); });
        // the head turned about the room's upright toward a place: "player" (the seat) or "sal" (his head), by the head bone alone
        let turnedDeg = 0;
        if (face.turnTo && hb) {
          let target = null;
          if (face.turnTo === "player") target = new T.Vector3(0, 1.2, 0.9);
          else { let o = null; g.scene.traverse((x) => { if (!o && /^sal.*head/i.test(x.name)) o = x; }); if (o) target = new T.Box3().setFromObject(o).getCenter(new T.Vector3()); }
          if (target) {
            head.updateWorldMatrix(true, false);
            const fwd = new T.Vector3(0, 0, 1).applyQuaternion(head.getWorldQuaternion(new T.Quaternion())); const to = target.clone().sub(head.getWorldPosition(new T.Vector3()));
            let da = Math.atan2(to.x, to.z) - Math.atan2(fwd.x, fwd.z); while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
            const lim = (face.turnMostDeg ?? 70) * Math.PI / 180; da = Math.max(-lim, Math.min(lim, da));
            const q = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), da);
            const w = hb.getWorldQuaternion(new T.Quaternion()); const pw = hb.parent.getWorldQuaternion(new T.Quaternion());
            hb.quaternion.copy(pw.invert().multiply(q.multiply(w))); hb.updateWorldMatrix(false, true);
            turnedDeg = da * 180 / Math.PI;
          }
        }
        // face.gameTurn { yawDeg (to his left), pitchDeg (down), neckShare }: the head turned as the game turns it (src/faces/body.ts
        // applyBody): in the man's own axes (those of the body's root: the node over the bone neck whose name ends in ".built", as
        // src/scenes/<man>/built/man.ts names the group it hands to bodyOf; with none, the top node under the scene), yaw then
        // pitch; the bone head stands at that turn laid on its pose, the bone neck takes neckShare of it along the shortest way
        let gameTurn = null;
        if (face.gameTurn && hb && nb) {
          let root = nb; while (root.parent && root.parent !== g.scene && !/\.built$/.test(root.name)) root = root.parent;
          root.updateWorldMatrix(true, true);
          const man = root.getWorldQuaternion(new T.Quaternion()); const manBack = man.clone().invert();
          const tq = new T.Quaternion().setFromEuler(new T.Euler((face.gameTurn.pitchDeg || 0) * Math.PI / 180, (face.gameTurn.yawDeg || 0) * Math.PI / 180, 0, "YXZ"));
          const onTop = (bone, about) => man.clone().multiply(about).multiply(manBack).multiply(bone.getWorldQuaternion(new T.Quaternion()));
          const setW = (bone, target) => { const p = bone.parent ? bone.parent.getWorldQuaternion(new T.Quaternion()) : new T.Quaternion(); bone.quaternion.copy(p.invert()).multiply(target); bone.updateMatrixWorld(true); };
          const before = hb.getWorldQuaternion(new T.Quaternion());
          const headWant = onTop(hb, tq); const part = new T.Quaternion().slerp(tq, face.gameTurn.neckShare ?? 0.4);
          setW(nb, onTop(nb, part)); setW(hb, headWant);
          const dq = hb.getWorldQuaternion(new T.Quaternion()).multiply(before.invert()); const f0 = new T.Vector3(0, 0, 1).applyQuaternion(before), f1 = f0.clone().applyQuaternion(dq);
          gameTurn = { root: root.name, rootsUprightInTheRoom: new T.Vector3(0, 1, 0).applyQuaternion(man).toArray().map((x) => +x.toFixed(5)), headYawInTheRoomDeg: +((Math.atan2(f1.x, f1.z) - Math.atan2(f0.x, f0.z)) * 180 / Math.PI).toFixed(2), headTurnDeg: +(2 * Math.acos(Math.min(1, Math.abs(dq.w))) * 180 / Math.PI).toFixed(2) };
        }
        g.scene.updateMatrixWorld(true);
        // --aim2follows with --aim2head: the second place aims at that point of the head's frame as the head stands in THIS face (turned
        // or pitched by the game's turn), not as it stood at rest
        if (face.placeHead) { const hm = head.getObjectByName("head"); g.camera.position.copy(hm.localToWorld(new T.Vector3(...face.placeHead))); g.camera.updateMatrixWorld(true); }
        if (face.aimHead || aimHead) { const hm = head.getObjectByName("head"); g.camera.lookAt(hm.localToWorld(new T.Vector3(...(face.aimHead || aimHead)))); g.camera.updateMatrixWorld(true); }
        // face.hide "head" or "body": that one not drawn for this face (which mesh draws a thing: lead's B1285 (4))
        const hid = []; const isBody = (o) => o.isSkinnedMesh && o.skeleton && hb && o.skeleton.bones.includes(hb);
        if (face.hide === "head") meshes.forEach((m) => { if (m.visible) { m.visible = false; hid.push(m); } });
        if (face.hide === "body") g.scene.traverse((o) => { if (isBody(o) && o.visible) { o.visible = false; hid.push(o); } });
        // face.dump: the points of the head's skin mesh and of the body's meshes where this face and this pose hold them in the
        // room (three.js getVertexPosition: shapes and bones applied), with the body's triangles, as base64 of little-endian
        // float32 / uint32; for counting the head's points against the collar
        let dump = null;
        if (face.dump) {
          const b64 = (ta) => { const u = new Uint8Array(ta.buffer, ta.byteOffset, ta.byteLength); let s = ""; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
          const pts = (m) => { const n = m.geometry.attributes.position.count; const o = new Float32Array(n * 3); const v = new T.Vector3(); for (let i = 0; i < n; i++) { m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld); o[3 * i] = v.x; o[3 * i + 1] = v.y; o[3 * i + 2] = v.z; } return o; };
          const idx = (m) => (m.geometry.index ? Uint32Array.from(m.geometry.index.array) : Uint32Array.from({ length: m.geometry.attributes.position.count }, (_, i) => i));
          const one = (m) => ({ name: m.name, materials: [].concat(m.material).map((x) => x.name), groups: m.geometry.groups.map((q) => [q.start, q.count, q.materialIndex]), points: b64(pts(m)), triangles: b64(idx(m)), matrixWorld: Array.from(m.matrixWorld.elements) });
          const bodies = []; g.scene.traverse((o) => { if (isBody(o)) bodies.push(o); });
          dump = { head: meshes.filter((m) => !/^eyeball/.test(m.name) && !/^eyeball/.test(m.parent.name)).map(one), body: bodies.map(one), headBoneWorld: Array.from(hb.matrixWorld.elements), neckBoneWorld: nb ? Array.from(nb.matrixWorld.elements) : null };
        }
        const was = meshes.map((m) => m.material); const sides = meshes.map((m) => [].concat(m.material).map((x) => x.side));
        // --litonly: the lit picture as the game's materials draw it and nothing counted (no facing passes, no rays)
        if (litOnly) {
          R.render(g.scene, g.camera); const lit = R.domElement.toDataURL("image/png");
          // face.probeBehind: a second picture of the same view in which the head's draw is black but for the skin its file names as
          // behind the lips (extras.skinBehindTheLips), which is drawn pure green by its points; every other thing of the room draws
          // as it does and hides what it hides. Counted outside: px with green over 127 and no red and no blue.
          let probeUrl = null, probeNamed = null, ownUrl = null;
          if (face.probeBehind) {
            let hm = null; head.traverse((o) => { if (o.isMesh && o.userData && o.userData.skinBehindTheLips) hm = o; });
            if (hm) { const n = hm.geometry.attributes.position.count; const col = new Float32Array(n * 3); for (const i of hm.userData.skinBehindTheLips) col[3 * i + 1] = 1; probeNamed = hm.userData.skinBehindTheLips.length;
              const keptCol = hm.geometry.attributes.color; const keptMat = hm.material; const m0 = [].concat(keptMat)[0];
              hm.geometry.setAttribute("color", new T.BufferAttribute(col, 3)); hm.material = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false, side: m0.side });
              R.render(g.scene, g.camera); probeUrl = R.domElement.toDataURL("image/png");
              hm.material.dispose(); hm.material = keptMat; if (keptCol) hm.geometry.setAttribute("color", keptCol); else hm.geometry.deleteAttribute("color"); }
          }
          // face.probeParts: a second picture of the same view in which the head's draw is coloured by part and by nothing else:
          // skin pure red (the skin the file names as behind the lips yellow: red with green), the teeth, gums, tongue and the
          // mouth's hollow pure blue, hair and brows black; every other thing of the room draws as it does and hides what it
          // hides. Counted outside (corner_px.py): skin is red over 127 with blue under 8, a mouth's part blue over 127 with
          // red and green under 8.
          if (face.probeParts) {
            let hm = null; head.traverse((o) => { if (o.isMesh && o.userData && o.userData.skinBehindTheLips && o.geometry.attributes._part) hm = o; });
            if (hm) { const n = hm.geometry.attributes.position.count; const col = new Float32Array(n * 3); const pa = hm.geometry.attributes._part; const PN = hm.userData.partNumbers || { skin: 0, teeth_upper: 1, teeth_lower: 2, tongue: 3, gums: 4, mouth_interior: 5 };
              const inMouth = new Set([PN.teeth_upper, PN.teeth_lower, PN.tongue, PN.gums, PN.mouth_interior]);
              for (let i = 0; i < n; i++) { const q = pa.getX(i); if (q === PN.skin) col[3 * i] = 1; else if (inMouth.has(q)) col[3 * i + 2] = 1; }
              for (const i of hm.userData.skinBehindTheLips) col[3 * i + 1] = 1; probeNamed = hm.userData.skinBehindTheLips.length;
              const keptCol = hm.geometry.attributes.color; const keptMat = hm.material; const m0 = [].concat(keptMat)[0];
              hm.geometry.setAttribute("color", new T.BufferAttribute(col, 3)); hm.material = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false, side: m0.side });
              R.render(g.scene, g.camera); probeUrl = R.domElement.toDataURL("image/png");
              hm.material.dispose(); hm.material = keptMat; if (keptCol) hm.geometry.setAttribute("color", keptCol); else hm.geometry.deleteAttribute("color"); }
          }
          // face.probeEyes: a second picture of the same view that counts what of each eye stands in the opening, with no light in it:
          // the head's skin pure red and the rest of the head's draw black; his left ball's white pure green and its disc (the iris
          // and the pupil, with the wall round them) pure blue; his right ball's white green with blue (cyan) and its disc red with
          // blue (magenta). A ball's disc is every point nearer its own front (+z of the ball) than the ring where two points share
          // a place, and of that ring the point with the lower number. Every other thing of the room draws as it does.
          if (face.probeEyes) {
            let hm = null; head.traverse((o) => { if (o.isMesh && o.userData && o.userData.skinBehindTheLips && o.geometry.attributes._part) hm = o; });
            const undo = [];
            if (hm) { const n = hm.geometry.attributes.position.count; const col = new Float32Array(n * 3); const pa = hm.geometry.attributes._part; const PN = hm.userData.partNumbers || { skin: 0 };
              for (let i = 0; i < n; i++) if (pa.getX(i) === PN.skin) col[3 * i] = 1;
              const keptCol = hm.geometry.attributes.color; const keptMat = hm.material; const m0 = [].concat(keptMat)[0];
              hm.geometry.setAttribute("color", new T.BufferAttribute(col, 3)); hm.material = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false, side: m0.side });
              undo.push(() => { hm.material.dispose(); hm.material = keptMat; if (keptCol) hm.geometry.setAttribute("color", keptCol); else hm.geometry.deleteAttribute("color"); }); }
            balls.forEach((b, bi) => { if (!b) return; let bm = null; b.traverse((o) => { if (o.isMesh) bm = o; }); if (!bm) return;
              const P = bm.geometry.attributes.position; const n = P.count; const col = new Float32Array(n * 3); const at = new Map(); let rim = -1;
              for (let i = 0; i < n; i++) { const k = `${P.getX(i).toFixed(6)},${P.getY(i).toFixed(6)},${P.getZ(i).toFixed(6)}`; if (at.has(k)) { const r = Math.hypot(P.getX(i), P.getY(i), P.getZ(i)); rim = Math.max(rim, Math.acos(Math.max(-1, Math.min(1, P.getZ(i) / r)))); } else at.set(k, i); }
              const seen = new Set();
              for (let i = 0; i < n; i++) { const k = `${P.getX(i).toFixed(6)},${P.getY(i).toFixed(6)},${P.getZ(i).toFixed(6)}`; const r = Math.hypot(P.getX(i), P.getY(i), P.getZ(i)); const th = Math.acos(Math.max(-1, Math.min(1, P.getZ(i) / r)));
                const disc = th < rim - 1e-5 || (Math.abs(th - rim) <= 1e-5 && !seen.has(k)); seen.add(k);
                const c = bi === 0 ? (disc ? [0, 0, 1] : [0, 1, 0]) : (disc ? [1, 0, 1] : [0, 1, 1]); col[3 * i] = c[0]; col[3 * i + 1] = c[1]; col[3 * i + 2] = c[2]; }
              const keptCol = bm.geometry.attributes.color; const keptMat = bm.material; const m0 = [].concat(keptMat)[0];
              bm.geometry.setAttribute("color", new T.BufferAttribute(col, 3)); bm.material = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false, side: m0.side });
              undo.push(() => { bm.material.dispose(); bm.material = keptMat; if (keptCol) bm.geometry.setAttribute("color", keptCol); else bm.geometry.deleteAttribute("color"); }); });
            R.render(g.scene, g.camera); probeUrl = R.domElement.toDataURL("image/png"); probeNamed = "eyes";
            undo.forEach((f) => f());
            // and a third picture, the same view lit as it is, but each ball drawn in its own picture's colour with no light on
            // it and no tone curve (what the eye's picture holds at each pixel, to set against what the light makes of it)
            const undo2 = [];
            balls.forEach((b) => { if (!b) return; b.traverse((o) => { if (!o.isMesh) return; const m0 = [].concat(o.material)[0]; const kept = o.material;
              o.material = new T.MeshBasicMaterial({ map: m0.map || null, color: m0.map ? 0xffffff : m0.color, toneMapped: false, fog: false, side: m0.side }); undo2.push(() => { o.material.dispose(); o.material = kept; }); }); });
            R.render(g.scene, g.camera); ownUrl = R.domElement.toDataURL("image/png");
            undo2.forEach((f) => f());
          }
          // face.probeDepth: one more picture of the same view, drawn with no smoothing of edges: at each pixel where the head's
          // skin is the nearest thing, how far it stands from the lens along the lens's own axis, in whole micrometres, as
          // red * 65536 + green * 256 + blue; every other pixel pure black (the head's other parts, the balls, the room and
          // its background are drawn black but still hide what is behind them). A mesh of the head with no _part (his file as
          // it came) is skin throughout. And where each ball's middle falls in the picture, in px from its top left.
          let depthUrl = null, ballsAtPx = null;
          if (face.probeDepth) {
            const undo = []; const dm = (skinPart) => { const m = new T.MeshBasicMaterial({ toneMapped: false, fog: false, side: T.FrontSide });
              m.onBeforeCompile = (s) => { s.vertexShader = (skinPart === null ? "" : "attribute float _part;\nvarying float vPart;\n") + "varying float vZum;\n" + s.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\nvZum = -mvPosition.z * 1000000.0;" + (skinPart === null ? "" : "\nvPart = _part;"));
                s.fragmentShader = (skinPart === null ? "" : "varying float vPart;\n") + "varying float vZum;\n" + s.fragmentShader.replace(/}\s*$/, "float v = floor(vZum + 0.5); float r = floor(v / 65536.0); float gg = floor((v - r * 65536.0) / 256.0); float b = v - r * 65536.0 - gg * 256.0; gl_FragColor = vec4(vec3(r, gg, b) / 255.0, 1.0);" + (skinPart === null ? "" : " if (abs(floor(vPart + 0.5) - " + skinPart.toFixed(1) + ") > 0.25) gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);") + " }"); };
              m.customProgramCacheKey = () => "depth" + skinPart; return m; };
            const bk = new T.MeshBasicMaterial({ color: 0x000000, toneMapped: false, fog: false });
            const inHead = new Set(); head.traverse((o) => inHead.add(o)); const inBall = new Set(); balls.forEach((b) => { if (b) b.traverse((o) => inBall.add(o)); });
            g.scene.traverse((o) => { if (!o.isMesh) return; const kept = o.material; undo.push(() => { o.material = kept; });
              if (inHead.has(o) && !inBall.has(o) && o.name !== "toothpick" && !(o.parent && o.parent.name === "toothpick")) { const m0 = [].concat(kept)[0]; const PN = (o.userData && o.userData.partNumbers) || { skin: 0 }; const m = dm(o.geometry.attributes._part ? PN.skin : null); m.side = m0.side; o.material = m; undo.push(() => m.dispose()); }
              else o.material = bk; });
            const keptBg = g.scene.background; g.scene.background = new T.Color(0x000000);
            const drt = new T.WebGLRenderTarget(W, H); const keptRt = R.getRenderTarget(); R.setRenderTarget(drt); R.render(g.scene, g.camera);
            const buf = new Uint8Array(W * H * 4); R.readRenderTargetPixels(drt, 0, 0, W, H, buf); R.setRenderTarget(keptRt); drt.dispose();
            const im = new Uint8ClampedArray(W * H * 4); for (let y = 0; y < H; y++) im.set(buf.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4); for (let i = 3; i < im.length; i += 4) im[i] = 255;
            const cc = document.createElement("canvas"); cc.width = W; cc.height = H; cc.getContext("2d").putImageData(new ImageData(im, W, H), 0, 0); depthUrl = cc.toDataURL("image/png");
            g.scene.background = keptBg; undo.reverse().forEach((f) => f()); bk.dispose();
            ballsAtPx = balls.map((b) => { if (!b) return null; const v = new T.Vector3(); b.getWorldPosition(v); const zM = -v.clone().applyMatrix4(g.camera.matrixWorldInverse).z; v.project(g.camera); const at = (q) => { const u = q.clone(); u.project(g.camera); return [+((u.x + 1) / 2 * W).toFixed(2), +((1 - u.y) / 2 * H).toFixed(2)]; }; const ax = (dx, dy, dz) => at(b.parent.localToWorld(b.position.clone().add(new T.Vector3(dx, dy, dz)))); return { x: +((v.x + 1) / 2 * W).toFixed(2), y: +((1 - v.y) / 2 * H).toFixed(2), alongTheLensM: +zM.toFixed(5), tenMmAlongItsParentsAxesAtPx: { x: ax(0.01, 0, 0), y: ax(0, 0.01, 0), z: ax(0, 0, 0.01) } }; });
          }
          hid.forEach((o) => { o.visible = true; });
          for (const [o, m0] of flats) o.material = m0; for (const o of lightsOff) o.visible = true;
          for (const [x, r0, c0, s0] of mattes) { x.roughness = r0; if (c0 !== undefined) x.clearcoat = c0; if (s0 !== undefined) x.specularIntensity = s0; x.needsUpdate = true; }
          meshes.forEach((m, i) => { if (keptInfl[i]) for (let k = 0; k < keptInfl[i].length; k++) m.morphTargetInfluences[k] = keptInfl[i][k]; }); if (pick && keptPick) pick.position.copy(keptPick);
          [hb, nb].forEach((b, i) => { if (b && kept[i]) b.quaternion.copy(kept[i]); }); balls.forEach((b, i) => { if (b && keptBalls[i]) b.quaternion.copy(keptBalls[i]); }); g.scene.updateMatrixWorld(true);
          return { litOnly: true, depthUrl, ballsAtPx, probeUrl, probeNamed, ownUrl, pickRode, turnedDeg, gameTurn, dump, fromRest, lit, meshes: meshes.length, sides: sides.flat(), bones: [hb ? hb.name : null, nb ? nb.name : null] };
        }
        const rt = new T.WebGLRenderTarget(W, H); const px = () => { const b = new Uint8Array(W * H * 4); R.readRenderTargetPixels(rt, 0, 0, W, H, b); return b; };
        const draw = () => { R.setRenderTarget(rt); R.clear(); R.render(g.scene, g.camera); R.setRenderTarget(null); return px(); };
        const facings = meshes.map((m, i) => { const f = new T.MeshBasicMaterial({ side: T.DoubleSide, toneMapped: false, fog: false }); const bl = ((i + 1) * 20 / 255).toFixed(4);
          f.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace(/}\s*$/, "gl_FragColor = gl_FrontFacing ? vec4(0.0,1.0,0.0,1.0) : vec4(1.0,0.0," + bl + ",1.0); }"); }; f.customProgramCacheKey = () => "facing" + i; return f; });
        // the same, with every back set 1e-6 of the depth's range farther: a back that only ties with a front at an outline loses
        const facings2 = meshes.map((m, i) => { const f = new T.MeshBasicMaterial({ side: T.DoubleSide, toneMapped: false, fog: false }); const bl = ((i + 1) * 20 / 255).toFixed(4);
          f.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace(/}\s*$/, "gl_FragColor = gl_FrontFacing ? vec4(0.0,1.0,0.0,1.0) : vec4(1.0,0.0," + bl + ",1.0); gl_FragDepth = gl_FrontFacing ? gl_FragCoord.z : gl_FragCoord.z + " + PUSH + "; }"); }; f.customProgramCacheKey = () => "facingpushed" + PUSH + i; return f; });
        meshes.forEach((m, i) => { m.material = facings2[i]; }); const A2 = draw();
        let back2 = 0, through2 = 0;
        const fronts = new T.MeshBasicMaterial({ side: T.FrontSide, toneMapped: false, fog: false, color: 0x0000ff });
        meshes.forEach((m, i) => { m.material = facings[i]; }); const A = draw();
        for (const m of meshes) m.material = fronts; const B = draw();
        // the head alone, fronts only as the game draws it: everything else of the scene that draws is hidden for this one pass
        const inHead = new Set(); head.traverse((o) => inHead.add(o));
        const hidden = []; g.scene.traverse((o) => { if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && !inHead.has(o) && o.visible) { o.visible = false; hidden.push(o); } });
        const bg = g.scene.background; g.scene.background = new T.Color(0x000000);
        const C = draw(); g.scene.background = bg; for (const o of hidden) o.visible = true;
        const solo = new Uint8ClampedArray(W * H * 4);
        for (let i = 0; i < W * H; i++) { const o = i * 4; const y = H - 1 - Math.floor(i / W), x = i % W, t = (y * W + x) * 4; const on = C[o] === 0 && C[o + 1] === 0 && C[o + 2] === 255; solo[t] = solo[t + 1] = solo[t + 2] = on ? 255 : 0; solo[t + 3] = 255; }
        const c2 = document.createElement("canvas"); c2.width = W; c2.height = H; c2.getContext("2d").putImageData(new ImageData(solo, W, H), 0, 0); const soloUrl = c2.toDataURL("image/png");
        meshes.forEach((m, i) => { m.material = was[i]; });
        // the shaded normals (the normal picture and the points' normals as the game's own skin material would use them), in the camera's frame
        const toUrl = (buf) => { const im = new Uint8ClampedArray(W * H * 4); for (let y = 0; y < H; y++) im.set(buf.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4); const cc = document.createElement("canvas"); cc.width = W; cc.height = H; cc.getContext("2d").putImageData(new ImageData(im, W, H), 0, 0); return cc.toDataURL("image/png"); };
        let normalsUrl = null, skinUrl = null, normalInfo = null, twoSided = null, partsUrl = null;
        if (wantNormals) {
          const nm = meshes.map((m, i) => { const o = [].concat(was[i])[0]; const f = new T.MeshNormalMaterial({ side: T.FrontSide }); if (o.normalMap) { f.normalMap = o.normalMap; f.normalScale.copy(o.normalScale); } return f; });
          meshes.forEach((m, i) => { m.material = nm[i]; }); const NB = draw(); for (let i = 0; i < W * H; i++) NB[i * 4 + 3] = 255; normalsUrl = toUrl(NB);
          const wh = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, fog: false }), bk = new T.MeshBasicMaterial({ color: 0x000000, toneMapped: false, fog: false });
          meshes.forEach((m, i) => { m.material = [].concat(was[i])[0].name === "clay_head" ? wh : bk; }); const SB = draw(); for (let i = 0; i < W * H; i++) { const on = SB[i * 4] === 255 && SB[i * 4 + 1] === 255 && SB[i * 4 + 2] === 255; SB[i * 4] = SB[i * 4 + 1] = SB[i * 4 + 2] = on ? 255 : 0; SB[i * 4 + 3] = 255; } skinUrl = toUrl(SB);
          normalInfo = meshes.map((m, i) => { const o = [].concat(was[i])[0]; return { mesh: m.name, material: o.name, normalMap: o.normalMap ? [o.normalMap.image.width, o.normalMap.image.height, o.normalMap.generateMipmaps, o.normalMap.flipY, o.normalMap.channel] : null, normalScale: o.normalScale ? o.normalScale.toArray() : null, map: o.map ? [o.map.image.width, o.map.image.height] : null, tangents: !!m.geometry.attributes.tangent }; });
          { const pm = new T.MeshBasicMaterial({ toneMapped: false, fog: false, side: T.FrontSide }); pm.onBeforeCompile = (s) => { s.vertexShader = "attribute float _part;\nvarying float vPart;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvPart = _part;"); s.fragmentShader = "varying float vPart;\n" + s.fragmentShader.replace(/}\s*$/, "gl_FragColor = vec4(vec3((floor(vPart + 0.5) + 1.0) * 20.0 / 255.0), 1.0); }"); }; pm.customProgramCacheKey = () => "parts";
            const k0 = new T.MeshBasicMaterial({ color: 0x000000, toneMapped: false, fog: false });
            meshes.forEach((m, i) => { m.material = m.geometry.attributes._part ? pm : k0; }); const PB = draw(); for (let i = 0; i < W * H; i++) PB[i * 4 + 3] = 255; partsUrl = toUrl(PB); pm.dispose(); k0.dispose(); }
          meshes.forEach((m, i) => { m.material = was[i]; }); nm.forEach((f) => f.dispose()); wh.dispose(); bk.dispose();
        }
        let wireUrl = null;
        if (wantNormals) {
          // which lines are whose: the head's triangles white, the body's (the skinned meshes on the head's bones) orange, the rest dim blue; hidden lines removed
          const others = []; g.scene.traverse((o) => { if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && !inHead.has(o) && o.visible) others.push(o); });
          const keepM = others.map((o) => o.material); const gone = [];
          const mk = (c, w) => new T.MeshBasicMaterial({ color: c, wireframe: w, toneMapped: false, fog: false, polygonOffset: !w, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
          const fH = mk(0x303030, false), fB = mk(0x3a1c00, false), fO = mk(0x000818, false), wH = mk(0xffffff, true), wB = mk(0xff8000, true), wO = mk(0x2040a0, true);
          const isBody = (o) => o.isSkinnedMesh && o.skeleton && hb && o.skeleton.bones.includes(hb);
          meshes.forEach((m) => { m.material = fH; }); others.forEach((o) => { if (o.isMesh) o.material = isBody(o) ? fB : fO; else { o.visible = false; gone.push(o); } });
          const bg2 = g.scene.background; g.scene.background = new T.Color(0x000000);
          R.setRenderTarget(rt); R.clear(); R.render(g.scene, g.camera);
          const ac = R.autoClear; R.autoClear = false; g.scene.background = null;
          meshes.forEach((m) => { m.material = wH; }); others.forEach((o) => { if (o.isMesh) o.material = isBody(o) ? wB : wO; });
          R.render(g.scene, g.camera); R.autoClear = ac; R.setRenderTarget(null); g.scene.background = bg2;
          const WB = px(); for (let i = 0; i < W * H; i++) WB[i * 4 + 3] = 255; wireUrl = toUrl(WB);
          meshes.forEach((m, i) => { m.material = was[i]; }); others.forEach((o, i) => { o.material = keepM[i]; }); for (const o of gone) o.visible = true;
          for (const f of [fH, fB, fO, wH, wB, wO]) f.dispose();
        }
        if (twoAt) {
          // the lit picture at one pixel and its 8 neighbours, the materials as the file has them and then two-sided
          const at = () => { const b = draw(); const o = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const q = ((H - 1 - (twoAt[1] + dy)) * W + twoAt[0] + dx) * 4; o.push([b[q], b[q + 1], b[q + 2]]); } return { o, b }; };
          const one = at(); const keepSide = meshes.map((m) => [].concat(m.material).map((x) => x.side));
          meshes.forEach((m) => [].concat(m.material).forEach((x) => { x.side = T.DoubleSide; x.needsUpdate = true; })); const two = at();
          meshes.forEach((m, i) => [].concat(m.material).forEach((x, k) => { x.side = keepSide[i][k]; x.needsUpdate = true; }));
          let differ = 0; const where = []; for (let i = 0; i < W * H; i++) { const q = i * 4; if (one.b[q] !== two.b[q] || one.b[q + 1] !== two.b[q + 1] || one.b[q + 2] !== two.b[q + 2]) { differ++; if (where.length < 40) where.push([i % W, H - 1 - Math.floor(i / W), [one.b[q], one.b[q + 1], one.b[q + 2]], [two.b[q], two.b[q + 1], two.b[q + 2]]]); } }
          twoSided = { at: twoAt, oneSided9: one.o, twoSided9: two.o, pixelsOfTheFrameThatDiffer: differ, where };
        }
        // the lit picture as the game's materials draw it at this face (straight to the canvas)
        R.render(g.scene, g.camera); const lit = R.domElement.toDataURL("image/png");
        const ties = []; let headPx = 0, back = 0, through = 0; const by = {}; const names = meshes.map((m) => m.name + "/" + [].concat(was[meshes.indexOf(m)]).map((x) => x.name).join("+")); const box = [W, H, -1, -1]; const mask = new Uint8ClampedArray(W * H * 4);
        for (let i = 0; i < W * H; i++) {
          const o = i * 4; const isHead = (A[o] === 0 && A[o + 1] === 255 && A[o + 2] === 0) || (A[o] === 255 && A[o + 1] === 0 && A[o + 2] > 0 && A[o + 2] % 20 === 0 && A[o + 2] <= 20 * meshes.length);
          const y = H - 1 - Math.floor(i / W), x = i % W, t = (y * W + x) * 4;
          mask[t + 3] = 255;
          if (!isHead) { mask[t] = mask[t + 1] = mask[t + 2] = 40; continue; }
          headPx++;
          const isBack = A[o] === 255;
          const frontBehind = B[o] === 0 && B[o + 1] === 0 && B[o + 2] === 255;
          if (isBack) { back++; if (!frontBehind) through++; const n = names[Math.round(A[o + 2] / 20) - 1] ?? "?"; by[n] = by[n] || [0, 0]; by[n][0]++; if (!frontBehind) by[n][1]++; if (x < box[0]) box[0] = x; if (y < box[1]) box[1] = y; if (x > box[2]) box[2] = x; if (y > box[3]) box[3] = y; }
          if (A2[o] === 255) { back2++; if (!frontBehind) through2++; const nb9 = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const q = ((H - 1 - (y + dy)) * W + x + dx) * 4; nb9.push([A2[q], A2[q + 1], A2[q + 2], C[q + 2]]); } ties.push({ x, y, mesh: names[Math.round(A2[o + 2] / 20) - 1], frontBehind, headAlone: [C[o], C[o + 1], C[o + 2]], nb9 }); }
          mask[t] = isBack ? 255 : 0; mask[t + 1] = isBack ? (frontBehind ? 255 : 0) : 150; mask[t + 2] = 0;
        }
        // which triangle: a ray through each such pixel's middle, both sides counted, the three nearest hits
        const rc = new T.Raycaster();
        for (const t of ties) { rc.setFromCamera(new T.Vector2((t.x + 0.5) / W * 2 - 1, 1 - (t.y + 0.5) / H * 2), g.camera); const hits = [];
          meshes.forEach((m, i) => { const keep = m.material; m.material = facings[i]; for (const h of rc.intersectObject(m, false)) hits.push({ mesh: names[i], d: +h.distance.toFixed(6), tri: h.faceIndex, abc: [h.face.a, h.face.b, h.face.c], facesCamera: h.face.normal.clone().transformDirection(m.matrixWorld).dot(rc.ray.direction) < 0, at: h.point.toArray().map((v) => +v.toFixed(5)), local: m.worldToLocal(h.point.clone()).toArray().map((v) => +v.toFixed(5)) }); m.material = keep; });
          hits.sort((p, q) => p.d - q.d); t.hits = hits.slice(0, 4); }
        const c = document.createElement("canvas"); c.width = W; c.height = H; c.getContext("2d").putImageData(new ImageData(mask, W, H), 0, 0);
        const maskUrl = c.toDataURL("image/png");
        // put back
        for (const [o, m0] of flats) o.material = m0; for (const o of lightsOff) o.visible = true;
        for (const [x, r0, c0, s0] of mattes) { x.roughness = r0; if (c0 !== undefined) x.clearcoat = c0; if (s0 !== undefined) x.specularIntensity = s0; x.needsUpdate = true; }
        meshes.forEach((m, i) => { if (keptInfl[i]) for (let k = 0; k < keptInfl[i].length; k++) m.morphTargetInfluences[k] = keptInfl[i][k]; }); if (pick && keptPick) pick.position.copy(keptPick);
        [hb, nb].forEach((b, i) => { if (b && kept[i]) b.quaternion.copy(kept[i]); }); balls.forEach((b, i) => { if (b && keptBalls[i]) b.quaternion.copy(keptBalls[i]); }); g.scene.updateMatrixWorld(true); rt.dispose(); facings.forEach((f) => f.dispose()); facings2.forEach((f) => f.dispose()); fronts.dispose();
        const probe = (probeAt || []).map(([x, y]) => { const o = ((H - 1 - y) * W + x) * 4; return { x, y, facing: [A[o], A[o + 1], A[o + 2]], facingBackPushed: [A2[o], A2[o + 1], A2[o + 2]], frontsOnlyInScene: [B[o], B[o + 1], B[o + 2]], frontsOnlyHeadAlone: [C[o], C[o + 1], C[o + 2]] }; });
        hid.forEach((o) => { o.visible = true; });
        return { pickRode, turnedDeg, fromRest, wireUrl, partsUrl, normalsUrl, skinUrl, normalInfo, twoSided, ties, probe, headPx, back, through, back2, through2, near: g.camera.near, far: g.camera.far, by, box: back ? box : null, meshes: meshes.length, sides: sides.flat(), bones: [hb ? hb.name : null, nb ? nb.name : null], lit, maskUrl, soloUrl };
      }, { layRide, pickRest0: pickRest(tier), face, aimHead: o && o.follows ? o.follows : null, rest: fileRest(tier), litOnly: !!a.flag("litonly"), wantNormals: !!a.flag("normals"), twoAt: a.flag("twosided") ? a.flag("twosided").split(",").map(Number) : null, PUSH: a.flag("push", "1e-6"), W: o ? W : TW, H: o ? H : TH, probeAt: a.flag("probe") ? a.flag("probe").split(";").map((t) => t.split(",").map(Number)) : [] });
      const stem = `${tier}.${fname}.${pn}`;
      if (r.litOnly) { writeFileSync(`${out}/${stem}.lit.png`, pngOf(r.lit)); if (r.probeUrl) { writeFileSync(`${out}/${stem}.probe.png`, pngOf(r.probeUrl)); console.log("probe: named " + r.probeNamed); } if (r.ownUrl) writeFileSync(`${out}/${stem}.own.png`, pngOf(r.ownUrl)); if (r.depthUrl) writeFileSync(`${out}/${stem}.depth.png`, pngOf(r.depthUrl)); if (r.dump) writeFileSync(`${out}/${stem}.dump.json`, JSON.stringify(r.dump)); const row = { theToothpicksRide: { asked: rideFlag, thePageNamesVinceInOwnThing: ownNamed, laid: !!r.pickRode, movedFromItsRestMm: r.pickRode }, gameTurn: r.gameTurn, ballsMiddlesAtPxLeftThenRight: r.ballsAtPx || null, hide: face.hide || null, litOnly: true, eyesMatte: !!face.eyesMatte, eyesFlat: !!face.eyesFlat, tier, face: fname, place: pn, placeM: place, aimM: aim.map((x) => +x.toFixed(4)), fovDeg: +fov.toFixed(2), meshes: r.meshes, sides: r.sides, bones: r.bones, turnedDeg: r.turnedDeg, eyesAtRest: !!face.eyesAtRest, ballsFromTheFilesRestDegAsTheGameHeldThem: r.fromRest }; rows.push(row); console.log(JSON.stringify(row)); continue; }
      writeFileSync(`${out}/${stem}.lit.png`, pngOf(r.lit)); writeFileSync(`${out}/${stem}.mask.png`, pngOf(r.maskUrl)); writeFileSync(`${out}/${stem}.solo.png`, pngOf(r.soloUrl));
      if (r.normalsUrl) { writeFileSync(`${out}/${stem}.normals.png`, pngOf(r.normalsUrl)); writeFileSync(`${out}/${stem}.skin.png`, pngOf(r.skinUrl)); if (r.partsUrl) writeFileSync(`${out}/${stem}.parts.png`, pngOf(r.partsUrl)); } if (r.wireUrl) writeFileSync(`${out}/${stem}.wire.png`, pngOf(r.wireUrl));
      const row = { theToothpicksRide: { asked: rideFlag, thePageNamesVinceInOwnThing: ownNamed, laid: !!r.pickRode, movedFromItsRestMm: r.pickRode }, eyesMatte: !!face.eyesMatte, eyesFlat: !!face.eyesFlat, normalInfo: r.normalInfo, twoSided: r.twoSided, ties: r.ties, probe: r.probe, tier, face: fname, place: pn, placeM: place, aimM: aim.map((x) => +x.toFixed(4)), fovDeg: +fov.toFixed(2), headPixels: r.headPx, mmPerPixel: +(2 * HALF * 1000 / TW).toFixed(3), backFirst: r.back, nothingOfTheHeadBehind: r.through, backFirstWhenATieGoesToTheFront: r.back2, ofThoseNothingBehind: r.through2, cameraNearFar: [r.near, r.far], byMesh: r.by, boxOfBacks: r.box, meshes: r.meshes, sides: r.sides, bones: r.bones };
      row.turnedDeg = r.turnedDeg; row.eyesAtRest = !!face.eyesAtRest; row.ballsFromTheFilesRestDegAsTheGameHeldThem = r.fromRest;
      rows.push(row); console.log(JSON.stringify(row));
    }
  }
} finally { await closeAll(); }
writeFileSync(`${out}/${tier}${one ? "." + one.name : ""}${a.flag("only") ? ".part" : ""}.rows.json`, JSON.stringify(rows, null, 1));
