// B2062 (3) (Dec 6, 2026): Held seat-look eye-yaw cap (6.0 deg per eye) so the far eye keeps
// visible white (sclera) on its nose side from the seat [0, 1.32, 0.90] on both rough and film tiers.
// MEASURED before bind on 279498672: Donnie held on "You" (46.39 deg left of rest) had
// eyeL=+14.79 deg, eyeR=+17.71 deg (far eye), head=+24.39 deg, shoulders=+5.74 deg, leaving
// 0 px nose-side white on the far eye on both rough and film tiers (matching reader mo2).
// Sweep on all three men (both tiers) established 6.0 deg/eye as the cap leaving nose-side white
// on both 3x (26.286 deg) and 1x (70 deg) for Donnie, Vince, and Sal.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { makeWorldTake, worldAt } from "../src/capture/worldtake";
import { faceAt, turnTo } from "../src/faces";
import { frameOf, plainSeatedHead } from "../src/scenes/sal/puppet/pose";
import { deformMesh, type GlbMesh, loadHeadPictureReader } from "./faces.sheet-reader";

const RAD = Math.PI / 180;
const W = 1280;
const H = 720;
const SEAT_POINT: Vec3 = [0, 1.32, 0.90];
const IRIS_RAD = 0.44;
const HELD_SEAT_EYE_YAW_CAP_DEG = 6.0;

const eyeBounds = (m: GlbMesh) => {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < m.base.length; i += 3) {
    const x = m.base[i]!, y = m.base[i + 1]!, z = m.base[i + 2]!;
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
    if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
  }
  return { cx: (minX + maxX) / 2, cy: (minY + maxY) / 2, cz: (minZ + maxZ) / 2, r: Math.max(maxX - minX, maxY - minY, maxZ - minZ) / 2 };
};

