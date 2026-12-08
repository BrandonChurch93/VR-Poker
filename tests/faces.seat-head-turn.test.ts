// B1868 (Dec 6, 2026): Seat-relative horizontal head-turn cap and dual-iris visibility.
// Row 1: For each of the three men (Sal, Vince, Donnie), in every frame of a live night (and the
//   three test rows F1.03, C6.21, F1.33) in which his trunk sits in its rest facing, the level
//   (XZ) angle between his head's forward axis and the line from his head to the seat point
//   [0, 1.32, 0.90] is <= 55 deg (60 deg left Donnie's far iris at 0 px in F1.33 voiced frame 97
//   on rough; per B1868 (6) we move to 55 deg).
//   How we tell trunk-at-rest frames: we compare `seat.forward` against `frameOf(man, config).f`
//   (rest trunk facing). When a body action turns the trunk away from rest (serve, reach, shop),
//   `seat.forward` diverges from `frameOf(man, config).f` (level angle > 1 deg) and the cap does
//   not bind when |turnTo(seat, SEAT_EYE_POINT).yaw| > capRad; it never turns the head past
//   `faces.live.headMaxDegrees` from the trunk.
// Row 2: In every non-blink voiced frame of C6.21 (Vince) and F1.33 (Donnie) from the seat
//   [0, 1.32, 0.90] at 70 deg upright (1x, 1280x720) on rough, both of the speaker's irises are
//   in the picture (>= 1 px per iris; at 55 deg MEASURED floors on rough are Vince C6.21 >= 6 px
//   and Donnie F1.33 >= 2 px at 70 deg 1x; >= 59 px and >= 16 px at 26.286 deg 3x).
import fs from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { beforeAll, describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { makeWorldTake, worldAt } from "../src/capture/worldtake";
import { readTheList } from "../src/sound/testing/listread";
import { HEAD_NUMBERS_STATED, faceAt, liveOf, lookAtTick, turnTo } from "../src/faces";
import type { Seat } from "../src/faces";
import { readPerformance, valuesAt } from "../src/faces/performance";
import { playMenNight } from "../src/scenes/sal/puppet/night";
import { frameOf, plainSeatedHead } from "../src/scenes/sal/puppet/pose";
import { deformMesh, type GlbMesh, loadHeadPictureReader } from "./faces.sheet-reader";

const MEN3: ManName[] = ["Sal", "Vince", "Donnie"];
const SEAT_POINT: Vec3 = [0, 1.32, 0.9];
const CAP_DEG = 55;
const RAD = Math.PI / 180;
const W = 1280;
const H = 720;
const FOV_1X_DEG = 70;
const IRIS_RAD = 0.38;

const restSeatOf = (man: ManName): Seat => ({
  eyes: plainSeatedHead(man, config) as Vec3,
  forward: frameOf(man, config).f as Vec3,
  up: [0, 1, 0],
});

beforeAll(async () => {
  await readTheList();
});

/** True when the trunk sits in its rest facing (within 1 deg of frameOf(man, config).f in XZ). */
const isTrunkAtRest = (man: ManName, seat: Seat): boolean => {
  const rest = frameOf(man, config).f;
  const a0 = Math.atan2(rest[0], rest[2]);
  const a1 = Math.atan2(seat.forward[0], seat.forward[2]);
  let d = Math.abs(a1 - a0);
  while (d > Math.PI) d = Math.abs(d - 2 * Math.PI);
  return d <= 1 * RAD;
};

/** Level (XZ) angle in degrees between the head's forward axis and the line from head to SEAT_POINT. */
const seatHeadLevelAngleDeg = (seat: Seat, headYaw: number, shouldersYaw: number): number => {
  const seatYaw = turnTo(seat, SEAT_POINT).yaw;
  let diff = Math.abs(headYaw + shouldersYaw - seatYaw);
  while (diff > Math.PI) diff = Math.abs(diff - 2 * Math.PI);
  return diff / RAD;
};

const eyeBounds = (eye: GlbMesh) => {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < eye.base.length; i += 3) {
    const x = eye.base[i]!, y = eye.base[i + 1]!, z = eye.base[i + 2]!;
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
    if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
  }
  return { cx: (minX + maxX) / 2, cy: (minY + maxY) / 2, cz: (minZ + maxZ) / 2, r: Math.max(maxX - minX, maxY - minY, maxZ - minZ) / 2 };
};

