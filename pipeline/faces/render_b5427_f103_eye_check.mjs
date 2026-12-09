// B5427 (4)(c) & B5290 (4): Close-view F1.03 check sheet drawer (built film & rough, laugh f124 & rest f0).
// Renders 640x640 native cells (0.60 m front-seat close view, 26 deg fov -> ~190 px IOD, full crown clearance)
// and composes a neutral 2x2 blind sheet with no copy, no numbers, and no bars. Writes only to /dev/shm.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const args = process.argv.slice(2);
const getArg = (flag) => {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : null;
};

const DIST_DIR = getArg("--dist-dir");
const PUBLIC_DIR = getArg("--public-dir");
const OUT_DIR = getArg("--out-dir");
const PKG_ROOT = getArg("--pkg-root") || process.cwd();

if (!DIST_DIR || !PUBLIC_DIR || !OUT_DIR) {
  console.error("Usage: node render_b5427_f103_eye_check.mjs --dist-dir DIR --public-dir DIR --out-dir DIR [--pkg-root DIR]");
  process.exit(2);
}

fs.mkdirSync(OUT_DIR, { recursive: true });
const require = createRequire(path.join(PKG_ROOT, "package.json"));
const { chromium } = require("playwright");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".glb": "model/gltf-binary",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ttf": "font/ttf",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".opus": "audio/ogg",
  ".ogg": "audio/ogg",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
};

function serve(distDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
      const rel = urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, "");
      let filePath = path.join(distDir, rel);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(PUBLIC_DIR, rel);
      }
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => {
      resolve({ server, url: `http://127.0.0.1:${server.address().port}` });
    });
  });
}

const W = 640;
const H = 640;
const TIERS = ["film", "rough"];
const FRAMES = [
  { name: "rest", frame: 0 },
  { name: "laugh", frame: 124 },
];

async function main() {
  const { server, url } = await serve(DIST_DIR);
  const browser = await chromium.launch({
    args: [
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
      "--ignore-gpu-blocklist",
      "--enable-webgl",
      "--force-color-profile=srgb",
      "--force-device-scale-factor=1",
    ],
  });
  try {
    for (const tier of TIERS) {
      const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
      const page = await ctx.newPage();
      try {
        await page.goto(
          `${url}/?mode=capture&preset=night.first&line=F1.03&seed=1988&tier=${tier}&width=${W}&height=${H}&dart=0`,
          { waitUntil: "domcontentloaded", timeout: 120000 },
        );
        await page.waitForFunction(() => Boolean(window.vrPoker?.ready), null, { timeout: 120000 });
        const shots = await page.evaluate(async ({ w, h, frames }) => {
          const v = window.vrPoker;
          await v.ready;
          v.setFormat(w, h);
          v.setCaptions(false);
          const tk = await v.makeTake({ preset: "night.first", seed: 1988, captions: false, line: "F1.03" });
          await v.loadTake(tk.text);

          const out = {};
          for (const f of frames) {
            await v.frame(f.frame);
            let root = window.vrPokerWorld?.lights?.group;
            while (root && root.parent) root = root.parent;
            root.updateMatrixWorld(true);
            const mount = root.getObjectByName("sal_head_mount");
            const headNode = mount.getObjectByName("head") || mount;
            const ballL = mount.getObjectByName("eyeball_L");
            const ballR = mount.getObjectByName("eyeball_R");
            const eL = ballL.matrixWorld.elements;
            const eR = ballR.matrixWorld.elements;
            const mid = [(eL[12] + eR[12]) * 0.5, (eL[13] + eR[13]) * 0.5, (eL[14] + eR[14]) * 0.5];
            const hm = headNode.matrixWorld.elements;
            const norm = (a) => {
              const l = Math.hypot(a[0], a[1], a[2]);
              return [a[0] / l, a[1] / l, a[2] / l];
            };
            const hy = norm([hm[4], hm[5], hm[6]]);
            const hz = norm([hm[8], hm[9], hm[10]]);
            const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
            const scale3 = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
            const tgt = add3(mid, scale3(hy, -0.015));
            const eye = add3(tgt, scale3(hz, 0.60));
            v.setCamera(eye, tgt, 26.0);
            await v.frame(f.frame);
            const raw = await v.png();
            out[f.name] = typeof raw === "string" ? raw : raw.dataUrl;
          }
          return out;
        }, { w: W, h: H, frames: FRAMES });

        for (const f of FRAMES) {
          const b64 = shots[f.name].replace(/^data:image\/png;base64,/, "");
          const outPath = path.join(OUT_DIR, `${tier}_${f.name}.png`);
          fs.writeFileSync(outPath, Buffer.from(b64, "base64"));
          console.log(`wrote ${outPath}`);
        }
      } finally {
        await ctx.close();
      }
    }
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
