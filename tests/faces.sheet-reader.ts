import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import * as THREE from "three";

// B1252: Single canonical picture-reader for eye opening, opening shape, lid split, and mouth rows.
// Eye opening (B1252 (1)): straight from the front (+Z -> -Z orthographic z-buffer), eyes looking at
// the viewer (look off), single column through each eyeball's own centre (x = ecx), from the topmost
// to the lowest picture point on that column where the ball is the nearest surface.
// Opening shape (B1252 (2)): greatest visible-ball height anywhere across the eye's columns, its
// ratio to the pupil column's height (shapeRatio = maxH / pupilH), and horizontal offset in D
// (ball diameter). Where shapeRatio > 1.15 in a laughing or smiling face, "the opening's shape" is OPEN.
// Lid split (B1252 (3)): lowerRiseFrac and upperDropFrac measured on the pupil column; prints carry ±0.09.

export interface GlbMesh {
  name: string;
  nodeName: string;
  base: Float32Array;
  indices: Uint32Array;
  part: Uint16Array | null;
  targets: Map<string, Float32Array>;
}

export const readHeadGlb = (filePath: string): Map<string, GlbMesh> => {
  const buf = readFileSync(filePath);
  const jsonLen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jsonLen).toString("utf8"));
  const binOff = 28 + jsonLen;

  const readVec3 = (accIdx: number): Float32Array => {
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
        const idx =
          ctype === 5123
            ? buf.readUInt16LE(idxStart + k * 2)
            : ctype === 5125
              ? buf.readUInt32LE(idxStart + k * 4)
              : buf.readUInt8(idxStart + k);
        const vo = valStart + k * 12;
        out[idx * 3] = buf.readFloatLE(vo);
        out[idx * 3 + 1] = buf.readFloatLE(vo + 4);
        out[idx * 3 + 2] = buf.readFloatLE(vo + 8);
      }
    }
    return out;
  };

  const readScalar = (accIdx: number): Uint16Array => {
    const acc = gltf.accessors[accIdx];
    const bv = gltf.bufferViews[acc.bufferView];
    const start = binOff + (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
    const elemSize = acc.componentType === 5126 || acc.componentType === 5125 ? 4 : acc.componentType === 5123 ? 2 : 1;
    const stride = bv.byteStride ?? elemSize;
    const out = new Uint16Array(acc.count);
    for (let i = 0; i < acc.count; i++) {
      const off = start + i * stride;
      out[i] =
        acc.componentType === 5126
          ? Math.round(buf.readFloatLE(off))
          : acc.componentType === 5123
            ? buf.readUInt16LE(off)
            : acc.componentType === 5125
              ? buf.readUInt32LE(off)
              : buf.readUInt8(off);
    }
    return out;
  };

  const readIndices = (accIdx: number): Uint32Array => {
    const acc = gltf.accessors[accIdx];
    const bv = gltf.bufferViews[acc.bufferView];
    const start = binOff + (bv.byteOffset ?? 0) + (acc.byteOffset ?? 0);
    const out = new Uint32Array(acc.count);
    for (let i = 0; i < acc.count; i++) {
      out[i] =
        acc.componentType === 5123
          ? buf.readUInt16LE(start + i * 2)
          : acc.componentType === 5125
            ? buf.readUInt32LE(start + i * 4)
            : buf.readUInt8(start + i);
    }
    return out;
  };

  const nodes: Array<{
    name?: string;
    mesh?: number;
    children?: number[];
    matrix?: number[];
    translation?: [number, number, number];
    rotation?: [number, number, number, number];
    scale?: [number, number, number];
  }> = gltf.nodes ?? [];
  const parent = new Map<number, number>();
  for (let i = 0; i < nodes.length; i++) {
    for (const ch of nodes[i]!.children ?? []) parent.set(ch, i);
  }
  const localMat = (ni: number): THREE.Matrix4 => {
    const nd = nodes[ni];
    const m = new THREE.Matrix4();
    if (!nd) return m;
    if (nd.matrix && nd.matrix.length === 16) {
      m.fromArray(nd.matrix);
      return m;
    }
    const t = nd.translation ?? [0, 0, 0];
    const r = nd.rotation ?? [0, 0, 0, 1];
    const s = nd.scale ?? [1, 1, 1];
    return m.compose(
      new THREE.Vector3(t[0], t[1], t[2]),
      new THREE.Quaternion(r[0], r[1], r[2], r[3]),
      new THREE.Vector3(s[0], s[1], s[2]),
    );
  };
  const worldMat = (ni: number): THREE.Matrix4 => {
    const chain: number[] = [];
    let cur: number | undefined = ni;
    while (cur !== undefined) {
      chain.push(cur);
      cur = parent.get(cur);
    }
    const out = new THREE.Matrix4();
    for (let i = chain.length - 1; i >= 0; i--) out.multiply(localMat(chain[i]!));
    return out;
  };

  const byName = new Map<string, GlbMesh>();
  const tmpV = new THREE.Vector3();
  for (let ni = 0; ni < nodes.length; ni++) {
    const nd = nodes[ni]!;
    if (nd.mesh === undefined) continue;
    const m = gltf.meshes[nd.mesh];
    const nodeName: string = nd.name ?? m.name ?? "";
    const name: string = m.name ?? nd.name ?? "";
    const wMat = worldMat(ni);
    const prims = m.primitives ?? [];
    const baseParts: Float32Array[] = [];
    const idxParts: Uint32Array[] = [];
    const partParts: Array<Uint16Array | null> = [];
    let hasPart = false;
    let totalBase = 0;
    let totalIdx = 0;
    for (const prim of prims) {
      const pBase = readVec3(prim.attributes.POSITION);
      for (let i = 0; i < pBase.length; i += 3) {
        tmpV.set(pBase[i]!, pBase[i + 1]!, pBase[i + 2]!).applyMatrix4(wMat);
        pBase[i] = tmpV.x;
        pBase[i + 1] = tmpV.y;
        pBase[i + 2] = tmpV.z;
      }
      const pIdx = prim.indices !== undefined ? readIndices(prim.indices) : new Uint32Array(0);
      const pPart = prim.attributes._PART !== undefined ? readScalar(prim.attributes._PART) : null;
      if (pPart) hasPart = true;
      baseParts.push(pBase);
      idxParts.push(pIdx);
      partParts.push(pPart);
      totalBase += pBase.length;
      totalIdx += pIdx.length;
    }
    const base = new Float32Array(totalBase);
    const indices = new Uint32Array(totalIdx);
    const part = hasPart ? new Uint16Array(totalBase / 3) : null;
    let bOff = 0;
    let iOff = 0;
    for (let pi = 0; pi < baseParts.length; pi++) {
      const pBase = baseParts[pi]!;
      const pIdx = idxParts[pi]!;
      const vBase = bOff / 3;
      base.set(pBase, bOff);
      if (part && partParts[pi]) part.set(partParts[pi]!.subarray(0, pBase.length / 3), vBase);
      for (let k = 0; k < pIdx.length; k++) indices[iOff + k] = pIdx[k]! + vBase;
      bOff += pBase.length;
      iOff += pIdx.length;
    }
    const targetNames: string[] = m.extras?.targetNames ?? [];
    const targets = new Map<string, Float32Array>();
    for (let ti = 0; ti < targetNames.length; ti++) {
      const tn = targetNames[ti];
      if (!tn) continue;
      let any = false;
      const merged = new Float32Array(totalBase);
      let mOff = 0;
      for (let pi = 0; pi < prims.length; pi++) {
        const posAcc = prims[pi]?.targets?.[ti]?.POSITION;
        if (posAcc !== undefined) {
          const td = readVec3(posAcc);
          const e = wMat.elements;
          const m00 = e[0]!, m01 = e[4]!, m02 = e[8]!;
          const m10 = e[1]!, m11 = e[5]!, m12 = e[9]!;
          const m20 = e[2]!, m21 = e[6]!, m22 = e[10]!;
          for (let i = 0; i < td.length; i += 3) {
            const dx = td[i]!, dy = td[i + 1]!, dz = td[i + 2]!;
            td[i] = m00 * dx + m01 * dy + m02 * dz;
            td[i + 1] = m10 * dx + m11 * dy + m12 * dz;
            td[i + 2] = m20 * dx + m21 * dy + m22 * dz;
          }
          merged.set(td, mOff);
          any = true;
        }
        mOff += baseParts[pi]!.length;
      }
      if (any) targets.set(tn, merged);
    }
    byName.set(nodeName || name, { name, nodeName, base, indices, part, targets });
  }
  return byName;
};