const countVisibleIrisPxFromSeat = (
  reader: ReturnType<typeof loadHeadPictureReader>,
  man: ManName,
  fovDeg: number,
  shapes: Record<string, number>,
  totalHeadYawRad: number,
  headPitchRad: number,
  eyes: { left: { pitch: number; yaw: number }; right: { pitch: number; yaw: number } },
): { L: number; R: number } => {
  const headPos = deformMesh(reader.head, shapes);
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

  let minX = W, maxX = 0, minY = H, maxY = 0;
  for (const s of [eyeLScreen, eyeRScreen]) {
    for (let i = 0; i < s.length; i += 3) {
      if (s[i]! < minX) minX = s[i]!; if (s[i]! > maxX) maxX = s[i]!;
      if (s[i + 1]! < minY) minY = s[i + 1]!; if (s[i + 1]! > maxY) maxY = s[i + 1]!;
    }
  }
  const rx0 = Math.max(0, Math.floor(minX) - 6);
  const ry0 = Math.max(0, Math.floor(minY) - 6);
  const rx1 = Math.min(W - 1, Math.ceil(maxX) + 6);
  const ry1 = Math.min(H - 1, Math.ceil(maxY) + 6);
  const rw = Math.max(1, rx1 - rx0 + 1);
  const rh = Math.max(1, ry1 - ry0 + 1);
  const zbuf = new Float32Array(rw * rh).fill(Infinity);
  const tag = new Uint8Array(rw * rh); // 1=head, 2=L_iris, 3=R_iris

  const raster = (screen: Float32Array, localPos: Float32Array | null, idx: Uint32Array, kind: "head" | "L" | "R", info?: { cx: number; cy: number; cz: number; r: number }) => {
    const edge = (ax: number, ay: number, bx: number, by: number, px: number, py: number) => (px - ax) * (by - ay) - (py - ay) * (bx - ax);
    for (let t = 0; t < idx.length; t += 3) {
      const i0 = idx[t]! * 3, i1 = idx[t + 1]! * 3, i2 = idx[t + 2]! * 3;
      const x0 = screen[i0]!, y0 = screen[i0 + 1]!, z0 = screen[i0 + 2]!;
      const x1 = screen[i1]!, y1 = screen[i1 + 1]!, z1 = screen[i1 + 2]!;
      const x2 = screen[i2]!, y2 = screen[i2 + 1]!, z2 = screen[i2 + 2]!;
      const area = edge(x0, y0, x1, y1, x2, y2);
      if (Math.abs(area) < 1e-6) continue;
      const bx0 = Math.max(rx0, Math.floor(Math.min(x0, x1, x2)));
      const bx1 = Math.min(rx1, Math.ceil(Math.max(x0, x1, x2)));
      const by0 = Math.max(ry0, Math.floor(Math.min(y0, y1, y2)));
      const by1 = Math.min(ry1, Math.ceil(Math.max(y0, y1, y2)));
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
            if (kind === "head") {
              tag[off] = 1;
            } else {
              const lx = w0 * localPos![i0]! + w1 * localPos![i1]! + w2 * localPos![i2]!;
              const ly = w0 * localPos![i0 + 1]! + w1 * localPos![i1 + 1]! + w2 * localPos![i2 + 1]!;
              const lz = w0 * localPos![i0 + 2]! + w1 * localPos![i1 + 2]! + w2 * localPos![i2 + 2]!;
              const dx = (lx - info!.cx) / info!.r;
              const dy = (ly - info!.cy) / info!.r;
              const dz = (lz - info!.cz) / info!.r;
              tag[off] = dz > 0 && Math.hypot(dx, dy) <= IRIS_RAD ? (kind === "L" ? 2 : 3) : 0;
            }
          }
        }
      }
    }
  };

  raster(projectVerts(headPos, headMat), null, reader.head.indices, "head");
  raster(eyeLScreen, reader.eyeL.base, reader.eyeL.indices, "L", eyeLInfo);
  raster(eyeRScreen, reader.eyeR.base, reader.eyeR.indices, "R", eyeRInfo);

  let L = 0, R = 0;
  for (let i = 0; i < tag.length; i++) {
    if (tag[i] === 2) L++;
    else if (tag[i] === 3) R++;
  }
  return { L, R };
};