const measureNoseWhiteFromSeat = (
  reader: ReturnType<typeof loadHeadPictureReader>,
  man: ManName,
  fovDeg: number,
  totalHeadYawRad: number,
  headPitchRad: number,
  eyes: { left: { pitch: number; yaw: number }; right: { pitch: number; yaw: number } },
) => {
  const headPos = deformMesh(reader.head, {});
  const headOrigin = plainSeatedHead(man, config);
  const f = frameOf(man, config).f;
  const trunkYaw = Math.atan2(f[0], f[2]);
  const eyeLInfo = eyeBounds(reader.eyeL);
  const eyeRInfo = eyeBounds(reader.eyeR);
  const midEyeLocal = new THREE.Vector3(
    (eyeLInfo.cx + eyeRInfo.cx) / 2,
    (eyeLInfo.cy + eyeRInfo.cy) / 2,
    (eyeLInfo.cz + eyeRInfo.cz) / 2,
  );
  const headMat = new THREE.Matrix4()
    .makeTranslation(headOrigin[0], headOrigin[1], headOrigin[2])
    .multiply(new THREE.Matrix4().makeRotationY(trunkYaw + totalHeadYawRad))
    .multiply(new THREE.Matrix4().makeRotationX(headPitchRad))
    .multiply(new THREE.Matrix4().makeTranslation(-midEyeLocal.x, -midEyeLocal.y, -midEyeLocal.z));

  const cam = new THREE.PerspectiveCamera(fovDeg, W / H, 0.05, 20);
  cam.position.set(SEAT_POINT[0], SEAT_POINT[1], SEAT_POINT[2]);
  cam.lookAt(headOrigin[0], headOrigin[1], headOrigin[2]);
  cam.updateMatrixWorld(true);
  const vp = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);

  const projectVerts = (pos: Float32Array, mat: THREE.Matrix4): Float32Array => {
    const out = new Float32Array(pos.length);
    const m = mat.elements, v = vp.elements;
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
      out[i + 2] = cz * invW;
    }
    return out;
  };

  const makeEyeMat = (info: { cx: number; cy: number; cz: number }, rot: { pitch: number; yaw: number }) =>
    headMat
      .clone()
      .multiply(new THREE.Matrix4().makeTranslation(info.cx, info.cy, info.cz))
      .multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rot.pitch, rot.yaw, 0, "YXZ")))
      .multiply(new THREE.Matrix4().makeTranslation(-info.cx, -info.cy, -info.cz));

  const eyeLScreen = projectVerts(reader.eyeL.base, makeEyeMat(eyeLInfo, eyes.left));
  const eyeRScreen = projectVerts(reader.eyeR.base, makeEyeMat(eyeRInfo, eyes.right));
  const noseX = projectVerts(new Float32Array([midEyeLocal.x, midEyeLocal.y, midEyeLocal.z + 0.02]), headMat)[0]!;

  let minX = W, maxX = 0, minY = H, maxY = 0;
  for (const s of [eyeLScreen, eyeRScreen]) {
    for (let i = 0; i < s.length; i += 3) {
      if (s[i]! < minX) minX = s[i]!; if (s[i]! > maxX) maxX = s[i]!;
      if (s[i + 1]! < minY) minY = s[i + 1]!; if (s[i + 1]! > maxY) maxY = s[i + 1]!;
    }
  }
  const rx0 = Math.max(0, Math.floor(minX) - 6), ry0 = Math.max(0, Math.floor(minY) - 6);
  const rx1 = Math.min(W - 1, Math.ceil(maxX) + 6), ry1 = Math.min(H - 1, Math.ceil(maxY) + 6);
  const rw = Math.max(1, rx1 - rx0 + 1), rh = Math.max(1, ry1 - ry0 + 1);
  const zbuf = new Float32Array(rw * rh).fill(Infinity);
  const tag = new Uint8Array(rw * rh);

  const raster = (screen: Float32Array, localPos: Float32Array | null, idx: Uint32Array, kind: "head" | "L" | "R", info?: { cx: number; cy: number; cz: number; r: number }) => {
    const edge = (ax: number, ay: number, bx: number, by: number, px: number, py: number) => (px - ax) * (by - ay) - (py - ay) * (bx - ax);
    for (let t = 0; t < idx.length; t += 3) {
      const i0 = idx[t]! * 3, i1 = idx[t + 1]! * 3, i2 = idx[t + 2]! * 3;
      const x0 = screen[i0]!, y0 = screen[i0 + 1]!, z0 = screen[i0 + 2]!;
      const x1 = screen[i1]!, y1 = screen[i1 + 1]!, z1 = screen[i1 + 2]!;
      const x2 = screen[i2]!, y2 = screen[i2 + 1]!, z2 = screen[i2 + 2]!;
      const area = edge(x0, y0, x1, y1, x2, y2);
      if (Math.abs(area) < 1e-6) continue;
      const bx0 = Math.max(rx0, Math.floor(Math.min(x0, x1, x2))), bx1 = Math.min(rx1, Math.ceil(Math.max(x0, x1, x2)));
      const by0 = Math.max(ry0, Math.floor(Math.min(y0, y1, y2))), by1 = Math.min(ry1, Math.ceil(Math.max(y0, y1, y2)));
      if (bx0 > bx1 || by0 > by1) continue;
      const invArea = 1 / area;
      for (let py = by0; py <= by1; py++) {
        for (let px = bx0; px <= bx1; px++) {
          const cx = px + 0.5, cy = py + 0.5;
          const w0 = edge(x1, y1, x2, y2, cx, cy) * invArea;
          const w1 = edge(x2, y2, x0, y0, cx, cy) * invArea;
          const w2 = 1 - w0 - w1;
          if (w0 < -1e-4 || w1 < -1e-4 || w2 < -1e-4) continue;
          const z = w0 * z0 + w1 * z1 + w2 * z2;
          const off = (py - ry0) * rw + (px - rx0);
          if (z < zbuf[off]!) {
            zbuf[off] = z;
            if (kind === "head") tag[off] = 1;
            else {
              const dx = (w0 * localPos![i0]! + w1 * localPos![i1]! + w2 * localPos![i2]! - info!.cx) / info!.r;
              const dy = (w0 * localPos![i0 + 1]! + w1 * localPos![i1 + 1]! + w2 * localPos![i2 + 1]! - info!.cy) / info!.r;
              const dz = (w0 * localPos![i0 + 2]! + w1 * localPos![i1 + 2]! + w2 * localPos![i2 + 2]! - info!.cz) / info!.r;
              tag[off] = (dz > 0 && Math.hypot(dx, dy) <= IRIS_RAD) ? (kind === "L" ? 2 : 3) : (kind === "L" ? 4 : 5);
            }
          }
        }
      }
    }
  };
  raster(projectVerts(headPos, headMat), null, reader.head.indices, "head");
  raster(eyeLScreen, reader.eyeL.base, reader.eyeL.indices, "L", eyeLInfo);
  raster(eyeRScreen, reader.eyeR.base, reader.eyeR.indices, "R", eyeRInfo);

  const measureEye = (irisTag: number, scleraTag: number) => {
    let iMin = Infinity, iMax = -Infinity, irisPx = 0;
    for (let y = 0; y < rh; y++) for (let x = 0; x < rw; x++) if (tag[y * rw + x] === irisTag) {
      const sx = rx0 + x; if (sx < iMin) iMin = sx; if (sx > iMax) iMax = sx; irisPx++;
    }
    if (!irisPx) return { noseWhitePx: 0, maxNoseRun: 0 };
    const noseIsRight = noseX > (iMin + iMax) / 2;
    let noseWhitePx = 0, maxNoseRun = 0;
    for (let y = 0; y < rh; y++) {
      let edgeX = noseIsRight ? -Infinity : Infinity;
      for (let x = 0; x < rw; x++) if (tag[y * rw + x] === irisTag) {
        const sx = rx0 + x;
        if (noseIsRight && sx > edgeX) edgeX = sx;
        if (!noseIsRight && sx < edgeX) edgeX = sx;
      }
      if (!Number.isFinite(edgeX)) continue;
      let run = 0;
      for (let x = 0; x < rw; x++) if (tag[y * rw + x] === scleraTag) {
        const sx = rx0 + x;
        if ((noseIsRight && sx > edgeX) || (!noseIsRight && sx < edgeX)) { noseWhitePx++; run++; }
      }
      if (run > maxNoseRun) maxNoseRun = run;
    }
    return { noseWhitePx, maxNoseRun };
  };
  return { L: measureEye(2, 4), R: measureEye(3, 5) };
};