export const deformMesh = (mesh: GlbMesh, weights: Record<string, number>): Float32Array => {
  const out = new Float32Array(mesh.base);
  for (const [name, w] of Object.entries(weights)) {
    if (!w) continue;
    const d = mesh.targets.get(name);
    if (!d) continue;
    const n = Math.min(out.length, d.length);
    for (let i = 0; i < n; i++) out[i] = out[i]! + d[i]! * w;
  }
  return out;
};

export const rasterizeZBuffer = (
  pos: Float32Array,
  indices: Uint32Array,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  step: number,
) => {
  const nx = Math.ceil((x1 - x0) / step);
  const ny = Math.ceil((y1 - y0) / step);
  const zbuf = new Float32Array(nx * ny).fill(-1e9);
  for (let t = 0; t < indices.length; t += 3) {
    const i0 = indices[t]! * 3;
    const i1 = indices[t + 1]! * 3;
    const i2 = indices[t + 2]! * 3;
    const ax = pos[i0]!, ay = pos[i0 + 1]!, az = pos[i0 + 2]!;
    const bx = pos[i1]!, by = pos[i1 + 1]!, bz = pos[i1 + 2]!;
    const cx = pos[i2]!, cy = pos[i2 + 1]!, cz = pos[i2 + 2]!;
    const minX = Math.min(ax, bx, cx), maxX = Math.max(ax, bx, cx);
    const minY = Math.min(ay, by, cy), maxY = Math.max(ay, by, cy);
    if (maxX < x0 || minX > x1 || maxY < y0 || minY > y1) continue;
    const ix0 = Math.max(0, Math.floor((minX - x0) / step));
    const ix1 = Math.min(nx - 1, Math.ceil((maxX - x0) / step));
    const iy0 = Math.max(0, Math.floor((minY - y0) / step));
    const iy1 = Math.min(ny - 1, Math.ceil((maxY - y0) / step));
    const denom = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    if (Math.abs(denom) < 1e-12) continue;
    const inv = 1 / denom;
    for (let iy = iy0; iy <= iy1; iy++) {
      const py = y0 + (iy + 0.5) * step;
      for (let ix = ix0; ix <= ix1; ix++) {
        const px = x0 + (ix + 0.5) * step;
        const w0 = ((by - cy) * (px - cx) + (cx - bx) * (py - cy)) * inv;
        if (w0 < -1e-4) continue;
        const w1 = ((cy - ay) * (px - cx) + (ax - cx) * (py - cy)) * inv;
        if (w1 < -1e-4) continue;
        const w2 = 1 - w0 - w1;
        if (w2 < -1e-4) continue;
        const z = w0 * az + w1 * bz + w2 * cz;
        const k = iy * nx + ix;
        if (z > zbuf[k]!) zbuf[k] = z;
      }
    }
  }
  return { zbuf, nx, ny };
};

