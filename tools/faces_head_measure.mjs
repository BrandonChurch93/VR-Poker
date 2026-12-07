#!/usr/bin/env node
/**
 * B973 (4)(a): One-command head sheet measurer for Sal, Vince, and Donnie (film + rough).
 *
 * Usage:
 *   node tools/faces_head_measure.mjs --man Sal|Vince|Donnie \
 *     [--film path/to/head.film.glb] [--rough path/to/head.rough.glb] \
 *     [--tiers film,rough] [--out /tmp/faces_head_measure] [--geom-only]
 *
 * Measures on any supplied head file(s) without modifying the repo:
 *   1. Direct GLB morph geometry (rest, smile, laugh peak, blink, scowl):
 *      target count, lids open %, rest/pose lid gap (mm), mouth width (mm) & delta,
 *      corner/cheek/brow displacement (mm).
 *   2. Rendered pixel sheet metrics (front & seat, film & rough via page.route):
 *      open/IOD (vs F1/F2/F3 +/-25% band), visible iris share %, D_iris/IOD,
 *      mouth width / IOD, catchlight peak luma, plus JPEG q90 contact sheet.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { openPage, pngOf } from "./lib/page.mjs";

const MANIFEST_PATH = resolve("public/audio/manifest.json");
let _manifestCache = null;

/**
 * B2714 (2): Read a spoken line's length in 60 Hz ticks from the sound list
 * (public/audio/manifest.json) instead of hardcoding 240 ticks.
 */
export function lineLengthTicks(lineId) {
  if (!_manifestCache) {
    _manifestCache = JSON.parse(readFileSync(MANIFEST_PATH, "utf8"));
  }
  const entry = _manifestCache.items?.[lineId];
  const sec = entry?.pieces?.[0]?.seconds;
  if (typeof sec !== "number" || !(sec > 0)) {
    throw new Error(`Missing or invalid duration for ${lineId} in public/audio/manifest.json`);
  }
  return Math.round(sec * 60);
}

// ---- Per-man presets (synced with src/faces/live.ts) ----
const PRESETS = {
  Sal: {
    smile: { mouthSmileLeft: 0.68, mouthSmileRight: 0.68, cheekSquintLeft: 0.35, cheekSquintRight: 0.35, eyeSquintLeft: 0.10, eyeSquintRight: 0.10, browOuterUpLeft: 0.12, browOuterUpRight: 0.12, browInnerUp: 0.08 },
    laugh: { mouthSmileLeft: 0.78, mouthSmileRight: 0.78, jawOpen: 0.45, browDownLeft: 0.35, browDownRight: 0.35, mouthLowerDownLeft: 0.16, mouthLowerDownRight: 0.16, noseSneerLeft: 0.14, noseSneerRight: 0.14, mouthUpperUpLeft: 0.12, mouthUpperUpRight: 0.12 },
    blink: { eyeBlinkLeft: 1.0, eyeBlinkRight: 1.0 },
    scowl: { browDownLeft: 0.78, browDownRight: 0.78, eyeSquintLeft: 0.32, eyeSquintRight: 0.32, noseSneerLeft: 0.06, noseSneerRight: 0.06, mouthFrownLeft: 0.72, mouthFrownRight: 0.72, mouthPressLeft: 0.25, mouthPressRight: 0.25 },
  },
  Vince: {
    smile: { mouthSmileLeft: 0.65, mouthSmileRight: 0.65, cheekSquintLeft: 0.42, cheekSquintRight: 0.42, eyeSquintLeft: 0.20, eyeSquintRight: 0.20, browOuterUpLeft: 0.10, browOuterUpRight: 0.10, browInnerUp: 0.08 },
    laugh: { mouthSmileLeft: 0.68, mouthSmileRight: 0.68, browDownLeft: 0.78, browDownRight: 0.78, cheekSquintLeft: 0.50, cheekSquintRight: 0.50, jawOpen: 0.36, eyeSquintLeft: 0.34, eyeSquintRight: 0.34, mouthLowerDownLeft: 0.20, mouthLowerDownRight: 0.20, mouthUpperUpLeft: 0.16, mouthUpperUpRight: 0.16, eyeBlinkLeft: 0.15, eyeBlinkRight: 0.15, noseSneerLeft: 0.11, noseSneerRight: 0.11 },
    blink: { eyeBlinkLeft: 1.0, eyeBlinkRight: 1.0 },
    scowl: { browDownLeft: 0.85, browDownRight: 0.85, eyeSquintLeft: 0.35, eyeSquintRight: 0.35, noseSneerLeft: 0.05, noseSneerRight: 0.05, mouthFrownLeft: 0.78, mouthFrownRight: 0.78, mouthPressLeft: 0.28, mouthPressRight: 0.28 },
  },
  Donnie: {
    smile: { mouthSmileLeft: 0.74, mouthSmileRight: 0.74, cheekSquintLeft: 0.48, cheekSquintRight: 0.48 },
    laugh: { mouthSmileLeft: 1.0, mouthSmileRight: 1.0, mouthLowerDownLeft: 1.0, mouthLowerDownRight: 1.0, cheekSquintLeft: 0.75, cheekSquintRight: 0.75, jawOpen: 0.50 },
    blink: { eyeBlinkLeft: 1.0, eyeBlinkRight: 1.0 },
    scowl: { browDownLeft: 0.85, browDownRight: 0.85, eyeSquintLeft: 0.28, eyeSquintRight: 0.28, noseSneerLeft: 0.04, noseSneerRight: 0.04, mouthFrownLeft: 0.82, mouthFrownRight: 0.82, mouthPressLeft: 0.25, mouthPressRight: 0.25 },
  },
};

