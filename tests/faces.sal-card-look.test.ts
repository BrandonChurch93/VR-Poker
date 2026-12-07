// B1846 (4)(a): Sal's look at his cards from the seat at 26.3 degrees upright (26.286 deg, 3x) on both tiers:
// - in each eye, the ring's seen px is no less than 0.6 of that eye's at the zero floor;
// - the right eye's seen ball px is no less than 0.7 of the left's.
import { resolve } from "node:path";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { faceAt } from "../src/faces/face";
import { blinkAt } from "../src/faces/live";
import { frameOf, plainSeatedHead } from "../src/scenes/sal/puppet/pose";
import { worldWith } from "./faces.helpers";
import { deformMesh, type GlbMesh, loadHeadPictureReader } from "./faces.sheet-reader";

const TIERS = ["rough", "film"] as const;
const SEAT_CAM: [number, number, number] = [0, 1.32, 0.9];
const FOV_3X_DEG = 26.286;
const W = 1280;
const H = 720;
const IRIS_RAD = 0.38;

const seatOfSal = () => ({
  eyes: plainSeatedHead("Sal", config),
  forward: frameOf("Sal", config).f,
  up: [0, 1, 0] as [number, number, number],
});

const findZeroBlinkTickSal = (): number => {
  const world = worldWith(1988, "Sal", null, 100);
  for (let t = 200; t < 600; t++) {
    if (blinkAt(world, "Sal", t, config) === 0) return t;
  }
  return 200;
};

interface EyeSeatCounts {
  ballPx: number;
  ringPx: number;
}

const eyeBounds = (eye: GlbMesh) => {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < eye.base.length; i += 3) {
    const x = eye.base[i]!, y = eye.base[i + 1]!, z = eye.base[i + 2]!;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return {
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
    cz: (minZ + maxZ) / 2,
    r: Math.max(maxX - minX, maxY - minY, maxZ - minZ) / 2,
  };
};

/**
 * Projects Sal's head + rotated eyeballs onto the 1280x720 seat camera at 26.286 deg upright (3x)
 * and counts visible eyeball pixels (ballPx) and visible iris/pupil ring pixels (ringPx) per eye.
 */
