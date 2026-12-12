import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { chromium } from "playwright";

const [DIST_DIR, TAG, OUT_DIR, FORCED_LOWEST_ARG] = process.argv.slice(2);
if (!DIST_DIR || !TAG || !OUT_DIR) {
  console.error("Usage: node pipeline/faces/render_b6987_sal_rough.mjs <distDir> <tag> <outDir> [forcedLowestFrame]");
  process.exit(1);
}
const FORCED_LOWEST = FORCED_LOWEST_ARG !== undefined ? Number(FORCED_LOWEST_ARG) : null;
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

const { srv, url } = await startServer(DIST_DIR);
const browser = await chromium.launch({
  headless: true,
  args: [
    "--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl",
    "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--disable-gpu-sandbox",
  ],
});

const t0 = Date.now();
const page = await browser.newPage({ viewport: { width: W, height: H } });
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
await page.goto(`${url}/?tier=rough&capture=1`, { waitUntil: "domcontentloaded", timeout: 90000 });
await page.waitForFunction(() => Boolean(window.vrPoker?.ready), null, { timeout: 90000 });

const result = await page.evaluate(async ({ SEAT_EYE, FOV, W, H, CUT_FRAMES, forcedLowestFrame }) => {
  const v = window.vrPoker;
  await v.ready;
  v.setCaptions(false);
  v.setFormat(W, H);
  const tkC = await v.makeTake({ preset: "night.first", seed: 2, ticks: 9320, autoplay: true, captions: false });

  // B6995 (2) gate: check in-page before any still is kept that Sal's action at t=9284 is laugh
  const parsed = JSON.parse(tkC.text);
  const menRows = parsed.slices?.men || [];
  const actionAt = (t) => {
    let cur = menRows.length ? menRows[0][1] : null;
    for (const [tk, val] of menRows) {
      if (tk <= t) cur = val;
      else break;
    }
    return cur?.Sal?.action ?? cur?.sal?.action ?? null;
  };
  const salAction9284 = actionAt(9284);
  if (salAction9284 !== "laugh") {
    return {
      aborted: true,
      salAction9284,
      autoplay: parsed.autoplay,
      startTick: parsed.startTick,
      actions: {
        t9252: actionAt(9252),
        t9284: salAction9284,
        t9288: actionAt(9288),
        t9292: actionAt(9292),
        t9296: actionAt(9296),
      },
    };
  }

  await v.loadTake(tkC.text);

  const readHead = () => {
    let root = window.vrPokerWorld?.lights?.group;
    while (root && root.parent) root = root.parent;
    const mount = root.getObjectByName("sal_head_mount");
    if (!mount) throw new Error("mount not found: sal_head_mount");
    root.updateMatrixWorld(true);
    const m = mount.matrixWorld.elements;
    let fx = m[8], fy = m[9], fz = m[10];
    const fl = Math.hypot(fx, fy, fz) || 1;
    fx /= fl; fy /= fl; fz /= fl;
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
      action: actionAt(fr.tick),
      downPitchDeg: Number(h.downPitchDeg.toFixed(2)),
      png,
    });
  }
  return { aborted: false, salAction9284, autoplay: parsed.autoplay, lowestFrame, shots };
}, { SEAT_EYE, FOV, W, H, CUT_FRAMES, forcedLowestFrame: FORCED_LOWEST });

await page.close();
await browser.close();
srv.close();

const elapsed_s = Number(((Date.now() - t0) / 1000).toFixed(1));
if (result.aborted) {
  console.log(JSON.stringify({ tag: TAG, elapsed_s, errors, ...result }, null, 2));
  process.exit(2);
}

const out = {};
for (const s of result.shots) {
  const fname = `sal_rough_${s.key}_${TAG}.png`;
  const b64 = s.png.replace(/^data:image\/png;base64,/, "");
  writeFileSync(join(OUT_DIR, fname), Buffer.from(b64, "base64"));
  const { png: _p, ...meta } = s;
  out[s.key] = { fname, ...meta };
}

const summary = {
  tag: TAG,
  elapsed_s,
  salAction9284: result.salAction9284,
  autoplay: result.autoplay,
  lowestFrame: result.lowestFrame,
  shots: out,
  errors,
};
writeFileSync(join(OUT_DIR, `meta_${TAG}.json`), JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary, null, 2));
