import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { chromium } from "playwright";

const [BEFORE_DIR, AFTER_DIR, OUT_DIR] = process.argv.slice(2);
if (!BEFORE_DIR || !AFTER_DIR || !OUT_DIR) {
  console.error("Usage: node pipeline/faces/render_b6732_vince_cards.mjs <beforeDistDir> <afterDistDir> <outDir>");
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
const afterSrv = await startServer(AFTER_DIR);

const FOV = 13.3, DIST = 0.918;
const seatEye = [0, 1.15, 0.95];
const FRAME_NUM = 1222; // hand.whole, seed 1987, tick 4309: Vince settled at cards (eyeLookDown=0.45, pitch=0.3582)

const browser = await chromium.launch({
  headless: true,
  args: [
    "--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl",
    "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--disable-gpu-sandbox",
  ],
});

const captureVinceCards = async (baseUrl, tier) => {
  const page = await browser.newPage({ viewport: { width: 432, height: 324 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(`${baseUrl}/?tier=${tier}&capture=1`, { waitUntil: "domcontentloaded", timeout: 90000 });
  await page.waitForFunction(() => Boolean(window.vrPoker?.ready), null, { timeout: 90000 });

  const shot = await page.evaluate(async ({ seatEye, FOV, DIST, FRAME_NUM }) => {
    const v = window.vrPoker;
    await v.ready;
    v.setCaptions(false);
    const tk = await v.makeTake({ preset: "hand.whole", seed: 1987, ticks: 2600, captions: false });
    await v.loadTake(tk.text);
    v.setFormat(432, 324);
    await v.frame(FRAME_NUM);

    let root = window.vrPokerWorld?.lights?.group;
    while (root && root.parent) root = root.parent;
    const mount = root.getObjectByName("vince_head_mount");
    if (!mount) throw new Error("vince_head_mount not found");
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
    await v.frame(FRAME_NUM);
    root.updateMatrixWorld(true);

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
    const png = v.png();
    const cam = window.vrPokerWorld?.camera || null;
    if (cam) cam.updateMatrixWorld(true);
    return {
      png,
      preset: "hand.whole", seed: 1987, ticks: 2600, frameNum: FRAME_NUM,
      W: 432, H: 324, fov: FOV,
      camPos, camTarget: mid, camUp: [0, 1, 0],
      camWorld: cam ? Array.from(cam.matrixWorld.elements) : null,
      headWorld: headMesh ? Array.from(headMesh.matrixWorld.elements) : null,
      eyeLWorld: Array.from(ballL.matrixWorld.elements),
      eyeRWorld: Array.from(ballR.matrixWorld.elements),
      weights: w,
    };
  }, { seatEye, FOV, DIST, FRAME_NUM });

  await page.close();
  return { shot, errors };
};

const meta = {};
try {
  for (const tier of ["rough", "film"]) {
    const t0 = Date.now();
    meta[tier] = {};
    const bRes = await captureVinceCards(beforeSrv.url, tier);
    const aRes = await captureVinceCards(afterSrv.url, tier);
    for (const [tag, res] of [["before", bRes], ["a", aRes]]) {
      const fn = `vince_${tier}_cards_${tag}.png`;
      const b64 = res.shot.png.replace(/^data:image\/png;base64,/, "");
      writeFileSync(join(OUT_DIR, fn), Buffer.from(b64, "base64"));
      const { png, ...info } = res.shot;
      meta[tier][fn] = info;
    }
    console.log(`[${tier}] done in ${((Date.now() - t0) / 1000).toFixed(1)}s, errors=${bRes.errors.length + aRes.errors.length}`);
  }
  writeFileSync(join(OUT_DIR, "meta.json"), JSON.stringify(meta, null, 2));
} finally {
  await browser.close();
  beforeSrv.srv.close();
  afterSrv.srv.close();
}
