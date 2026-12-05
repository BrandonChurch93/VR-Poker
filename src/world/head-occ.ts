// B615 (3) Road A trial (rough tier only, +0 draws, 0 diff at lamp=0):
// Computes a one-shot rest-pose per-vertex overhead-light occlusion attribute (`aHeadOcc`)
// for each man's head and eyeballs using a fast CPU light-space depth buffer rasterized from
// the head (brows, hair, nose) and Sal's cigar as casters.
import * as THREE from "three";

export interface HeadOccTiming {
  sal?: number;
  vince?: number;
  donnie?: number;
}

const SHADOW_RES = 192;
const SHADOW_INTENSITY = 0.55; // Matches film tier's men.<who>.top shadow.intensity (0.55)
const NORMAL_BIAS = 0.0028;
const DEPTH_BIAS = 0.0045;

/**
 * Rasterizes caster triangles into a `res x res` orthographic depth buffer aligned to `lightDir`
 * (unit vector pointing FROM surface TOWARD the overhead light), then samples 3x3 PCF occlusion
 * for every receiver vertex and stores `aHeadOcc` in [1 - SHADOW_INTENSITY, 1].
 */
export function bakeHeadVertexOcclusion(
  receivers: THREE.Mesh[],
  casters: THREE.Mesh[],
  lightDirWorld: THREE.Vector3,
  uHeadOccLamp: { value: number },
): number {
  const t0 = performance.now();
  if (receivers.length === 0 || casters.length === 0) return 0;

  // Build orthonormal light basis (lx, ly, lz) where +lz points toward the light.
  const lz = lightDirWorld.clone().normalize();
  const upRef = Math.abs(lz.y) > 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0);
  const lx = new THREE.Vector3().crossVectors(upRef, lz).normalize();
  const ly = new THREE.Vector3().crossVectors(lz, lx).normalize();

  // Compute tight light-space AABB over all caster vertices in rest world pose.
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;
  const v = new THREE.Vector3();

  for (const m of casters) {
    m.updateWorldMatrix(true, false);
    const pos = m.geometry.getAttribute("position");
    if (!pos) continue;
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
      const x = v.dot(lx), y = v.dot(ly), z = v.dot(lz);
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
    }
  }
  const pad = 0.015;
  minX -= pad; maxX += pad;
  minY -= pad; maxY += pad;
  const invW = (SHADOW_RES - 1) / Math.max(maxX - minX, 1e-5);
  const invH = (SHADOW_RES - 1) / Math.max(maxY - minY, 1e-5);

  // Depth buffer stores MAXIMUM z (closest to light, since +lz points toward light).
  const depth = new Float32Array(SHADOW_RES * SHADOW_RES);
  depth.fill(-Infinity);

  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();

  for (const m of casters) {
    const geom = m.geometry;
    const pos = geom.getAttribute("position");
    if (!pos) continue;
    const idx = geom.getIndex();
    const triCount = idx ? idx.count / 3 : pos.count / 3;
    const mw = m.matrixWorld;
    for (let t = 0; t < triCount; t++) {
      const i0 = idx ? idx.getX(t * 3) : t * 3;
      const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
      const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
      a.fromBufferAttribute(pos, i0).applyMatrix4(mw);
      b.fromBufferAttribute(pos, i1).applyMatrix4(mw);
      c.fromBufferAttribute(pos, i2).applyMatrix4(mw);
      const ax = (a.dot(lx) - minX) * invW, ay = (a.dot(ly) - minY) * invH, az = a.dot(lz);
      const bx = (b.dot(lx) - minX) * invW, by = (b.dot(ly) - minY) * invH, bz = b.dot(lz);
      const cx = (c.dot(lx) - minX) * invW, cy = (c.dot(ly) - minY) * invH, cz = c.dot(lz);

      const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx)));
      const x1 = Math.min(SHADOW_RES - 1, Math.ceil(Math.max(ax, bx, cx)));
      const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy)));
      const y1 = Math.min(SHADOW_RES - 1, Math.ceil(Math.max(ay, by, cy)));
      const denom = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
      if (Math.abs(denom) < 1e-7) continue;
      const invD = 1 / denom;

      for (let py = y0; py <= y1; py++) {
        const wy = py + 0.5;
        const rowOff = py * SHADOW_RES;
        for (let px = x0; px <= x1; px++) {
          const wx = px + 0.5;
          const w0 = ((by - cy) * (wx - cx) + (cx - bx) * (wy - cy)) * invD;
          const w1 = ((cy - ay) * (wx - cx) + (ax - cx) * (wy - cy)) * invD;
          const w2 = 1 - w0 - w1;
          if (w0 >= -1e-4 && w1 >= -1e-4 && w2 >= -1e-4) {
            const z = w0 * az + w1 * bz + w2 * cz;
            if (z > depth[rowOff + px]) depth[rowOff + px] = z;
          }
        }
      }
    }
  }

  // Sample 3x3 PCF occlusion for each receiver vertex and tag its material.
  const n = new THREE.Vector3();
  const nMat = new THREE.Matrix3();
  const taggedMats = new WeakSet<THREE.Material>();

  for (const m of receivers) {
    m.updateWorldMatrix(true, false);
    const geom = m.geometry;
    const pos = geom.getAttribute("position");
    if (!pos) continue;
    const norm = geom.getAttribute("normal");
    nMat.getNormalMatrix(m.matrixWorld);
    const occ = new Float32Array(pos.count);

    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
      if (norm) {
        n.fromBufferAttribute(norm, i).applyMatrix3(nMat).normalize();
        v.addScaledVector(n, NORMAL_BIAS);
      }
      const u = (v.dot(lx) - minX) * invW;
      const w = (v.dot(ly) - minY) * invH;
      const z = v.dot(lz) + DEPTH_BIAS;
      const ix = Math.round(u);
      const iy = Math.round(w);
      let hits = 0;
      let taps = 0;
      for (let dy = -1; dy <= 1; dy++) {
        const sy = iy + dy;
        if (sy < 0 || sy >= SHADOW_RES) continue;
        const rowOff = sy * SHADOW_RES;
        for (let dx = -1; dx <= 1; dx++) {
          const sx = ix + dx;
          if (sx < 0 || sx >= SHADOW_RES) continue;
          taps++;
          if (depth[rowOff + sx] > z) hits++;
        }
      }
      const shadow = taps > 0 ? hits / taps : 0;
      occ[i] = 1 - SHADOW_INTENSITY * shadow;
    }

    geom.setAttribute("aHeadOcc", new THREE.BufferAttribute(occ, 1));
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    for (const mat of mats) {
      if (!mat || taggedMats.has(mat) || (mat.userData as { __headOccTagged?: boolean }).__headOccTagged) continue;
      taggedMats.add(mat);
      (mat.userData as { __headOccTagged?: boolean }).__headOccTagged = true;
      const prevCompile = mat.onBeforeCompile;
      const prevKey = mat.customProgramCacheKey?.bind(mat);
      mat.customProgramCacheKey = () => `${prevKey ? prevKey() : ""}|headOccA`;
      mat.onBeforeCompile = (shader, renderer) => {
        prevCompile?.call(mat, shader, renderer);
        shader.uniforms.uHeadOccLamp = uHeadOccLamp;
        shader.vertexShader = shader.vertexShader
          .replace("#include <common>", "#include <common>\nattribute float aHeadOcc;\nvarying float vHeadOcc;")
          .replace("#include <begin_vertex>", "#include <begin_vertex>\n  vHeadOcc = aHeadOcc;");
        shader.fragmentShader = shader.fragmentShader
          .replace("#include <common>", "#include <common>\nvarying float vHeadOcc;\nuniform float uHeadOccLamp;")
          .replace(
            "#include <lights_fragment_end>",
            "#include <lights_fragment_end>\n  reflectedLight.directDiffuse *= mix(1.0, vHeadOcc, uHeadOccLamp);",
          );
      };
      mat.needsUpdate = true;
    }
  }

  return +(performance.now() - t0).toFixed(2);
}