export interface EyeColumnReading {
  /** Ball centre X/Y (m) and diameter D (m). */
  ecx: number;
  ecy: number;
  eyeD: number;
  /** Topmost and lowest visible-ball Y (m) on the pupil column (x = ecx). */
  topY: number;
  botY: number;
  /** Pupil-column visible-ball height (mm). */
  heightMm: number;
  /** Horizontal span of visible-ball columns (mm). */
  widthMm: number;
  /** heightMm / widthMm (open_h / eye_w on the orthographic eyeball-vs-head z-buffer). */
  openOverWidth: number;
  /** Greatest visible-ball height anywhere across the eye (mm). */
  maxHeightMm: number;
  /** maxHeightMm / heightMm (> 1.15 in smile/laugh => "the opening's shape" OPEN). */
  shapeRatio: number;
  /** Horizontal offset of the greatest-height column from the pupil column, in ball diameters D. */
  maxOffsetD: number;
  /** Iris visibility fraction on the front-facing orthographic projection. */
  irisCovPct: number;
}

export interface EyeComparisonReading {
  rest: EyeColumnReading;
  expr: EyeColumnReading;
  /** expr.heightMm / rest.heightMm (B1252 (1) deciding number). */
  ratio: number;
  /** (expr.botY - rest.botY) / (rest.topY - rest.botY), ±0.09 give-or-take (B1252 (3)). */
  lowerRiseFrac: number;
  /** (rest.topY - expr.topY) / (rest.topY - rest.botY), ±0.09 give-or-take (B1252 (3)). */
  upperDropFrac: number;
  /** (rest.topY - expr.topY) / irisD. */
  upperDropIris: number;
}