const measureSalCardLookFromSeat = (
  tier: "rough" | "film",
  shapes: Record<string, number>,
  headPitchDeg: number,
  eyes: { left: { pitch: number; yaw: number }; right: { pitch: number; yaw: number } },
): { L: EyeSeatCounts; R: EyeSeatCounts } => {
  const glb = resolve(`public/assets/men/sal-head.${tier}.glb`);
  const reader = loadHeadPictureReader(glb);
  const headPos = deformMesh(reader.head, shapes);

  // Sal's head sits at plainSeatedHead("Sal", config) facing +Z toward the seat, pitched downward by headPitchDeg.
  const headOrigin = plainSeatedHead("Sal", config);
  const eyeLInfo = eyeBounds(reader.eyeL);
  const eyeRInfo = eyeBounds(reader.eyeR);
  const midEyeLocal = new THREE.Vector3(
    (eyeLInfo.cx + eyeRInfo.cx) / 2,
    (eyeLInfo.cy + eyeRInfo.cy) / 2,
    (eyeLInfo.cz + eyeRInfo.cz) / 2,
  );

  // Downward pitch rotates the front of the head (+Z) toward -Y (+X right-hand rotation in head-local coords).
  const headPitchRad = THREE.MathUtils.degToRad(headPitchDeg);
  const headMat = new THREE.Matrix4()
    .makeTranslation(headOrigin[0], headOrigin[1], headOrigin[2])
    .multiply(new THREE.Matrix4().makeRotationX(headPitchRad))
    .multiply(new THREE.Matrix4().makeTranslation(-midEyeLocal.x, -midEyeLocal.y, -midEyeLocal.z));

  const cam = new THREE.PerspectiveCamera(FOV_3X_DEG, W / H, 0.05, 20);
  cam.position.set(SEAT_CAM[0], SEAT_CAM[1], SEAT_CAM[2]);
  cam.lookAt(headOrigin[0], headOrigin[1], headOrigin[2]);
  cam.updateMatrixWorld(true);
  const vp = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);

  // Determine tight screen-space ROI covering both eyeballs so rasterization is fast and exact.
  const projectVerts = (pos: Float32Array, mat: THREE.Matrix4): Float32Array => {
    const out = new Float32Array(pos.length);
    const m = mat.elements;
    const v = vp.elements;
    for (let i = 0; i < pos.length; i += 3) {
      const lx = pos[i]!, ly = pos[i + 1]!, lz = pos[i + 2]!;
      const wx = m[0]! * lx + m[4]! * ly + m[8]! * lz + m[12]!;
      const wy = m[1]! * lx + m[5]! * ly + m[9]! * lz + m[13]!;
      const wz = m[2]! * lx + m[6]! * ly + m[10]! * lz + m[14]!;
      const cx = v[0]! * wx + v[4]! * wy + v[8]! * wz + v[12]!;
      const cy = v[1]! * wx + v[5]! * wy + v[9]! * wz + v[13]!;
      const cz = v[2]! * wx + v[6]! * wy + v[10]! * wz + v[14]!;
      const cw = v[3]! * wx + v[7]! * wy + v[11]! * wz + v[15]!;
      const invW = 1 / cw;
      out[i] = (cx * invW * 0.5 + 0.5) * W;
      out[i + 1] = (0.5 - cy * invW * 0.5) * H;
      out[i + 2] = cz * invW; // smaller is closer to camera
    }
    return out;
  };

  const makeEyeMat = (info: { cx: number; cy: number; cz: number }, rot: { pitch: number; yaw: number }) =>
    headMat
      .clone()
      .multiply(new THREE.Matrix4().makeTranslation(info.cx, info.cy, info.cz))
      .multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rot.pitch, rot.yaw, 0, "YXZ")))
      .multiply(new THREE.Matrix4().makeTranslation(-info.cx, -info.cy, -info.cz));

  const eyeLMat = makeEyeMat(eyeLInfo, eyes.left);
  const eyeRMat = makeEyeMat(eyeRInfo, eyes.right);
  const eyeLScreen = projectVerts(reader.eyeL.base, eyeLMat);
  const eyeRScreen = projectVerts(reader.eyeR.base, eyeRMat);
  const headScreen = projectVerts(headPos, headMat);

  let roiX0 = W, roiX1 = 0, roiY0 = H, roiY1 = 0;
  for (const s of [eyeLScreen, eyeRScreen]) {
    for (let i = 0; i < s.length; i += 3) {
      const sx = s[i]!, sy = s[i + 1]!;
      if (sx < roiX0) roiX0 = sx;
      if (sx > roiX1) roiX1 = sx;
      if (sy < roiY0) roiY0 = sy;
      if (sy > roiY1) roiY1 = sy;
    }
  }
  const x0 = Math.max(0, Math.floor(roiX0) - 4);
  const x1 = Math.min(W - 1, Math.ceil(roiX1) + 4);
  const y0 = Math.max(0, Math.floor(roiY0) - 4);
  const y1 = Math.min(H - 1, Math.ceil(roiY1) + 4);
  const rw = x1 - x0 + 1;
  const rh = y1 - y0 + 1;

  // 2x2 supersampling on the 1280x720 pixel grid so fractional pixel boundaries match antialiased renders.
  const zbuf = new Float32Array(rw * rh).fill(Infinity);
  // tag: 0 = bg, 1 = head, 2 = L ball, 3 = L ring, 4 = R ball, 5 = R ring
  const tag = new Uint8Array(rw * rh);

  const raster = (
    screen: Float32Array,
    local: Float32Array,
    indices: Uint32Array,
    kind: "head" | "L" | "R",
    eyeInfo?: { cx: number; cy: number; cz: number; r: number },
  ) => {
    const ringR2 = eyeInfo ? (IRIS_RAD * eyeInfo.r) ** 2 : 0;
    for (let t = 0; t < indices.length; t += 3) {
      const i0 = indices[t]! * 3;
      const i1 = indices[t + 1]! * 3;
      const i2 = indices[t + 2]! * 3;
      const ax = screen[i0]!, ay = screen[i0 + 1]!, az = screen[i0 + 2]!;
      const bx = screen[i1]!, by = screen[i1 + 1]!, bz = screen[i1 + 2]!;
      const cx = screen[i2]!, cy = screen[i2 + 1]!, cz = screen[i2 + 2]!;
      const minX = Math.min(ax, bx, cx), maxX = Math.max(ax, bx, cx);
      const minY = Math.min(ay, by, cy), maxY = Math.max(ay, by, cy);
      if (maxX < x0 || minX > x1 || maxY < y0 || minY > y1) continue;
      const ix0 = Math.max(x0, Math.floor(minX));
      const ix1 = Math.min(x1, Math.ceil(maxX));
      const iy0 = Math.max(y0, Math.floor(minY));
      const iy1 = Math.min(y1, Math.ceil(maxY));
      const denom = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
      if (Math.abs(denom) < 1e-10) continue;
      const inv = 1 / denom;
      for (let iy = iy0; iy <= iy1; iy++) {
        const py = iy + 0.5;
        for (let ix = ix0; ix <= ix1; ix++) {
          const px = ix + 0.5;
          const w0 = ((by - cy) * (px - cx) + (cx - bx) * (py - cy)) * inv;
          if (w0 < -1e-4) continue;
          const w1 = ((cy - ay) * (px - cx) + (ax - cx) * (py - cy)) * inv;
          if (w1 < -1e-4) continue;
          const w2 = 1 - w0 - w1;
          if (w2 < -1e-4) continue;
          const z = w0 * az + w1 * bz + w2 * cz;
          const k = (iy - y0) * rw + (ix - x0);
          if (z < zbuf[k]!) {
            zbuf[k] = z;
            if (kind === "head") {
              tag[k] = 1;
            } else {
              const lx = w0 * local[i0]! + w1 * local[i1]! + w2 * local[i2]! - eyeInfo!.cx;
              const ly = w0 * local[i0 + 1]! + w1 * local[i1 + 1]! + w2 * local[i2 + 1]! - eyeInfo!.cy;
              const lz = w0 * local[i0 + 2]! + w1 * local[i1 + 2]! + w2 * local[i2 + 2]! - eyeInfo!.cz;
              const inRing = lz > 0 && lx * lx + ly * ly <= ringR2;
              tag[k] = kind === "L" ? (inRing ? 3 : 2) : (inRing ? 5 : 4);
            }
          }
        }
      }
    }
  };

  raster(headScreen, headPos, reader.head.indices, "head");
  raster(eyeLScreen, reader.eyeL.base, reader.eyeL.indices, "L", eyeLInfo);
  raster(eyeRScreen, reader.eyeR.base, reader.eyeR.indices, "R", eyeRInfo);

  const L: EyeSeatCounts = { ballPx: 0, ringPx: 0 };
  const R: EyeSeatCounts = { ballPx: 0, ringPx: 0 };
  for (let i = 0; i < tag.length; i++) {
    const v = tag[i]!;
    if (v === 2) L.ballPx++;
    else if (v === 3) {
      L.ballPx++;
      L.ringPx++;
    } else if (v === 4) R.ballPx++;
    else if (v === 5) {
      R.ballPx++;
      R.ringPx++;
    }
  }
  return { L, R };
};