describe("B2062 (3): held seat-look eye-yaw cap leaves nose-side white on far eye (both tiers)", () => {
  const take = makeWorldTake({ seed: 1988 });
  const baseWorld = worldAt(take, 600);

  for (const man of ["Donnie", "Vince", "Sal"] as ManName[]) {
    it(`${man}: held on You (>= 1 s) keeps both eyes <= ${HELD_SEAT_EYE_YAW_CAP_DEG} deg and leaves nose-side white on far eye (rough & film)`, () => {
      const m = {
        ...baseWorld.men[man],
        lookAt: "You" as const,
        lookPoint: SEAT_POINT,
        lookFromPoint: SEAT_POINT,
        lookSince: 500, // 100 ticks = 1.67 s held on You (before glance-away)
      };
      const w = { ...baseWorld, men: { ...baseWorld.men, [man]: m } };
      const fr = frameOf(man, config);
      const seat = {
        eyes: plainSeatedHead(man, config) as Vec3,
        forward: fr.f as Vec3,
        up: [0, 1, 0] as Vec3,
        eyeHalfM: 0.033,
      };
      const targetYawDeg = turnTo(seat, SEAT_POINT).yaw / RAD;
      const f = faceAt({
        man,
        world: w,
        tick: 600,
        config,
        performance: null,
        lastPerformance: null,
        seat,
        rest: { brow: 0, smile: 0, lid: 0 },
      });
      const eyeLDeg = f.eyes.left.yaw / RAD;
      const eyeRDeg = f.eyes.right.yaw / RAD;
      const headDeg = f.head.yaw / RAD;
      const shDeg = f.shoulders.yaw / RAD;
      expect(Math.abs(eyeLDeg), `${man} eyeL ${eyeLDeg.toFixed(2)} deg`).toBeLessThanOrEqual(HELD_SEAT_EYE_YAW_CAP_DEG + 0.05);
      expect(Math.abs(eyeRDeg), `${man} eyeR ${eyeRDeg.toFixed(2)} deg`).toBeLessThanOrEqual(HELD_SEAT_EYE_YAW_CAP_DEG + 0.05);

      const farSide = man === "Donnie" ? "R" : "L";
      for (const tier of ["rough", "film"] as const) {
        const reader = loadHeadPictureReader(`public/assets/men/${man.toLowerCase()}-head.${tier}.glb`);
        const m3 = measureNoseWhiteFromSeat(reader, man, 26.286, f.head.yaw + f.shoulders.yaw, f.head.pitch, f.eyes);
        const far = farSide === "R" ? m3.R : m3.L;
        console.log(
          `MEASURED B2062 (3) ${man} ${tier}: target=${targetYawDeg.toFixed(2)}d eyeL=${eyeLDeg.toFixed(2)}d eyeR=${eyeRDeg.toFixed(2)}d head=${headDeg.toFixed(2)}d sh=${shDeg.toFixed(2)}d far(${farSide})NoseWhite3x=${far.maxNoseRun}px(${far.noseWhitePx})`,
        );
        expect(far.maxNoseRun, `${man} ${tier} far(${farSide}) nose-side white run at 3x`).toBeGreaterThanOrEqual(1);
        expect(far.noseWhitePx, `${man} ${tier} far(${farSide}) nose-side white area at 3x`).toBeGreaterThanOrEqual(2);
      }
    });
  }
});
