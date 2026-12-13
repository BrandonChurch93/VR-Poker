// B7665: ONE rough-tier start, 1 Vite + 1 Chromium, 2 fresh-load stills:
//   1. over_way4 (2720x1530, night.first, seed 1987, tick 38936, Donnie over eye)
//   2. v1_way4   (1280x720,  hand.before-draw, seed 1987, tick 4416, room.v1)
// Route-served src/world/lights.ts ONLY (no edit under src, config, or tests):
//   - Donnie upExpr -> "float bsUp = bsNearFelt;" (Way 4; Sal/Vince else-branch untouched)
//   - Donnie bounceSide -> "" (l.1645)
//   - Donnie handLift removed (l.1650-1653)
//   - Donnie capStart: .04 -> 0.055, capKnee: .068 -> 0.090
// Stills stay on /dev/shm/b7665_out.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createServer } from "vite";
import { launch } from "/dev/shm/b7623_tree/tools/lib/browser.mjs";

const TREE = "/dev/shm/b7623_tree";
const OUT = "/dev/shm/b7665_out";
mkdirSync(OUT, { recursive: true });

const t0 = Date.now();
const sec = () => ((Date.now() - t0) / 1000).toFixed(2);
const BOUND_MS = 94_000;

const readMemAvailMB = () => {
  const txt = readFileSync("/proc/meminfo", "utf8");
  const m = txt.match(/^MemAvailable:\s+(\d+)\s+kB$/m);
  return m ? Math.floor(Number(m[1]) / 1024) : -1;
};
const readRootFreeMB = () => {
  const out = execFileSync("df", ["-m", "/"], { encoding: "utf8" }).trim().split("\n");
  return Number(out[1].trim().split(/\s+/)[3]);
};
const readShmFreeMB = () => {
  const out = execFileSync("df", ["-m", "/dev/shm"], { encoding: "utf8" }).trim().split("\n");
  return Number(out[1].trim().split(/\s+/)[3]);
};

const memBefore = readMemAvailMB();
const rootBefore = readRootFreeMB();
const shmBefore = readShmFreeMB();
let memLeast = memBefore;
let rootLeast = rootBefore;
let shmLeast = shmBefore;
let abortedReason = null;

if (memBefore < 1800) {
  console.log(`B7665 ABORT pre-launch mem=${memBefore}MB < 1800MB`);
  process.exit(2);
}
if (rootBefore < 1000) {
  console.log(`B7665 ABORT pre-launch root=${rootBefore}MB < 1000MB`);
  process.exit(2);
}

const sampleResources = () => {
  const m = readMemAvailMB();
  const r = readRootFreeMB();
  const s = readShmFreeMB();
  if (m >= 0 && m < memLeast) memLeast = m;
  if (r >= 0 && r < rootLeast) rootLeast = r;
  if (s >= 0 && s < shmLeast) shmLeast = s;
  if (m >= 0 && m < 1600) abortedReason = `MEM_LOW_${m}MB`;
  if (r >= 0 && r < 1000) abortedReason = `ROOT_LOW_${r}MB`;
  if (Date.now() - t0 >= BOUND_MS) abortedReason = `TIME_BOUND_${sec()}s`;
  return { m, r, s };
};

const OLD_UP = '"float bsUp = smoothstep(0.24, 0.04, vBodySkinWorldPos.z) * bsNearFelt;"';
const NEW_UP = '"float bsUp = bsNearFelt;"';
const OLD_BOUNCE = 'const bounceSide = entry.man === "donnie" ? " * (1.0 - bsUp)" : "";';
const NEW_BOUNCE = 'const bounceSide = "";';
const OLD_DONNIE_L =
  "    float bsDonnieL = (1.0 - bsUp) * bsNearFelt * bsSkinMask;\\n" +
  "    vec3 bsDonnieLScale = mix(vec3(1.0), vec3(2.08, 1.26, 1.58), bsDonnieL);\\n" +
  "    reflectedLight.directDiffuse *= bsDonnieLScale;\\n" +
  "    reflectedLight.indirectDiffuse *= bsDonnieLScale;\\n";
