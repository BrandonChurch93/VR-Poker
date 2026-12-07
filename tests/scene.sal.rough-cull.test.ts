import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const ROUGH_PATH = resolve(process.cwd(), "public/assets/men/sal-body.rough.glb");
const PRE_CULL_TRIS = 7294;
const MAX_MAIN_PLUS_SHADOW_TRIS = 10000;

const COMP_SIZE: Record<number, number> = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 };
const TYPE_CNT: Record<string, number> = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };

interface Tri {
  ax: number; ay: number; az: number;
  bx: number; by: number; bz: number;
  cx: number; cy: number; cz: number;
  e1x: number; e1y: number; e1z: number;
  e2x: number; e2y: number; e2z: number;
  nx: number; ny: number; nz: number;
  minX: number; maxX: number;
  minY: number; maxY: number;
  minZ: number; maxZ: number;
}

function parseGlb(buf: Buffer) {
  if (buf.toString("ascii", 0, 4) !== "glTF") throw new Error("Not a GLB");
  const jsonLen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.toString("utf8", 20, 20 + jsonLen));
  const binOff = 20 + jsonLen;
  const binLen = buf.readUInt32LE(binOff);
  const binBuf = buf.subarray(binOff + 8, binOff + 8 + binLen);

  const readAccessor = (idx: number): Float32Array | Uint16Array | Uint32Array | Uint8Array => {
    const acc = gltf.accessors[idx];
    const bv = gltf.bufferViews[acc.bufferView];
    const off = (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
    const cnt = TYPE_CNT[acc.type];
    const cs = COMP_SIZE[acc.componentType];
    const stride = bv.byteStride ?? cnt * cs;
    const total = acc.count * cnt;
    const out =
      acc.componentType === 5126
        ? new Float32Array(total)
        : acc.componentType === 5121
          ? new Uint8Array(total)
          : acc.componentType === 5123
            ? new Uint16Array(total)
            : new Uint32Array(total);
    for (let i = 0; i < acc.count; i++) {
      const base = off + i * stride;
      for (let c = 0; c < cnt; c++) {
        const p = base + c * cs;
        out[i * cnt + c] =
          acc.componentType === 5126
            ? binBuf.readFloatLE(p)
            : acc.componentType === 5121
              ? binBuf.readUInt8(p)
              : acc.componentType === 5123
                ? binBuf.readUInt16LE(p)
                : binBuf.readUInt32LE(p);
      }
    }
    return out;
  };
  return { gltf, readAccessor };
}

