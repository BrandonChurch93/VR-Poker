import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { chromium } from "playwright";

const [DIST_DIR, OUT_DIR, MODE] = process.argv.slice(2);
const ONLY_D210 = MODE === "--only-d210";
if (!DIST_DIR || !OUT_DIR) {
  console.error("Usage: node pipeline/faces/render_b6441_front_eye_colour.mjs <distDir> <outDir>");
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
const W = 640, H = 480, FOV = 13.3, DIST = 0.918;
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
    await page.goto(`${baseUrl}/?tier=${tier}&capture=1&head=sal`, { waitUntil: "domcontentloaded", timeout: 90000 });
    await page.waitForFunction(() => Boolean(window.vrPoker?.ready), null, { timeout: 90000 });

    const out = await page.evaluate(async ({ seatEye, W, H, FOV, DIST, ONLY_D210 }) => {
      const v = window.vrPoker;
      await v.ready;
      v.setFormat(W, H);
      v.setCaptions(false);

      const snapFront = async (frameNum) => {
        await v.frame(frameNum);
        let root = window.vrPokerWorld?.lights?.group;
        while (root && root.parent) root = root.parent;
        const mount = root.getObjectByName("sal_head_mount");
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
        // Ensure forward points toward the seat (front of face, not back of head)
        const toSeat = [seatEye[0] - mid[0], seatEye[1] - mid[1], seatEye[2] - mid[2]];
        if (fx * toSeat[0] + fy * toSeat[1] + fz * toSeat[2] < 0) {
          fx = -fx; fy = -fy; fz = -fz;
        }
        const camPos = [mid[0] + fx * DIST, mid[1] + fy * DIST, mid[2] + fz * DIST];
        v.setCamera(camPos, mid, FOV);
        await v.frame(frameNum);
        // Read active eyeSquintLeft / cheekSquintLeft morph weights for verification
        let sqL = null, chkL = null;
        mount.traverse((o) => {
          if (o.morphTargetDictionary && o.morphTargetInfluences && sqL === null) {
            const iSq = o.morphTargetDictionary.eyeSquintLeft;
            const iChk = o.morphTargetDictionary.cheekSquintLeft;
            if (iSq !== undefined) sqL = o.morphTargetInfluences[iSq];
            if (iChk !== undefined) chkL = o.morphTargetInfluences[iChk];
          }
        });
        return { png: v.png(), frameNum, mid, fwd: [fx, fy, fz], sqL, chkL };
      };

      // 1. F1.03 take: rest (frame 0) and F1.03 peak (frame 124)
      let rest = null, f103 = null;
      if (!ONLY_D210) {
        const tkF1 = await v.makeTake({ preset: "night.first", seed: 1988, captions: false, line: "F1.03" });
        await v.loadTake(tkF1.text);
        rest = await snapFront(0);
        f103 = await snapFront(124);
      }

      // 2. D2.10 take: tick 18 (beat 1, frame = 9 at 30fps; scan 5..15 for peak eyeSquintLeft)
      const tkD2 = await v.makeTake({ preset: "night.later", seed: 1987, captions: false, line: "D2.10" });
      await v.loadTake(tkD2.text);
      let bestFrame = 9, bestSq = -1;
      for (const f of [9, 10, 8, 11, 18, 35]) {
        await v.frame(f);
        let root = window.vrPokerWorld?.lights?.group;
        while (root && root.parent) root = root.parent;
        const mount = root.getObjectByName("sal_head_mount");
        let sq = 0;
        mount.traverse((o) => {
          if (o.morphTargetDictionary && o.morphTargetInfluences && sq === 0) {
            const iSq = o.morphTargetDictionary.eyeSquintLeft;
            if (iSq !== undefined) sq = o.morphTargetInfluences[iSq];
          }
        });
        if (sq > bestSq) { bestSq = sq; bestFrame = f; }
        if (sq >= 0.35) break;
      }
      const d210 = await snapFront(bestFrame);
      return { rest, f103, d210, d2Start: bestFrame };
    }, { seatEye, W, H, FOV, DIST, ONLY_D210 });

    for (const [k, obj] of [["rest", out.rest], ["f103", out.f103], ["d210", out.d210]]) {
      if (!obj) continue;
      writeFileSync(
        resolve(OUT_DIR, `${tier}_${k}.png`),
        Buffer.from(obj.png.replace(/^data:image\/png;base64,/, ""), "base64"),
      );
    }
    meta[tier] = {
      sec: +((Date.now() - t0) / 1000).toFixed(1),
      errors,
      d2Start: out.d2Start,
      rest: out.rest ? { frame: out.rest.frameNum, sqL: out.rest.sqL, chkL: out.rest.chkL } : null,
      f103: out.f103 ? { frame: out.f103.frameNum, sqL: out.f103.sqL, chkL: out.f103.chkL } : null,
      d210: { frame: out.d210.frameNum, sqL: out.d210.sqL, chkL: out.d210.chkL },
    };
    console.log(`[B6441] ${tier}: ${meta[tier].sec}s errors=${errors.length} d2Start=${out.d2Start} d210(sqL=${out.d210.sqL?.toFixed?.(3)},chkL=${out.d210.chkL?.toFixed?.(3)})`);
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}
writeFileSync(resolve(OUT_DIR, "meta.json"), JSON.stringify(meta, null, 2));
