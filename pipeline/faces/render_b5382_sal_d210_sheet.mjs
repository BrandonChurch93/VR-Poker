// B5382 (4) & B5290 (4): Sheet drawer for Sal D2.10 right beat squint trial (0.370) vs ce45fe8e2 base (0.350).
// Renders 640x640 cells at D2.10 peak beat (offset +18 ticks from line start) for film & rough across two views
// (close and seat) into a caller-supplied scratch directory on /dev/shm. Writes nothing to root.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const args = process.argv.slice(2);
const getArg = (flag) => {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : null;
};

const DIST_BASE = getArg("--dist-base");
const DIST_TRIAL = getArg("--dist-trial");
const PUBLIC_DIR = getArg("--public-dir");
const OUT_DIR = getArg("--out-dir");
const PKG_ROOT = getArg("--pkg-root") || process.cwd();

if (!DIST_BASE || !DIST_TRIAL || !PUBLIC_DIR || !OUT_DIR) {
  console.error("Usage: node render_b5382_sal_d210_sheet.mjs --dist-base DIR --dist-trial DIR --public-dir DIR --out-dir DIR [--pkg-root DIR]");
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
const VIEWS = ["close", "seat"];
const TIERS = ["film", "rough"];
// D2.10 peak beat frame offset (tick 18 of D2.10: beatPulse=1.0, eyeSquintRight=0.350 base vs 0.370 trial)
const PEAK_FRAME = 18;

async function renderVariant(browser, variantName, distDir) {
  const { server, url } = await serve(distDir);
  try {
    for (const tier of TIERS) {
      const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
      const page = await ctx.newPage();
      try {
        await page.goto(
          `${url}/?mode=capture&preset=night.first&line=D2.10&seed=1988&tier=${tier}&width=${W}&height=${H}&dart=0`,
          { waitUntil: "domcontentloaded", timeout: 120000 },
        );
        await page.waitForFunction(() => Boolean(window.vrPoker?.ready), null, { timeout: 120000 });
        const shots = await page.evaluate(async ({ w, h, views, peakFrame }) => {
          const v = window.vrPoker;
          await v.ready;
          v.setFormat(w, h);
          v.setCaptions(false);
          const tk = await v.makeTake({ preset: "night.first", seed: 1988, captions: false, line: "D2.10" });
          await v.loadTake(tk.text);
          // Advance to D2.10 peak beat frame
          await v.frame(peakFrame);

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

          const tgt = add3(mid, scale3(hy, -0.035));
          const camFor = (view) => {
            if (view === "seat") {
              return { eye: [0, 1.25, 0.898], look: add3(mid, [0, -0.03, 0]), fov: 38.0 };
            }
            const eye = add3(tgt, scale3(hz, 1.05));
            return { eye, look: tgt, fov: 24.0 };
          };

          const out = {};
          for (const view of views) {
            const c = camFor(view);
            v.setCamera(c.eye, c.look, c.fov);
            await v.frame(peakFrame);
            const raw = await v.png();
            out[view] = typeof raw === "string" ? raw : raw.dataUrl;
          }
          return out;
        }, { w: W, h: H, views: VIEWS, peakFrame: PEAK_FRAME });

        for (const view of VIEWS) {
          const b64 = shots[view].replace(/^data:image\/png;base64,/, "");
          const outPath = path.join(OUT_DIR, `${variantName}_${tier}_${view}.png`);
          fs.writeFileSync(outPath, Buffer.from(b64, "base64"));
          console.log(`wrote ${outPath}`);
        }
      } finally {
        await ctx.close();
      }
    }
  } finally {
    server.close();
  }
}

const browser = await chromium.launch({
  headless: true,
  args: [
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
    "--disable-dev-shm-usage",
  ],
});
try {
  await renderVariant(browser, "base", DIST_BASE);
  await renderVariant(browser, "trial", DIST_TRIAL);
} finally {
  await browser.close();
}
