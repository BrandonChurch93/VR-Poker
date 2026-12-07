// B2854 (3) (Dec 7, 2026): On m74's cells D2 (close rough) and D4 (seat film) — night.first,
// seed 1988, frame 10 (tick 20), body.smile = 1 — Donnie is 0.33 s into a 47 deg turn from table
// center to "You" (headYaw = 15.62 deg, shYaw = 0 deg), so lookAtTick pins both eyes at the hard
// lateral clamp (+28.8 deg L, +27.0 deg R). Combined with each eyeball's rest disc offset
// (L +6.31/+7.39 deg, R -4.40/-5.14 deg), his disc centers land at 84.7%..87.9% across the lid
// opening with 0.0 mm sclera on the far side and 24%..30% of each iris buried under the canthus.
//
// Bar: Donnie's painted iris disc center must stay within [20%, 80%] of the horizontal lid opening
// (at least 20% of lid width from either canthus) on both eyes and both tiers.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { faceAt } from "../src/faces";
import { headOf } from "../src/faces/head";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { deformMesh, loadHeadPictureReader, rasterizeZBuffer } from "./faces.sheet-reader";

const TIERS = ["rough", "film"] as const;
const MIN_DISC_FRAC = 0.2;
const MAX_DISC_FRAC = 0.8;

interface IrisRest {
  ballR: number;
  restYawDeg: number;
  irisR: number;
}

const readIrisRestFromGlb = (glbPath: string, eyeNodeName: "eyeball_L" | "eyeball_R"): IrisRest => {
  const buf = readFileSync(glbPath);
  const jlen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jlen).toString("utf8"));
  const binStart = 20 + jlen + 8;

  const readAccessor = (idx: number): Float32Array => {
    const acc = gltf.accessors[idx];
    const bv = gltf.bufferViews[acc.bufferView];
    const cnt = acc.type === "VEC4" ? 4 : acc.type === "VEC3" ? 3 : acc.type === "VEC2" ? 2 : 1;
    const total = acc.count * cnt;
    const off = binStart + (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
    const out = new Float32Array(total);
    if (acc.componentType === 5126) {
      for (let i = 0; i < total; i++) out[i] = buf.readFloatLE(off + i * 4);
    } else if (acc.componentType === 5123) {
      const scale = acc.normalized ? 1 / 65535 : 1;
      for (let i = 0; i < total; i++) out[i] = buf.readUInt16LE(off + i * 2) * scale;
    } else if (acc.componentType === 5121) {
      const scale = acc.normalized ? 1 / 255 : 1;
      for (let i = 0; i < total; i++) out[i] = buf.readUInt8(off + i) * scale;
    } else {
      throw new Error(`Unsupported componentType ${acc.componentType}`);
    }
    return out;
  };

  const node = gltf.nodes.find((n: { name?: string }) => n.name === eyeNodeName);
  if (!node) throw new Error(`Missing node ${eyeNodeName} in ${glbPath}`);
  const prim = gltf.meshes[node.mesh].primitives[0];
  const pos = readAccessor(prim.attributes.POSITION);
  const colAcc = gltf.accessors[prim.attributes.COLOR_0];
  const colStride = colAcc.type === "VEC4" ? 4 : 3;
  const col = readAccessor(prim.attributes.COLOR_0);

  const nVerts = pos.length / 3;
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (let i = 0; i < nVerts; i++) {
    const x = pos[i * 3]!, y = pos[i * 3 + 1]!, z = pos[i * 3 + 2]!;
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
    if (z < z0) z0 = z; if (z > z1) z1 = z;
  }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2;

  let rSum = 0;
  const frontLums: number[] = [];
  const lums = new Float32Array(nVerts);
  for (let i = 0; i < nVerts; i++) {
    const dx = pos[i * 3]! - cx, dy = pos[i * 3 + 1]! - cy, dz = pos[i * 3 + 2]! - cz;
    rSum += Math.hypot(dx, dy, dz);
    const l = 0.2126 * col[i * colStride]! + 0.7152 * col[i * colStride + 1]! + 0.0722 * col[i * colStride + 2]!;
    lums[i] = l;
    if (dz > 0) frontLums.push(l);
  }
  frontLums.sort((a, b) => a - b);
  const sclera = frontLums[Math.floor(frontLums.length * 0.85)]!;
  const thr = sclera * 0.65;

  let sx = 0, sz = 0, cnt = 0, ixMin = Infinity, ixMax = -Infinity;
  for (let i = 0; i < nVerts; i++) {
    const dx = pos[i * 3]! - cx, dz = pos[i * 3 + 2]! - cz;
    if (dz > 0 && lums[i]! < thr) {
      sx += dx;
      sz += dz;
      cnt++;
      if (dx < ixMin) ixMin = dx;
      if (dx > ixMax) ixMax = dx;
    }
  }
  const irisCx = sx / cnt;
  const irisCz = sz / cnt;
  return {
    ballR: rSum / nVerts,
    restYawDeg: (Math.atan2(irisCx, irisCz) * 180) / Math.PI,
    irisR: (ixMax - ixMin) / 2,
  };
};

