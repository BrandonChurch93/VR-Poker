// neck_probe_root_named_at_every_place.mjs (second builder, B5910, Dec 10): a COPY of neck_probe.mjs with ONE change: the line that names the scene's root on
// window is laid after EVERY "while (rootObj.parent) rootObj = rootObj.parent;" of the page's src/world/lights.ts (replaceAll), not after the
// first alone. On the joined tip bfa3d3fa the first such place stands in holdTopMaps, called only while a top light casts; on the rough
// page it never runs and the older tool stops with "Cannot read properties of undefined (reading 'getObjectByName')". Nothing else is changed;
// the record names this copy as its tool where it named the older one. The row's own tool stays as it is.
// B1374 (2): the neck from the seat, in the game's own page, at rest, at the laugh's frames and at the head's turns.
//
//   node pipeline/heads/donnie/tripo/second_builder/neck_probe_root_named_at_every_place.mjs --root . --tier rough --head HEAD.glb --out DIR
//        [--body TRIAL_BODY.glb] [--stills rest,laugh,you,sal,you+laugh] [--faces JSON] [--dumps] [--dumps-of-stills-only] [--dumps-without-stills] [--flat] [--port N]
//        [--place 0,1.25,0.898] [--aim 0.827,1.205,0.0] [--fov 17]
//
// The page is the game's own (?mode=capture&tier=..&preset=hand.before-draw, the take of the config's seed, frame 33, as
// seat_probe.mjs opens it). --head answers the page's request for the head file; --body, when given, answers the page's
// request for donnie-body.<tier>.glb with a TRIAL copy (neck_trial.py writes it outside the repo). Nothing in the repo is
// written and the men's body files are only read.
//
// POSES. A pose is: the bones' turns, a look laid on top of them, and a face.
//   rest, laugh   the page's own frame 33, untouched; the face at rest or the laugh's peak (as the first cell was drawn).
//   you, sal, cards   the page's frame 33 with the look replaced: neck and head go back to the body file's rest turns and
//                 the look is laid on as src/faces/body.ts applyBody lays it (yaw, pitch in the man's axes, the neck taking
//                 faces.live.neckShare), the chest then turned by the shoulders' yaw as built/man.ts yawOnTop does. The
//                 numbers of the three looks are given with --looks; they are read from the game's own night with
//                 src/capture/testing/looktick.ts (the record says which).
//   L<clip>.<step>.<look>   a frame of the body's laugh: every bone the clip donnie.action.laugh.<clip> writes takes the
//                 clip's key of that step (the clips step, they do not glide), neck and head the file's rest turns, then
//                 the look on top, the face at the laugh's peak. These are dumped, not drawn.
// What a pose here does NOT carry that the game lays on: the breath's rise of the chest and the eased start of a look.
//
// --dumps writes, for every pose, where each point of the head and of the body near it stands in the room (float32, mm),
// with the triangles once in dump.meta.json. neck_count.py reads them and counts; nothing is counted here.
// Each still's record holds the lights the scene holds (kind, strength, colour, place), read from the scene itself.
// A still is the page's own picture (the canvas as the page draws it); the pose is put on the bones inside the page's own
// draw, just before the room's matrices are made, so shadows and the head's mount follow it.
import { spawn, execSync } from "node:child_process";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const flag = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; };
const root = path.resolve(flag("root", "."));
const tier = flag("tier", "rough");
const out = path.resolve(flag("out", "/tmp/neck_probe"));
const three = (t) => t.split(",").map(Number);
const place = three(flag("place", "0,1.25,0.898"));
const aim = three(flag("aim", "0.827,1.205,0.0"));
const fov = Number(flag("fov", "17"));
const file = path.resolve(flag("head", ""));
const trial = flag("body", "") ? path.resolve(flag("body", "")) : null;
const stills = flag("stills", "rest,laugh,you,sal").split(",").filter(Boolean);
const dumps = process.argv.includes("--dumps");
const flat = process.argv.includes("--flat");                 // B1484 (2): the head's draws take a material with no light in it (the colour picture times the points' colour, nothing else)
const stillsOnly = process.argv.includes("--dumps-of-stills-only");
const noStills = process.argv.includes("--dumps-without-stills");   // every named pose is dumped and none is drawn but the first rest (a film still is slow; the count needs only the dumps)
const near = Number(flag("near", "0.3"));
// yaw to his left, pitch down, shoulders' yaw, degrees
const looks = JSON.parse(flag("looks", '{"you":[24.39,2.66,5.7],"sal":[-20.64,0.6,0],"cards":[0,28,0]}'));
const LAUGH = { jawOpen: 0.5, mouthSmileLeft: 1, mouthSmileRight: 1, mouthLowerDownLeft: 1, mouthLowerDownRight: 1, cheekSquintLeft: 0.75, cheekSquintRight: 0.75 };
const faces = { rest: {}, laugh: LAUGH, ...JSON.parse(flag("faces", "{}")) };   // --faces JSON: more named faces a still may ask for
fs.mkdirSync(out, { recursive: true });
const sha = (f) => createHash("sha256").update(fs.readFileSync(f)).digest("hex");
const git = (c) => execSync(`git ${c}`, { cwd: root }).toString().trim();
const commit = git("rev-parse HEAD");
const changes = git("status --porcelain").split("\n").filter(Boolean).length;
const config = JSON.parse(fs.readFileSync(path.join(root, "config/showcase.json"), "utf8"));
const seed = config.seed; const neckShare = config.faces.live.neckShare;
const bodyFile = path.join(root, `public/assets/men/donnie-body.${tier}.glb`);

