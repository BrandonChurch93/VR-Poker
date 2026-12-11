// Rough-tier two-draw batching for the in-world words (rulings B373, B378, B384):
// 1) One unlit mesh (captions with portraits + hand-name plate) backed by one RGBA DataTexture atlas.
// 2) One room-lit mesh (watch hardware + analog dial + folded/open help card front & back) backed by one RGBA DataTexture atlas.
// Both meshes have castShadow = false so the words contribute 0 draws to the lamp's shadow pass.
// Pure deterministic Uint8ClampedArray blitting (no DOM, no clock, no Math.random).
import * as THREE from "three";
import { watchDialTime, watchFaceCard, watchFaceLume } from "./cards";
import { WATCH_GEOM } from "./watch3d";

export interface RgbaPixels {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

interface UvRect {
  u0: number;
  v0: number;
  u1: number;
  v1: number;
}

class RgbaAtlas {
  readonly width: number;
  readonly height: number;
  readonly data: Uint8ClampedArray;
  readonly texture: THREE.DataTexture;
  private dirty = false;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.data = new Uint8ClampedArray(width * height * 4);
    const tex = new THREE.DataTexture(this.data, width, height, THREE.RGBAFormat, THREE.UnsignedByteType);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.flipY = false;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    this.texture = tex;
  }

  /** Fill a rectangle (top-left origin in logical coordinates) with a solid RGBA color. */
  fillSolid(dstX: number, dstY: number, w: number, h: number, r: number, g: number, b: number, a: number): UvRect {
    for (let y = 0; y < h; y++) {
      const atlasRow = this.height - 1 - (dstY + y);
      let off = (atlasRow * this.width + dstX) * 4;
      for (let x = 0; x < w; x++) {
        this.data[off] = r;
        this.data[off + 1] = g;
        this.data[off + 2] = b;
        this.data[off + 3] = a;
        off += 4;
      }
    }
    this.dirty = true;
    return this.uvOf(dstX, dstY, w, h);
  }

  /**
   * Blit a top-row-first RGBA bitmap into [dstX, dstX + maxW) x [dstY, dstY + maxH),
   * flipping Y to match Three.js DataTexture (flipY = false) conventions.
   * Copies 1:1 when it fits; uniformly scales down when larger than the slot.
   */
  blit(src: RgbaPixels, dstX: number, dstY: number, maxW: number, maxH: number): UvRect {
    // Clear the slot first so shrinking a caption leaves no stale fringe pixels.
    for (let y = 0; y < maxH; y++) {
      const atlasRow = this.height - 1 - (dstY + y);
      const start = (atlasRow * this.width + dstX) * 4;
      this.data.fill(0, start, start + maxW * 4);
    }

    const scale = Math.min(1, maxW / Math.max(1, src.width), maxH / Math.max(1, src.height));
    const w = Math.max(1, Math.min(maxW, Math.round(src.width * scale)));
    const h = Math.max(1, Math.min(maxH, Math.round(src.height * scale)));

    if (w === src.width && h === src.height) {
      const rowBytes = w * 4;
      for (let y = 0; y < h; y++) {
        const srcStart = y * rowBytes;
        const atlasRow = this.height - 1 - (dstY + y);
        const dstStart = (atlasRow * this.width + dstX) * 4;
        this.data.set(src.data.subarray(srcStart, srcStart + rowBytes), dstStart);
      }
    } else {
      // Box-averaged downsample so shrinking a caption plate into the 1024x1024 atlas preserves crisp anti-aliased strokes (B738 2c).
      const scaleX = src.width / w;
      const scaleY = src.height / h;
      for (let y = 0; y < h; y++) {
        const sy0 = Math.max(0, Math.floor(y * scaleY));
        const sy1 = Math.min(src.height, Math.max(sy0 + 1, Math.ceil((y + 1) * scaleY)));
        const atlasRow = this.height - 1 - (dstY + y);
        let dstOff = (atlasRow * this.width + dstX) * 4;
        for (let x = 0; x < w; x++) {
          const sx0 = Math.max(0, Math.floor(x * scaleX));
          const sx1 = Math.min(src.width, Math.max(sx0 + 1, Math.ceil((x + 1) * scaleX)));
          let r = 0;
          let g = 0;
          let b = 0;
          let a = 0;
          let cnt = 0;
          for (let sy = sy0; sy < sy1; sy++) {
            let srcOff = (sy * src.width + sx0) * 4;
            for (let sx = sx0; sx < sx1; sx++) {
              const sa = src.data[srcOff + 3];
              r += src.data[srcOff] * sa;
              g += src.data[srcOff + 1] * sa;
              b += src.data[srcOff + 2] * sa;
              a += sa;
              cnt++;
              srcOff += 4;
            }
          }
          if (a > 0) {
            this.data[dstOff] = Math.round(r / a);
            this.data[dstOff + 1] = Math.round(g / a);
            this.data[dstOff + 2] = Math.round(b / a);
            this.data[dstOff + 3] = Math.round(a / cnt);
          } else {
            this.data[dstOff] = 0;
            this.data[dstOff + 1] = 0;
            this.data[dstOff + 2] = 0;
            this.data[dstOff + 3] = 0;
          }
          dstOff += 4;
        }
      }
    }

    this.dirty = true;
    return this.uvOf(dstX, dstY, w, h);
  }