export interface MouthColumnReading {
  /** Inner lip-seam gap at rest (mm), skin vertices only (spanning across the teeth). */
  mouthGapRestMm: number;
  /** Inner lip-seam gap in expression (mm), skin vertices only (spanning across the teeth). */
  mouthGapMm: number;
  /** mouthGapMm / iodMm. */
  mouthGapIod: number;
  /** Outer lip-to-lip opening delta (mm), including lips' thickness (B1252 (4)). */
  dMouthOpenMm: number;
  /** dMouthOpenMm / iodMm (B1252 (4) deciding number). */
  dMouthOpenIod: number;
  /** Legacy inner-seam delta (mm) printed beside dMouthOpen for comparison. */
  dMouthSeamMm: number;
}

export interface HeadPicturePair {
  glbPath: string;
  head: GlbMesh;
  eyeL: GlbMesh;
  eyeR: GlbMesh;
  /** Inter-eyeball centre distance (mm). */
  iodMm: number;
  /** Head width (m). */
  headW: number;
  /** Pre-rasterized rest z-buffers for both eyes. */
  measureBothEyes: (pos: Float32Array) => { L: EyeComparisonReading; R: EyeComparisonReading };
  /** B1252 (4): mouth opening (with lips' thickness) and lip gap (with teeth) on middle column. */
  measureMouth: (pos: Float32Array) => MouthColumnReading;
}

const IRIS_RAD = 0.38;
export const SPLIT_GIVE_OR_TAKE = 0.09;
export const OPENING_SHAPE_BAR = 1.15;