function buildTris(pos: Float32Array, norm: Float32Array, idx: Uint16Array | Uint32Array): Tri[] {
  const n = idx.length / 3;
  const tris: Tri[] = new Array(n);
  for (let t = 0; t < n; t++) {
    const ia = idx[t * 3], ib = idx[t * 3 + 1], ic = idx[t * 3 + 2];
    const ax = pos[ia * 3], ay = pos[ia * 3 + 1], az = pos[ia * 3 + 2];
    const bx = pos[ib * 3], by = pos[ib * 3 + 1], bz = pos[ib * 3 + 2];
    const cx = pos[ic * 3], cy = pos[ic * 3 + 1], cz = pos[ic * 3 + 2];
    const e1x = bx - ax, e1y = by - ay, e1z = bz - az;
    const e2x = cx - ax, e2y = cy - ay, e2z = cz - az;
    let nx = e1y * e2z - e1z * e2y;
    let ny = e1z * e2x - e1x * e2z;
    let nz = e1x * e2y - e1y * e2x;
    const len = Math.hypot(nx, ny, nz);
    if (len > 1e-12) { nx /= len; ny /= len; nz /= len; } else { nx = 0; ny = 0; nz = 1; }
    const vnx = norm[ia * 3] + norm[ib * 3] + norm[ic * 3];
    const vny = norm[ia * 3 + 1] + norm[ib * 3 + 1] + norm[ic * 3 + 1];
    const vnz = norm[ia * 3 + 2] + norm[ib * 3 + 2] + norm[ic * 3 + 2];
    if (nx * vnx + ny * vny + nz * vnz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    tris[t] = {
      ax, ay, az, bx, by, bz, cx, cy, cz,
      e1x, e1y, e1z, e2x, e2y, e2z,
      nx, ny, nz,
      minX: Math.min(ax, bx, cx), maxX: Math.max(ax, bx, cx),
      minY: Math.min(ay, by, cy), maxY: Math.max(ay, by, cy),
      minZ: Math.min(az, bz, cz), maxZ: Math.max(az, bz, cz),
    };
  }
  return tris;
}

function rayHitTri(
  px: number, py: number, pz: number,
  dx: number, dy: number, dz: number,
  tri: Tri, tMin: number, tMax: number,
): number | null {
  const hx = dy * tri.e2z - dz * tri.e2y;
  const hy = dz * tri.e2x - dx * tri.e2z;
  const hz = dx * tri.e2y - dy * tri.e2x;
  const a = tri.e1x * hx + tri.e1y * hy + tri.e1z * hz;
  if (a > -1e-9 && a < 1e-9) return null;
  const f = 1 / a;
  const sx = px - tri.ax, sy = py - tri.ay, sz = pz - tri.az;
  const u = f * (sx * hx + sy * hy + sz * hz);
  if (u < -1e-4 || u > 1 + 1e-4) return null;
  const qx = sy * tri.e1z - sz * tri.e1y;
  const qy = sz * tri.e1x - sx * tri.e1z;
  const qz = sx * tri.e1y - sy * tri.e1x;
  const v = f * (dx * qx + dy * qy + dz * qz);
  if (v < -1e-4 || u + v > 1 + 1e-4) return null;
  const t = f * (tri.e2x * qx + tri.e2y * qy + tri.e2z * qz);
  return t >= tMin && t <= tMax ? t : null;
}

// Count under-jacket vertices of `sal_body` (excluding exterior props like buttons/pocket_square/tie/hands)
// that poke OUTSIDE (t < 0) a same-facing post-thinned `sal_jacket` triangle.
export function countJacketPokeThroughs(glbBuf: Buffer): {
  jacketTris: number;
  bodyTris: number;
  totalTris: number;
  mainPlusShadowTris: number;
  pokeCount: number;
} {
  const { gltf, readAccessor } = parseGlb(glbBuf);
  const jacketMesh = gltf.meshes.find((m: { name: string }) => m.name === "sal_jacket");
  const bodyMesh = gltf.meshes.find((m: { name: string }) => m.name === "sal_body");
  if (!jacketMesh || !bodyMesh) throw new Error("Missing sal_jacket or sal_body mesh");

  const jacketNode = (gltf.nodes ?? []).find((n: { name?: string }) => n.name === "sal_jacket");
  const shadowDraw = jacketNode?.extras?.shadowDraw as { start: number; count: number } | undefined;
  const jPos = readAccessor(jacketMesh.primitives[0].attributes.POSITION) as Float32Array;
  const jNorm = readAccessor(jacketMesh.primitives[0].attributes.NORMAL) as Float32Array;
  const jIdxAll = readAccessor(jacketMesh.primitives[0].indices) as Uint16Array | Uint32Array;
  const jIdxMain = shadowDraw && shadowDraw.start + shadowDraw.count <= jIdxAll.length ? jIdxAll.subarray(0, shadowDraw.start) : jIdxAll;
  const jTris = buildTris(jPos, jNorm, jIdxMain);

  const bPos = readAccessor(bodyMesh.primitives[0].attributes.POSITION) as Float32Array;
  const bNorm = readAccessor(bodyMesh.primitives[0].attributes.NORMAL) as Float32Array;
  const bCol = readAccessor(bodyMesh.primitives[0].attributes.COLOR_0) as Float32Array;
  const bIdx = readAccessor(bodyMesh.primitives[0].indices) as Uint16Array | Uint32Array;

  // Check torso/lapel/shoulder region above the trousers waistband (Y >= 0.66, where sal_jacket covers
  // shirt/waistcoat/body; excludes exterior props: pocket square, pure-black jacket buttons, hands/cuffs).
  let pokeCount = 0;
  const vCount = bPos.length / 3;
  for (let i = 0; i < vCount; i++) {
    const px = bPos[i * 3], py = bPos[i * 3 + 1], pz = bPos[i * 3 + 2];
    if (py < 0.66 || py > 1.07 || Math.abs(px) > 0.33) continue;
    // Exclude exterior pocket square on Sal's left chest pocket
    if (px > 0.24 && px < 0.34 && py > 0.90 && py < 0.98 && pz > 0.14) continue;
    // Exclude exterior pure-black buttons (sal_buttons: COLOR_0 ≈ [0.01, 0.01, 0.01])
    if (bCol[i * 3] < 0.025 && bCol[i * 3 + 1] < 0.025 && bCol[i * 3 + 2] < 0.025) continue;
    // Only test vertices that sit behind the jacket's side/lapel/back zone (not the open front V)
    if (Math.abs(px) < 0.11 && pz > 0.16 && py < 1.02) continue;

    const vnx = bNorm[i * 3], vny = bNorm[i * 3 + 1], vnz = bNorm[i * 3 + 2];
    // Cast a short ray along -vn (inward): if we hit a same-facing jacket triangle slightly BEHIND this vertex
    // (t in [-0.008, -0.0005]), this body/shirt/waistcoat vertex is poking OUTSIDE the post-thinned jacket!
    let pokes = false;
    for (let t = 0; t < jTris.length; t++) {
      const tri = jTris[t];
      if (px < tri.minX - 0.012 || px > tri.maxX + 0.012) continue;
      if (py < tri.minY - 0.012 || py > tri.maxY + 0.012) continue;
      if (pz < tri.minZ - 0.012 || pz > tri.maxZ + 0.012) continue;
      if (vnx * tri.nx + vny * tri.ny + vnz * tri.nz < 0.25) continue;
      const hitT = rayHitTri(px, py, pz, vnx, vny, vnz, tri, -0.008, -0.0005);
      if (hitT !== null) {
        pokes = true;
        break;
      }
    }
    if (pokes) pokeCount++;
  }

  const jacketTris = jIdxMain.length / 3;
  const jacketShadowTris = shadowDraw && shadowDraw.start + shadowDraw.count <= jIdxAll.length ? shadowDraw.count / 3 : jacketTris;
  const bodyTris = bIdx.length / 3;
  return {
    jacketTris,
    bodyTris,
    totalTris: jacketTris + bodyTris,
    mainPlusShadowTris: jacketTris + jacketShadowTris + bodyTris,
    pokeCount,
  };
}

describe("B479 (2) rough Sal hidden-face cull & jacket overlap clearance", () => {
  it("culls hidden under-jacket faces so 0 overlap vertices poke through post-thinned sal_jacket and triangles decrease", () => {
    const res = countJacketPokeThroughs(readFileSync(ROUGH_PATH));
    expect(res.pokeCount, "0 under-jacket vertices may poke outside post-thinned sal_jacket triangles").toBe(0);
    expect(res.totalTris, "total rough triangles must strictly decrease below pre-cull 7,294").toBeLessThan(PRE_CULL_TRIS);
    expect(res.mainPlusShadowTris, "main + shadow triangles must stay <= 10,000").toBeLessThanOrEqual(MAX_MAIN_PLUS_SHADOW_TRIS);
  });
});
