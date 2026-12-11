import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { chromium } from "playwright";

const [DIST_DIR, OUT_DIR] = process.argv.slice(2);
if (!DIST_DIR || !OUT_DIR) {
  console.error("Usage: node pipeline/faces/render_b6565_exact_judge.mjs <distDir> <outDir>");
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

      const readAllWeights = (mount) => {
        const w = {};
        let headMesh = null;
        mount.traverse((o) => {
          if (o.morphTargetDictionary && o.morphTargetInfluences && !headMesh) {
            headMesh = o;
            for (const [k, idx] of Object.entries(o.morphTargetDictionary)) {
              const val = o.morphTargetInfluences[idx];
              if (val !== undefined) w[k] = Number(val.toFixed(6));
            }
          }
        });
        return { w, headMesh };
      };

      const snapFront = async (mountName, frameNum, W, H) => {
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
        await v.frame(frameNum);
        root.updateMatrixWorld(true);
        const { w, headMesh } = readAllWeights(mount);
        const cam = window.vrPokerWorld?.camera || null;
        if (cam) cam.updateMatrixWorld(true);
        return {
          png: v.png(),
          frameNum, W, H, fov: FOV,
          camPos, camTarget: mid, camUp: [0, 1, 0],
          camWorld: cam ? Array.from(cam.matrixWorld.elements) : null,
          headWorld: headMesh ? Array.from(headMesh.matrixWorld.elements) : null,
          eyeLWorld: Array.from(ballL.matrixWorld.elements),
          eyeRWorld: Array.from(ballR.matrixWorld.elements),
          weights: w,
        };
      };

      const findZeroBlinkRest = async (mountName, preset, line) => {
        const tk = await v.makeTake(line ? { preset, seed: 1988, captions: false, line } : { preset, seed: 1988, captions: false });
        await v.loadTake(tk.text);
        let root = window.vrPokerWorld?.lights?.group;
        while (root && root.parent) root = root.parent;
        const mount = root.getObjectByName(mountName);
        for (const f of [0, 1, 2, 4, 6, 8, 10]) {
          await v.frame(f);
          const { w } = readAllWeights(mount);
          const isRest = (w.jawOpen || 0) === 0 && (w.mouthSmileLeft || 0) === 0 && (w.cheekSquintLeft || 0) === 0 && (w.eyeSquintLeft || 0) === 0;
          if (isRest && (w.eyeBlinkLeft || 0) === 0 && (w.eyeBlinkRight || 0) === 0) {
            return { found: true, preset, f };
          }
        }
        return { found: false, preset };
      };

      const shots = {};

      // 1. Vince (432x324)
      let zbV = await findZeroBlinkRest("vince_head_mount", "night.first", "C6.21");
      if (!zbV.found) zbV = await findZeroBlinkRest("vince_head_mount", "hand.before-draw", null);
      if (zbV.found) {
        shots.vince_rest = await snapFront("vince_head_mount", zbV.f, 432, 324);
      } else {
        const tkV0 = await v.makeTake({ preset: "night.first", seed: 1988, captions: false, line: "C6.21" });
        await v.loadTake(tkV0.text);
        shots.vince_rest = await snapFront("vince_head_mount", 0, 432, 324);
      }
      const tkV = await v.makeTake({ preset: "night.first", seed: 1988, captions: false, line: "C6.21" });
      await v.loadTake(tkV.text);
      shots.vince_c621 = await snapFront("vince_head_mount", 18, 432, 324);
      shots.vince_holdout = await snapFront("vince_head_mount", 12, 432, 324);

      // 2. Donnie (476x357)
      let zbD = await findZeroBlinkRest("donnie_head_mount", "night.first", "F1.33");
      if (!zbD.found) zbD = await findZeroBlinkRest("donnie_head_mount", "hand.before-draw", null);
      if (zbD.found) {
        shots.donnie_rest = await snapFront("donnie_head_mount", zbD.f, 476, 357);
      } else {
        const tkD0 = await v.makeTake({ preset: "night.first", seed: 1988, captions: false, line: "F1.33" });
        await v.loadTake(tkD0.text);
        shots.donnie_rest = await snapFront("donnie_head_mount", 0, 476, 357);
      }
      const tkD = await v.makeTake({ preset: "night.first", seed: 1988, captions: false, line: "F1.33" });
      await v.loadTake(tkD.text);
      shots.donnie_f133 = await snapFront("donnie_head_mount", 84, 476, 357);
      shots.donnie_holdout = await snapFront("donnie_head_mount", 78, 476, 357);

      // 3. Sal (398x298)
      const tkS = await v.makeTake({ preset: "night.first", seed: 1988, captions: false, line: "F1.03" });
      await v.loadTake(tkS.text);
      shots.sal_rest = await snapFront("sal_head_mount", 0, 398, 298);
      shots.sal_f103 = await snapFront("sal_head_mount", 251, 398, 298);

      const tkD2 = await v.makeTake({ preset: "night.first", seed: 1988, captions: false, line: "D2.10" });
      await v.loadTake(tkD2.text);
      shots.sal_d210 = await snapFront("sal_head_mount", 9, 398, 298);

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
