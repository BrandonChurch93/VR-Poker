// B7751 Item 6: ONE start of 3 change stills (at most 3 stills, bound 300 s, no retry):
// 1. v1_film_chg_b7751   (Donnie film hands from seat, 1280x720, room.v1, hand.before-draw, seed 1987, tick 33)
// 2. over_film_chg_b7751 (Donnie film hands from over table, 2720x1530, night.first, seed 1987, tick 38936, CAM_OVER)
// 3. v1_rough_chg_b7751  (Donnie rough hands from seat, w028 as B7744 ran it, 1280x720, room.v1, tick 33)
// Change typed for run alone: B7744 change + film hand grade vec3(1.26, 1.19, 1.95).
// Restores src/world/lights.ts to 07307998 and removes /tmp scratch GLB in finally.

import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { createServer } from "/dev/shm/work_bfa3d3fa/node_modules/vite/dist/node/index.js";
import { launch } from "/dev/shm/work_bfa3d3fa/tools/lib/browser.mjs";
import { OLD_GRADE, NEW_GRADE, OLD_BLOCK, NEW_BLOCK } from "./dry_check_b7713.mjs";

const NEW_GRADE_B7751 = NEW_GRADE
  .replace("vec3(1.16, 1.02, 1.02)", "vec3(1.526, 1.511, 2.149)")
  .replace("vec3(1.16, 1.10, 1.75)", "vec3(1.26, 1.19, 1.95)");
if (!NEW_GRADE_B7751.includes("vec3(1.526, 1.511, 2.149)") || !NEW_GRADE_B7751.includes("vec3(1.26, 1.19, 1.95)")) {
  throw new Error("NEW_GRADE_B7751_REPLACE_FAILED");
}
const OLD_MASK = 'mask: "smoothstep(0.18, 0.28, diffuseColor.r - diffuseColor.b) * smoothstep(0.16, 0.22, diffuseColor.b)",';
const NEW_MASK = 'mask: "bsSkinMask",';
const OLD_NECK = "export const DONNIE_NECK_FILL_STRENGTH = 0.4;";
const NEW_NECK = "export const DONNIE_NECK_FILL_STRENGTH = 0.16;";

const REPO = "/dev/shm/work_bfa3d3fa";
const OUT = "/dev/shm/b7751_out";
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
// B7759 Item 3: Still 1 (v1_film_chg_b7751) IS HELD; draw Stills 2 and 3 only.
const SHOTS = [
  { name: "over_film_chg_b7751", tier: "film", w: 2720, h: 1530, preset: "night.first", seed: 1987, tick: 38936, autoplay: true, cam: CAM_OVER, view: "eyes", captionsOff: true },
  { name: "v1_rough_chg_b7751", tier: "rough", w: 1280, h: 720, preset: "hand.before-draw", seed: 1987, tick: 33, autoplay: false, cam: null, view: "room.v1", captionsOff: false },
];