export const loadHeadPictureReader = (glbPath: string): HeadPicturePair => {
  const meshes = readHeadGlb(glbPath);
  let head: GlbMesh | undefined;
  let eyeL: GlbMesh | undefined;
  let eyeR: GlbMesh | undefined;
  for (const m of meshes.values()) {
    if (!head || m.base.length > head.base.length) head = m;
    if (/^(?:eyeball_l|eye_l|left_?eye)(?:\.\d+)?$/i.test(m.nodeName) || /^(?:eyeball_l|eye_l|left_?eye)(?:\.\d+)?$/i.test(m.name)) eyeL = m;
    if (/^(?:eyeball_r|eye_r|right_?eye)(?:\.\d+)?$/i.test(m.nodeName) || /^(?:eyeball_r|eye_r|right_?eye)(?:\.\d+)?$/i.test(m.name)) eyeR = m;
  }
  if (!head || !eyeL || !eyeR) throw new Error(`Missing head or eyeballs in ${glbPath}`);

  let minX = Infinity, maxX = -Infinity;
  for (let i = 0; i < head.base.length; i += 3) {
    const x = head.base[i]!;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
  }
  const headW = maxX - minX;

  const prepEye = (eye: GlbMesh) => {
    let eMinX = Infinity, eMaxX = -Infinity, eMinY = Infinity, eMaxY = -Infinity;
    for (let i = 0; i < eye.base.length; i += 3) {
      const x = eye.base[i]!, y = eye.base[i + 1]!;
      if (x < eMinX) eMinX = x;
      if (x > eMaxX) eMaxX = x;
      if (y < eMinY) eMinY = y;
      if (y > eMaxY) eMaxY = y;
    }
    const ecx = (eMinX + eMaxX) / 2;
    const ecy = (eMinY + eMaxY) / 2;
    const eyeD = Math.max(eMaxX - eMinX, eMaxY - eMinY);
    const eyeR = eyeD / 2;
    const irisR = eyeR * IRIS_RAD;
    const irisD = 2 * irisR;
    const step = 0.0005;
    const x0 = ecx - eyeR * 1.4, x1 = ecx + eyeR * 1.4;
    const y0 = ecy - eyeR * 1.1, y1 = ecy + eyeR * 1.1;
    const zEye = rasterizeZBuffer(eye.base, eye.indices, x0, x1, y0, y1, step);
    const zRest = rasterizeZBuffer(head!.base, head!.indices, x0, x1, y0, y1, step);

    const readOnZ = (zHead: Float32Array): EyeColumnReading => {
      const { nx, ny, zbuf: ze } = zEye;
      const cxIdx = Math.max(0, Math.min(nx - 1, Math.round((ecx - x0) / step - 0.5)));
      const colSpan = (ix: number) => {
        let topY = -Infinity, botY = Infinity;
        for (let iy = 0; iy < ny; iy++) {
          const k = iy * nx + ix;
          if (ze[k]! > -1e8 && ze[k]! >= zHead[k]! - 1e-4) {
            const y = y0 + (iy + 0.5) * step;
            if (y > topY) topY = y;
            if (y < botY) botY = y;
          }
        }
        return { topY, botY, h: topY > botY ? topY - botY : 0 };
      };
      const pupil = colSpan(cxIdx);
      let maxH = 0;
      let maxIx = cxIdx;
      let minVisIx = nx;
      let maxVisIx = -1;
      for (let ix = 0; ix < nx; ix++) {
        const s = colSpan(ix);
        if (s.h > 0) {
          if (ix < minVisIx) minVisIx = ix;
          if (ix > maxVisIx) maxVisIx = ix;
        }
        if (s.h > maxH) {
          maxH = s.h;
          maxIx = ix;
        }
      }
      const visW = maxVisIx >= minVisIx ? (maxVisIx - minVisIx + 1) * step : 0;
      const maxX = x0 + (maxIx + 0.5) * step;
      const maxOffsetD = eyeD > 0 ? (maxX - ecx) / eyeD : 0;
      const shapeRatio = pupil.h > 0 ? maxH / pupil.h : (maxH > 0 ? Infinity : 1);

      let irisTot = 0, irisVis = 0;
      for (let iy = 0; iy < ny; iy++) {
        const py = y0 + (iy + 0.5) * step;
        for (let ix = 0; ix < nx; ix++) {
          const px = x0 + (ix + 0.5) * step;
          const dx = px - ecx, dy = py - ecy;
          if (dx * dx + dy * dy <= irisR * irisR) {
            irisTot++;
            const k = iy * nx + ix;
            if (ze[k]! > -1e8 && ze[k]! >= zHead[k]! - 1e-4) irisVis++;
          }
        }
      }
      return {
        ecx,
        ecy,
        eyeD,
        topY: pupil.topY,
        botY: pupil.botY,
        heightMm: pupil.h * 1000,
        widthMm: visW * 1000,
        openOverWidth: visW > 0 ? pupil.h / visW : 0,
        maxHeightMm: maxH * 1000,
        shapeRatio,
        maxOffsetD,
        irisCovPct: irisTot > 0 ? (1 - irisVis / irisTot) * 100 : 100,
      };
    };

    const rest = readOnZ(zRest.zbuf);
    const compare = (pos: Float32Array): EyeComparisonReading => {
      const zExpr = rasterizeZBuffer(pos, head!.indices, x0, x1, y0, y1, step);
      const expr = readOnZ(zExpr.zbuf);
      const restOpen = rest.topY > rest.botY ? rest.topY - rest.botY : 0;
      const exprOpen = expr.topY > expr.botY ? expr.topY - expr.botY : 0;
      return {
        rest,
        expr,
        ratio: restOpen > 0 ? exprOpen / restOpen : 0,
        lowerRiseFrac: restOpen > 0 && exprOpen > 0 ? (expr.botY - rest.botY) / restOpen : 0,
        upperDropFrac: restOpen > 0 && exprOpen > 0 ? (rest.topY - expr.topY) / restOpen : 0,
        upperDropIris: irisD > 0 && exprOpen > 0 ? (rest.topY - expr.topY) / irisD : 0,
      };
    };
    return { ecx, ecy, compare };
  };

  const pL = prepEye(eyeL);
  const pR = prepEye(eyeR);
  const iodMm = Math.hypot(pL.ecx - pR.ecx, pL.ecy - pR.ecy) * 1000;
  const ecy = (pL.ecy + pR.ecy) / 2;

  // Precompute middle-column skin lip sets for B1252 (4):
  // - mouthGap: inner upper-lip bottom to inner lower-lip top (skin _PART === 0, spanning across the teeth).
  // - dMouthOpen: outer upper-lip vermilion to outer lower-lip vermilion delta (includes lips' thickness).
  let minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < head.base.length; i += 3) {
    const z = head.base[i + 2]!;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  const zMid = (minZ + maxZ) / 2;
  const jawD = head.targets.get("jawOpen");
  const upSkin: number[] = [];
  const loSkin: number[] = [];
  for (let i = 0; i < head.base.length; i += 3) {
    const rx = head.base[i]!, ry = head.base[i + 1]!, rz = head.base[i + 2]!;
    if (Math.abs(rx) >= 0.008 || ry >= ecy - 0.045 || ry <= ecy - 0.145 || rz <= zMid + 0.04) continue;
    if (head.part && head.part[i / 3] !== 0) continue;
    const jdy = jawD ? jawD[i + 1]! : 0;
    if (jdy > -0.004) upSkin.push(i);
    if (jdy < -0.008) loSkin.push(i);
  }
  const uSeam = upSkin.filter((i) => head!.base[i + 1]! < ecy - 0.060);
  let lMaxZ = -Infinity;
  for (const i of loSkin) if (head.base[i + 2]! > lMaxZ) lMaxZ = head.base[i + 2]!;
  const lFront = loSkin.filter((i) => head!.base[i + 2]! > lMaxZ - 0.006);
  const lRestY = lFront.length > 0 ? Math.max(...lFront.map((i) => head!.base[i + 1]!)) : -Infinity;
  const uFront = uSeam.filter((i) => head!.base[i + 2]! > lMaxZ - 0.006 && head!.base[i + 1]! >= lRestY - 0.002);
  const uRestY = uFront.length > 0 ? Math.min(...uFront.map((i) => head!.base[i + 1]!)) : Infinity;
  const uOuter = uFront.filter((i) => head!.base[i + 1]! >= uRestY + 0.005 && head!.base[i + 1]! <= uRestY + 0.014);
  const lOuter = loSkin.filter((i) => head!.base[i + 2]! > lMaxZ - 0.010 && head!.base[i + 1]! <= lRestY - 0.005 && head!.base[i + 1]! >= lRestY - 0.016);
  const avgY = (arr: Float32Array, idx: number[], fallback: number) =>
    idx.length > 0 ? idx.reduce((s, i) => s + arr[i + 1]!, 0) / idx.length : fallback;
  const uOutRest = avgY(head.base, uOuter, uRestY);
  const lOutRest = avgY(head.base, lOuter, lRestY);

  const measureMouth = (pos: Float32Array): MouthColumnReading => {
    if (uFront.length === 0 || lFront.length === 0) {
      return { mouthGapRestMm: 0, mouthGapMm: 0, mouthGapIod: 0, dMouthOpenMm: 0, dMouthOpenIod: 0, dMouthSeamMm: 0 };
    }
    const uPeakY = Math.min(...uFront.map((i) => pos[i + 1]!));
    const lPeakY = Math.max(...lFront.map((i) => pos[i + 1]!));
    const mouthGapRestMm = Math.max(0, (uRestY - lRestY) * 1000);
    const mouthGapMm = Math.max(0, (uPeakY - lPeakY) * 1000);
    const dMouthSeamMm = mouthGapMm - mouthGapRestMm;
    const uOutPeak = avgY(pos, uOuter, uPeakY);
    const lOutPeak = avgY(pos, lOuter, lPeakY);
    const dMouthOpenMm = ((uOutPeak - lOutPeak) - (uOutRest - lOutRest)) * 1000;
    return {
      mouthGapRestMm,
      mouthGapMm,
      mouthGapIod: iodMm > 0 ? mouthGapMm / iodMm : 0,
      dMouthOpenMm,
      dMouthOpenIod: iodMm > 0 ? dMouthOpenMm / iodMm : 0,
      dMouthSeamMm,
    };
  };

  return {
    glbPath,
    head,
    eyeL,
    eyeR,
    iodMm,
    headW,
    measureBothEyes: (pos: Float32Array) => ({ L: pL.compare(pos), R: pR.compare(pos) }),
    measureMouth,
  };
};