// the body file's clips and rest turns (read only)
const glb = (() => { const b = fs.readFileSync(bodyFile); const jl = b.readUInt32LE(12); return { J: JSON.parse(b.subarray(20, 20 + jl).toString("utf8")), bin: b.subarray(20 + jl + 8) }; })();
const floats = (i) => { const a = glb.J.accessors[i]; const v = glb.J.bufferViews[a.bufferView]; if (a.componentType !== 5126 || v.byteStride) throw new Error("accessor " + i + " is not plain float32"); const n = { SCALAR: 1, VEC3: 3, VEC4: 4 }[a.type]; const off = (v.byteOffset || 0) + (a.byteOffset || 0); const o = new Array(a.count * n); for (let k = 0; k < o.length; k++) o[k] = glb.bin.readFloatLE(off + 4 * k); return o; };
const restTurn = (name) => { const n = glb.J.nodes.find((q) => q.name === name); if (!n) throw new Error("the body file holds no node " + name); return n.rotation || [0, 0, 0, 1]; };
const clips = {};
for (const a of glb.J.animations) {
  const m = /^donnie\.action\.laugh\.(\d+)$/.exec(a.name); if (!m) continue;
  const steps = glb.J.accessors[a.samplers[0].input].count; const frames = Array.from({ length: steps }, () => ({}));
  for (const c of a.channels) {
    if (c.target.path !== "rotation") throw new Error(a.name + " writes " + c.target.path);
    const s = a.samplers[c.sampler]; if (s.interpolation !== "STEP") throw new Error(a.name + " does not step"); const q = floats(s.output); const name = glb.J.nodes[c.target.node].name;
    for (let k = 0; k < steps; k++) frames[k][name] = q.slice(4 * k, 4 * k + 4);
  }
  clips[m[1]] = frames;
}
const rest = { neck: restTurn("neck"), head: restTurn("head") };

