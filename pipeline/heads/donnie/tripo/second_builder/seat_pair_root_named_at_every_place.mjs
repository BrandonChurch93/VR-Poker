#!/usr/bin/env node
// seat_pair_root_named_at_every_place.mjs (second builder, B5910, Dec 10): a COPY of seat_pair.mjs with ONE change: the line that names the scene's root on
// window is laid after EVERY "while (rootObj.parent) rootObj = rootObj.parent;" of the page's src/world/lights.ts (replaceAll), not after the
// first alone. On the joined tip bfa3d3fa the first such place stands in holdTopMaps, called only while a top light casts; on the rough
// page it never runs and the older tool stops with "Cannot read properties of undefined (reading 'getObjectByName')". Nothing else is changed;
// the record names this copy as its tool where it named the older one. The row's own tool stays as it is.
// seat_pair.mjs: Donnie's head in the game's own room and light, from the seat at 3x, for head files that are NOT the checkout's own
// (pipeline/heads/donnie/tripo; a measuring tool, it changes no file of the checkout it draws in).
//
//   node pipeline/heads/donnie/tripo/second_builder/seat_pair_root_named_at_every_place.mjs --root CHECKOUT --tier film|rough --heads before=a.glb,after=b.glb [--his /tmp/copy.glb]
//        [--his-cut cut.json] --faces '{"rest":{},"blink":{"eyeBlinkLeft":1,"eyeBlinkRight":1}}' --out DIR [--px 960] [--place x,y,z] [--aim x,y,z] [--fov 17]
//        [--format W,H] [--no-eye-point] [--eyes-at-rest] [--page-eye-look] [--balls-down DEG] [--also-without-balls] [--mark-backs MATERIAL]
//
// The page is the checkout's own (vite, ?mode=capture&tier=T&preset=hand.before-draw, the take of the config's seed, frame 33). For each head
// of --heads the page's own request for /assets/men/donnie-head.T.glb is answered with that file's bytes, so the game's own loader, materials
// and light stand it on his body. Then the camera is set (the seat, 3x: fov 17 degrees) and for each face of --faces the shapes named are set
// on every draw under donnie_head_mount (what the game writes there while it draws is dropped) and the game's finished picture is kept.
// --his: a /tmp copy of Brandon's untouched file stood in the mount with the built head's draws hidden, casting and taking shadows, one picture
// at rest. With --his-cut cut.json it stands by the numbers the tiers were made by (the file's units to mm, levelled, the irises' fronts at
// z +6 mm of the head's frame, under the head file's own root step), so it stands where the tiers stand. Without, by the light builder's
// recipe (B1188): its box scaled to the built head's height 0.4006 m, the box's middle at [0.0009, -0.0197, -0.0990] m.
// --format W,H: the page's own setFormat, so the picture has that many points (the page's own is 1280 by 720). --no-eye-point: the page's
// mirror point of the bulb on the built eyeballs (src/world/lights.ts, lightGroups.lamp.eyesPoint of config/look.json) is drawn with a
// strength of nothing, in this tool's copy of the page only (no file of the checkout changes); the record says so. For the pair with and
// without the point (B1230 (5) (v)). --mark-backs MATERIAL: a counting picture and no proof: every fragment of that material which the
// page itself draws from its back (gl_FrontFacing false) comes out pure green; the record says so.
// --eyes-at-rest: the turn the game's look gives the two eyeballs at that frame is dropped while the still is drawn: each ball is stood at
// its node's own turn in the head file and what src/faces/head.ts writes to it while the still is drawn (the look's turn times the rest
// turn) is dropped, so the balls stand as the file has them, as his file's painted eyes do. Each record carries the turn of each ball from its node's own axes as it was drawn, in degrees.
// --page-eye-look: every shape whose name begins with "eye" that the page itself sets on the head at that frame (the eyeLook shapes of
// src/faces/live.ts eyeShapes, by which the lids follow the turn of the ball, and the blink, squint and wide) is LEFT as the page set it
// unless the face names it. WITHOUT this flag every shape the face does not name
// is 0 while the still is drawn, the eyeLook shapes among them, so the lids stand as at rest while the balls are turned by the look: such a
// still is not the page's own eye. Each record carries the eye shapes the page had set at that frame and the ones the still was drawn with.
// --balls-down DEG: each ball's turn downward (about its own +x after the rest turn, as src/faces/head.ts turns it) is held to DEG degrees
// while the still is drawn; its turn sideways stays what the page's look gives at that frame. A trial's still, not the page's own eye.
// --also-without-balls: a second still of each face with the two eyeballs not drawn, NAME.noballs.png, for reading only: where the two
// stills differ the ball is seen (eye_bar.py reads the opening and the rims from it). It is not a proof picture.
// The page server is started with --bypass-lock so a film run and a rough run can stand in one checkout at the same time.
// The pictures carry no words. A .record.json beside each names the checkout's commit and how many files differ from it, the files' sha256,
// the camera, the face, and the lights the scene holds (kind, strength, colour, place), read from the scene itself.
import { spawn, execSync } from "node:child_process";
import http from "node:http";
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const flag = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; };
const root = path.resolve(flag("root", "."));
const tier = flag("tier", "rough");
const out = path.resolve(flag("out", "/tmp/seat_pair"));
const px = Number(flag("px", "960"));
const three = (t) => t.split(",").map(Number);
const place = three(flag("place", "0,1.25,0.898"));
const aim = three(flag("aim", "0.827,1.260,0.0"));
const fov = Number(flag("fov", "17"));
const format = flag("format", null) ? flag("format", null).split(",").map(Number) : null;
const noEyePoint = process.argv.includes("--no-eye-point");
const eyesAtRest = process.argv.includes("--eyes-at-rest");
const pageEyeLook = process.argv.includes("--page-eye-look");
const ballsDown = flag("balls-down", null) === null ? null : Number(flag("balls-down", null));
// each named node's own turn in a head file (its rotation, or none): what --eyes-at-rest stands the balls at
const restTurnsOf = (f) => { const b = fs.readFileSync(f); const j = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString("utf8")); const o = {}; for (const nd of j.nodes ?? []) if (nd.name) o[nd.name] = nd.rotation ?? [0, 0, 0, 1]; return o; };
const alsoNoBalls = process.argv.includes("--also-without-balls");
const markBacks = flag("mark-backs", null);
const wall = process.argv.includes("--wall"); // NOT A PROOF: every draw that is not under donnie_head_mount is hidden and the scene's background is pure magenta, so a px of the wall inside the head's outline is a px where the eye goes through the head's file
const faces = JSON.parse(flag("faces", '{"rest":{}}'));
const heads = Object.fromEntries((flag("heads", "") || "").split(",").filter(Boolean).map((s) => { const i = s.indexOf("="); return [s.slice(0, i), path.resolve(s.slice(i + 1))]; }));
const his = flag("his", null);
const cut = flag("his-cut", null) ? JSON.parse(fs.readFileSync(flag("his-cut", null), "utf8")) : null;
if (his && /references\/approved|VR-Poker\//.test(path.resolve(his))) throw new Error("--his must be a copy outside the repo");
fs.mkdirSync(out, { recursive: true });
const sha = (f) => createHash("sha256").update(fs.readFileSync(f)).digest("hex");
const git = (c) => execSync(`git ${c}`, { cwd: root }).toString().trim();
const commit = git("rev-parse HEAD");
const parents = git("log -1 --format=%P").split(" ");
const changes = git("status --porcelain").split("\n").filter(Boolean).length;
const seed = JSON.parse(fs.readFileSync(path.join(root, "config/showcase.json"), "utf8")).seed;
const { chromium } = createRequire(path.join(root, "package.json"))("playwright");
const VITE = Number(flag("port", String(4391 + (tier === "film" ? 0 : 2)))), STATIC = VITE + 1; // --port N: N and N+1 are taken

const staticSrv = http.createServer((req, res) => {
  if (!his) { res.writeHead(404); res.end(); return; }
  const st = fs.statSync(his);
  res.writeHead(200, { "Content-Type": "model/gltf-binary", "Content-Length": st.size, "Access-Control-Allow-Origin": "*" });
  fs.createReadStream(his).pipe(res);
});
await new Promise((r) => staticSrv.listen(STATIC, "127.0.0.1", r));
const srv = spawn("npx", ["vite", "--port", String(VITE), "--strictPort", "--bypass-lock"], { cwd: root, stdio: "ignore", detached: true });
const stop = () => { try { process.kill(-srv.pid); } catch { /* gone */ } staticSrv.close(); };
for (let i = 0; i < 60; i++) { try { await fetch(`http://127.0.0.1:${VITE}/`); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
// --drawer gl: a second drawer (run under xvfb-run -a): ANGLE on the machine's own GL (Mesa's llvmpipe here) instead of SwiftShader
const DRAWER = flag("drawer", "swiftshader");
const browser = await chromium.launch(DRAWER === "gl" ? { headless: false, args: ["--use-gl=angle", "--use-angle=gl", "--enable-webgl", "--ignore-gpu-blocklist", "--disable-gpu-sandbox", "--no-sandbox"] } : { args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
const pngOf = (url) => Buffer.from(url.split(",")[1], "base64");

const open = async (file) => {
  const ctx = await browser.newContext({ viewport: { width: px, height: px } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("**/src/world/lights.ts*", async (route) => {
    const resp = await route.fetch();
    const body = (await resp.text()).replaceAll("while (rootObj.parent) rootObj = rootObj.parent;", "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;");
    if (!body.includes("__WORLD_ROOT")) throw new Error("src/world/lights.ts has no place for the hook");
    let sent = body;
    if (noEyePoint) {
      const was = "eyePoint.uEyeBulbColor.value.set(lampColour.r * s, lampColour.g * s, lampColour.b * s);";
      if (!sent.includes(was)) throw new Error("src/world/lights.ts has no line that sets the eye's point");
      sent = sent.replace(was, "eyePoint.uEyeBulbColor.value.set(0, 0, 0);");
    }
    return route.fulfill({ response: resp, body: sent });
  });
  let served = 0;
  if (file) await page.route(`**/assets/men/donnie-head.${tier}.glb*`, (route) => { served++; return route.fulfill({ status: 200, contentType: "model/gltf-binary", body: fs.readFileSync(file) }); });
  await page.goto(`http://127.0.0.1:${VITE}/?mode=capture&tier=${tier}&preset=hand.before-draw`, { waitUntil: "domcontentloaded", timeout: 300000 });
  await page.waitForFunction(() => Boolean(window.vrPoker && window.vrPoker.ready), { timeout: 300000 });
  await page.evaluate(() => window.vrPoker.ready);
  await page.evaluate(async ({ seed }) => { const t = await window.vrPoker.makeTake({ preset: "hand.before-draw", seed }); await window.vrPoker.loadTake(t.text); window.vrPoker.still("room.v1", 33); }, { seed });
  if (format) await page.evaluate(({ format }) => window.vrPoker.setFormat(format[0], format[1]), { format });
  await page.evaluate(({ place, aim, fov }) => window.vrPoker.setCamera(place, aim, fov), { place, aim, fov });
  if (file && !served) throw new Error(`the page did not ask for donnie-head.${tier}.glb`);
  return { ctx, page, errors, served };
};
const lightsOf = (page) => page.evaluate(() => {
  const rows = []; const root = window.__WORLD_ROOT; const T = window.__THREE_REF; root.updateMatrixWorld(true);
  root.traverse((o) => { if (o.isLight) { const p = o.getWorldPosition(new T.Vector3()); rows.push({ kind: o.type, name: o.name, strength: +o.intensity.toFixed(4), colour: "#" + o.color.getHexString(), placeM: p.toArray().map((v) => +v.toFixed(3)), castsShadow: !!o.castShadow, seen: o.visible }); } });
  return rows;
});
const pxOfPng = (b) => [b.readUInt32BE(16), b.readUInt32BE(20)]; // a png's own width and height
const record = (file, extra) => fs.writeFileSync(file + ".record.json", JSON.stringify({ tool: "pipeline/heads/donnie/tripo/second_builder/seat_pair_root_named_at_every_place.mjs", drawerAsked: DRAWER, checkout: { commit, parents, filesThatDifferFromTheCommit: changes }, commitLabel: `${commit}${changes ? `+${changes}changes` : ""}`,
  page: `?mode=capture&tier=${tier}&preset=hand.before-draw, take of seed ${seed}, frame 33, view eyes`, tier, px: format ?? "the page's own format", backsMarked: markBacks ? `NOT A PROOF: every fragment of the material ${markBacks} that the page draws from its back is drawn pure green, in this tool's copy of the page only, to count them` : undefined, eyePoint: noEyePoint ? "drawn with a strength of nothing in this tool's copy of the page (the pair's 'without')" : "as the page draws it", camera: { placeM: place, aimM: aim, fovDeg: fov }, lookJsonSha256: sha(path.join(root, "config/look.json")), ...extra }, null, 1) + "\n");

try {
  for (const [name, file] of Object.entries(heads)) {
    const { ctx, page, errors, served } = await open(file);
    const lights = await lightsOf(page);
    const walled = wall ? await page.evaluate(() => {
      const root = window.__WORLD_ROOT, T = window.__THREE_REF; const mount = root.getObjectByName("donnie_head_mount"); const inside = new Set(); mount.traverse((o) => inside.add(o));
      let hidden = 0; root.traverse((o) => { if (!inside.has(o) && (o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.visible) { o.visible = false; hidden++; } });
      root.background = new T.Color(1, 0, 1); root.environment = root.environment; return { drawsHidden: hidden, background: "1,0,1 linear", rootIsScene: !!root.isScene };
    }) : null;
    for (const [fname, shapes] of Object.entries(faces)) {
      const r = await page.evaluate(({ shapes, eyesAtRest, alsoNoBalls, markBacks, ballRest, pageEyeLook, ballsDown }) => {
        const mount = window.__WORLD_ROOT.getObjectByName("donnie_head_mount"); if (!mount) throw new Error("no donnie_head_mount");
        const marked = [];
        if (markBacks) mount.traverse((o) => {
          if (!o.isMesh || !o.material || o.material.name !== markBacks || o.material.__backsMarked) return;
          const was = o.material.onBeforeCompile; o.material.__backsMarked = true; marked.push(o.name);
          o.material.onBeforeCompile = function (sh, r) { if (was) was.call(this, sh, r); const at = sh.fragmentShader.lastIndexOf("}"); sh.fragmentShader = sh.fragmentShader.slice(0, at) + "\n  if (!gl_FrontFacing) gl_FragColor = vec4(0.0, 1.0, 0.0, 1.0);\n" + sh.fragmentShader.slice(at); };
          const key = o.material.customProgramCacheKey; o.material.customProgramCacheKey = function () { return (key ? key.call(this) : "") + "|backsMarked"; }; o.material.needsUpdate = true;
        });
        const balls = ["eyeball_L", "eyeball_R"].map((n) => mount.getObjectByName(n)).filter(Boolean);
        window.vrPoker.still("eyes", 33); // the page's own frame first: what it writes to the balls and to the shapes at that frame is read below
        const T0 = window.__THREE_REF; const pageTurnDeg = {}; const pageEyeShapes = {};
        for (const b of balls) { const q0 = new T0.Quaternion().fromArray((ballRest && ballRest[b.name]) || [0, 0, 0, 1]); const t = q0.clone().invert().multiply(b.quaternion); const e = new T0.Euler().setFromQuaternion(t, "YXZ"); pageTurnDeg[b.name] = { down: +((e.x * 180) / Math.PI).toFixed(2), toHisLeft: +((e.y * 180) / Math.PI).toFixed(2) };
          if (ballsDown !== null && !eyesAtRest) { b.quaternion.copy(q0).multiply(new T0.Quaternion().setFromEuler(new T0.Euler((ballsDown * Math.PI) / 180, e.y, 0, "YXZ"))); b.quaternion.copy = function () { return this; }; b.quaternion.multiply = function () { return this; }; } }
        mount.traverse((o) => { if (o.isMesh && o.morphTargetDictionary) for (const [k, i] of Object.entries(o.morphTargetDictionary)) if (k.startsWith("eye") && o.morphTargetInfluences[i]) pageEyeShapes[k] = +o.morphTargetInfluences[i].toFixed(4); });
        if (eyesAtRest) for (const b of balls) { const q = (ballRest && ballRest[b.name]) || [0, 0, 0, 1]; b.quaternion.set(q[0], q[1], q[2], q[3]); b.quaternion.copy = function () { return this; }; b.quaternion.multiply = function () { return this; }; }
        const meshes = []; mount.traverse((o) => { if (o.isMesh && o.visible) meshes.push(o); });
        const kept = meshes.map((m) => (m.morphTargetInfluences ? m.morphTargetInfluences.slice() : null)); const set = {}; const names = new Set(); const drawnEyeShapes = {};
        for (const m of meshes) if (m.morphTargetDictionary) for (const [k, i] of Object.entries(m.morphTargetDictionary)) { names.add(k); m.morphTargetInfluences[i] = shapes[k] ?? (pageEyeLook && k.startsWith("eye") ? m.morphTargetInfluences[i] : 0); if (shapes[k]) set[k] = (set[k] ?? 0) + 1; if (k.startsWith("eye") && m.morphTargetInfluences[i]) drawnEyeShapes[k] = +m.morphTargetInfluences[i].toFixed(4); }
        const real = meshes.map((m) => m.morphTargetInfluences);
        meshes.forEach((m) => { if (m.morphTargetInfluences) m.morphTargetInfluences = new Proxy(m.morphTargetInfluences, { set: () => true }); });
        const url = window.vrPoker.still("eyes", 33);
        const T = window.__THREE_REF; const ballsTurnDeg = {};
        const ballsInTheRoom = {}; for (const b of balls) { ballsInTheRoom[b.name] = { world: b.matrixWorld.elements.map((v) => +v.toFixed(7)), hangsOn: b.parent.name, hangsOnWorld: b.parent.matrixWorld.elements.map((v) => +v.toFixed(7)), turn: b.quaternion.toArray().map((v) => +v.toFixed(7)) }; } // where each ball and the node it hangs on stood at the still: held_px_trace.py reads it (ring_still.mjs writes the same)
        let urlNoBalls = null;
        if (alsoNoBalls) { for (const b of balls) b.visible = false; urlNoBalls = window.vrPoker.still("eyes", 33); for (const b of balls) b.visible = true; }
        for (const b of balls) { const f = new T.Vector3(0, 0, 1).applyQuaternion(b.quaternion); ballsTurnDeg[b.name] = { toHisLeft: +((Math.atan2(f.x, f.z) * 180) / Math.PI).toFixed(2), up: +((Math.asin(f.y) * 180) / Math.PI).toFixed(2) }; if (eyesAtRest || ballsDown !== null) { delete b.quaternion.multiply; delete b.quaternion.copy; } }
        meshes.forEach((m, i) => { m.morphTargetInfluences = real[i]; if (kept[i]) for (let k = 0; k < kept[i].length; k++) m.morphTargetInfluences[k] = kept[i][k]; });
        const cost = window.vrPoker.stats ? window.vrPoker.stats() : null;
        return { url, urlNoBalls, ballsInTheRoom, ballsTurnDeg, pageTurnDeg, pageEyeShapes, drawnEyeShapes, marked, materials: meshes.map((m) => ({ draw: m.name, material: m.material.name, kind: m.material.type, side: m.material.side, specularIntensity: m.material.specularIntensity ?? null })), programsAfterTheStill: cost ? cost.programs : null, callsOfTheStill: cost ? cost.calls : null, draws: meshes.map((m) => m.name), drawsThatTookEachShape: set, shapeNamesOnTheHead: names.size, askedAndNotOnTheHead: Object.keys(shapes).filter((k) => shapes[k] && !names.has(k)) };
      }, { shapes, eyesAtRest, alsoNoBalls, markBacks, ballRest: restTurnsOf(file), pageEyeLook, ballsDown });
      const f = `${out}/${name}.${tier}.${fname}.png`; fs.writeFileSync(f, pngOf(r.url));
      if (r.urlNoBalls) fs.writeFileSync(`${out}/${name}.${tier}.${fname}.noballs.png`, pngOf(r.urlNoBalls));
      record(f, { head: { file, sha256: sha(file), bytes: fs.statSync(file).size, howItStands: "answered to the page's own request for /assets/men/donnie-head." + tier + ".glb", timesAsked: served }, face: { name: fname, shapes }, wall: walled ? { notAProof: "every draw that is not under donnie_head_mount is hidden and the background is magenta", ...walled } : null, eyeballsInTheRoom: r.ballsInTheRoom, pxOfTheStill: pxOfPng(pngOf(r.url)), eyeballs: { look: eyesAtRest ? "the game's look dropped for the still: the balls as the file has them" : "as the game's look turns them at that frame", turnFromTheNodesOwnAxesDeg: r.ballsTurnDeg, thePagesOwnTurnAtThatFrameDeg: r.pageTurnDeg, ballsDownHeldToDeg: eyesAtRest ? null : ballsDown, eyeShapesThePageHadSetAtThatFrame: r.pageEyeShapes, eyeShapesTheStillWasDrawnWith: r.drawnEyeShapes, pageEyeLookKept: pageEyeLook }, draws: r.draws, materialsOfTheHeadsDraws: r.materials, programsOfThePageAfterTheStill: r.programsAfterTheStill, callsOfTheStill: r.callsOfTheStill, drawsThatTookEachShape: r.drawsThatTookEachShape, shapeNamesOnTheHead: r.shapeNamesOnTheHead, askedAndNotOnTheHead: r.askedAndNotOnTheHead, lights, pageErrors: errors });
      console.log(JSON.stringify({ wrote: f, shapes, took: r.drawsThatTookEachShape, marked: r.marked, lacks: r.askedAndNotOnTheHead, errors: errors.length }));
    }
    await ctx.close();
  }
  if (his) {
    const { ctx, page, errors } = await open(null);
    const info = await page.evaluate(async ({ port, cut }) => {
      const T = window.__THREE_REF; const mount = window.__WORLD_ROOT.getObjectByName("donnie_head_mount");
      const { GLTFLoader } = await import("/@id/three/examples/jsm/loaders/GLTFLoader.js");
      for (const ch of mount.children) ch.visible = false;
      const raw = (await new GLTFLoader().loadAsync(`http://127.0.0.1:${port}/his.glb`)).scene; raw.name = "his_file";
      raw.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      if (cut) {
        const u = cut.mmAUnit / 1000, mid = cut.originInTheFilesUnits, roll = (cut.rollDeg * Math.PI) / 180, yaw = (cut.yawDeg * Math.PI) / 180;
        const M = new T.Matrix4().makeTranslation(0, 0, cut.irisFrontMm / 1000).multiply(new T.Matrix4().makeScale(u, u, u)).multiply(new T.Matrix4().makeRotationY(yaw)).multiply(new T.Matrix4().makeRotationZ(-roll)).multiply(new T.Matrix4().makeTranslation(-mid[0], -mid[1], -mid[2]));
        const head = mount.getObjectByName("donnie_head"); if (!head) throw new Error("no donnie_head under the mount");
        raw.matrixAutoUpdate = false; raw.matrix.copy(M); head.add(raw); head.visible = true; for (const ch of head.children) if (ch !== raw) ch.visible = false; for (const ch of mount.children) ch.visible = ch === head || ch.getObjectByName("his_file") !== undefined;
        return { placedBy: "the cut's own numbers, under the head file's root node donnie_head (its step kept): the irises' fronts at z +" + cut.irisFrontMm + " mm", mmAUnit: cut.mmAUnit, rollDeg: cut.rollDeg, yawDeg: cut.yawDeg, originInTheFilesUnits: mid, rootStepM: head.position.toArray().map((v) => +v.toFixed(4)) };
      }
      const box = new T.Box3().setFromObject(raw); const size = box.getSize(new T.Vector3()); const c = box.getCenter(new T.Vector3());
      const builtH = 0.4006, bc = [0.0009, -0.0197, -0.099]; const s = builtH / size.y; raw.scale.setScalar(s); raw.position.set(bc[0] - c.x * s, bc[1] - c.y * s, bc[2] - c.z * s); mount.add(raw);
      return { placedBy: "the light builder's recipe (B1188): the file's box scaled to the built head's height and its middle put at the built box's middle", scale: +s.toFixed(5), placeM: raw.position.toArray().map((v) => +v.toFixed(4)), builtHeightM: builtH, builtBoxMiddleM: bc };
    }, { port: STATIC, cut });
    const lights = await lightsOf(page);
    const url = await page.evaluate(() => window.vrPoker.still("eyes", 33));
    const f = `${out}/his.${tier}.rest.png`; fs.writeFileSync(f, pngOf(url));
    record(f, { head: { file: his, sha256: sha(his), bytes: fs.statSync(his).size, howItStands: "loaded untouched by three's GLTFLoader into donnie_head_mount with the built head's draws hidden (B1188)", ...info }, face: { name: "rest", shapes: {} }, lights, pageErrors: errors });
    console.log(JSON.stringify({ wrote: f, info, errors: errors.length }));
    await ctx.close();
  }
} finally { await browser.close(); stop(); }
