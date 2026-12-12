import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { chromium } from "playwright";

const [BASE_DIR, TRIAL_DIR, OUT_DIR] = process.argv.slice(2);
if (!BASE_DIR || !TRIAL_DIR || !OUT_DIR) {
  console.error("Usage: node pipeline/faces/render_b6987_sal_rough.mjs <baseDistDir> <trialDistDir> <outDir>");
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

const baseSrv = await startServer(BASE_DIR);
const trialSrv = await startServer(TRIAL_DIR);

const FOV = 16.0;
const SEAT_EYE = [0, 1.15, 0.95];
const W = 320, H = 240;
const CUT_FRAMES = [
  { key: "cut_m2", label: "cut-8t (t=9284)", frame30: 4642 },
  { key: "cut_m1", label: "cut-4t (t=9288)", frame30: 4644 },
  { key: "cut_0", label: "cut (t=9292)", frame30: 4646 },
  { key: "cut_p1", label: "cut+4t (t=9296)", frame30: 4648 },
  { key: "cut_p2", label: "cut+8t (t=9300)", frame30: 4650 },
];

const browser = await chromium.launch({
  headless: true,
  args: [
    "--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl",
    "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--disable-gpu-sandbox",
  ],
});

const captureBuild = async (baseUrl, tag, forcedLowestFrame) => {
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(`${baseUrl}/?tier=rough&capture=1`, { waitUntil: "domcontentloaded", timeout: 90000 });
  await page.waitForFunction(() => Boolean(window.vrPoker?.ready), null, { timeout: 90000 });

  const result = await page.evaluate(async ({ SEAT_EYE, FOV, W, H, CUT_FRAMES, forcedLowestFrame }) => {
    const v = window.vrPoker;
    await v.ready;
    v.setCaptions(false);
    v.setFormat(W, H);
    const tkC = await v.makeTake({ preset: "night.first", seed: 2, ticks: 9320, captions: false });
    await v.loadTake(tkC.text);

    const readHead = () => {
      let root = window.vrPokerWorld?.lights?.group;
      while (root && root.parent) root = root.parent;
      const mount = root.getObjectByName("sal_head_mount");
      if (!mount) throw new Error("mount not found: sal_head_mount");
      root.updateMatrixWorld(true);
      const m = mount.matrixWorld.elements;
      // Local +Z is forward for head mount; downward pitch = atan2(-fy, hypot(fx, fz))
      let fx = m[8], fy = m[9], fz = m[10];
      const fl = Math.hypot(fx, fy, fz) || 1;
      fx /= fl; fy /= fl; fz /= fl;
      // Ensure forward points toward player seat (+Z)
      const toSeat = [SEAT_EYE[0] - m[12], SEAT_EYE[1] - m[13], SEAT_EYE[2] - m[14]];
      if (fx * toSeat[0] + fy * toSeat[1] + fz * toSeat[2] < 0) {
        fx = -fx; fy = -fy; fz = -fz;
      }
      const downPitchDeg = Math.atan2(-fy, Math.hypot(fx, fz)) * (180 / Math.PI);
      const pos = [m[12], m[13], m[14]];
      return { downPitchDeg, pos };
    };

    let lowestFrame = forcedLowestFrame;
    if (lowestFrame === null) {
      let maxDown = -Infinity;
      lowestFrame = 4626;
      for (let f = 4626; f <= 4644; f += 2) {
        await v.frame(f);
        const h = readHead();
        if (h.downPitchDeg > maxDown) {
          maxDown = h.downPitchDeg;
          lowestFrame = f;
        }
      }
    }

    const cells = [
      ...CUT_FRAMES,
      { key: "short_low", label: `short low (t=${lowestFrame * 2})`, frame30: lowestFrame },
    ];

    // Lock seat aim on Sal's head at cut frame so head pitch changes are directly comparable
    await v.frame(4646);
    const refHead = readHead();
    const aim = [refHead.pos[0], refHead.pos[1] - 0.03, refHead.pos[2]];

    const shots = [];
    for (const c of cells) {
      v.setCamera(SEAT_EYE, aim, FOV);
      const fr = await v.frame(c.frame30);
      const h = readHead();
      const png = v.png();
      shots.push({
        key: c.key,
        label: c.label,
        frame30: fr.index,
        tick: fr.tick,
        downPitchDeg: Number(h.downPitchDeg.toFixed(2)),
        png,
      });
    }
    return { lowestFrame, shots };
  }, { SEAT_EYE, FOV, W, H, CUT_FRAMES, forcedLowestFrame });

  await page.close();
  const out = {};
  for (const s of result.shots) {
    const fname = `sal_rough_${s.key}_${tag}.png`;
    const b64 = s.png.replace(/^data:image\/png;base64,/, "");
    writeFileSync(join(OUT_DIR, fname), Buffer.from(b64, "base64"));
    const { png: _p, ...meta } = s;
    out[s.key] = { fname, ...meta };
  }
  return { lowestFrame: result.lowestFrame, out, errors };
};

const t0 = Date.now();
const rBase = await captureBuild(baseSrv.url, "base", null);
const rTrial = await captureBuild(trialSrv.url, "trial", rBase.lowestFrame);
const elapsed = ((Date.now() - t0) / 1000).toFixed(1);

const meta = {
  elapsed_s: Number(elapsed),
  lowestFrame: rBase.lowestFrame,
  base: rBase.out,
  trial: rTrial.out,
  errors: [...rBase.errors, ...rTrial.errors],
};
writeFileSync(join(OUT_DIR, "meta.json"), JSON.stringify(meta, null, 2));

await browser.close();
baseSrv.srv.close();
trialSrv.srv.close();
console.log(JSON.stringify(meta, null, 2));
