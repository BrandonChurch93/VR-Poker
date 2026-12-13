// B7739 Item 6: ONE start of 4 rough stills with donnie_painted carrying white tint [0.28, 0.28, 0.28]
// at the file's own roughness 0.28 in /tmp/donnie-body.rough.w028.glb, and B7739 5(ii) plan:
// l.879 mask -> "bsSkinMask", l.1639 rough grade -> vec3(1.526, 1.511, 2.149) (film left at 1.75),
// l.1641-1656 way Part 2, l.125 DONNIE_NECK_FILL_STRENGTH -> 0.16.
// Bound: 240 s (external timeout 240s). Gate (i): >= 5600 MB. Floor: 3000 MB before ctx.close().
// Restores src/world/lights.ts to 07307998 and removes /tmp scratch GLB in finally.

import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { createServer } from "/dev/shm/work_bfa3d3fa/node_modules/vite/dist/node/index.js";
import { launch } from "/dev/shm/work_bfa3d3fa/tools/lib/browser.mjs";
import { OLD_GRADE, NEW_GRADE, OLD_BLOCK, NEW_BLOCK } from "./dry_check_b7713.mjs";

const NEW_GRADE_B7739 = NEW_GRADE.replace("vec3(1.16, 1.02, 1.02)", "vec3(1.526, 1.511, 2.149)");
if (NEW_GRADE_B7739 === NEW_GRADE) throw new Error("NEW_GRADE_B7739_REPLACE_FAILED");
const OLD_MASK = 'mask: "smoothstep(0.18, 0.28, diffuseColor.r - diffuseColor.b) * smoothstep(0.16, 0.22, diffuseColor.b)",';
const NEW_MASK = 'mask: "bsSkinMask",';
const OLD_NECK = "export const DONNIE_NECK_FILL_STRENGTH = 0.4;";
const NEW_NECK = "export const DONNIE_NECK_FILL_STRENGTH = 0.16;";

const REPO = "/dev/shm/work_bfa3d3fa";
const OUT = "/dev/shm/b7730_out";
const TMP_GLB = "/tmp/donnie-body.rough.w028.glb";
mkdirSync(OUT, { recursive: true });

const t0 = Date.now();
const BOUND_MS = 235000;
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

