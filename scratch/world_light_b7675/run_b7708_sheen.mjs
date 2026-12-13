// B7708 Item 5: ONE scratch over_rough still with KHR_materials_sheen.sheenColorFactor = [0,0,0]
// in a scratch copy (/tmp/donnie-body.rough.nosheen.glb), never touching the pack or any repo file.
// Bound: 90 s (external timeout 90s). Gate (i): MemAvailable >= 5,600 MB before launch.
// Scratch copy removed in finally.

import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { createServer } from "/dev/shm/work_bfa3d3fa/node_modules/vite/dist/node/index.js";
import { launch } from "/dev/shm/work_bfa3d3fa/tools/lib/browser.mjs";

const REPO = "/dev/shm/work_bfa3d3fa";
const OUT = "/dev/shm/b7708_sheen_out";
const TMP_GLB = "/tmp/donnie-body.rough.nosheen.glb";
mkdirSync(OUT, { recursive: true });

const t0 = Date.now();
const sec = () => ((Date.now() - t0) / 1000).toFixed(2);

function memAvailMB() {
  const m = readFileSync("/proc/meminfo", "utf8").match(/MemAvailable:\s+(\d+)/);
  return m ? Math.round(Number(m[1]) / 1024) : 0;
}
function dfAvailMB(path) {
  const out = execFileSync("df", ["-BM", "--output=avail", path], { encoding: "utf8" });
  return Number(out.trim().split("\n").pop().replace("M", "").trim());
}

function makeNoSheenCopy() {
  const py = `
import struct, json
src = "${REPO}/public/assets/men/donnie-body.rough.glb"
dst = "${TMP_GLB}"
with open(src, "rb") as f:
    data = f.read()
magic, version, length = struct.unpack_from("<III", data, 0)
assert magic == 0x46546C67 and version == 2
jlen, jtype = struct.unpack_from("<II", data, 12)
assert jtype == 0x4E4F534A
jbytes = data[20:20+jlen]
rest = data[20+jlen:]
gltf = json.loads(jbytes.decode("utf-8"))
changed = 0
for mat in gltf.get("materials", []):
    ext = mat.get("extensions", {})
    if "KHR_materials_sheen" in ext:
        print(f"FOUND_SHEEN mat={mat.get('name')} old={ext['KHR_materials_sheen']}")
        ext["KHR_materials_sheen"]["sheenColorFactor"] = [0.0, 0.0, 0.0]
        changed += 1
assert changed >= 1, "No KHR_materials_sheen found"
new_j = json.dumps(gltf, separators=(",", ":")).encode("utf-8")
while len(new_j) % 4 != 0:
    new_j += b" "
new_len = 12 + 8 + len(new_j) + len(rest)
out = struct.pack("<IIIII", magic, version, new_len, len(new_j), jtype) + new_j + rest
with open(dst, "wb") as f:
    f.write(out)
print(f"WROTE_SCRATCH_GLB {dst} bytes={len(out)} changed={changed}")
`;
  console.log(execFileSync("python3", ["-c", py], { encoding: "utf8" }).trim());
}

let server = null;
let closeBrowser = null;
let ctx = null;