async function drawAll(glbBuf, port) {
  checkFloors();
  const server = await createServer({
    root: REPO,
    cacheDir: `${OUT}/vite_b7751`,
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
  console.log(`B7751 START gate=15_OK mem=${startMem}MB root=${rootMB}MB shm=${shmMB}MB`);

  makeWeightCopy();
  const glbBuf = readFileSync(TMP_GLB);

  for (const [k, s] of [["OLD_GRADE", OLD_GRADE], ["OLD_BLOCK", OLD_BLOCK], ["OLD_MASK", OLD_MASK], ["OLD_NECK", OLD_NECK]]) {
    if (origLights.split(s).length - 1 !== 1) throw new Error(`DRY_MATCH_FAILED:${k}`);
  }
  const patched = origLights
    .replace(OLD_GRADE, NEW_GRADE_B7751)
    .replace(OLD_BLOCK, NEW_BLOCK)
    .replace(OLD_MASK, NEW_MASK)
    .replace(OLD_NECK, NEW_NECK);
  writeFileSync(lightsPath, patched, "utf8");
  edited = true;
  console.log(`EDITED src/world/lights.ts (film [1.26,1.19,1.95] + rough [1.526,1.511,2.149] + bsSkinMask + way Pt2 + neckFill 0.16) at ${sec()}s`);

  await drawAll(glbBuf, 5202);

  const pyMeas = `
import json, numpy as np
from PIL import Image, ImageDraw

def skin_cut(im_ref, im_val, box):
    x0, y0, x1, y1 = box
    cr = im_ref[y0:y1, x0:x1]
    cv = im_val[y0:y1, x0:x1]
    mask = (cr[:, :, 0] > 95) & ((cr[:, :, 0] - cr[:, :, 1]) > 20) & ((cr[:, :, 0] - cr[:, :, 2]) > 25)
    return {"n": int(mask.sum()), "rgb": [round(float(v), 1) for v in cv[mask].mean(axis=0)]}

def check_band(vals, tgt):
    d = [round(vals[i] - tgt[i], 1) for i in range(3)]
    return {"deltas": d, "maxAbs": round(max(abs(x) for x in d), 1), "ok": all(abs(x) <= 10.0 for x in d)}

def ov_stats(im):
    out = {}
    for bn, (x0,y0,x1,y1) in [("R", (1080,300,1380,560)), ("L", (2360,330,2600,450))]:
        c = im[y0:y1, x0:x1]
        out[bn] = {"mean": [round(float(v),1) for v in c.mean(axis=(0,1))], "p99": [round(float(v),1) for v in np.percentile(c,99,axis=(0,1))]}
    return out

v1_fb = np.array(Image.open("/dev/shm/b7744_out/v1_film_base.png").convert("RGB"), dtype=np.float32)
v1_fc = np.array(Image.open("${OUT}/v1_film_chg_b7751.png").convert("RGB"), dtype=np.float32)
ov_fb = np.array(Image.open("/dev/shm/b7675_out/over_film_base.png").convert("RGB"), dtype=np.float32)
ov_fc = np.array(Image.open("${OUT}/over_film_chg_b7751.png").convert("RGB"), dtype=np.float32)
v1_rb = np.array(Image.open("/dev/shm/b7744_out/v1_rough_base_w028.png").convert("RGB"), dtype=np.float32)
v1_rc = np.array(Image.open("${OUT}/v1_rough_chg_b7751.png").convert("RGB"), dtype=np.float32)
v1_sh = np.array(Image.open("/dev/shm/b7623_out/v1_base.png").convert("RGB"), dtype=np.float32)

V1_T = {"R": [152.0, 97.4, 78.1], "L": [185.0, 115.1, 91.9]}
R_box, L_box = [820, 430, 895, 480], [895, 465, 970, 520]

seat_film = {}
for k, im, box, tk in [
    ("seat_film_R_base", v1_fb, R_box, "R"),
    ("seat_film_L_base", v1_fb, L_box, "L"),
    ("seat_film_R_chg",  v1_fc, R_box, "R"),
    ("seat_film_L_chg",  v1_fc, L_box, "L"),
]:
    sc = skin_cut(v1_fb, im, box)
    seat_film[k] = {**sc, **check_band(sc["rgb"], V1_T[tk])}

seat_rough = {}
for k, im, box, tk in [
    ("seat_rough_R_base_w028", v1_rb, R_box, "R"),
    ("seat_rough_L_base_w028", v1_rb, L_box, "L"),
    ("seat_rough_R_chg",       v1_rc, R_box, "R"),
    ("seat_rough_L_chg",       v1_rc, L_box, "L"),
]:
    sc = skin_cut(v1_sh, im, box)
    seat_rough[k] = {**sc, **check_band(sc["rgb"], V1_T[tk])}

res = {
    "seat_film": seat_film,
    "over_film": {"base": ov_stats(ov_fb), "chg": ov_stats(ov_fc)},
    "seat_rough": seat_rough,
}
open("${OUT}/b7751_measure.json", "w").write(json.dumps(res, indent=2))
print("B7751_JSON:" + json.dumps(res, indent=2))

# Build 3x2 contact sheet: BASE (left) beside CHG B7751 (right)
TW, TH, PAD, HDR = 560, 320, 14, 30
W = TW*2 + PAD*3
H = 44 + (TH + HDR + PAD)*3 + PAD
sheet = Image.new("RGB", (W, H), (22, 24, 28))
draw = ImageDraw.Draw(sheet)
draw.text((PAD, 12), "B7751: BASE (07307998) vs CHG (film [1.26,1.19,1.95] + rough [1.526,1.511,2.149] w028 + bsSkinMask + way Pt2)", fill=(240, 242, 248))

def crop_fit(arr, box):
    x0, y0, x1, y1 = box
    return Image.fromarray(arr[y0:y1, x0:x1].astype(np.uint8)).resize((TW, TH), Image.LANCZOS)

r_f = seat_film["seat_film_R_chg"]["maxAbs"]
l_f = seat_film["seat_film_L_chg"]["maxAbs"]
r_r = seat_rough["seat_rough_R_chg"]["maxAbs"]
l_r = seat_rough["seat_rough_L_chg"]["maxAbs"]
ov_r = res["over_film"]["chg"]["R"]["mean"]
ov_l = res["over_film"]["chg"]["L"]["mean"]

rows_img = [
    ("SEAT FILM HANDS — BASE 07307998 (R 11.2 OUT | L 12.9 OUT)", crop_fit(v1_fb, (730, 375, 1060, 565)),
     f"SEAT FILM HANDS — CHG B7751 (R {r_f} | L {l_f})", crop_fit(v1_fc, (730, 375, 1060, 565))),
    ("OVER FILM HANDS — BASE 07307998", crop_fit(ov_fb, (900, 150, 2680, 1170)),
     f"OVER FILM HANDS — CHG B7751 (R {ov_r} | L {ov_l})", crop_fit(ov_fc, (900, 150, 2680, 1170))),
    ("SEAT ROUGH HANDS (w028) — BASE 07307998 (R 9.8 | L 13.4 OUT)", crop_fit(v1_rb, (730, 375, 1060, 565)),
     f"SEAT ROUGH HANDS (w028) — CHG B7751 (R {r_r} | L {l_r})", crop_fit(v1_rc, (730, 375, 1060, 565))),
]

for idx, (la, ia, lb, ib) in enumerate(rows_img):
    y = 44 + idx*(TH + HDR + PAD)
    draw.text((PAD, y + 6), la, fill=(220, 224, 232))
    sheet.paste(ia, (PAD, y + HDR))
    draw.text((PAD*2 + TW, y + 6), lb, fill=(220, 224, 232))
    sheet.paste(ib, (PAD*2 + TW, y + HDR))

sheet_path = "${REPO}/scratch/world_light_b7675/b7751_kept_sheet.jpg"
sheet.save(sheet_path, quality=90)
print(f"WROTE_SHEET {sheet_path}")
`;
  console.log(execFileSync("python3", ["-c", pyMeas], { encoding: "utf8" }).trim());
  console.log(`B7751 DONE elapsed=${sec()}s memLeast=${memLeast}MB rootLeast=${rootLeast}MB shmLeast=${shmLeast}MB`);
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