const { chromium } = createRequire(path.join(root, "package.json"))("playwright");
const VITE = Number(flag("port", String(4401 + (tier === "film" ? 0 : 2))));
const srv = spawn("npx", ["vite", "--port", String(VITE), "--strictPort", "--bypass-lock"], { cwd: root, stdio: "ignore", detached: true });
const stop = () => { try { process.kill(-srv.pid); } catch { /* gone */ } };
for (let i = 0; i < 60; i++) { try { await fetch(`http://127.0.0.1:${VITE}/`); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
try {
  const ctx = await browser.newContext({ viewport: { width: 960, height: 960 } });
  const page = await ctx.newPage();
  const errors = []; page.on("pageerror", (e) => errors.push(String(e).slice(0, 300)));
  await page.route("**/src/world/lights.ts*", async (route) => {
    const resp = await route.fetch();
    const body = (await resp.text()).replaceAll("while (rootObj.parent) rootObj = rootObj.parent;", "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;");
    if (!body.includes("__WORLD_ROOT")) throw new Error("src/world/lights.ts has no place for the hook");
    await route.fulfill({ response: resp, body });
  });
  let served = 0, servedBody = 0;
  await page.route(`**/assets/men/donnie-head.${tier}.glb*`, (route) => { served++; return route.fulfill({ status: 200, contentType: "model/gltf-binary", body: fs.readFileSync(file) }); });
  if (trial) await page.route(`**/assets/men/donnie-body.${tier}.glb*`, (route) => { servedBody++; return route.fulfill({ status: 200, contentType: "model/gltf-binary", body: fs.readFileSync(trial) }); });
  await page.goto(`http://127.0.0.1:${VITE}/?mode=capture&tier=${tier}&preset=hand.before-draw`, { waitUntil: "domcontentloaded", timeout: 300000 });
  await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 600000 });
  await page.evaluate(() => window.vrPoker.ready);
  await page.evaluate(async ({ seed }) => { const t = await window.vrPoker.makeTake({ preset: "hand.before-draw", seed }); await window.vrPoker.loadTake(t.text); window.vrPoker.still("room.v1", 33); }, { seed });
  await page.evaluate(({ place, aim, fov }) => window.vrPoker.setCamera(place, aim, fov), { place, aim, fov });
  if (!served) throw new Error(`the page did not ask for donnie-head.${tier}.glb`);
  if (trial && !servedBody) throw new Error(`the page did not ask for donnie-body.${tier}.glb`);

  // the page's side: finds the man, puts a pose on, reads points
  const found = await page.evaluate(({ neckShare, near }) => {
    const T = window.__THREE_REF; const W = window.__WORLD_ROOT;
    const mount = W.getObjectByName("donnie_head_mount"); if (!mount) throw new Error("no donnie_head_mount");
    let man = mount; while (man.parent && man.name !== "donnie.built") man = man.parent; if (man.name !== "donnie.built") throw new Error("no donnie.built above the mount");
    const bone = (n) => { const o = man.getObjectByName(n); if (!o) throw new Error("no bone " + n); return o; };
    const neck = bone("neck"), head = bone("head"), chest = bone("chest");
    const headDraws = []; mount.traverse((o) => { if (o.isMesh && o.visible) headDraws.push(o); });
    const bodyDraws = []; man.traverse((o) => { if (o.isSkinnedMesh && o.visible && !headDraws.includes(o)) bodyDraws.push(o); });
    const q = () => new T.Quaternion(); const m = q(), back = q(), turn = q(), part = q(), now = q(), want = q(), wantHead = q(), par = q(), none = q(); const e = new T.Euler(0, 0, 0, "YXZ"); const UP = new T.Vector3(0, 1, 0);
    const setWorld = (b, w) => { if (b.parent) b.parent.getWorldQuaternion(par); else par.identity(); b.quaternion.copy(par.invert()).multiply(w); b.updateMatrixWorld(true); };
    const NP = window.__NP = { hold: null };
    // keys: bone name -> its own turn [x, y, z, w]; look: [yaw to his left, pitch down, shoulders' yaw] in degrees, or null for none
    NP.put = (keys, look) => {
      for (const [n, v] of Object.entries(keys)) man.getObjectByName(n).quaternion.set(v[0], v[1], v[2], v[3]);
      man.updateMatrixWorld(true);
      if (look) {
        const r = Math.PI / 180;
        man.updateWorldMatrix(true, true); man.getWorldQuaternion(m); back.copy(m).invert();
        turn.setFromEuler(e.set(look[1] * r, look[0] * r, 0, "YXZ"));
        head.getWorldQuaternion(now); wantHead.copy(m).multiply(turn).multiply(back).multiply(now);
        part.copy(none).slerp(turn, neckShare);
        neck.getWorldQuaternion(now); want.copy(m).multiply(part).multiply(back).multiply(now);
        setWorld(neck, want); setWorld(head, wantHead);
        turn.setFromAxisAngle(UP, look[2] * r); chest.getWorldQuaternion(now); want.copy(m).multiply(turn).multiply(back).multiply(now);
        if (chest.parent) chest.parent.getWorldQuaternion(par); else par.identity(); chest.quaternion.copy(par.invert()).multiply(want);
        man.updateMatrixWorld(true);
      }
    };
    const real = W.updateMatrixWorld;
    W.updateMatrixWorld = function (force) { if (NP.hold) NP.put(NP.hold.keys, NP.hold.look); return real.call(this, force); };
    NP.bones = () => { const o = {}; const seen = new Set(); for (const d of bodyDraws) for (const b of d.skeleton.bones) if (!seen.has(b)) { seen.add(b); o[b.name] = b.quaternion.toArray(); } return o; };
    // what the page's own look is at this frame: the head's turn now against the head at the file's rest turns, in the man's axes
    NP.lookNow = (restNeck, restHead) => {
      const kn = neck.quaternion.clone(), kh = head.quaternion.clone(); man.updateMatrixWorld(true); const a = head.getWorldQuaternion(q());
      neck.quaternion.fromArray(restNeck); head.quaternion.fromArray(restHead); man.updateMatrixWorld(true); const b = head.getWorldQuaternion(q());
      neck.quaternion.copy(kn); head.quaternion.copy(kh); man.updateMatrixWorld(true);
      man.getWorldQuaternion(m); const d = m.clone().invert().multiply(a).multiply(b.invert()).multiply(m); const eu = new T.Euler().setFromQuaternion(d, "YXZ");
      return [eu.y * 180 / Math.PI, eu.x * 180 / Math.PI, eu.z * 180 / Math.PI];
    };
    NP.face = (shapes) => { for (const d of headDraws) if (d.morphTargetDictionary) for (const [k, i] of Object.entries(d.morphTargetDictionary)) d.morphTargetInfluences[i] = shapes[k] ?? 0; };
    // the points read: every point of the head's draws; of the body's, those within `near` of the mount now
    const v = new T.Vector3(); const mp = mount.getWorldPosition(new T.Vector3());
    for (const d of bodyDraws) d.skeleton.update();
    const draws = headDraws.concat(bodyDraws); const nHead = headDraws.length;
    const sel = draws.map((d, di) => {
      const pos = d.geometry.attributes.position; const keep = new Int32Array(pos.count).fill(-1); const rows = [];
      for (let i = 0; i < pos.count; i++) { if (di >= nHead) { d.getVertexPosition(i, v); v.applyMatrix4(d.matrixWorld); if (v.distanceTo(mp) >= near) continue; } keep[i] = rows.length; rows.push(i); }
      const ix = d.geometry.index; const nT = (ix ? ix.count : pos.count) / 3; const tris = [];
      for (let t = 0; t < nT; t++) { const a = ix ? ix.getX(3 * t) : 3 * t, b = ix ? ix.getX(3 * t + 1) : 3 * t + 1, c = ix ? ix.getX(3 * t + 2) : 3 * t + 2; if (keep[a] >= 0 && keep[b] >= 0 && keep[c] >= 0) tris.push(t, keep[a], keep[b], keep[c]); }
      const restMm = di < nHead ? rows.map((i) => [+(pos.getX(i) * 1000).toFixed(3), +(pos.getY(i) * 1000).toFixed(3), +(pos.getZ(i) * 1000).toFixed(3)]) : null;
      return { name: d.name, head: di < nHead, material: Array.isArray(d.material) ? d.material.map((x) => x.name).join("+") : d.material.name, side: Array.isArray(d.material) ? d.material[0].side : d.material.side, pointsInTheDraw: pos.count, trianglesInTheDraw: nT, trianglesDrawnInThePicture: [d.geometry.drawRange.start / 3, Number.isFinite(d.geometry.drawRange.count) ? (d.geometry.drawRange.start + d.geometry.drawRange.count) / 3 : nT], pointRows: rows, trianglesRowAndCorners: tris, restMmInTheDrawsOwnFrame: restMm };
    });
    NP.dump = () => {
      man.updateMatrixWorld(true); for (const d of bodyDraws) d.skeleton.update();
      let n = 0; for (const s of sel) n += s.pointRows.length; const f = new Float32Array(3 * n); let k = 0;
      draws.forEach((d, di) => { for (const i of sel[di].pointRows) { d.getVertexPosition(i, v); v.applyMatrix4(d.matrixWorld); f[k++] = v.x * 1000; f[k++] = v.y * 1000; f[k++] = v.z * 1000; } });
      const u = new Uint8Array(f.buffer); let s = ""; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s);
    };
    const cv = document.querySelector("canvas");
    return { W: cv.width, H: cv.height, sel, bodyDraws: bodyDraws.map((d) => d.name), headDraws: headDraws.map((d) => d.name) };
  }, { neckShare, near });

  const still = async (name, shapes, hold) => page.evaluate(({ shapes, hold }) => {
    const W = window.__WORLD_ROOT; const mount = W.getObjectByName("donnie_head_mount"); const meshes = []; mount.traverse((o) => { if (o.isMesh && o.visible) meshes.push(o); });
    window.__NP.face(shapes); const real = meshes.map((m) => m.morphTargetInfluences);
    meshes.forEach((m) => { if (m.morphTargetInfluences) m.morphTargetInfluences = new Proxy(m.morphTargetInfluences, { set: () => true }); });
    window.__NP.hold = hold; const url = window.vrPoker.still("eyes", 33); window.__NP.hold = null;
    meshes.forEach((m, i) => { m.morphTargetInfluences = real[i]; });
    return url;
  }, { shapes, hold });

  const flatDraws = flat ? await page.evaluate(() => {
    const T = window.__THREE_REF; const mount = window.__WORLD_ROOT.getObjectByName("donnie_head_mount"); const rows = [];
    mount.traverse((o) => { if (!o.isMesh) return; const m = o.material; rows.push({ draw: o.name, was: m.type + " " + m.name, picture: !!m.map, pointsColour: !!m.vertexColors, colour: m.color ? "#" + m.color.getHexString() : null });
      const b = new T.MeshBasicMaterial({ map: m.map || null, vertexColors: !!m.vertexColors, side: m.side }); if (m.color) b.color.copy(m.color); b.name = m.name + ".flat"; o.material = b; });
    return rows;
  }) : null;
  // the page's own frame 33: drawn once, its bones read
  await still("rest", {}, null);
  const pageBones = await page.evaluate(() => window.__NP.bones());
  const pageLook = await page.evaluate(({ rest }) => window.__NP.lookNow(rest.neck, rest.head), { rest });
  const frame33 = { ...pageBones, neck: rest.neck, head: rest.head };   // the page's frame 33 with neck and head back at the file's rest turns
  const poses = [];
  for (const n of stills) {
    const [a, b] = n.split("+");                                          // LOOK+FACE: a look with a named face on it (B1702 (4))
    if (!b && a in faces) poses.push({ name: n, still: true, shapes: faces[a], hold: null });
    else { if (!(a in looks) || (b && !(b in faces))) throw new Error(`no such look or face: ${n}`); poses.push({ name: n, still: true, shapes: b ? faces[b] : {}, hold: { keys: frame33, look: looks[a] } }); }
  }
  if (noStills) for (const p of poses) { p.still = false; p.say = p.hold ? "the page's frame 33, neck and head from the file's rest turns; put on the bones, not drawn" : "the page's own at frame 33; put on the bones, not drawn"; if (!p.hold) p.hold = { keys: pageBones, look: null }; }   // put, not drawn: the page's own bones of frame 33, or frame33 with the look
  if (dumps && !stillsOnly) {
    for (const [c, frames] of Object.entries(clips)) frames.forEach((keys, k) => {
      for (const [ln, look] of [["none", [0, 0, 0]], ...Object.entries(looks), ["nod-down", [1.5, 3.5, 0]], ["nod-up", [-1.5, -3.5, 0]]]) poses.push({ name: `L${c}.${String(k).padStart(2, "0")}.${ln}`, still: false, shapes: LAUGH, hold: { keys: { ...keys, neck: rest.neck, head: rest.head }, look } });
    });
  }
  const listed = [];
  const base = `${out}/${path.basename(file, ".glb")}${trial ? ".trial-body" : ""}`;
  if (dumps) fs.mkdirSync(`${out}/dump.${tier}`, { recursive: true });
  for (const p of poses) {
    if (p.still) { const url = await still(p.name, p.shapes, p.hold); fs.writeFileSync(`${base}.${p.name}.png`, Buffer.from(url.split(",")[1], "base64")); }
    if (dumps) {
      const b64 = await page.evaluate(({ p }) => { if (!p.still) { window.__NP.put(p.hold.keys, p.hold.look); window.__NP.face(p.shapes); } else window.__NP.face(p.shapes); return window.__NP.dump(); }, { p });
      fs.writeFileSync(`${out}/dump.${tier}/${p.name}.f32`, Buffer.from(b64, "base64"));
    }
    listed.push({ name: p.name, drawn: p.still, look: p.hold && p.hold.look ? p.hold.look : "the page's own at frame 33", bones: p.say ? p.say : p.hold ? (p.still ? "the page's frame 33, neck and head from the file's rest turns" : "the laugh clip's key of that step, neck and head from the file's rest turns") : "the page's own at frame 33", face: p.shapes });
  }
  const lights = await page.evaluate(() => {
    const rows = []; const root = window.__WORLD_ROOT; const T = window.__THREE_REF; root.updateMatrixWorld(true);
    root.traverse((o) => { if (o.isLight) { const p = o.getWorldPosition(new T.Vector3()); rows.push({ kind: o.type, name: o.name, strength: +o.intensity.toFixed(4), colour: "#" + o.color.getHexString(), placeM: p.toArray().map((v) => +v.toFixed(3)), castsShadow: !!o.castShadow, seen: o.visible }); } });
    return rows;
  });
  const record = {
    tool: "pipeline/heads/donnie/tripo/second_builder/neck_probe_root_named_at_every_place.mjs", checkout: { commit, parents: git("log -1 --format=%P").split(" "), filesThatDifferFromTheCommit: changes },
    page: `?mode=capture&tier=${tier}&preset=hand.before-draw, take of seed ${seed}, frame 33, view eyes`, tier, px: [found.W, found.H],
    camera: { placeM: place, aimM: aim, fovDeg: fov }, lookJsonSha256: sha(path.join(root, "config/look.json")),
    head: { file, sha256: sha(file), bytes: fs.statSync(file).size, timesAsked: served },
    body: trial ? { file: trial, sha256: sha(trial), is: "a TRIAL copy answered to the page's request for the body file; the men's file is not written", timesAsked: servedBody, theMensFile: { file: bodyFile, sha256: sha(bodyFile) } } : { file: bodyFile, sha256: sha(bodyFile), is: "the men's own file as the page asks for it" },
    neckShare, looksDeg: { is: "yaw to his left, pitch down, shoulders' yaw", ...looks }, thePagesOwnLookAtFrame33Deg: { is: "yaw to his left, pitch down, roll: the head now against the head at the file's rest turns, in the man's axes", value: pageLook.map((x) => +x.toFixed(2)) },
    laughClips: Object.fromEntries(Object.entries(clips).map(([c, f]) => [`donnie.action.laugh.${c}`, { steps: f.length, bonesWritten: Object.keys(f[0]).length }])),
    notCarried: "the breath's rise of the chest and the eased start of a look are not laid on a pose made here",
    draws: found.sel.map((s) => ({ name: s.name, head: s.head, material: s.material, side: s.side, pointsInTheDraw: s.pointsInTheDraw, trianglesInTheDraw: s.trianglesInTheDraw, trianglesDrawnInThePicture: s.trianglesDrawnInThePicture, pointsRead: s.pointRows.length })),
    flat: flat ? { is: "NOT THE GAME'S LIGHT: each draw of the head is drawn by a MeshBasicMaterial holding the same colour picture, the points' colour and the same sides; no light, no normal and no shader of the game acts on the head; the page's own tone curve stays", draws: flatDraws } : null,
    poses: listed, lights, pageErrors: errors,
  };
  for (const p of poses) if (p.still) fs.writeFileSync(`${base}.${p.name}.png.record.json`, JSON.stringify({ ...record, poses: undefined, pose: listed.find((q) => q.name === p.name), face: { name: p.name, shapes: p.shapes }, lights }, null, 1));
  if (dumps) fs.writeFileSync(`${out}/dump.${tier}/dump.meta.json`, JSON.stringify({ ...record, is: "each <pose>.f32: float32 x, y, z in the room's frame in mm, for the draws in order, each draw's pointRows in order", sel: found.sel }));
  console.log(JSON.stringify({ tier, commit: commit.slice(0, 8), changes, trial: !!trial, poses: poses.length, stills: poses.filter((p) => p.still).length, pageLook: record.thePagesOwnLookAtFrame33Deg.value, draws: record.draws.map((d) => `${d.name}:${d.pointsRead}/${d.pointsInTheDraw}:side${d.side}`), errors: errors.length }));
} finally { await browser.close(); stop(); }