function makeWeightCopy() {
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
        ext["KHR_materials_sheen"]["sheenColorFactor"] = [0.28, 0.28, 0.28]
        print(f"NEW_W028 mat={mat.get('name')} new={ext['KHR_materials_sheen']}")
        changed += 1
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
const shotV1 = (name) => ({ name, w: 1280, h: 720, preset: "hand.before-draw", seed: 1987, tick: 33, autoplay: false, cam: null, view: "room.v1", captionsOff: false });
const shotOver = (name) => ({ name, w: 2720, h: 1530, preset: "night.first", seed: 1987, tick: 38936, autoplay: true, cam: CAM_OVER, view: "eyes", captionsOff: true });

async function drawBatch(shots, label, glbBuf, port) {
  checkFloors();
  const server = await createServer({
    root: REPO,
    cacheDir: `${OUT}/vite_${label}`,
    logLevel: "warn",
    server: { port, strictPort: true, host: "127.0.0.1", fs: { allow: [REPO, "/home/user/workspace/VR-Poker"] } },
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
      await page.goto(`http://127.0.0.1:${port}/?${q}`, { waitUntil: "load", timeout: 90000 });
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
}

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
  console.log(`B7739 START gate=15_OK mem=${startMem}MB root=${rootMB}MB shm=${shmMB}MB`);

  makeWeightCopy();
  const glbBuf = readFileSync(TMP_GLB);

  // Batch 1: as-is 07307998 with w028
  await drawBatch([shotV1("v1_rough_base_w028"), shotOver("over_rough_base_w028")], "b7739_base", glbBuf, 5198);

  // Batch 2: B7739 5(ii) plan on w028 (bsSkinMask + rough [1.526,1.511,2.149] + way Part 2 + neckFill 0.16)
  for (const [k, s] of [["OLD_GRADE", OLD_GRADE], ["OLD_BLOCK", OLD_BLOCK], ["OLD_MASK", OLD_MASK], ["OLD_NECK", OLD_NECK]]) {
    if (origLights.split(s).length - 1 !== 1) throw new Error(`DRY_MATCH_FAILED:${k}`);
  }
  const patched = origLights
    .replace(OLD_GRADE, NEW_GRADE_B7739)
    .replace(OLD_BLOCK, NEW_BLOCK)
    .replace(OLD_MASK, NEW_MASK)
    .replace(OLD_NECK, NEW_NECK);
  writeFileSync(lightsPath, patched, "utf8");
  edited = true;
  console.log(`EDITED src/world/lights.ts (bsSkinMask + [1.526,1.511,2.149] + way Part 2 + neckFill 0.16) at ${sec()}s`);
  await drawBatch([shotV1("v1_rough_chg_b7739"), shotOver("over_rough_chg_b7739")], "b7739_chg", glbBuf, 5199);

  const pyMeas = `
import json, numpy as np
from PIL import Image

def skin_cut(im_ref, im_val, box):
    x0, y0, x1, y1 = box
    cr = im_ref[y0:y1, x0:x1]
    cv = im_val[y0:y1, x0:x1]
    mask = (cr[:, :, 0] > 95) & ((cr[:, :, 0] - cr[:, :, 1]) > 20) & ((cr[:, :, 0] - cr[:, :, 2]) > 25)
    return {"n": int(mask.sum()), "rgb": [round(float(v), 1) for v in cv[mask].mean(axis=0)]}

def check_band(vals, tgt):
    d = [round(vals[i] - tgt[i], 1) for i in range(3)]
    return {"deltas": d, "maxAbs": round(max(abs(x) for x in d), 1), "ok": all(abs(x) <= 10.0 for x in d)}

v1_rb_sh = np.array(Image.open("/dev/shm/b7623_out/v1_base.png").convert("RGB"), dtype=np.float32)
v1_rb_no = np.array(Image.open("/dev/shm/b7711_out/v1_rough_base_nosheen.png").convert("RGB"), dtype=np.float32)
v1_rb_w  = np.array(Image.open("${OUT}/v1_rough_base_w028.png").convert("RGB"), dtype=np.float32)
v1_rc_w  = np.array(Image.open("${OUT}/v1_rough_chg_b7739.png").convert("RGB"), dtype=np.float32)
ov_rb_w  = np.array(Image.open("${OUT}/over_rough_base_w028.png").convert("RGB"), dtype=np.float32)
ov_rc_w  = np.array(Image.open("${OUT}/over_rough_chg_b7739.png").convert("RGB"), dtype=np.float32)

V1_T = {"R": [152.0, 97.4, 78.1], "L": [185.0, 115.1, 91.9]}
R_v1_box, L_v1_box = [820, 430, 895, 480], [895, 465, 970, 520]

rows = {}
for k, im, box, tk in [
    ("seat_rough_R_base_w028",  v1_rb_w, R_v1_box, "R"),
    ("seat_rough_L_base_w028",  v1_rb_w, L_v1_box, "L"),
    ("seat_rough_R_chg_b7739",  v1_rc_w, R_v1_box, "R"),
    ("seat_rough_L_chg_b7739",  v1_rc_w, L_v1_box, "L"),
]:
    sc = skin_cut(v1_rb_sh, im, box)
    rows[k] = {**sc, **check_band(sc["rgb"], V1_T[tk])}

sub_no = v1_rb_no[385:545, 750:1070]
sub_wh = v1_rb_sh[385:545, 750:1070]
m = (sub_no[:,:,0] < 45) & (sub_no[:,:,1] < 45) & (sub_no[:,:,2] < 45) & ((sub_wh[:,:,0] - sub_no[:,:,0]) > 20)
mR = m.copy(); mR[:, 210:] = False
mL = m.copy(); mL[:, :210] = False
yr, xr = np.where(mR); yr += 385; xr += 750
yl, xl = np.where(mL); yl += 385; xl += 750

def neck_cuff(im):
    return {
        "neck_b1332": [round(float(v), 1) for v in im[327:335, 1078:1114].mean(axis=(0,1))],
        "neck_bare":  [round(float(v), 1) for v in im[315:328, 1090:1126].mean(axis=(0,1))],
        "R_cuff":     [round(float(v), 1) for v in im[yr, xr].mean(axis=0)],
        "L_cuff":     [round(float(v), 1) for v in im[yl, xl].mean(axis=0)],
    }

def ov_stats(im):
    out = {}
    for bn, (x0,y0,x1,y1) in [("R", (1080,300,1380,560)), ("L", (2360,330,2600,450))]:
        c = im[y0:y1, x0:x1]
        out[bn] = {"mean": [round(float(v),1) for v in c.mean(axis=(0,1))], "p99": [round(float(v),1) for v in np.percentile(c,99,axis=(0,1))]}
    return out

res = {
    "seat_rows": rows,
    "neck_cuff": {"base_w028": neck_cuff(v1_rb_w), "chg_b7739": neck_cuff(v1_rc_w)},
    "over": {"base_w028": ov_stats(ov_rb_w), "chg_b7739": ov_stats(ov_rc_w)},
}
open("${OUT}/b7739_measure.json", "w").write(json.dumps(res, indent=2))
print("B7739_JSON:" + json.dumps(res, indent=2))
`;
  console.log(execFileSync("python3", ["-c", pyMeas], { encoding: "utf8" }).trim());
  console.log(`B7739 DONE elapsed=${sec()}s memLeast=${memLeast}MB rootLeast=${rootLeast}MB shmLeast=${shmLeast}MB`);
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
