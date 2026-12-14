// B7811 Item 3 (B7789 (4)): ONE film start of 2 stills (1280x720 room.v1, hand.before-draw, seed 1987, tick 33):
// Still 1: v1_film_scratch (HEAD: 3-line neck cut + 1-line vec3(1.46) lift).
// Still 2: v1_film_base (07307998 baseline via Vite in-memory load hook, 0 disk edits).
// Bound: 420 s (external timeout 420s, internal BOUND_MS 410000). Floor: 3000 MB mem, 1000 MB root.

import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "/dev/shm/work_bfa3d3fa/node_modules/vite/dist/node/index.js";
import { launch } from "/dev/shm/work_bfa3d3fa/tools/lib/browser.mjs";

const REPO = "/dev/shm/work_bfa3d3fa";
const OUT = "/dev/shm/b7811_film_out";
mkdirSync(OUT, { recursive: true });

const t0 = Date.now();
const BOUND_MS = 410000;
const sec = () => ((Date.now() - t0) / 1000).toFixed(2);

let memLeast = Infinity;
let rootLeast = Infinity;
let shmLeast = Infinity;

function memAvailMB() {
  const m = readFileSync("/proc/meminfo", "utf8").match(/MemAvailable:\s+(\d+)/);
  return m ? Math.round(Number(m[1]) / 1024) : 0;
}
function dfAvailMB(path) {
  const out = execFileSync("df", ["-BM", "--output=avail", path], { encoding: "utf8" });
  return Number(out.trim().split("\n").pop().replace("M", "").trim());
}
function checkFloors() {
  const m = memAvailMB();
  const r = dfAvailMB("/");
  const s = dfAvailMB("/dev/shm");
  if (m < memLeast) memLeast = m;
  if (r < rootLeast) rootLeast = r;
  if (s < shmLeast) shmLeast = s;
  if (m < 3000) throw new Error(`FLOOR_MEM ${m}MB < 3000MB`);
  if (r < 1000) throw new Error(`FLOOR_ROOT ${r}MB < 1000MB`);
  if (Date.now() - t0 >= BOUND_MS) throw new Error(`TIME_BOUND ${sec()}s`);
  return { m, r, s };
}

const baseLightsSrc = execFileSync("git", ["show", "07307998cb2eca1b0b812caa47e09c7a6c1c002a:src/world/lights.ts"], {
  cwd: REPO,
  encoding: "utf8",
  maxBuffer: 10 * 1024 * 1024,
});
if (baseLightsSrc.includes("dnNeckMask")) throw new Error("BASE_LIGHTS_HAS_NECK_MASK");

const baseLightsPlugin = {
  name: "b7811-base-lights",
  enforce: "pre",
  load(id) {
    const clean = id.split("?")[0];
    if (clean.endsWith("/src/world/lights.ts")) return baseLightsSrc;
    return null;
  },
};

async function drawOne(browser, name, label, port, plugins) {
  checkFloors();
  const server = await createServer({
    root: REPO,
    cacheDir: `${OUT}/vite_${label}`,
    logLevel: "warn",
    plugins,
    server: { port, strictPort: true, host: "127.0.0.1", fs: { allow: [REPO, "/home/user/workspace/VR-Poker"] } },
  });
  await server.listen();
  try {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    const q = new URLSearchParams({
      mode: "capture",
      tier: "film",
      w: "1280",
      h: "720",
      preset: "hand.before-draw",
      seed: "1987",
    });
    const tShot = Date.now();
    await page.goto(`http://127.0.0.1:${port}/?${q}`, { waitUntil: "load", timeout: 180000 });
    await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 180000 });
    await page.evaluate(() => window.vrPoker.ready);

    let at = await page.evaluate(() => window.vrPoker.state().tick);
    while (at < 33) {
      const n = Math.min(4000, 33 - at);
      at = await page.evaluate((stepN) => {
        window.vrPoker.step(stepN);
        return window.vrPoker.state().tick;
      }, n);
    }
    const dataUrl = await page.evaluate(() => window.vrPoker.still("room.v1"));
    const png = Buffer.from(dataUrl.split(",")[1], "base64");
    writeFileSync(`${OUT}/${name}.png`, png);
    const afterTick = await page.evaluate(() => window.vrPoker.state().tick);
    const { m, r, s } = checkFloors();
    console.log(
      `SHOT[${name}] tier=film tick=${afterTick} dt=${((Date.now() - tShot) / 1000).toFixed(2)}s elapsed=${sec()}s bytes=${png.length} mem=${m}MB root=${r}MB shm=${s}MB`,
    );
    await ctx.close();
  } finally {
    await server.close().catch(() => {});
  }
}

