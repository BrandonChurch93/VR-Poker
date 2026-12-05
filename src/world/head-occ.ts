// Load-time per-vertex overhead-light occlusion for rough-tier heads (B615 (3) & B672 (2) Road A two-bake trial).
// Bakes two 160x160 light-space depth-buffer occlusion factors per head at load time:
//   1. aHeadOccRest  — rest pose along men[seat].top direction
//   2. aHeadOccLaugh — head pitched back by LAUGH_PEAK_RAD (22 deg) relative to men[seat].top
// Modulates directDiffuse by mix(1.0, mix(vHeadOccRest, vHeadOccLaugh, uHeadOccBlend), uHeadOccLamp).
// Zero extra draw calls, zero effect when lamp=0.
import * as THREE from "three";

export type HeadOccTiming = Partial<Record<"sal" | "vince" | "donnie", number>>;

export interface HeadOccHandle {
  ms: number;
  headMesh: THREE.Mesh;
  restPitchRad: number;
  uBlend: { value: number };
}

export const LAUGH_PEAK_DEG = 22;
export const LAUGH_PEAK_RAD = THREE.MathUtils.degToRad(LAUGH_PEAK_DEG);

const DEPTH_RES = 160;
const DEPTH_BIAS = 0.0022;
const OCC_FLOOR = 0.22;

const _v0 = new THREE.Vector3();
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _u = new THREE.Vector3();
const _v = new THREE.Vector3();
const _w = new THREE.Vector3();
const _up = new THREE.Vector3();
const _fwd = new THREE.Vector3();
const _headX = new THREE.Vector3();
const _lightLaugh = new THREE.Vector3();
const _q = new THREE.Quaternion();

/** Head world-space pitch-back in radians (positive when head tilts backward / looks up). */
export const headWorldPitchBackRad = (headMesh: THREE.Mesh): number => {
  headMesh.updateWorldMatrix(true, false);
  const e = headMesh.matrixWorld.elements;
  // Column 2 of matrixWorld is head-local +Z (face forward) in world space.
  _fwd.set(e[8], e[9], e[10]);
  const len = _fwd.length();
  if (len < 1e-6) return 0;
  return Math.asin(Math.max(-1, Math.min(1, _fwd.y / len)));
};

const edgeFn = (ax: number, ay: number, bx: number, by: number, cx: number, cy: number): number =>
  (cx - ax) * (by - ay) - (cy - ay) * (bx - ax);

