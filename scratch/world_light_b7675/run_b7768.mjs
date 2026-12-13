// B7768 Item 3: ONE start of 4 stills (room.v1, 1280x720, hand.before-draw, seed 1987, tick 33):
// Pair 1 (agent/world-light-b7768-neck with (iii)'s 4 neck lines): v1_film_neck, v1_rough_neck.
// Pair 2 (07307998 baseline via Vite in-memory load hook, 0 disk edits): v1_film_base, v1_rough_base.
// Bound: 420 s (external timeout 420s, internal BOUND_MS 410000). Floor: 3000 MB mem, 1000 MB root.

import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "/dev/shm/work_bfa3d3fa/node_modules/vite/dist/node/index.js";
import { launch } from "/dev/shm/work_bfa3d3fa/tools/lib/browser.mjs";

const REPO = "/dev/shm/work_bfa3d3fa";
const OUT = "/dev/shm/b7768_out";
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

const shotV1 = (name, tier) => ({
  name,
  tier,
  w: 1280,
  h: 720,
  preset: "hand.before-draw",
  seed: 1987,
  tick: 33,
  view: "room.v1",
});

const baseLightsSrc = execFileSync("git", ["show", "07307998cb2eca1b0b812caa47e09c7a6c1c002a:src/world/lights.ts"], {
  cwd: REPO,
  encoding: "utf8",
  maxBuffer: 10 * 1024 * 1024,
});
if (baseLightsSrc.includes("dnNeckMask")) throw new Error("BASE_LIGHTS_HAS_NECK_MASK");

const baseLightsPlugin = {
  name: "b7768-base-lights",
  enforce: "pre",
  load(id) {
    const clean = id.split("?")[0];
    if (clean.endsWith("/src/world/lights.ts")) return baseLightsSrc;
    return null;
  },
};

async function drawBatch(browser, shots, label, port, plugins) {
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
    for (const shot of shots) {
      checkFloors();
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
      const page = await ctx.newPage();
      const q = new URLSearchParams({
        mode: "capture",
        tier: shot.tier,
        w: String(shot.w),
        h: String(shot.h),
        preset: shot.preset,
        seed: String(shot.seed),
      });
      const tShot = Date.now();
      await page.goto(`http://127.0.0.1:${port}/?${q}`, { waitUntil: "load", timeout: 120000 });
      await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 120000 });
      await page.evaluate(() => window.vrPoker.ready);

      let at = await page.evaluate(() => window.vrPoker.state().tick);
      while (at < shot.tick) {
        const n = Math.min(4000, shot.tick - at);
        at = await page.evaluate((stepN) => {
          window.vrPoker.step(stepN);
          return window.vrPoker.state().tick;
        }, n);
      }
      const dataUrl = await page.evaluate((v) => window.vrPoker.still(v), shot.view);
      const png = Buffer.from(dataUrl.split(",")[1], "base64");
      writeFileSync(`${OUT}/${shot.name}.png`, png);
      const afterTick = await page.evaluate(() => window.vrPoker.state().tick);
      const { m, r, s } = checkFloors();
      console.log(
        `SHOT[${shot.name}] tier=${shot.tier} tick=${afterTick} dt=${((Date.now() - tShot) / 1000).toFixed(2)}s elapsed=${sec()}s bytes=${png.length} mem=${m}MB root=${r}MB shm=${s}MB`,
      );
      await ctx.close();
    }
  } finally {
    await server.close().catch(() => {});
  }
}

const { browser, context: initContext, close } = await launch({ width: 1280, height: 720 });
await initContext.close();
try {
  await drawBatch(
    browser,
    [shotV1("v1_film_neck", "film"), shotV1("v1_rough_neck", "rough")],
    "neck",
    5212,
    [],
  );
  await drawBatch(
    browser,
    [shotV1("v1_film_base", "film"), shotV1("v1_rough_base", "rough")],
    "base",
    5213,
    [baseLightsPlugin],
  );
} finally {
  await close().catch(() => {});
}