  private uvOf(dstX: number, dstY: number, w: number, h: number): UvRect {
    return {
      u0: (dstX + 0.5) / this.width,
      u1: (dstX + w - 0.5) / this.width,
      v0: (this.height - dstY - h + 0.5) / this.height,
      v1: (this.height - dstY - 0.5) / this.height,
    };
  }

  flush(): void {
    if (!this.dirty) return;
    this.texture.needsUpdate = true;
    this.dirty = false;
  }

  dispose(): void {
    this.texture.dispose();
  }
}

/** 4 fixed slots in a 1024x1024 unlit atlas (B738 2c): Sal, Vince, Donnie captions + hand-name plate. */
const UNLIT_SLOTS = [
  { x: 2, y: 2, maxW: 1020, maxH: 268 },
  { x: 2, y: 274, maxW: 1020, maxH: 268 },
  { x: 2, y: 546, maxW: 1020, maxH: 268 },
  { x: 2, y: 818, maxW: 1020, maxH: 196 },
] as const;

const QUAD_LOCAL_CORNERS = [
  new THREE.Vector3(-0.5, 0.5, 0),
  new THREE.Vector3(0.5, 0.5, 0),
  new THREE.Vector3(-0.5, -0.5, 0),
  new THREE.Vector3(0.5, -0.5, 0),
] as const;

/**
 * Room-lamp shading tint (linear RGB) for a caption card at world position p with outward normal n
 * (B401 1b, Faults 3 & 8). With lampOn=false, returns the self-lit floor keeping letters >= 7:1.
 * With lampOn=true, adds the overhead table lamp's diffuse + spot cone contribution so each
 * speaker's plate varies with place and facing.
 */
export const captionRoomTint = (
  p: readonly [number, number, number],
  n: readonly [number, number, number],
  lampOn: boolean,
): [number, number, number] => {
  // Floor in linear space: keeps ivory ink on dark matte card >= 7.5:1 even with lamp off.
  const floorR = 0.46;
  const floorG = 0.43;
  const floorB = 0.38;
  if (!lampOn) return [floorR, floorG, floorB];
  // Overhead table lamp bulb at [0, 1.61, 0], pointing [0, -1, 0], 38 deg spot half-angle.
  const lx = 0 - p[0];
  const ly = 1.61 - p[1];
  const lz = 0 - p[2];
  const d2 = lx * lx + ly * ly + lz * lz;
  const d = Math.sqrt(Math.max(1e-6, d2));
  const ux = lx / d;
  const uy = ly / d;
  const uz = lz / d;
  const ndotl = Math.max(0, n[0] * ux + n[1] * uy + n[2] * uz);
  // Spot cone around -Y: cos(38 deg) = 0.788, soft penumbra out to cos(52 deg) = 0.616.
  const cosSpot = Math.max(0, uy);
  const spot = Math.min(1, Math.max(0, (cosSpot - 0.50) / (0.92 - 0.50)));
  const atten = 1.0 / (0.35 + d2);
  const diff = Math.min(1, (0.15 + 0.85 * ndotl) * (0.2 + 0.8 * spot) * atten);
  return [
    Math.min(1, floorR + 0.54 * diff),
    Math.min(1, floorG + 0.49 * diff),
    Math.min(1, floorB + 0.40 * diff),
  ];
};

const MAX_UNLIT_QUADS = 24;

/**
 * Single unlit draw call for all captions (with portraits and 3D edge faces) and the hand-name plate on the rough tier.
 * Uses per-vertex linear RGB tinting so each caption responds to the room's overhead lamp (B401 1b, 1c).
 */
export class RoughUnlitWordsBatch {
  readonly mesh: THREE.Mesh;
  private readonly atlas = new RgbaAtlas(1024, 1024);
  private readonly solidUv: UvRect;
  private readonly geometry: THREE.BufferGeometry;
  private readonly material: THREE.MeshBasicMaterial;
  private readonly positions = new Float32Array(MAX_UNLIT_QUADS * 4 * 3);
  private readonly uvs = new Float32Array(MAX_UNLIT_QUADS * 4 * 2);
  private readonly colors = new Float32Array(MAX_UNLIT_QUADS * 4 * 3);
  private readonly posAttr: THREE.BufferAttribute;
  private readonly uvAttr: THREE.BufferAttribute;
  private readonly colorAttr: THREE.BufferAttribute;
  private readonly slotKeys: (string | null)[] = UNLIT_SLOTS.map(() => null);
  private readonly slotUvs: UvRect[] = UNLIT_SLOTS.map(() => ({ u0: 0, v0: 0, u1: 0, v1: 0 }));
  private readonly tmp = new THREE.Vector3();
  private activeQuads = 0;