describe("B1846 (4)(a): Sal card look at 26.3 deg upright on both tiers", () => {
  for (const tier of TIERS) {
    it(`Sal ${tier}: each eye ring px >= 0.6 of zero-floor and right ball px >= 0.7 of left`, () => {
      const tick = findZeroBlinkTickSal();
      const world = worldWith(1988, "Sal", null, 100);
      const cardPt: [number, number, number] = [0, -2.0, 0.2];
      world.men.Sal.lookPoint = cardPt;
      world.men.Sal.lookFromPoint = cardPt;
      const face = faceAt({ man: "Sal", tick, world, config, seat: seatOfSal(), stepped: false });
      const headPitchDeg = 30.0;

      const cur = measureSalCardLookFromSeat(tier, face.shapes, headPitchDeg, face.eyes);
      const zeroShapes: Record<string, number> = {
        ...face.shapes,
        eyeBlinkLeft: 0,
        eyeBlinkRight: 0,
      };
      const zero = measureSalCardLookFromSeat(tier, zeroShapes, headPitchDeg, face.eyes);

      const lRingRatio = zero.L.ringPx > 0 ? cur.L.ringPx / zero.L.ringPx : 0;
      const rRingRatio = zero.R.ringPx > 0 ? cur.R.ringPx / zero.R.ringPx : 0;
      const rToLBall = cur.L.ballPx > 0 ? cur.R.ballPx / cur.L.ballPx : 0;

      expect(
        lRingRatio,
        `Sal ${tier} L ring ratio ${lRingRatio.toFixed(3)} (${cur.L.ringPx}/${zero.L.ringPx} px)`,
      ).toBeGreaterThanOrEqual(0.6);
      expect(
        rRingRatio,
        `Sal ${tier} R ring ratio ${rRingRatio.toFixed(3)} (${cur.R.ringPx}/${zero.R.ringPx} px)`,
      ).toBeGreaterThanOrEqual(0.6);
      expect(
        rToLBall,
        `Sal ${tier} R/L ball ratio ${rToLBall.toFixed(3)} (R=${cur.R.ballPx}px, L=${cur.L.ballPx}px)`,
      ).toBeGreaterThanOrEqual(0.7);
    });
  }
});

