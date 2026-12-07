// B1921 (3) / B1946 (3) & B1927 (5): Vince's and Donnie's look at their cards from the seat
// at 26.3 degrees upright (26.286 deg, 3x, 640x480) on both tiers:
// - Donnie (B1927 (5)): near eye (L) vertical opening >= 7 px and visible ball >= 40 px on both tiers (fails at 0.9: 5 px).
// - Vince (B1921 (3) / B1946 (3)): near eye (R) vertical opening >= 8 px and visible ball >= 130 px on both tiers (fails at 0.9: 6 px rough, 7 px film).
import { resolve } from "node:path";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { joinVince, seatVince } from "../src/scenes/vince/built/man";
import { deformMesh, loadHeadPictureReader } from "./faces.sheet-reader";

const SEAT_CAM: [number, number, number] = [0, 1.32, 0.9];
const FOV_3X_DEG = 26.286;
const OW = 640;
const OH = 480;
const TIERS = ["rough", "film"] as const;

const eyeBounds = (b: Float32Array) => {
  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = Infinity;
  let y1 = -Infinity;
  let z0 = Infinity;
  let z1 = -Infinity;
  for (let i = 0; i < b.length; i += 3) {
    if (b[i]! < x0) x0 = b[i]!;
    if (b[i]! > x1) x1 = b[i]!;
    if (b[i + 1]! < y0) y0 = b[i + 1]!;
    if (b[i + 1]! > y1) y1 = b[i + 1]!;
    if (b[i + 2]! < z0) z0 = b[i + 2]!;
    if (b[i + 2]! > z1) z1 = b[i + 2]!;
  }
  return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, cz: (z0 + z1) / 2 };
};