const eyeBounds = (b: Float32Array) => {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (let i = 0; i < b.length; i += 3) {
    if (b[i]! < x0) x0 = b[i]!; if (b[i]! > x1) x1 = b[i]!;
    if (b[i + 1]! < y0) y0 = b[i + 1]!; if (b[i + 1]! > y1) y1 = b[i + 1]!;
    if (b[i + 2]! < z0) z0 = b[i + 2]!; if (b[i + 2]! > z1) z1 = b[i + 2]!;
  }
  return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, cz: (z0 + z1) / 2, r: Math.max(x1 - x0, y1 - y0, z1 - z0) / 2 };
};

interface DiscInLid {
  tier: "rough" | "film";
  side: "L" | "R";
  aimYawDeg: number;
  trueYawDeg: number;
  frac: number;
  clippedMm: number;
}

const measureDonnieDiscInLidAtTicks = async (ticks: readonly number[]): Promise<Map<number, DiscInLid[]>> => {
  const held = new Map<string, unknown>();
  const lines = {
    get: (id: string | null | undefined) => {
      if (!id) return null;
      if (!held.has(id)) held.set(id, lineOnDisk(id));
      return (held.get(id) ?? null) as never;
    },
  };
  const body = await parseGlb(repoPath("public", "assets", "men", "donnie-body.rough.glb"));
  const out = new Map<number, DiscInLid[]>();
  for (const t of ticks) out.set(t, []);

  for (const tier of TIERS) {
    const hPath = resolve(repoPath("public", "assets", "men", `donnie-head.${tier}.glb`));
    const h = await parseGlb(hPath);
    const reader = loadHeadPictureReader(hPath);
    const irisL = readIrisRestFromGlb(hPath, "eyeball_L");
    const irisR = readIrisRestFromGlb(hPath, "eyeball_R");
    const eyeLRest = eyeBounds(reader.eyeL.base);
    const eyeRRest = eyeBounds(reader.eyeR.base);
    const drawn = joinDonnie({
      config,
      body: body.scene.clone(true),
      animations: body.animations,
      head: headOf("Donnie", tier, h.scene),
      lines,
    } as never);
    seatDonnie(drawn as never, config);

    const played = startNight({ preset: "night.first", seed: 1988, mode: "capture", autoplay: true });
    for (const targetTick of ticks) {
      let w = played.engine.world as World;
      while (w.tick < targetTick) {
        played.engine.step(1);
        w = played.engine.world as World;
      }
      const res = drawn.drawAt(w, w.tick) as { face?: { shapes?: Record<string, number> } };
      drawn.root.updateMatrixWorld(true);
      const eyeLNode = h.scene.getObjectByName("eyeball_L")!;
      const eyeRNode = h.scene.getObjectByName("eyeball_R")!;
      const smFace = faceAt({ man: "Donnie", world: w, tick: w.tick, config, body: { smile: 1 } } as never);
      const headPos = deformMesh(reader.head, { ...(res.face?.shapes ?? {}), ...smFace.shapes });
      const step = 0.0005;

      for (const [side, node, info, eyeMesh, iris] of [
        ["L", eyeLNode, eyeLRest, reader.eyeL, irisL],
        ["R", eyeRNode, eyeRRest, reader.eyeR, irisR],
      ] as const) {
        const x0 = info.cx - info.r * 1.4, x1 = info.cx + info.r * 1.4;
        const y0 = info.cy - info.r * 1.1, y1 = info.cy + info.r * 1.1;
        const hz = rasterizeZBuffer(headPos, reader.head.indices, x0, x1, y0, y1, step);
        const ez = rasterizeZBuffer(eyeMesh.base, eyeMesh.indices, x0, x1, y0, y1, step);
        let minCol = Infinity, maxCol = -Infinity;
        for (let ix = 0; ix < hz.nx; ix++) {
          let vis = false;
          for (let iy = 0; iy < hz.ny; iy++) {
            const k = iy * hz.nx + ix;
            if (ez.zbuf[k]! > -1e8 && ez.zbuf[k]! > hz.zbuf[k]! - 1e-4) {
              vis = true;
              break;
            }
          }
          if (vis) {
            if (ix < minCol) minCol = ix;
            if (ix > maxCol) maxCol = ix;
          }
        }
        const lidX0 = x0 + (minCol + 0.5) * step - info.cx;
        const lidX1 = x0 + (maxCol + 0.5) * step - info.cx;
        const lidW = lidX1 - lidX0;
        const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(node.quaternion);
        const aimYawDeg = (Math.atan2(fwd.x, fwd.z) * 180) / Math.PI;
        const trueYawDeg = aimYawDeg + iris.restYawDeg;
        const discX = iris.ballR * Math.sin((trueYawDeg * Math.PI) / 180);
        const frac = (discX - lidX0) / lidW;
        const clippedMm = Math.max(0, discX + iris.irisR - lidX1, lidX0 - (discX - iris.irisR)) * 1000;
        out.get(targetTick)!.push({ tier, side, aimYawDeg, trueYawDeg, frac, clippedMm });
      }
    }
  }
  return out;
};