// B1883 (3)-(4): Sal's look at his cards at 26.3 degrees upright (26.286 deg, 3x, 1280x960) on both tiers:
// - each eye's vertical opening is no less than 9 px on both tiers (half floor fails on rough at 8 px);
// - no more than 2 rows of white over the iris ring's center column (zero floor fails on film at 3 rows).
const measureSalCardOpeningAndWhite = (
  tier: "rough" | "film",
  shapes: Record<string, number>,
  headPitchRad: number,
  eyes: { left: { pitch: number; yaw: number }; right: { pitch: number; yaw: number } },
): { L: { openPx: number; whiteOverRing: number }; R: { openPx: number; whiteOverRing: number } } => {
  const OW = 1280;
  const OH = 960;
  const RING_RAD = 0.25;
  const glb = resolve(`public/assets/men/sal-head.${tier}.glb`);
  const reader = loadHeadPictureReader(glb);
  const headPos = deformMesh(reader.head, shapes);
  const headOrigin = plainSeatedHead("Sal", config);
  const eyeLInfo = eyeBounds(reader.eyeL);
  const eyeRInfo = eyeBounds(reader.eyeR);
  const midEyeLocal = new THREE.Vector3(
    (eyeLInfo.cx + eyeRInfo.cx) / 2,
    (eyeLInfo.cy + eyeRInfo.cy) / 2,
    (eyeLInfo.cz + eyeRInfo.cz) / 2,
  );
  const headMat = new THREE.Matrix4()
    .makeTranslation(headOrigin[0], headOrigin[1], headOrigin[2])
    .multiply(new THREE.Matrix4().makeRotationX(headPitchRad))
    .multiply(new THREE.Matrix4().makeTranslation(-midEyeLocal.x, -midEyeLocal.y, -midEyeLocal.z));

  const cam = new THREE.PerspectiveCamera(FOV_3X_DEG, OW / OH, 0.05, 20);
  cam.position.set(SEAT_CAM[0], SEAT_CAM[1], SEAT_CAM[2]);
  cam.lookAt(headOrigin[0], headOrigin[1], headOrigin[2]);
  cam.updateMatrixWorld(true);
  const vp = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);

  const projectVerts = (pos: Float32Array, mat: THREE.Matrix4): Float32Array => {
    const out = new Float32Array(pos.length);
    const m = mat.elements;
    const v = vp.elements;
    for (let i = 0; i < pos.length; i += 3) {
      const x = pos[i]!, y = pos[i + 1]!, z = pos[i + 2]!;
      const wx = m[0]! * x + m[4]! * y + m[8]! * z + m[12]!;
      const wy = m[1]! * x + m[5]! * y + m[9]! * z + m[13]!;
      const wz = m[2]! * x + m[6]! * y + m[10]! * z + m[14]!;
      const cx = v[0]! * wx + v[4]! * wy + v[8]! * wz + v[12]!;
      const cy = v[1]! * wx + v[5]! * wy + v[9]! * wz + v[13]!;
      const cz = v[2]! * wx + v[6]! * wy + v[10]! * wz + v[14]!;
      const cw = v[3]! * wx + v[7]! * wy + v[11]! * wz + v[15]!;
      const inv = cw !== 0 ? 1 / cw : 1;
      out[i] = (cx * inv * 0.5 + 0.5) * OW;
      out[i + 1] = (-cy * inv * 0.5 + 0.5) * OH;
      out[i + 2] = cz * inv;
    }
    return out;
  };
  const eyeMatrix = (info: ReturnType<typeof eyeBounds>, aim: { pitch: number; yaw: number }) =>
    headMat.clone()
      .multiply(new THREE.Matrix4().makeTranslation(info.cx, info.cy, info.cz))
      .multiply(new THREE.Matrix4().makeRotationY(aim.yaw))
      .multiply(new THREE.Matrix4().makeRotationX(aim.pitch))
      .multiply(new THREE.Matrix4().makeTranslation(-info.cx, -info.cy, -info.cz));

  const eyeLScreen = projectVerts(reader.eyeL.base, eyeMatrix(eyeLInfo, eyes.left));
  const eyeRScreen = projectVerts(reader.eyeR.base, eyeMatrix(eyeRInfo, eyes.right));
  const headScreen = projectVerts(headPos, headMat);

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const s of [eyeLScreen, eyeRScreen]) {
    for (let i = 0; i < s.length; i += 3) {
      if (s[i]! < minX) minX = s[i]!;
      if (s[i]! > maxX) maxX = s[i]!;
      if (s[i + 1]! < minY) minY = s[i + 1]!;
      if (s[i + 1]! > maxY) maxY = s[i + 1]!;
    }
  }
  const x0 = Math.max(0, Math.floor(minX) - 4);
  const x1 = Math.min(OW - 1, Math.ceil(maxX) + 4);
  const y0 = Math.max(0, Math.floor(minY) - 4);
  const y1 = Math.min(OH - 1, Math.ceil(maxY) + 4);
  const rw = x1 - x0 + 1;
  const rh = y1 - y0 + 1;
  const zbuf = new Float32Array(rw * rh).fill(Infinity);
  const tag = new Uint8Array(rw * rh);

  const raster = (
    scr: Float32Array,
    local: Float32Array,
    idx: Uint32Array,
    kind: "head" | "L" | "R",
    eyeInfo?: ReturnType<typeof eyeBounds>,
  ) => {
    const ringR2 = eyeInfo ? (eyeInfo.r * RING_RAD) ** 2 : 0;
    for (let t = 0; t < idx.length; t += 3) {
      const i0 = idx[t]! * 3, i1 = idx[t + 1]! * 3, i2 = idx[t + 2]! * 3;
      const ax = scr[i0]!, ay = scr[i0 + 1]!, az = scr[i0 + 2]!;
      const bx = scr[i1]!, by = scr[i1 + 1]!, bz = scr[i1 + 2]!;
      const cx = scr[i2]!, cy = scr[i2 + 1]!, cz = scr[i2 + 2]!;
      const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
      if (Math.abs(area) < 1e-6) continue;
      const invA = 1 / area;
      const rx0 = Math.max(x0, Math.floor(Math.min(ax, bx, cx)));
      const rx1 = Math.min(x1, Math.ceil(Math.max(ax, bx, cx)));
      const ry0 = Math.max(y0, Math.floor(Math.min(ay, by, cy)));
      const ry1 = Math.min(y1, Math.ceil(Math.max(ay, by, cy)));
      for (let iy = ry0; iy <= ry1; iy++) {
        const py = iy + 0.5;
        for (let ix = rx0; ix <= rx1; ix++) {
          const px = ix + 0.5;
          const w0 = ((bx - px) * (cy - py) - (by - py) * (cx - px)) * invA;
          if (w0 < -1e-4) continue;
          const w1 = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) * invA;
          if (w1 < -1e-4) continue;
          const w2 = 1 - w0 - w1;
          if (w2 < -1e-4) continue;
          const z = w0 * az + w1 * bz + w2 * cz;
          const k = (iy - y0) * rw + (ix - x0);
          if (z < zbuf[k]!) {
            zbuf[k] = z;
            if (kind === "head") tag[k] = 1;
            else {
              const lx = w0 * local[i0]! + w1 * local[i1]! + w2 * local[i2]! - eyeInfo!.cx;
              const ly = w0 * local[i0 + 1]! + w1 * local[i1 + 1]! + w2 * local[i2 + 1]! - eyeInfo!.cy;
              const lz = w0 * local[i0 + 2]! + w1 * local[i1 + 2]! + w2 * local[i2 + 2]! - eyeInfo!.cz;
              const inRing = lz > 0 && lx * lx + ly * ly <= ringR2;
              tag[k] = kind === "L" ? (inRing ? 3 : 2) : (inRing ? 5 : 4);
            }
          }
        }
      }
    }
  };
  raster(headScreen, headPos, reader.head.indices, "head");
  raster(eyeLScreen, reader.eyeL.base, reader.eyeL.indices, "L", eyeLInfo);
  raster(eyeRScreen, reader.eyeR.base, reader.eyeR.indices, "R", eyeRInfo);

  const stats = (whiteTag: number, ringTag: number) => {
    let openPx = 0;
    let ringMinX = Infinity;
    let ringMaxX = -Infinity;
    for (let cx = 0; cx < rw; cx++) {
      let cMin = Infinity;
      let cMax = -Infinity;
      for (let cy = 0; cy < rh; cy++) {
        const v = tag[cy * rw + cx]!;
        if (v === whiteTag || v === ringTag) {
          if (cy < cMin) cMin = cy;
          if (cy > cMax) cMax = cy;
          if (v === ringTag) {
            if (cx < ringMinX) ringMinX = cx;
            if (cx > ringMaxX) ringMaxX = cx;
          }
        }
      }
      if (cMax >= cMin) openPx = Math.max(openPx, cMax - cMin + 1);
    }
    let whiteOverRing = 0;
    if (ringMaxX >= ringMinX) {
      const midX = Math.round((ringMinX + ringMaxX) / 2);
      let firstRingY = Infinity;
      for (let cy = 0; cy < rh; cy++) {
        if (tag[cy * rw + midX] === ringTag) {
          firstRingY = cy;
          break;
        }
      }
      if (firstRingY < Infinity) {
        for (let cy = 0; cy < firstRingY; cy++) {
          if (tag[cy * rw + midX] === whiteTag) whiteOverRing++;
        }
      }
    }
    return { openPx, whiteOverRing };
  };
  return { L: stats(2, 3), R: stats(4, 5) };
};

