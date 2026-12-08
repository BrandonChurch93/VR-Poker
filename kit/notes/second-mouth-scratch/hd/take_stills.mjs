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
  // SCRATCH take_stills.mjs (B2783 (2)): one page, the laugh take of --line (default F1.33) step by step, as tests/faces.laugh-bursts.test.ts sets the world:
  // the line pushed to talk.speaking, the man's action "laugh"; each tick from --from to --to (counted from the take's first tick) is drawn by
  // the page's own still and a box of it (--box x0,y0,x1,y1, px copied 1 to 1, none scaled) is written as <out>/<nnn>.png; the mouth's weights the
  // page had set at each step are written to <out>/steps.json.
  const LINE = flag("line", "F1.33"); const FRAMES = Number(flag("frames", "477")); const FROM = Number(flag("from", "0")); const TO = Number(flag("to", String(FRAMES - 1))); const EVERY = Number(flag("every", "1"));
  const BOX = v3("box", [517, 395, 1037, 773]); fs.mkdirSync(out, { recursive: true }); const steps = [];
  // the game's own player: a take made by the page with the line said at its start (as dlaugh.mjs of Donnie's head's builder does), loaded, and each tick drawn by still("eyes", tick)
  const take = await page.evaluate(async ({ line }) => { const t = await window.vrPoker.makeTake({ preset: "hand.before-draw", seed: 1987, line }); await window.vrPoker.loadTake(t.text); return { ticks: t.ticks, sha256: t.sha256 }; }, { line: LINE });
  await page.evaluate(() => window.vrPoker.still("room.v1", 0));
  const said = flag("first", "") !== "" ? [Number(flag("first", "0")), Number(flag("last", "0"))] : await (async () => {
  return page.evaluate(({ ticks, line }) => { const api = window.vrPoker; const o = []; let since = null; for (let t = 0; t < ticks; t += 4) { api.still("eyes", t); const w = api.state(); const m = w && w.men && w.men.Donnie; if (m && m.lineId === line) { o.push(t); since = m.lineSince; } } window.__SINCE = since; return o; }, { ticks: take.ticks, line: LINE });
  })();
  const since = await page.evaluate(() => window.__SINCE); console.log(JSON.stringify({ takeTicks: take.ticks, saidFrom: said[0], saidTo: said[said.length - 1], lineSince: since }));
  if (!said.length) throw new Error("Donnie never has the line in this take");
  const FIRST = said[0], LAST = said[said.length - 1];
  await page.evaluate(({ PLACE, AIM, FOV, FIRST }) => { window.vrPoker.setCamera(PLACE, AIM, FOV); window.__TAKE = { startTick: FIRST }; }, { PLACE, AIM, FOV, FIRST });
  const TO2 = Math.min(TO, LAST - FIRST);
  for (let i = FROM; i <= TO2; i += EVERY) {
    const r = await page.evaluate(async ({ i, BOX }) => {
      const api = window.vrPoker; const data = api.still("eyes", window.__TAKE.startTick + i);
      const mount = window.__WORLD_ROOT && window.__WORLD_ROOT.getObjectByName("donnie_head_mount"); const sh = {};
      if (mount) mount.traverse((o) => { if (o.isMesh && o.name === "head" && o.morphTargetDictionary) for (const [k, j] of Object.entries(o.morphTargetDictionary)) if ((k.startsWith("mouth") || k.startsWith("jaw") || k.startsWith("cheek")) && o.morphTargetInfluences[j]) sh[k] = +o.morphTargetInfluences[j].toFixed(4); });
      const img = new Image(); await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = data; });
      const c = document.createElement("canvas"); c.width = BOX[2] - BOX[0]; c.height = BOX[3] - BOX[1]; const g = c.getContext("2d"); g.imageSmoothingEnabled = false;
      g.drawImage(img, BOX[0], BOX[1], c.width, c.height, 0, 0, c.width, c.height);
      return { png: c.toDataURL("image/png"), sh, px: [img.width, img.height] };
    }, { i, BOX });
    fs.writeFileSync(path.join(out, String(i).padStart(3, "0") + ".png"), Buffer.from(r.png.split(",")[1], "base64")); steps.push({ step: i, shapes: r.sh, px: r.px });
  }
  fs.writeFileSync(path.join(out, `steps.${FROM}-${TO}.json`), JSON.stringify({ tool: "/tmp/hd/take_stills.mjs (scratch)", line: LINE, take: { ...take, lineFromTick: FIRST, toTick: LAST }, from: FROM, to: TO2, box: BOX, drawerAsked: DRAWER,
    checkout: { commit: git("rev-parse HEAD"), filesThatDifferFromTheCommit: git("status --porcelain").split("\n").filter(Boolean).length }, tier, head: head ? { file: head, sha256: sha(head), timesAsked: served } : null,
    camera: { placeM: PLACE, aimM: AIM, fovDeg: FOV }, px: PX, pageErrors: errors, steps }));
  console.log(JSON.stringify({ out, steps: steps.length, errors: errors.length, served }));
} finally { await browser.close(); stop(); }
