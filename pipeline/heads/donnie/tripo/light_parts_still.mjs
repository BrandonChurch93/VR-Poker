// light_parts_still.mjs: TRIAL READER (B2189 (3)): which light, shadow or fill makes a px of Donnie's eye what it is on the game's page.
// Draws the page's own still of ring_still.mjs's seat state once as it is, then once more for each part named below with that one part
// taken away on the live page for that one draw (a light's strength read as 0, or every light's castShadow read as false), and puts it
// back. With --no-sclera-fill the page's src/world/lights.ts is served with DONNIE_EYE_SCLERA_FILL as 0,0,0 (served copy only; the
// checkout's file is not written). Nothing here is a proof picture and nothing is written into any checkout or head file.
//
//   xvfb-run -a node light_parts_still.mjs --root CHECKOUT --tier rough|film --head HEAD.glb --outdir DIR --port N --place x,y,z --aim x,y,z
//        --fov DEG --look x,y,z --px W,H --drawer gl [--no-sclera-fill]
//        [--face NAME --shapes JSON]   the face's shapes set by hand for every still, as ring_still.mjs sets them (B2419 (3): the laugh's peak)
//        [--skin-parts]                the head's skin material on the live page with its normal picture, its roughness picture, or both taken away for one draw each
// Also writes no_<name> for every other light the page has (the other men's lamps), and no_light_at_all.
// Writes DIR/<part>.png for part in: asis, no_lamp, no_man_top_donnie, no_man_fill_donnie, no_neon, no_fill, no_lamp_bounce, no_shadows,
// page_diagnostic_linear_no_tone_curve (the page's own diagnostic view with the tone curve read as none),
// and DIR/record.json (checkout, head's sha256, camera, the lights as the page had them, pngs' sha256). Read the px with light_parts_read.py.
import { spawn, execSync } from "node:child_process";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
const flag = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; };
const root = path.resolve(flag("root", ".")); const tier = flag("tier", "rough"); const outdir = path.resolve(flag("outdir", "/tmp/light_parts")); fs.mkdirSync(outdir, { recursive: true }); const NOFILL = process.argv.includes("--no-sclera-fill");
const head = flag("head", "") ? path.resolve(flag("head", "")) : null; const VITE = Number(flag("port", tier === "film" ? "4431" : "4433"));
const v3 = (n, d) => { const t = flag(n, ""); return t ? t.split(",").map(Number) : d; };
const PLACE = v3("place", [0, 1.32, 0.85]); const AIM = v3("aim", [0.999, 1.255, -0.205]); const FOV = Number(flag("fov", "6.0")); const LOOK = v3("look", [0, 1.32, 0.85]); const PX = v3("px", [640, 640]);
const hisOwn = !["place", "aim", "fov", "look", "px"].some((n) => process.argv.includes("--" + n));
const FACE = flag("face", ""); const SHAPES = FACE ? JSON.parse(flag("shapes", "{}")) : null; const SKIN = process.argv.includes("--skin-parts");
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
    let body = (await resp.text()).replace("while (rootObj.parent) rootObj = rootObj.parent;", "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;");
    if (NOFILL) { const m = body.match(/DONNIE_EYE_SCLERA_FILL\s*=\s*\[[^\]]*\]/); if (!m) throw new Error("no DONNIE_EYE_SCLERA_FILL in the page's lights.ts as served"); body = body.replace(m[0], "DONNIE_EYE_SCLERA_FILL = [0, 0, 0]"); }
    return route.fulfill({ response: resp, body });
  });
  const url = `?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=${PX[0]}&h=${PX[1]}`;
  await page.goto(`http://127.0.0.1:${VITE}/${url}`, { waitUntil: "domcontentloaded", timeout: 300000 });
  await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 600000 });
  await page.evaluate(() => window.vrPoker.ready);
  const got = await page.evaluate(({ PLACE, AIM, FOV, LOOK, SHAPES, SKIN }) => {
    const api = window.vrPoker, w = api.state(); w.tick = 1260; w.talk.speaking.length = 0; const m = w.men.Donnie; m.lineId = m.lastLineId = null; m.lineSince = m.lineUntil = 0;
    m.action = "idle"; m.actionSince = m.actionUntil = 0; m.temper = 0; m.tells = [];
    m.lookPoint = m.lookFromPoint = m.lookFromEyes = m.lookFromShoulders = m.lookFromStand = LOOK; m.lookSince = 1080;
    api.setCamera(PLACE, AIM, FOV); api.still("eyes"); const root = window.__WORLD_ROOT, T = window.__THREE_REF; if (!root) throw new Error("no world root");
    // --face NAME --shapes JSON (as ring_still.mjs): the face's shapes are set by hand on every draw of the head that has them and held for every still here; every other shape whose name does not begin with eye at 0
    const mount = root.getObjectByName("donnie_head_mount"); let shapesSetOnMeshes = null, giveBack = () => {};
    if (SHAPES) {
      if (!mount) throw new Error("no donnie_head_mount");
      const meshes = []; mount.traverse((o) => { if (o.isMesh && o.morphTargetDictionary) meshes.push(o); }); shapesSetOnMeshes = {};
      const kept = meshes.map((m) => m.morphTargetInfluences.slice());
      for (const m of meshes) for (const [k, i] of Object.entries(m.morphTargetDictionary)) { if (k in SHAPES) { m.morphTargetInfluences[i] = SHAPES[k]; shapesSetOnMeshes[k] = (shapesSetOnMeshes[k] ?? 0) + 1; } else if (!k.startsWith("eye")) m.morphTargetInfluences[i] = 0; }
      const real = meshes.map((m) => m.morphTargetInfluences);
      meshes.forEach((m) => { m.morphTargetInfluences = new Proxy(m.morphTargetInfluences, { set: () => true }); });
      giveBack = () => meshes.forEach((m, i) => { m.morphTargetInfluences = real[i]; for (let k = 0; k < kept[i].length; k++) m.morphTargetInfluences[k] = kept[i][k]; });
    }
    const stills = { asis: api.still("eyes") };
    const all = []; root.traverse((o) => { if (o.isLight) all.push(o); });
    const lights = all.map((o) => ({ kind: o.type, name: o.name, strength: +o.intensity.toFixed(4), colour: "#" + o.color.getHexString(), placeM: o.getWorldPosition(new T.Vector3()).toArray().map((v) => +v.toFixed(3)), castsShadow: !!o.castShadow, seen: o.visible }));
    const hold = (o, key, v) => { Object.defineProperty(o, key, { configurable: true, get: () => v, set: () => {} }); }; const free = (o, key, was) => { delete o[key]; o[key] = was; };
    const one = (name, part) => { const o = all.find((l) => l.name === name); if (!o) { stills[part] = null; return; } const was = o.intensity; hold(o, "intensity", 0); try { stills[part] = api.still("eyes"); } finally { free(o, "intensity", was); } };
    one("world.light.lamp", "no_lamp"); one("world.light.man-top-donnie", "no_man_top_donnie"); one("world.light.man-fill-donnie", "no_man_fill_donnie");
    one("world.light.neon", "no_neon"); one("world.light.fill", "no_fill"); one("world.light.lamp-bounce", "no_lamp_bounce");
    const was = all.map((o) => o.castShadow); all.forEach((o) => hold(o, "castShadow", false));
    try { stills.no_shadows = api.still("eyes"); } finally { all.forEach((o, i) => free(o, "castShadow", was[i])); }
    // every other light the page has, each in its turn (the other men's lamps, and any light this list does not know by name)
    const known = ["world.light.lamp", "world.light.man-top-donnie", "world.light.man-fill-donnie", "world.light.neon", "world.light.fill", "world.light.lamp-bounce"];
    for (const o of all) if (o.name && !known.includes(o.name)) one(o.name, "no_" + o.name.replace(/^world\.light\./, "").replace(/[^a-z0-9]+/gi, "_"));
    { const wasI = all.map((o) => o.intensity); all.forEach((o) => hold(o, "intensity", 0)); try { stills.no_light_at_all = api.still("eyes"); } finally { all.forEach((o, i) => free(o, "intensity", wasI[i])); } }
    // the page's own diagnostic view "linear" (src/capture/api.ts: the grade's tone curve read as none; gain, lift and saturation stay): one draw, then back to none
    if (typeof api.setDiagnostic === "function") { try { if (api.setDiagnostic("linear") === "linear") stills.page_diagnostic_linear_no_tone_curve = api.still("eyes"); } finally { api.setDiagnostic("none"); } }
    // --skin-parts: the head's own skin material as the page holds it, with one picture or number of it taken away for one draw (the live page alone; no file is written)
    const skins = []; if (mount) mount.traverse((o) => { if (o.isMesh) for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (m && !skins.some((s) => s.m === m)) skins.push({ m, mesh: o.name }); });
    const col = (c) => (c && c.isColor ? "#" + c.getHexString() : null);
    const materials = skins.map(({ m, mesh }) => ({ mesh, name: m.name, kind: m.type, roughness: m.roughness ?? null, metalness: m.metalness ?? null, hasColourPicture: !!m.map, hasNormalPicture: !!m.normalMap, normalScale: m.normalScale ? m.normalScale.toArray() : null,
      hasRoughnessPicture: !!m.roughnessMap, hasMetalnessPicture: !!m.metalnessMap, hasLightPicture: !!m.lightMap, hasAoPicture: !!m.aoMap, envMapIntensity: m.envMapIntensity ?? null, hasEnvMap: !!m.envMap, sceneHasEnvironment: !!(root.environment),
      colour: col(m.color), emissive: col(m.emissive), emissiveIntensity: m.emissiveIntensity ?? null, specularIntensity: m.specularIntensity ?? null, sheen: m.sheen ?? null, clearcoat: m.clearcoat ?? null, side: m.side, hasOnBeforeCompile: String(m.onBeforeCompile).length > 30, toneMapped: m.toneMapped }));
    const casts = {}; if (mount) mount.traverse((o) => { if (o.isMesh) casts[o.name] = { castShadow: !!o.castShadow, receiveShadow: !!o.receiveShadow }; });
    if (SKIN) {
      const face = skins.filter((s) => s.m.map && /face|skin|head/i.test(s.m.name + " " + s.mesh)).map((s) => s.m); if (!face.length) throw new Error("no skin material with a colour picture under donnie_head_mount");
      const part = (name, change) => { const was = face.map((m) => ({ normalMap: m.normalMap, roughnessMap: m.roughnessMap, metalnessMap: m.metalnessMap, roughness: m.roughness, map: m.map }));
        face.forEach((m) => { change(m); m.needsUpdate = true; });
        try { stills[name] = api.still("eyes"); } finally { face.forEach((m, i) => { Object.assign(m, was[i]); m.needsUpdate = true; }); } };
      part("skin_no_normal_picture", (m) => { m.normalMap = null; });
      part("skin_no_roughness_picture_roughness_1", (m) => { m.roughnessMap = null; m.metalnessMap = null; m.roughness = 1; });
      part("skin_no_roughness_picture_roughness_072", (m) => { m.roughnessMap = null; m.metalnessMap = null; m.roughness = 0.72; });
      part("skin_no_normal_picture_no_roughness_picture_roughness_072", (m) => { m.normalMap = null; m.roughnessMap = null; m.metalnessMap = null; m.roughness = 0.72; });
    }
    stills.asis_again = api.still("eyes"); giveBack();
    return { stills, lights, shapesSetOnMeshes, materials, casts };
  }, { PLACE, AIM, FOV, LOOK, SHAPES, SKIN });
  const pngs = {}; for (const [k, d] of Object.entries(got.stills)) { if (!d) { pngs[k] = null; continue; } const f = path.join(outdir, k + ".png"); fs.writeFileSync(f, Buffer.from(d.split(",")[1], "base64")); pngs[k] = sha(f); }
  fs.writeFileSync(path.join(outdir, "record.json"), JSON.stringify({ tool: "pipeline/heads/donnie/tripo/light_parts_still.mjs", trial: "a reader; not a proof picture", drawerAsked: DRAWER, scleraFillServedAsZero: NOFILL,
    checkout: { commit: git("rev-parse HEAD"), filesThatDifferFromTheCommit: git("status --porcelain").split("\n").filter(Boolean).length }, page: url, tier, head: { file: head, sha256: sha(head), timesAsked: served },
    lookJsonSha256: sha(path.join(root, "config/look.json")), camera: { placeM: PLACE, aimM: AIM, fovDeg: FOV }, px: PX, lookHeldOnM: LOOK, state: "tick 1260, nobody speaking, Donnie idle, no line, temper 0, no tells; still of view eyes",
    lights: got.lights, face: FACE ? { name: FACE, shapes: SHAPES, shapesSetOnHowManyMeshes: got.shapesSetOnMeshes, otherShapes: "every other shape whose name does not begin with eye at 0; the eye shapes as the page had set them" } : { name: "rest, the look held on the place given", shapes: {} },
    materialsUnderTheHeadsMountAsThePageHeldThem: got.materials, shadowFlagsOfTheHeadsDraws: got.casts, skinParts: SKIN, pngSha256: pngs, pageErrors: errors }, null, 1));
  console.log(JSON.stringify({ outdir, errors: errors.length, served }));
} finally { await browser.close(); stop(); }
