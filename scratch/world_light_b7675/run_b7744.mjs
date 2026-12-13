// B7744 Item 5: ONE start of 4 seat stills (room.v1, 1280x720, hand.before-draw, seed 1987, tick 33):
// Batch 1 (base 07307998): v1_film_base (Donnie film) + v1_rough_base_w028 (Vince & Sal rough).
// Batch 2 (B7739 5(ii) change): v1_film_chg_b7744 (Donnie film) + v1_rough_chg_b7744 (Vince & Sal rough).
// Bound: 300 s (external timeout 300s). Gate (i): >= 5600 MB. Floor: 3000 MB before ctx.close().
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
const OUT = "/dev/shm/b7744_out";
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
  console.log(`B7744 START gate=15_OK mem=${startMem}MB root=${rootMB}MB shm=${shmMB}MB`);

  makeWeightCopy();
  const glbBuf = readFileSync(TMP_GLB);

  // Batch 1: as-is 07307998 (film + rough w028)
  await drawBatch([shotV1("v1_film_base", "film"), shotV1("v1_rough_base_w028", "rough")], "b7744_base", glbBuf, 5200);

  // Batch 2: B7739 5(ii) change (film + rough w028)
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
  console.log(`EDITED src/world/lights.ts at ${sec()}s`);
  await drawBatch([shotV1("v1_film_chg_b7744", "film"), shotV1("v1_rough_chg_b7744", "rough")], "b7744_chg", glbBuf, 5201);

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

v1_fb = np.array(Image.open("${OUT}/v1_film_base.png").convert("RGB"), dtype=np.float32)
v1_fc = np.array(Image.open("${OUT}/v1_film_chg_b7744.png").convert("RGB"), dtype=np.float32)
v1_rb = np.array(Image.open("${OUT}/v1_rough_base_w028.png").convert("RGB"), dtype=np.float32)
v1_rc = np.array(Image.open("${OUT}/v1_rough_chg_b7744.png").convert("RGB"), dtype=np.float32)
v1_sh = np.array(Image.open("/dev/shm/b7623_out/v1_base.png").convert("RGB"), dtype=np.float32)

V1_T = {"R": [152.0, 97.4, 78.1], "L": [185.0, 115.1, 91.9]}
R_box, L_box = [820, 430, 895, 480], [895, 465, 970, 520]

donnie_film = {}
for k, im, box, tk in [
    ("seat_film_R_base", v1_fb, R_box, "R"),
    ("seat_film_L_base", v1_fb, L_box, "L"),
    ("seat_film_R_chg",  v1_fc, R_box, "R"),
    ("seat_film_L_chg",  v1_fc, L_box, "L"),
]:
    sc = skin_cut(v1_fb, im, box)
    donnie_film[k] = {**sc, **check_band(sc["rgb"], V1_T[tk])}

rec = json.load(open("${REPO}/pipeline/look/bench/b1332_men_hands_necks/b1332_men_hands_necks_film_pair.record.json"))
vince_sal_rough = {}
for nm in ["vince_R_hand", "vince_L_hand", "sal_R_hand", "sal_L_hand"]:
    x0, y0, x1, y1 = rec["boxesMeasured"][nm]["gameBox"]
    mb = [round(float(v), 1) for v in v1_rb[y0:y1, x0:x1].mean(axis=(0,1))]
    mc = [round(float(v), 1) for v in v1_rc[y0:y1, x0:x1].mean(axis=(0,1))]
    mx = float(np.abs(v1_rc[y0:y1, x0:x1] - v1_rb[y0:y1, x0:x1]).max())
    vince_sal_rough[nm] = {"box": [x0, y0, x1, y1], "base": mb, "chg": mc, "max_px_diff": mx}

film_diff_px = int((np.abs(v1_fc - v1_fb).max(axis=2) > 0).sum())
rough_diff_px = int((np.abs(v1_rc - v1_rb).max(axis=2) > 0).sum())
res = {
    "donnie_film": donnie_film,
    "vince_sal_rough": vince_sal_rough,
    "film_bare_neck": {
        "base": [round(float(v), 1) for v in v1_fb[315:328, 1090:1126].mean(axis=(0,1))],
        "chg":  [round(float(v), 1) for v in v1_fc[315:328, 1090:1126].mean(axis=(0,1))],
    },
    "film_diff_px": film_diff_px,
    "rough_diff_px": rough_diff_px,
}
open("${OUT}/b7744_measure.json", "w").write(json.dumps(res, indent=2))
print("B7744_JSON:" + json.dumps(res, indent=2))
`;
  console.log(execFileSync("python3", ["-c", pyMeas], { encoding: "utf8" }).trim());
  console.log(`B7744 DONE elapsed=${sec()}s memLeast=${memLeast}MB rootLeast=${rootLeast}MB shmLeast=${shmLeast}MB`);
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