const measureCardLookAtSeat = async (
  man: "Donnie" | "Vince",
  tier: "rough" | "film",
  targetTick: number,
): Promise<{ L: { openPx: number; ballPx: number }; R: { openPx: number; ballPx: number }; downL: number }> => {
  const held = new Map<string, unknown>();
  const lines = {
    get: (id: string | null | undefined) => {
      if (!id) return null;
      if (!held.has(id)) held.set(id, lineOnDisk(id));
      return (held.get(id) ?? null) as never;
    },
  };
  const glbPath = (part: string, t: string): string =>
    repoPath("public", "assets", "men", `${man.toLowerCase()}-${part}.${t}.glb`);

  const played = startNight({ preset: "hand.deal", seed: 2, mode: "capture", autoplay: true });
  let w = played.engine.world as World;
  while (w.tick < targetTick) {
    played.engine.step(1);
    w = played.engine.world as World;
  }

  const b = await parseGlb(glbPath("body", "rough"));
  const h = await parseGlb(glbPath("head", tier));
  const drawn =
    man === "Donnie"
      ? joinDonnie({ config, body: b.scene, animations: b.animations, head: headOf("Donnie", tier, h.scene), lines } as never)
      : joinVince({ config, body: b.scene, animations: b.animations, tier, head: headOf("Vince", tier, h.scene), lines } as never);
  if (man === "Donnie") seatDonnie(drawn as never, config);
  else seatVince(drawn as never, config);

  const res = drawn.drawAt(w, w.tick) as { face?: { shapes?: Record<string, number> } };
  drawn.root.updateMatrixWorld(true);
  const headNode = h.scene.getObjectByName("head")!;
  const eyeLNode = h.scene.getObjectByName("eyeball_L")!;
  const eyeRNode = h.scene.getObjectByName("eyeball_R")!;
  const headM = headNode.matrixWorld.clone();
  const targetW = new THREE.Vector3().setFromMatrixPosition(headM);

  const reader = loadHeadPictureReader(resolve(glbPath("head", tier)));
  const shapes = { ...(res.face?.shapes ?? {}) };
  const headPos = deformMesh(reader.head, shapes);
  const eyeLRest = eyeBounds(reader.eyeL.base);
  const eyeRRest = eyeBounds(reader.eyeR.base);

  const eyeMatrix = (node: THREE.Object3D, info: { cx: number; cy: number; cz: number }) =>
    headM
      .clone()
      .multiply(new THREE.Matrix4().makeTranslation(info.cx, info.cy, info.cz))
      .multiply(new THREE.Matrix4().makeRotationFromQuaternion(node.quaternion))
      .multiply(new THREE.Matrix4().makeTranslation(-info.cx, -info.cy, -info.cz));

  const cam = new THREE.PerspectiveCamera(FOV_3X_DEG, OW / OH, 0.05, 20);
  cam.position.set(...SEAT_CAM);
  cam.lookAt(targetW);
  cam.updateMatrixWorld(true);
  const vp = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);

  const proj = (arr: Float32Array, mat: THREE.Matrix4): Float32Array => {
    const m = new THREE.Matrix4().multiplyMatrices(vp, mat);
    const e = m.elements;
    const out = new Float32Array(arr.length);
    for (let i = 0; i < arr.length; i += 3) {
      const x = arr[i]!;
      const y = arr[i + 1]!;
      const z = arr[i + 2]!;
      const ww = e[3]! * x + e[7]! * y + e[11]! * z + e[15]!;
      out[i] = (((e[0]! * x + e[4]! * y + e[8]! * z + e[12]!) / ww) * 0.5 + 0.5) * OW;
      out[i + 1] = (0.5 - ((e[1]! * x + e[5]! * y + e[9]! * z + e[13]!) / ww) * 0.5) * OH;
      out[i + 2] = (e[2]! * x + e[6]! * y + e[10]! * z + e[14]!) / ww;
    }
    return out;
  };

  const hS = proj(headPos, headM);
  const lS = proj(reader.eyeL.base, eyeMatrix(eyeLNode, eyeLRest));
  const rS = proj(reader.eyeR.base, eyeMatrix(eyeRNode, eyeRRest));

  let rx0 = Infinity;
  let rx1 = -Infinity;
  let ry0 = Infinity;
  let ry1 = -Infinity;
  for (const s of [lS, rS]) {
    for (let i = 0; i < s.length; i += 3) {
      if (s[i]! < rx0) rx0 = s[i]!;
      if (s[i]! > rx1) rx1 = s[i]!;
      if (s[i + 1]! < ry0) ry0 = s[i + 1]!;
      if (s[i + 1]! > ry1) ry1 = s[i + 1]!;
    }
  }
  const x0 = Math.max(0, Math.floor(rx0) - 4);
  const x1 = Math.min(OW - 1, Math.ceil(rx1) + 4);
  const y0 = Math.max(0, Math.floor(ry0) - 4);
  const y1 = Math.min(OH - 1, Math.ceil(ry1) + 4);
  const rw = x1 - x0 + 1;
  const rh = y1 - y0 + 1;
  const zbuf = new Float32Array(rw * rh).fill(Infinity);
  const tag = new Uint8Array(rw * rh);

  const raster = (scr: Float32Array, idx: Uint32Array, tval: number) => {
    for (let t = 0; t < idx.length; t += 3) {
      const i0 = idx[t]! * 3;
      const i1 = idx[t + 1]! * 3;
      const i2 = idx[t + 2]! * 3;
      const ax = scr[i0]!, ay = scr[i0 + 1]!, az = scr[i0 + 2]!;
      const bx = scr[i1]!, by = scr[i1 + 1]!, bz = scr[i1 + 2]!;
      const cx = scr[i2]!, cy = scr[i2 + 1]!, cz = scr[i2 + 2]!;
      const minX = Math.min(ax, bx, cx), maxX = Math.max(ax, bx, cx);
      const minY = Math.min(ay, by, cy), maxY = Math.max(ay, by, cy);
      if (maxX < x0 || minX > x1 || maxY < y0 || minY > y1) continue;
      const ix0 = Math.max(x0, Math.floor(minX)), ix1 = Math.min(x1, Math.ceil(maxX));
      const iy0 = Math.max(y0, Math.floor(minY)), iy1 = Math.min(y1, Math.ceil(maxY));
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
            tag[k] = tval;
          }
        }
      }
    }
  };
  raster(hS, reader.head.indices, 1);
  raster(lS, reader.eyeL.indices, 2);
  raster(rS, reader.eyeR.indices, 3);

  const stats = (tv: number) => {
    let ballPx = 0;
    let openPx = 0;
    for (let cx = 0; cx < rw; cx++) {
      let run = 0;
      for (let cy = 0; cy < rh; cy++) {
        if (tag[cy * rw + cx] === tv) {
          ballPx++;
          run++;
          if (run > openPx) openPx = run;
        } else {
          run = 0;
        }
      }
    }
    return { openPx, ballPx };
  };
  return { L: stats(2), R: stats(3), downL: shapes.eyeLookDownLeft ?? 0 };
};

describe("B1927 (5): Donnie at his cards at 26.3 deg on both tiers (near eye >= 7 px opening, >= 40 px ball)", () => {
  for (const tier of TIERS) {
    it(`Donnie ${tier}: near eye (L) opening >= 7 px and visible ball >= 40 px`, async () => {
      const m = await measureCardLookAtSeat("Donnie", tier, 4520);
      expect(m.L.openPx, `Donnie ${tier} down=${m.downL.toFixed(2)} near L opening ${m.L.openPx} px`).toBeGreaterThanOrEqual(7);
      expect(m.L.ballPx, `Donnie ${tier} down=${m.downL.toFixed(2)} near L ball ${m.L.ballPx} px`).toBeGreaterThanOrEqual(40);
    }, 60_000);
  }
});

describe("B1921 (3) / B1946 (3): Vince at his cards at 26.3 deg on both tiers (near eye >= 8 px opening, >= 130 px ball)", () => {
  for (const tier of TIERS) {
    it(`Vince ${tier}: near eye (R) opening >= 8 px and visible ball >= 130 px`, async () => {
      const m = await measureCardLookAtSeat("Vince", tier, 4880);
      expect(m.R.openPx, `Vince ${tier} down=${m.downL.toFixed(2)} near R opening ${m.R.openPx} px`).toBeGreaterThanOrEqual(8);
      expect(m.R.ballPx, `Vince ${tier} down=${m.downL.toFixed(2)} near R ball ${m.R.ballPx} px`).toBeGreaterThanOrEqual(130);
    }, 60_000);
  }
});
