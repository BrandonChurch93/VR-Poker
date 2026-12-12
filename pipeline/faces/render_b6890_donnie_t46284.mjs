import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { chromium } from "playwright";

const [TIER, BEFORE_DIR, GUARD_DIR, OUT_DIR] = process.argv.slice(2);
if (!TIER || !BEFORE_DIR || !GUARD_DIR || !OUT_DIR) {
  console.error("Usage: node pipeline/faces/render_b6890_donnie_t46284.mjs <rough|film> <beforeDistDir> <guardDistDir> <outDir>");
  process.exit(1);
}
mkdirSync(OUT_DIR, { recursive: true });

const MIME = {
  ".html": "text/html", ".js": "application/javascript", ".css": "text/css",
  ".json": "application/json", ".glb": "model/gltf-binary", ".png": "image/png",
  ".ttf": "font/ttf", ".woff2": "font/woff2", ".wasm": "application/wasm",
  ".ogg": "audio/ogg", ".wav": "audio/wav", ".mp3": "audio/mpeg",
};

const startServer = async (distDir) => {
  const roots = [resolve(distDir), resolve("public")];
  const srv = createServer((req, res) => {
    const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
    const rel = urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, "");
    for (const r of roots) {
      const p = join(r, rel);
      if (existsSync(p) && statSync(p).isFile()) {
        res.writeHead(200, { "Content-Type": MIME[extname(p)] || "application/octet-stream" });
        res.end(readFileSync(p));
        return;
      }
    }
    res.writeHead(404);
    res.end();
  });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  return { srv, url: `http://127.0.0.1:${srv.address().port}` };
};

const beforeSrv = await startServer(BEFORE_DIR);
const guardSrv = await startServer(GUARD_DIR);

const FOV = 13.3, DIST = 0.918;
const seatEye = [0, 1.15, 0.95];
const TARGET_TICK = 46284;
const TARGET_FRAME = 23142;

const browser = await chromium.launch({
  headless: true,
  args: [
    "--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl",
    "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--disable-gpu-sandbox",
  ],
});

const captureOne = async (baseUrl, tag) => {
  const page = await browser.newPage({ viewport: { width: 476, height: 357 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(`${baseUrl}/?tier=${TIER}&capture=1`, { waitUntil: "domcontentloaded", timeout: 90000 });
  await page.waitForFunction(() => Boolean(window.vrPoker?.ready), null, { timeout: 90000 });

  const shot = await page.evaluate(async ({ seatEye, FOV, DIST, TARGET_TICK, TARGET_FRAME }) => {
    const v = window.vrPoker;
    await v.ready;
    v.setCaptions(false);
    v.setFormat(476, 357);
    const tkC = await v.makeTake({ preset: "night.first", seed: 2, ticks: TARGET_TICK + 10, captions: false });
    await v.loadTake(tkC.text);
    const fr0 = await v.frame(TARGET_FRAME);

    let root = window.vrPokerWorld?.lights?.group;
    while (root && root.parent) root = root.parent;
    const mount = root.getObjectByName("donnie_head_mount");
    if (!mount) throw new Error("mount not found: donnie_head_mount");
    root.updateMatrixWorld(true);
    const ballL = mount.getObjectByName("eyeball_L");
    const ballR = mount.getObjectByName("eyeball_R");
    const eL = ballL.matrixWorld.elements;
    const eR = ballR.matrixWorld.elements;
    const mid = [(eL[12] + eR[12]) * 0.5, (eL[13] + eR[13]) * 0.5, (eL[14] + eR[14]) * 0.5];
    const m = mount.matrixWorld.elements;
    let fx = m[8], fy = m[9], fz = m[10];
    const fl = Math.hypot(fx, fy, fz) || 1;
    fx /= fl; fy /= fl; fz /= fl;
    const toSeat = [seatEye[0] - mid[0], seatEye[1] - mid[1], seatEye[2] - mid[2]];
    if (fx * toSeat[0] + fy * toSeat[1] + fz * toSeat[2] < 0) {
      fx = -fx; fy = -fy; fz = -fz;
    }
    const camPos = [mid[0] + fx * DIST, mid[1] + fy * DIST, mid[2] + fz * DIST];
    v.setCamera(camPos, mid, FOV);
    const fr1 = await v.frame(TARGET_FRAME);
    root.updateMatrixWorld(true);
    const png = v.png();

    let headMesh = null;
    mount.traverse((o) => {
      if (o.morphTargetDictionary && o.morphTargetInfluences && !headMesh) headMesh = o;
    });
    const w = {};
    if (headMesh?.morphTargetDictionary && headMesh?.morphTargetInfluences) {
      for (const [k, idx] of Object.entries(headMesh.morphTargetDictionary)) {
        const val = headMesh.morphTargetInfluences[idx];
        if (val !== undefined) w[k] = Number(val.toFixed(6));
      }
    }
    return { png, frameNum: TARGET_FRAME, tick: fr1?.tick ?? TARGET_TICK, frameRes: fr1, W: 476, H: 357, fov: FOV, camPos, camTarget: mid, weights: w };
  }, { seatEye, FOV, DIST, TARGET_TICK, TARGET_FRAME });

  await page.close();
  const fname = `donnie_${TIER}_t46284_${tag}.png`;
  const b64 = shot.png.replace(/^data:image\/png;base64,/, "");
  writeFileSync(join(OUT_DIR, fname), Buffer.from(b64, "base64"));
  const { png: _p, ...meta } = shot;
  return { fname, meta, errors };
};

const t0 = Date.now();
const rBefore = await captureOne(beforeSrv.url, "before");
const rGuard = await captureOne(guardSrv.url, "guard");
const elapsed = ((Date.now() - t0) / 1000).toFixed(1);

writeFileSync(join(OUT_DIR, `meta_${TIER}.json`), JSON.stringify({
  [rBefore.fname]: rBefore.meta,
  [rGuard.fname]: rGuard.meta,
}, null, 2));

await browser.close();
beforeSrv.srv.close();
guardSrv.srv.close();
console.log(JSON.stringify({
  tier: TIER,
  elapsed_s: Number(elapsed),
  errors: [...rBefore.errors, ...rGuard.errors],
  before_blink: [rBefore.meta.weights.eyeBlinkLeft, rBefore.meta.weights.eyeBlinkRight],
  guard_blink: [rGuard.meta.weights.eyeBlinkLeft, rGuard.meta.weights.eyeBlinkRight],
}));