describe("B2854 (3): Donnie eye-aim disc position inside the lid opening on m74's pose (night.first, seed 1988, body.smile = 1)", () => {
  // Unmet on current shipped lateral eye clamp (B2854 (3), faces' owner owes the aim fix once ruled:
  // at tick 20 / frame 10, mid-turn into "You" with headYaw = 15.62 deg and shYaw = 0 deg, lookAtTick
  // pins Donnie's eyes at +28.8 deg L / +27.0 deg R, pushing disc centers to 87.6% L / 84.7% R on rough
  // (D2) and 87.1% L / 87.9% R on film (D4), outside [20%, 80%] with 4.3..5.5 mm of iris buried).
  it.fails("m74 frame 10 (tick 20, D2 rough & D4 film): both discs stay within [20%, 80%] of the lid opening", async () => {
    const measured = await measureDonnieDiscInLidAtTicks([20]);
    const rows = measured.get(20)!;
    const outOfBand: string[] = [];
    for (const r of rows) {
      if (r.frac < MIN_DISC_FRAC || r.frac > MAX_DISC_FRAC) {
        outOfBand.push(
          `${r.tier} ${r.side}: frac=${(r.frac * 100).toFixed(1)}% (aim=${r.aimYawDeg.toFixed(1)}deg, true=${r.trueYawDeg.toFixed(1)}deg, clipped=${r.clippedMm.toFixed(1)}mm)`,
        );
      }
    }
    expect(outOfBand, outOfBand.join("; ")).toEqual([]);
  });

  it("settled on You (tick 120) and at rest (tick 0): both discs stay within [20%, 80%] of the lid opening on both tiers", async () => {
    const measured = await measureDonnieDiscInLidAtTicks([0, 120]);
    for (const tick of [0, 120] as const) {
      for (const r of measured.get(tick)!) {
        expect(
          r.frac,
          `tick ${tick} ${r.tier} ${r.side}: frac=${(r.frac * 100).toFixed(1)}% (aim=${r.aimYawDeg.toFixed(1)}deg, true=${r.trueYawDeg.toFixed(1)}deg)`,
        ).toBeGreaterThanOrEqual(MIN_DISC_FRAC);
        expect(
          r.frac,
          `tick ${tick} ${r.tier} ${r.side}: frac=${(r.frac * 100).toFixed(1)}% (aim=${r.aimYawDeg.toFixed(1)}deg, true=${r.trueYawDeg.toFixed(1)}deg)`,
        ).toBeLessThanOrEqual(MAX_DISC_FRAC);
      }
    }
  });
});
