import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { chromium } from "playwright";

const [BEFORE_DIR, GUARD_DIR, OUT_DIR] = process.argv.slice(2);
if (!BEFORE_DIR || !GUARD_DIR || !OUT_DIR) {
  console.error("Usage: node pipeline/faces/render_b6749_guard.mjs <beforeDistDir> <guardDistDir> <outDir>");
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
const CARDS_FRAME = 1222; // hand.whole, seed 1987: Sal, Vince, and Donnie all at cards

const browser = await chromium.launch({
  headless: true,
  args: [
    "--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl",
    "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--disable-gpu-sandbox",
  ],
});

const captureFromUrl = async (baseUrl, tier, mode) => {
  const page = await browser.newPage({ viewport: { width: 476, height: 357 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(`${baseUrl}/?tier=${tier}&capture=1`, { waitUntil: "domcontentloaded", timeout: 90000 });
  await page.waitForFunction(() => Boolean(window.vrPoker?.ready), null, { timeout: 90000 });

  const out = await page.evaluate(async ({ seatEye, FOV, DIST, CARDS_FRAME, mode }) => {
    const v = window.vrPoker;
    await v.ready;
    v.setCaptions(false);

    const findHeadMesh = (mount) => {
      let headMesh = null;
      mount.traverse((o) => {
        if (o.morphTargetDictionary && o.morphTargetInfluences && !headMesh) headMesh = o;
      });
      return headMesh;
    };

    const readAllWeights = (headMesh) => {
      const w = {};
      if (headMesh?.morphTargetDictionary && headMesh?.morphTargetInfluences) {
        for (const [k, idx] of Object.entries(headMesh.morphTargetDictionary)) {
          const val = headMesh.morphTargetInfluences[idx];
          if (val !== undefined) w[k] = Number(val.toFixed(6));
        }
      }
      return w;
    };

    const snapFront = async (mountName, frameNum, W, H, morphMode) => {
      v.setFormat(W, H);
      await v.frame(frameNum);
      let root = window.vrPokerWorld?.lights?.group;
      while (root && root.parent) root = root.parent;
      const mount = root.getObjectByName(mountName);
      if (!mount) throw new Error(`mount not found: ${mountName}`);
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

      const headMesh = findHeadMesh(mount);
      const prevHook = headMesh ? headMesh.onBeforeRender : null;
      if (headMesh && morphMode === "zero") {
        headMesh.onBeforeRender = function () {
          const inf = this.morphTargetInfluences;
          if (!inf) return;
          for (let i = 0; i < inf.length; i++) inf[i] = 0;
        };
      }

      await v.frame(frameNum);
      root.updateMatrixWorld(true);
      const png = v.png();
      const w = readAllWeights(headMesh);
      if (headMesh && morphMode === "zero") {
        headMesh.onBeforeRender = prevHook || function () {};
      }

      const cam = window.vrPokerWorld?.camera || null;
      if (cam) cam.updateMatrixWorld(true);
      return {
        png,
        frameNum, W, H, fov: FOV, morphMode,
        camPos, camTarget: mid, camUp: [0, 1, 0],
        camWorld: cam ? Array.from(cam.matrixWorld.elements) : null,
        headWorld: headMesh ? Array.from(headMesh.matrixWorld.elements) : null,
        eyeLWorld: Array.from(ballL.matrixWorld.elements),
        eyeRWorld: Array.from(ballR.matrixWorld.elements),
        weights: w,
      };
    };

    const shots = {};
    if (mode === "guard") {
      // Rest stills
      const tkS = await v.makeTake({ preset: "night.first", seed: 1988, captions: false, line: "F1.03" });
      await v.loadTake(tkS.text);
      shots.sal_rest_guard = await snapFront("sal_head_mount", 0, 396, 297, "none");

      const tkV = await v.makeTake({ preset: "night.first", seed: 1988, captions: false, line: "C6.21" });
      await v.loadTake(tkV.text);
      shots.vince_zero = await snapFront("vince_head_mount", 0, 432, 324, "zero");
      shots.vince_guard = await snapFront("vince_head_mount", 0, 432, 324, "none");

      const tkD = await v.makeTake({ preset: "night.first", seed: 1988, captions: false, line: "F1.33" });
      await v.loadTake(tkD.text);
      shots.donnie_nf0_guard = await snapFront("donnie_head_mount", 0, 476, 357, "none");

      // Cards stills (hand.whole, seed 1987, frame 1222: all 3 men at cards)
      const tkC = await v.makeTake({ preset: "hand.whole", seed: 1987, ticks: 2600, captions: false });
      await v.loadTake(tkC.text);
      shots.sal_cards_guard = await snapFront("sal_head_mount", CARDS_FRAME, 396, 297, "none");
      shots.vince_cards_guard = await snapFront("vince_head_mount", CARDS_FRAME, 432, 324, "none");
      shots.donnie_cards_guard = await snapFront("donnie_head_mount", CARDS_FRAME, 476, 357, "none");
    } else {
      // Before (dist_b6425_tip): Sal rest (for exact byte-for-byte check) + all 3 men at cards
      const tkS = await v.makeTake({ preset: "night.first", seed: 1988, captions: false, line: "F1.03" });
      await v.loadTake(tkS.text);
      shots.sal_rest_before = await snapFront("sal_head_mount", 0, 396, 297, "none");

      const tkC = await v.makeTake({ preset: "hand.whole", seed: 1987, ticks: 2600, captions: false });
      await v.loadTake(tkC.text);
      shots.sal_cards_before = await snapFront("sal_head_mount", CARDS_FRAME, 396, 297, "none");
      shots.vince_cards_before = await snapFront("vince_head_mount", CARDS_FRAME, 432, 324, "none");
      shots.donnie_cards_before = await snapFront("donnie_head_mount", CARDS_FRAME, 476, 357, "none");
    }
    return shots;
  }, { seatEye, FOV, DIST, CARDS_FRAME, mode });

  await page.close();
  return { out, errors };
};

const meta = {};
try {
  for (const tier of ["rough", "film"]) {
    const t0 = Date.now();
    meta[tier] = {};
    const gRes = await captureFromUrl(guardSrv.url, tier, "guard");
    const bRes = await captureFromUrl(beforeSrv.url, tier, "before");
    const allShots = { ...gRes.out, ...bRes.out };
    for (const [key, val] of Object.entries(allShots)) {
      const [man, ...rest] = key.split("_");
      const fn = `${man}_${tier}_${rest.join("_")}.png`;
      const b64 = val.png.replace(/^data:image\/png;base64,/, "");
      writeFileSync(join(OUT_DIR, fn), Buffer.from(b64, "base64"));
      const { png, ...info } = val;
      meta[tier][fn] = info;
    }
    console.log(`[${tier}] done in ${((Date.now() - t0) / 1000).toFixed(1)}s, errors=${gRes.errors.length + bRes.errors.length}`);
  }
  writeFileSync(join(OUT_DIR, "meta.json"), JSON.stringify(meta, null, 2));
} finally {
  await browser.close();
  beforeSrv.srv.close();
  guardSrv.srv.close();
}
