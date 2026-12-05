// A bought thing on the rough tier: one shape and one material (the lead's B605 and B656).
//
// The models of src/shop/props3d.ts are one shape for each material (a camera is seven). On the film tier they stay
// so. On the rough tier the solid shapes of a thing are joined here into one shape with one material, so that a
// bought thing is one draw in the frame (and one more in the lamp's shadow pass while it casts):
//   - the colour of each part goes into the corners (the `color` attribute), the material's own colour is white;
//   - roughness and metalness of each part are read through a second set of uv (`uv1`) from one small picture the
//     shop keeps for all its things (ROUGH_TABLE_WIDTH x 1 texels of 32 bit numbers, nearest texel, never blended):
//     green is the roughness, blue the metalness, as three's roughnessMap and metalnessMap read them, and the
//     material's own roughness and metalness are 1;
//   - a label's picture stays the material's `map`. The parts without a picture read one texel of it whose
//     neighbours are the same colour, and their corners' colour is divided by that texel's colour.
// A see-through part (the wall of the glass) cannot share a material with the solid parts without changing how it
// is drawn: it stays a shape of its own. A thing whose solid parts are one shape already (the ball, a die, a plain
// piece) is left as it is.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * Whether a bought thing is drawn in the lamp's shadow pass on the rough tier. THE ONE PLACE: every shape of every
 * bought thing the shop draws on the rough tier takes its `castShadow` from this. The film tier does not read it.
 */
export const ROUGH_THINGS_CAST_SHADOW = false;

/** How many pairs of roughness and metalness the shop's small picture holds. */
export const ROUGH_TABLE_WIDTH = 256;

/** The shop's small picture of roughness and metalness, one texel a pair. */
export interface RoughTable {
  readonly texture: THREE.DataTexture;
  /** The texel of a pair, made on first asking. Throws when the picture is full. */
  slotOf(roughness: number, metalness: number): number;
  /** The second uv that reads a texel's middle. */
  uvOf(slot: number): [number, number];
  /** The pair a second uv reads, or null when it reads no texel in use. */
  pairAt(u: number): { roughness: number; metalness: number } | null;
  /** How many texels are in use. */
  used(): number;
  dispose(): void;
}

export const makeRoughTable = (): RoughTable => {
  const data = new Float32Array(ROUGH_TABLE_WIDTH * 4);
  for (let i = 0; i < ROUGH_TABLE_WIDTH; i++) {
    data[i * 4 + 1] = 1;
    data[i * 4 + 3] = 1;
  }
  const texture = new THREE.DataTexture(data, ROUGH_TABLE_WIDTH, 1, THREE.RGBAFormat, THREE.FloatType);
  texture.name = "shop.rough-table";
  texture.colorSpace = THREE.NoColorSpace;
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.flipY = false;
  texture.channel = 1;
  // disposeObject3D of a thing's model leaves this picture alone: it is the shop's, not the thing's.
  texture.userData.shopKeeps = true;
  texture.needsUpdate = true;
  const slots = new Map<string, number>();
  return {
    texture,
    slotOf(roughness: number, metalness: number): number {
      const r = Math.fround(roughness);
      const m = Math.fround(metalness);
      const key = `${r}|${m}`;
      const have = slots.get(key);
      if (have !== undefined) return have;
      const slot = slots.size;
      if (slot >= ROUGH_TABLE_WIDTH) throw new Error(`shop: more than ${ROUGH_TABLE_WIDTH} pairs of roughness and metalness among the bought things`);
      data[slot * 4 + 1] = r;
      data[slot * 4 + 2] = m;
      slots.set(key, slot);
      texture.needsUpdate = true;
      return slot;
    },
    uvOf: (slot: number): [number, number] => [(slot + 0.5) / ROUGH_TABLE_WIDTH, 0.5],
    pairAt(u: number): { roughness: number; metalness: number } | null {
      const slot = Math.floor(u * ROUGH_TABLE_WIDTH);
      if (!(slot >= 0 && slot < slots.size)) return null;
      return { roughness: data[slot * 4 + 1], metalness: data[slot * 4 + 2] };
    },
    used: () => slots.size,
    dispose: () => texture.dispose(),
  };
};

const srgbToLinear = (c8: number): number => {
  const c = c8 / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
};

/** A texel of a picture whose eight neighbours are the same colour: where it is read, and its colour as the light sums use it. */
export interface FlatTexel {
  uv: [number, number];
  linear: [number, number, number];
  texel: [number, number];
}

interface Pixels {
  data: ArrayLike<number>;
  width: number;
  height: number;
}

