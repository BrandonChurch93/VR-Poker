import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { chromium } from "playwright";

const [DIST_DIR, OUT_DIR] = process.argv.slice(2);
if (!DIST_DIR || !OUT_DIR) {
  console.error("Usage: node pipeline/faces/render_b6498_vd_front_eyes.mjs <distDir> <outDir>");
  process.exit(1);
}
mkdirSync(OUT_DIR, { recursive: true });
const roots = [resolve(DIST_DIR), resolve("public")];
const MIME = {
  ".html": "text/html",
  ".js": "application/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".glb": "model/gltf-binary",
  ".png": "image/png",
  ".ttf": "font/ttf",
  ".woff2": "font/woff2",
  ".wasm": "application/wasm",
  ".ogg": "audio/ogg",
  ".wav": "audio/wav",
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
  res.end("not found");
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const baseUrl = `http://127.0.0.1:${server.address().port}`;

const seatEye = [0, 1.25, 0.898];
const W = 320, H = 240, FOV = 13.3, DIST = 0.918;
const browser = await chromium.launch({
  headless: true,
  args: [
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
    "--disable-gpu-sandbox",
  ],
});

const meta = {};
try {
  for (const tier of ["rough", "film"]) {
    const t0 = Date.now();
    const page = await browser.newPage({ viewport: { width: W, height: H } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.goto(`${baseUrl}/?tier=${tier}&capture=1`, { waitUntil: "domcontentloaded", timeout: 90000 });
    await page.waitForFunction(() => Boolean(window.vrPoker?.ready), null, { timeout: 90000 });

    const out = await page.evaluate(async ({ seatEye, W, H, FOV, DIST }) => {
      const v = window.vrPoker;
      await v.ready;
      v.setFormat(W, H);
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

      const snapFront = async (mountName, frameNum) => {
        await v.frame(frameNum);
        let root = window.vrPokerWorld?.lights?.group;
        while (root && root.parent) root = root.parent;
        const mount = root.getObjectByName(mountName);
        if (!mount) throw new Error(`mount not found: ${mountName}`);
        root.updateMatrixWorld(true);
        const ballL = mount.getObjectByName("eyeball_L");
        const ballR = mount.getObjectByName("eyeball_R");
        if (!ballL || !ballR) throw new Error(`eyeballs not found on ${mountName}`);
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
        return { png: v.png(), frameNum, mid, fwd: [fx, fy, fz], weights: readWeights(mount) };
      };

      const findPeakFrame = async (mountName, candidates) => {
        let bestF = candidates[0], bestScore = -1;
        for (const f of candidates) {
          await v.frame(f);
          let root = window.vrPokerWorld?.lights?.group;
          while (root && root.parent) root = root.parent;
          const mount = root.getObjectByName(mountName);
          const w = readWeights(mount);
          // Skip blink frames!
          if ((w.eyeBlinkLeft || 0) > 0.1 || (w.eyeBlinkRight || 0) > 0.1) continue;
          const score = (w.jawOpen || 0) + (w.cheekSquintLeft || 0) + (w.eyeSquintLeft || 0) + 0.5 * (w.mouthSmileLeft || 0);
          if (score > bestScore) { bestScore = score; bestF = f; }
        }
        return bestF;
      };

      // 1. Vince: C6.21 rest (frame 0) + laugh peak
      const tkV = await v.makeTake({ preset: "night.first", seed: 1988, captions: false, line: "C6.21" });
      await v.loadTake(tkV.text);
      const vinceRest = await snapFront("vince_head_mount", 0);
      const vPeak = await findPeakFrame("vince_head_mount", [15, 16, 14, 18, 20, 25, 30, 10, 5]);
      const vinceLaugh = await snapFront("vince_head_mount", vPeak);

      // 2. Donnie: F1.33 rest (frame 0) + laugh peak
      const tkD = await v.makeTake({ preset: "night.first", seed: 1988, captions: false, line: "F1.33" });
      await v.loadTake(tkD.text);
      const donnieRest = await snapFront("donnie_head_mount", 0);
      const dPeak = await findPeakFrame("donnie_head_mount", [81, 82, 80, 78, 84, 75, 88, 92]);
      const donnieLaugh = await snapFront("donnie_head_mount", dPeak);

      return { vinceRest, vinceLaugh, donnieRest, donnieLaugh };
    }, { seatEye, W, H, FOV, DIST });

    const saves = [
      [`vince_${tier}_rest.png`, out.vinceRest],
      [`vince_${tier}_c621.png`, out.vinceLaugh],
      [`donnie_${tier}_rest.png`, out.donnieRest],
      [`donnie_${tier}_f133.png`, out.donnieLaugh],
    ];
    meta[tier] = { sec: Number(((Date.now() - t0) / 1000).toFixed(1)), errors };
    for (const [fname, item] of saves) {
      const b64 = item.png.replace(/^data:image\/png;base64,/, "");
      writeFileSync(join(OUT_DIR, fname), Buffer.from(b64, "base64"));
      meta[tier][fname] = { frameNum: item.frameNum, weights: item.weights };
    }
    await page.close();
    console.log(`Rendered ${tier} (4 stills) in ${meta[tier].sec}s, errors=${errors.length}`);
  }
} finally {
  await browser.close();
  server.close();
}
writeFileSync(join(OUT_DIR, "meta.json"), JSON.stringify(meta, null, 2));
console.log("Done:", JSON.stringify(meta));
