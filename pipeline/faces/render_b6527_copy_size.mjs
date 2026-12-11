import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { chromium } from "playwright";

const [DIST_DIR, OUT_DIR] = process.argv.slice(2);
if (!DIST_DIR || !OUT_DIR) {
  console.error("Usage: node pipeline/faces/render_b6527_copy_size.mjs <distDir> <outDir>");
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

      const readWeights = (mount) => {
        const w = {};
        mount.traverse((o) => {
          if (o.morphTargetDictionary && o.morphTargetInfluences && Object.keys(w).length === 0) {
            for (const k of ["jawOpen", "mouthSmileLeft", "mouthSmileRight", "cheekSquintLeft", "cheekSquintRight", "eyeSquintLeft", "eyeSquintRight", "eyeBlinkLeft", "eyeBlinkRight"]) {
              const idx = o.morphTargetDictionary[k];
              if (idx !== undefined) w[k] = Number(o.morphTargetInfluences[idx].toFixed(4));
            }
          }
        });
        return w;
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
        return { png: v.png(), frameNum, W, H, weights: readWeights(mount) };
      };

      const findZeroBlinkRest = async (mountName, preset, line) => {
        const tk = await v.makeTake(line ? { preset, seed: 1988, captions: false, line } : { preset, seed: 1988, captions: false });
        await v.loadTake(tk.text);
        let root = window.vrPokerWorld?.lights?.group;
        while (root && root.parent) root = root.parent;
        const mount = root.getObjectByName(mountName);
        for (const f of [0, 1, 2, 4, 6, 8, 10]) {
          await v.frame(f);
          const w = readWeights(mount);
          const isRest = (w.jawOpen || 0) === 0 && (w.mouthSmileLeft || 0) === 0 && (w.cheekSquintLeft || 0) === 0 && (w.eyeSquintLeft || 0) === 0;
          if (isRest && (w.eyeBlinkLeft || 0) === 0 && (w.eyeBlinkRight || 0) === 0) {
            return { found: true, preset, f, w };
          }
        }
        return { found: false, preset };
      };

      const shots = {};
      const blinkProbe = {};

      // 1. Vince at 432x324 (F2 copy IOD ~167 px)
      let zbV = await findZeroBlinkRest("vince_head_mount", "night.first", "C6.21");
      if (!zbV.found) zbV = await findZeroBlinkRest("vince_head_mount", "hand.before-draw", null);
      blinkProbe.vince = zbV;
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

      // 2. Donnie at 476x357 (F3 copy IOD ~153 px)
      let zbD = await findZeroBlinkRest("donnie_head_mount", "night.first", "F1.33");
      if (!zbD.found) zbD = await findZeroBlinkRest("donnie_head_mount", "hand.before-draw", null);
      blinkProbe.donnie = zbD;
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

      // 3. Sal at 398x298 (F1 copy IOD ~180.5 px)
      const tkS = await v.makeTake({ preset: "night.first", seed: 1988, captions: false, line: "F1.03" });
      await v.loadTake(tkS.text);
      shots.sal_rest = await snapFront("sal_head_mount", 0, 398, 298);
      shots.sal_f103 = await snapFront("sal_head_mount", 251, 398, 298);

      const tkD2 = await v.makeTake({ preset: "night.first", seed: 1988, captions: false, line: "D2.10" });
      await v.loadTake(tkD2.text);
      shots.sal_d210 = await snapFront("sal_head_mount", 9, 398, 298);

      return { shots, blinkProbe };
    }, { seatEye, FOV, DIST });

    const sec = Number(((Date.now() - t0) / 1000).toFixed(1));
    meta[tier] = { sec, errors, blinkProbe: out.blinkProbe };
    for (const [k, s] of Object.entries(out.shots)) {
      const fn = `${k.replace("_", `_${tier}_`)}.png`;
      const b64 = s.png.replace(/^data:image\/png;base64,/, "");
      writeFileSync(join(OUT_DIR, fn), Buffer.from(b64, "base64"));
      meta[tier][fn] = { frameNum: s.frameNum, W: s.W, H: s.H, weights: s.weights };
    }
    console.log(`[B6527] ${tier}: ${sec}s errors=${errors.length} blinkProbe=${JSON.stringify(out.blinkProbe)}`);
    await page.close();
  }
} finally {
  writeFileSync(join(OUT_DIR, "meta.json"), JSON.stringify(meta, null, 2));
  await browser.close();
  server.close();
}
