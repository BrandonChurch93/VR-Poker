// ring_still_root_named_flat_by_bit_planes.mjs (second builder; B5863 (3), Dec 10): ring_still_that_names_the_root_on_any_tip.mjs
// UNCHANGED but for --flat. FOUND on its first flat still (job 1086, MEASURED): the page's still does not give a flat colour back as it
// was set (donnie_body was set 240,176,16; no px of the flat still holds a colour within 12 of any part's), so a part cannot be told
// by its colour. HERE --flat draws, after the colour twin, one still for each bit of the parts' numbers, every part WHITE where that
// bit of its number is 1 and BLACK where 0, and one still with every part white: STILL.flat.bK.png and STILL.flat.all.png. White and
// black stay apart whatever the page does to a colour; flat_parts_px_in_a_box_by_bit_planes.py reads a px's part from them.
// The text of the tool it was made from follows.
// ring_still_that_names_the_root_on_any_tip.mjs (second builder; B5863 (2), Dec 10): ring_still_with_the_looks_from_point_and_age.mjs
// UNCHANGED but for what is said here. A new file, since stills of record were drawn by the older one.
// WHY THE OLDER ONE DID NOT READ THE HEAD ON THE JOINED TIP bfa3d3fa: it serves the page's src/world/lights.ts with one line added after
// the FIRST "while (rootObj.parent) rootObj = rootObj.parent;" (String.replace lays one). At 2e3f4fe7 the first stands at line 828, in the
// hands' scan that every frame's first calls run. At bfa3d3fa a new function holdTopMaps (line 1004) holds the string first, at line 1006,
// and is called only at line 1077, "if (menCast) holdTopMaps();": while no top light casts it never runs, window.__WORLD_ROOT is never set,
// the mount is not found, the record's eye shapes are null and --shapes throws. The hands' scan stands at line 1113 there.
// THE MEND: the line is laid after EVERY such place (replaceAll); the record says how many places held it and whether the root was named;
// with --shapes or --flat and no root the tool prints why, stops with an error and writes no still.
// ADDED, reads only: the record says where the mount stands and faces in the room and Donnie's look fields as they stood after the still.
// ADDED FLAGS: --action NAME --acted N --lasts M : his action is NAME since tick 1260-N until 1260-N+M (default idle, since 0, as before).
//   --flat : after the still the same frame is drawn again with every seen mesh, line and points of the scene in one flat colour of its
//   own (a basic material, the mesh's own side kept), then all materials are put back; STILL.flat.png, and the record lists each part's
//   colour, name, the names it hangs under and its point count. No light, no shadow, no paint: which draw covers a px, nothing else.
// ring_still_with_the_looks_from_point_and_age.mjs (second builder; B5834 (3) One): ring_still.mjs UNCHANGED but for two flags, so a
// still can stand at a look that is young (the eyes ahead of the head), as the probe look_out_weights_in_play.probe.ts found the largest
// look-out weights:  --from X,Y,Z  the point the look came from (the slice's three from-points; default: the look's own point, as before)
//                    --into N      how many ticks old the look is at the still's tick 1260 (default 180, as before).
// A new file, since stills of record were drawn by ring_still.mjs. For scratch stills; the record names this tool and the look's state.
// ring_still.mjs: the light's builder's eye closeup of Donnie (B1721 (4)(b), his note of 12:07 PM MT Dec 6), drawn in a checkout with a head
// file laid in over the page's own, for his reader pipeline/look/read_eye_ring.py (ff7d6d88a). Reads only; adds nothing to the scene.
//
//   node ring_still.mjs --root CHECKOUT --tier rough|film [--head HEAD.glb] --out STILL.png [--port N]
//                       [--place x,y,z] [--aim x,y,z] [--fov DEG] [--look x,y,z] [--px W,H] [--face NAME] [--shapes '{"jawOpen":0.5}']
// --face NAME --shapes JSON (B2041 (2)): the page first draws its own still at that state; then the shapes named are set on every mesh of his
// head that carries them, every other shape whose name does not begin with "eye" is set to 0, the eye shapes stay as the page had set them,
// the influences are held against the page's own writing while the still is drawn again, and then put back. The record names the face.
// Without the second line's flags the still is his closeup as written below, unchanged. With them the same state is drawn from another place
// (the seat: --place 0,1.25,0.898 --aim 0.827,1.26,0 --fov 17 or 8.55 --px 1280,720) with Donnie's look held on --look (the player's eyes at
// the seat) instead of on his camera. The record then says the place, aim, angle, look and size as given, and in every case the eye shapes the
// page itself had set on the head at that still (nothing is set by this tool).
//
// The page: ?mode=capture&preset=hand.before-draw&seed=1987&tier=TIER&w=640&h=640 ; after window.vrPoker.ready the state is set as his
// line sets it (tick 1260, nobody speaking, Donnie idle with no line, temper 0, no tells, his look held on [0,1.32,0.85] since 1080), the
// camera stands at [0,1.32,0.85] aimed at [0.999,1.255,-0.205] with the upright angle 6.0 degrees, and the still is the view "eyes".
// Without --head the checkout's own head file is drawn. STILL.png.record.json says the checkout's commit and changed files, the head file's
// sha256 (the one served), config/look.json's sha256, the camera and the page's errors. The page runs from vite's dev server in CHECKOUT
// (his table ran from a build of the same checkout; whether the two draw alike is read by drawing the checkout's own head and comparing
// with his table).
import { spawn, execSync } from "node:child_process";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
const flag = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; };
const root = path.resolve(flag("root", ".")); const tier = flag("tier", "rough"); const out = path.resolve(flag("out", "/tmp/ring.png"));
const head = flag("head", "") ? path.resolve(flag("head", "")) : null; const VITE = Number(flag("port", tier === "film" ? "4431" : "4433"));
const v3 = (n, d) => { const t = flag(n, ""); return t ? t.split(",").map(Number) : d; };
const PLACE = v3("place", [0, 1.32, 0.85]); const AIM = v3("aim", [0.999, 1.255, -0.205]); const FOV = Number(flag("fov", "6.0")); const LOOK = v3("look", [0, 1.32, 0.85]); const PX = v3("px", [640, 640]); const FROM = v3("from", LOOK); const INTO = Number(flag("into", "180"));
const hisOwn = !["place", "aim", "fov", "look", "px"].some((n) => process.argv.includes("--" + n));
const FLAT = process.argv.includes("--flat"); const ACTION = flag("action", "idle"); const ACTED = flag("acted", "") === "" ? null : Number(flag("acted", "0")); const LASTS = Number(flag("lasts", "0"));
const FACE = flag("face", ""); const SHAPES = FACE ? JSON.parse(flag("shapes", "{}")) : null;
const sha = (f) => createHash("sha256").update(fs.readFileSync(f)).digest("hex");
const git = (c) => execSync(`git ${c}`, { cwd: root }).toString().trim();
const { chromium } = createRequire(path.join(root, "package.json"))("playwright");
const srv = spawn("npx", ["vite", "--port", String(VITE), "--strictPort", "--bypass-lock"], { cwd: root, stdio: "ignore", detached: true });
const stop = () => { try { process.kill(-srv.pid); } catch { /* gone */ } };
for (let i = 0; i < 60; i++) { try { await fetch(`http://127.0.0.1:${VITE}/`); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
// --drawer gl: a second drawer (run under xvfb-run -a): ANGLE on the machine's own GL (Mesa's llvmpipe here) instead of SwiftShader
const DRAWER = flag("drawer", "swiftshader");
const browser = await chromium.launch(DRAWER === "gl" ? { headless: false, args: ["--use-gl=angle", "--use-angle=gl", "--enable-webgl", "--ignore-gpu-blocklist", "--disable-gpu-sandbox", "--no-sandbox"] } : { args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
try {
  const ctx = await browser.newContext({ viewport: { width: 960, height: 960 } }); const page = await ctx.newPage();
  const errors = []; page.on("pageerror", (e) => errors.push(String(e).slice(0, 300))); let served = 0; let hookPlaces = null;
  if (head) await page.route(`**/assets/men/donnie-head.${tier}.glb*`, (route) => { served++; return route.fulfill({ status: 200, contentType: "model/gltf-binary", body: fs.readFileSync(head) }); });
  // only with the seat's flags: the page's own src/world/lights.ts is served with one line added that names the scene's root on window, so the
  // eye shapes and the balls' turn the page had set can be READ after the still (nothing is set; the light's closeup is served untouched)
  if (!hisOwn) await page.route("**/src/world/lights.ts*", async (route) => {
    const resp = await route.fetch();
    const HOOK = "while (rootObj.parent) rootObj = rootObj.parent;"; const text = await resp.text(); hookPlaces = text.split(HOOK).length - 1;
    const body = text.replaceAll(HOOK, HOOK + " window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;");
    return route.fulfill({ response: resp, body });
  });
  const url = `?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=${PX[0]}&h=${PX[1]}`;
  await page.goto(`http://127.0.0.1:${VITE}/${url}`, { waitUntil: "domcontentloaded", timeout: 300000 });
  await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 600000 });
  await page.evaluate(() => window.vrPoker.ready);
  const { shapesSetOnMeshes, data, eyeShapes, ballsTurnDeg, ballsPlaceM, lights, ballsInTheRoom, flat, mountInTheRoom, lookFields, noRoot } = await page.evaluate(({ PLACE, AIM, FOV, LOOK, SHAPES, FROM, INTO, FLAT, ACTION, ACTED, LASTS }) => {
    const api = window.vrPoker, w = api.state(); w.tick = 1260; w.talk.speaking.length = 0; const m = w.men.Donnie; m.lineId = m.lastLineId = null; m.lineSince = m.lineUntil = 0;
    m.action = ACTION; m.actionSince = ACTED === null ? 0 : 1260 - ACTED; m.actionUntil = ACTED === null ? 0 : 1260 - ACTED + LASTS; m.temper = 0; m.tells = [];
    m.lookPoint = LOOK; m.lookFromPoint = m.lookFromEyes = m.lookFromShoulders = m.lookFromStand = FROM; m.lookSince = 1260 - INTO;
    api.setCamera(PLACE, AIM, FOV); let data = api.still("eyes"); const eyeShapes = {};
    const mount = window.__WORLD_ROOT && window.__WORLD_ROOT.getObjectByName("donnie_head_mount");
    if (mount) mount.traverse((o) => { if (o.isMesh && o.morphTargetDictionary) for (const [k, i] of Object.entries(o.morphTargetDictionary)) if (k.startsWith("eye") && o.morphTargetInfluences[i]) eyeShapes[k] = +o.morphTargetInfluences[i].toFixed(4); });
    let shapesSetOnMeshes = null; let flat = null;
    if ((SHAPES || FLAT) && !mount) return { noRoot: true };
    const drawFlat = () => {
      const root = window.__WORLD_ROOT, T = window.__THREE_REF; const parts = [], kept = [];
      const seen = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
      root.traverse((o) => {
        if (!(o.isMesh || o.isLine || o.isPoints) || !seen(o)) return;
        const i = parts.length + 1; const c = [16 + 32 * (i % 8), 16 + 32 * (Math.floor(i / 8) % 8), 16 + 32 * (Math.floor(i / 64) % 8)];
        const chain = []; for (let p = o.parent; p; p = p.parent) chain.push(p.name || p.type);
        const was = Array.isArray(o.material) ? o.material[0] : o.material;
        parts.push({ i, colour: c, name: o.name, kind: o.type, under: chain.slice(0, 8).join(" < "), points: o.geometry && o.geometry.attributes.position ? o.geometry.attributes.position.count : null, material: was ? was.name : null, renderOrder: o.renderOrder });
        kept.push([o, o.material]);
        const col = new T.Color().setRGB(c[0] / 255, c[1] / 255, c[2] / 255, T.SRGBColorSpace);
        o.material = o.isPoints ? new T.PointsMaterial({ color: col, size: was && was.size ? was.size : 1, sizeAttenuation: was ? !!was.sizeAttenuation : true, toneMapped: false, fog: false }) : o.isLine ? new T.LineBasicMaterial({ color: col, toneMapped: false, fog: false }) : new T.MeshBasicMaterial({ color: col, side: was ? was.side : T.FrontSide, toneMapped: false, fog: false });
      });
      let png; const planes = []; let all = null; const bits = Math.ceil(Math.log2(parts.length + 1));
      try {
        png = api.still("eyes");
        for (let b = 0; b <= bits; b++) { kept.forEach(([o], j) => { const on = b === bits || ((parts[j].i >> b) & 1) === 1; o.material.color.setRGB(on ? 1 : 0, on ? 1 : 0, on ? 1 : 0); }); const p = api.still("eyes"); if (b === bits) all = p; else planes.push(p); }
      } finally { for (const [o, mat] of kept) { const mine = o.material; o.material = mat; if (mine && mine !== mat && mine.dispose) mine.dispose(); } }
      return { png, parts, planes, all };
    };
    if (FLAT && !SHAPES) flat = drawFlat();
    if (SHAPES) {
      if (!mount) throw new Error("no donnie_head_mount");
      const meshes = []; mount.traverse((o) => { if (o.isMesh && o.morphTargetDictionary) meshes.push(o); }); shapesSetOnMeshes = {};
      const kept = meshes.map((m) => m.morphTargetInfluences.slice());
      for (const m of meshes) for (const [k, i] of Object.entries(m.morphTargetDictionary)) { if (k in SHAPES) { m.morphTargetInfluences[i] = SHAPES[k]; shapesSetOnMeshes[k] = (shapesSetOnMeshes[k] ?? 0) + 1; } else if (!k.startsWith("eye")) m.morphTargetInfluences[i] = 0; }
      const real = meshes.map((m) => m.morphTargetInfluences);
      meshes.forEach((m) => { m.morphTargetInfluences = new Proxy(m.morphTargetInfluences, { set: () => true }); });
      try { data = api.still("eyes"); if (FLAT) flat = drawFlat(); } finally { meshes.forEach((m, i) => { m.morphTargetInfluences = real[i]; for (let k = 0; k < kept[i].length; k++) m.morphTargetInfluences[k] = kept[i][k]; }); }
    }
    const ballsTurnDeg = {}; const T = window.__THREE_REF;
    if (mount && T) for (const n of ["eyeball_L", "eyeball_R"]) { const b = mount.getObjectByName(n); if (b) { const e = new T.Euler().setFromQuaternion(b.quaternion, "YXZ"); ballsTurnDeg[n] = { downInTheNodesOwnAxes: +((e.x * 180) / Math.PI).toFixed(2), toHisLeft: +((e.y * 180) / Math.PI).toFixed(2) }; } }
    const lights = []; const root = window.__WORLD_ROOT;
    if (root && T) { root.updateMatrixWorld(true); root.traverse((o) => { if (o.isLight) { const p = o.getWorldPosition(new T.Vector3()); lights.push({ kind: o.type, name: o.name, strength: +o.intensity.toFixed(4), colour: "#" + o.color.getHexString(), placeM: p.toArray().map((v) => +v.toFixed(3)), castsShadow: !!o.castShadow, seen: o.visible }); } }); }
    const ballsPlaceM = {}; if (mount && T) for (const n of ["eyeball_L", "eyeball_R"]) { const b = mount.getObjectByName(n); if (b) ballsPlaceM[n] = b.getWorldPosition(new T.Vector3()).toArray().map((v) => +v.toFixed(5)); }
    // B1919 (2) (a): where each ball and what it hangs on stand in the room at the still (read only), for eye_aim.py
    const ballsInTheRoom = {}; if (mount && T) for (const n of ["eyeball_L", "eyeball_R"]) { const b = mount.getObjectByName(n); if (b) ballsInTheRoom[n] = { world: b.matrixWorld.elements.map((v) => +v.toFixed(7)), hangsOn: b.parent.name, hangsOnWorld: b.parent.matrixWorld.elements.map((v) => +v.toFixed(7)), turn: b.quaternion.toArray().map((v) => +v.toFixed(7)) }; }
    let mountInTheRoom = null; if (mount && T) { mount.updateWorldMatrix(true, false); const q = mount.getWorldQuaternion(new T.Quaternion()); mountInTheRoom = { placeM: mount.getWorldPosition(new T.Vector3()).toArray().map((v) => +v.toFixed(5)), faces: new T.Vector3(0, 0, 1).applyQuaternion(q).toArray().map((v) => +v.toFixed(5)), up: new T.Vector3(0, 1, 0).applyQuaternion(q).toArray().map((v) => +v.toFixed(5)) }; }
    const lookFields = {}; for (const k of ["action", "actionSince", "actionUntil", "lookPoint", "lookFromPoint", "lookFromEyes", "lookFromShoulders", "lookFromStand", "lookSince", "lineId", "variant"]) lookFields[k] = m[k] === undefined ? "not there" : m[k];
    lookFields.before = m.before ? { action: m.before.action, since: m.before.since } : m.before === undefined ? "not there" : null; lookFields.befores = Array.isArray(m.befores) ? m.befores.length : "not there"; lookFields.tick = w.tick; lookFields.keys = Object.keys(m).length;
    return { flat, mountInTheRoom, lookFields, shapesSetOnMeshes, data, eyeShapes: mount ? eyeShapes : null, ballsTurnDeg: mount ? ballsTurnDeg : null, ballsPlaceM: mount ? ballsPlaceM : null, lights: root ? lights : null, ballsInTheRoom: mount ? ballsInTheRoom : null };
  }, { PLACE, AIM, FOV, LOOK, SHAPES, FROM, INTO, FLAT, ACTION, ACTED, LASTS });
  if (noRoot) { console.log(JSON.stringify({ out, stopped: "the scene's root was not named (places that held the line: " + hookPlaces + "); no still written" })); throw new Error("no root"); }
  fs.writeFileSync(out, Buffer.from(data.split(",")[1], "base64"));
  if (flat) { const base = out.replace(/\.png$/, ""); fs.writeFileSync(base + ".flat.png", Buffer.from(flat.png.split(",")[1], "base64")); flat.planes.forEach((p, b) => fs.writeFileSync(`${base}.flat.b${b}.png`, Buffer.from(p.split(",")[1], "base64"))); fs.writeFileSync(base + ".flat.all.png", Buffer.from(flat.all.split(",")[1], "base64")); }
  const own = path.join(root, `public/assets/men/donnie-head.${tier}.glb`);
  fs.writeFileSync(out + ".record.json", JSON.stringify({ tool: "pipeline/heads/donnie/tripo/second_builder/ring_still_root_named_flat_by_bit_planes.mjs", drawerAsked: DRAWER, lightsTsPlacesThatHeldTheLine: hookPlaces, sceneRootNamed: mountInTheRoom !== null, mountInTheRoom, donnieFieldsAfterTheStill: lookFields, flat: flat ? { png: out.replace(/\.png$/, "") + ".flat.png", colours: "16+32k a channel, k 0..7, by the part's number", bitPlanes: flat.planes.length, planes: "STILL.flat.bK.png: a part is white where bit K of its number is 1, black where 0; STILL.flat.all.png: every part white", parts: flat.parts } : undefined, checkout: { commit: git("rev-parse HEAD"), parents: git("rev-list --parents -n 1 HEAD").split(" ").slice(1), filesThatDifferFromTheCommit: git("status --porcelain").split("\n").filter(Boolean).length },
    page: url, tier, head: head ? { file: head, sha256: sha(head), timesAsked: served } : { file: own, sha256: sha(own), is: "the checkout's own" },
    lookJsonSha256: sha(path.join(root, "config/look.json")), camera: { placeM: PLACE, aimM: AIM, fovDeg: FOV }, px: PX, state: `tick 1260, nobody speaking, Donnie ${ACTION}${ACTED === null ? "" : " since " + (1260 - ACTED) + " until " + (1260 - ACTED + LASTS)}, no line, temper 0, no tells, look on [${LOOK}] from [${FROM}] (the three from-points) since ${1260 - INTO}; still of view eyes`,
    angle: hisOwn ? "the upright angle 6.0 degrees from the light's builder's place (not the seat's 3x or 6x)" : `the number ${FOV} handed to the page's setCamera from the place given; seat_angle.py reads what upright angle the picture has`, eyeShapes: "the page's own at that state", eyeShapesThePageHadSetAtTheStill: eyeShapes, ballsTurnAtTheStillDeg: ballsTurnDeg, eyeballsMiddlesInTheRoomM: ballsPlaceM, lookHeldOnM: hisOwn ? undefined : LOOK, eyeballsInTheRoom: ballsInTheRoom ?? undefined, lights: lights ?? undefined, face: hisOwn ? undefined : FACE ? { name: FACE, shapes: SHAPES, shapesSetOnHowManyMeshes: shapesSetOnMeshes, otherShapes: "every other shape whose name does not begin with eye at 0; the eye shapes as the page had set them" } : { name: "rest, the look held on the place given", shapes: {} }, pageErrors: errors, pngSha256: sha(out) }, null, 1));
  console.log(JSON.stringify({ out, errors: errors.length, served }));
} finally { await browser.close(); stop(); }
