#!/usr/bin/env node
// game_three_views_root_named_at_every_place.mjs (second builder, B5910, Dec 10): a COPY of from_the_hairs_builder/game_three_views.mjs with ONE change: the line that names the scene's root on
// window is laid after EVERY "while (rootObj.parent) rootObj = rootObj.parent;" of the page's src/world/lights.ts (replaceAll), not after the
// first alone. On the joined tip bfa3d3fa the first such place stands in holdTopMaps, called only while a top light casts; on the rough
// page it never runs and the older tool stops with "Cannot read properties of undefined (reading 'getObjectByName')". Nothing else is changed;
// the record names this copy as its tool where it named the older one. The row's own tool stays as it is.
// Donnie's head in the game's own room, light and shader, from the seat, in the hair builder's three views (the head's whole turn
// in the room: rest, to the player, to Sal), for head files that are not the tree's own AND for Brandon's file, all drawn the same way.
// The way the page is opened and hooked is the head builder's (pipeline/heads/donnie/tripo/seat_pair.mjs on agent/head-donnie:
// the tree's own page under vite, the page's request for the head file answered with mine, a hook in the page's copy of
// src/world/lights.ts to reach the scene). Mine: the three views and Brandon's file standing in the head file's own frame.
//
//   node game_three_views.mjs --root /tmp/join --tier rough --heads bound=a.glb,a5=b.glb --his /tmp/.../his.inframe.glb
//        --centre 0,0,0.01198 --views rest:0:0,toPlayer:30.09:0.55,toSal:-29.15:0.85 --place 0,1.25,0.898 --aim x,y,z --fov 9.6
//        --format 1920,1080 --out DIR
//
// Page: ?mode=capture&tier=T&preset=hand.before-draw, the take of the config's seed, frame 33, view eyes (as seat_pair.mjs).
// A view is name:yaw:pitch in degrees (yaw + to his left about y, pitch + down about x): the WHOLE turn of the head file's root node
// donnie_head in the room about --centre (a point of the head file's frame, metres: the point between the eyes); at 0:0 the head
// faces [-1, 0, 0] level with his left to +z, whatever the page gives the head at that frame (at frame 33 the page has it 24.6
// degrees down). It is set by a group put between the mount and the head. --on-top: the turn on top of the page's own instead.
// The same turn for every file; the record of each still has the head's forward in the room as it was drawn.
// --his: a glb already in the head file's frame in metres (tripo/his_arrays_glb.py), loaded by three's GLTFLoader with its own
// material and stood under donnie_head with the built head's draws hidden; it casts and takes shadows.
// No file of the tree is changed. The pictures carry no words; a .record.json beside each says what was drawn and how the head stood.
import { spawn, execSync } from "node:child_process";
import http from "node:http";
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const flag = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; };
const root = path.resolve(flag("root", "/tmp/join"));
const tier = flag("tier", "rough");
const out = path.resolve(flag("out", "/tmp/game_three_views"));
const three = (t) => t.split(",").map(Number);
const place = three(flag("place", "0,1.25,0.898"));
const aim = three(flag("aim", "0.999,1.345,-0.205"));
const fov = Number(flag("fov", "9.6"));
const format = three(flag("format", "1920,1080"));
const centre = three(flag("centre", "0,0,0.01198"));
const views = flag("views", "rest:0:0,toPlayer:30.09:0.55,toSal:-29.15:0.85").split(",").map((v) => { const [name, yaw, pitch] = v.split(":"); return { name, yaw: Number(yaw), pitch: Number(pitch) }; });
const heads = Object.fromEntries((flag("heads", "") || "").split(",").filter(Boolean).map((s) => { const i = s.indexOf("="); return [s.slice(0, i), path.resolve(s.slice(i + 1))]; }));
const his = flag("his", null);
const posesOnly = flag("poses", "") ? flag("poses", "").split(",") : null;   // --poses rest or --poses <face name>: only those of the poses are drawn
const man = flag("man", "donnie");   // whose head: the page's request for <man>-head.<tier>.glb is answered, the nodes <man>_head_mount and <man>_head are used
// --cams name:fov:ax:ay:az,..: several cameras from --place in one opening of the page (the stills are then named <head>.<tier>.<cam>.<pose>.<view>.png). Without it: --aim, --fov.
const cams = (flag("cams", "") || "").split(",").filter(Boolean).map((c) => { const [name, f, x, y, z, rise, side] = c.split(":"); return { name, fov: Number(f), aim: [Number(x), Number(y), Number(z)], rise: Number(rise || 0), side: Number(side || 0) }; });   // a seventh number (B2399 (3)): the head's step to the camera's right in metres, drawn as the camera's place and aim moved as far to its left (level, square to the line from place to aim);   // a sixth number (B2361 (2), the row in motion): the head's RISE in metres, drawn as the camera's place and aim lowered by as much (the head, the room and the lights stay where they are)
// --face name=file.json[:pick]: a face held on the head for a second set of stills (pose <name>; the first pose is "rest": what the page gives at frame 33). The json is {shape: weight}
// or the faces' player's laugh.json with its picks (pipeline/heads/vince/tripo/laugh_faces.ts). The weights are HELD: every morph weight of the head's draws reads the face's value
// (0 for a shape the face does not name) whatever the page writes at the still; the eyeballs' turn stays the page's own.
const faceArg = flag("face", null); let face = null;
if (faceArg) { const i = faceArg.indexOf("="); const [file, pick] = faceArg.slice(i + 1).split(":"); const j = JSON.parse(fs.readFileSync(file, "utf8")); face = { name: faceArg.slice(0, i), file, pick: pick || null, shapes: pick ? j.picks[pick].shapes : j }; }
const query = flag("query", "");   // more of the page's own switches, as written in the address: donniehair=0 (the hair grade of src/world/lights.ts off), headsCast=1 (the rough heads cast)
const castRows = (flag("castRows", "") || "").split(",").filter(Boolean).map(Number);   // rows of the head's draw: after each still, from 28 points of each toward the lamp, what stands in the way (in the record)
const moved = (p, cam) => { const dx = cam.aim[0] - place[0], dz = cam.aim[2] - place[2], l = Math.hypot(dx, dz) || 1; const rx = -dz / l, rz = dx / l; return [p[0] - cam.side * rx, p[1] - cam.rise, p[2] - cam.side * rz]; };   // the camera's right, level: (-dz, 0, dx) of the line from place to aim
const noShadow = process.argv.includes("--noShadow");   // every light that casts a shadow has its shadow turned off before the still (to tell a cast shadow from a shaded row); the record says how many
const paint = flag("paint", "");   // colour: every draw of the head that has a colour picture is drawn with that picture alone (no light, no tone mapping on it; its point colours kept as the file has them). grey: the same draws keep the game's light and their normal picture, their colour picture taken off (point colours stay as the file has them: the rough head's hair points are all white, MEASURED), one grey (--grey, sRGB 0..1, 0.5 unless given), roughness 0.72, no metal, no roughness picture
const grey = Number(flag("grey", "0.5"));
if (paint && paint !== "colour" && paint !== "grey") throw new Error("--paint is colour or grey");
const normalMips = Object.fromEntries((flag("normalMips", "") || "").split(",").filter(Boolean).map((x) => x.split("=")));   // --normalMips name=dir,name=dir: hand-made levels of the normal picture for the head of that name
const roughMips = Object.fromEntries((flag("roughMips", "") || "").split(",").filter(Boolean).map((x) => x.split("=")));   // --roughMips name=dir,name=dir: hand-made roughness mips for the head of that name (see below)
const strandTile = Object.fromEntries((flag("strandTile", "") || "").split(",").filter(Boolean).map((x) => x.split("=")));   // --strandTile name=tile.json: kind tl1 (tools/strand_flow_trial.py): AT DRAW TIME ONLY the normal of the head of that name is leaned, after its normal picture, by the tile's slope along the direction of its point row _FLOW (c, metres across the strands) on the surface; the page's own patch of the material runs first and is left as it is; no file of src is touched
const hisShader = process.argv.includes("--hisShader");   // his file is drawn by the built head's own material as the page patched it, his pictures put in; without it his file keeps its own material, which the page does not patch
const part = flag("part", "");   // --part normals | noShine | noPlain (B1977 (2), the roll by parts): every draw under the head (the built head's or his file's) is drawn with ONE change in its material's last lines, the page's own patch left as it is. normals: the px's colour is the shading normal itself in the camera's frame (after the normal picture and any strand tile), n * 0.5 + 0.5, no light in it; the page's Sampler then lays its grade (tone curve, gain, sRGB) on the frame as on every frame, and tools/normals_still_angle.py undoes it. noShine: the sum of light leaves the mirror-like part out (three's totalSpecular). noPlain: it leaves the plain part out (three's totalDiffuse: lamps' and sky's diffuse, with the page's own terms on them)
if (part && !["normals", "normalsShape", "noShine", "noPlain"].includes(part)) throw new Error("--part is normals, normalsShape, noShine or noPlain");   // normalsShape (added after B1977 (2)'s first read): the colour is the SHAPE's own normal (three's nonPerturbedNormal: the points' normals carried across the row, before the normal picture and any strand tile)
const putPart = (page) => page.evaluate(({ part }) => {
  const on = []; const line = "vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;";
  window.__HV.head.traverse((o) => {
    if (!o.isMesh) return;
    for (const m of (Array.isArray(o.material) ? o.material : [o.material])) {
      if (!m || m.__part || !m.isMeshStandardMaterial) continue; m.__part = true; const old = m.onBeforeCompile; const oldKey = m.customProgramCacheKey;
      m.onBeforeCompile = function (sh, r) {
        if (old) old.call(this, sh, r);
        if (part === "normalsShape") { if (!sh.fragmentShader.includes("#include <dithering_fragment>")) throw new Error("the material has no place for the normals' colours"); sh.fragmentShader = sh.fragmentShader.replace("#include <dithering_fragment>", "#include <dithering_fragment>\n  gl_FragColor = vec4(normalize(nonPerturbedNormal) * 0.5 + 0.5, 1.0);"); }
        else if (part === "normals") { if (!sh.fragmentShader.includes("#include <dithering_fragment>")) throw new Error("the material has no place for the normals' colours"); sh.fragmentShader = sh.fragmentShader.replace("#include <dithering_fragment>", "#include <dithering_fragment>\n  gl_FragColor = vec4(normalize(normal) * 0.5 + 0.5, 1.0);"); }
        else { if (!sh.fragmentShader.includes(line)) throw new Error("the material's sum of light is not written as three writes it"); sh.fragmentShader = sh.fragmentShader.replace(line, part === "noShine" ? "vec3 outgoingLight = totalDiffuse + totalEmissiveRadiance;" : "vec3 outgoingLight = totalSpecular + totalEmissiveRadiance;"); }
      };
      m.customProgramCacheKey = function () { return (oldKey ? oldKey.call(this) : "") + "|part:" + part; };
      m.needsUpdate = true; on.push({ draw: o.name, material: m.name, hadItsOwnPatch: Boolean(old), visible: o.visible });
    }
  });
  return { how: part, on };
}, { part });
const colourNearest = process.argv.includes("--colourNearest");   // part e5: with --colourFirstLevel, the nearest texel alone is read (nothing between texels)
const tileBias = flag("tileBias", null);   // --tileBias b (a number, e.g. -1.5), a CAUSE TEST at draw time: the page's own read of its strand tile is given a level bias of b (texture2D's third number) in the compiled shader of the head's materials; no file of src is touched
const tileFirstLevel = process.argv.includes("--tileFirstLevel");   // B2340, a CAUSE TEST at draw time: the PAGE'S OWN strand tile (src/faces/strand-tile.ts, uniform uStrandTile) is read at its first level only (minFilter linear, no smaller levels), all else as it is; no file of src is touched
const colourFirstLevel = process.argv.includes("--colourFirstLevel");   // B2035 (3), part e4: the BUILT head's colour picture is read at its first level only (no smaller levels: minFilter linear), all else as it is
const settle = Number(flag("settle", "3"));   // see drawView: how many times more a still is drawn to bring the turn of the head to the one asked
const onTop = process.argv.includes("--on-top");   // the turn put on top of what the page gives the head at that frame, in place of the head's whole turn in the room
// --boneTurn yaw:pitch[:neckShare] (degrees; B2318 (2)): the game's own bone turn laid on top of what the page gives the bones at that frame, as
// src/faces/body.ts applyBody lays the page's: in the man's own axes (the top node over the bone neck under the scene), yaw to his left then pitch
// down; the bone `head` (the mount's own bone) stands at that turn laid on its pose, its parent bone takes neckShare (0.4 unless given) of it along
// the shortest way. The words are those of Vince's head's builder's holes.mjs (face.gameTurn). It is laid in the scene's onBeforeRender, after the
// page has posed the bones for the still and before the still is drawn; if the bones stand as this hook last left them it lays nothing (never twice
// on one pose). With it a still is drawn again (up to --settle times more) until the mount's turn moves 0.02 degrees or less between stills,
// since the page's look reads where the eyes stand. Use with --on-top and a view of 0:0. The record carries what was laid and how far the head turned.
const boneTurnArg = flag("boneTurn", null);
const boneTurn = boneTurnArg ? (() => { const [yaw, pitch, share] = boneTurnArg.split(":").map(Number); return { yawDeg: yaw, pitchDeg: pitch || 0, neckShare: Number.isFinite(share) ? share : 0.4 }; })() : null;
if (his && /references\/approved|VR-Poker\//.test(path.resolve(his))) throw new Error("--his must be a copy outside the repo");
fs.mkdirSync(out, { recursive: true });
const sha = (f) => createHash("sha256").update(fs.readFileSync(f)).digest("hex");
const git = (c) => execSync(`git ${c}`, { cwd: root }).toString().trim();
const commit = git("rev-parse HEAD");
const changes = git("status --porcelain --untracked-files=no").split("\n").filter(Boolean).length;
const seed = JSON.parse(fs.readFileSync(path.join(root, "config/showcase.json"), "utf8")).seed;
const { chromium } = createRequire(path.join(root, "package.json"))("playwright");
const VITE = Number(flag("port", "4491")), STATIC = VITE + 1;

const staticSrv = http.createServer((req, res) => {
  if (!his) { res.writeHead(404); res.end(); return; }
  const st = fs.statSync(his);
  res.writeHead(200, { "Content-Type": "model/gltf-binary", "Content-Length": st.size, "Access-Control-Allow-Origin": "*" });
  fs.createReadStream(his).pipe(res);
});
await new Promise((r) => staticSrv.listen(STATIC, "127.0.0.1", r));
const srv = spawn("npx", ["vite", "--port", String(VITE), "--strictPort"], { cwd: root, stdio: "ignore", detached: true });
const stop = () => { try { process.kill(-srv.pid); } catch { /* gone */ } staticSrv.close(); };
for (let i = 0; i < 120; i++) { try { await fetch(`http://127.0.0.1:${VITE}/`); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
// THE HEAD'S BUILDER'S ONE CHANGE to the hair's builder's tool (his commit 757c94cdc042a1a1103624a1a8fe0db46c062b5c, sha256 f74bd8e1f8e0c008586a1d13220de1b0929a2c93247fff269216a2beae2915fb): --drawer gl draws on ANGLE over
// the machine's own GL (Mesa's llvmpipe here, run under xvfb-run -a) as seat_pair.mjs does, so a row is read on both drawers (B2072 (6a)); the record names the drawer and this copy.
const DRAWER = flag("drawer", "swiftshader");
const browser = await chromium.launch(DRAWER === "gl" ? { headless: false, args: ["--use-gl=angle", "--use-angle=gl", "--enable-webgl", "--ignore-gpu-blocklist", "--disable-gpu-sandbox", "--no-sandbox"] } : { args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
const pngOf = (url) => Buffer.from(url.split(",")[1], "base64");

const open = async (file) => {
  const ctx = await browser.newContext({ viewport: { width: 960, height: 960 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("**/src/world/lights.ts*", async (route) => {
    const resp = await route.fetch();
    const body = (await resp.text()).replaceAll("while (rootObj.parent) rootObj = rootObj.parent;", "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;");
    if (!body.includes("__WORLD_ROOT")) throw new Error("src/world/lights.ts has no place for the hook");
    return route.fulfill({ response: resp, body });
  });
  let served = 0;
  if (file) await page.route(`**/assets/men/${man}-head.${tier}.glb*`, (route) => { served++; return route.fulfill({ status: 200, contentType: "model/gltf-binary", body: fs.readFileSync(file) }); });
  await page.goto(`http://127.0.0.1:${VITE}/?mode=capture&tier=${tier}&preset=hand.before-draw${query ? "&" + query : ""}`, { waitUntil: "domcontentloaded", timeout: 300000 });
  await page.waitForFunction(() => Boolean(window.vrPoker && window.vrPoker.ready), { timeout: 300000 });
  await page.evaluate(() => window.vrPoker.ready);
  await page.evaluate(async ({ seed }) => { const t = await window.vrPoker.makeTake({ preset: "hand.before-draw", seed }); await window.vrPoker.loadTake(t.text); window.vrPoker.still("room.v1", 33); }, { seed });
  await page.evaluate(({ format }) => window.vrPoker.setFormat(format[0], format[1]), { format });
  await page.evaluate(({ place, aim, fov }) => window.vrPoker.setCamera(place, aim, fov), { place, aim, fov });
  if (file && !served) throw new Error(`the page did not ask for ${man}-head.${tier}.glb`);
  // the group between the mount and the head, at the centre
  const stood = await page.evaluate(({ centre, man }) => {
    const T = window.__THREE_REF; const mount = window.__WORLD_ROOT.getObjectByName(man + "_head_mount"); if (!mount) throw new Error("no " + man + "_head_mount");
    const head = mount.getObjectByName(man + "_head"); if (!head) throw new Error("no " + man + "_head under the mount");
    // the weights of the head's draws can be held at a face: window.__FACE = {shape: weight} holds them, null gives the page's own back
    window.__FACE = null; const held = [];
    head.traverse((o) => { if (!o.isMesh || !o.morphTargetDictionary || !o.morphTargetInfluences) return; const back = o.morphTargetInfluences.slice();
      for (const [k, i] of Object.entries(o.morphTargetDictionary)) Object.defineProperty(o.morphTargetInfluences, i, { get: () => (window.__FACE ? (window.__FACE[k] ?? 0) : back[i]), set: (v) => { back[i] = v; }, enumerable: true, configurable: true });
      held.push(o.name); });
    window.__HELD = held;
    window.__WORLD_ROOT.updateMatrixWorld(true);
    const parent = head.parent; const pivot = new T.Group(); pivot.name = "hair_views_pivot";
    const c = new T.Vector3(centre[0], centre[1], centre[2]).applyMatrix4(head.matrix); pivot.position.copy(c); parent.add(pivot); pivot.updateMatrixWorld(true); pivot.attach(head);
    window.__HV = { pivot, head };
    // how the page reads the head's pictures (B1713 (4)): each picture of each draw's material, its size, its filters as three.js holds them, whether mips are made
    const pictures = []; const F = { 1003: "nearest", 1004: "nearest, nearest mip", 1005: "nearest, between mips", 1006: "linear", 1007: "linear, nearest mip", 1008: "linear, between mips" };   // three.js' own numbers
    head.traverse((o) => { if (!o.isMesh) return; for (const m of (Array.isArray(o.material) ? o.material : [o.material])) for (const k of ["map", "normalMap", "roughnessMap", "metalnessMap", "aoMap"]) { const t = m && m[k]; if (t) pictures.push({ draw: o.name, material: m.name, slot: k, size: t.image ? [t.image.width, t.image.height] : null, whenSmaller: F[t.minFilter] ?? t.minFilter, whenLarger: F[t.magFilter] ?? t.magFilter, mipsMade: t.generateMipmaps, anisotropy: t.anisotropy, colourSpace: t.colorSpace }); } });
    return { picturesAsThePageHoldsThem: pictures, headsParent: parent.name, headStepM: head.position.toArray().map((v) => +v.toFixed(5)), pivotInTheParentM: c.toArray().map((v) => +v.toFixed(5)) };
  }, { centre, man });
  return { ctx, page, errors, served, stood };
};
const drawView = (page, v) => page.evaluate(({ v, onTop, noShadow, castRows, paint, grey, settle, boneTurn }) => {
  const T = window.__THREE_REF; const { pivot, head } = window.__HV;
  if (boneTurn && !window.__BT) {
    let top = window.__WORLD_ROOT; while (top.parent) top = top.parent;
    let hb = pivot.parent; while (hb && hb.name !== "head") hb = hb.parent; const nb = hb ? hb.parent : null;
    if (!hb || !nb) throw new Error("--boneTurn: no bone named head with a parent over the head's mount");
    let root = nb; while (root.parent && root.parent !== top) root = root.parent;
    const st = { topIsAScene: Boolean(top.isScene), bones: [hb.name, nb.name], mansAxesFrom: root.name, asked: boneTurn, timesLaid: 0, timesLeftAlone: 0, last: null, headTurnDeg: null, headYawInTheRoomDeg: null };
    const tq = new T.Quaternion().setFromEuler(new T.Euler((boneTurn.pitchDeg * Math.PI) / 180, (boneTurn.yawDeg * Math.PI) / 180, 0, "YXZ"));
    const prev = top.onBeforeRender;
    top.onBeforeRender = function (...a) {
      prev.apply(this, a);
      if (st.last && hb.quaternion.equals(st.last[0]) && nb.quaternion.equals(st.last[1])) { st.timesLeftAlone++; return; }
      root.updateWorldMatrix(true, true);
      const man = root.getWorldQuaternion(new T.Quaternion()); const manBack = man.clone().invert();
      const laid = (bone, about) => man.clone().multiply(about).multiply(manBack).multiply(bone.getWorldQuaternion(new T.Quaternion()));
      const setW = (bone, target) => { const pq = bone.parent ? bone.parent.getWorldQuaternion(new T.Quaternion()) : new T.Quaternion(); bone.quaternion.copy(pq.invert()).multiply(target); bone.updateMatrixWorld(true); };
      const before = hb.getWorldQuaternion(new T.Quaternion());
      const headWant = laid(hb, tq); const part = new T.Quaternion().slerp(tq, boneTurn.neckShare);
      setW(nb, laid(nb, part)); setW(hb, headWant);
      st.last = [hb.quaternion.clone(), nb.quaternion.clone()]; st.timesLaid++;
      const dq = hb.getWorldQuaternion(new T.Quaternion()).multiply(before.clone().invert()); const f0 = new T.Vector3(0, 0, 1).applyQuaternion(before), f1 = f0.clone().applyQuaternion(dq);
      st.headTurnDeg = +((2 * Math.acos(Math.min(1, Math.abs(dq.w))) * 180) / Math.PI).toFixed(2); st.headYawInTheRoomDeg = +(((Math.atan2(f1.x, f1.z) - Math.atan2(f0.x, f0.z)) * 180) / Math.PI).toFixed(2);
      top.updateMatrixWorld(true);
    };
    window.__BT = st;
  }
  if (paint && !window.__PAINTED) {
    const done = [];
    head.traverse((o) => { if (!o.isMesh) return; const ms = Array.isArray(o.material) ? o.material : [o.material];
      const nm = ms.map((m) => { if (!m || !m.map) return m; const e = { draw: o.name, material: m.name, pointColours: m.vertexColors, hadNormalPicture: Boolean(m.normalMap), roughnessWas: m.roughness, hadRoughnessPicture: Boolean(m.roughnessMap) }; done.push(e);
        if (paint === "colour") return new T.MeshBasicMaterial({ map: m.map, vertexColors: m.vertexColors, side: m.side, toneMapped: false });
        m.map = null; m.color.setRGB(grey, grey, grey, T.SRGBColorSpace); m.roughnessMap = null; m.metalnessMap = null; m.roughness = 0.72; m.metalness = 0; m.needsUpdate = true; return m; });
      o.material = Array.isArray(o.material) ? nm : nm[0]; });
    window.__PAINTED = done;
  }
  // The game sets the lamp's castShadow again on every frame it draws (src/world/lights.ts, `lamp.castShadow = live.lamp > 0`), so a plain
  // `castShadow = false` before the still is undone by the still itself (MEASURED: 0 px changed). The property is PINNED on the light's own object.
  if (noShadow && !window.__NOSH) { let top = window.__WORLD_ROOT; while (top.parent) top = top.parent; const names = []; top.traverse((o) => { if (o.isLight && o.shadow) { if (o.castShadow) names.push(o.name); Object.defineProperty(o, "castShadow", { get: () => false, set: () => {}, configurable: true }); } }); window.__NOSH = names; }
  const turn = new T.Quaternion().setFromEuler(new T.Euler((v.pitch * Math.PI) / 180, (v.yaw * Math.PI) / 180, 0, "YXZ"));
  // THE FLAW FOUND (round 25): the page's own look reads where the man's EYES stand in the room (src/scenes/<man>/built/man.ts, the second reading of the
  // face) and turns his neck and head by it. The pivot carries the eyes with the head, so the mount's turn IN the still depends on the pivot's turn, while
  // the pivot was set from the mount's turn as the still BEFORE left it. --settle N (3 unless given; 0 = as the tool was): the pivot is set again from the
  // mount's turn as the still left it and the still drawn again, up to N times more, until the head's turn in the room is within 0.02 degrees of the one asked.
  const deg = (qa, qb) => +((2 * Math.acos(Math.min(1, Math.abs(qa.dot(qb)))) * 180) / Math.PI).toFixed(4);
  const qw = new T.Quaternion().setFromEuler(new T.Euler(0, -Math.PI / 2, 0)).multiply(turn);      // the head's whole turn in the room: at 0:0 it faces [-1, 0, 0] level, his left to +z (the faces' owner's numbers for Donnie's seat)
  const eyesAt = () => { const l = head.getObjectByName("eyeball_L"); const r = head.getObjectByName("eyeball_R"); if (!l || !r) return null; return l.getWorldPosition(new T.Vector3()).add(r.getWorldPosition(new T.Vector3())).multiplyScalar(0.5).toArray().map((x) => +x.toFixed(4)); };
  const passes = []; let url = null;
  for (let pass = 0; ; pass++) {
    window.__WORLD_ROOT.updateMatrixWorld(true);
    const before = pivot.parent.getWorldQuaternion(new T.Quaternion());
    if (onTop) pivot.quaternion.copy(turn);
    else pivot.quaternion.copy(before.clone().invert().multiply(qw).multiply(head.quaternion.clone().invert()));
    url = window.vrPoker.still("eyes", 33);
    window.__WORLD_ROOT.updateMatrixWorld(true);
    const after = pivot.parent.getWorldQuaternion(new T.Quaternion());
    const e = { pass, mountsTurnMovedInTheStillDeg: deg(before, after), midOfTheEyesInTheRoomM: eyesAt() };
    if (!onTop) e.headsTurnOffTheOneAskedDeg = deg(head.getWorldQuaternion(new T.Quaternion()), qw);
    passes.push(e);
    if (boneTurn) { if ((pass > 0 && e.mountsTurnMovedInTheStillDeg <= 0.02) || pass >= settle) break; continue; }
    if (onTop || e.headsTurnOffTheOneAskedDeg <= 0.02 || pass >= settle) break;
  }
  let cast = null;
  if (castRows.length) {      // from points of the named rows of the head's draw toward the lamp's place as the page has it after the still
    let top = window.__WORLD_ROOT; while (top.parent) top = top.parent;
    const lamp = top.getObjectByName("world.light.lamp"); const L = lamp.getWorldPosition(new T.Vector3());
    let mesh = null; head.traverse((o) => { if (o.isMesh && o.name === "head") mesh = o; });
    const idx = mesh.geometry.index.array; const at = (i) => mesh.getVertexPosition(i, new T.Vector3()).applyMatrix4(mesh.matrixWorld);
    const nat = (i) => new T.Vector3().fromBufferAttribute(mesh.geometry.attributes.normal, i).transformDirection(mesh.matrixWorld);
    const casters = []; const all = []; top.traverse((o) => { if (o.isMesh && o.visible) { let v = true; for (let p = o.parent; p; p = p.parent) if (!p.visible) v = false; if (!v) return; all.push(o); if (o.castShadow) casters.push(o); } });
    const mats = new Map(); for (const o of all) for (const m of (Array.isArray(o.material) ? o.material : [o.material])) if (m && !mats.has(m)) { mats.set(m, m.side); m.side = T.DoubleSide; }
    const rc = new T.Raycaster(); const r3 = (x) => +x.toFixed(2);
    const bary = []; const n = 6; for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const a = (i + 0.02) / (n + 0.06), b = (j + 0.02) / (n + 0.06); bary.push([a, b, 1 - a - b]); }
    cast = { lampPlaceInTheRoomM: L.toArray().map((x) => +x.toFixed(4)), lampCastsNow: lamp.castShadow, lampShadow: { mapPx: lamp.shadow.mapSize.x, bias: lamp.shadow.bias, normalBiasM: lamp.shadow.normalBias, radius: lamp.shadow.radius }, headDrawCasts: mesh.castShadow, headDrawTakesShadow: mesh.receiveShadow,
      meshesThatCast: casters.length, meshesSeen: all.length, samplesARow: bary.length, rows: {} };
    const lights = []; top.traverse((o) => { if (!o.isLight) return; const e = { name: o.name, type: o.type, strength: +o.intensity.toFixed(4), colour: o.color ? o.color.toArray().map((x) => +x.toFixed(3)) : null, casts: o.castShadow, placeM: o.getWorldPosition(new T.Vector3()).toArray().map((x) => +x.toFixed(4)) };
      if (o.isSpotLight) { e.aimM = o.target.getWorldPosition(new T.Vector3()).toArray().map((x) => +x.toFixed(4)); e.coneHalfAngleDeg = +(o.angle * 180 / Math.PI).toFixed(2); e.penumbra = o.penumbra; e.reachM = o.distance; e.decay = o.decay; }
      if (o.isHemisphereLight) e.groundColour = o.groundColor.toArray().map((x) => +x.toFixed(3));
      lights.push(e); }); cast.lights = lights;
    for (const row of castRows) {
      const [A, B, C] = [0, 1, 2].map((k) => at(idx[3 * row + k])); const [NA, NB, NC] = [0, 1, 2].map((k) => nat(idx[3 * row + k]));
      const fn = new T.Vector3().crossVectors(B.clone().sub(A), C.clone().sub(A)).normalize(); const mid = A.clone().add(B).add(C).multiplyScalar(1 / 3); const toL = L.clone().sub(mid); const far = toL.length(); toL.normalize();
      const o_ = { middleInTheRoomM: mid.toArray().map((x) => +x.toFixed(4)), lampAwayM: +far.toFixed(4), facingDotToLamp: +fn.dot(toL).toFixed(3), pointNormalsDotToLamp: [NA, NB, NC].map((v) => +v.dot(toL).toFixed(3)), samplesWithACasterInTheWay: 0, samplesWithTheHeadsOwnDrawInTheWay: 0, casters: {}, headRows: {}, otherMeshesThatDoNotCast: {} };
      o_.toEachLitLight = {};      // for every spot, point or directional light with strength over 0: is the row's middle inside its cone, and the dot of the row's facing and of its three points' normals with the way to the light
      top.traverse((o) => { if (!o.isLight || !(o.intensity > 0) || o.isAmbientLight || o.isHemisphereLight) return; const lp = o.getWorldPosition(new T.Vector3());
        const way = o.isDirectionalLight ? lp.clone().sub(o.target.getWorldPosition(new T.Vector3())).normalize() : lp.clone().sub(mid).normalize(); const e = { strength: +o.intensity.toFixed(4), awayM: +lp.distanceTo(mid).toFixed(4), facingDot: +fn.dot(way).toFixed(3), pointNormalsDot: [NA, NB, NC].map((v) => +v.dot(way).toFixed(3)) };
        if (o.isSpotLight) { const ax = o.target.getWorldPosition(new T.Vector3()).sub(lp).normalize(); const ang = Math.acos(Math.max(-1, Math.min(1, ax.dot(way.clone().negate())))) * 180 / Math.PI; e.angleOffTheSpotsAxisDeg = +ang.toFixed(2); e.coneHalfAngleDeg = +(o.angle * 180 / Math.PI).toFixed(2); e.insideTheCone = ang < o.angle * 180 / Math.PI; }
        o_.toEachLitLight[o.name || o.type] = e; });
      for (const [a, b, c] of bary) {
        const P0 = A.clone().multiplyScalar(a).addScaledVector(B, b).addScaledVector(C, c); const d = L.clone().sub(P0); const len = d.length(); d.normalize();
        rc.set(P0.clone().addScaledVector(d, 1e-5), d); rc.near = 0; rc.far = len;
        let anyCaster = false, anyHead = false;
        for (const h of rc.intersectObjects(all, false)) {
          if (h.object === mesh && h.faceIndex === row) continue;
          const mm = h.distance * 1000; const over = mm * Math.abs(d.dot(fn));
          const put = (bag, key, extra) => { const e = bag[key] || (bag[key] = { samples: 0, alongTheRayMm: [1e9, 0], overTheRowsPlaneMm: [1e9, 0], ...extra }); if (e._last !== P0) { e.samples++; e._last = P0; } e.alongTheRayMm = [Math.min(e.alongTheRayMm[0], r3(mm)), Math.max(e.alongTheRayMm[1], r3(mm))]; e.overTheRowsPlaneMm = [Math.min(e.overTheRowsPlaneMm[0], r3(over)), Math.max(e.overTheRowsPlaneMm[1], r3(over))]; };
          if (h.object === mesh) { anyHead = true; put(o_.headRows, String(h.faceIndex), {}); }
          else if (h.object.castShadow) { anyCaster = true; put(o_.casters, h.object.name || "(no name)", { under: h.object.parent ? h.object.parent.name : null }); }
          else put(o_.otherMeshesThatDoNotCast, h.object.name || "(no name)", { under: h.object.parent ? h.object.parent.name : null });
        }
        if (anyCaster) o_.samplesWithACasterInTheWay++; if (anyHead) o_.samplesWithTheHeadsOwnDrawInTheWay++;
      }
      for (const bag of [o_.casters, o_.headRows, o_.otherMeshesThatDoNotCast]) for (const e of Object.values(bag)) delete e._last;
      cast.rows[row] = o_;
    }
    for (const [m, sd] of mats) m.side = sd;
  }
  const q = head.getWorldQuaternion(new T.Quaternion()); const f = new T.Vector3(0, 0, 1).applyQuaternion(q); const p = pivot.getWorldPosition(new T.Vector3());
  return { boneTurn: window.__BT ? { ...window.__BT, last: undefined } : null, url, painted: paint ? { how: paint, greySrgb: paint === "grey" ? grey : null, draws: window.__PAINTED } : null, lightsWhoseShadowWasPinnedOff: noShadow ? window.__NOSH : null, cast, stillsOfThisView: passes, headsForwardInTheRoom: f.toArray().map((x) => +x.toFixed(4)), centreInTheRoomM: p.toArray().map((x) => +x.toFixed(4)), headUnderThePivot: head.parent === pivot, headLocal: { position: head.position.toArray().map((x) => +x.toFixed(5)), quaternion: head.quaternion.toArray().map((x) => +x.toFixed(5)) } };
}, { v, onTop, noShadow, castRows, paint, grey, settle, boneTurn });
const record = (file, extra) => fs.writeFileSync(file + ".record.json", JSON.stringify({ tool: "pipeline/heads/donnie/tripo/second_builder/game_three_views_root_named_at_every_place.mjs", drawer: DRAWER, checkout: { commit, filesThatDifferFromTheCommit: changes },
  shadowsPinnedOff: noShadow, page: `?mode=capture&tier=${tier}&preset=hand.before-draw${query ? "&" + query : ""}, take of seed ${seed}, frame 33, view eyes`, tier, format, camera: { placeM: place, aimM: aim, fovDeg: fov }, centreInTheHeadFileM: centre, lookJsonSha256: sha(path.join(root, "config/look.json")), ...extra }, null, 1) + "\n");
let code = 0;
try {
  for (const [name, file] of Object.entries(heads)) {
    const { ctx, page, errors, served, stood } = await open(file);
    let levelled = null;
    if (normalMips[name]) {   // hand-made levels of the normal picture (normal_levels.py): every level given, none made by the card
      const dir = normalMips[name]; const files = fs.readdirSync(dir).filter((x) => /^n\d+\.png$/.test(x)).sort((p, q) => Number(p.slice(1, -4)) - Number(q.slice(1, -4)));
      const levels = files.map((x) => "data:image/png;base64," + fs.readFileSync(path.join(dir, x)).toString("base64"));
      levelled = await page.evaluate(async ({ levels, man }) => {
        const T = window.__THREE_REF; const mips = [];
        for (const u of levels) { const b = await createImageBitmap(await (await fetch(u)).blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" }); const c = new OffscreenCanvas(b.width, b.height); const x = c.getContext("2d"); x.drawImage(b, 0, 0); const d = x.getImageData(0, 0, b.width, b.height); mips.push({ data: new Uint8Array(d.data.buffer), width: b.width, height: b.height }); }
        const on = [];
        window.__HV.head.traverse((o) => { if (!o.isMesh) return; for (const m of (Array.isArray(o.material) ? o.material : [o.material])) if (m && m.name === man + "_clay_face" && m.normalMap) { const old = m.normalMap; const tex = new T.DataTexture(mips[0].data, mips[0].width, mips[0].height, T.RGBAFormat, T.UnsignedByteType); tex.mipmaps = mips; tex.generateMipmaps = false; tex.minFilter = T.LinearMipmapLinearFilter; tex.magFilter = T.LinearFilter; tex.flipY = false; tex.colorSpace = old.colorSpace; tex.wrapS = old.wrapS; tex.wrapT = old.wrapT; tex.channel = old.channel; tex.anisotropy = old.anisotropy; tex.needsUpdate = true; m.normalMap = tex; m.needsUpdate = true; on.push({ draw: o.name, material: m.name, pictureWasPx: old.image ? old.image.width : null, oldPicturesFlipY: old.flipY }); } });
        return { levels: mips.map((q) => q.width), on };
      }, { levels, man });
      levelled.from = dir; if (!levelled.on.length) throw new Error("no material " + man + "_clay_face with a normal picture to put the levels on");
    }
    let folded = null;
    if (roughMips[name]) {   // hand-made roughness mips (rough_fold_mips.py) put on the head's face material: a picture whose every level is given, the material's roughness factor set to 1 (the picture holds the roughness itself)
      const dir = roughMips[name]; const files = fs.readdirSync(dir).filter((x) => /^r\d+\.png$/.test(x)).sort((p, q) => Number(p.slice(1, -4)) - Number(q.slice(1, -4)));
      const levels = files.map((x) => "data:image/png;base64," + fs.readFileSync(path.join(dir, x)).toString("base64"));
      folded = await page.evaluate(async ({ levels, man }) => {
        const T = window.__THREE_REF; const mips = [];
        for (const u of levels) { const b = await createImageBitmap(await (await fetch(u)).blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" }); const c = new OffscreenCanvas(b.width, b.height); const x = c.getContext("2d"); x.drawImage(b, 0, 0); const d = x.getImageData(0, 0, b.width, b.height); mips.push({ data: new Uint8Array(d.data.buffer), width: b.width, height: b.height }); }
        const tex = new T.DataTexture(mips[0].data, mips[0].width, mips[0].height, T.RGBAFormat, T.UnsignedByteType); tex.mipmaps = mips; tex.generateMipmaps = false; tex.minFilter = T.LinearMipmapLinearFilter; tex.magFilter = T.LinearFilter; tex.flipY = false; tex.colorSpace = T.NoColorSpace;
        const on = [];
        window.__HV.head.traverse((o) => { if (!o.isMesh) return; for (const m of (Array.isArray(o.material) ? o.material : [o.material])) if (m && m.name === man + "_clay_face" && m.normalMap) { tex.wrapS = m.normalMap.wrapS; tex.wrapT = m.normalMap.wrapT; tex.channel = m.normalMap.channel; const was = m.roughness; m.roughnessMap = tex; m.roughness = 1; m.needsUpdate = true; on.push({ draw: o.name, material: m.name, roughnessFactorWas: was, roughnessFactorNow: 1, normalPicturePx: m.normalMap.image ? m.normalMap.image.width : null }); } });
        tex.needsUpdate = true;
        return { levels: mips.map((q) => q.width), firstLevelsFirstTexel: Array.from(mips[0].data.slice(0, 4)), on };
      }, { levels, man });
      folded.from = dir; if (!folded.on.length) throw new Error("no material " + man + "_clay_face with a normal picture to put the roughness mips on");
    }
    let tiled = null;
    if (strandTile[name]) {
      const tile = JSON.parse(fs.readFileSync(strandTile[name], "utf8"));
      tiled = await page.evaluate(({ tile }) => {
        const T = window.__THREE_REF; const n = tile.slopes.length; const data = new Uint8Array(n * 4 * 4);
        for (let y = 0; y < 4; y++) for (let x = 0; x < n; x++) { const v = Math.max(0, Math.min(255, Math.round((tile.slopes[x] * 0.5 + 0.5) * 255))); const o = (y * n + x) * 4; data[o] = v; data[o + 1] = v; data[o + 2] = v; data[o + 3] = 255; }
        const tex = new T.DataTexture(data, n, 4, T.RGBAFormat, T.UnsignedByteType); tex.wrapS = T.RepeatWrapping; tex.wrapT = T.RepeatWrapping; tex.magFilter = T.LinearFilter; tex.minFilter = T.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.colorSpace = T.NoColorSpace; tex.needsUpdate = true;
        const on = [];
        window.__HV.head.traverse((o) => {
          if (!o.isMesh || !o.geometry.attributes._flow) return;
          const ms = Array.isArray(o.material) ? o.material : [o.material]; const lean = Boolean(o.geometry.attributes._flowlean) && !tile.noLean; const bend = Boolean(o.geometry.attributes._flowg) && !tile.noBend;   // road (1), kind tl12 (tools/strand_flow_bend_trial.py): a third point row _FLOWG (three numbers: c's own direction and rate at the point); c at a px is then the points' straight forecasts of it mixed by the px's place in its row, so its level lines bend inside a row; "noBend": true in the tile leaves it unread
            // a second point row _FLOWLEAN (0 to 1) weakens the tile's lean where it is small; "noLean": true in the tile leaves it unread
          for (const m of ms) {
            if (!m || m.__tiled) continue; m.__tiled = true; const old = m.onBeforeCompile; const oldKey = m.customProgramCacheKey;
            m.onBeforeCompile = function (sh, r) {
              if (old) old.call(this, sh, r);
              if (!sh.fragmentShader.includes("#include <normal_fragment_maps>") || !sh.vertexShader.includes("#include <begin_vertex>")) throw new Error("the head's material has no place to lean the normal");
              sh.uniforms.uStrandTile = { value: tex }; sh.uniforms.uStrandTileM = { value: tile.tileM }; sh.uniforms.uStrandSlope = { value: tile.maxSlope };
              sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute float _flow;\nvarying float vStrandFlow;\nvarying float vStrandLean;" + (lean ? "\nattribute float _flowlean;" : "") + (bend ? "\nattribute vec3 _flowg;\nvarying vec3 vStrandG;\nvarying vec3 vStrandP;" : "")).replace("#include <begin_vertex>", "#include <begin_vertex>\nvStrandFlow = " + (bend ? "_flow - dot(_flowg, position)" : "_flow") + ";\nvStrandLean = " + (lean ? "_flowlean" : "1.0") + ";" + (bend ? "\nvStrandG = _flowg;\nvStrandP = position;" : ""));
              sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vStrandFlow;\nvarying float vStrandLean;\nuniform sampler2D uStrandTile;\nuniform float uStrandTileM;\nuniform float uStrandSlope;" + (bend ? "\nvarying vec3 vStrandG;\nvarying vec3 vStrandP;" : ""))
                .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n{\n  vec3 sp_ = -vViewPosition; vec3 dpx_ = dFdx(sp_); vec3 dpy_ = dFdy(sp_); vec3 r1_ = cross(dpy_, normal); vec3 r2_ = cross(normal, dpx_); float det_ = dot(dpx_, r1_);\n  float c_ = " + (bend ? "vStrandFlow + dot(vStrandG, vStrandP)" : "vStrandFlow") + ";\n  if (abs(det_) > 1e-14) {\n    vec3 gc_ = (dFdx(c_) * r1_ + dFdy(c_) * r2_) / det_;\n    float s_ = (texture2D(uStrandTile, vec2(c_ / uStrandTileM, 0.5)).r * 2.0 - 1.0) * uStrandSlope * vStrandLean;\n    normal = normalize(normal - s_ * gc_);\n  }\n}");
            };
            m.customProgramCacheKey = function () { return (oldKey ? oldKey.call(this) : "") + "|strandTile" + (lean ? "|lean" : "") + (bend ? "|bend" : ""); };
            m.needsUpdate = true; on.push({ draw: o.name, material: m.name, hadItsOwnPatch: Boolean(old), leanRowRead: lean, bendRowRead: bend, flowLeastMost: [o.geometry.attributes._flow.array.reduce((p, q) => Math.min(p, q), 1e9), o.geometry.attributes._flow.array.reduce((p, q) => Math.max(p, q), -1e9)] });
          }
        });
        return { tileM: tile.tileM, maxSlope: tile.maxSlope, texels: n, on };
      }, { tile });
      tiled.from = strandTile[name]; tiled.sha256 = sha(strandTile[name]); if (!tiled.on.length) throw new Error("no draw of the head carries the point row _FLOW");
    }
    const tileBiased = tileBias !== null ? await page.evaluate(({ bias }) => {
      const on = []; window.__TILE_BIASED = []; const was = "texture2D(uStrandTile, vec2(c_ / uStrandTileM, 0.5))"; const is = "texture2D(uStrandTile, vec2(c_ / uStrandTileM, 0.5), " + Number(bias).toFixed(3) + ")";
      window.__HV.head.traverse((o) => { if (!o.isMesh) return; for (const m of (Array.isArray(o.material) ? o.material : [o.material])) { if (!m || m.__tileBiased) continue; m.__tileBiased = true; const old = m.onBeforeCompile; const oldKey = m.customProgramCacheKey;
        m.onBeforeCompile = function (sh, r) { if (old) old.call(this, sh, r); const n = sh.fragmentShader.split(was).length - 1; if (n) sh.fragmentShader = sh.fragmentShader.split(was).join(is); window.__TILE_BIASED.push({ material: m.name, readsOfTheTileChanged: n }); };
        m.customProgramCacheKey = function () { return (oldKey ? oldKey.call(this) : "") + "|tileBias" + bias; }; m.needsUpdate = true; on.push({ draw: o.name, material: m.name, hadItsOwnPatch: Boolean(old) }); } });
      return { how: "the page's own read of its strand tile given a level bias", bias: Number(bias), on };
    }, { bias: tileBias }) : null;
    const tileLevel = tileFirstLevel ? await page.evaluate(() => {
      const T = window.__THREE_REF; const on = []; window.__TILE_SEEN = [];
      window.__HV.head.traverse((o) => { if (!o.isMesh) return; for (const m of (Array.isArray(o.material) ? o.material : [o.material])) { if (!m || m.__tileFirst) continue; m.__tileFirst = true; const old = m.onBeforeCompile; const oldKey = m.customProgramCacheKey;
        m.onBeforeCompile = function (sh, r) { if (old) old.call(this, sh, r); const u = sh.uniforms.uStrandTile; if (u && u.value) { const t = u.value; window.__TILE_SEEN.push({ material: m.name, minFilterWas: t.minFilter, px: t.image ? [t.image.width, t.image.height] : null }); t.minFilter = T.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; } };
        m.customProgramCacheKey = function () { return (oldKey ? oldKey.call(this) : "") + "|tileFirstLevel"; }; m.needsUpdate = true; on.push({ draw: o.name, material: m.name, hadItsOwnPatch: Boolean(old) }); } });
      return { how: "the page's own strand tile read at its first level only (minFilter linear)", on };
    }) : null;
    const parted = part ? await putPart(page) : null;
    const firstLevel = colourFirstLevel ? await page.evaluate(({ nearest }) => { const T = window.__THREE_REF; const on = []; window.__HV.head.traverse((o) => { if (!o.isMesh) return; for (const m of (Array.isArray(o.material) ? o.material : [o.material])) if (m && m.map) { const was = m.map.minFilter; const magWas = m.map.magFilter; m.map.minFilter = nearest ? T.NearestFilter : T.LinearFilter; if (nearest) m.map.magFilter = T.NearestFilter; m.map.generateMipmaps = false; m.map.needsUpdate = true; m.needsUpdate = true; on.push({ draw: o.name, material: m.name, minFilterWas: was, minFilterNow: m.map.minFilter, magFilterWas: magWas, magFilterNow: m.map.magFilter, picturePx: m.map.image ? m.map.image.width : null }); } }); return { how: "the colour picture at its first level only" + (nearest ? ", the nearest texel alone" : ""), on }; }, { nearest: colourNearest }) : null;
    for (const cam of (cams.length ? cams : [null])) for (const pose of (face ? ["rest", face.name] : ["rest"]).filter((q) => !posesOnly || posesOnly.includes(q))) {
      if (cam) await page.evaluate(({ place, aim, fov }) => window.vrPoker.setCamera(place, aim, fov), { place: moved(place, cam), aim: moved(cam.aim, cam), fov: cam.fov });
      const heldOn = await page.evaluate(({ shapes }) => { window.__FACE = shapes; return window.__HELD; }, { shapes: pose === "rest" ? null : face.shapes });
      for (const v of views) {
        const r = await drawView(page, v); const f = cam ? `${out}/${name}.${tier}.${cam.name}.${pose}.${v.name}.png` : `${out}/${name}.${tier}.${v.name}.png`; fs.writeFileSync(f, pngOf(r.url)); delete r.url;
        record(f, { ...(cam ? { camera: { name: cam.name, placeM: place, aimM: cam.aim, fovDeg: cam.fov, headsRiseDrawnAsTheCameraLoweredM: cam.rise, headsStepToTheCamerasRightDrawnAsTheCameraMovedLeftM: cam.side } } : {}), roughnessMipsPutOn: folded, normalLevelsPutOn: levelled, strandTilePutOn: tiled, pagesStats: await page.evaluate(() => { try { return window.vrPoker && window.vrPoker.stats ? window.vrPoker.stats() : null; } catch (e) { return String(e); } }), pagesTileBias: tileBiased ? { ...tileBiased, seenAtCompile: await page.evaluate(() => window.__TILE_BIASED) } : null, pagesTileFirstLevel: tileLevel ? { ...tileLevel, tileSeenAtCompile: await page.evaluate(() => window.__TILE_SEEN) } : null, lightPartPutOn: parted, colourFirstLevelPutOn: firstLevel, man, head: { file, sha256: sha(file), bytes: fs.statSync(file).size, timesAsked: served }, cameraOfThisStill: cam, pose, faceHeld: pose === "rest" ? null : { ...face, onDraws: heldOn }, view: v, turn: onTop ? "on top of the page's own" : "the head's whole turn in the room", stood, asDrawn: r, pageErrors: errors });
        console.log(JSON.stringify({ wrote: f, view: v, forward: r.headsForwardInTheRoom, stills: r.stillsOfThisView, under: r.headUnderThePivot, errors: errors.length }));
      }
    }
    await ctx.close();
  }
  if (his) {
    const { ctx, page, errors, stood } = await open(null);
    const info = await page.evaluate(async ({ port, hisShader }) => {
      const { head } = window.__HV;
      const { GLTFLoader } = await import("/@id/three/examples/jsm/loaders/GLTFLoader.js");
      const raw = (await new GLTFLoader().loadAsync(`http://127.0.0.1:${port}/his.glb`)).scene; raw.name = "his_file";
      let tris = 0; raw.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; tris += o.geometry.index.count / 3; } });
      let shader = null;
      if (hisShader) {   // his file drawn by the built head's own material as the page has patched it by then (src/world/lights.ts patches the material named donnie_clay_face on the draw named head: felt lamp, wrap, hair grade), with his colour and normal pictures put in; his roughness picture is not carried
        let M = null; head.traverse((o) => { if (o.isMesh && o.name === "head") M = Array.isArray(o.material) ? o.material[0] : o.material; });
        const own = (k) => Object.prototype.hasOwnProperty.call(M, k);
        shader = { from: M.name, patchedOnBeforeCompile: own("onBeforeCompile"), patchedCacheKey: own("customProgramCacheKey"), roughness: M.roughness, metalness: M.metalness, draws: [] };
        raw.traverse((o) => { if (!o.isMesh) return; const h = o.material; const c = M.clone(); c.onBeforeCompile = M.onBeforeCompile; c.customProgramCacheKey = M.customProgramCacheKey; c.map = h.map; c.normalMap = h.normalMap; c.normalScale.copy(h.normalScale); c.vertexColors = false; c.needsUpdate = true; o.material = c; shader.draws.push({ draw: o.name, hisMaterial: h.name, hisRoughnessWas: h.roughness, hisRoughnessPictureDropped: Boolean(h.roughnessMap), hisMetalnessWas: h.metalness }); });
      }
      const hidden = []; for (const ch of head.children) { ch.visible = false; hidden.push(ch.name); }
      head.add(raw); head.visible = true;
      return { trianglesLoaded: tris, builtDrawsHidden: hidden, drawnByTheHeadsMaterial: shader };
    }, { port: STATIC, hisShader });
    const partedHis = part ? await putPart(page) : null;
    for (const cam of (cams.length ? cams : [null])) for (const v of views) {
      if (cam) await page.evaluate(({ place, aim, fov }) => window.vrPoker.setCamera(place, aim, fov), { place: moved(place, cam), aim: moved(cam.aim, cam), fov: cam.fov });
      const r = await drawView(page, v); const f = cam ? `${out}/his.${tier}.${cam.name}.rest.${v.name}.png` : `${out}/his.${tier}.${v.name}.png`; fs.writeFileSync(f, pngOf(r.url)); delete r.url;
      record(f, { ...(cam ? { camera: { name: cam.name, placeM: place, aimM: cam.aim, fovDeg: cam.fov, headsRiseDrawnAsTheCameraLoweredM: cam.rise, headsStepToTheCamerasRightDrawnAsTheCameraMovedLeftM: cam.side } } : {}), lightPartPutOn: partedHis, head: { file: his, sha256: sha(his), bytes: fs.statSync(his).size, howItStands: "Brandon's file from its arrays, already in the head file's frame, under <man>_head with the built head's draws hidden; " + (hisShader ? "drawn by the built head's material as the page patched it, his colour and normal pictures put in" : "its own material"), ...info }, view: v, turn: onTop ? "on top of the page's own" : "the head's whole turn in the room", stood, asDrawn: r, pageErrors: errors });
      console.log(JSON.stringify({ wrote: f, view: v, forward: r.headsForwardInTheRoom, stills: r.stillsOfThisView, info, errors: errors.length }));
    }
    await ctx.close();
  }
} catch (e) { code = 1; console.error("FAILED " + e.message); } finally { await browser.close(); stop(); }
console.log("G3DONE " + code);
process.exit(code);