function readHeadMesh(filePath) {
  const buf = readFileSync(filePath);
  const jsonLen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jsonLen).toString("utf8"));
  const binOff = 28 + jsonLen;

  const readVec3 = (accIdx) => {
    const acc = gltf.accessors[accIdx];
    const count = acc.count * 3;
    const out = new Float32Array(count);
    if (acc.bufferView !== undefined) {
      const bv = gltf.bufferViews[acc.bufferView];
      const start = binOff + (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
      const stride = bv.byteStride ?? 12;
      if (stride === 12) {
        for (let i = 0; i < count; i++) out[i] = buf.readFloatLE(start + i * 4);
      } else {
        for (let v = 0; v < acc.count; v++) {
          const off = start + v * stride;
          out[v * 3] = buf.readFloatLE(off);
          out[v * 3 + 1] = buf.readFloatLE(off + 4);
          out[v * 3 + 2] = buf.readFloatLE(off + 8);
        }
      }
    }
    if (acc.sparse) {
      const sp = acc.sparse;
      const idxBv = gltf.bufferViews[sp.indices.bufferView];
      const idxStart = binOff + (idxBv.byteOffset ?? 0) + (sp.indices.byteOffset ?? 0);
      const valBv = gltf.bufferViews[sp.values.bufferView];
      const valStart = binOff + (valBv.byteOffset ?? 0) + (sp.values.byteOffset ?? 0);
      const ctype = sp.indices.componentType;
      for (let k = 0; k < sp.count; k++) {
        const idx = ctype === 5123 ? buf.readUInt16LE(idxStart + k * 2) : ctype === 5125 ? buf.readUInt32LE(idxStart + k * 4) : buf.readUInt8(idxStart + k);
        const vo = valStart + k * 12;
        out[idx * 3] = buf.readFloatLE(vo);
        out[idx * 3 + 1] = buf.readFloatLE(vo + 4);
        out[idx * 3 + 2] = buf.readFloatLE(vo + 8);
      }
    }
    return out;
  };

  let best = null;
  for (const mesh of gltf.meshes ?? []) {
    for (const prim of mesh.primitives ?? []) {
      if (prim.targets && prim.targets.length > 0) {
        const names = mesh.extras?.targetNames ?? prim.extras?.targetNames ?? [];
        const base = readVec3(prim.attributes.POSITION);
        const targets = {};
        for (let i = 0; i < names.length; i++) {
          if (prim.targets[i]?.POSITION !== undefined) targets[names[i]] = readVec3(prim.targets[i].POSITION);
        }
        if (!best || Object.keys(targets).length > Object.keys(best.targets).length || (Object.keys(targets).length === Object.keys(best.targets).length && base.length > best.base.length)) {
          best = { base, targets };
        }
      }
    }
  }
  return best;
}