const pyMeas = `
import json, numpy as np
from PIL import Image, ImageDraw

OUT = "${OUT}"
REPO = "${REPO}"
imgs = {
    k: np.array(Image.open(f"{OUT}/{k}.png").convert("RGB"), dtype=np.float32)
    for k in ["v1_film_base", "v1_film_neck", "v1_rough_base", "v1_rough_neck"]
}

def box_mean(im, b):
    x0, y0, x1, y1 = b
    return [round(float(v), 1) for v in im[y0:y1, x0:x1].mean(axis=(0, 1))]

def box_diff(im_b, im_n, b):
    x0, y0, x1, y1 = b
    mb, mn = box_mean(im_b, b), box_mean(im_n, b)
    d = [round(mn[i] - mb[i], 1) for i in range(3)]
    mx = round(float(np.abs(im_n[y0:y1, x0:x1] - im_b[y0:y1, x0:x1]).max()), 1)
    return {"box": list(b), "base": mb, "neck": mn, "delta": d, "max_px_diff": mx}

def skin_cut(base_im, im, b):
    x0, y0, x1, y1 = b
    bp = base_im[y0:y1, x0:x1]
    ip = im[y0:y1, x0:x1]
    mask = (bp[:, :, 0] > 95) & ((bp[:, :, 0] - bp[:, :, 2]) > 25)
    vals = ip[mask]
    return {"n": int(mask.sum()), "rgb": [round(float(v), 1) for v in vals.mean(axis=0)]}

rec = json.load(open(f"{REPO}/pipeline/look/bench/b1332_men_hands_necks/b1332_men_hands_necks_film_pair.record.json"))
BOXES = {
    "donnie_neck": [1090, 315, 1126, 328],
    "donnie_chin": [1060, 290, 1085, 308],
    "donnie_jaw":  [1115, 285, 1155, 305],
    "donnie_band_wrist": [800, 420, 860, 450],
    "donnie_band_arm":   [960, 415, 1030, 455],
    "donnie_R_hand": [820, 430, 895, 480],
    "donnie_L_hand": [895, 465, 970, 520],
    "vince_R_hand": rec["boxesMeasured"]["vince_R_hand"]["gameBox"],
    "vince_L_hand": rec["boxesMeasured"]["vince_L_hand"]["gameBox"],
    "sal_R_hand":   rec["boxesMeasured"]["sal_R_hand"]["gameBox"],
    "sal_L_hand":   rec["boxesMeasured"]["sal_L_hand"]["gameBox"],
}
V1_NECK = [135.1, 74.2, 45.0]
V1_HANDS = {"R": [152.0, 97.4, 78.1], "L": [185.0, 115.1, 91.9]}

out = {}
for tier in ["film", "rough"]:
    ib, in_ = imgs[f"v1_{tier}_base"], imgs[f"v1_{tier}_neck"]
    t_res = {}
    for k, b in BOXES.items():
        t_res[k] = box_diff(ib, in_, b)
        if k == "donnie_neck":
            d_v1 = [round(t_res[k]["neck"][i] - V1_NECK[i], 1) for i in range(3)]
            t_res[k]["v1_delta"] = d_v1
            t_res[k]["v1_maxAbs"] = round(max(abs(x) for x in d_v1), 1)
    # Also skin-cut Donnie hands
    t_res["donnie_R_skin_cut"] = {
        "base": skin_cut(ib, ib, BOXES["donnie_R_hand"]),
        "neck": skin_cut(ib, in_, BOXES["donnie_R_hand"]),
    }
    t_res["donnie_L_skin_cut"] = {
        "base": skin_cut(ib, ib, BOXES["donnie_L_hand"]),
        "neck": skin_cut(ib, in_, BOXES["donnie_L_hand"]),
    }
    def sub3(a, b):
        return [round(a[i] - b[i], 1) for i in range(3)]
    t_res["donnie_hands_minus_neck"] = {
        "R_raw_minus_neck_base": sub3(t_res["donnie_R_hand"]["base"], t_res["donnie_neck"]["base"]),
        "R_raw_minus_neck_with4": sub3(t_res["donnie_R_hand"]["neck"], t_res["donnie_neck"]["neck"]),
        "L_raw_minus_neck_base": sub3(t_res["donnie_L_hand"]["base"], t_res["donnie_neck"]["base"]),
        "L_raw_minus_neck_with4": sub3(t_res["donnie_L_hand"]["neck"], t_res["donnie_neck"]["neck"]),
        "R_skin_minus_neck_base": sub3(t_res["donnie_R_skin_cut"]["base"]["rgb"], t_res["donnie_neck"]["base"]),
        "R_skin_minus_neck_with4": sub3(t_res["donnie_R_skin_cut"]["neck"]["rgb"], t_res["donnie_neck"]["neck"]),
        "L_skin_minus_neck_base": sub3(t_res["donnie_L_skin_cut"]["base"]["rgb"], t_res["donnie_neck"]["base"]),
        "L_skin_minus_neck_with4": sub3(t_res["donnie_L_skin_cut"]["neck"]["rgb"], t_res["donnie_neck"]["neck"]),
    }
    diff_all = np.abs(in_ - ib).max(axis=2)
    mask_out_head = np.ones((720, 1280), dtype=bool)
    mask_out_head[180:360, 1000:1220] = False
    t_res["diff_px_total"] = int((diff_all > 0).sum())
    t_res["diff_px_outside_donnie_head"] = int((diff_all[mask_out_head] > 0).sum())
    t_res["max_px_diff_outside_donnie_head"] = round(float(diff_all[mask_out_head].max()), 1)
    out[tier] = t_res

open(f"{OUT}/b7768_measure.json", "w").write(json.dumps(out, indent=2))
print("B7768_JSON:" + json.dumps(out, indent=2))

# Build ONE sheet: Donnie head & neck at 3x beside COPY of V1's same cut (copy first), headed "a reading, not a change"
CROP = (1000, 200, 1200, 380)  # 200x180 -> 3x = 600x540
W, H = 600, 540
v1 = Image.open("/tmp/b7768_v1_copy.png").convert("RGB")
sx, sy = v1.size[0] / 1280.0, v1.size[1] / 720.0
v1_crop = v1.crop((int(round(CROP[0]*sx)), int(round(CROP[1]*sy)), int(round(CROP[2]*sx)), int(round(CROP[3]*sy)))).resize((W, H), Image.LANCZOS)

panels = [
    ("COPY OF V1 (approved ref, 3x)", v1_crop),
    ("07307998 film (3x)", Image.open(f"{OUT}/v1_film_base.png").convert("RGB").crop(CROP).resize((W, H), Image.NEAREST)),
    ("with 4 neck lines film (3x)", Image.open(f"{OUT}/v1_film_neck.png").convert("RGB").crop(CROP).resize((W, H), Image.NEAREST)),
    ("07307998 rough (3x)", Image.open(f"{OUT}/v1_rough_base.png").convert("RGB").crop(CROP).resize((W, H), Image.NEAREST)),
    ("with 4 neck lines rough (3x)", Image.open(f"{OUT}/v1_rough_neck.png").convert("RGB").crop(CROP).resize((W, H), Image.NEAREST)),
]

pad = 12
head_h = 44
lbl_h = 28
sheet_w = pad + len(panels) * (W + pad)
sheet_h = head_h + lbl_h + H + pad
sheet = Image.new("RGB", (sheet_w, sheet_h), (18, 18, 22))
draw = ImageDraw.Draw(sheet)
draw.text((pad, 14), "a reading, not a change  —  B7768 Donnie head & neck at 3x (1280x720 room.v1, copy of V1 first)", fill=(240, 240, 240))
for idx, (lbl, im_p) in enumerate(panels):
    x = pad + idx * (W + pad)
    draw.text((x + 4, head_h + 6), lbl, fill=(220, 220, 220))
    sheet.paste(im_p, (x, head_h + lbl_h))
sheet_path = f"{REPO}/scratch/world_light_b7675/b7768_neck_sheet.jpg"
sheet.save(sheet_path, quality=92)
print(f"SAVED_SHEET {sheet_path} size={sheet.size}")
`;

console.log(execFileSync("python3", ["-c", pyMeas], { encoding: "utf8" }).trim());
console.log(`B7768 DONE elapsed=${sec()}s memLeast=${memLeast}MB rootLeast=${rootLeast}MB shmLeast=${shmLeast}MB`);
