import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { chromium } from "playwright";

const [DIST_DIR, OUT_DIR] = process.argv.slice(2);
if (!DIST_DIR || !OUT_DIR) {
  console.error("Usage: node pipeline/faces/render_b6425_sal_eye_colour.mjs <distDir> <outDir>");
  process.exit(1);
}
mkdirSync(OUT_DIR, { recursive: true });
const roots = [resolve(DIST_DIR), resolve("public")];
const MIME = { ".html": "text/html", ".js": "application/javascript", ".css": "text/css", ".json": "application/json", ".glb": "model/gltf-binary", ".png": "image/png", ".ttf": "font/ttf", ".woff2": "font/woff2", ".wasm": "application/wasm", ".ogg": "audio/ogg", ".wav": "audio/wav" };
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
  res.writeHead(404); res.end("not found");
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const baseUrl = `http://127.0.0.1:${server.address().port}`;

const seatEye = [0, 1.25, 0.898];
const W = 320, H = 240, FOV = 13.3;
const browser = await chromium.launch({
  headless: true,
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--disable-gpu-sandbox"],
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

    const out = await page.evaluate(async ({ seatEye, W, H, FOV }) => {
      const v = window.vrPoker;
      await v.ready;
      v.setFormat(W, H);
      v.setCaptions(false);
      const tk = await v.makeTake({ preset: "night.first", seed: 1988, captions: false, line: "F1.03" });
      await v.loadTake(tk.text);
      const snap = async (frameNum) => {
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
        v.setCamera(seatEye, [mid[0], mid[1] - 0.04, mid[2]], FOV);
        await v.frame(frameNum);
        return { png: v.png(), mid };
      };
      return { rest: await snap(0), laugh: await snap(124) };
    }, { seatEye, W, H, FOV });

    for (const [k, obj] of [["rest", out.rest], ["laugh", out.laugh]]) {
      writeFileSync(resolve(OUT_DIR, `${tier}_${k}.png`), Buffer.from(obj.png.replace(/^data:image\/png;base64,/, ""), "base64"));
    }
    meta[tier] = { sec: +((Date.now() - t0) / 1000).toFixed(1), errors };
    console.log(`[B6425] ${tier}: ${meta[tier].sec}s errors=${errors.length}`);
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}
writeFileSync(resolve(OUT_DIR, "meta.json"), JSON.stringify(meta, null, 2));