const bakePass = (
  receivers: THREE.Mesh[],
  casters: THREE.Mesh[],
  lightDirWorld: THREE.Vector3,
  depth: Float32Array,
  attrName: string,
): void => {
  _w.copy(lightDirWorld).normalize();
  _up.set(0, 0, 1);
  if (Math.abs(_w.dot(_up)) > 0.95) _up.set(1, 0, 0);
  _u.crossVectors(_up, _w).normalize();
  _v.crossVectors(_w, _u).normalize();

  let minU = Infinity, maxU = -Infinity;
  let minV = Infinity, maxV = -Infinity;
  let minW = Infinity, maxW = -Infinity;

  const visit = (mesh: THREE.Mesh, fn: (x: number, y: number, z: number) => void): void => {
    const pos = mesh.geometry.getAttribute("position") as THREE.BufferAttribute | undefined;
    if (!pos) return;
    const mat = mesh.matrixWorld;
    for (let i = 0; i < pos.count; i++) {
      _v0.fromBufferAttribute(pos, i).applyMatrix4(mat);
      fn(_v0.x, _v0.y, _v0.z);
    }
  };

  for (const m of casters) {
    visit(m, (x, y, z) => {
      const pu = x * _u.x + y * _u.y + z * _u.z;
      const pv = x * _v.x + y * _v.y + z * _v.z;
      const pw = x * _w.x + y * _w.y + z * _w.z;
      if (pu < minU) minU = pu; if (pu > maxU) maxU = pu;
      if (pv < minV) minV = pv; if (pv > maxV) maxV = pv;
      if (pw < minW) minW = pw; if (pw > maxW) maxW = pw;
    });
  }
  const pad = 0.008;
  minU -= pad; maxU += pad;
  minV -= pad; maxV += pad;
  const invSpanU = (DEPTH_RES - 1) / Math.max(1e-5, maxU - minU);
  const invSpanV = (DEPTH_RES - 1) / Math.max(1e-5, maxV - minV);

  depth.fill(-Infinity);

  for (const m of casters) {
    const pos = m.geometry.getAttribute("position") as THREE.BufferAttribute | undefined;
    if (!pos) continue;
    const idx = m.geometry.getIndex();
    const triCount = idx ? idx.count / 3 : pos.count / 3;
    const mat = m.matrixWorld;
    for (let t = 0; t < triCount; t++) {
      const i0 = idx ? idx.getX(t * 3) : t * 3;
      const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
      const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
      _v0.fromBufferAttribute(pos, i0).applyMatrix4(mat);
      _v1.fromBufferAttribute(pos, i1).applyMatrix4(mat);
      _v2.fromBufferAttribute(pos, i2).applyMatrix4(mat);

      const ax = (_v0.x * _u.x + _v0.y * _u.y + _v0.z * _u.z - minU) * invSpanU;
      const ay = (_v0.x * _v.x + _v0.y * _v.y + _v0.z * _v.z - minV) * invSpanV;
      const az = _v0.x * _w.x + _v0.y * _w.y + _v0.z * _w.z;
      const bx = (_v1.x * _u.x + _v1.y * _u.y + _v1.z * _u.z - minU) * invSpanU;
      const by = (_v1.x * _v.x + _v1.y * _v.y + _v1.z * _v.z - minV) * invSpanV;
      const bz = _v1.x * _w.x + _v1.y * _w.y + _v1.z * _w.z;
      const cx = (_v2.x * _u.x + _v2.y * _u.y + _v2.z * _u.z - minU) * invSpanU;
      const cy = (_v2.x * _v.x + _v2.y * _v.y + _v2.z * _v.z - minV) * invSpanV;
      const cz = _v2.x * _w.x + _v2.y * _w.y + _v2.z * _w.z;

      const area = edgeFn(ax, ay, bx, by, cx, cy);
      if (Math.abs(area) < 1e-6) continue;
      const invArea = 1 / area;

      const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx)));
      const x1 = Math.min(DEPTH_RES - 1, Math.ceil(Math.max(ax, bx, cx)));
      const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy)));
      const y1 = Math.min(DEPTH_RES - 1, Math.ceil(Math.max(ay, by, cy)));

      for (let py = y0; py <= y1; py++) {
        const sy = py + 0.5;
        const row = py * DEPTH_RES;
        for (let px = x0; px <= x1; px++) {
          const sx = px + 0.5;
          const w0 = edgeFn(bx, by, cx, cy, sx, sy) * invArea;
          const w1 = edgeFn(cx, cy, ax, ay, sx, sy) * invArea;
          const w2 = 1 - w0 - w1;
          if (w0 >= -1e-4 && w1 >= -1e-4 && w2 >= -1e-4) {
            const z = w0 * az + w1 * bz + w2 * cz;
            if (z > depth[row + px]) depth[row + px] = z;
          }
        }
      }
    }
  }

  for (const m of receivers) {
    const pos = m.geometry.getAttribute("position") as THREE.BufferAttribute | undefined;
    if (!pos) continue;
    const occ = new Float32Array(pos.count);
    const mat = m.matrixWorld;
    for (let i = 0; i < pos.count; i++) {
      _v0.fromBufferAttribute(pos, i).applyMatrix4(mat);
      const gx = (_v0.x * _u.x + _v0.y * _u.y + _v0.z * _u.z - minU) * invSpanU;
      const gy = (_v0.x * _v.x + _v0.y * _v.y + _v0.z * _v.z - minV) * invSpanV;
      const gw = _v0.x * _w.x + _v0.y * _w.y + _v0.z * _w.z;
      const ix = Math.round(gx);
      const iy = Math.round(gy);
      let lit = 0;
      let taps = 0;
      for (let dy = -1; dy <= 1; dy++) {
        const ny = iy + dy;
        if (ny < 0 || ny >= DEPTH_RES) continue;
        const row = ny * DEPTH_RES;
        for (let dx = -1; dx <= 1; dx++) {
          const nx = ix + dx;
          if (nx < 0 || nx >= DEPTH_RES) continue;
          taps++;
          if (gw + DEPTH_BIAS >= depth[row + nx]) lit++;
        }
      }
      const f = taps > 0 ? lit / taps : 1;
      occ[i] = OCC_FLOOR + (1 - OCC_FLOOR) * f;
    }
    m.geometry.setAttribute(attrName, new THREE.BufferAttribute(occ, 1));
  }
};

