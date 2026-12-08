// parts_still.mjs: ring_still.mjs's still from the seat with one or two parts of the eyes taken out, for a print by parts (B3315 (4)).
// The same flags as ring_still.mjs (which stands as it is), and two more, both read only at the still with --face/--shapes:
//   --balls-at-rest  the two eyeball nodes stand at their own rest turn (no turn) and every shape whose name begins with eyeLook is at 0:
//                    the eye aim that src/faces sets is off. The record's ballsTurnAtTheStillDeg must read 0.
//   --lids-at-rest   cheekSquintLeft, cheekSquintRight and every shape whose name begins with eyeBlink, eyeSquint or eyeWide are at 0
//                    (the shapes that carry the eyelid mesh's closing on this head; the mouth's and the brows' shapes stay as --shapes names them).
// Reads only; adds nothing to the scene; lands nothing.
import { spawn, execSync } from "node:child_process";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
const flag = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; };
const root = path.resolve(flag("root", ".")); const tier = flag("tier", "rough"); const out = path.resolve(flag("out", "/tmp/ring.png"));
const head = flag("head", "") ? path.resolve(flag("head", "")) : null; const VITE = Number(flag("port", tier === "film" ? "4431" : "4433"));
const v3 = (n, d) => { const t = flag(n, ""); return t ? t.split(",").map(Number) : d; };
const PLACE = v3("place", [0, 1.32, 0.85]); const AIM = v3("aim", [0.999, 1.255, -0.205]); const FOV = Number(flag("fov", "6.0")); const LOOK = v3("look", [0, 1.32, 0.85]); const PX = v3("px", [640, 640]);
const hisOwn = !["place", "aim", "fov", "look", "px"].some((n) => process.argv.includes("--" + n));
const LIDS = process.argv.includes("--lids-at-rest"), BALLS = process.argv.includes("--balls-at-rest"); const FACE = flag("face", ""); const SHAPES = FACE ? JSON.parse(flag("shapes", "{}")) : null;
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
  const { shapesSetOnMeshes, data, eyeShapes, ballsTurnDeg, ballsPlaceM, lights, ballsInTheRoom } = await page.evaluate(({ PLACE, AIM, FOV, LOOK, SHAPES, LIDS, BALLS }) => {
    const api = window.vrPoker, w = api.state(); w.tick = 1260; w.talk.speaking.length = 0; const m = w.men.Donnie; m.lineId = m.lastLineId = null; m.lineSince = m.lineUntil = 0;
    m.action = "idle"; m.actionSince = m.actionUntil = 0; m.temper = 0; m.tells = [];
    m.lookPoint = m.lookFromPoint = m.lookFromEyes = m.lookFromShoulders = m.lookFromStand = LOOK; m.lookSince = 1080;
    api.setCamera(PLACE, AIM, FOV); let data = api.still("eyes"); const eyeShapes = {};
    const mount = window.__WORLD_ROOT && window.__WORLD_ROOT.getObjectByName("donnie_head_mount");
    if (mount) mount.traverse((o) => { if (o.isMesh && o.morphTargetDictionary) for (const [k, i] of Object.entries(o.morphTargetDictionary)) if (k.startsWith("eye") && o.morphTargetInfluences[i]) eyeShapes[k] = +o.morphTargetInfluences[i].toFixed(4); });
    let shapesSetOnMeshes = null;
    if (SHAPES) {
      if (!mount) throw new Error("no donnie_head_mount");
      const meshes = []; mount.traverse((o) => { if (o.isMesh && o.morphTargetDictionary) meshes.push(o); }); shapesSetOnMeshes = {};
      const kept = meshes.map((m) => m.morphTargetInfluences.slice());
      const off = (k) => (LIDS && /^(cheekSquint|eyeBlink|eyeSquint|eyeWide)/.test(k)) || (BALLS && /^eyeLook/.test(k));
      if (BALLS) for (const n of ["eyeball_L", "eyeball_R"]) { const q = mount.getObjectByName(n).quaternion; for (const [f, v] of [["_x", 0], ["_y", 0], ["_z", 0], ["_w", 1]]) Object.defineProperty(q, f, { get: () => v, set: () => {}, configurable: true }); }
      for (const m of meshes) for (const [k, i] of Object.entries(m.morphTargetDictionary)) { if (off(k)) m.morphTargetInfluences[i] = 0; else if (k in SHAPES) { m.morphTargetInfluences[i] = SHAPES[k]; shapesSetOnMeshes[k] = (shapesSetOnMeshes[k] ?? 0) + 1; } else if (!k.startsWith("eye")) m.morphTargetInfluences[i] = 0; }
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
    return { shapesSetOnMeshes, data, eyeShapes: mount ? eyeShapes : null, ballsTurnDeg: mount ? ballsTurnDeg : null, ballsPlaceM: mount ? ballsPlaceM : null, lights: root ? lights : null, ballsInTheRoom: mount ? ballsInTheRoom : null };
  }, { PLACE, AIM, FOV, LOOK, SHAPES, LIDS, BALLS });
  fs.writeFileSync(out, Buffer.from(data.split(",")[1], "base64"));
  const own = path.join(root, `public/assets/men/donnie-head.${tier}.glb`);
  fs.writeFileSync(out + ".record.json", JSON.stringify({ tool: "pipeline/heads/donnie/tripo/parts_still.mjs", partsTakenOut: { ballsAtRest: BALLS, lidsAtRest: LIDS }, drawerAsked: DRAWER, checkout: { commit: git("rev-parse HEAD"), parents: git("rev-list --parents -n 1 HEAD").split(" ").slice(1), filesThatDifferFromTheCommit: git("status --porcelain").split("\n").filter(Boolean).length },
    page: url, tier, head: head ? { file: head, sha256: sha(head), timesAsked: served } : { file: own, sha256: sha(own), is: "the checkout's own" },
    lookJsonSha256: sha(path.join(root, "config/look.json")), camera: { placeM: PLACE, aimM: AIM, fovDeg: FOV }, px: PX, state: `tick 1260, nobody speaking, Donnie idle, no line, temper 0, no tells, look held on [${LOOK}] since 1080; still of view eyes`,
    angle: hisOwn ? "the upright angle 6.0 degrees from the light's builder's place (not the seat's 3x or 6x)" : `the number ${FOV} handed to the page's setCamera from the place given; seat_angle.py reads what upright angle the picture has`, eyeShapes: "the page's own at that state", eyeShapesThePageHadSetAtTheStill: eyeShapes, ballsTurnAtTheStillDeg: ballsTurnDeg, eyeballsMiddlesInTheRoomM: ballsPlaceM, lookHeldOnM: hisOwn ? undefined : LOOK, eyeballsInTheRoom: ballsInTheRoom ?? undefined, lights: lights ?? undefined, face: hisOwn ? undefined : FACE ? { name: FACE, shapes: SHAPES, shapesSetOnHowManyMeshes: shapesSetOnMeshes, otherShapes: "every other shape whose name does not begin with eye at 0; the eye shapes as the page had set them" } : { name: "rest, the look held on the place given", shapes: {} }, pageErrors: errors, pngSha256: sha(out) }, null, 1));
  console.log(JSON.stringify({ out, errors: errors.length, served }));
} finally { await browser.close(); stop(); }
