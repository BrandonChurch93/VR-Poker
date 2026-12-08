// game_still.mjs (scratch, /tmp): a still of the game's OWN page (?mode=autopilot, the bare picture the game draws by its own loop to its own
// canvas), not of the capture page's still(). Donnie's head file is answered with --head; the laugh's shapes are held on the draws under
// donnie_head_mount while the game's own loop draws; the canvas is then photographed as the screen shows it (playwright's screenshot of #view).
//   xvfb-run -a node game_still.mjs --root CHECKOUT --tier film --head HEAD.glb --shapes JSON --out STILL.png [--port N] [--px W,H] [--mode autopilot]
import { spawn, execSync } from "node:child_process";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
const flag = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; };
const root = path.resolve(flag("root", ".")); const tier = flag("tier", "film"); const out = path.resolve(flag("out", "/tmp/game.png"));
const head = path.resolve(flag("head", "")); const VITE = Number(flag("port", "4621")); const PX = flag("px", "1920,1080").split(",").map(Number);
const SHAPES = JSON.parse(flag("shapes", "{}")); const MODE = flag("mode", "autopilot"); const WAIT = Number(flag("wait-ms", "4000"));
const sha = (f) => createHash("sha256").update(fs.readFileSync(f)).digest("hex");
const git = (c) => execSync(`git ${c}`, { cwd: root }).toString().trim();
const { chromium } = createRequire(path.join(root, "package.json"))("playwright");
const srv = spawn("npx", ["vite", "--port", String(VITE), "--strictPort", "--bypass-lock"], { cwd: root, stdio: "ignore", detached: true });
const stop = () => { try { process.kill(-srv.pid); } catch { /* gone */ } };
for (let i = 0; i < 60; i++) { try { await fetch(`http://127.0.0.1:${VITE}/`); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
const browser = await chromium.launch({ headless: false, args: ["--use-gl=angle", "--use-angle=gl", "--enable-webgl", "--ignore-gpu-blocklist", "--disable-gpu-sandbox", "--no-sandbox"] });
try {
  const ctx = await browser.newContext({ viewport: { width: PX[0], height: PX[1] }, deviceScaleFactor: 1 }); const page = await ctx.newPage();
  const errors = []; page.on("pageerror", (e) => errors.push(String(e).slice(0, 300))); let served = 0;
  await page.route(`**/assets/men/donnie-head.${tier}.glb*`, (route) => { served++; return route.fulfill({ status: 200, contentType: "model/gltf-binary", body: fs.readFileSync(head) }); });
  await page.route("**/src/world/lights.ts*", async (route) => {
    const resp = await route.fetch();
    const body = (await resp.text()).replace("while (rootObj.parent) rootObj = rootObj.parent;", "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;");
    return route.fulfill({ response: resp, body });
  });
  const url = `?mode=${MODE}&tier=${tier}&seed=1987`;
  await page.goto(`http://127.0.0.1:${VITE}/${url}`, { waitUntil: "domcontentloaded", timeout: 300000 });
  await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 600000 });
  await page.evaluate(() => window.vrPoker.ready);
  await page.waitForFunction(() => window.__WORLD_ROOT && window.__WORLD_ROOT.getObjectByName("donnie_head_mount"), null, { timeout: 120000 });
  await page.waitForTimeout(WAIT);
  const lay = await page.evaluate(() => { const c = document.getElementById("view"); const b = c.getBoundingClientRect(); const st = getComputedStyle(c); return { box: [b.left, b.top, b.width, b.height], display: st.display, visibility: st.visibility, opacity: st.opacity, w: c.width, h: c.height, canvases: document.querySelectorAll("canvas").length, body: document.body.innerText.slice(0, 200) }; });
  console.log(JSON.stringify(lay));
  const grab = () => page.evaluate(() => new Promise((res) => { let n = 0; const f = () => { if (++n < 3) return requestAnimationFrame(f); res(document.getElementById("view").toDataURL("image/png")); }; requestAnimationFrame(f); }));
  const before = Buffer.from((await grab()).split(",")[1], "base64");
  const held = await page.evaluate((SHAPES) => {
    const mount = window.__WORLD_ROOT.getObjectByName("donnie_head_mount"); const meshes = []; mount.traverse((o) => { if (o.isMesh && o.morphTargetDictionary) meshes.push(o); });
    const set = {};
    for (const m of meshes) for (const [k, i] of Object.entries(m.morphTargetDictionary)) { if (k in SHAPES) { m.morphTargetInfluences[i] = SHAPES[k]; set[k] = (set[k] ?? 0) + 1; } else if (!k.startsWith("eye")) m.morphTargetInfluences[i] = 0; }
    window.__REAL = meshes.map((m) => m.morphTargetInfluences); window.__MESHES = meshes;
    meshes.forEach((m) => { m.morphTargetInfluences = new Proxy(m.morphTargetInfluences, { set: () => true }); });
    const c = document.getElementById("view"); const box = c.getBoundingClientRect();
    return { set, meshes: meshes.length, canvas: { width: c.width, height: c.height, shownWidth: box.width, shownHeight: box.height }, devicePixelRatio: window.devicePixelRatio, tick: window.vrPoker.state().tick };
  }, SHAPES);
  await page.waitForTimeout(700);
  const shot = Buffer.from((await grab()).split(",")[1], "base64"); fs.writeFileSync(out, shot); void before;
  // --zoom place;aim;fov : the same loop's picture from the seat stills' camera (api.setCamera), then the camera handed back
  const ZOOM = flag("zoom", ""); let zoomed = null;
  if (ZOOM) { const [pl, ai, fv] = ZOOM.split(";"); zoomed = await page.evaluate(({ pl, ai, fv }) => { try { window.vrPoker.setCamera(pl, ai, fv); return "set"; } catch (e) { return String(e).slice(0, 200); } }, { pl: pl.split(",").map(Number), ai: ai.split(",").map(Number), fv: Number(fv) });
    await page.waitForTimeout(700); fs.writeFileSync(out.replace(/\.png$/, ".zoom.png"), Buffer.from((await grab()).split(",")[1], "base64")); await page.evaluate(() => { try { window.vrPoker.setCamera(null); } catch { /* as it is */ } }); }
  const after = await page.evaluate(() => { window.__MESHES.forEach((m, i) => { m.morphTargetInfluences = window.__REAL[i]; }); const w = window.vrPoker.state(); return { tick: w.tick, donnie: { action: w.men.Donnie.action, lineId: w.men.Donnie.lineId } }; });
  fs.writeFileSync(out + ".record.json", JSON.stringify({ tool: "/tmp/hd/game_still.mjs", page: url, what: "the game's own page drawing by its own loop; the canvas #view's own px (toDataURL in an animation frame after the game's own draw of that frame), shown 1 to 1 on the page", checkout: { commit: git("rev-parse HEAD"), filesThatDifferFromTheCommit: git("status --porcelain").split("\n").filter(Boolean).length },
    tier, head: { file: head, sha256: sha(head), timesAsked: served }, viewport: PX, layout: lay, zoom: ZOOM || null, zoomSaid: zoomed, held, after, shapes: SHAPES, pageErrors: errors }, null, 1));
  console.log(JSON.stringify({ out, errors: errors.length, served, canvas: held.canvas, set: Object.keys(held.set).length, meshes: held.meshes, tick: [held.tick, after.tick] }));
} finally { await browser.close(); stop(); }
