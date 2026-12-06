// ring_still.mjs: the light's builder's eye closeup of Donnie (B1721 (4)(b), his note of 12:07 PM MT Dec 6), drawn in a checkout with a head
// file laid in over the page's own, for his reader pipeline/look/read_eye_ring.py (ff7d6d88a). Reads only; adds nothing to the scene.
//
//   node ring_still.mjs --root CHECKOUT --tier rough|film [--head HEAD.glb] --out STILL.png [--port N]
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
const sha = (f) => createHash("sha256").update(fs.readFileSync(f)).digest("hex");
const git = (c) => execSync(`git ${c}`, { cwd: root }).toString().trim();
const { chromium } = createRequire(path.join(root, "package.json"))("playwright");
const srv = spawn("npx", ["vite", "--port", String(VITE), "--strictPort", "--bypass-lock"], { cwd: root, stdio: "ignore", detached: true });
const stop = () => { try { process.kill(-srv.pid); } catch { /* gone */ } };
for (let i = 0; i < 60; i++) { try { await fetch(`http://127.0.0.1:${VITE}/`); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
try {
  const ctx = await browser.newContext({ viewport: { width: 960, height: 960 } }); const page = await ctx.newPage();
  const errors = []; page.on("pageerror", (e) => errors.push(String(e).slice(0, 300))); let served = 0;
  if (head) await page.route(`**/assets/men/donnie-head.${tier}.glb*`, (route) => { served++; return route.fulfill({ status: 200, contentType: "model/gltf-binary", body: fs.readFileSync(head) }); });
  const url = `?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=640&h=640`;
  await page.goto(`http://127.0.0.1:${VITE}/${url}`, { waitUntil: "domcontentloaded", timeout: 300000 });
  await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 600000 });
  await page.evaluate(() => window.vrPoker.ready);
  const data = await page.evaluate(() => {
    const api = window.vrPoker, w = api.state(); w.tick = 1260; w.talk.speaking.length = 0; const m = w.men.Donnie; m.lineId = m.lastLineId = null; m.lineSince = m.lineUntil = 0;
    m.action = "idle"; m.actionSince = m.actionUntil = 0; m.temper = 0; m.tells = [];
    m.lookPoint = m.lookFromPoint = m.lookFromEyes = m.lookFromShoulders = m.lookFromStand = [0, 1.32, 0.85]; m.lookSince = 1080;
    api.setCamera([0, 1.32, 0.85], [0.999, 1.255, -0.205], 6.0); return api.still("eyes");
  });
  fs.writeFileSync(out, Buffer.from(data.split(",")[1], "base64"));
  const own = path.join(root, `public/assets/men/donnie-head.${tier}.glb`);
  fs.writeFileSync(out + ".record.json", JSON.stringify({ tool: "pipeline/heads/donnie/tripo/ring_still.mjs", checkout: { commit: git("rev-parse HEAD"), filesThatDifferFromTheCommit: git("status --porcelain").split("\n").filter(Boolean).length },
    page: url, tier, head: head ? { file: head, sha256: sha(head), timesAsked: served } : { file: own, sha256: sha(own), is: "the checkout's own" },
    lookJsonSha256: sha(path.join(root, "config/look.json")), camera: { placeM: [0, 1.32, 0.85], aimM: [0.999, 1.255, -0.205], fovDeg: 6.0 }, state: "tick 1260, nobody speaking, Donnie idle, no line, temper 0, no tells, look held on [0,1.32,0.85] since 1080; still of view eyes",
    angle: "the upright angle 6.0 degrees from the light's builder's place (not the seat's 3x or 6x)", eyeShapes: "the page's own at that state", pageErrors: errors, pngSha256: sha(out) }, null, 1));
  console.log(JSON.stringify({ out, errors: errors.length, served }));
} finally { await browser.close(); stop(); }
