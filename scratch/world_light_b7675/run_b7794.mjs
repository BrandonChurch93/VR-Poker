// B7794 Item 4: ONE rough start of 2 stills (seat at rest: tip after vs tip before 1-line vec3(1.46) lift).
// Still 1: v1_rough_lift_after (HEAD with 3 neck lines + vec3(1.46)).
// Still 2: v1_rough_lift_before (96d3dfa8f7 tip with 3 neck lines + vec3(2.08, 1.26, 1.58) via Vite load hook).
// Bound: 420 s (external timeout 420s, internal BOUND_MS 410000). Floor: 3000 MB mem, 1000 MB root.

import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "/dev/shm/work_bfa3d3fa/node_modules/vite/dist/node/index.js";
import { launch } from "/dev/shm/work_bfa3d3fa/tools/lib/browser.mjs";

const REPO = "/dev/shm/work_bfa3d3fa";
const OUT = "/dev/shm/b7794_out";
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

const beforeLightsSrc = execFileSync("git", ["show", "96d3dfa8f7:src/world/lights.ts"], {
  cwd: REPO,
  encoding: "utf8",
  maxBuffer: 10 * 1024 * 1024,
});
if (!beforeLightsSrc.includes("vec3(2.08, 1.26, 1.58)")) throw new Error("BEFORE_LIGHTS_MISSING_OLD_LIFT");

const beforeLightsPlugin = {
  name: "b7794-before-lights",
  enforce: "pre",
  load(id) {
    const clean = id.split("?")[0];
    if (clean.endsWith("/src/world/lights.ts")) return beforeLightsSrc;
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
      tier: "rough",
      w: "1280",
      h: "720",
      preset: "hand.before-draw",
      seed: "1987",
    });
    const tShot = Date.now();
    await page.goto(`http://127.0.0.1:${port}/?${q}`, { waitUntil: "load", timeout: 120000 });
    await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 120000 });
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
      `SHOT[${name}] tier=rough tick=${afterTick} dt=${((Date.now() - tShot) / 1000).toFixed(2)}s elapsed=${sec()}s bytes=${png.length} mem=${m}MB root=${r}MB shm=${s}MB`,
    );
    await ctx.close();
  } finally {
    await server.close().catch(() => {});
  }
}

const { browser, context: initContext, close } = await launch({ width: 1280, height: 720 });
await initContext.close();
try {
  await drawOne(browser, "v1_rough_lift_after", "after", 5224, []);
  await drawOne(browser, "v1_rough_lift_before", "before", 5225, [beforeLightsPlugin]);
} finally {
  await close().catch(() => {});
}