  constructor() {
    this.solidUv = this.atlas.fillSolid(2, 1018, 4, 4, 255, 255, 255, 255);
    const geom = new THREE.BufferGeometry();
    this.posAttr = new THREE.BufferAttribute(this.positions, 3);
    this.posAttr.setUsage(THREE.DynamicDrawUsage);
    this.uvAttr = new THREE.BufferAttribute(this.uvs, 2);
    this.uvAttr.setUsage(THREE.DynamicDrawUsage);
    this.colorAttr = new THREE.BufferAttribute(this.colors, 3);
    this.colorAttr.setUsage(THREE.DynamicDrawUsage);
    geom.setAttribute("position", this.posAttr);
    geom.setAttribute("uv", this.uvAttr);
    geom.setAttribute("color", this.colorAttr);
    const indices = new Uint16Array(MAX_UNLIT_QUADS * 6);
    for (let q = 0; q < MAX_UNLIT_QUADS; q++) {
      const v = q * 4;
      const i = q * 6;
      indices[i] = v;
      indices[i + 1] = v + 2;
      indices[i + 2] = v + 1;
      indices[i + 3] = v + 1;
      indices[i + 4] = v + 2;
      indices[i + 5] = v + 3;
    }
    geom.setIndex(new THREE.BufferAttribute(indices, 1));
    geom.setDrawRange(0, 0);
    this.geometry = geom;

    this.material = new THREE.MeshBasicMaterial({
      map: this.atlas.texture,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      toneMapped: false,
      side: THREE.FrontSide,
      forceSinglePass: true,
    });
    const mesh = new THREE.Mesh(this.geometry, this.material);
    mesh.name = "ui.words.rough.unlit";
    mesh.visible = false;
    mesh.renderOrder = 1000;
    mesh.frustumCulled = false;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.userData.roughBatch = true;
    // B6414 (2), a scratch trial: notes the mesh's first draw (askAtRender below).
    mesh.onAfterRender = () => {
      this.drawnOnce = true;
    };
    this.mesh = mesh;
  }

  private drawnOnce = false;

  /**
   * B6414 (2), a scratch trial: called at a real render of the scene. Until the batch's mesh has been drawn once, shows it
   * with nothing in it (draw range 0), so the drawer's program for it is set and its uniforms asked at that render and not
   * on the turn the first caption stands. end() hides it again at the next words draw when it holds nothing.
   */
  askAtRender(): void {
    if (this.drawnOnce || this.mesh.visible) return;
    this.geometry.setDrawRange(0, 0);
    this.mesh.visible = true;
  }

  begin(): void {
    this.activeQuads = 0;
  }

  addQuad(
    slotIndex: number,
    key: string,
    pixels: RgbaPixels,
    matrixWorld: THREE.Matrix4,
    tint: readonly [number, number, number] = [1, 1, 1],
  ): void {
    if (this.slotKeys[slotIndex] !== key) {
      const slot = UNLIT_SLOTS[slotIndex];
      this.slotUvs[slotIndex] = this.atlas.blit(pixels, slot.x, slot.y, slot.maxW, slot.maxH);
      this.slotKeys[slotIndex] = key;
    }
    const uv = this.slotUvs[slotIndex];
    const q = this.activeQuads++;
    const vBase = q * 4;
    for (let c = 0; c < 4; c++) {
      this.tmp.copy(QUAD_LOCAL_CORNERS[c]).applyMatrix4(matrixWorld);
      const pOff = (vBase + c) * 3;
      this.positions[pOff] = this.tmp.x;
      this.positions[pOff + 1] = this.tmp.y;
      this.positions[pOff + 2] = this.tmp.z;
      this.colors[pOff] = tint[0];
      this.colors[pOff + 1] = tint[1];
      this.colors[pOff + 2] = tint[2];
    }
    const uOff = vBase * 2;
    this.uvs[uOff] = uv.u0;
    this.uvs[uOff + 1] = uv.v1;
    this.uvs[uOff + 2] = uv.u1;
    this.uvs[uOff + 3] = uv.v1;
    this.uvs[uOff + 4] = uv.u0;
    this.uvs[uOff + 5] = uv.v0;
    this.uvs[uOff + 6] = uv.u1;
    this.uvs[uOff + 7] = uv.v0;
  }