const pixelsOf = (tex: THREE.Texture): Pixels | null => {
  const image = tex.image as { data?: ArrayLike<number>; width?: number; height?: number; getContext?: (kind: string) => unknown } | null | undefined;
  if (!image) return null;
  const width = Number(image.width);
  const height = Number(image.height);
  if (!(Number.isInteger(width) && Number.isInteger(height) && width > 0 && height > 0)) return null;
  if (image.data && typeof image.getContext !== "function") {
    if (tex.format !== THREE.RGBAFormat || tex.type !== THREE.UnsignedByteType) return null;
    return image.data.length === width * height * 4 ? { data: image.data, width, height } : null;
  }
  if (typeof image.getContext !== "function") return null;
  try {
    const ctx = image.getContext("2d") as { getImageData?: (x: number, y: number, w: number, h: number) => { data: ArrayLike<number> } } | null;
    const got = ctx?.getImageData?.(0, 0, width, height);
    return got && got.data && got.data.length === width * height * 4 ? { data: got.data, width, height } : null;
  } catch {
    return null;
  }
};

/**
 * The brightest texel of a label's picture (by its darkest channel) that is opaque and whose eight neighbours are
 * the same colour, so that the picture read at its middle gives exactly it. Null when the picture cannot be read
 * here, is turned or moved on its shape, or has no such texel with every channel at 8 of 255 or more.
 */
export const flatTexelOf = (tex: THREE.Texture): FlatTexel | null => {
  if (tex.channel !== 0 || tex.premultiplyAlpha) return null;
  if (tex.offset.x !== 0 || tex.offset.y !== 0 || tex.repeat.x !== 1 || tex.repeat.y !== 1 || tex.rotation !== 0) return null;
  if (tex.colorSpace !== THREE.SRGBColorSpace && tex.colorSpace !== THREE.NoColorSpace) return null;
  const px = pixelsOf(tex);
  if (!px) return null;
  const { data, width, height } = px;
  let best = -1;
  let bx = 0;
  let by = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      if (data[i + 3] !== 255) continue;
      const low = Math.min(data[i], data[i + 1], data[i + 2]);
      if (low < 8 || low <= best) continue;
      let flat = true;
      for (let dy = -1; dy <= 1 && flat; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = Math.min(width - 1, Math.max(0, x + dx));
          const ny = Math.min(height - 1, Math.max(0, y + dy));
          const j = (ny * width + nx) * 4;
          if (data[j] !== data[i] || data[j + 1] !== data[i + 1] || data[j + 2] !== data[i + 2] || data[j + 3] !== 255) {
            flat = false;
            break;
          }
        }
      }
      if (!flat) continue;
      best = low;
      bx = x;
      by = y;
    }
  }
  if (best < 0) return null;
  const i = (by * width + bx) * 4;
  const srgb = tex.colorSpace === THREE.SRGBColorSpace;
  const lin = (c: number): number => (srgb ? srgbToLinear(c) : c / 255);
  const v = (by + 0.5) / height;
  return { uv: [(bx + 0.5) / width, tex.flipY ? 1 - v : v], linear: [lin(data[i]), lin(data[i + 1]), lin(data[i + 2])], texel: [bx, by] };
};

const OTHER_MAPS = ["normalMap", "roughnessMap", "metalnessMap", "aoMap", "emissiveMap", "alphaMap", "envMap", "bumpMap", "lightMap", "displacementMap"] as const;

/** A material the one shape can stand in for: a plain solid MeshStandardMaterial, with no picture but the colour's. */
const solidAndPlain = (m: THREE.Material): m is THREE.MeshStandardMaterial => {
  const s = m as THREE.MeshStandardMaterial;
  if (!s.isMeshStandardMaterial || (s as unknown as { isMeshPhysicalMaterial?: boolean }).isMeshPhysicalMaterial) return false;
  if (s.transparent || s.opacity !== 1 || s.side !== THREE.FrontSide || s.alphaTest !== 0) return false;
  if (s.flatShading || s.wireframe || !s.depthTest || !s.depthWrite || !s.visible || s.envMapIntensity !== 1) return false;
  if (s.emissive.r !== 0 || s.emissive.g !== 0 || s.emissive.b !== 0) return false;
  for (const k of OTHER_MAPS) if (s[k]) return false;
  return true;
};

export interface RoughThingResult {
  /** The one shape made of the thing's solid parts, or null when they were left as they are. */
  merged: THREE.Mesh | null;
  /** How many shapes were joined into it. */
  joined: number;
  /** The shapes left as they were (see-through, or not plain). */
  kept: number;
}

/**
 * Joins the solid shapes of one bought thing's model into one shape with one material, in place, and sets on every
 * shape of the model whether it is drawn in the lamp's shadow pass. Call it once the model's shapes are where they
 * stay in the model. The model's own place, turn and scale are not touched.
 */