try {
  // 15-file gate
  execFileSync("sha256sum", ["-c", "MANIFEST.sha256"], { cwd: `${REPO}/references/approved`, stdio: "pipe" });
  const startMem = memAvailMB();
  const rootMB = dfAvailMB("/");
  const shmMB = dfAvailMB("/dev/shm");
  if (startMem < 5600) {
    console.log(`STOP GATE_I mem=${startMem}MB < 5600MB`);
    process.exit(10);
  }
  console.log(`B7708_SHEEN START gate=15_OK mem=${startMem}MB root=${rootMB}MB shm=${shmMB}MB`);

  makeNoSheenCopy();
  const glbBuf = readFileSync(TMP_GLB);

  server = await createServer({
    root: REPO,
    cacheDir: `${OUT}/vite_sheen`,
    logLevel: "warn",
    server: { port: 5197, strictPort: true, host: "127.0.0.1", fs: { allow: [REPO, "/home/user/workspace/VR-Poker"] } },
  });
  await server.listen();

  const launched = await launch({ width: 1920, height: 1080 });
  closeBrowser = launched.close;
  await launched.context.close();

  ctx = await launched.browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();

  let routed = 0;
  await page.route("**/assets/men/donnie-body.rough.glb*", async (route) => {
    routed++;
    await route.fulfill({ status: 200, contentType: "model/gltf-binary", body: glbBuf });
  });

  const q = new URLSearchParams({
    mode: "capture",
    tier: "rough",
    w: "2720",
    h: "1530",
    preset: "night.first",
    seed: "1987",
  });
  const tShot = Date.now();
  await page.goto(`http://127.0.0.1:5197/?${q}`, { waitUntil: "load", timeout: 60000 });
  await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 60000 });
  await page.evaluate(() => window.vrPoker.ready);

  await page.evaluate(() => window.vrPoker.setAutoplay(true));
  let at = await page.evaluate(() => window.vrPoker.state().tick);
  while (at < 38936) {
    const n = Math.min(4000, 38936 - at);
    at = await page.evaluate((stepN) => {
      window.vrPoker.step(stepN);
      return window.vrPoker.state().tick;
    }, n);
  }
  await page.evaluate(() => window.vrPoker.setCaptions(false));
  const CAM_OVER = { place: [0.17, 0.93, 0.12], aim: [0.385, 0.785, 0.01], fov: 50 };
  await page.evaluate((c) => window.vrPoker.setCamera(c.place, c.aim, c.fov), CAM_OVER);
  const dataUrl = await page.evaluate(() => window.vrPoker.still("eyes"));
  const png = Buffer.from(dataUrl.split(",")[1], "base64");
  const outPng = `${OUT}/over_rough_nosheen.png`;
  writeFileSync(outPng, png);
  await page.evaluate(() => window.vrPoker.setCaptions(true));
  const afterTick = await page.evaluate(() => window.vrPoker.state().tick);

  // Floor check before ctx.close()
  const memNow = memAvailMB();
  const rootNow = dfAvailMB("/");
  const shmNow = dfAvailMB("/dev/shm");
  const dt = ((Date.now() - tShot) / 1000).toFixed(2);
  console.log(`SHOT[over_rough_nosheen] routed=${routed} tick=${afterTick} dt=${dt}s elapsed=${sec()}s bytes=${png.length} mem=${memNow}MB root=${rootNow}MB shm=${shmNow}MB`);
  if (routed < 1) throw new Error("Scratch GLB route was not hit!");
  if (memNow < 1600) throw new Error(`FLOOR_MEM ${memNow}MB < 1600MB`);

  await ctx.close(); ctx = null;
  await closeBrowser(); closeBrowser = null;
  await server.close(); server = null;

  // Measure against kept over_base.png (07307998 rough)
  const pyMeas = `
import json, numpy as np
from PIL import Image

def s2l(c):
    x = c / 255.0
    return np.where(x <= 0.04045, x / 12.92, ((x + 0.055) / 1.055) ** 2.4)

def box_stats(img, box):
    x0, y0, x1, y1 = box
    crop = img[y0:y1, x0:x1]
    return {
        "rgb": [round(float(v), 2) for v in crop.mean(axis=(0, 1))],
        "lin_px": [round(float(v), 5) for v in s2l(crop).mean(axis=(0, 1))],
    }

base = np.array(Image.open("/dev/shm/b7623_out/over_base.png").convert("RGB"), dtype=np.float32)
nosh = np.array(Image.open("${OUT}/over_rough_nosheen.png").convert("RGB"), dtype=np.float32)
d = np.abs(base - nosh)
dmax = d.max(axis=2)
diff_mask = dmax > 0
n_diff = int(diff_mask.sum())
n_gt5 = int((dmax > 5).sum())
n_gt20 = int((dmax > 20).sum())
ys, xs = np.where(diff_mask)
bbox = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if n_diff else None
max_ch = int(dmax.max())
my, mx = np.where(dmax == max_ch)
max_loc = [int(mx[0]), int(my[0])]
max_a = [int(v) for v in base[max_loc[1], max_loc[0]]]
max_b = [int(v) for v in nosh[max_loc[1], max_loc[0]]]

R_box = [1080, 300, 1380, 560]
L_box = [2360, 330, 2600, 450]
R_base, L_base = box_stats(base, R_box), box_stats(base, L_box)
R_nosh, L_nosh = box_stats(nosh, R_box), box_stats(nosh, L_box)

def pcts(img, box):
    x0, y0, x1, y1 = box
    c = img[y0:y1, x0:x1]
    return {
        "p95": [round(float(v), 1) for v in np.percentile(c, 95, axis=(0, 1))],
        "p99": [round(float(v), 1) for v in np.percentile(c, 99, axis=(0, 1))],
    }

# Split diff by L-side (x>=1800) vs R-side (x<1800)
H, W = dmax.shape
r_side = diff_mask & (np.arange(W)[None, :] < 1800)
l_side = diff_mask & (np.arange(W)[None, :] >= 1800)
def side_info(m):
    cnt = int(m.sum())
    if cnt == 0: return {"n": 0}
    sy, sx = np.where(m)
    return {"n": cnt, "bbox": [int(sx.min()), int(sy.min()), int(sx.max()), int(sy.max())], "max": int(dmax[m].max())}

res = {
    "diff_px_gt0": n_diff,
    "diff_px_gt5": n_gt5,
    "diff_px_gt20": n_gt20,
    "bbox": bbox,
    "max_ch_diff": max_ch,
    "max_loc": max_loc,
    "max_rgb_base_to_nosheen": [max_a, max_b],
    "R_side": side_info(r_side),
    "L_side": side_info(l_side),
    "R_base": R_base, "R_nosheen": R_nosh,
    "R_delta_rgb": [round(R_nosh["rgb"][i] - R_base["rgb"][i], 2) for i in range(3)],
    "L_base": L_base, "L_nosheen": L_nosh,
    "L_delta_rgb": [round(L_nosh["rgb"][i] - L_base["rgb"][i], 2) for i in range(3)],
    "L_over_R_base": [round(L_base["lin_px"][i] / R_base["lin_px"][i], 4) for i in range(3)],
    "L_over_R_nosheen": [round(L_nosh["lin_px"][i] / R_nosh["lin_px"][i], 4) for i in range(3)],
    "L_pcts_base": pcts(base, L_box), "L_pcts_nosheen": pcts(nosh, L_box),
    "R_pcts_base": pcts(base, R_box), "R_pcts_nosheen": pcts(nosh, R_box),
}
open("${OUT}/sheen_measure.json", "w").write(json.dumps(res, indent=2))
print("SHEEN_JSON:" + json.dumps(res, indent=2))
`;
  console.log(execFileSync("python3", ["-c", pyMeas], { encoding: "utf8" }).trim());
} finally {
  if (ctx) await ctx.close().catch(() => {});
  if (closeBrowser) await closeBrowser().catch(() => {});
  if (server) await server.close().catch(() => {});
  if (existsSync(TMP_GLB)) {
    rmSync(TMP_GLB, { force: true });
    console.log(`REMOVED_SCRATCH_GLB ${TMP_GLB} at ${sec()}s`);
  }
}