  /**
   * Add the four lit edge faces of a caption card body (B401 1c) into the same single unlit draw call.
   * `matrixWorld` has scale (widthM, heightM, 1), so local z = -thicknessM is exact metres behind the front face.
   */
  addCaptionSides(
    matrixWorld: THREE.Matrix4,
    thicknessM: number,
    worldPos: readonly [number, number, number],
    worldQuat: readonly [number, number, number, number],
    lampOn: boolean,
  ): void {
    const z0 = -0.0004;
    const z1 = -thicknessM - 0.0004;
    // B912 (5): keep the 6 mm rough body edges slightly darker than the matte caption ground
    // (sRGB [30,23,18] -> linear [0.013, 0.008, 0.005]) so no 2 px light line shows under the plate on rough.
    const lampScale = lampOn ? 1.0 : 0.42;
    const baseEdge: readonly [number, number, number] = [0.008 * lampScale, 0.005 * lampScale, 0.003 * lampScale];
    const [qx, qy, qz, qw] = worldQuat;
    const rot = (vx: number, vy: number, vz: number): [number, number, number] => {
      const tx = 2 * (qy * vz - qz * vy);
      const ty = 2 * (qz * vx - qx * vz);
      const tz = 2 * (qx * vy - qy * vx);
      return [
        vx + qw * tx + (qy * tz - qz * ty),
        vy + qw * ty + (qz * tx - qx * tz),
        vz + qw * tz + (qx * ty - qy * tx),
      ];
    };
    // Four side strips in local plate coordinates ([-0.5, 0.5] x [-0.5, 0.5] x [z1, z0]).
    const sides: Array<{ corners: [number, number, number][]; normal: [number, number, number] }> = [
      { corners: [[-0.5, 0.5, z1], [-0.5, 0.5, z0], [-0.5, -0.5, z1], [-0.5, -0.5, z0]], normal: rot(-1, 0, 0) },
      { corners: [[0.5, 0.5, z0], [0.5, 0.5, z1], [0.5, -0.5, z0], [0.5, -0.5, z1]], normal: rot(1, 0, 0) },
      { corners: [[-0.5, 0.5, z1], [0.5, 0.5, z1], [-0.5, 0.5, z0], [0.5, 0.5, z0]], normal: rot(0, 1, 0) },
      { corners: [[-0.5, -0.5, z0], [0.5, -0.5, z0], [-0.5, -0.5, z1], [0.5, -0.5, z1]], normal: rot(0, -1, 0) },
    ];
    const uv = this.solidUv;
    const midU = (uv.u0 + uv.u1) * 0.5;
    const midV = (uv.v0 + uv.v1) * 0.5;
    for (const side of sides) {
      if (this.activeQuads >= MAX_UNLIT_QUADS) break;
      const room = captionRoomTint(worldPos, side.normal, lampOn);
      const r = baseEdge[0] * room[0];
      const g = baseEdge[1] * room[1];
      const b = baseEdge[2] * room[2];
      const q = this.activeQuads++;
      const vBase = q * 4;
      for (let c = 0; c < 4; c++) {
        this.tmp.set(side.corners[c][0], side.corners[c][1], side.corners[c][2]).applyMatrix4(matrixWorld);
        const pOff = (vBase + c) * 3;
        this.positions[pOff] = this.tmp.x;
        this.positions[pOff + 1] = this.tmp.y;
        this.positions[pOff + 2] = this.tmp.z;
        this.colors[pOff] = r;
        this.colors[pOff + 1] = g;
        this.colors[pOff + 2] = b;
        const uOff = (vBase + c) * 2;
        this.uvs[uOff] = midU;
        this.uvs[uOff + 1] = midV;
      }
    }
  }

  end(): void {
    this.geometry.setDrawRange(0, this.activeQuads * 6);
    this.mesh.visible = this.activeQuads > 0;
    if (this.activeQuads > 0) {
      this.posAttr.needsUpdate = true;
      this.uvAttr.needsUpdate = true;
      this.colorAttr.needsUpdate = true;
    }
    this.atlas.flush();
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
    this.atlas.dispose();
  }
}

interface BakedPart {
  positions: Float32Array;
  normals: Float32Array;
  uvs: Float32Array;
  colors: Float32Array;
  indices: Uint16Array;
  vertexCount: number;
}

const bakePart = (
  geom: THREE.BufferGeometry,
  transform: THREE.Matrix4,
  hexColor: number,
  uvRect: UvRect,
  useSolidUv: boolean,
): BakedPart => {
  const pos = geom.getAttribute("position") as THREE.BufferAttribute;
  const norm = geom.getAttribute("normal") as THREE.BufferAttribute;
  const uv = geom.getAttribute("uv") as THREE.BufferAttribute | undefined;
  const count = pos.count;
  const positions = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  const uvs = new Float32Array(count * 2);
  const colors = new Float32Array(count * 3);
  const normalMat = new THREE.Matrix3().getNormalMatrix(transform);
  const c = new THREE.Color(hexColor);
  const v = new THREE.Vector3();
  const n = new THREE.Vector3();
  const midU = (uvRect.u0 + uvRect.u1) * 0.5;
  const midV = (uvRect.v0 + uvRect.v1) * 0.5;

  for (let i = 0; i < count; i++) {
    v.fromBufferAttribute(pos, i).applyMatrix4(transform);
    positions[i * 3] = v.x;
    positions[i * 3 + 1] = v.y;
    positions[i * 3 + 2] = v.z;

    n.fromBufferAttribute(norm, i).applyMatrix3(normalMat).normalize();
    normals[i * 3] = n.x;
    normals[i * 3 + 1] = n.y;
    normals[i * 3 + 2] = n.z;

    if (useSolidUv || !uv) {
      uvs[i * 2] = midU;
      uvs[i * 2 + 1] = midV;
    } else {
      const lu = Math.max(0, Math.min(1, uv.getX(i)));
      const lv = Math.max(0, Math.min(1, uv.getY(i)));
      uvs[i * 2] = uvRect.u0 + lu * (uvRect.u1 - uvRect.u0);
      uvs[i * 2 + 1] = uvRect.v0 + lv * (uvRect.v1 - uvRect.v0);
    }

    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  const indexAttr = geom.getIndex();
  const indices = indexAttr
    ? Uint16Array.from(indexAttr.array as ArrayLike<number>)
    : Uint16Array.from({ length: count }, (_, i) => i);
  geom.dispose();
  return { positions, normals, uvs, colors, indices, vertexCount: count };
};

const mergeParts = (parts: BakedPart[]): BakedPart => {
  const vertexCount = parts.reduce((sum, p) => sum + p.vertexCount, 0);
  const indexCount = parts.reduce((sum, p) => sum + p.indices.length, 0);
  const positions = new Float32Array(vertexCount * 3);
  const normals = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2);
  const colors = new Float32Array(vertexCount * 3);
  const indices = new Uint16Array(indexCount);
  let vOff = 0;
  let iOff = 0;
  for (const p of parts) {
    positions.set(p.positions, vOff * 3);
    normals.set(p.normals, vOff * 3);
    uvs.set(p.uvs, vOff * 2);
    colors.set(p.colors, vOff * 3);
    for (let k = 0; k < p.indices.length; k++) indices[iOff + k] = p.indices[k] + vOff;
    vOff += p.vertexCount;
    iOff += p.indices.length;
  }
  return { positions, normals, uvs, colors, indices, vertexCount };
};