const OLD_CAP_START = "capStart: .04,";
const OLD_CAP_KNEE = "capKnee: .068,";

function patchLightsJs(src) {
  const c1 = src.split(OLD_UP).length - 1;
  const c2 = src.split(OLD_BOUNCE).length - 1;
  const c3 = src.split(OLD_DONNIE_L).length - 1;
  const c4 = src.split(OLD_CAP_START).length - 1;
  const c5 = src.split(OLD_CAP_KNEE).length - 1;
  if (c1 !== 1 || c2 !== 1 || c3 !== 1 || c4 !== 1 || c5 !== 1) {
    throw new Error(`ROUTE_PATCH_MISS c1=${c1} c2=${c2} c3=${c3} c4=${c4} c5=${c5}`);
  }
  return src
    .replace(OLD_UP, NEW_UP)
    .replace(OLD_BOUNCE, NEW_BOUNCE)
    .replace(OLD_DONNIE_L, "")
    .replace(OLD_CAP_START, "capStart: 0.055,")
    .replace(OLD_CAP_KNEE, "capKnee: 0.090,");
}

const server = await createServer({
  root: TREE,
  cacheDir: `${OUT}/vite`,
  logLevel: "warn",
  server: { port: 5199, strictPort: true, host: "127.0.0.1", fs: { allow: [TREE, "/home/user/workspace/VR-Poker"] } },
});
await server.listen();
console.log(`B7665 server up ${sec()}s | memBefore=${memBefore}MB rootBefore=${rootBefore}MB shmBefore=${shmBefore}MB`);

// Pre-still served-text guard on all 5 patterns (B7652 (3))
{
  const preResp = await fetch("http://127.0.0.1:5199/src/world/lights.ts", { cache: "no-store" });
  const preText = await preResp.text();
  const n1 = preText.split(OLD_UP).length - 1;
  const n2 = preText.split(OLD_BOUNCE).length - 1;
  const n3 = preText.split(OLD_DONNIE_L).length - 1;
  const n4 = preText.split(OLD_CAP_START).length - 1;
  const n5 = preText.split(OLD_CAP_KNEE).length - 1;
  console.log(`PRECHECK served /src/world/lights.ts len=${preText.length} n1=${n1} n2=${n2} n3=${n3} n4=${n4} n5=${n5}`);
  if (n1 !== 1 || n2 !== 1 || n3 !== 1 || n4 !== 1 || n5 !== 1) {
    writeFileSync(`${OUT}/served_lights_miss.js`, preText);
    await server.close().catch(() => {});
    process.exit(3);
  }
}

const { browser, context: initContext, close } = await launch({ width: 1920, height: 1080 });
await initContext.close();

let hardAborted = false;
const timer = setInterval(async () => {
  sampleResources();
  if (abortedReason && !hardAborted) {
    hardAborted = true;
    clearInterval(timer);
    console.log(`B7665 HARD_ABORT ${abortedReason}`);
    await close().catch(() => {});
    await server.close().catch(() => {});
    process.exit(2);
  }
}, 1500);
timer.unref?.();

const SHOTS = [
  {
    name: "over_way4",
    w: 2720,
    h: 1530,
    preset: "night.first",
    seed: 1987,
    tick: 38936,
    autoplay: true,
    cam: { place: [0.17, 0.93, 0.12], aim: [0.385, 0.785, 0.01], fov: 50 },
    view: "eyes",
    captionsOff: true,
  },
  {
    name: "v1_way4",
    w: 1280,
    h: 720,
    preset: "hand.before-draw",
    seed: 1987,
    tick: 33,
    autoplay: false,
    cam: null,
    view: "room.v1",
    captionsOff: false,
  },
];

