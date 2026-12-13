// B7675: ONE runner, one process at a time, on scratch branch off 07307998:
//   1. Draw film as-is stills (v1_film_base, over_film_base) before editing lights.ts
//   2. Apply the 3 edits in src/world/lights.ts l.1641-1653 (keeping bsDonnieNeck)
//   3. Draw rough + film changed stills (v1_rough_chg, over_rough_chg, v1_film_chg, over_film_chg)
//   4. Measure 4 Donnie hand triples (YOUR boxes) + 5 other boxes (0.0/255) on rough & film
//      STOP (FOUND NOT MENDED) if any triple leaves V1 +-10 band or any other box moves > 0.0
//   5. Update ONLY the 4 Donnie hand triples in tests/world.body.skin.test.ts:30-31,39-40
//      and pipeline/look/bench/b1332_men_hands_necks/b1332_men_hands_necks_film_pair.record.json
//   6. Rebuild pipeline/look/film-lab-record.json via `node tools/record-film-lab.mjs`
//   7. Run tests one at a time:
//        tests/world.body.skin.test.ts
//        tests/world.sal.bodymask.test.ts
//        tests/world.hand.skin.seat.test.ts
//   8. Build Item 6 sheet (drawn size + 3x, rough above / film below, as-is left / changed right)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { createServer } from "vite";
import { launch } from "/dev/shm/work_bfa3d3fa/tools/lib/browser.mjs";

const REPO = "/dev/shm/work_bfa3d3fa";
const OUT = "/dev/shm/b7675_out";
mkdirSync(OUT, { recursive: true });

const t0 = Date.now();
const sec = () => ((Date.now() - t0) / 1000).toFixed(2);
const BOUND_MS = 600_000;

const readMemAvailMB = () => {
  const txt = readFileSync("/proc/meminfo", "utf8");
  const m = txt.match(/^MemAvailable:\s+(\d+)\s+kB$/m);
  return m ? Math.floor(Number(m[1]) / 1024) : -1;
};
const readRootFreeMB = () => {
  const out = execFileSync("df", ["-m", "/"], { encoding: "utf8" }).trim().split("\n");
  return Number(out[1].trim().split(/\s+/)[3]);
};
const readShmFreeMB = () => {
  const out = execFileSync("df", ["-m", "/dev/shm"], { encoding: "utf8" }).trim().split("\n");
  return Number(out[1].trim().split(/\s+/)[3]);
};

let memLeast = readMemAvailMB();
let rootLeast = readRootFreeMB();
let shmLeast = readShmFreeMB();
const checkFloors = (isFilm) => {
  const m = readMemAvailMB();
  const r = readRootFreeMB();
  const s = readShmFreeMB();
  if (m >= 0 && m < memLeast) memLeast = m;
  if (r >= 0 && r < rootLeast) rootLeast = r;
  if (s >= 0 && s < shmLeast) shmLeast = s;
  const memFloor = isFilm ? 3000 : 1600;
  if (m >= 0 && m < memFloor) throw new Error(`FLOOR_MEM ${m}MB < ${memFloor}MB`);
  if (r >= 0 && r < 1000) throw new Error(`FLOOR_ROOT ${r}MB < 1000MB`);
  if (Date.now() - t0 >= BOUND_MS) throw new Error(`TIME_BOUND ${sec()}s`);
  return { m, r, s };
};

async function drawBatch(shots, label) {
  const isFilmBatch = shots.some((s) => s.tier === "film");
  checkFloors(isFilmBatch);
  const server = await createServer({
    root: REPO,
    cacheDir: `${OUT}/vite_${label}`,
    logLevel: "warn",
    server: { port: 5199, strictPort: true, host: "127.0.0.1", fs: { allow: [REPO, "/home/user/workspace/VR-Poker"] } },
  });
  await server.listen();
  const { browser, context: initContext, close } = await launch({ width: 1920, height: 1080 });
  await initContext.close();
  try {
    for (const shot of shots) {
      checkFloors(shot.tier === "film");
      const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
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
      await page.goto(`http://127.0.0.1:5199/?${q}`, { waitUntil: "load", timeout: 120000 });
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
      const { m, r, s } = checkFloors(shot.tier === "film");
      console.log(
        `SHOT[${shot.name}] tier=${shot.tier} tick=${afterTick} dt=${((Date.now() - tShot) / 1000).toFixed(2)}s elapsed=${sec()}s bytes=${png.length} mem=${m}MB root=${r}MB shm=${s}MB`,
      );
      await ctx.close();
    }
  } finally {
    await close().catch(() => {});
    await server.close().catch(() => {});
  }
}

