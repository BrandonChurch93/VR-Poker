// light_parts_still.mjs: TRIAL READER (B2189 (3)): which light, shadow or fill makes a px of Donnie's eye what it is on the game's page.
// Draws the page's own still of ring_still.mjs's seat state once as it is, then once more for each part named below with that one part
// taken away on the live page for that one draw (a light's strength read as 0, or every light's castShadow read as false), and puts it
// back. With --no-sclera-fill the page's src/world/lights.ts is served with DONNIE_EYE_SCLERA_FILL as 0,0,0 (served copy only; the
// checkout's file is not written). Nothing here is a proof picture and nothing is written into any checkout or head file.
//
//   xvfb-run -a node light_parts_still.mjs --root CHECKOUT --tier rough|film --head HEAD.glb --outdir DIR --port N --place x,y,z --aim x,y,z
//        --fov DEG --look x,y,z --px W,H --drawer gl [--no-sclera-fill]
// Writes DIR/<part>.png for part in: asis, no_lamp, no_man_top_donnie, no_man_fill_donnie, no_neon, no_fill, no_lamp_bounce, no_shadows,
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
    let body = (await resp.text()).replace("while (rootObj.parent) rootObj = rootObj.parent;", "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;");
    if (NOFILL) { const m = body.match(/DONNIE_EYE_SCLERA_FILL\s*=\s*\[[^\]]*\]/); if (!m) throw new Error("no DONNIE_EYE_SCLERA_FILL in the page's lights.ts as served"); body = body.replace(m[0], "DONNIE_EYE_SCLERA_FILL = [0, 0, 0]"); }
    return route.fulfill({ response: resp, body });
  });
  const url = `?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=${PX[0]}&h=${PX[1]}`;
  await page.goto(`http://127.0.0.1:${VITE}/${url}`, { waitUntil: "domcontentloaded", timeout: 300000 });
  await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 600000 });
  await page.evaluate(() => window.vrPoker.ready);
  const got = await page.evaluate(({ PLACE, AIM, FOV, LOOK }) => {
    const api = window.vrPoker, w = api.state(); w.tick = 1260; w.talk.speaking.length = 0; const m = w.men.Donnie; m.lineId = m.lastLineId = null; m.lineSince = m.lineUntil = 0;
    m.action = "idle"; m.actionSince = m.actionUntil = 0; m.temper = 0; m.tells = [];
    m.lookPoint = m.lookFromPoint = m.lookFromEyes = m.lookFromShoulders = m.lookFromStand = LOOK; m.lookSince = 1080;
    api.setCamera(PLACE, AIM, FOV); const stills = { asis: api.still("eyes") };
    const root = window.__WORLD_ROOT, T = window.__THREE_REF; if (!root) throw new Error("no world root"); const all = []; root.traverse((o) => { if (o.isLight) all.push(o); });
    const lights = all.map((o) => ({ kind: o.type, name: o.name, strength: +o.intensity.toFixed(4), colour: "#" + o.color.getHexString(), placeM: o.getWorldPosition(new T.Vector3()).toArray().map((v) => +v.toFixed(3)), castsShadow: !!o.castShadow, seen: o.visible }));
    const hold = (o, key, v) => { Object.defineProperty(o, key, { configurable: true, get: () => v, set: () => {} }); }; const free = (o, key, was) => { delete o[key]; o[key] = was; };
    const one = (name, part) => { const o = all.find((l) => l.name === name); if (!o) { stills[part] = null; return; } const was = o.intensity; hold(o, "intensity", 0); try { stills[part] = api.still("eyes"); } finally { free(o, "intensity", was); } };
    one("world.light.lamp", "no_lamp"); one("world.light.man-top-donnie", "no_man_top_donnie"); one("world.light.man-fill-donnie", "no_man_fill_donnie");
    one("world.light.neon", "no_neon"); one("world.light.fill", "no_fill"); one("world.light.lamp-bounce", "no_lamp_bounce");
    const was = all.map((o) => o.castShadow); all.forEach((o) => hold(o, "castShadow", false));
    try { stills.no_shadows = api.still("eyes"); } finally { all.forEach((o, i) => free(o, "castShadow", was[i])); }
    stills.asis_again = api.still("eyes");
    return { stills, lights };
  }, { PLACE, AIM, FOV, LOOK });
  const pngs = {}; for (const [k, d] of Object.entries(got.stills)) { if (!d) { pngs[k] = null; continue; } const f = path.join(outdir, k + ".png"); fs.writeFileSync(f, Buffer.from(d.split(",")[1], "base64")); pngs[k] = sha(f); }
  fs.writeFileSync(path.join(outdir, "record.json"), JSON.stringify({ tool: "pipeline/heads/donnie/tripo/light_parts_still.mjs", trial: "a reader; not a proof picture", drawerAsked: DRAWER, scleraFillServedAsZero: NOFILL,
    checkout: { commit: git("rev-parse HEAD"), filesThatDifferFromTheCommit: git("status --porcelain").split("\n").filter(Boolean).length }, page: url, tier, head: { file: head, sha256: sha(head), timesAsked: served },
    lookJsonSha256: sha(path.join(root, "config/look.json")), camera: { placeM: PLACE, aimM: AIM, fovDeg: FOV }, px: PX, lookHeldOnM: LOOK, state: "tick 1260, nobody speaking, Donnie idle, no line, temper 0, no tells; still of view eyes",
    lights: got.lights, pngSha256: pngs, pageErrors: errors }, null, 1));
  console.log(JSON.stringify({ outdir, errors: errors.length, served }));
} finally { await browser.close(); stop(); }