let code = 0;
try {
  for (const shot of SHOTS) {
    sampleResources();
    if (abortedReason) throw new Error(`ABORTED_${abortedReason}`);

    const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    let routeHits = 0;

    await page.route("**/src/world/lights.ts*", async (route) => {
      const headers = { ...route.request().headers() };
      delete headers["if-none-match"];
      delete headers["if-modified-since"];
      const resp = await route.fetch({ headers });
      const body = await resp.text();
      const patched = patchLightsJs(body);
      routeHits += 1;
      await route.fulfill({ response: resp, body: patched });
    });

    const q = new URLSearchParams({
      mode: "capture",
      tier: "rough",
      w: String(shot.w),
      h: String(shot.h),
      preset: shot.preset,
      seed: String(shot.seed),
    });
    const tShot = Date.now();
    await page.goto(`http://127.0.0.1:5199/?${q}`, { waitUntil: "load", timeout: 85000 });
    await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 85000 });
    await page.evaluate(() => window.vrPoker.ready);

    const readback = await page.evaluate(async () => {
      const txt = await (await fetch("/src/world/lights.ts", { cache: "no-store" })).text();
      const idxCap = txt.indexOf("donnie:");
      const idxUp = txt.indexOf("const upExpr");
      return {
        cap: txt.slice(idxCap, idxCap + 220).replace(/\s+/g, " "),
        up: txt.slice(idxUp, idxUp + 260).replace(/\s+/g, " "),
      };
    });
    console.log(`READBACK[${shot.name}] routeHits=${routeHits} cap=${readback.cap} | up=${readback.up}`);

    if (shot.autoplay) {
      await page.evaluate(() => window.vrPoker.setAutoplay(true));
    }
    let at = await page.evaluate(() => window.vrPoker.state().tick);
    while (at < shot.tick) {
      const n = Math.min(4000, shot.tick - at);
      at = await page.evaluate((stepN) => {
        window.vrPoker.step(stepN);
        return window.vrPoker.state().tick;
      }, n);
    }

    if (shot.captionsOff) await page.evaluate(() => window.vrPoker.setCaptions(false));
    if (shot.cam) await page.evaluate((c) => window.vrPoker.setCamera(c.place, c.aim, c.fov), shot.cam);

    const dataUrl = await page.evaluate((v) => window.vrPoker.still(v), shot.view);
    const png = Buffer.from(dataUrl.split(",")[1], "base64");
    writeFileSync(`${OUT}/${shot.name}.png`, png);

    if (shot.captionsOff) await page.evaluate(() => window.vrPoker.setCaptions(true));
    const afterTick = await page.evaluate(() => window.vrPoker.state().tick);
    const { m, r, s } = sampleResources();
    console.log(
      `SHOT[${shot.name}] tick=${afterTick} dt=${((Date.now() - tShot) / 1000).toFixed(2)}s elapsed=${sec()}s bytes=${png.length} mem=${m}MB root=${r}MB shm=${s}MB`,
    );
    await ctx.close();
  }

  const pyCode = `
import json
import numpy as np
from PIL import Image

def s2l(c):
    x = c / 255.0
    return np.where(x <= 0.04045, x / 12.92, ((x + 0.055) / 1.055) ** 2.4)

def box_stats(img, box):
    x0, y0, x1, y1 = box
    crop = img[y0:y1, x0:x1]
    mean = crop.mean(axis=(0, 1))
    lin_px = s2l(crop).mean(axis=(0, 1))
    r = crop[:, :, 0]
    p10, p50, p90 = np.percentile(r, [10, 50, 90])
    return {
        "rgb": [round(float(v), 2) for v in mean],
        "lin_px": [round(float(v), 5) for v in lin_px],
        "R_p": [int(round(p10)), int(round(p50)), int(round(p90))],
        "R_spread": int(round(p90 - p10)),
    }

def skin_cut(im_base, im_new, search_box):
    x0, y0, x1, y1 = search_box
    cb = im_base[y0:y1, x0:x1]
    cn = im_new[y0:y1, x0:x1]
    # Exact skin_mask_stats predicate from run_b7623.mjs: r > 95 and (r - g) > 20 and (r - b) > 25
    mask = (cb[:, :, 0] > 95) & ((cb[:, :, 0] - cb[:, :, 1]) > 20) & ((cb[:, :, 0] - cb[:, :, 2]) > 25)
    mb = cb[mask].mean(axis=0)
    mn = cn[mask].mean(axis=0)
    return {
        "n": int(mask.sum()),
        "base_rgb": [round(float(v), 2) for v in mb],
        "new_rgb": [round(float(v), 2) for v in mn],
    }

over_new = np.array(Image.open("/dev/shm/b7665_out/over_way4.png").convert("RGB"), dtype=np.float32)
v1_base  = np.array(Image.open("/dev/shm/b7623_out/v1_base.png").convert("RGB"), dtype=np.float32)
v1_chg   = np.array(Image.open("/dev/shm/b7623_out/v1_changed.png").convert("RGB"), dtype=np.float32)
v1_new   = np.array(Image.open("/dev/shm/b7665_out/v1_way4.png").convert("RGB"), dtype=np.float32)

over_R_box = [1080, 300, 1380, 560]
over_L_box = [2360, 330, 2600, 450]
oR_new = box_stats(over_new, over_R_box)
oL_new = box_stats(over_new, over_L_box)
lr_lin = [round(oL_new["lin_px"][i] / oR_new["lin_px"][i], 4) for i in range(3)]

v1_own_R = skin_cut(v1_base, v1_new, [820, 430, 895, 480])
v1_own_L = skin_cut(v1_base, v1_new, [895, 465, 970, 520])

rec = json.load(open("/home/user/workspace/VR-Poker/pipeline/look/bench/b1332_men_hands_necks/b1332_men_hands_necks_film_pair.record.json"))
b1332_boxes = {}
for name, b in rec["boxesMeasured"].items():
    x0, y0, x1, y1 = b["gameBox"]
    cb = v1_base[y0:y1, x0:x1]
    cn = v1_new[y0:y1, x0:x1]
    b1332_boxes[name] = {
        "box": b["gameBox"],
        "v1_target": b["v1"],
        "base_rgb": [round(float(v), 2) for v in cb.mean(axis=(0, 1))],
        "new_rgb": [round(float(v), 2) for v in cn.mean(axis=(0, 1))],
        "max_px_diff": float(np.abs(cn - cb).max()),
    }

diff_v1 = np.abs(v1_new - v1_base).max(axis=2)
mask_donnie = np.zeros(diff_v1.shape, dtype=bool)
mask_donnie[430:525, 820:975] = True
outside_diff_px = int((diff_v1[~mask_donnie] > 0).sum())
outside_max_diff = float(diff_v1[~mask_donnie].max()) if outside_diff_px > 0 else 0.0

out = {
    "over_way4": {"R": oR_new, "L": oL_new, "L_over_R_lin_px": lr_lin},
    "v1_way4_own": {"R": v1_own_R, "L": v1_own_L},
    "v1_b1332_boxes": b1332_boxes,
    "v1_outside_donnie_hands": {"changed_px": outside_diff_px, "max_diff": outside_max_diff},
}
print("MEASURE_JSON:" + json.dumps(out, indent=2))
`;
  const pyOut = execFileSync("python3", ["-c", pyCode], { encoding: "utf8" });
  console.log(pyOut);
} catch (e) {
  code = abortedReason ? 2 : 1;
  console.log(`B7665 ERROR code=${code} msg=${String(e?.message || e)}`);
}

clearInterval(timer);
const endRes = sampleResources();
await close().catch(() => {});
await server.close().catch(() => {});
console.log(
  `B7665 DONE code=${code} elapsed=${sec()}s memBefore=${memBefore}MB memLeast=${memLeast}MB memEnd=${endRes.m}MB rootBefore=${rootBefore}MB rootLeast=${rootLeast}MB rootEnd=${endRes.r}MB shmLeast=${shmLeast}MB`,
);
process.exit(code);
