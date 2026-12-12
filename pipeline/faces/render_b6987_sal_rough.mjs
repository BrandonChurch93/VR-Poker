import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { chromium } from "playwright";

const [DIST_DIR, TAG, OUT_DIR, FORCED_CUT_ARG, FORCED_LOWEST_ARG] = process.argv.slice(2);
if (!DIST_DIR || !TAG || !OUT_DIR) {
  console.error("Usage: node pipeline/faces/render_b6987_sal_rough.mjs <distDir> <tag> <outDir> [forcedCutFrame30] [forcedLowestFrame30]");
  process.exit(1);
}
const FORCED_CUT = FORCED_CUT_ARG !== undefined ? Number(FORCED_CUT_ARG) : null;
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
const TICKS = 18000;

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

const result = await page.evaluate(async ({ SEAT_EYE, FOV, W, H, TICKS, forcedCutFrame, forcedLowestFrame }) => {
  const v = window.vrPoker;
  await v.ready;
  v.setCaptions(false);
  v.setFormat(W, H);
  const tkC = await v.makeTake({ preset: "night.first", seed: 2, ticks: TICKS, autoplay: true, captions: false });

  // B7003 (1): extract all of Sal's laugh windows from parsed.slices.men inside the page
  const parsed = JSON.parse(tkC.text);
  const menRows = parsed.slices?.men || [];
  const getSal = (val) => val?.Sal ?? val?.sal ?? null;

  const laughWindows = [];
  let activeSince = null;
  for (const [tk, val] of menRows) {
    const sal = getSal(val);
    if (!sal) continue;
    if (sal.action === "laugh") {
      if (activeSince !== sal.actionSince) {
        if (activeSince !== null) {
          laughWindows.push({ since: activeSince, until: tk, dur: tk - activeSince, cut: true });
        }
        activeSince = sal.actionSince;
      }
    } else if (activeSince !== null) {
      const wasCut = Boolean(sal.cut && sal.cutOf?.action === "laugh");
      laughWindows.push({ since: activeSince, until: tk, dur: tk - activeSince, cut: wasCut });
      activeSince = null;
    }
  }
  if (activeSince !== null) {
    laughWindows.push({ since: activeSince, until: TICKS, dur: TICKS - activeSince, cut: false, openAtEnd: true });
  }

  const cutLaugh =
    laughWindows.find((w) => w.cut && w.dur <= 112 && w.until + 8 <= TICKS && w.since >= 8) ||
    laughWindows.find((w) => w.cut && w.until + 8 <= TICKS && w.since >= 8) ||
    null;

  if (!cutLaugh) {
    return {
      aborted: true,
      autoplay: parsed.autoplay,
      startTick: parsed.startTick,
      ticks: parsed.ticks,
      laughWindows,
    };
  }

  const shortLaugh =
    (cutLaugh.dur <= 112 ? cutLaugh : null) ||
    laughWindows.find((w) => w.dur <= 112 && !w.openAtEnd) ||
    cutLaugh;

  const actionAt = (t) => {
    let cur = menRows.length ? menRows[0][1] : null;
    for (const [tk, val] of menRows) {
      if (tk <= t) cur = val;
      else break;
    }
    return getSal(cur)?.action ?? null;
  };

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

  const cutFrame30 = forcedCutFrame !== null ? forcedCutFrame : Math.floor(cutLaugh.until / 2);
  let lowestFrame = forcedLowestFrame;
  if (lowestFrame === null) {
    let maxDown = -Infinity;
    const fStart = Math.ceil(shortLaugh.since / 2);
    const fEnd = Math.max(fStart, Math.floor((shortLaugh.until - 2) / 2));
    lowestFrame = fStart;
    for (let f = fStart; f <= fEnd; f += 2) {
      await v.frame(f);
      const h = readHead();
      if (h.downPitchDeg > maxDown) {
        maxDown = h.downPitchDeg;
        lowestFrame = f;
      }
    }
  }

  const cells = [
    { key: "cut_m2", label: `cut-8t (t=${(cutFrame30 - 4) * 2})`, frame30: cutFrame30 - 4 },
    { key: "cut_m1", label: `cut-4t (t=${(cutFrame30 - 2) * 2})`, frame30: cutFrame30 - 2 },
    { key: "cut_0", label: `cut (t=${cutFrame30 * 2})`, frame30: cutFrame30 },
    { key: "cut_p1", label: `cut+4t (t=${(cutFrame30 + 2) * 2})`, frame30: cutFrame30 + 2 },
    { key: "cut_p2", label: `cut+8t (t=${(cutFrame30 + 4) * 2})`, frame30: cutFrame30 + 4 },
    { key: "short_low", label: `short low (t=${lowestFrame * 2})`, frame30: lowestFrame },
  ];

  await v.frame(cutFrame30);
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
  return {
    aborted: false,
    autoplay: parsed.autoplay,
    startTick: parsed.startTick,
    ticks: parsed.ticks,
    laughWindows,
    cutLaugh,
    shortLaugh,
    cutFrame30,
    lowestFrame,
    shots,
  };
}, { SEAT_EYE, FOV, W, H, TICKS, forcedCutFrame: FORCED_CUT, forcedLowestFrame: FORCED_LOWEST });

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
  autoplay: result.autoplay,
  startTick: result.startTick,
  ticks: result.ticks,
  laughWindows: result.laughWindows,
  cutLaugh: result.cutLaugh,
  shortLaugh: result.shortLaugh,
  cutFrame30: result.cutFrame30,
  lowestFrame: result.lowestFrame,
  shots: out,
  errors,
};
writeFileSync(join(OUT_DIR, `meta_${TAG}.json`), JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary, null, 2));