const trs = (pos: [number, number, number], rot: [number, number, number] = [0, 0, 0]): THREE.Matrix4 => {
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rot[0], rot[1], rot[2]));
  return m.compose(new THREE.Vector3(pos[0], pos[1], pos[2]), q, new THREE.Vector3(1, 1, 1));
};

const DIAL_SLOT = { x: 4, y: 4, maxW: 192, maxH: 192 } as const;
const WHITE_SLOT = { x: 204, y: 4, w: 16, h: 16 } as const;

export interface RoughLitUpdate {
  watchVisible: boolean;
  watchMatrixWorld: THREE.Matrix4;
  dialSecond: number;
  helpVisible: boolean;
  helpMatrixWorld: THREE.Matrix4;
  helpTabMatrixWorld: THREE.Matrix4;
  helpKey: string | null;
  helpPixels: RgbaPixels | null;
  /** B912 (2): 1 - lampLevel (0 when lit, 1 when lamp is out). */
  darkShare?: number;
}

/** B912 (2): Dark-room floor constants (0.0 when lamp is on; warm parchment L 90-100, watch lume L 55-80). */
export const CARD_DARK_FLOOR = 0.175;
export const CARD_DARK_TINT = 0xe0cfa8;
export const WATCH_LUME_FLOOR = 0.16;

/**
 * Room-lit rough-tier watch (256x256 atlas: dial + solid white) plus a separate lazy help-card mesh
 * whose texture is allocated once on first helpOpen and kept for the rest of the night (B738 2a, 2d).
 * Zero emissive, zero shadow casting.
 */
export class RoughLitWordsBatch {
  readonly mesh: THREE.Mesh;
  readonly helpMesh: THREE.Mesh;
  private readonly atlas = new RgbaAtlas(256, 256);
  private readonly lumeAtlas = new RgbaAtlas(256, 256);
  private helpAtlas: RgbaAtlas | null = null;
  private helpWhiteUv: UvRect = { u0: 0, v0: 0, u1: 0, v1: 0 };
  private readonly watchPart: BakedPart;
  private readonly helpFrontPart: BakedPart;
  private helpBackPart: BakedPart;
  private helpTabPart: BakedPart;
  private readonly geometry: THREE.BufferGeometry;
  private readonly material: THREE.MeshStandardMaterial;
  private readonly helpGeometry: THREE.BufferGeometry;
  private readonly helpMaterial: THREE.MeshStandardMaterial;
  private readonly positions: Float32Array;
  private readonly normals: Float32Array;
  private readonly uvs: Float32Array;
  private readonly colors: Float32Array;
  private readonly indices: Uint16Array;
  private readonly posAttr: THREE.BufferAttribute;
  private readonly normAttr: THREE.BufferAttribute;
  private readonly uvAttr: THREE.BufferAttribute;
  private readonly colAttr: THREE.BufferAttribute;
  private readonly idxAttr: THREE.BufferAttribute;
  private readonly helpPositions: Float32Array;
  private readonly helpNormals: Float32Array;
  private readonly helpUvs: Float32Array;
  private readonly helpColors: Float32Array;
  private readonly helpIndices: Uint16Array;
  private readonly helpPosAttr: THREE.BufferAttribute;
  private readonly helpNormAttr: THREE.BufferAttribute;
  private readonly helpUvAttr: THREE.BufferAttribute;
  private readonly helpColAttr: THREE.BufferAttribute;
  private readonly helpIdxAttr: THREE.BufferAttribute;
  private readonly normalMat = new THREE.Matrix3();
  private readonly tmp = new THREE.Vector3();
  private lastDialSecond = -1;
  private lastHelpKey: string | null = null;
  private helpUv: UvRect = { u0: 0, v0: 0, u1: 0, v1: 0 };