// B1429 (5) / B1438 (1): ONE rule for all three heads — set each side's vertical brow window from that
// head's own brow hair at rest (10 barycentric samples per front-facing triangle so film and rough
// agree within <= 4 mm; darkest 2mm bin in [12, 56] mm expanded across contiguous bins below
// min(0.80 * skin, 0.55 * (min + skin))).
const browWindowCache = new Map<string, { L: [number, number]; R: [number, number] }>();

const browHairWindowForGlb = (glbPath: string): { L: [number, number]; R: [number, number] } => {
  const hit = browWindowCache.get(glbPath);
  if (hit) return hit;
  const py = `
import json, struct, io, sys
import numpy as np
from PIL import Image
with open(sys.argv[1], 'rb') as f: data = f.read()
jlen, _ = struct.unpack('<II', data[12:20])
gltf = json.loads(data[20:20+jlen])
off = 20 + jlen
blen, _ = struct.unpack('<II', data[off:off+8])
buf = data[off+8:off+8+blen]
def read_acc(idx):
    acc = gltf['accessors'][idx]
    cm = {5126: np.float32, 5123: np.uint16, 5125: np.uint32, 5121: np.uint8}
    nm = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
    dt, cnt = cm[acc['componentType']], nm[acc['type']]
    bv = gltf['bufferViews'][acc['bufferView']]
    boff = bv.get('byteOffset', 0) + acc.get('byteOffset', 0)
    arr = np.frombuffer(buf, dtype=dt, count=acc['count']*cnt, offset=boff).copy()
    return arr.reshape(acc['count'], cnt) if cnt > 1 else arr
ec, head = {}, None
for n in gltf['nodes']:
    if 'mesh' not in n: continue
    m = gltf['meshes'][n['mesh']]
    nm = n.get('name', '')
    if 'head' in nm.lower() or 'head' in m.get('name','').lower(): head = m
    elif nm in ('eyeball_L', 'eyeball_R'):
        p = read_acc(m['primitives'][0]['attributes']['POSITION'])
        ec[nm] = (p * np.array(n.get('scale',[1,1,1])) + np.array(n.get('translation',[0,0,0]))).mean(axis=0)
prim = head['primitives'][0]
pos = read_acc(prim['attributes']['POSITION']).astype(np.float64)
uv = read_acc(prim['attributes']['TEXCOORD_0']).astype(np.float64)
idx = read_acc(prim['indices']).reshape(-1, 3)
mat = gltf['materials'][prim['material']]
img_idx = gltf['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']
bv = gltf['bufferViews'][gltf['images'][img_idx]['bufferView']]
tex = np.array(Image.open(io.BytesIO(buf[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']])).convert('RGB'), dtype=np.float32)/255.0
H, W, _ = tex.shape
tri_p = pos[idx]
tri_uv = uv[idx]
bary = np.array([
    [1,0,0],[0,1,0],[0,0,1],
    [0.5,0.5,0],[0.5,0,0.5],[0,0.5,0.5],
    [1/3,1/3,1/3],[0.6,0.2,0.2],[0.2,0.6,0.2],[0.2,0.2,0.6]
], dtype=np.float64)
out = {}
for side in ('L', 'R'):
    e = ec['eyeball_' + side]
    sgn = 1 if side == 'L' else -1
    c = tri_p.mean(axis=1)
    tmask = (c[:,2] > e[2]-0.020) & (c[:,0]*sgn > 0.002) & (c[:,0]*sgn < 0.078) & (c[:,1] > e[1]+0.004) & (c[:,1] < e[1]+0.068)
    pts = np.einsum('bk,tkd->tbd', bary, tri_p[tmask]).reshape(-1, 3)
    puv = np.einsum('bk,tkd->tbd', bary, tri_uv[tmask]).reshape(-1, 2)
    pmask = (pts[:,2] > e[2]-0.010) & (pts[:,0]*sgn > 0.010) & (pts[:,0]*sgn < 0.068) & (pts[:,1] > e[1]+0.012) & (pts[:,1] < e[1]+0.058)
    pts, puv = pts[pmask], puv[pmask]
    rgb = tex[np.clip((puv[:,1]%1)*(H-1),0,H-1).astype(int), np.clip((puv[:,0]%1)*(W-1),0,W-1).astype(int)]
    ll = 0.2126*rgb[:,0] + 0.7152*rgb[:,1] + 0.0722*rgb[:,2]
    dy_mm = (pts[:, 1] - e[1]) * 1000.0
    skin = float(np.percentile(ll, 85))
    bin_ys = list(range(12, 56, 2))
    bin_lums = [float(ll[(dy_mm>=y)&(dy_mm<y+2)].mean()) if ((dy_mm>=y)&(dy_mm<y+2)).any() else skin for y in bin_ys]
    min_i = int(np.argmin(bin_lums))
    thr = min(skin * 0.80, (bin_lums[min_i] + skin) * 0.55)
    lo_i = min_i
    while lo_i > 0 and bin_lums[lo_i-1] <= thr: lo_i -= 1
    hi_i = min_i
    while hi_i < len(bin_ys)-1 and bin_lums[hi_i+1] <= thr: hi_i += 1
    out[side] = [bin_ys[lo_i] / 1000.0, (bin_ys[hi_i] + 2) / 1000.0]
print(json.dumps(out))
`;
  const parsed = JSON.parse(execFileSync("python3", ["-c", py, glbPath], { encoding: "utf8" }).trim()) as {
    L: [number, number];
    R: [number, number];
  };
  browWindowCache.set(glbPath, parsed);
  return parsed;
};