function measureGlbGeometry(filePath, man) {
  const mesh = readHeadMesh(filePath);
  if (!mesh) return { file: filePath, targetCount: 0, error: "No morph targets in GLB" };
  const { base, targets } = mesh;
  const n = base.length / 3;
  const topVerts = (shape, axis, sign, k = 10, xFilter) => {
    const t = targets[shape];
    if (!t) return [];
    const arr = [];
    for (let i = 0; i < n; i++) {
      if (xFilter && !xFilter(base[i * 3])) continue;
      const v = t[i * 3 + axis] * sign;
      if (v > 1e-4) arr.push({ idx: i, val: v });
    }
    arr.sort((a, b) => b.val - a.val);
    return arr.slice(0, k).map((a) => a.idx);
  };
  const avg = (pos, idxs, axis) => idxs.reduce((s, i) => s + pos[i * 3 + axis], 0) / Math.max(1, idxs.length);

  const upperLidL = topVerts("eyeBlinkLeft", 1, -1, 12, (x) => x > 0.01);
  const lowerLidL = topVerts("eyeSquintLeft", 1, 1, 12, (x) => x > 0.01);
  const cheekL = topVerts("cheekSquintLeft", 1, 1, 15, (x) => x > 0.02);
  const browDownL = topVerts("browDownLeft", 1, -1, 15, (x) => x > 0.005);
  const cornerL = topVerts("mouthSmileLeft", 1, 1, 8, (x) => x > 0.015);
  const cornerR = topVerts("mouthSmileRight", 1, 1, 8, (x) => x < -0.015);

  const restOpenMm = upperLidL.length && lowerLidL.length ? (avg(base, upperLidL, 1) - avg(base, lowerLidL, 1)) * 1000 : null;
  const restMouthWMm = cornerL.length && cornerR.length ? (avg(base, cornerL, 0) - avg(base, cornerR, 0)) * 1000 : null;

  const evalPose = (weights) => {
    const pos = new Float32Array(base);
    for (const [k, w] of Object.entries(weights)) {
      const t = targets[k];
      if (!t || !w) continue;
      for (let i = 0; i < pos.length; i++) pos[i] += t[i] * w;
    }
    const openMm = restOpenMm !== null ? (avg(pos, upperLidL, 1) - avg(pos, lowerLidL, 1)) * 1000 : null;
    const mouthWMm = restMouthWMm !== null ? (avg(pos, cornerL, 0) - avg(pos, cornerR, 0)) * 1000 : null;
    return {
      lidOpenPct: openMm !== null && restOpenMm ? Number(((openMm / restOpenMm) * 100).toFixed(2)) : null,
      openMm: openMm !== null ? Number(openMm.toFixed(2)) : null,
      mouthWMm: mouthWMm !== null ? Number(mouthWMm.toFixed(2)) : null,
      dMouthWMm: mouthWMm !== null && restMouthWMm !== null ? Number((mouthWMm - restMouthWMm).toFixed(2)) : null,
      dCornerYMm: cornerL.length && cornerR.length ? Number((0.5 * ((avg(pos, cornerL, 1) + avg(pos, cornerR, 1)) - (avg(base, cornerL, 1) + avg(base, cornerR, 1))) * 1000).toFixed(2)) : null,
      dCheekYMm: cheekL.length ? Number(((avg(pos, cheekL, 1) - avg(base, cheekL, 1)) * 1000).toFixed(2)) : null,
      dBrowYMm: browDownL.length ? Number(((avg(base, browDownL, 1) - avg(pos, browDownL, 1)) * 1000).toFixed(2)) : null,
    };
  };

  const poses = {};
  for (const [name, weights] of Object.entries(PRESETS[man])) {
    poses[name] = evalPose(weights);
  }
  return {
    file: filePath,
    targetCount: Object.keys(targets).length,
    restOpenMm: restOpenMm !== null ? Number(restOpenMm.toFixed(2)) : null,
    restMouthWMm: restMouthWMm !== null ? Number(restMouthWMm.toFixed(2)) : null,
    poses,
  };
}

