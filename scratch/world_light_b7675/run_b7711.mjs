// B7711 Item 6: ONE start of 4 rough stills with KHR_materials_sheen.sheenColorFactor = [0,0,0]
// on donnie_painted ALONE (donnie_cloth_satin_cream & donnie_clay_standin_head kept intact),
// in /tmp/donnie-body.rough.painted_nosheen.glb (removed in finally).
// Draws: v1_rough_base_nosheen, over_rough_base_nosheen (07307998);
//        v1_rough_chg_nosheen, over_rough_chg_nosheen (two-part blue 1.75).
// Gates: 15-file MANIFEST, Gate (i) >= 5600 MB, 3000 MB floor before ctx.close(), 600 s bound.
// Restores src/world/lights.ts to 07307998 and removes scratch GLB in finally.

import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { createServer } from "/dev/shm/work_bfa3d3fa/node_modules/vite/dist/node/index.js";
import { launch } from "/dev/shm/work_bfa3d3fa/tools/lib/browser.mjs";

const REPO = "/dev/shm/work_bfa3d3fa";
const OUT = "/dev/shm/b7711_out";
const TMP_GLB = "/tmp/donnie-body.rough.painted_nosheen.glb";
mkdirSync(OUT, { recursive: true });

const t0 = Date.now();
const BOUND_MS = 595000;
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
assert changed == 1, f"Expected 1 donnie_painted material, got {changed}"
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
const shotV1 = (name) => ({
  name,
  w: 1280,
  h: 720,
  preset: "hand.before-draw",
  seed: 1987,
  tick: 33,
  autoplay: false,
  cam: null,
  view: "room.v1",
  captionsOff: false,
});
const shotOver = (name) => ({
  name,
  w: 2720,
  h: 1530,
  preset: "night.first",
  seed: 1987,
  tick: 38936,
  autoplay: true,
  cam: CAM_OVER,
  view: "eyes",
  captionsOff: true,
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

function applyTwoPartEdit() {
  let src = origLights;
  const oldGrade = [
    "            const donnieCompExpr = isDonniePainted",
    "              ? `vec3 bsGrade = vec3(${gr.toFixed(4)}, ${gg.toFixed(4)}, ${gb.toFixed(4)}) * mix(vec3(1.16, 1.02, 1.02), vec3(${spec.roughComp[0].toFixed(4)}, ${spec.roughComp[1].toFixed(4)}, ${spec.roughComp[2].toFixed(4)}), smoothstep(0.94, 1.02, vBodySkinWorldPos.y));`",
    "              : `vec3 bsGrade = vec3(${gr.toFixed(4)}, ${gg.toFixed(4)}, ${gb.toFixed(4)});`;",
  ].join("\n");
  const newGrade = [
    "            const donnieCompExpr = isDonniePainted",
    "              ? `vec3 bsGrade = vec3(${gr.toFixed(4)}, ${gg.toFixed(4)}, ${gb.toFixed(4)}) * mix(vec3(1.16, 1.02, 1.02), vec3(${spec.roughComp[0].toFixed(4)}, ${spec.roughComp[1].toFixed(4)}, ${spec.roughComp[2].toFixed(4)}), smoothstep(0.94, 1.02, vBodySkinWorldPos.y));`",
    '              : entry.man === "donnie"',
    "                ? `vec3 bsGrade = vec3(${gr.toFixed(4)}, ${gg.toFixed(4)}, ${gb.toFixed(4)}) * mix(vec3(1.16, 1.10, 1.75), vec3(1.0), smoothstep(0.94, 1.02, vBodySkinWorldPos.y));`",
    "                : `vec3 bsGrade = vec3(${gr.toFixed(4)}, ${gg.toFixed(4)}, ${gb.toFixed(4)});`;",
  ].join("\n");
  if (!src.includes(oldGrade)) throw new Error("oldGrade not found");
  src = src.replace(oldGrade, newGrade);

  const oldBlock = [
    "            const upExpr =",
    '              entry.man === "donnie"',
    '                ? "smoothstep(-0.35, 0.45, vBodySkinWorldNY) * bsNearFelt"',
    '                : "smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt";',
    "            const bounceSide =",
    '              entry.man === "donnie"',
    '                ? " * mix(0.20, 1.0, smoothstep(-0.08, 0.10, vBodySkinWorldPos.z))"',
    '                : "";',
    "            const donnieHands = entry.man === \"donnie\" ? [",
    '              "  float bsDonnieL = (1.0 - smoothstep(-0.08, 0.10, vBodySkinWorldPos.z)) * smoothstep(-0.65, 0.45, vBodySkinWorldNY) * bsNearFelt;",',
    '              "  reflectedLight.directDiffuse += diffuseColor.rgb * vec3(1.0, 0.62, 0.40) * (bsDonnieL * 0.62);",',
    '              "  float bsDonnieNeck = smoothstep(0.96, 1.04, vBodySkinWorldPos.y) * smoothstep(-0.55, 0.25, vBodySkinWorldNY);",',
    '              "  reflectedLight.directDiffuse += diffuseColor.rgb * vec3(1.0, 0.76, 0.56) * (bsDonnieNeck * 0.16);",',
    "            ] : [];",
  ].join("\n");
  const newBlock = [
    '            const upExpr = "smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt";',
    '            const bounceSide = "";',
    "            const donnieHands = entry.man === \"donnie\" ? [",
    '              "  float bsDonnieNeck = smoothstep(0.96, 1.04, vBodySkinWorldPos.y) * smoothstep(-0.55, 0.25, vBodySkinWorldNY);",',
    '              "  reflectedLight.directDiffuse += diffuseColor.rgb * vec3(1.0, 0.76, 0.56) * (bsDonnieNeck * 0.16);",',
    "            ] : [];",
  ].join("\n");
  if (!src.includes(oldBlock)) throw new Error("oldBlock not found");
  src = src.replace(oldBlock, newBlock);
  writeFileSync(lightsPath, src, "utf8");
  console.log(`EDITED src/world/lights.ts l.1638-1653 at ${sec()}s`);
}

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
  console.log(`B7711 START gate=15_OK mem=${startMem}MB root=${rootMB}MB shm=${shmMB}MB`);

  makePaintedNoSheenCopy();
  const glbBuf = readFileSync(TMP_GLB);

  // Batch 1: as-is 07307998 with donnie_painted sheen=0 alone
  await drawBatch([shotV1("v1_rough_base_nosheen"), shotOver("over_rough_base_nosheen")], "b7711_base", glbBuf, 5195);

  // Batch 2: two-part blue 1.75 with donnie_painted sheen=0 alone
  applyTwoPartEdit();
  edited = true;
  await drawBatch([shotV1("v1_rough_chg_nosheen"), shotOver("over_rough_chg_nosheen")], "b7711_chg", glbBuf, 5196);

  // Measure everything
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

v1_rb_sh  = np.array(Image.open("/dev/shm/b7623_out/v1_base.png").convert("RGB"), dtype=np.float32)
v1_rc_sh  = np.array(Image.open("/dev/shm/b7703_out/v1_rough_chg.png").convert("RGB"), dtype=np.float32)
v1_rb_no  = np.array(Image.open("${OUT}/v1_rough_base_nosheen.png").convert("RGB"), dtype=np.float32)
v1_rc_no  = np.array(Image.open("${OUT}/v1_rough_chg_nosheen.png").convert("RGB"), dtype=np.float32)

ov_rb_sh  = np.array(Image.open("/dev/shm/b7623_out/over_base.png").convert("RGB"), dtype=np.float32)
ov_rc_sh  = np.array(Image.open("/dev/shm/b7703_out/over_rough_chg.png").convert("RGB"), dtype=np.float32)
ov_rb_no  = np.array(Image.open("${OUT}/over_rough_base_nosheen.png").convert("RGB"), dtype=np.float32)
ov_rc_no  = np.array(Image.open("${OUT}/over_rough_chg_nosheen.png").convert("RGB"), dtype=np.float32)

V1_T = {"R": [152.0, 97.4, 78.1], "L": [185.0, 115.1, 91.9]}
R_v1_box = [820, 430, 895, 480]
L_v1_box = [895, 465, 970, 520]
R_ov_box = [1080, 300, 1380, 560]
L_ov_box = [2360, 330, 2600, 450]

# Use v1_rb_sh mask (same as B7695/B7703)
rows = {}
for k, im, box, tk in [
    ("seat_rough_R_base_nosheen", v1_rb_no, R_v1_box, "R"),
    ("seat_rough_L_base_nosheen", v1_rb_no, L_v1_box, "L"),
    ("seat_rough_R_chg_nosheen",  v1_rc_no, R_v1_box, "R"),
    ("seat_rough_L_chg_nosheen",  v1_rc_no, L_v1_box, "L"),
]:
    sc = skin_cut(v1_rb_sh, im, box)
    rows[k] = {**sc, **check_band(sc["rgb"], V1_T[tk])}

# 5 other boxes (chg_nosheen vs base_nosheen)
rec = json.load(open("/dev/shm/work_bfa3d3fa/pipeline/look/bench/b1332_men_hands_necks/b1332_men_hands_necks_film_pair.record.json"))
other5 = {}
for nm in ["vince_R_hand", "vince_L_hand", "sal_R_hand", "sal_L_hand", "donnie_neck"]:
    x0, y0, x1, y1 = rec["boxesMeasured"][nm]["gameBox"]
    other5[nm] = float(np.abs(v1_rc_no[y0:y1, x0:x1] - v1_rb_no[y0:y1, x0:x1]).max())

def ov_pair(im):
    R, L = box_stats(im, R_ov_box), box_stats(im, L_ov_box)
    return {"R": R, "L": L, "L_over_R": [round(L["lin_px"][i] / R["lin_px"][i], 4) for i in range(3)]}

# Check over_rough_base_nosheen vs over_base on sleeve region (y < 200) to confirm satin sleeve did NOT move!
d_ov_sh = np.abs(ov_rb_sh - ov_rb_no).max(axis=2)
sleeve_top_diff = int((d_ov_sh[:200, :] > 0).sum())

res = {
    "seat_rows": rows,
    "other5_chg_vs_base_nosheen": other5,
    "over": {
        "base_nosheen": ov_pair(ov_rb_no),
        "chg_nosheen": ov_pair(ov_rc_no),
    },
    "outside_diffs": {
        "seat_chg_vs_base_nosheen": out_diff(v1_rb_no, v1_rc_no, [R_v1_box, L_v1_box]),
        "over_chg_vs_base_nosheen": out_diff(ov_rb_no, ov_rc_no, [R_ov_box, L_ov_box]),
        "over_base_nosheen_vs_sheen": out_diff(ov_rb_sh, ov_rb_no, [R_ov_box, L_ov_box]),
        "over_base_nosheen_vs_sheen_top200_px": sleeve_top_diff,
    },
}
open("${OUT}/b7711_measure.json", "w").write(json.dumps(res, indent=2))
print("B7711_JSON:" + json.dumps(res, indent=2))
`;
  console.log(execFileSync("python3", ["-c", pyMeas], { encoding: "utf8" }).trim());
  console.log(`B7711 DONE elapsed=${sec()}s memLeast=${memLeast}MB rootLeast=${rootLeast}MB shmLeast=${shmLeast}MB`);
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