export interface BrowSideReading {
  inner: number;
  mid: number;
  outer: number;
  mean: number;
  windowMm: [number, number];
}

export const measureBrowRidgeMeans = (
  reader: HeadPicturePair,
  pos: Float32Array,
): { L: BrowSideReading; R: BrowSideReading } => {
  const h = reader.head;
  const eyeCenter = (e: { base: Float32Array }) => {
    let sx = 0, sy = 0, sz = 0;
    const n = e.base.length / 3;
    for (let i = 0; i < e.base.length; i += 3) {
      sx += e.base[i]!;
      sy += e.base[i + 1]!;
      sz += e.base[i + 2]!;
    }
    return [sx / n, sy / n, sz / n] as const;
  };
  const eL = eyeCenter(reader.eyeL);
  const eR = eyeCenter(reader.eyeR);
  const iodM = reader.iodMm / 1000;
  const windows = browHairWindowForGlb(reader.glbPath);
  const readSide = (side: "L" | "R"): BrowSideReading => {
    const ec = side === "L" ? eL : eR;
    const sign = side === "L" ? 1 : -1;
    const [yLo, yHi] = windows[side];
    const idxs: number[] = [];
    for (let i = 0; i < h.base.length / 3; i++) {
      // B1527 (3): read all points under the painted brow in the head's own picture, whatever their _PART.
      const x = h.base[i * 3]!, y = h.base[i * 3 + 1]!, z = h.base[i * 3 + 2]!;
      if (z > ec[2] - 0.01 && y >= ec[1] + yLo && y <= ec[1] + yHi && x * sign > 0.010 && x * sign < 0.068) {
        idxs.push(i);
      }
    }
    const xs = idxs.map((i) => Math.abs(h.base[i * 3]!));
    const xMin = Math.min(...xs);
    const span = Math.max(1e-6, Math.max(...xs) - xMin);
    const thirds: [number[], number[], number[]] = [[], [], []];
    for (const i of idxs) {
      const t = (Math.abs(h.base[i * 3]!) - xMin) / span;
      thirds[t < 1 / 3 ? 0 : t < 2 / 3 ? 1 : 2].push(i);
    }
    const meanDy = (arr: number[]) =>
      arr.reduce((s, i) => s + (pos[i * 3 + 1]! - h.base[i * 3 + 1]!), 0) / ((arr.length || 1) * iodM);
    const inner = meanDy(thirds[0]);
    const mid = meanDy(thirds[1]);
    const outer = meanDy(thirds[2]);
    return { inner, mid, outer, mean: (inner + mid + outer) / 3, windowMm: [yLo * 1000, yHi * 1000] };
  };
  return { L: readSide("L"), R: readSide("R") };
};