/**
 * Bake rest-pose and laugh-peak (pitched back 22 deg) overhead-light vertex occlusion
 * onto `receivers` using `casters`, and patch receiver materials to blend them by `uBlend`.
 */
export const bakeHeadVertexOcclusion = (
  headMesh: THREE.Mesh,
  receivers: THREE.Mesh[],
  casters: THREE.Mesh[],
  lightDirWorld: THREE.Vector3,
  uLamp: { value: number },
): HeadOccHandle => {
  const t0 = performance.now();
  const uBlend = { value: 0 };

  for (const m of casters) m.updateWorldMatrix(true, false);
  for (const m of receivers) m.updateWorldMatrix(true, false);

  const restPitchRad = headWorldPitchBackRad(headMesh);
  const depth = new Float32Array(DEPTH_RES * DEPTH_RES);

  // Pass 1: Rest pose (pitch = 0)
  bakePass(receivers, casters, lightDirWorld, depth, "aHeadOccRest");

  // Pass 2: Head pitched back by LAUGH_PEAK_RAD around its local +X axis
  // (equivalent to rotating the world light direction by +LAUGH_PEAK_RAD around head-local +X).
  const e = headMesh.matrixWorld.elements;
  _headX.set(e[0], e[1], e[2]).normalize();
  _q.setFromAxisAngle(_headX, LAUGH_PEAK_RAD);
  _lightLaugh.copy(lightDirWorld).normalize().applyQuaternion(_q).normalize();
  bakePass(receivers, casters, _lightLaugh, depth, "aHeadOccLaugh");

  const taggedMats = new WeakSet<THREE.Material>();
  for (const m of receivers) {
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    for (const mat of mats) {
      if (!mat || taggedMats.has(mat) || (mat.userData as { headOccPatched?: boolean }).headOccPatched) continue;
      taggedMats.add(mat);
      (mat.userData as { headOccPatched?: boolean }).headOccPatched = true;
      const prevCompile = mat.onBeforeCompile;
      const prevKey = mat.customProgramCacheKey?.bind(mat);
      mat.customProgramCacheKey = () => `${prevKey ? prevKey() : ""}|headOcc2v1`;
      mat.onBeforeCompile = (shader, renderer) => {
        prevCompile?.(shader, renderer);
        shader.uniforms.uHeadOccLamp = uLamp;
        shader.uniforms.uHeadOccBlend = uBlend;
        shader.vertexShader = shader.vertexShader
          .replace(
            "#include <common>",
            "#include <common>\nattribute float aHeadOccRest;\nattribute float aHeadOccLaugh;\nvarying float vHeadOccRest;\nvarying float vHeadOccLaugh;",
          )
          .replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\nvHeadOccRest = aHeadOccRest;\nvHeadOccLaugh = aHeadOccLaugh;",
          );
        shader.fragmentShader = shader.fragmentShader
          .replace(
            "#include <common>",
            "#include <common>\nuniform float uHeadOccLamp;\nuniform float uHeadOccBlend;\nvarying float vHeadOccRest;\nvarying float vHeadOccLaugh;",
          )
          .replace(
            "#include <lights_fragment_end>",
            "#include <lights_fragment_end>\nreflectedLight.directDiffuse *= mix(1.0, mix(vHeadOccRest, vHeadOccLaugh, uHeadOccBlend), uHeadOccLamp);",
          );
      };
      mat.needsUpdate = true;
    }
  }

  const prevOnBeforeRender = headMesh.onBeforeRender;
  headMesh.onBeforeRender = function (renderer, scene, camera, geometry, material, group) {
    prevOnBeforeRender?.call(this, renderer, scene, camera, geometry, material, group);
    const dPitch = headWorldPitchBackRad(headMesh) - restPitchRad;
    uBlend.value = Math.max(0, Math.min(1, dPitch / LAUGH_PEAK_RAD));
  };

  return {
    ms: Number((performance.now() - t0).toFixed(2)),
    headMesh,
    restPitchRad,
    uBlend,
  };
};