const { browser, context: initContext, close } = await launch({ width: 1280, height: 720 });
await initContext.close();
try {
  await drawOne(browser, "v1_film_scratch", "scratch", 5224, []);
  await drawOne(browser, "v1_film_base", "base", 5225, [baseLightsPlugin]);
} finally {
  await close().catch(() => {});
}

const pyMeas = `
import json, numpy as np
from PIL import Image

OUT = "${OUT}"
ib = np.array(Image.open(f"{OUT}/v1_film_base.png").convert("RGB"), dtype=np.float32)
is_ = np.array(Image.open(f"{OUT}/v1_film_scratch.png").convert("RGB"), dtype=np.float32)

BOXES = {
    "donnie_neck": [1090, 315, 1126, 328],
    "donnie_throat": [1095, 321, 1111, 336],
    "donnie_chin": [1060, 290, 1085, 308],
    "donnie_jaw": [1115, 285, 1155, 305],
    "donnie_band_wrist": [800, 420, 860, 450],
    "donnie_band_arm": [960, 415, 1030, 455],
    "donnie_R_hand": [820, 430, 895, 480],
    "donnie_R_hand_outer_wrist": [835, 445, 895, 470],
    "donnie_L_hand": [895, 465, 970, 520],
    "vince_R_hand": [312, 518, 375, 545],
    "vince_L_hand": [415, 420, 445, 444],
    "sal_R_hand": [556, 368, 594, 384],
    "sal_L_hand": [734, 392, 760, 408],
}

def box_mean(im, b):
    x0, y0, x1, y1 = b
    return [round(float(v), 1) for v in im[y0:y1, x0:x1].mean(axis=(0, 1))]

def skin_mean(base_im, im, b):
    x0, y0, x1, y1 = b
    bp = base_im[y0:y1, x0:x1]
    ip = im[y0:y1, x0:x1]
    mask = (bp[:, :, 0] > bp[:, :, 1] + 8) & (bp[:, :, 1] > bp[:, :, 2] + 4) & (bp[:, :, 0] > 60)
    if mask.sum() == 0:
        return {"n": 0, "rgb": None}
    return {"n": int(mask.sum()), "rgb": [round(float(v), 1) for v in ip[mask].mean(axis=0)]}

res = {}
for k, b in BOXES.items():
    x0, y0, x1, y1 = b
    mb, ms = box_mean(ib, b), box_mean(is_, b)
    d = [round(ms[i] - mb[i], 1) for i in range(3)]
    mx = round(float(np.abs(is_[y0:y1, x0:x1] - ib[y0:y1, x0:x1]).max()), 1)
    entry = {"box": b, "base": mb, "scratch": ms, "delta": d, "max_px_diff": mx}
    if k.startswith("donnie_R_") or k == "donnie_L_hand":
        sb, ss = skin_mean(ib, ib, b), skin_mean(ib, is_, b)
        entry["skin_n"] = sb["n"]
        entry["skin_base"] = sb["rgb"]
        entry["skin_scratch"] = ss["rgb"]
        if sb["rgb"] and ss["rgb"]:
            entry["skin_delta"] = [round(ss["rgb"][i] - sb["rgb"][i], 1) for i in range(3)]
    res[k] = entry

for hk in ("donnie_R_hand", "donnie_L_hand"):
    for nk in ("donnie_neck", "donnie_throat"):
        b_diff = [round(res[hk]["base"][i] - res[nk]["base"][i], 1) for i in range(3)]
        s_diff = [round(res[hk]["scratch"][i] - res[nk]["scratch"][i], 1) for i in range(3)]
        d_diff = [round(s_diff[i] - b_diff[i], 1) for i in range(3)]
        res[f"{hk}_minus_{nk}"] = {"base": b_diff, "scratch": s_diff, "delta": d_diff}

diff = np.abs(is_ - ib).max(axis=2)
ys, xs = np.where(diff > 0)
res["full_frame_diff"] = {
    "changed_px": int(len(xs)),
    "max_abs": round(float(diff.max()), 1),
    "bbox": [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if len(xs) else None,
}
with open(f"{OUT}/b7811_film_measure.json", "w") as f:
    json.dump(res, f, indent=2)
print(json.dumps(res, indent=2))
`;

execFileSync("python3", ["-c", pyMeas], { stdio: "inherit" });
console.log(`DONE elapsed=${sec()}s memLeast=${memLeast}MB rootLeast=${rootLeast}MB shmLeast=${shmLeast}MB`);