const pyMeas = `
import json, numpy as np
from PIL import Image, ImageDraw

base = np.array(Image.open("/dev/shm/b7794_out/v1_rough_lift_before.png").convert("RGB"), dtype=np.float64)
after = np.array(Image.open("/dev/shm/b7794_out/v1_rough_lift_after.png").convert("RGB"), dtype=np.float64)

boxes = {
    "donnie_neck":      (1090, 315, 1126, 328),
    "donnie_throat":    (1095, 321, 1111, 336),
    "donnie_chin":      (1060, 290, 1085, 308),
    "donnie_jaw":       (1115, 285, 1155, 305),
    "donnie_R_hand":    (820,  430,  895, 480),
    "donnie_L_hand":    (895,  465,  970, 520),
    "vince_R_hand":     (312,  518,  375, 545),
    "vince_L_hand":     (415,  420,  445, 444),
    "sal_R_hand":       (556,  368,  594, 384),
    "sal_L_hand":       (734,  392,  760, 408),
}

def skin_cut(arr, box):
    x0, y0, x1, y1 = box
    patch = arr[y0:y1, x0:x1]
    m = (patch[:, :, 0] > 80) & ((patch[:, :, 0] - patch[:, :, 2]) > 20)
    if m.sum() == 0:
        return [round(float(v), 1) for v in patch.mean(axis=(0, 1))]
    return [round(float(v), 1) for v in patch[m].mean(axis=0)]

def mean_rgb(arr, box):
    x0, y0, x1, y1 = box
    return [round(float(v), 1) for v in arr[y0:y1, x0:x1].mean(axis=(0, 1))]

def max_diff(a, b, box):
    x0, y0, x1, y1 = box
    return round(float(np.abs(a[y0:y1, x0:x1] - b[y0:y1, x0:x1]).max()), 1)

out = {}
for k, box in boxes.items():
    mb = mean_rgb(base, box)
    ma = mean_rgb(after, box)
    entry = {
        "box": list(box),
        "before": mb,
        "after": ma,
        "delta": [round(ma[i] - mb[i], 1) for i in range(3)],
        "max_px_diff": max_diff(base, after, box),
    }
    if k in ("donnie_R_hand", "donnie_L_hand"):
        sb = skin_cut(base, box)
        sa = skin_cut(after, box)
        entry["before_skin"] = sb
        entry["after_skin"] = sa
        entry["delta_skin"] = [round(sa[i] - sb[i], 1) for i in range(3)]
    out[k] = entry

for neck_key in ("donnie_neck", "donnie_throat"):
    nb = out[neck_key]["before"]
    na = out[neck_key]["after"]
    hmn = {}
    for hk in ("donnie_R_hand", "donnie_L_hand"):
        hmn[f"{hk}_raw_before"] = [round(out[hk]["before"][i] - nb[i], 1) for i in range(3)]
        hmn[f"{hk}_raw_after"]  = [round(out[hk]["after"][i]  - na[i], 1) for i in range(3)]
        hmn[f"{hk}_skin_before"] = [round(out[hk]["before_skin"][i] - nb[i], 1) for i in range(3)]
        hmn[f"{hk}_skin_after"]  = [round(out[hk]["after_skin"][i]  - na[i], 1) for i in range(3)]
    out[f"hands_minus_{neck_key}"] = hmn

diff_all = np.abs(after - base).max(axis=2)
out["diff_px_total"] = int((diff_all > 0).sum())
out["max_px_diff_total"] = round(float(diff_all.max()), 1)
ys, xs = np.where(diff_all > 0)
if len(xs):
    out["diff_bbox"] = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]

with open("/dev/shm/b7794_out/b7794_measure.json", "w") as f:
    json.dump(out, f, indent=2)
print(json.dumps(out, indent=2))

# Build 3x comparison sheet of Donnie hands (x=800..990, y=420..540) beside a COPY of V1
v1 = Image.open("/dev/shm/work_bfa3d3fa/references/approved/V1.png").convert("RGB").resize((1280, 720), Image.Resampling.LANCZOS)
img_before = Image.open("/dev/shm/b7794_out/v1_rough_lift_before.png").convert("RGB")
img_after = Image.open("/dev/shm/b7794_out/v1_rough_lift_after.png").convert("RGB")

crop = (800, 420, 990, 540)
scale = 3
cw, ch = (crop[2] - crop[0]) * scale, (crop[3] - crop[1]) * scale
pad, hdr, lbl = 16, 44, 34
W = pad * 4 + cw * 3
H = hdr + lbl + ch + pad * 2

sheet = Image.new("RGB", (W, H), (24, 24, 28))
draw = ImageDraw.Draw(sheet)
draw.text((pad, 12), "B7794 Rough Even-Lift (vec3(1.46)) 3x Hands Sheet - a reading, not a change", fill=(235, 235, 235))
panels = [
    ("1: COPY OF V1", v1),
    ("2: before lift edit (96d3dfa8f7 rough)", img_before),
    ("3: after 1-line vec3(1.46) (rough)", img_after),
]
for idx, (title, im) in enumerate(panels):
    x = pad + idx * (cw + pad)
    draw.text((x, hdr + 6), title, fill=(215, 215, 215))
    sub = im.crop(crop).resize((cw, ch), Image.Resampling.NEAREST)
    sheet.paste(sub, (x, hdr + lbl))

sheet.save("/dev/shm/work_bfa3d3fa/scratch/world_light_b7675/b7794_rough_lift_sheet.jpg", quality=92)
print("SAVED_SHEET=/dev/shm/work_bfa3d3fa/scratch/world_light_b7675/b7794_rough_lift_sheet.jpg")
`;
console.log(execFileSync("python3", ["-c", pyMeas], { encoding: "utf8" }));
console.log(`DONE elapsed=${sec()}s memLeast=${memLeast}MB rootLeast=${rootLeast}MB shmLeast=${shmLeast}MB`);