  constructor() {
    const whiteUv = this.atlas.fillSolid(WHITE_SLOT.x, WHITE_SLOT.y, WHITE_SLOT.w, WHITE_SLOT.h, 255, 255, 255, 255);
    const initialSecond = watchDialTime(0, 1).second;
    const dialUv = this.atlas.blit(watchFaceCard(192, initialSecond, 1), DIAL_SLOT.x, DIAL_SLOT.y, DIAL_SLOT.maxW, DIAL_SLOT.maxH);
    this.lumeAtlas.fillSolid(0, 0, 256, 256, 0, 0, 0, 255);
    this.lumeAtlas.blit(watchFaceLume(192, initialSecond, 1), DIAL_SLOT.x, DIAL_SLOT.y, DIAL_SLOT.maxW, DIAL_SLOT.maxH);
    this.lumeAtlas.flush();
    this.lastDialSecond = initialSecond;

    // Watch hardware + dial in watch-local coordinates, matching src/ui/watch3d.ts (B569/B594: no strap, flush on WATCH_SEAT).
    const { caseRadiusM, dialRadiusM, dialZM, topZM, strapWidthM, acrossLugsM } = WATCH_GEOM;
    const bezelTubeM = 0.00075;
    const caseHeightM = Math.max(0.0018, dialZM - 0.0001);
    const lugW = 0.003;
    const lugL = 0.0066;
    const lugCenterX = strapWidthM / 2 + lugW / 2;
    const lugCenterY = acrossLugsM / 2 - lugL / 2;
    const watchParts: BakedPart[] = [
      bakePart(new THREE.CylinderGeometry(caseRadiusM - 0.0004, caseRadiusM, caseHeightM, 18), trs([0, 0, caseHeightM / 2], [Math.PI / 2, 0, 0]), 0xb6aea0, whiteUv, true),
      bakePart(new THREE.TorusGeometry(caseRadiusM - bezelTubeM, bezelTubeM, 6, 18), trs([0, 0, topZM - bezelTubeM]), 0xd4b26a, whiteUv, true),
      bakePart(new THREE.BoxGeometry(0.0024, 0.0022, 0.002), trs([caseRadiusM + 0.0006, -0.0032, 0.0011]), 0xb6aea0, whiteUv, true),
      bakePart(new THREE.BoxGeometry(0.0024, 0.0022, 0.002), trs([caseRadiusM + 0.0006, 0.0032, 0.0011]), 0xb6aea0, whiteUv, true),
      bakePart(new THREE.CylinderGeometry(0.0012, 0.0012, 0.003, 10), trs([caseRadiusM + 0.0019, 0, 0.0013], [0, 0, Math.PI / 2]), 0xbfa16a, whiteUv, true),
      bakePart(new THREE.CircleGeometry(dialRadiusM, 18), trs([0, 0, dialZM]), 0xffffff, dialUv, false),
    ];
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        watchParts.push(
          bakePart(
            new THREE.BoxGeometry(lugW, lugL, 0.002),
            trs([sx * lugCenterX, sy * lugCenterY, 0.0011]),
            0xb6aea0,
            whiteUv,
            true,
          ),
        );
      }
    }
    this.watchPart = mergeParts(watchParts);
    this.helpFrontPart = bakePart(new THREE.PlaneGeometry(1, 1), trs([0, 0, 0]), 0xffffff, whiteUv, false);
    this.helpBackPart = bakePart(new THREE.BoxGeometry(1, 1, 0.001), trs([0, 0, -0.0014]), 0xf2eada, whiteUv, true);
    // Fault 17 (B401 4c) + B690 (2)(a)/(b): neat cardstock fold tab clear of the watch dial and bezel.
    this.helpTabPart = bakePart(new THREE.BoxGeometry(0.022, 0.008, 0.0012), trs([0, 0, 0]), 0xf2eada, whiteUv, true);

    const maxVerts = this.watchPart.vertexCount;
    const maxIndices = this.watchPart.indices.length;
    this.positions = new Float32Array(maxVerts * 3);
    this.normals = new Float32Array(maxVerts * 3);
    this.uvs = new Float32Array(maxVerts * 2);
    this.colors = new Float32Array(maxVerts * 3);
    this.indices = new Uint16Array(maxIndices);

    const geom = new THREE.BufferGeometry();
    this.posAttr = new THREE.BufferAttribute(this.positions, 3);
    this.posAttr.setUsage(THREE.DynamicDrawUsage);
    this.normAttr = new THREE.BufferAttribute(this.normals, 3);
    this.normAttr.setUsage(THREE.DynamicDrawUsage);
    this.uvAttr = new THREE.BufferAttribute(this.uvs, 2);
    this.uvAttr.setUsage(THREE.DynamicDrawUsage);
    this.colAttr = new THREE.BufferAttribute(this.colors, 3);
    this.colAttr.setUsage(THREE.DynamicDrawUsage);
    this.idxAttr = new THREE.BufferAttribute(this.indices, 1);
    this.idxAttr.setUsage(THREE.DynamicDrawUsage);
    geom.setAttribute("position", this.posAttr);
    geom.setAttribute("normal", this.normAttr);
    geom.setAttribute("uv", this.uvAttr);
    geom.setAttribute("color", this.colAttr);
    geom.setIndex(this.idxAttr);
    geom.setDrawRange(0, 0);
    this.geometry = geom;

    this.material = new THREE.MeshStandardMaterial({
      map: this.atlas.texture,
      emissiveMap: this.lumeAtlas.texture,
      color: 0xffffff,
      vertexColors: true,
      emissive: 0x000000,
      emissiveIntensity: 0,
      roughness: 0.72,
      metalness: 0.08,
      alphaTest: 0.05,
      side: THREE.FrontSide,
    });
    const mesh = new THREE.Mesh(this.geometry, this.material);
    mesh.name = "ui.words.rough.lit";
    mesh.visible = false;
    mesh.frustumCulled = false;
    mesh.castShadow = false;
    // B690 (2)(b): disable shadow-map sampling on the thin cardstock batch to eliminate dotted acne
    // along the help card's lower edge and fold stub on rough tier.
    mesh.receiveShadow = false;
    mesh.userData.roughBatch = true;
    this.mesh = mesh;

    const helpMaxVerts = this.helpFrontPart.vertexCount + this.helpBackPart.vertexCount + this.helpTabPart.vertexCount;
    const helpMaxIndices = this.helpFrontPart.indices.length + this.helpBackPart.indices.length + this.helpTabPart.indices.length;
    this.helpPositions = new Float32Array(helpMaxVerts * 3);
    this.helpNormals = new Float32Array(helpMaxVerts * 3);
    this.helpUvs = new Float32Array(helpMaxVerts * 2);
    this.helpColors = new Float32Array(helpMaxVerts * 3);
    this.helpIndices = new Uint16Array(helpMaxIndices);

    const hGeom = new THREE.BufferGeometry();
    this.helpPosAttr = new THREE.BufferAttribute(this.helpPositions, 3);
    this.helpPosAttr.setUsage(THREE.DynamicDrawUsage);
    this.helpNormAttr = new THREE.BufferAttribute(this.helpNormals, 3);
    this.helpNormAttr.setUsage(THREE.DynamicDrawUsage);
    this.helpUvAttr = new THREE.BufferAttribute(this.helpUvs, 2);
    this.helpUvAttr.setUsage(THREE.DynamicDrawUsage);
    this.helpColAttr = new THREE.BufferAttribute(this.helpColors, 3);
    this.helpColAttr.setUsage(THREE.DynamicDrawUsage);
    this.helpIdxAttr = new THREE.BufferAttribute(this.helpIndices, 1);
    this.helpIdxAttr.setUsage(THREE.DynamicDrawUsage);
    hGeom.setAttribute("position", this.helpPosAttr);
    hGeom.setAttribute("normal", this.helpNormAttr);
    hGeom.setAttribute("uv", this.helpUvAttr);
    hGeom.setAttribute("color", this.helpColAttr);
    hGeom.setIndex(this.helpIdxAttr);
    hGeom.setDrawRange(0, 0);
    this.helpGeometry = hGeom;

    this.helpMaterial = new THREE.MeshStandardMaterial({
      map: null,
      color: 0xffffff,
      vertexColors: true,
      emissive: 0x000000,
      emissiveIntensity: 0,
      roughness: 0.85,
      metalness: 0.0,
      alphaTest: 0.05,
      side: THREE.FrontSide,
    });
    const hMesh = new THREE.Mesh(this.helpGeometry, this.helpMaterial);
    hMesh.name = "ui.words.rough.help";
    hMesh.visible = false;
    hMesh.frustumCulled = false;
    hMesh.castShadow = false;
    hMesh.receiveShadow = false;
    hMesh.userData.roughBatch = true;
    this.helpMesh = hMesh;
  }

  private appendInto(
    dst: { positions: Float32Array; normals: Float32Array; uvs: Float32Array; colors: Float32Array; indices: Uint16Array },
    part: BakedPart,
    matrixWorld: THREE.Matrix4,
    vOff: number,
    iOff: number,
    overrideUv: UvRect | null = null,
    solidUv: UvRect | null = null,
  ): { vOff: number; iOff: number } {
    this.normalMat.getNormalMatrix(matrixWorld);
    const n = part.vertexCount;
    for (let i = 0; i < n; i++) {
      this.tmp.set(part.positions[i * 3], part.positions[i * 3 + 1], part.positions[i * 3 + 2]).applyMatrix4(matrixWorld);
      const dstP = (vOff + i) * 3;
      dst.positions[dstP] = this.tmp.x;
      dst.positions[dstP + 1] = this.tmp.y;
      dst.positions[dstP + 2] = this.tmp.z;

      this.tmp.set(part.normals[i * 3], part.normals[i * 3 + 1], part.normals[i * 3 + 2]).applyMatrix3(this.normalMat).normalize();
      dst.normals[dstP] = this.tmp.x;
      dst.normals[dstP + 1] = this.tmp.y;
      dst.normals[dstP + 2] = this.tmp.z;
    }
    dst.colors.set(part.colors, vOff * 3);
    if (overrideUv) {
      // PlaneGeometry(1, 1) vertex order: TL(0,1), TR(1,1), BL(0,0), BR(1,0).
      const uOff = vOff * 2;
      dst.uvs[uOff] = overrideUv.u0;
      dst.uvs[uOff + 1] = overrideUv.v1;
      dst.uvs[uOff + 2] = overrideUv.u1;
      dst.uvs[uOff + 3] = overrideUv.v1;
      dst.uvs[uOff + 4] = overrideUv.u0;
      dst.uvs[uOff + 5] = overrideUv.v0;
      dst.uvs[uOff + 6] = overrideUv.u1;
      dst.uvs[uOff + 7] = overrideUv.v0;
    } else if (solidUv) {
      const midU = (solidUv.u0 + solidUv.u1) * 0.5;
      const midV = (solidUv.v0 + solidUv.v1) * 0.5;
      for (let i = 0; i < n; i++) {
        dst.uvs[(vOff + i) * 2] = midU;
        dst.uvs[(vOff + i) * 2 + 1] = midV;
      }
    } else {
      dst.uvs.set(part.uvs, vOff * 2);
    }
    for (let k = 0; k < part.indices.length; k++) {
      dst.indices[iOff + k] = part.indices[k] + vOff;
    }
    return { vOff: vOff + n, iOff: iOff + part.indices.length };
  }

  private ensureHelpAtlas(src: RgbaPixels): RgbaAtlas {
    if (!this.helpAtlas) {
      // B738 (2)(a, d): Allocate help card texture once on first helpOpen at native size + 24 px strip for solid white UV, and keep it.
      const w = Math.max(64, src.width + 8);
      const h = Math.max(64, src.height + 28);
      const atlas = new RgbaAtlas(w, h);
      this.helpWhiteUv = atlas.fillSolid(4, src.height + 8, 16, 16, 255, 255, 255, 255);
      this.helpAtlas = atlas;
      this.helpMaterial.map = atlas.texture;
      this.helpMaterial.emissiveMap = atlas.texture;
      this.helpMaterial.needsUpdate = true;
    }
    return this.helpAtlas;
  }

  update(u: RoughLitUpdate): void {
    const darkShare = Math.max(0, Math.min(1, u.darkShare ?? 0));
    const watchDst = {
      positions: this.positions,
      normals: this.normals,
      uvs: this.uvs,
      colors: this.colors,
      indices: this.indices,
    };
    let vOff = 0;
    let iOff = 0;

    if (u.watchVisible) {
      if (u.dialSecond !== this.lastDialSecond) {
        this.atlas.blit(watchFaceCard(192, u.dialSecond, 1), DIAL_SLOT.x, DIAL_SLOT.y, DIAL_SLOT.maxW, DIAL_SLOT.maxH);
        this.lumeAtlas.blit(watchFaceLume(192, u.dialSecond, 1), DIAL_SLOT.x, DIAL_SLOT.y, DIAL_SLOT.maxW, DIAL_SLOT.maxH);
        this.lumeAtlas.flush();
        this.lastDialSecond = u.dialSecond;
      }
      this.material.emissive.setHex(darkShare > 0.001 ? 0xffffff : 0x000000);
      this.material.emissiveIntensity = WATCH_LUME_FLOOR * darkShare;
      const next = this.appendInto(watchDst, this.watchPart, u.watchMatrixWorld, vOff, iOff);
      vOff = next.vOff;
      iOff = next.iOff;
    }

    this.geometry.setDrawRange(0, iOff);
    this.mesh.visible = iOff > 0;
    if (iOff > 0) {
      this.posAttr.needsUpdate = true;
      this.normAttr.needsUpdate = true;
      this.uvAttr.needsUpdate = true;
      this.colAttr.needsUpdate = true;
      this.idxAttr.needsUpdate = true;
    }
    this.atlas.flush();

    let hvOff = 0;
    let hiOff = 0;
    if (u.helpVisible && u.helpKey !== null && u.helpPixels !== null) {
      const hAtlas = this.ensureHelpAtlas(u.helpPixels);
      if (u.helpKey !== this.lastHelpKey) {
        this.helpUv = hAtlas.blit(u.helpPixels, 4, 4, hAtlas.width - 8, hAtlas.height - 28);
        this.lastHelpKey = u.helpKey;
      }
      this.helpMaterial.emissive.setHex(darkShare > 0.001 ? CARD_DARK_TINT : 0x000000);
      this.helpMaterial.emissiveIntensity = CARD_DARK_FLOOR * darkShare;
      const helpDst = {
        positions: this.helpPositions,
        normals: this.helpNormals,
        uvs: this.helpUvs,
        colors: this.helpColors,
        indices: this.helpIndices,
      };
      const front = this.appendInto(helpDst, this.helpFrontPart, u.helpMatrixWorld, hvOff, hiOff, this.helpUv);
      const back = this.appendInto(helpDst, this.helpBackPart, u.helpMatrixWorld, front.vOff, front.iOff, null, this.helpWhiteUv);
      const tab = this.appendInto(helpDst, this.helpTabPart, u.helpTabMatrixWorld, back.vOff, back.iOff, null, this.helpWhiteUv);
      hvOff = tab.vOff;
      hiOff = tab.iOff;
      hAtlas.flush();
    }

    this.helpGeometry.setDrawRange(0, hiOff);
    this.helpMesh.visible = hiOff > 0;
    if (hiOff > 0) {
      this.helpPosAttr.needsUpdate = true;
      this.helpNormAttr.needsUpdate = true;
      this.helpUvAttr.needsUpdate = true;
      this.helpColAttr.needsUpdate = true;
      this.helpIdxAttr.needsUpdate = true;
    }
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
    this.atlas.dispose();
    this.lumeAtlas.dispose();
    this.helpGeometry.dispose();
    this.helpMaterial.dispose();
    this.helpAtlas?.dispose();
    this.helpAtlas = null;
  }
}
