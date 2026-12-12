import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright";

const [DIST_DIR, TAG, OUT_MP4] = process.argv.slice(2);
if (!DIST_DIR || !TAG || !OUT_MP4) {
  console.error("Usage: node pipeline/faces/render_b7122_clip.mjs <distDir> <tag> <outMp4>");
  process.exit(1);
}

const FRAME_DIR = `/tmp/b7122_frames_${TAG}`;
rmSync(FRAME_DIR, { recursive: true, force: true });
mkdirSync(FRAME_DIR, { recursive: true });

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
const TICKS = 92540;
const CUT_TICK = 92380;
const START_TICK = 92356; // cut - 24t
const END_TICK = 92532;   // cut + 152t (45 frames at 4-tick / 15 fps cadence = 3.0 s)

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

const result = await page.evaluate(async ({ SEAT_EYE, FOV, W, H, TICKS, CUT_TICK, START_TICK, END_TICK }) => {
  const tEval0 = Date.now();
  const v = window.vrPoker;
  await v.ready;
  v.setCaptions(false);
  v.setFormat(W, H);
  const tkC = await v.makeTake({ preset: "night.later", seed: 9, ticks: TICKS, autoplay: true, captions: false });
  const makeTakeMs = Date.now() - tEval0;

  const parsed = JSON.parse(tkC.text);
  const menRows = parsed.slices?.men || [];
  const getSal = (val) => val?.Sal ?? val?.sal ?? null;

  let foundCutLaugh = false;
  let activeSince = null;
  const laughWindows = [];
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
      const w = { since: activeSince, until: tk, dur: tk - activeSince, cut: wasCut };
      laughWindows.push(w);
      if (w.until === CUT_TICK && w.cut) foundCutLaugh = true;
      activeSince = null;
    }
  }

  if (!foundCutLaugh) {
    return { aborted: true, reason: "target_cut_laugh_not_found", makeTakeMs, laughWindows };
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

  const cutFrame30 = Math.floor(CUT_TICK / 2);
  await v.frame(cutFrame30);
  const refHead = readHead();
  const aim = [refHead.pos[0], refHead.pos[1] - 0.03, refHead.pos[2]];

  const frames = [];
  for (let tick = START_TICK; tick <= END_TICK; tick += 4) {
    const f30 = Math.floor(tick / 2);
    v.setCamera(SEAT_EYE, aim, FOV);
    const fr = await v.frame(f30);
    const h = readHead();
    const png = v.png();
    frames.push({
      tick: fr.tick,
      offset: fr.tick - CUT_TICK,
      frame30: fr.index,
      downPitchDeg: Number(h.downPitchDeg.toFixed(2)),
      png,
    });
  }

  return {
    aborted: false,
    makeTakeMs,
    frameCount: frames.length,
    laughWindows,
    frames,
  };
}, { SEAT_EYE, FOV, W, H, TICKS, CUT_TICK, START_TICK, END_TICK });

await page.close();
await browser.close();
srv.close();

if (result.aborted) {
  console.log(JSON.stringify({ tag: TAG, elapsed_s: Number(((Date.now() - t0) / 1000).toFixed(1)), errors, ...result }, null, 2));
  process.exit(2);
}

const pitchSeries = [];
result.frames.forEach((f, idx) => {
  const b64 = f.png.replace(/^data:image\/png;base64,/, "");
  const fname = join(FRAME_DIR, `frame_${String(idx).padStart(3, "0")}.png`);
  writeFileSync(fname, Buffer.from(b64, "base64"));
  pitchSeries.push({ idx, tick: f.tick, offset: f.offset, downPitchDeg: f.downPitchDeg });
});

execFileSync("ffmpeg", [
  "-y",
  "-framerate", "15",
  "-i", join(FRAME_DIR, "frame_%03d.png"),
  "-c:v", "libx264",
  "-pix_fmt", "yuv420p",
  "-crf", "18",
  "-movflags", "+faststart",
  OUT_MP4,
], { stdio: "pipe" });

rmSync(FRAME_DIR, { recursive: true, force: true });

const elapsed_s = Number(((Date.now() - t0) / 1000).toFixed(1));
const mp4Bytes = statSync(OUT_MP4).size;
const summary = {
  tag: TAG,
  outMp4: OUT_MP4,
  mp4Bytes,
  elapsed_s,
  makeTake_s: Number((result.makeTakeMs / 1000).toFixed(1)),
  frameCount: result.frameCount,
  errors,
  keyTicks: pitchSeries.filter((p) => [-24, -4, 0, 4, 8, 16, 28, 36, 48, 64, 96, 128].includes(p.offset)),
  pitchSeries,
};
writeFileSync(`/tmp/b7122_meta_${TAG}.json`, JSON.stringify(summary, null, 2));
console.log(JSON.stringify({ ...summary, pitchSeries: undefined }, null, 2));
