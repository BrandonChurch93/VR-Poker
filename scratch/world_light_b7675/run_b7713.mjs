// B7713 Item 7: ONE start drawing ONLY the two un-drawn rough stills (v1_rough_chg_nosheen, over_rough_chg_nosheen)
// with two-part blue 1.75 on src/world/lights.ts l.1638-1653 and donnie_painted sheen=[0,0,0] ALONE in /tmp scratch copy.
// Bound: 150 s (external timeout 150s). Gate (i): MemAvailable >= 5600 MB. Floor: 3000 MB before ctx.close().
// Restores src/world/lights.ts to 07307998 and removes /tmp scratch GLB in finally.

import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { createServer } from "/dev/shm/work_bfa3d3fa/node_modules/vite/dist/node/index.js";
import { launch } from "/dev/shm/work_bfa3d3fa/tools/lib/browser.mjs";
import { OLD_GRADE, NEW_GRADE, OLD_BLOCK, NEW_BLOCK } from "./dry_check_b7713.mjs";

const REPO = "/dev/shm/work_bfa3d3fa";
const OUT = "/dev/shm/b7711_out";
const TMP_GLB = "/tmp/donnie-body.rough.painted_nosheen.glb";
mkdirSync(OUT, { recursive: true });

const t0 = Date.now();
const BOUND_MS = 148000;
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