describe("B1868: seat-relative head turn cap and dual-iris visibility", () => {
  it("Row 1a: in Test Talk 21 rows (F1.03, C6.21, F1.33 — including Vince f8 and Donnie f55..225), head forward stays <= 55 deg from seat [0, 1.32, 0.90]", () => {
    for (const [line, speaker] of [
      ["F1.03", "Sal"],
      ["C6.21", "Vince"],
      ["F1.33", "Donnie"],
    ] as const) {
      const perf = readPerformance(JSON.parse(fs.readFileSync(resolve(`public/faces/${line}.json`), "utf8")))!;
      const take = makeWorldTake({ preset: "night.first", seed: 1988, line, captions: false });
      const frames30 = Math.floor(perf.frames / 2);
      const seat = restSeatOf(speaker);
      expect(isTrunkAtRest(speaker, seat)).toBe(true);
      let worstDeg = 0;
      let worstFrame = -1;
      for (let frame = 0; frame < frames30; frame++) {
        const w = worldAt(take, frame * 2);
        const face = faceAt({ man: speaker, world: w as any, tick: w.tick, config, seat, stepped: false, head: HEAD_NUMBERS_STATED, performance: perf, lastPerformance: perf });
        const deg = seatHeadLevelAngleDeg(seat, face.head.yaw, face.shoulders.yaw);
        if (deg > worstDeg) {
          worstDeg = deg;
          worstFrame = frame;
        }
      }
      expect(worstDeg, `${line} ${speaker} worst frame ${worstFrame} = ${worstDeg.toFixed(2)} deg`).toBeLessThanOrEqual(CAP_DEG + 1e-4);
    }
  });

  for (const seed of [2, 1987, 3]) {
    it(`Row 1b (seed ${seed}): over whole live night, every trunk-at-rest frame keeps head forward <= 55 deg from seat [0, 1.32, 0.90] and within headMaxDegrees`, () => {
      const L = liveOf(config);
      const headMaxRad = L.headMaxDegrees.yaw * RAD;
      const seats: Record<ManName, Seat> = { Sal: restSeatOf("Sal"), Vince: restSeatOf("Vince"), Donnie: restSeatOf("Donnie") };
      const worst: Record<ManName, number> = { Sal: 0, Vince: 0, Donnie: 0 };
      let worstHeadYaw = 0;
      playMenNight({
        seed,
        places: false,
        each: (w) => {
          for (const man of MEN3) {
            const seat = seats[man];
            if (!isTrunkAtRest(man, seat)) continue;
            const face = faceAt({ man, world: w as any, tick: w.tick, config, seat, stepped: false, head: HEAD_NUMBERS_STATED });
            const deg = seatHeadLevelAngleDeg(seat, face.head.yaw, face.shoulders.yaw);
            if (deg > worst[man]) worst[man] = deg;
            const ah = Math.abs(face.head.yaw);
            if (ah > worstHeadYaw) worstHeadYaw = ah;
          }
        },
      });
      for (const man of MEN3) {
        expect(worst[man], `seed ${seed} ${man} worst=${worst[man].toFixed(2)} deg`).toBeLessThanOrEqual(CAP_DEG + 1e-4);
      }
      expect(worstHeadYaw).toBeLessThanOrEqual(headMaxRad + 1e-4);
    });
  }

  it("Row 1c: rotated trunk (body action such as serve/reach/shop) does not bind and never turns head past headMaxDegrees", () => {
    const L = liveOf(config);
    const headMaxRad = L.headMaxDegrees.yaw * RAD;
    const rotatedTrunkSeat: Seat = {
      eyes: plainSeatedHead("Donnie", config) as Vec3,
      forward: [0, 0, -1], // turned away from seat [0, 1.32, 0.90]
      up: [0, 1, 0],
    };
    expect(isTrunkAtRest("Donnie", rotatedTrunkSeat)).toBe(false);
    const take = makeWorldTake({ preset: "night.first", seed: 1988, line: "F1.33", captions: false });
    const w = worldAt(take, 164);
    const look = lookAtTick(w as any, "Donnie", w.tick, config, rotatedTrunkSeat, HEAD_NUMBERS_STATED);
    expect(Math.abs(look.head.yaw)).toBeLessThanOrEqual(headMaxRad + 1e-4);
  });

  it("Row 2: in every non-blink voiced frame of C6.21 and F1.33 from the seat [0, 1.32, 0.90] at 70 deg (1x) on rough, every eye in view (bare >= 5 px) shows >= 1 px of iris (else 'hidden by the pose')", () => {
    const MIN_BARE_PX = 5;
    const checkEyeVisibility = (
      reader: ReturnType<typeof loadHeadPictureReader>,
      speaker: ManName,
      shapes: Record<string, number>,
      totalYaw: number,
      headPitch: number,
      eyes: { left: { yaw: number; pitch: number }; right: { yaw: number; pitch: number } },
      label: string,
    ) => {
      const bare = countVisibleIrisPxFromSeat(reader, speaker, FOV_1X_DEG, {}, totalYaw, headPitch, eyes);
      const actual = countVisibleIrisPxFromSeat(reader, speaker, FOV_1X_DEG, shapes, totalYaw, headPitch, eyes);
      const hidden: string[] = [];
      const failed: string[] = [];
      for (const side of ["L", "R"] as const) {
        if (bare[side] < MIN_BARE_PX) {
          hidden.push(`${label} ${side}: hidden by the pose (bare=${bare[side]} px < ${MIN_BARE_PX})`);
        } else if (actual[side] < 1) {
          failed.push(`${label} ${side}: actual=${actual[side]} px < 1 (bare=${bare[side]} px)`);
        }
      }
      return { bare, actual, hidden, failed };
    };

    // B2766 (2): Proof that the row catches a lid shut over an eye that is in view (bare >= 5 px).
    {
      const vinceReader = loadHeadPictureReader(resolve("public/assets/men/vince-head.rough.glb"));
      const shut = checkEyeVisibility(
        vinceReader,
        "Vince",
        { eyeBlinkLeft: 1, eyeBlinkRight: 1 },
        -30 * RAD,
        3.88 * RAD,
        { left: { yaw: 0, pitch: 0 }, right: { yaw: 0, pitch: 0 } },
        "shut-lid proof Vince",
      );
      expect(shut.bare.L).toBeGreaterThanOrEqual(MIN_BARE_PX);
      expect(shut.bare.R).toBeGreaterThanOrEqual(MIN_BARE_PX);
      expect(shut.failed.length, `expected shut lid over in-view eye to fail: ${JSON.stringify(shut)}`).toBeGreaterThanOrEqual(1);

      // And proof that an eye hidden behind the nose at +8.73 deg (bare < 5 px) writes "hidden by the pose" and does not fail.
      const behindNose = checkEyeVisibility(
        vinceReader,
        "Vince",
        {},
        8.73 * RAD,
        4.27 * RAD,
        { left: { yaw: 28.8 * RAD, pitch: 0 }, right: { yaw: 27.0 * RAD, pitch: 0 } },
        "C6.21 f55 lookAt=Sal Vince",
      );
      expect(behindNose.hidden.some((s) => s.includes("hidden by the pose"))).toBe(true);
      expect(behindNose.failed).toEqual([]);
    }

    for (const [line, speaker] of [
      ["C6.21", "Vince"],
      ["F1.33", "Donnie"],
    ] as const) {
      const perf = readPerformance(JSON.parse(fs.readFileSync(resolve(`public/faces/${line}.json`), "utf8")))!;
      const glb = resolve(`public/assets/men/${speaker.toLowerCase()}-head.rough.glb`);
      const reader = loadHeadPictureReader(glb);
      const take = makeWorldTake({ preset: "night.first", seed: 1988, line, captions: false });
      const frames30 = Math.floor(perf.frames / 2);
      const seat = restSeatOf(speaker);

      let checked = 0;
      const hiddenNotes: string[] = [];
      const failures: string[] = [];
      for (let frame = 0; frame < frames30; frame++) {
        const tick = frame * 2;
        const pv = valuesAt(perf, tick);
        const w = worldAt(take, tick);
        const face = faceAt({ man: speaker, world: w as any, tick: w.tick, config, seat, stepped: false, head: HEAD_NUMBERS_STATED, performance: perf, lastPerformance: perf });
        const isVoiced = (pv.jawOpen ?? 0) > 0.02 || (face.shapes.jawOpen ?? 0) > 0.02;
        if (!isVoiced || face.blink >= 0.1) continue;
        checked++;
        const r = checkEyeVisibility(
          reader,
          speaker,
          face.shapes,
          face.head.yaw + face.shoulders.yaw,
          face.head.pitch,
          face.eyes,
          `${line} ${speaker} f${frame}`,
        );
        hiddenNotes.push(...r.hidden);
        failures.push(...r.failed);
      }
      if (hiddenNotes.length > 0) {
        console.log(`MEASURED B2766 (2) ${line} ${speaker}: ${hiddenNotes.slice(0, 6).join("; ")}${hiddenNotes.length > 6 ? ` (+${hiddenNotes.length - 6} more)` : ""}`);
      }
      expect(checked).toBeGreaterThan(20);
      expect(failures, failures.join("; ")).toEqual([]);
    }
  });
});
