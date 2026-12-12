import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { chromium } from "playwright";

const [DIST_DIR, OUT_DIR] = process.argv.slice(2);
if (!DIST_DIR || !OUT_DIR) {
  console.error("Usage: node pipeline/faces/render_b6713_six_stills.mjs <distDir> <outDir>");
  process.exit(1);
}
mkdirSync(OUT_DIR, { recursive: true });
const roots = [resolve(DIST_DIR), resolve("public")];
const MIME = {
  ".html": "text/html", ".js": "application/javascript", ".css": "text/css",
  ".json": "application/json", ".glb": "model/gltf-binary", ".png": "image/png",
  ".ttf": "font/ttf", ".woff2": "font/woff2", ".wasm": "application/wasm",
  ".ogg": "audio/ogg", ".wav": "audio/wav", ".mp3": "audio/mpeg",
};
const server = createServer((req, res) => {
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
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const baseUrl = `http://127.0.0.1:${server.address().port}`;

const FOV = 13.3, DIST = 0.918;
const seatEye = [0, 1.15, 0.95];

const browser = await chromium.launch({
  headless: true,
  args: [
    "--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl",
    "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--disable-gpu-sandbox",
  ],
});

const meta = {};
try {
  for (const tier of ["rough", "film"]) {
    const t0 = Date.now();
    const page = await browser.newPage({ viewport: { width: 476, height: 357 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.goto(`${baseUrl}/?tier=${tier}&capture=1`, { waitUntil: "domcontentloaded", timeout: 90000 });
    await page.waitForFunction(() => Boolean(window.vrPoker?.ready), null, { timeout: 90000 });

    const out = await page.evaluate(async ({ seatEye, FOV, DIST }) => {
      const v = window.vrPoker;
      await v.ready;
      v.setCaptions(false);

      const findHeadMesh = (mount) => {
        let headMesh = null;
        mount.traverse((o) => {
          if (o.morphTargetDictionary && o.morphTargetInfluences && !headMesh) {
            headMesh = o;
          }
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
        if (headMesh && morphMode !== "none") {
          headMesh.onBeforeRender = function () {
            const dict = this.morphTargetDictionary;
            const inf = this.morphTargetInfluences;
            if (!dict || !inf) return;
            if (morphMode === "zero") {
              for (let i = 0; i < inf.length; i++) inf[i] = 0;
            } else if (morphMode === "a") {
              if (dict.eyeBlinkLeft !== undefined) inf[dict.eyeBlinkLeft] = 0;
              if (dict.eyeBlinkRight !== undefined) inf[dict.eyeBlinkRight] = 0;
            }
          };
        }

        await v.frame(frameNum);
        root.updateMatrixWorld(true);
        const png = v.png();
        const w = readAllWeights(headMesh);
        if (headMesh && morphMode !== "none") {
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

      // 1. Vince (432x324), night.first frame 0: (i) zero weights, (ii) (a) eyeBlink=0
      const tkV = await v.makeTake({ preset: "night.first", seed: 1988, captions: false, line: "C6.21" });
      await v.loadTake(tkV.text);
      shots.vince_zero = await snapFront("vince_head_mount", 0, 432, 324, "zero");
      shots.vince_a = await snapFront("vince_head_mount", 0, 432, 324, "a");

      // 2. Donnie (476x357), night.first frame 0 (rest, no overrides)
      const tkD = await v.makeTake({ preset: "night.first", seed: 1988, captions: false, line: "F1.33" });
      await v.loadTake(tkD.text);
      shots.donnie_nf0 = await snapFront("donnie_head_mount", 0, 476, 357, "none");

      return shots;
    }, { seatEye, FOV, DIST });

    meta[tier] = {};
    for (const [key, val] of Object.entries(out)) {
      const [man, ...rest] = key.split("_");
      const fn = `${man}_${tier}_${rest.join("_")}.png`;
      const b64 = val.png.replace(/^data:image\/png;base64,/, "");
      writeFileSync(join(OUT_DIR, fn), Buffer.from(b64, "base64"));
      const { png, ...info } = val;
      meta[tier][fn] = info;
    }
    console.log(`[${tier}] done in ${((Date.now() - t0) / 1000).toFixed(1)}s, errors=${errors.length}`);
    await page.close();
  }
  writeFileSync(join(OUT_DIR, "meta.json"), JSON.stringify(meta, null, 2));
} finally {
  await browser.close();
  server.close();
}