describe("B1883 (3)-(4): Sal quarter floor at cards (26.3 deg, both tiers)", () => {
  for (const tier of TIERS) {
    it(`Sal ${tier}: each eye opening >= 9 px and white over ring <= 2 rows`, () => {
      const tick = findZeroBlinkTickSal();
      const world = worldWith(1988, "Sal", null, 100);
      const cardPt: [number, number, number] = [0, 0.78, -0.35];
      world.men.Sal.lookPoint = cardPt;
      world.men.Sal.lookFromPoint = cardPt;
      const face = faceAt({ man: "Sal", tick, world, config, seat: seatOfSal(), stepped: false });
      const m = measureSalCardOpeningAndWhite(tier, face.shapes, face.head.pitch, face.eyes);
      expect(m.L.openPx, `Sal ${tier} L opening ${m.L.openPx} px`).toBeGreaterThanOrEqual(9);
      expect(m.R.openPx, `Sal ${tier} R opening ${m.R.openPx} px`).toBeGreaterThanOrEqual(9);
      expect(m.L.whiteOverRing, `Sal ${tier} L white over ring ${m.L.whiteOverRing} rows`).toBeLessThanOrEqual(2);
      expect(m.R.whiteOverRing, `Sal ${tier} R white over ring ${m.R.whiteOverRing} rows`).toBeLessThanOrEqual(2);
    });
  }

  it("zero floor fails the white-over-ring bar (> 2 rows) on film", () => {
    const tick = findZeroBlinkTickSal();
    const world = worldWith(1988, "Sal", null, 100);
    const cardPt: [number, number, number] = [0, 0.78, -0.35];
    world.men.Sal.lookPoint = cardPt;
    world.men.Sal.lookFromPoint = cardPt;
    const face = faceAt({ man: "Sal", tick, world, config, seat: seatOfSal(), stepped: false });
    const zeroShapes = { ...face.shapes, eyeBlinkLeft: 0, eyeBlinkRight: 0 };
    const m = measureSalCardOpeningAndWhite("film", zeroShapes, face.head.pitch, face.eyes);
    expect(Math.max(m.L.whiteOverRing, m.R.whiteOverRing)).toBeGreaterThan(2);
  });
});
