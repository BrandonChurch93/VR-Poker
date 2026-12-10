// ring_still_colour_picture_alone.mjs (second builder, B5733 (3)): ring_still.mjs as it stands at 6dfb6fbd9 with ONE difference, marked below at
// "THE ONE DIFFERENCE": [--paint colour|colour-toned] (colour-toned: the same with
// toneMapped true on the material: MEASURED 0 px differ from colour, the page's Sampler lays its curve on every still after the draw;
// no-normal-picture: the light stays and each draw's normal picture alone is taken off, in the browser alone). A read for telling the light's part in an edge's step from the film's own; not a look anyone sees.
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
const PAINT = flag("paint", ""); if (PAINT && !["colour", "colour-toned", "no-normal-picture"].includes(PAINT)) throw new Error("--paint is colour, colour-toned or no-normal-picture");
const PLACE = v3("place", [0, 1.32, 0.85]); const AIM = v3("aim", [0.999, 1.255, -0.205]); const FOV = Number(flag("fov", "6.0")); const LOOK = v3("look", [0, 1.32, 0.85]); const PX = v3("px", [640, 640]);
const hisOwn = !["place", "aim", "fov", "look", "px"].some((n) => process.argv.includes("--" + n));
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
  const errors = []; page.on("pageerror", (e) => errors.push(String(e).slice(0, 300))); let served = 0;
  if (head) await page.route(`**/assets/men/donnie-head.${tier}.glb*`, (route) => { served++; return route.fulfill({ status: 200, contentType: "model/gltf-binary", body: fs.readFileSync(head) }); });
  // only with the seat's flags: the page's own src/world/lights.ts is served with one line added that names the scene's root on window, so the
  // eye shapes and the balls' turn the page had set can be READ after the still (nothing is set; the light's closeup is served untouched)
  if (!hisOwn) await page.route("**/src/world/lights.ts*", async (route) => {
    const resp = await route.fetch();
    const body = (await resp.text()).replace("while (rootObj.parent) rootObj = rootObj.parent;", "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;");
    return route.fulfill({ response: resp, body });
  });
  const url = `?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=${PX[0]}&h=${PX[1]}`;
  await page.goto(`http://127.0.0.1:${VITE}/${url}`, { waitUntil: "domcontentloaded", timeout: 300000 });
  await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 600000 });
  await page.evaluate(() => window.vrPoker.ready);
  const { painted, shapesSetOnMeshes, data, eyeShapes, ballsTurnDeg, ballsPlaceM, lights, ballsInTheRoom } = await page.evaluate(({ PLACE, AIM, FOV, LOOK, SHAPES, PAINT }) => {
    const api = window.vrPoker, w = api.state(); w.tick = 1260; w.talk.speaking.length = 0; const m = w.men.Donnie; m.lineId = m.lastLineId = null; m.lineSince = m.lineUntil = 0;
    m.action = "idle"; m.actionSince = m.actionUntil = 0; m.temper = 0; m.tells = [];
    m.lookPoint = m.lookFromPoint = m.lookFromEyes = m.lookFromShoulders = m.lookFromStand = LOOK; m.lookSince = 1080;
    api.setCamera(PLACE, AIM, FOV); let data = api.still("eyes");
    // THE ONE DIFFERENCE from ring_still.mjs: with --paint colour, after the page's first still (the head's mount stands under window.__WORLD_ROOT
    // only then), every draw under donnie_head_mount (the head's own and the mouth's piece laid into it) is given a material that takes NO
    // light: three's MeshBasicMaterial with the draw's own colour picture where it has one, its own flat colour, its point colours, its side
    // and its see-through numbers, and no tone mapping (with colour-toned: the page's tone mapping left on). In the browser alone; no file is touched. The still is then taken again (with
    // --shapes it is taken again anyway, below). The record lists every draw so changed.
    const painted = [];
    if (PAINT) {
      const T0 = window.__THREE_REF; const mt = window.__WORLD_ROOT && window.__WORLD_ROOT.getObjectByName("donnie_head_mount");
      if (!T0 || !mt) throw new Error("--paint: no three or no donnie_head_mount in the page");
      mt.traverse((o) => { if (!o.isMesh) return; const ms = Array.isArray(o.material) ? o.material : [o.material];
        const nm = ms.map((m) => { if (!m) return m; painted.push({ draw: o.name, material: m.name, hadColourPicture: Boolean(m.map), pointColours: Boolean(m.vertexColors), hadNormalPicture: Boolean(m.normalMap) });
          if (PAINT === "no-normal-picture") { m.normalMap = null; m.needsUpdate = true; return m; }   // the light stays; the draw's normal picture alone is taken off
          return new T0.MeshBasicMaterial({ map: m.map || null, color: m.color, vertexColors: m.vertexColors, side: m.side, toneMapped: PAINT === "colour-toned", transparent: m.transparent, opacity: m.opacity, alphaTest: m.alphaTest }); });
        o.material = Array.isArray(o.material) ? nm : nm[0]; });
      if (!SHAPES) data = api.still("eyes");
    }
    const eyeShapes = {};
    const mount = window.__WORLD_ROOT && window.__WORLD_ROOT.getObjectByName("donnie_head_mount");
    if (mount) mount.traverse((o) => { if (o.isMesh && o.morphTargetDictionary) for (const [k, i] of Object.entries(o.morphTargetDictionary)) if (k.startsWith("eye") && o.morphTargetInfluences[i]) eyeShapes[k] = +o.morphTargetInfluences[i].toFixed(4); });
    let shapesSetOnMeshes = null;
    if (SHAPES) {
      if (!mount) throw new Error("no donnie_head_mount");
      const meshes = []; mount.traverse((o) => { if (o.isMesh && o.morphTargetDictionary) meshes.push(o); }); shapesSetOnMeshes = {};
      const kept = meshes.map((m) => m.morphTargetInfluences.slice());
      for (const m of meshes) for (const [k, i] of Object.entries(m.morphTargetDictionary)) { if (k in SHAPES) { m.morphTargetInfluences[i] = SHAPES[k]; shapesSetOnMeshes[k] = (shapesSetOnMeshes[k] ?? 0) + 1; } else if (!k.startsWith("eye")) m.morphTargetInfluences[i] = 0; }
      const real = meshes.map((m) => m.morphTargetInfluences);
      meshes.forEach((m) => { m.morphTargetInfluences = new Proxy(m.morphTargetInfluences, { set: () => true }); });
      try { data = api.still("eyes"); } finally { meshes.forEach((m, i) => { m.morphTargetInfluences = real[i]; for (let k = 0; k < kept[i].length; k++) m.morphTargetInfluences[k] = kept[i][k]; }); }
    }
    const ballsTurnDeg = {}; const T = window.__THREE_REF;
    if (mount && T) for (const n of ["eyeball_L", "eyeball_R"]) { const b = mount.getObjectByName(n); if (b) { const e = new T.Euler().setFromQuaternion(b.quaternion, "YXZ"); ballsTurnDeg[n] = { downInTheNodesOwnAxes: +((e.x * 180) / Math.PI).toFixed(2), toHisLeft: +((e.y * 180) / Math.PI).toFixed(2) }; } }
    const lights = []; const root = window.__WORLD_ROOT;
    if (root && T) { root.updateMatrixWorld(true); root.traverse((o) => { if (o.isLight) { const p = o.getWorldPosition(new T.Vector3()); lights.push({ kind: o.type, name: o.name, strength: +o.intensity.toFixed(4), colour: "#" + o.color.getHexString(), placeM: p.toArray().map((v) => +v.toFixed(3)), castsShadow: !!o.castShadow, seen: o.visible }); } }); }
    const ballsPlaceM = {}; if (mount && T) for (const n of ["eyeball_L", "eyeball_R"]) { const b = mount.getObjectByName(n); if (b) ballsPlaceM[n] = b.getWorldPosition(new T.Vector3()).toArray().map((v) => +v.toFixed(5)); }
    // B1919 (2) (a): where each ball and what it hangs on stand in the room at the still (read only), for eye_aim.py
    const ballsInTheRoom = {}; if (mount && T) for (const n of ["eyeball_L", "eyeball_R"]) { const b = mount.getObjectByName(n); if (b) ballsInTheRoom[n] = { world: b.matrixWorld.elements.map((v) => +v.toFixed(7)), hangsOn: b.parent.name, hangsOnWorld: b.parent.matrixWorld.elements.map((v) => +v.toFixed(7)), turn: b.quaternion.toArray().map((v) => +v.toFixed(7)) }; }
    return { painted, shapesSetOnMeshes, data, eyeShapes: mount ? eyeShapes : null, ballsTurnDeg: mount ? ballsTurnDeg : null, ballsPlaceM: mount ? ballsPlaceM : null, lights: root ? lights : null, ballsInTheRoom: mount ? ballsInTheRoom : null };
  }, { PLACE, AIM, FOV, LOOK, SHAPES, PAINT });
  fs.writeFileSync(out, Buffer.from(data.split(",")[1], "base64"));
  const own = path.join(root, `public/assets/men/donnie-head.${tier}.glb`);
  fs.writeFileSync(out + ".record.json", JSON.stringify({ tool: "pipeline/heads/donnie/tripo/second_builder/ring_still_colour_picture_alone.mjs", paintAsked: PAINT || null, drawsGivenAMaterialThatTakesNoLight: painted, drawerAsked: DRAWER, checkout: { commit: git("rev-parse HEAD"), parents: git("rev-list --parents -n 1 HEAD").split(" ").slice(1), filesThatDifferFromTheCommit: git("status --porcelain").split("\n").filter(Boolean).length },
    page: url, tier, head: head ? { file: head, sha256: sha(head), timesAsked: served } : { file: own, sha256: sha(own), is: "the checkout's own" },
    lookJsonSha256: sha(path.join(root, "config/look.json")), camera: { placeM: PLACE, aimM: AIM, fovDeg: FOV }, px: PX, state: `tick 1260, nobody speaking, Donnie idle, no line, temper 0, no tells, look held on [${LOOK}] since 1080; still of view eyes`,
    angle: hisOwn ? "the upright angle 6.0 degrees from the light's builder's place (not the seat's 3x or 6x)" : `the number ${FOV} handed to the page's setCamera from the place given; seat_angle.py reads what upright angle the picture has`, eyeShapes: "the page's own at that state", eyeShapesThePageHadSetAtTheStill: eyeShapes, ballsTurnAtTheStillDeg: ballsTurnDeg, eyeballsMiddlesInTheRoomM: ballsPlaceM, lookHeldOnM: hisOwn ? undefined : LOOK, eyeballsInTheRoom: ballsInTheRoom ?? undefined, lights: lights ?? undefined, face: hisOwn ? undefined : FACE ? { name: FACE, shapes: SHAPES, shapesSetOnHowManyMeshes: shapesSetOnMeshes, otherShapes: "every other shape whose name does not begin with eye at 0; the eye shapes as the page had set them" } : { name: "rest, the look held on the place given", shapes: {} }, pageErrors: errors, pngSha256: sha(out) }, null, 1));
  console.log(JSON.stringify({ out, errors: errors.length, served }));
} finally { await browser.close(); stop(); }
