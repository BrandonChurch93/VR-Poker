// B8020 4 (iii): the forehead test's own frame (tests/world.donnie.forehead-r240.browser.test.ts: its page, camera, boxes and counts, copied),
// drawn on a tree with the tree's own head or a scratch pair answered in its place, and SAVED with the mask so the boxes can be looked at.
// A reading: changes no file of the tree; the test is the judge, this only shows what it sees.
// usage: node b8020.forehead.tool.mjs <tree> <out dir> [<dir of donnie-head.<tier>.scratch.glb>] [tiers=rough,film]
import { spawn } from "node:child_process"; import { createRequire } from "node:module"; import path from "node:path"; import fs from "node:fs";
const [TREE, OUT, SCR, TIERS = "rough,film"] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const require = createRequire(path.join(TREE, "package.json")); const { chromium } = require("playwright");
const W = 960, H = 540, SEAT_EYE = [0, 1.25, 0.898];
const BOXES = { fh: [[370, 145, 595, 195]], mf: [[370, 270, 595, 330]], ck: [[355, 330, 440, 410], [525, 330, 610, 410]] };
const avail = () => Math.floor(Number(/MemAvailable:\s+(\d+)/.exec(fs.readFileSync("/proc/meminfo", "utf8"))[1]) / 1024);
if (avail() < 1000) { console.log("NOT STARTED: memory", avail()); process.exit(3); }
const port = 4900 + Math.floor(Math.random() * 90);
const srv = spawn(path.join(TREE, "node_modules/.bin/vite"), ["--host", "127.0.0.1", "--port", String(port), "--strictPort", "--bypass-lock"], { cwd: TREE, stdio: "ignore", detached: true });
let browser = null; const out = {};
try {
  let ready = false;
  for (let i = 0; i < 200 && !ready; i++) { try { ready = (await fetch(`http://127.0.0.1:${port}/`)).ok; } catch {} if (!ready) await new Promise((r) => setTimeout(r, 150)); }
  if (!ready) throw new Error("no page server");
  browser = await chromium.launch({ headless: true, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
  for (const tier of TIERS.split(",")) {
    if (avail() < 1000) { console.log(tier, "NOT DRAWN: memory", avail()); continue; }
    const ctx = await browser.newContext({ viewport: { width: W, height: H } }); const page = await ctx.newPage();
    await page.route("**/src/world/lights.ts*", async (route) => { const resp = await route.fetch(); let body = await resp.text();
      body = body.replaceAll("while (rootObj.parent) rootObj = rootObj.parent;", "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;"); await route.fulfill({ response: resp, body }); });
    if (SCR) await page.route(`**/donnie-head.${tier}.glb*`, async (route) => { await route.fulfill({ status: 200, contentType: "model/gltf-binary", body: fs.readFileSync(path.join(SCR, `donnie-head.${tier}.scratch.glb`)) }); });
    await page.goto(`http://127.0.0.1:${port}/?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=${W}&h=${H}&dart=0`, { waitUntil: "domcontentloaded", timeout: 120000 });
    await page.waitForFunction(() => Boolean(window.vrPoker?.ready), null, { timeout: 120000 });
    const res = await page.evaluate(async ({ eye, boxes }) => {
      const api = window.vrPoker; await api.ready; const w = api.state();
      for (const man of ["Sal", "Vince", "Donnie"]) { const m = w.men[man]; m.lineId = null; m.lastLineId = null; m.lineSince = 0; m.lineUntil = 0; m.action = "idle"; m.actionSince = 0; m.actionUntil = 0; m.temper = 0; m.tells = [];
        m.lookPoint = eye; m.lookFromPoint = eye; m.lookFromEyes = eye; m.lookFromShoulders = eye; m.lookFromStand = eye; m.lookSince = 1080; }
      w.talk.speaking.length = 0; w.tick = 1200; api.still("eyes");
      const root = window.__WORLD_ROOT, T = window.__THREE_REF; root.updateMatrixWorld(true); let headMesh = null;
      root.traverse((o) => { if (o.isMesh && o.name === "head") { let p = o; while (p) { if (p.name && p.name.toLowerCase().includes("donnie")) { headMesh = o; break; } p = p.parent; } } });
      const box = new T.Box3().setFromObject(headMesh); const c = box.getCenter(new T.Vector3()); api.setCamera(eye, [c.x, c.y + 0.01, c.z], 19.0);
      const frameB64 = api.still("eyes");
      const origMat = headMesh.material; const maskMat = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, side: origMat.side }); const hidden = [];
      root.traverse((o) => { if (o.isMesh && o !== headMesh) { hidden.push({ o, v: o.visible }); o.visible = false; } });
      headMesh.material = maskMat; const maskB64 = api.still("eyes"); headMesh.material = origMat; for (const h of hidden) h.o.visible = h.v;
      async function dec(b64) { const img = new Image(); img.src = b64; await img.decode(); const cv = document.createElement("canvas"); cv.width = img.width; cv.height = img.height; const g = cv.getContext("2d"); g.drawImage(img, 0, 0); return { w: img.width, h: img.height, d: g.getImageData(0, 0, img.width, img.height).data }; }
      const fr = await dec(frameB64), mk = await dec(maskB64);
      const med = (a) => { if (!a.length) return 0; a.sort((x, y) => x - y); return a[Math.floor(a.length / 2)]; };
      const collect = (rects) => { const lums = []; let r240 = 0, rMax = 0, n = 0, all = 0;
        for (const [x0, y0, x1, y1] of rects) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = (y * fr.w + x) * 4; all++; if (mk.d[i] <= 180) continue; const r = fr.d[i], g = fr.d[i + 1], b = fr.d[i + 2]; const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
          if (r > g && g > b && r - b >= 12 && lum >= 40) { lums.push(lum); if (r >= 240) r240++; if (r > rMax) rMax = r; n++; } }
        const s = lums.slice().sort((x, y) => x - y); const q = (p) => s.length ? s[Math.floor((s.length - 1) * p)] : 0;
        return { lum: med(lums), r240Pct: n ? (r240 * 100) / n : 0, rMax, n, all, q10: q(0.1), q25: q(0.25), q75: q(0.75), q90: q(0.9) }; };
      const fh = collect(boxes.fh), mf = collect(boxes.mf), ck = collect(boxes.ck), ckL = collect([boxes.ck[0]]), ckR = collect([boxes.ck[1]]);
      return { frameB64, maskB64, m: { fh, mf, ck, ckL, ckR, mfOverFh: fh.lum > 0 ? mf.lum / fh.lum : 0, ckOverFh: fh.lum > 0 ? ck.lum / fh.lum : 0 } };
    }, { eye: SEAT_EYE, boxes: BOXES });
    await ctx.close();
    fs.writeFileSync(path.join(OUT, `frame.${tier}.png`), Buffer.from(res.frameB64.split(",")[1], "base64")); fs.writeFileSync(path.join(OUT, `mask.${tier}.png`), Buffer.from(res.maskB64.split(",")[1], "base64"));
    out[tier] = res.m; const r = (x) => Math.round(x * 10) / 10;
    console.log(`${tier}: fhLum ${r(res.m.fh.lum)} r240 ${res.m.fh.r240Pct.toFixed(2)}% mf/fh ${res.m.mfOverFh.toFixed(3)} ck/fh ${res.m.ckOverFh.toFixed(3)} (bar 0.65) | ck lum ${r(res.m.ck.lum)} n ${res.m.ck.n} of ${res.m.ck.all} q10 ${r(res.m.ck.q10)} q25 ${r(res.m.ck.q25)} q75 ${r(res.m.ck.q75)} q90 ${r(res.m.ck.q90)} | ckL ${r(res.m.ckL.lum)} n ${res.m.ckL.n} ckR ${r(res.m.ckR.lum)} n ${res.m.ckR.n}`);
  }
} finally { if (browser) await browser.close(); try { process.kill(-srv.pid, "SIGTERM"); } catch {} }
fs.writeFileSync(path.join(OUT, "forehead.json"), JSON.stringify({ tree: TREE, scratch: SCR || null, boxes: BOXES, tiers: out }, null, 1));