function makePaintedNoSheenCopy() {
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
    if mat.get("name") == "donnie_painted" and "KHR_materials_sheen" in ext:
        print(f"ZEROED_SHEEN mat={mat.get('name')} old={ext['KHR_materials_sheen']}")
        ext["KHR_materials_sheen"]["sheenColorFactor"] = [0.0, 0.0, 0.0]
        changed += 1
    elif "KHR_materials_sheen" in ext:
        print(f"KEPT_SHEEN mat={mat.get('name')} val={ext['KHR_materials_sheen']}")
assert changed == 1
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

const CAM_OVER = { place: [0.17, 0.93, 0.12], aim: [0.385, 0.785, 0.01], fov: 50 };
const shots = [
  { name: "v1_rough_chg_nosheen", w: 1280, h: 720, preset: "hand.before-draw", seed: 1987, tick: 33, autoplay: false, cam: null, view: "room.v1", captionsOff: false },
  { name: "over_rough_chg_nosheen", w: 2720, h: 1530, preset: "night.first", seed: 1987, tick: 38936, autoplay: true, cam: CAM_OVER, view: "eyes", captionsOff: true },
];

const lightsPath = `${REPO}/src/world/lights.ts`;
const origLights = readFileSync(lightsPath, "utf8");
let edited = false;

try {
  execFileSync("sha256sum", ["-c", "MANIFEST.sha256"], { cwd: `${REPO}/references/approved`, stdio: "pipe" });
  const startMem = memAvailMB();
  const rootMB = dfAvailMB("/");
  const shmMB = dfAvailMB("/dev/shm");
  if (startMem < 5600) {
    console.log(`STOP GATE_I mem=${startMem}MB < 5600MB`);
    process.exit(10);
  }
  console.log(`B7713 START gate=15_OK mem=${startMem}MB root=${rootMB}MB shm=${shmMB}MB`);

  if (!origLights.includes(OLD_GRADE) || !origLights.includes(OLD_BLOCK)) {
    throw new Error("DRY_MATCH_FAILED");
  }
  const patched = origLights.replace(OLD_GRADE, NEW_GRADE).replace(OLD_BLOCK, NEW_BLOCK);
  writeFileSync(lightsPath, patched, "utf8");
  edited = true;
  console.log(`EDITED src/world/lights.ts l.1638-1653 at ${sec()}s`);

  makePaintedNoSheenCopy();
  const glbBuf = readFileSync(TMP_GLB);

  const server = await createServer({
    root: REPO,
    cacheDir: `${OUT}/vite_b7713_chg`,
    logLevel: "warn",
    server: { port: 5194, strictPort: true, host: "127.0.0.1", fs: { allow: [REPO, "/home/user/workspace/VR-Poker"] } },
  });
  await server.listen();
  const { browser, context: initContext, close } = await launch({ width: 1920, height: 1080 });
  await initContext.close();
  try {
    for (const shot of shots) {
      checkFloors();
      const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
      const page = await ctx.newPage();
      let routed = 0;
      await page.route("**/assets/men/donnie-body.rough.glb*", async (route) => {
        routed++;
        await route.fulfill({ status: 200, contentType: "model/gltf-binary", body: glbBuf });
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
      await page.goto(`http://127.0.0.1:5194/?${q}`, { waitUntil: "load", timeout: 90000 });
      await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 90000 });
      await page.evaluate(() => window.vrPoker.ready);

      if (shot.autoplay) await page.evaluate(() => window.vrPoker.setAutoplay(true));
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
      const { m, r, s } = checkFloors();
      console.log(
        `SHOT[${shot.name}] routed=${routed} tick=${afterTick} dt=${((Date.now() - tShot) / 1000).toFixed(2)}s elapsed=${sec()}s bytes=${png.length} mem=${m}MB root=${r}MB shm=${s}MB`,
      );
      if (routed < 1) throw new Error(`Route not hit on ${shot.name}`);
      await ctx.close();
    }
  } finally {
    await close().catch(() => {});
    await server.close().catch(() => {});
  }

  // Measure the two new stills against V1 targets and against base_nosheen
  const pyMeas = `
import json, numpy as np
from PIL import Image

def s2l(c):
    x = c / 255.0
    return np.where(x <= 0.04045, x / 12.92, ((x + 0.055) / 1.055) ** 2.4)

def skin_cut(im_ref, im_val, box):
    x0, y0, x1, y1 = box
    cr = im_ref[y0:y1, x0:x1]
    cv = im_val[y0:y1, x0:x1]
    mask = (cr[:, :, 0] > 95) & ((cr[:, :, 0] - cr[:, :, 1]) > 20) & ((cr[:, :, 0] - cr[:, :, 2]) > 25)
    return {"n": int(mask.sum()), "rgb": [round(float(v), 1) for v in cv[mask].mean(axis=0)]}

def check_band(vals, tgt):
    d = [round(vals[i] - tgt[i], 1) for i in range(3)]
    return {"deltas": d, "maxAbs": round(max(abs(x) for x in d), 1), "ok": all(abs(x) <= 10.0 for x in d)}

def box_stats(img, box):
    x0, y0, x1, y1 = box
    c = img[y0:y1, x0:x1]
    return {
        "rgb": [round(float(v), 2) for v in c.mean(axis=(0, 1))],
        "lin_px": [round(float(v), 5) for v in s2l(c).mean(axis=(0, 1))],
        "p95": [round(float(v), 1) for v in np.percentile(c, 95, axis=(0, 1))],
        "p99": [round(float(v), 1) for v in np.percentile(c, 99, axis=(0, 1))],
    }

def out_diff(imA, imB, boxes):
    d = np.abs(imA - imB).max(axis=2)
    H, W = d.shape
    m_in = np.zeros((H, W), dtype=bool)
    for x0, y0, x1, y1 in boxes:
        m_in[y0:y1, x0:x1] = True
    m_out = (d > 0) & (~m_in)
    n = int(m_out.sum())
    if n == 0:
        return {"n": 0}
    ys, xs = np.where(m_out)
    mx = int(d[m_out].max())
    my, mxx = np.where((d == mx) & (~m_in))
    return {"n": n, "gt5": int(((d > 5) & (~m_in)).sum()), "bbox": [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())], "max_ch": mx, "max_loc": [int(mxx[0]), int(my[0])]}

v1_rb_sh = np.array(Image.open("/dev/shm/b7623_out/v1_base.png").convert("RGB"), dtype=np.float32)
v1_rb_no = np.array(Image.open("${OUT}/v1_rough_base_nosheen.png").convert("RGB"), dtype=np.float32)
v1_rc_no = np.array(Image.open("${OUT}/v1_rough_chg_nosheen.png").convert("RGB"), dtype=np.float32)
ov_rb_no = np.array(Image.open("${OUT}/over_rough_base_nosheen.png").convert("RGB"), dtype=np.float32)
ov_rc_no = np.array(Image.open("${OUT}/over_rough_chg_nosheen.png").convert("RGB"), dtype=np.float32)

V1_T = {"R": [152.0, 97.4, 78.1], "L": [185.0, 115.1, 91.9]}
R_v1_box, L_v1_box = [820, 430, 895, 480], [895, 465, 970, 520]
R_ov_box, L_ov_box = [1080, 300, 1380, 560], [2360, 330, 2600, 450]

sc_R = skin_cut(v1_rb_sh, v1_rc_no, R_v1_box)
sc_L = skin_cut(v1_rb_sh, v1_rc_no, L_v1_box)

rec = json.load(open("/dev/shm/work_bfa3d3fa/pipeline/look/bench/b1332_men_hands_necks/b1332_men_hands_necks_film_pair.record.json"))
other5 = {}
for nm in ["vince_R_hand", "vince_L_hand", "sal_R_hand", "sal_L_hand", "donnie_neck"]:
    x0, y0, x1, y1 = rec["boxesMeasured"][nm]["gameBox"]
    other5[nm] = float(np.abs(v1_rc_no[y0:y1, x0:x1] - v1_rb_no[y0:y1, x0:x1]).max())

R_ov, L_ov = box_stats(ov_rc_no, R_ov_box), box_stats(ov_rc_no, L_ov_box)
# Also check far_outside_[780,400,1030,560] on v1
d_v1 = np.abs(v1_rb_no - v1_rc_no).max(axis=2)
gen = np.zeros(d_v1.shape, dtype=bool); gen[400:560, 780:1030] = True
far_v1 = int(((d_v1 > 0) & (~gen)).sum())

res = {
    "seat_rough_R_chg_nosheen": {**sc_R, **check_band(sc_R["rgb"], V1_T["R"])},
    "seat_rough_L_chg_nosheen": {**sc_L, **check_band(sc_L["rgb"], V1_T["L"])},
    "other5_chg_vs_base_nosheen": other5,
    "over_chg_nosheen_R": R_ov,
    "over_chg_nosheen_L": L_ov,
    "over_chg_nosheen_L_over_R": [round(L_ov["lin_px"][i] / R_ov["lin_px"][i], 4) for i in range(3)],
    "outside_diffs": {
        "seat_chg_vs_base_nosheen": out_diff(v1_rb_no, v1_rc_no, [R_v1_box, L_v1_box]),
        "seat_far_outside_780_400_1030_560": far_v1,
        "over_chg_vs_base_nosheen": out_diff(ov_rb_no, ov_rc_no, [R_ov_box, L_ov_box]),
    },
}
open("${OUT}/b7713_measure.json", "w").write(json.dumps(res, indent=2))
print("B7713_JSON:" + json.dumps(res, indent=2))
`;
  console.log(execFileSync("python3", ["-c", pyMeas], { encoding: "utf8" }).trim());
  console.log(`B7713 DONE elapsed=${sec()}s memLeast=${memLeast}MB rootLeast=${rootLeast}MB shmLeast=${shmLeast}MB`);
} finally {
  if (edited) {
    writeFileSync(lightsPath, origLights, "utf8");
    console.log(`RESTORED src/world/lights.ts to 07307998 at ${sec()}s`);
  }
  if (existsSync(TMP_GLB)) {
    rmSync(TMP_GLB, { force: true });
    console.log(`REMOVED_SCRATCH_GLB ${TMP_GLB} at ${sec()}s`);
  }
}