const CAM_OVER = { place: [0.17, 0.93, 0.12], aim: [0.385, 0.785, 0.01], fov: 50 };
const shotV1 = (name, tier) => ({
  name,
  tier,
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
const shotOver = (name, tier) => ({
  name,
  tier,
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

function applyLightsEdit() {
  const p = `${REPO}/src/world/lights.ts`;
  let src = readFileSync(p, "utf8");
  const oldBlock = [
    "            const upExpr =",
    '              entry.man === "donnie"',
    '                ? "float bsUp = smoothstep(0.24, 0.04, vBodySkinWorldPos.z) * bsNearFelt;"',
    '                : "float bsUp = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt;";',
    '            const bounceSide = entry.man === "donnie" ? " * (1.0 - bsUp)" : "";',
  ].join("\n");
  const newBlock = [
    '            const upExpr = "float bsUp = smoothstep(0.32, 0.72, vBodySkinWorldNY) * bsNearFelt;";',
    '            const bounceSide = "";',
  ].join("\n");
  const oldLift =
    "                ? `\\n    float bsDonnieL = (1.0 - bsUp) * bsNearFelt * bsSkinMask;\\n    vec3 bsDonnieLScale = mix(vec3(1.0), vec3(2.08, 1.26, 1.58), bsDonnieL);\\n    reflectedLight.directDiffuse *= bsDonnieLScale;\\n    reflectedLight.indirectDiffuse *= bsDonnieLScale;\\n    float bsDonnieNeck = smoothstep(1.02, 1.10, vBodySkinWorldPos.y) * bsShadow * bsSkinMask;\\n    reflectedLight.indirectDiffuse += diffuseColor.rgb * (uBodySkinLamp * ${DONNIE_NECK_FILL_STRENGTH.toFixed(3)}) * bsDonnieNeck;`";
  const newLift =
    "                ? `\\n    float bsDonnieNeck = smoothstep(1.02, 1.10, vBodySkinWorldPos.y) * bsShadow * bsSkinMask;\\n    reflectedLight.indirectDiffuse += diffuseColor.rgb * (uBodySkinLamp * ${DONNIE_NECK_FILL_STRENGTH.toFixed(3)}) * bsDonnieNeck;`";
  if (src.split(oldBlock).length - 1 !== 1) throw new Error("LIGHTS_EDIT_MISS_UP_BOUNCE");
  if (src.split(oldLift).length - 1 !== 1) throw new Error("LIGHTS_EDIT_MISS_DONNIE_LIFT");
  src = src.replace(oldBlock, newBlock).replace(oldLift, newLift);
  writeFileSync(p, src, "utf8");
  console.log(`EDITED src/world/lights.ts l.1641-1653 at ${sec()}s`);
}

function runCmd(cmd, args, label) {
  const t = Date.now();
  const r = spawnSync(cmd, args, { cwd: REPO, stdio: "inherit", env: process.env });
  const dt = ((Date.now() - t) / 1000).toFixed(2);
  console.log(`CMD[${label}] exit=${r.status} dt=${dt}s elapsed=${sec()}s`);
  return r.status ?? 1;
}

try {
  // Pre-launch gate (B7680): all 15 approved pictures must be present in scratch references/approved
  // and match MANIFEST.sha256 before Vite or Chromium launches, or exit NOT STARTED.
  const manDir = `${REPO}/references/approved`;
  const manCheck = spawnSync("sha256sum", ["-c", "MANIFEST.sha256"], { cwd: manDir, encoding: "utf8" });
  const okCount = (manCheck.stdout || "").split("\n").filter((l) => l.endsWith(": OK")).length;
  if (manCheck.status !== 0 || okCount !== 15) {
    console.log(`NOT STARTED: scratch references/approved gate failed (okCount=${okCount}, status=${manCheck.status})`);
    process.exit(10);
  }
  const startMem = readMemAvailMB();
  if (startMem < 5600) {
    console.log(`NOT STARTED: MemAvailable ${startMem}MB < 5600MB gate`);
    process.exit(10);
  }
  console.log(`B7675 START gate=15_OK mem=${startMem}MB root=${rootLeast}MB shm=${shmLeast}MB`);

  // Step 1: Film as-is stills (rough as-is already kept at /dev/shm/b7623_out/{v1_base,over_base}.png)
  await drawBatch([shotV1("v1_film_base", "film"), shotOver("over_film_base", "film")], "film_base");

  // Gate (ii) (B7682): new v1_film_base.png must equal kept v1_film_base_kept.png px for px, or stop Outcome D.
  const pxCheck = execFileSync(
    "python3",
    [
      "-c",
      `import numpy as np
from PIL import Image
a = np.array(Image.open("/dev/shm/b7675_out/v1_film_base.png").convert("RGB"), dtype=np.int16)
b = np.array(Image.open("/dev/shm/b7675_out/v1_film_base_kept.png").convert("RGB"), dtype=np.int16)
d = np.abs(a - b)
diff_px = int((d.max(axis=2) > 0).sum())
max_diff = int(d.max())
print(f"PX_GATE diff_px={diff_px} max_diff={max_diff}")
if diff_px > 0:
    raise SystemExit(2)
`,
    ],
    { encoding: "utf8" },
  );
  console.log(pxCheck.trim());

  // Step 2: Apply exact 3 edits in src/world/lights.ts l.1641-1653
  applyLightsEdit();

  // Step 3: Draw rough + film changed stills
  await drawBatch(
    [
      shotV1("v1_rough_chg", "rough"),
      shotOver("over_rough_chg", "rough"),
      shotV1("v1_film_chg", "film"),
      shotOver("over_film_chg", "film"),
    ],
    "changed",
  );

  // Step 4: Measure all 4 triples + 5 other boxes on rough & film
  const pyMeasure = `
import json
import numpy as np
from PIL import Image

def s2l(c):
    x = c / 255.0
    return np.where(x <= 0.04045, x / 12.92, ((x + 0.055) / 1.055) ** 2.4)

def box_stats(img, box):
    x0, y0, x1, y1 = box
    crop = img[y0:y1, x0:x1]
    mean = crop.mean(axis=(0, 1))
    lin_px = s2l(crop).mean(axis=(0, 1))
    return {"rgb": [round(float(v), 2) for v in mean], "lin_px": [round(float(v), 5) for v in lin_px]}

def skin_cut(im_base, im_chg, search_box):
    x0, y0, x1, y1 = search_box
    cb = im_base[y0:y1, x0:x1]
    cc = im_chg[y0:y1, x0:x1]
    mask = (cb[:, :, 0] > 95) & ((cb[:, :, 0] - cb[:, :, 1]) > 20) & ((cb[:, :, 0] - cb[:, :, 2]) > 25)
    return {
        "n": int(mask.sum()),
        "base": [round(float(v), 1) for v in cb[mask].mean(axis=0)],
        "chg": [round(float(v), 1) for v in cc[mask].mean(axis=0)],
        "chg_exact": [round(float(v), 2) for v in cc[mask].mean(axis=0)],
    }

v1_rb = np.array(Image.open("/dev/shm/b7623_out/v1_base.png").convert("RGB"), dtype=np.float32)
v1_rc = np.array(Image.open("/dev/shm/b7675_out/v1_rough_chg.png").convert("RGB"), dtype=np.float32)
v1_fb = np.array(Image.open("/dev/shm/b7675_out/v1_film_base.png").convert("RGB"), dtype=np.float32)
v1_fc = np.array(Image.open("/dev/shm/b7675_out/v1_film_chg.png").convert("RGB"), dtype=np.float32)

ov_rb = np.array(Image.open("/dev/shm/b7623_out/over_base.png").convert("RGB"), dtype=np.float32)
ov_rc = np.array(Image.open("/dev/shm/b7675_out/over_rough_chg.png").convert("RGB"), dtype=np.float32)
ov_fb = np.array(Image.open("/dev/shm/b7675_out/over_film_base.png").convert("RGB"), dtype=np.float32)
ov_fc = np.array(Image.open("/dev/shm/b7675_out/over_film_chg.png").convert("RGB"), dtype=np.float32)

V1_T = {"donnie_R_hand": [152.0, 97.4, 78.1], "donnie_L_hand": [185.0, 115.1, 91.9]}
rough_R = skin_cut(v1_rb, v1_rc, [820, 430, 895, 480])
rough_L = skin_cut(v1_rb, v1_rc, [895, 465, 970, 520])
film_R  = skin_cut(v1_fb, v1_fc, [820, 430, 895, 480])
film_L  = skin_cut(v1_fb, v1_fc, [895, 465, 970, 520])

rec = json.load(open("/dev/shm/work_bfa3d3fa/pipeline/look/bench/b1332_men_hands_necks/b1332_men_hands_necks_film_pair.record.json"))
other_names = ["vince_R_hand", "vince_L_hand", "sal_R_hand", "sal_L_hand", "donnie_neck"]
other_diffs = {}
for name in other_names:
    x0, y0, x1, y1 = rec["boxesMeasured"][name]["gameBox"]
    other_diffs[name] = {
        "rough_max": float(np.abs(v1_rc[y0:y1, x0:x1] - v1_rb[y0:y1, x0:x1]).max()),
        "film_max":  float(np.abs(v1_fc[y0:y1, x0:x1] - v1_fb[y0:y1, x0:x1]).max()),
    }

def lr(img):
    R = box_stats(img, [1080, 300, 1380, 560])
    L = box_stats(img, [2360, 330, 2600, 450])
    return {"R": R, "L": L, "L_over_R_lin_px": [round(L["lin_px"][i] / R["lin_px"][i], 4) for i in range(3)]}

def check_band(vals, tgt):
    deltas = [round(vals[i] - tgt[i], 2) for i in range(3)]
    return {"deltas": deltas, "maxAbs": round(max(abs(d) for d in deltas), 2), "ok": all(abs(d) <= 10.0 for d in deltas)}

res = {
    "triples": {
        "rough_donnie_R_hand": {**rough_R, **check_band(rough_R["chg"], V1_T["donnie_R_hand"])},
        "rough_donnie_L_hand": {**rough_L, **check_band(rough_L["chg"], V1_T["donnie_L_hand"])},
        "film_donnie_R_hand":  {**film_R,  **check_band(film_R["chg"],  V1_T["donnie_R_hand"])},
        "film_donnie_L_hand":  {**film_L,  **check_band(film_L["chg"],  V1_T["donnie_L_hand"])},
    },
    "other_5_boxes": other_diffs,
    "over": {
        "rough_base": lr(ov_rb),
        "rough_chg":  lr(ov_rc),
        "film_base":  lr(ov_fb),
        "film_chg":   lr(ov_fc),
    },
}
open("/dev/shm/b7675_out/measure.json", "w").write(json.dumps(res, indent=2))
print("MEASURE_JSON:" + json.dumps(res, indent=2))
`;
  const pyOut = execFileSync("python3", ["-c", pyMeasure], { encoding: "utf8" });
  console.log(pyOut);
  const meas = JSON.parse(readFileSync(`${OUT}/measure.json`, "utf8"));

  // Gate 1: all 4 triples inside V1 +-10 band
  for (const [k, v] of Object.entries(meas.triples)) {
    if (!v.ok) {
      console.log(`STOP OUTCOME_B_TRIPLE_OUT_OF_BAND ${k} chg=${JSON.stringify(v.chg)} maxAbs=${v.maxAbs}`);
      process.exit(11);
    }
  }
  // Gate 2: all 5 other boxes at 0.0 on rough and film
  for (const [k, v] of Object.entries(meas.other_5_boxes)) {
    if (v.rough_max > 0 || v.film_max > 0) {
      console.log(`STOP OUTCOME_C_OTHER_BOX_MOVED ${k} rough=${v.rough_max} film=${v.film_max}`);
      process.exit(12);
    }
  }

  // Step 5: Write ONLY the 4 measured triples into tests/world.body.skin.test.ts:30-31,39-40 and b1332 record
  {
    const testPath = `${REPO}/tests/world.body.skin.test.ts`;
    let tSrc = readFileSync(testPath, "utf8");
    const rR = meas.triples.rough_donnie_R_hand.chg;
    const rL = meas.triples.rough_donnie_L_hand.chg;
    const fR = meas.triples.film_donnie_R_hand.chg;
    const fL = meas.triples.film_donnie_L_hand.chg;
    const reps = [
      ["    donnie_R_hand: [154.2, 101.2, 73.9],", `    donnie_R_hand: [${rR[0].toFixed(1)}, ${rR[1].toFixed(1)}, ${rR[2].toFixed(1)}],`],
      ["    donnie_L_hand: [178.7, 116.9, 92.5],", `    donnie_L_hand: [${rL[0].toFixed(1)}, ${rL[1].toFixed(1)}, ${rL[2].toFixed(1)}],`],
      ["    donnie_R_hand: [155.9, 103.6, 73.9],", `    donnie_R_hand: [${fR[0].toFixed(1)}, ${fR[1].toFixed(1)}, ${fR[2].toFixed(1)}],`],
      ["    donnie_L_hand: [176.4, 111.5, 84.8],", `    donnie_L_hand: [${fL[0].toFixed(1)}, ${fL[1].toFixed(1)}, ${fL[2].toFixed(1)}],`],
    ];
    for (const [o, n] of reps) {
      if (tSrc.split(o).length - 1 !== 1) throw new Error(`TEST_EDIT_MISS ${o}`);
      tSrc = tSrc.replace(o, n);
    }
    writeFileSync(testPath, tSrc, "utf8");

    const recPath = `${REPO}/pipeline/look/bench/b1332_men_hands_necks/b1332_men_hands_necks_film_pair.record.json`;
    const rec = JSON.parse(readFileSync(recPath, "utf8"));
    for (const [key, rT, fT] of [
      ["donnie_R_hand", meas.triples.rough_donnie_R_hand, meas.triples.film_donnie_R_hand],
      ["donnie_L_hand", meas.triples.rough_donnie_L_hand, meas.triples.film_donnie_L_hand],
    ]) {
      rec.boxesMeasured[key].rough = rT.chg;
      rec.boxesMeasured[key].film = fT.chg;
      rec.boxesMeasured[key].roughDelta = rT.deltas;
      rec.boxesMeasured[key].filmDelta = fT.deltas;
      rec.boxesMeasured[key].maxAbs = Math.max(rT.maxAbs, fT.maxAbs);
    }
    writeFileSync(recPath, JSON.stringify(rec, null, 2) + "\n", "utf8");
    console.log(`UPDATED 4 written triples at ${sec()}s`);
  }

  // Step 6: Rebuild pipeline/look/film-lab-record.json
  checkFloors(true);
  const rcRec = runCmd("node", ["tools/record-film-lab.mjs"], "record-film-lab");
  if (rcRec !== 0) {
    console.log(`STOP OUTCOME_C_RECORD_FAIL rc=${rcRec}`);
    process.exit(13);
  }

  // Step 7: Run the 3 test files one at a time
  for (const tf of [
    "tests/world.body.skin.test.ts",
    "tests/world.sal.bodymask.test.ts",
    "tests/world.hand.skin.seat.test.ts",
  ]) {
    checkFloors(false);
    const rcT = runCmd("npx", ["vitest", "run", tf], tf);
    if (rcT !== 0) {
      console.log(`STOP OUTCOME_C_TEST_RED ${tf} rc=${rcT}`);
      process.exit(13);
    }
  }

  console.log(`B7675 OUTCOME_A elapsed=${sec()}s memLeast=${memLeast}MB rootLeast=${rootLeast}MB shmLeast=${shmLeast}MB`);
  process.exit(0);
} catch (e) {
  console.log(`B7675 ERROR_OUTCOME_D elapsed=${sec()}s msg=${String(e?.message || e)}`);
  process.exit(2);
}
