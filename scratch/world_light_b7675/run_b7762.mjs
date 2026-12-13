// B7762 Item 4: ONE start of 2 over-table stills (no third, bound 300 s, no retry):
// 1. over_film_chg_b7762  (tier=film,  2720x1530, night.first, seed 1987, tick 38936, CAM_OVER, eyes)
// 2. over_rough_chg_b7762 (tier=rough, w028, 2720x1530, night.first, seed 1987, tick 38936, CAM_OVER, eyes)
// Change typed for run alone: B7751 scratch change + Item 3's 1 line (bsUp 0.32 -> 0.05).
// Restores src/world/lights.ts to 07307998 and removes /tmp scratch GLB in finally.

import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { createServer } from "/dev/shm/work_bfa3d3fa/node_modules/vite/dist/node/index.js";
import { launch } from "/dev/shm/work_bfa3d3fa/tools/lib/browser.mjs";
import { OLD_GRADE, NEW_GRADE, OLD_BLOCK, NEW_BLOCK } from "./dry_check_b7713.mjs";

const NEW_GRADE_B7751 = NEW_GRADE
  .replace("vec3(1.16, 1.02, 1.02)", "vec3(1.526, 1.511, 2.149)")
  .replace("vec3(1.16, 1.10, 1.75)", "vec3(1.26, 1.19, 1.95)");
const NEW_BLOCK_B7762 = NEW_BLOCK.replace(
  "smoothstep(0.32, 0.72, vBodySkinWorldNY)",
  "smoothstep(0.05, 0.72, vBodySkinWorldNY)",
);
if (NEW_BLOCK_B7762 === NEW_BLOCK) throw new Error("NEW_BLOCK_B7762_REPLACE_FAILED");
const OLD_MASK = 'mask: "smoothstep(0.18, 0.28, diffuseColor.r - diffuseColor.b) * smoothstep(0.16, 0.22, diffuseColor.b)",';
const NEW_MASK = 'mask: "bsSkinMask",';
const OLD_NECK = "export const DONNIE_NECK_FILL_STRENGTH = 0.4;";
const NEW_NECK = "export const DONNIE_NECK_FILL_STRENGTH = 0.16;";

const REPO = "/dev/shm/work_bfa3d3fa";
const OUT = "/dev/shm/b7762_out";
const TMP_GLB = "/tmp/donnie-body.rough.w028.glb";
mkdirSync(OUT, { recursive: true });

const t0 = Date.now();
const BOUND_MS = 295000;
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
const SHOTS = [
  { name: "over_film_chg_b7762", tier: "film", w: 2720, h: 1530, preset: "night.first", seed: 1987, tick: 38936, autoplay: true, cam: CAM_OVER, view: "eyes", captionsOff: true },
  { name: "over_rough_chg_b7762", tier: "rough", w: 2720, h: 1530, preset: "night.first", seed: 1987, tick: 38936, autoplay: true, cam: CAM_OVER, view: "eyes", captionsOff: true },
];