export const mergeThingForRough = (model: THREE.Group, table: RoughTable, cast: boolean): RoughThingResult => {
  model.updateMatrixWorld(true);
  const all: THREE.Mesh[] = [];
  model.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) all.push(o as THREE.Mesh);
  });
  const leave = (): RoughThingResult => {
    for (const m of all) m.castShadow = cast && m.castShadow;
    return { merged: null, joined: 0, kept: all.length };
  };
  const inv = new THREE.Matrix4().copy(model.matrixWorld).invert();
  let solid = all.filter((m) => !Array.isArray(m.material) && solidAndPlain(m.material) && m.visible && new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld).determinant() > 0 && !!m.geometry.attributes.position && !m.geometry.morphAttributes.position);
  // One picture at most: the first label's. Its parts join when a flat texel of it can be read for the other parts.
  let map: THREE.Texture | null = null;
  let flat: FlatTexel | null = null;
  for (const m of solid) {
    const own = (m.material as THREE.MeshStandardMaterial).map;
    if (own && own.channel === 0 && m.geometry.attributes.uv) {
      map = own;
      break;
    }
  }
  if (map) {
    flat = flatTexelOf(map);
    if (!flat) map = null;
  }
  solid = solid.filter((m) => {
    const own = (m.material as THREE.MeshStandardMaterial).map;
    return !own || (own === map && !!m.geometry.attributes.uv);
  });
  if (solid.length < 2) return leave();

  const parts: THREE.BufferGeometry[] = [];
  const fail = (): RoughThingResult => {
    for (const g of parts) g.dispose();
    return leave();
  };
  const rel = new THREE.Matrix4();
  const anyNotIndexed = solid.some((m) => m.geometry.index === null);
  for (const mesh of solid) {
    const mat = mesh.material as THREE.MeshStandardMaterial;
    let g = mesh.geometry.clone();
    g.clearGroups();
    if (anyNotIndexed && g.index !== null) {
      const flatG = g.toNonIndexed();
      g.dispose();
      g = flatG;
    }
    rel.multiplyMatrices(inv, mesh.matrixWorld);
    g.applyMatrix4(rel);
    if (!g.attributes.normal) g.computeVertexNormals();
    const n = g.attributes.position.count;
    // The corners' colour: the material's colour, times the corners' own where the material reads them, and for a
    // part without a picture under a material with one, divided by the texel it reads.
    const had = mat.vertexColors ? (g.attributes.color as THREE.BufferAttribute | undefined) : undefined;
    const colour = new Float32Array(n * 3);
    const withPicture = map !== null && mat.map === map;
    const div: readonly [number, number, number] = map !== null && !withPicture && flat ? flat.linear : [1, 1, 1];
    for (let i = 0; i < n; i++) {
      colour[i * 3] = (mat.color.r * (had ? had.getX(i) : 1)) / div[0];
      colour[i * 3 + 1] = (mat.color.g * (had ? had.getY(i) : 1)) / div[1];
      colour[i * 3 + 2] = (mat.color.b * (had ? had.getZ(i) : 1)) / div[2];
    }
    const [u1, v1] = table.uvOf(table.slotOf(mat.roughness, mat.metalness));
    const uv1 = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      uv1[i * 2] = u1;
      uv1[i * 2 + 1] = v1;
    }
    let uv: THREE.BufferAttribute;
    if (map !== null && flat) {
      if (withPicture) {
        const own = g.attributes.uv as THREE.BufferAttribute;
        uv = new THREE.BufferAttribute(new Float32Array(n * 2), 2);
        for (let i = 0; i < n; i++) uv.setXY(i, own.getX(i), own.getY(i));
      } else {
        uv = new THREE.BufferAttribute(new Float32Array(n * 2), 2);
        for (let i = 0; i < n; i++) uv.setXY(i, flat.uv[0], flat.uv[1]);
      }
    } else {
      // No picture is read through the first uv on this thing. The part's own are kept all the same (zeros where
      // it had none), so the joined shape has every set of corners' numbers a shape of the film tier has.
      const own = g.attributes.uv as THREE.BufferAttribute | undefined;
      uv = new THREE.BufferAttribute(new Float32Array(n * 2), 2);
      if (own) for (let i = 0; i < n; i++) uv.setXY(i, own.getX(i), own.getY(i));
    }
    const position = g.attributes.position;
    const normal = g.attributes.normal;
    for (const k of Object.keys(g.attributes)) g.deleteAttribute(k);
    g.setAttribute("position", position);
    g.setAttribute("normal", normal);
    g.setAttribute("color", new THREE.BufferAttribute(colour, 3));
    g.setAttribute("uv", uv);
    g.setAttribute("uv1", new THREE.BufferAttribute(uv1, 2));
    parts.push(g);
  }
  const one = mergeGeometries(parts, false);
  if (!one) return fail();
  for (const g of parts) g.dispose();
  one.computeBoundingBox();
  one.computeBoundingSphere();

  const material = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 1, metalness: 1, roughnessMap: table.texture, metalnessMap: table.texture, map });
  material.name = "shop.thing.rough";
  const merged = new THREE.Mesh(one, material);
  merged.name = `${model.name}.rough`;
  merged.receiveShadow = solid.every((m) => m.receiveShadow);
  const castBefore = solid.some((m) => m.castShadow);

  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  for (const m of solid) {
    geometries.add(m.geometry);
    materials.add(m.material as THREE.Material);
    m.parent?.remove(m);
  }
  for (const g of geometries) g.dispose();
  for (const m of materials) m.dispose();
  model.add(merged);
  model.updateMatrixWorld(true);
  const kept = all.filter((m) => !solid.includes(m));
  for (const m of kept) m.castShadow = cast && m.castShadow;
  merged.castShadow = cast && castBefore;
  return { merged, joined: solid.length, kept: kept.length };
};