// ---- Step 1: Geometry measures ----
async function main() {
  const argv = process.argv.slice(2);
  const flag = (name, def = null) => {
    const i = argv.indexOf(`--${name}`);
    return i >= 0 && argv[i + 1] ? argv[i + 1] : def;
  };
  const hasFlag = (name) => argv.includes(`--${name}`);

  const MAN = flag("man", "Sal");
  if (!["Sal", "Vince", "Donnie"].includes(MAN)) {
    console.error(`Invalid --man "${MAN}". Expected Sal, Vince, or Donnie.`);
    process.exit(2);
  }
  const TIERS = flag("tiers", "film,rough").split(",").map((s) => s.trim()).filter(Boolean);
  const OUT = resolve(flag("out", `/tmp/faces_head_measure_${MAN.toLowerCase()}`));
  const GEOM_ONLY = hasFlag("geom-only");
  const GLB_PATHS = {
    film: resolve(flag("film", `public/assets/men/${MAN.toLowerCase()}-head.film.glb`)),
    rough: resolve(flag("rough", `public/assets/men/${MAN.toLowerCase()}-head.rough.glb`)),
  };

  mkdirSync(OUT, { recursive: true });

  // ---- Step 1: Geometry measures ----
  const summary = { man: MAN, geometry: {}, pixels: null };
  for (const tier of TIERS) {
    summary.geometry[tier] = measureGlbGeometry(GLB_PATHS[tier], MAN);
  }

  // ---- Step 2: Rendered pixel measures (front & seat, film & rough) ----
  if (!GEOM_ONLY) {
    const SEAT_EYE = [0, 1.25, 0.898];
    const CAM_CFG = {
      Sal:    { lineId: "F1.03",  sampleOffset: 124, front: { from: [0, 1.23, 0.25], aim: [0, 1.20, -0.859], fov: 26 }, seat: { from: SEAT_EYE, aim: [0, 1.20, -0.859], fov: 17 } },
      Vince:  { lineId: "D2.r04", sampleOffset: 22,  front: { from: [-0.15, 1.26, 0], aim: [-0.859, 1.23, 0], fov: 34 }, seat: { from: SEAT_EYE, aim: [-0.859, 1.23, 0], fov: 20 } },
      Donnie: { lineId: "F1.31",  sampleOffset: 60,  front: { from: [0.15, 1.26, 0], aim: [0.859, 1.23, 0], fov: 34 },  seat: { from: SEAT_EYE, aim: [0.859, 1.23, 0], fov: 20 } },
    }[MAN];
    const lineTicks = lineLengthTicks(CAM_CFG.lineId);

    for (const tier of TIERS) {
      const glbBuf = readFileSync(GLB_PATHS[tier]);
      const { page, close } = await openPage({ width: 640, height: 640, tier, seed: 1987, query: { preset: "night.open" } });
      try {
        await page.route(`**/assets/men/${MAN.toLowerCase()}-head.${tier}.glb`, async (route) => {
          await route.fulfill({ status: 200, contentType: "model/gltf-binary", body: glbBuf });
        });
        await page.reload({ waitUntil: "domcontentloaded" });
        await page.waitForFunction(() => Boolean(window.vrPoker && window.vrPoker.ready), null, { timeout: 60000 });
        await page.evaluate(() => window.vrPoker.ready);
        await page.evaluate(() => window.vrPoker.step(60));

        for (const angle of ["front", "seat"]) {
          const cam = CAM_CFG[angle];
          for (const expr of ["rest", "laugh", "smile"]) {
            const url = await page.evaluate(({ man, lineId, lineTicks: dur, sampleOffset, cam, expr }) => {
              const w = window.vrPoker.state();
              const baseTick = 1200;
              w.tick = baseTick + Math.min(sampleOffset, Math.max(1, dur - 1));
              w.talk.speaking.length = 0;
              const m = w.men[man];
              m.lineId = null; m.lastLineId = null; m.lineSince = 0; m.lineUntil = 0;
              m.action = "idle"; m.actionSince = 0; m.actionUntil = 0;
              m.temper = 0; m.tells = [];
              if (expr === "laugh") {
                const endTick = baseTick + dur;
                w.talk.speaking.push({ lineId, speaker: man, what: "cue", startTick: baseTick, endTick, cutTick: null, momentId: null });
                m.lineId = lineId; m.lastLineId = lineId; m.lineSince = baseTick; m.lineUntil = endTick;
                m.action = "laugh"; m.variant = 0; m.actionSince = baseTick; m.actionUntil = endTick;
              } else if (expr === "smile") {
                const endTick = baseTick + dur;
                m.action = "laugh"; m.variant = 0; m.actionSince = baseTick; m.actionUntil = endTick;
              }
              m.lookPoint = cam.from; m.lookFromPoint = cam.from; m.lookFromEyes = cam.from;
              m.lookFromShoulders = cam.from; m.lookFromStand = cam.from; m.lookSince = baseTick - 120;
              window.vrPoker.setCamera(cam.from, cam.aim, cam.fov);
              return window.vrPoker.still("eyes");
            }, { man: MAN, lineId: CAM_CFG.lineId, lineTicks, sampleOffset: CAM_CFG.sampleOffset, cam, expr });
            writeFileSync(`${OUT}/${MAN.toLowerCase()}_${tier}_${angle}_${expr}.png`, pngOf(url));
          }
        }
      } finally {
        await close();
      }
    }

    const pyOut = execFileSync("python3", ["tools/faces_head_measure_px.py", MAN, OUT, TIERS.join(",")], { encoding: "utf8" });
    summary.pixels = JSON.parse(pyOut);
  }

  writeFileSync(`${OUT}/${MAN.toLowerCase()}_metrics.json`, JSON.stringify(summary, null, 2));
  console.log(JSON.stringify(summary, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await main();
}