async function drawAll(glbBuf, port) {
  checkFloors();
  const server = await createServer({
    root: REPO,
    cacheDir: `${OUT}/vite_b7762`,
    logLevel: "warn",
    server: { port, strictPort: true, host: "127.0.0.1", fs: { allow: [REPO, "/home/user/workspace/VR-Poker"] } },
  });
  await server.listen();
  const { browser, context: initContext, close } = await launch({ width: 1920, height: 1080 });
  await initContext.close();
  try {
    for (const shot of SHOTS) {
      checkFloors();
      const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
      const page = await ctx.newPage();
      let routed = 0;
      if (shot.tier === "rough") {
        await page.route("**/assets/men/donnie-body.rough.glb*", async (route) => {
          routed++;
          await route.fulfill({ status: 200, contentType: "model/gltf-binary", body: glbBuf });
        });
      }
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
        `SHOT[${shot.name}] tier=${shot.tier} routed=${routed} tick=${afterTick} dt=${((Date.now() - tShot) / 1000).toFixed(2)}s elapsed=${sec()}s bytes=${png.length} mem=${m}MB root=${r}MB shm=${s}MB`,
      );
      if (shot.tier === "rough" && routed < 1) throw new Error(`Route not hit on ${shot.name}`);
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
  console.log(`B7762 START gate=15_OK mem=${startMem}MB root=${rootMB}MB shm=${shmMB}MB`);

  makeWeightCopy();
  const glbBuf = readFileSync(TMP_GLB);

  for (const [k, s] of [["OLD_GRADE", OLD_GRADE], ["OLD_BLOCK", OLD_BLOCK], ["OLD_MASK", OLD_MASK], ["OLD_NECK", OLD_NECK]]) {
    if (origLights.split(s).length - 1 !== 1) throw new Error(`DRY_MATCH_FAILED:${k}`);
  }
  const patched = origLights
    .replace(OLD_GRADE, NEW_GRADE_B7751)
    .replace(OLD_BLOCK, NEW_BLOCK_B7762)
    .replace(OLD_MASK, NEW_MASK)
    .replace(OLD_NECK, NEW_NECK);
  writeFileSync(lightsPath, patched, "utf8");
  edited = true;
  console.log(`EDITED src/world/lights.ts (B7751 + bsUp 0.32->0.05) at ${sec()}s`);

  await drawAll(glbBuf, 5203);

  const pyMeas = `
import json, numpy as np
from PIL import Image, ImageDraw

BOXES = {
    "band": (1020, 560, 1420, 680),
    "R":    (1080, 300, 1380, 560),
    "L":    (2360, 330, 2600, 450),
}
def stats(im):
    out = {}
    for bn, (x0,y0,x1,y1) in BOXES.items():
        c = im[y0:y1, x0:x1]
        rgb = [round(float(v), 1) for v in c.mean(axis=(0,1))]
        p99 = [round(float(v), 1) for v in np.percentile(c, 99, axis=(0,1))]
        Y = round(0.2126*rgb[0] + 0.7152*rgb[1] + 0.0722*rgb[2], 1)
        out[bn] = {"mean": rgb, "Y": Y, "p99": p99}
    return out

ov_f_prev = np.array(Image.open("/dev/shm/b7751_out/over_film_chg_b7751.png").convert("RGB"), dtype=np.float32)
ov_f_new  = np.array(Image.open("${OUT}/over_film_chg_b7762.png").convert("RGB"), dtype=np.float32)
ov_r_prev = np.array(Image.open("/dev/shm/b7730_out/over_rough_chg_b7739.png").convert("RGB"), dtype=np.float32)
ov_r_new  = np.array(Image.open("${OUT}/over_rough_chg_b7762.png").convert("RGB"), dtype=np.float32)

res = {
    "over_film":  {"prev_032": stats(ov_f_prev), "new_005": stats(ov_f_new)},
    "over_rough": {"prev_032": stats(ov_r_prev), "new_005": stats(ov_r_new)},
}
open("${OUT}/b7762_measure.json", "w").write(json.dumps(res, indent=2))
print("B7762_JSON:" + json.dumps(res, indent=2))

# Build 2x2 contact sheet: prev 0.32 (left) beside new 0.05 (right)
TW, TH, PAD, HDR = 560, 320, 14, 30
W = TW*2 + PAD*3
H = 44 + (TH + HDR + PAD)*2 + PAD
sheet = Image.new("RGB", (W, H), (22, 24, 28))
draw = ImageDraw.Draw(sheet)
draw.text((PAD, 12), "B7762: B7751/B7739 bsUp 0.32 (left) vs B7762 bsUp 0.05 (right) - Over Table Film and Rough (w028)", fill=(240, 242, 248))

def crop_fit(arr, box):
    x0, y0, x1, y1 = box
    return Image.fromarray(arr[y0:y1, x0:x1].astype(np.uint8)).resize((TW, TH), Image.LANCZOS)

fb_p = res["over_film"]["prev_032"]["band"]["Y"]
fb_n = res["over_film"]["new_005"]["band"]["Y"]
rb_p = res["over_rough"]["prev_032"]["band"]["Y"]
rb_n = res["over_rough"]["new_005"]["band"]["Y"]

rows_img = [
    (f"OVER FILM - B7751 bsUp 0.32 (band Y={fb_p})", crop_fit(ov_f_prev, (900, 150, 2680, 1170)),
     f"OVER FILM - B7762 bsUp 0.05 (band Y={fb_n})", crop_fit(ov_f_new,  (900, 150, 2680, 1170))),
    (f"OVER ROUGH w028 - B7739 bsUp 0.32 (band Y={rb_p})", crop_fit(ov_r_prev, (900, 150, 2680, 1170)),
     f"OVER ROUGH w028 - B7762 bsUp 0.05 (band Y={rb_n})", crop_fit(ov_r_new,  (900, 150, 2680, 1170))),
]

for idx, (la, ia, lb, ib) in enumerate(rows_img):
    y = 44 + idx*(TH + HDR + PAD)
    draw.text((PAD, y + 6), la, fill=(220, 224, 232))
    sheet.paste(ia, (PAD, y + HDR))
    draw.text((PAD*2 + TW, y + 6), lb, fill=(220, 224, 232))
    sheet.paste(ib, (PAD*2 + TW, y + HDR))

sheet_path = "${REPO}/scratch/world_light_b7675/b7762_kept_sheet.jpg"
sheet.save(sheet_path, quality=90)
print(f"WROTE_SHEET {sheet_path}")
`;
  console.log(execFileSync("python3", ["-c", pyMeas], { encoding: "utf8" }).trim());
  console.log(`B7762 DONE elapsed=${sec()}s memLeast=${memLeast}MB rootLeast=${rootLeast}MB shmLeast=${shmLeast}MB`);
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
