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
// is drawn: it stays a shape of its own. One solid shape, with a picture of its own (a die) or without (the ball),
// takes the same one material as a join of one, so that it can stand in the one still shape.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * Whether a bought thing is drawn in the lamp's shadow pass on the rough tier. THE ONE PLACE: every shape of every
 * bought thing the shop draws on the rough tier takes its `castShadow` from this. The film tier does not read it.
 */
export const ROUGH_THINGS_CAST_SHADOW = true;

/**
 * One shape that is drawn for the lamp's shadow only, for all the bought things that rest, in place of one shadow
 * draw for each of them (B719, point 2; "range" taken as the setting by the lead, B803).
 *   - "off": every bought thing is drawn in the lamp's shadow pass by its own shapes.
 *   - "shape": the shapes of a bought thing at rest are not drawn in the shadow pass; their corners, where the
 *     things stand, are in one shape that writes no colour and no depth in the frame and is drawn in the shadow
 *     pass. A thing that is held, moves or is on a path is drawn in the shadow pass by its own shapes.
 *   - "range": as "shape", and the one shape has no triangles to draw but while the shadow pass draws it.
 * A layer the frame's camera does not draw was tried once and is not a setting: three's shadow pass tests a shape
 * against the frame camera's layers, so such a shape casts nothing (pipeline/look/bench/shop_pass44/MEASURES.md).
 * Rough tier only. The page reads `?shopOneShadow=off|shape|range` over this, so the bench can draw each.
 */
export type OneShadowShape = "off" | "shape" | "range";
export const ROUGH_THINGS_ONE_SHADOW_SHAPE: OneShadowShape = "range";
const ONE_SHADOW_WORDS: readonly OneShadowShape[] = ["off", "shape", "range"];

/** What is asked for here: the page's `?shopOneShadow=` when it is one of the three words, else the setting above. */
export const oneShadowShapeAsked = (): OneShadowShape => {
  if (typeof window !== "undefined" && window.location && typeof window.location.search === "string") {
    const said = new URLSearchParams(window.location.search).get("shopOneShadow");
    if (said !== null && (ONE_SHADOW_WORDS as readonly string[]).includes(said)) return said as OneShadowShape;
  }
  return ROUGH_THINGS_ONE_SHADOW_SHAPE;
};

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
  // Nothing solid and plain to join: left as it is. One shape is joined all the same, a join of one, without a
  // picture (the ball) or with its own (a die; B930 (7) step B): it takes the one material, its colour in its
  // corners and its roughness in the table, so that it can stand in the one still shape (stillPartOf).
  if (solid.length < 1) return leave();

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

/** The corners and triangles of a model's shapes that are drawn in the lamp's shadow pass, in the model's own space. */
export interface Casters {
  /** x, y, z of each corner. */
  readonly position: Float32Array;
  /** Three corners a triangle, wound so that a FrontSide material draws in the shadow pass what the model's own shapes draw there. */
  readonly index: Uint32Array;
  /** The shapes they were read from. */
  readonly meshes: readonly THREE.Mesh[];
}

/** The side of a shape the lamp's shadow pass draws (three's WebGLShadowMap: the back of a FrontSide material, the front of a BackSide one, both of a DoubleSide one, or the material's own `shadowSide`). */
const shadowSideOf = (m: THREE.Material): THREE.Side => m.shadowSide ?? (m.side === THREE.FrontSide ? THREE.BackSide : m.side === THREE.BackSide ? THREE.FrontSide : THREE.DoubleSide);

/**
 * Reads the shapes of one bought thing's model that cast (after mergeThingForRough has set which do) into one
 * list of corners and triangles in the model's own space. Null when the model has a caster the one shape cannot
 * stand in for (more than one material on a shape, a cut-out by `alphaTest` or an alpha picture, moving corners,
 * a line or points that cast): such a thing goes on casting by its own shapes. A model with no caster gives an
 * empty list.
 */
export const castersOf = (model: THREE.Object3D): Casters | null => {
  model.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(model.matrixWorld).invert();
  const rel = new THREE.Matrix4();
  const v = new THREE.Vector3();
  const meshes: THREE.Mesh[] = [];
  let ok = true;
  model.traverse((o) => {
    const caster = o as THREE.Mesh & { isLine?: boolean; isPoints?: boolean; isSkinnedMesh?: boolean; isInstancedMesh?: boolean; isBatchedMesh?: boolean };
    if (!caster.castShadow) return;
    if (caster.isLine || caster.isPoints) ok = false;
    if (!caster.isMesh) return;
    const mat = caster.material as THREE.Material & { alphaMap?: THREE.Texture | null; displacementMap?: THREE.Texture | null; wireframe?: boolean };
    if (Array.isArray(caster.material) || caster.isSkinnedMesh || caster.isInstancedMesh || caster.isBatchedMesh) ok = false;
    else if (!mat.visible || mat.alphaTest > 0 || mat.alphaMap || mat.displacementMap || mat.wireframe === true) ok = false;
    else if (!caster.geometry.attributes.position || Object.keys(caster.geometry.morphAttributes).length > 0) ok = false;
    else if (caster.customDepthMaterial) ok = false;
    else meshes.push(caster);
  });
  if (!ok) return null;
  let corners = 0;
  let places = 0;
  for (const m of meshes) {
    const g = m.geometry;
    const n = g.index ? g.index.count : g.attributes.position.count;
    corners += g.attributes.position.count;
    places += (n - (n % 3)) * (shadowSideOf(m.material as THREE.Material) === THREE.DoubleSide ? 2 : 1);
  }
  const position = new Float32Array(corners * 3);
  const index = new Uint32Array(places);
  let at = 0;
  let ix = 0;
  for (const m of meshes) {
    const g = m.geometry;
    const pos = g.attributes.position;
    rel.multiplyMatrices(inv, m.matrixWorld);
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(rel);
      position[(at + i) * 3] = v.x;
      position[(at + i) * 3 + 1] = v.y;
      position[(at + i) * 3 + 2] = v.z;
    }
    const side = shadowSideOf(m.material as THREE.Material);
    // A mirrored shape is wound the other way once its corners are where they stand.
    const mirrored = rel.determinant() < 0;
    // The one shape's material is FrontSide: the shadow pass draws its back. A shape whose back the shadow pass
    // draws keeps its winding; one whose front it draws is wound the other way; one drawn on both sides is in twice.
    const asIs = side === THREE.DoubleSide || (side === THREE.BackSide) !== mirrored;
    const turned = side === THREE.DoubleSide || !asIs;
    const n = g.index ? g.index.count : pos.count;
    const corner = (k: number): number => at + (g.index ? g.index.getX(k) : k);
    for (let k = 0; k + 2 < n; k += 3) {
      if (asIs) {
        index[ix++] = corner(k);
        index[ix++] = corner(k + 1);
        index[ix++] = corner(k + 2);
      }
      if (turned) {
        index[ix++] = corner(k);
        index[ix++] = corner(k + 2);
        index[ix++] = corner(k + 1);
      }
    }
    at += pos.count;
  }
  return { position, index, meshes };
};

/** The one shape: drawn for the lamp's shadow, and nothing of it seen in the frame. */
export interface ShadowShape {
  readonly mesh: THREE.Mesh;
  /** Puts these things in the shape, each where its matrix (in the space of the shape's parent) stands it. */
  set(parts: readonly { casters: Casters; matrix: THREE.Matrix4 }[]): void;
  /** How many things, corners and triangles are in it. */
  count(): { things: number; corners: number; triangles: number };
  /** How many times it was made anew. */
  made(): number;
  dispose(): void;
}

export const SHADOW_SHAPE_NAME = "shop.things.shadow";

export const makeShadowShape = (how: Exclude<OneShadowShape, "off">): ShadowShape => {
  const material = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false });
  material.name = "shop.things.shadow";
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material);
  mesh.name = SHADOW_SHAPE_NAME;
  mesh.castShadow = true;
  mesh.receiveShadow = false;
  mesh.visible = false;
  mesh.matrixAutoUpdate = false;
  let things = 0;
  let corners = 0;
  let triangles = 0;
  let made = 0;
  if (how === "range") {
    // In the frame the range begins past the last corner: three's renderBufferDirect finds less than nothing to
    // draw and returns before the draw. The shadow pass sets the whole range for its one draw and puts it back.
    mesh.onBeforeShadow = () => mesh.geometry.setDrawRange(0, Infinity);
    mesh.onAfterShadow = () => mesh.geometry.setDrawRange(triangles * 3 + 3, 0);
  }
  const v = new THREE.Vector3();
  return {
    mesh,
    set(parts): void {
      let nc = 0;
      let ni = 0;
      for (const part of parts) {
        nc += part.casters.position.length / 3;
        ni += part.casters.index.length;
      }
      mesh.geometry.dispose();
      const g = new THREE.BufferGeometry();
      const position = new Float32Array(nc * 3);
      const index = new Uint32Array(ni);
      const box = new THREE.Box3();
      let at = 0;
      let ix = 0;
      for (const part of parts) {
        const from = part.casters.position;
        const n = from.length / 3;
        for (let i = 0; i < n; i++) {
          v.set(from[i * 3], from[i * 3 + 1], from[i * 3 + 2]).applyMatrix4(part.matrix);
          position[(at + i) * 3] = v.x;
          position[(at + i) * 3 + 1] = v.y;
          position[(at + i) * 3 + 2] = v.z;
          box.expandByPoint(v);
        }
        const tri = part.casters.index;
        for (let k = 0; k < tri.length; k++) index[ix++] = at + tri[k];
        at += n;
      }
      g.setAttribute("position", new THREE.BufferAttribute(position, 3));
      g.setIndex(new THREE.BufferAttribute(index, 1));
      g.boundingBox = box.clone();
      g.boundingSphere = box.isEmpty() ? new THREE.Sphere() : box.getBoundingSphere(new THREE.Sphere());
      mesh.geometry = g;
      things = parts.length;
      corners = nc;
      triangles = ni / 3;
      if (how === "range") g.setDrawRange(ni + 3, 0);
      mesh.visible = ni > 0;
      made++;
      // For a bench tool and the tests: what is in it, read off the shape itself.
      mesh.userData.things = things;
      mesh.userData.triangles = triangles;
      mesh.userData.made = made;
    },
    count: () => ({ things, corners, triangles }),
    made: () => made,
    dispose(): void {
      mesh.parent?.remove(mesh);
      mesh.geometry.dispose();
      material.dispose();
    },
  };
};

/**
 * THE PICTURES OF THE ONE STILL SHAPE (the lead's B930 (7) step B, B1427 (3), B1521 (5)).
 *
 * The one still shape has one material. So that a thing with a picture can stand in it, the material reads two
 * pictures of the shop's own and each corner says which of them its thing reads (`pictureAt`):
 *   - the labels: four pictures of 256 x 160, one above the other in one array of pictures (a layer a label);
 *   - the die's faces: one picture of 384 x 256;
 *   - a thing without a picture reads neither: its corners' colour is taken as it is.
 * Each is a copy of the picture's own texels, read the same way as the picture alone (sRGB, its edge repeated,
 * smaller copies made by the card, the same anisotropy), and the thing's own uv are kept as they are. So the card
 * reads the same texels at the same places as when the thing is drawn by itself, at the picture's edge too.
 * (One sheet with the pictures side by side was tried first and was NOT the same: at a label's edge a smaller copy
 * of a picture alone repeats that copy's own edge, and no margin on a sheet does; 428 pixels differed from the
 * seat, by up to 24 levels.)
 * Pictures with the same words (two bottles of the same whiskey) share one layer; every die shares the one picture
 * of the faces. A label for which no layer is free, or a picture that is not of these sizes or not read this way,
 * gets no place: its thing is drawn by itself, as before.
 * Made only where there is a page with canvases: without one no thing has a picture. Rough tier only.
 */
export const STILL_SHEET = {
  labels: { count: 4, width: 256, height: 160 },
  faces: { width: 384, height: 256 },
  anisotropy: 4,
} as const;
/** What a corner of a thing without a picture says in `pictureAt`; a label says its layer, a die STILL_SHEET.labels.count. */
export const STILL_NO_PICTURE = -1;

export interface StillSheet {
  /** The labels, a layer a label. */
  readonly labels: THREE.DataArrayTexture;
  /** The die's faces. */
  readonly faces: THREE.DataTexture;
  /** What the corners of a thing with this picture say in `pictureAt`: copied in the first time it is asked for; null when it can have no place. */
  placeOf(tex: THREE.Texture): number | null;
  /** How many pictures are in: the labels' layers taken, and one more with the die's faces. */
  used(): number;
  dispose(): void;
}

/** What names a picture's texels: a label's words and how wide they were drawn, the die's faces, else the picture itself as it was last written. */
const pictureKey = (tex: THREE.Texture): string => {
  const label = tex.userData?.shopLabel;
  if (label) return `label:${JSON.stringify(label)}:${String(tex.userData.lettersWide ?? 1)}`;
  if (tex.userData?.shopDie === true) return "die";
  return `picture:${tex.uuid}:${tex.version}`;
};

/** The pictures of the one still shape, or null where there is no page with canvases. */
export const makeStillSheet = (): StillSheet | null => {
  if (typeof document === "undefined") return null;
  const { labels: L, faces: F } = STILL_SHEET;
  const read = <T extends THREE.Texture>(tex: T, name: string): T => {
    tex.name = name;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps = true;
    tex.anisotropy = STILL_SHEET.anisotropy;
    tex.needsUpdate = true;
    return tex;
  };
  const labels = read(new THREE.DataArrayTexture(new Uint8Array(L.width * L.height * 4 * L.count).fill(255), L.width, L.height, L.count), "shop.things.still.labels");
  const faces = read(new THREE.DataTexture(new Uint8Array(F.width * F.height * 4).fill(255), F.width, F.height, THREE.RGBAFormat, THREE.UnsignedByteType), "shop.things.still.faces");
  const places = new Map<string, number | null>();
  let layers = 0;
  let facesIn = false;
  return {
    labels,
    faces,
    placeOf(tex): number | null {
      // A label made before the card's two faces are in carries the device's type till it is drawn again
      // (src/shop/props3d.ts): no copy of it is taken, and the answer is not kept against it.
      if (tex.userData?.shopLabel && tex.userData.lettersAwaited === true) return null;
      const key = pictureKey(tex);
      const known = places.get(key);
      if (known !== undefined) return known;
      const none = (): null => {
        places.set(key, null);
        return null;
      };
      // Read as the shop's copies are read: the first uv, not moved or turned, sRGB, its edge repeated, smaller
      // copies made, blended between texels and between copies, the same anisotropy.
      const sameRead =
        tex.channel === 0 && !tex.premultiplyAlpha && tex.offset.x === 0 && tex.offset.y === 0 && tex.repeat.x === 1 && tex.repeat.y === 1 && tex.rotation === 0 &&
        tex.colorSpace === THREE.SRGBColorSpace && tex.wrapS === THREE.ClampToEdgeWrapping && tex.wrapT === THREE.ClampToEdgeWrapping &&
        tex.generateMipmaps === true && tex.minFilter === THREE.LinearMipmapLinearFilter && tex.magFilter === THREE.LinearFilter && tex.anisotropy === STILL_SHEET.anisotropy;
      if (!sameRead) return none();
      const px = pixelsOf(tex);
      if (!px) return none();
      const isFaces = px.width === F.width && px.height === F.height;
      const isLabel = px.width === L.width && px.height === L.height;
      if (!(isFaces && !facesIn) && !(isLabel && layers < L.count)) return none();
      // Every texel must be solid: a canvas keeps a see-through texel's colour times its alpha, the card does not.
      for (let i = 3; i < px.data.length; i += 4) if (px.data[i] !== 255) return none();
      const to = (isFaces ? faces.image.data : labels.image.data) as Uint8Array;
      const first = isFaces ? 0 : layers * L.width * L.height * 4;
      const wide = px.width * 4;
      // The card's first row is the bottom one: a picture read upside down (a canvas's, flipY) is copied row for
      // row from its last, one read as it lies from its first.
      for (let y = 0; y < px.height; y++) {
        const from = (tex.flipY ? px.height - 1 - y : y) * wide;
        for (let x = 0; x < wide; x++) to[first + y * wide + x] = px.data[from + x];
      }
      const at = isFaces ? L.count : layers;
      if (isFaces) {
        facesIn = true;
        faces.needsUpdate = true;
      } else {
        layers++;
        labels.needsUpdate = true;
      }
      places.set(key, at);
      return at;
    },
    used: () => layers + (facesIn ? 1 : 0),
    dispose(): void {
      labels.dispose();
      faces.dispose();
      places.clear();
    },
  };
};

/**
 * One shape drawn in the frame for all the bought things that rest and whose one material is the plain one (the
 * lead's B394, point 4, and B930, point 7): every such thing is one draw now, each with a material of its own that
 * has the same numbers and the same two pictures (no label), so the frame draws the same thing once for each.
 *   - "off": every bought thing is drawn in the frame by its own shapes.
 *   - "own": the joined shape of a bought thing at rest (mergeThingForRough's, with no picture) is not drawn by
 *     itself; it stands in one shape with one material of those same numbers. A thing that is held, moves or is on
 *     a path is drawn by its own shapes, and so is a thing with a label, a see-through part (the wall of the glass)
 *     and a thing whose solid parts were one shape already. The frame draws each corner of the one shape from the
 *     thing's OWN numbers and the thing's own matrices of that draw (see makeStillShape), in one step as when the
 *     thing is drawn by itself: a frame is then the same to the pixel as with "off" (MEASURED, ROUGH-THINGS.md).
 * (A word "on" stood here for a day: the same one shape drawn from corners kept where the things stand. A few
 * pixels of a frame differed from "off" in the last bit, and the lead's B1191 took the word out.)
 * The one shape is made anew only when the set of things in it changes. Rough tier only. The page reads
 * `?shopOneStill=off|own` over this, so the bench can draw each.
 */
export type OneStillShape = "off" | "own";
export const ROUGH_THINGS_ONE_STILL_SHAPE: OneStillShape = "own";
const ONE_STILL_WORDS: readonly OneStillShape[] = ["off", "own"];

/** What is asked for here: the page's `?shopOneStill=` when it is one of the two words, else the setting above. */
export const oneStillShapeAsked = (): OneStillShape => {
  if (typeof window !== "undefined" && window.location && typeof window.location.search === "string") {
    const said = new URLSearchParams(window.location.search).get("shopOneStill");
    if (said !== null && (ONE_STILL_WORDS as readonly string[]).includes(said)) return said as OneStillShape;
  }
  return ROUGH_THINGS_ONE_STILL_SHAPE;
};

export const STILL_SHAPE_NAME = "shop.things.still";
/** The numbers every corner of the one still shape has, and every joined shape that can stand in it. */
export const STILL_SHAPE_ATTRIBUTES = ["position", "normal", "color", "uv", "uv1"] as const;

/**
 * The joined shape of a bought thing if it can stand in the one still shape, else null: made by
 * mergeThingForRough, its material the one material (both pictures of roughness and metalness this table's; no
 * picture, or with `sheet` a picture that has a place on it), every set of corners' numbers there, no moving
 * corners, and it takes the lamp's shadow. With no sheet a thing with a picture is never held.
 */
export const stillPartOf = (mesh: THREE.Mesh | null | undefined, table: RoughTable, sheet: StillSheet | null = null): THREE.Mesh | null => {
  if (!mesh || Array.isArray(mesh.material)) return null;
  const mat = mesh.material as THREE.MeshStandardMaterial;
  if (!mat.isMeshStandardMaterial || mat.name !== "shop.thing.rough") return null;
  if (mat.map !== null && !(sheet && sheet.placeOf(mat.map) !== null)) return null;
  if (mat.roughnessMap !== table.texture || mat.metalnessMap !== table.texture || !mat.vertexColors) return null;
  if (mat.transparent || mat.side !== THREE.FrontSide || mat.opacity !== 1 || mat.alphaTest > 0) return null;
  const g = mesh.geometry;
  if (STILL_SHAPE_ATTRIBUTES.some((name) => !g.attributes[name]) || Object.keys(g.morphAttributes).length > 0) return null;
  if (!mesh.receiveShadow) return null;
  return mesh;
};

/** The one still shape: the resting plain things, drawn in the frame once. */
export interface StillShape {
  readonly mesh: THREE.Mesh;
  /** Puts these joined shapes in the one shape, each where its matrix (in the space of the one shape's parent) stands it. */
  set(parts: readonly { part: THREE.Mesh; matrix: THREE.Matrix4 }[]): void;
  /** How many things, corners and triangles are in it. */
  count(): { things: number; corners: number; triangles: number };
  /** How many times it was made anew. */
  made(): number;
  dispose(): void;
}

/** `cast`: whether the one shape is drawn in the lamp's shadow pass (it is when its things do not cast by another shape). */
/** How many numbers wide a thing's row of the one shape's table of matrices is: 4 columns, 3 and 4. */
export const STILL_MATRIX_TEXELS = 11;

/**
 * The one shape is sent each thing's OWN corners and, for every draw, each thing's own three matrices (the very
 * numbers three.js would hand the thing's own shape for this camera), so a corner is moved to the screen in the same
 * one step as when the thing is drawn by itself. The corners where the things stand are kept too, for the cull
 * sphere and for any other material the shape is drawn with (the lamp's depth pass, a capture's normals).
 * THE LIMIT: the table is written for the ONE camera three.js hands a draw. With both eyes in one draw (three.js's
 * stereo in a single pass, which this page does not ask for) it would hold one eye's matrices for both; a test in
 * tests/shop.onestill.test.ts fails if the page asks for that while the setting is "own".
 */
export const makeStillShape = (table: RoughTable, cast: boolean, sheet: StillSheet | null = null): StillShape => {
  // The numbers of mergeThingForRough's material; its picture is the die's faces where there are the shop's
  // pictures (STILL_SHEET; the labels are read beside it, below), else none.
  const material = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 1, metalness: 1, roughnessMap: table.texture, metalnessMap: table.texture, map: sheet ? sheet.faces : null });
  material.name = "shop.things.still";
  // The labels reach the shader in onBeforeCompile (below), where a walk of the scene's materials does not find them.
  // Named on the material as well, so the page's count of the pictures it holds (pipeline/look/bench/
  // whole_game_join1/pictures.mjs reads a material's own entries) counts them. three.js reads no entry of this name.
  if (sheet) (material as THREE.MeshStandardMaterial & { stillLabels?: THREE.DataArrayTexture }).stillLabels = sheet.labels;
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material);
  mesh.name = STILL_SHAPE_NAME;
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  mesh.visible = false;
  mesh.matrixAutoUpdate = false;
  mesh.userData.sheet = sheet;
  let things = 0;
  let corners = 0;
  let triangles = 0;
  let made = 0;
  const v = new THREE.Vector3();
  const turn = new THREE.Matrix3();
  // The table of matrices, a row a thing, written at every draw for that draw's camera.
  const matrices: { value: THREE.DataTexture | null } = { value: null };
  let held: readonly THREE.Mesh[] = [];
  const mv = new THREE.Matrix4();
  const nm = new THREE.Matrix3();
  material.onBeforeCompile = (shader): void => {
    shader.uniforms.stillMatrices = matrices;
    const chunk = THREE.ShaderChunk;
    shader.vertexShader = shader.vertexShader
      .replace("void main() {", `attribute vec3 ownPosition;\nattribute vec3 ownNormal;\nattribute float thingAt;\nuniform highp sampler2D stillMatrices;\nvoid main() {
	int stillRow = int( thingAt + 0.5 );
	mat4 stillModelView = mat4( texelFetch( stillMatrices, ivec2( 0, stillRow ), 0 ), texelFetch( stillMatrices, ivec2( 1, stillRow ), 0 ), texelFetch( stillMatrices, ivec2( 2, stillRow ), 0 ), texelFetch( stillMatrices, ivec2( 3, stillRow ), 0 ) );
	mat3 stillNormalMatrix = mat3( texelFetch( stillMatrices, ivec2( 4, stillRow ), 0 ).xyz, texelFetch( stillMatrices, ivec2( 5, stillRow ), 0 ).xyz, texelFetch( stillMatrices, ivec2( 6, stillRow ), 0 ).xyz );
	mat4 stillModel = mat4( texelFetch( stillMatrices, ivec2( 7, stillRow ), 0 ), texelFetch( stillMatrices, ivec2( 8, stillRow ), 0 ), texelFetch( stillMatrices, ivec2( 9, stillRow ), 0 ), texelFetch( stillMatrices, ivec2( 10, stillRow ), 0 ) );`)
      .replace("#include <beginnormal_vertex>", chunk.beginnormal_vertex.replace("vec3( normal )", "vec3( ownNormal )"))
      .replace("#include <defaultnormal_vertex>", chunk.defaultnormal_vertex.replace(/normalMatrix/g, "stillNormalMatrix").replace(/modelViewMatrix/g, "stillModelView"))
      .replace("#include <begin_vertex>", chunk.begin_vertex.replace(/vec3\( position \)/g, "vec3( ownPosition )"))
      .replace("#include <project_vertex>", chunk.project_vertex.replace(/modelViewMatrix/g, "stillModelView"))
      .replace("#include <worldpos_vertex>", chunk.worldpos_vertex.replace(/modelMatrix/g, "stillModel"));
    if (!sheet) return;
    // Which picture a corner's thing reads. Both pictures are read at every pixel, with the thing's own uv, and the
    // one its thing reads is taken: a label's layer, the die's faces, or neither (white, the colour as it is).
    shader.uniforms.stillLabels = { value: sheet.labels };
    shader.vertexShader = shader.vertexShader
      .replace("void main() {", "attribute float pictureAt;\nflat varying float vPictureAt;\nvoid main() {\n\tvPictureAt = pictureAt;");
    shader.fragmentShader = shader.fragmentShader
      .replace("void main() {", "uniform highp sampler2DArray stillLabels;\nflat varying float vPictureAt;\nvoid main() {")
      .replace(
        "#include <map_fragment>",
        `#ifdef USE_MAP
	vec4 stillFaces = texture2D( map, vMapUv );
	vec4 stillLabel = texture( stillLabels, vec3( vMapUv, max( vPictureAt, 0.0 ) ) );
	diffuseColor *= vPictureAt < -0.5 ? vec4( 1.0 ) : vPictureAt > ${(STILL_SHEET.labels.count - 0.5).toFixed(1)} ? stillFaces : stillLabel;
#endif`,
      );
  };
  material.customProgramCacheKey = (): string => (sheet ? "shop.things.still.own.sheet" : "shop.things.still.own");
  mesh.onBeforeRender = (_renderer, _scene, camera): void => {
    const tex = matrices.value;
    if (!tex) return;
    const data = tex.image.data as Float32Array;
    for (let row = 0; row < held.length; row++) {
      const part = held[row];
      // As WebGLRenderer does for a shape of its own: modelView, its normal matrix, the model's matrix.
      mv.multiplyMatrices(camera.matrixWorldInverse, part.matrixWorld);
      nm.getNormalMatrix(mv);
      const at = row * STILL_MATRIX_TEXELS * 4;
      for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) data[at + c * 4 + r] = mv.elements[c * 4 + r];
      for (let c = 0; c < 3; c++) {
        for (let r = 0; r < 3; r++) data[at + (4 + c) * 4 + r] = nm.elements[c * 3 + r];
        data[at + (4 + c) * 4 + 3] = 0;
      }
      for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) data[at + (7 + c) * 4 + r] = part.matrixWorld.elements[c * 4 + r];
    }
    tex.needsUpdate = true;
  };
  return {
    mesh,
    set(parts): void {
      let nc = 0;
      let ni = 0;
      for (const { part } of parts) {
        const g = part.geometry;
        nc += g.attributes.position.count;
        const n = g.index ? g.index.count : g.attributes.position.count;
        ni += n - (n % 3);
      }
      mesh.geometry.dispose();
      const g = new THREE.BufferGeometry();
      const position = new Float32Array(nc * 3);
      const normal = new Float32Array(nc * 3);
      const colour = new Float32Array(nc * 3);
      const uv = new Float32Array(nc * 2);
      const uv1 = new Float32Array(nc * 2);
      const index = new Uint32Array(ni);
      const ownPosition = new Float32Array(nc * 3);
      const ownNormal = new Float32Array(nc * 3);
      const thingAt = new Float32Array(nc);
      const pictureAt = sheet ? new Float32Array(nc) : null;
      let row = 0;
      const box = new THREE.Box3();
      let at = 0;
      let ix = 0;
      for (const { part, matrix } of parts) {
        const from = part.geometry;
        const pos = from.attributes.position;
        const nor = from.attributes.normal;
        const col = from.attributes.color;
        const u0 = from.attributes.uv;
        const u1 = from.attributes.uv1;
        const n = pos.count;
        // With the shop's pictures: which of them the thing reads.
        const own = (part.material as THREE.MeshStandardMaterial).map;
        const place = sheet && own ? (sheet.placeOf(own) ?? STILL_NO_PICTURE) : STILL_NO_PICTURE;
        turn.getNormalMatrix(matrix);
        for (let i = 0; i < n; i++) {
          v.fromBufferAttribute(pos, i).applyMatrix4(matrix);
          position[(at + i) * 3] = v.x;
          position[(at + i) * 3 + 1] = v.y;
          position[(at + i) * 3 + 2] = v.z;
          box.expandByPoint(v);
          v.fromBufferAttribute(nor, i).applyMatrix3(turn).normalize();
          normal[(at + i) * 3] = v.x;
          normal[(at + i) * 3 + 1] = v.y;
          normal[(at + i) * 3 + 2] = v.z;
          colour[(at + i) * 3] = col.getX(i);
          colour[(at + i) * 3 + 1] = col.getY(i);
          colour[(at + i) * 3 + 2] = col.getZ(i);
          uv[(at + i) * 2] = u0.getX(i);
          uv[(at + i) * 2 + 1] = u0.getY(i);
          if (pictureAt) pictureAt[at + i] = place;
          uv1[(at + i) * 2] = u1.getX(i);
          uv1[(at + i) * 2 + 1] = u1.getY(i);
          ownPosition[(at + i) * 3] = pos.getX(i);
          ownPosition[(at + i) * 3 + 1] = pos.getY(i);
          ownPosition[(at + i) * 3 + 2] = pos.getZ(i);
          ownNormal[(at + i) * 3] = nor.getX(i);
          ownNormal[(at + i) * 3 + 1] = nor.getY(i);
          ownNormal[(at + i) * 3 + 2] = nor.getZ(i);
          thingAt[at + i] = row;
        }
        row++;
        // A mirrored shape is wound the other way once its corners are where they stand.
        const mirrored = matrix.determinant() < 0;
        const places = from.index ? from.index.count : n;
        const corner = (k: number): number => at + (from.index ? from.index.getX(k) : k);
        for (let k = 0; k + 2 < places; k += 3) {
          index[ix++] = corner(k);
          index[ix++] = corner(mirrored ? k + 2 : k + 1);
          index[ix++] = corner(mirrored ? k + 1 : k + 2);
        }
        at += n;
      }
      g.setAttribute("position", new THREE.BufferAttribute(position, 3));
      g.setAttribute("normal", new THREE.BufferAttribute(normal, 3));
      g.setAttribute("color", new THREE.BufferAttribute(colour, 3));
      g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
      g.setAttribute("uv1", new THREE.BufferAttribute(uv1, 2));
      g.setIndex(new THREE.BufferAttribute(index, 1));
      g.setAttribute("ownPosition", new THREE.BufferAttribute(ownPosition, 3));
      g.setAttribute("ownNormal", new THREE.BufferAttribute(ownNormal, 3));
      g.setAttribute("thingAt", new THREE.BufferAttribute(thingAt, 1));
      if (pictureAt) g.setAttribute("pictureAt", new THREE.BufferAttribute(pictureAt, 1));
      held = parts.map((p) => p.part);
      matrices.value?.dispose();
      const rows = Math.max(1, parts.length);
      const tex = new THREE.DataTexture(new Float32Array(rows * STILL_MATRIX_TEXELS * 4), STILL_MATRIX_TEXELS, rows, THREE.RGBAFormat, THREE.FloatType);
      tex.magFilter = THREE.NearestFilter;
      tex.minFilter = THREE.NearestFilter;
      tex.generateMipmaps = false;
      tex.needsUpdate = true;
      matrices.value = tex;
      // For a bench tool and the tests: the table, and the things' joined shapes in the order of its rows.
      mesh.userData.matrices = tex;
      mesh.userData.held = held;
      g.boundingBox = box.clone();
      g.boundingSphere = box.isEmpty() ? new THREE.Sphere() : box.getBoundingSphere(new THREE.Sphere());
      mesh.geometry = g;
      things = parts.length;
      corners = nc;
      triangles = ni / 3;
      mesh.visible = ni > 0;
      made++;
      // For a bench tool and the tests: what is in it, read off the shape itself.
      mesh.userData.things = things;
      mesh.userData.triangles = triangles;
      mesh.userData.made = made;
    },
    count: () => ({ things, corners, triangles }),
    made: () => made,
    dispose(): void {
      mesh.parent?.remove(mesh);
      mesh.geometry.dispose();
      material.dispose();
      matrices.value?.dispose();
      matrices.value = null;
    },
  };
};

/**
 * One shape drawn in the frame for the see-through walls of the bought glasses that rest (the lead's B4070 (5) and
 * B4194 (2)). The wall of a glass is see-through and drawn from both sides; three.js draws such a shape twice, the
 * back and then the front (MEASURED by the renderer's count: 2 as it is, 1 from the front alone, 1 from the back
 * alone), so four glasses' walls are 8 draws of the frame. In the one shape they are 2.
 *   - "off": every glass is drawn by its own wall.
 *   - "one": the wall of a glass at rest is not drawn by itself; its corners stand, where the wall stands, in one
 *     shape with one material of the wall's own numbers. A glass that is held, moves or is on a path is drawn by its
 *     own wall. Nothing is taken out of view: every corner and triangle of every wall is in the one shape.
 * LAYERS (the lead's B4322 (4)): three.js draws the see-through shapes of a frame from the farthest to the nearest,
 * each glass's back and then its front. One shape draws all its backs and then all its fronts, so where one glass is
 * seen through another the far glass's front was lost behind the near glass's back (MEASURED Dec 8, 2026: 693 to
 * 705 px of a 1360 by 765 frame; two blind readers of two, the clerk's m320). So a wall is put in a LAYER by the
 * walls that lie behind it as the head sees them (`makeWallLayerer`): layer 0 holds the walls with no wall of the
 * shape behind them, a wall before a wall of layer k is in layer k + 1 or later. Each layer is one shape of two
 * draws. With no glass seen through another there is one layer, as before.
 * WHERE A LAYER'S CORNERS ARE COUNTED FROM AND WHERE IT IS SORTED ARE TWO THINGS. The corners are counted from the
 * middle of the layer's walls (the shape's own place), as the one shape stood. three.js r185 does NOT sort a
 * see-through shape by that place: it sorts by the middle of the geometry's bounding sphere (WebGLRenderer.js,
 * projectObject). So with more than one layer each layer's sphere is set by name: its middle at the place of the
 * layer's farthest wall, grown to hold every corner (nothing in view is culled by it). The farthest wall of layer
 * k + 1 has a wall of layer k behind it, so the layers are sorted from the farthest to the nearest. (Until Dec 8,
 * 2026, 8:40 PM MT the layer stood at its farthest wall and its sphere was left as counted: the layers were in
 * truth sorted by the middles of their corners, and the pair with two more glasses near the player and aside
 * differed on 704 and 707 px, tests/shop.onewalls.browser.test.ts, "the layers' own order".)
 * WHAT IS NOT THE SAME: a layer is drawn at ONE place in the order of the frame's see-through shapes. Where another
 * see-through thing (smoke, a spark) lies between two glasses of one layer the frame can differ from "off". The
 * layers are read from the head of the world: a view from another place (a camera at the seat) is drawn with the
 * head's layers.
 * The one shape is made anew only when the set of walls in it changes. Rough tier only. The page reads
 * `?shopOneWalls=off|one` over this, so the bench and a sheet can draw each.
 */
export type OneWallShape = "off" | "one";
export const ROUGH_THINGS_ONE_WALL_SHAPE: OneWallShape = "one";
const ONE_WALL_WORDS: readonly OneWallShape[] = ["off", "one"];

/** What is asked for here: the page's `?shopOneWalls=` when it is one of the two words, else the setting above. */
export const oneWallShapeAsked = (): OneWallShape => {
  if (typeof window !== "undefined" && window.location && typeof window.location.search === "string") {
    const said = new URLSearchParams(window.location.search).get("shopOneWalls");
    if (said !== null && (ONE_WALL_WORDS as readonly string[]).includes(said)) return said as OneWallShape;
  }
  return ROUGH_THINGS_ONE_WALL_SHAPE;
};

export const WALL_SHAPE_NAME = "shop.things.walls";

/**
 * The see-through wall of a bought thing's model if the one shape can hold it, else null: the model's ONE
 * see-through shape, a plain MeshStandardMaterial with no picture, and corners with normals that do not move. The
 * one shape casts no shadow: the drawer puts a wall in it only while the wall's shadow is cast by the one shadow
 * shape, or when the wall casts none.
 */
export const wallPartOf = (model: THREE.Object3D): THREE.Mesh | null => {
  const found: THREE.Mesh[] = [];
  model.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh && !Array.isArray(m.material) && (m.material as THREE.Material).transparent) found.push(m);
  });
  if (found.length !== 1) return null;
  const mesh = found[0];
  const mat = mesh.material as THREE.MeshStandardMaterial;
  if (!mat.isMeshStandardMaterial || (mat as unknown as { isMeshPhysicalMaterial?: boolean }).isMeshPhysicalMaterial) return null;
  if (mat.map || mat.vertexColors || mat.alphaTest !== 0 || !mat.visible) return null;
  for (const k of OTHER_MAPS) if (mat[k]) return null;
  const g = mesh.geometry;
  if (!g.attributes.position || !g.attributes.normal || Object.keys(g.morphAttributes).length > 0) return null;
  if (!mesh.visible) return null;
  return mesh;
};

/** The numbers of a wall's material that the one shape's material must share: walls with the same words are one batch. */
export const wallKeyOf = (mesh: THREE.Mesh): string => {
  const m = mesh.material as THREE.MeshStandardMaterial;
  return [m.color.getHex(), m.emissive.getHex(), m.roughness, m.metalness, m.opacity, m.side, m.depthWrite, m.depthTest, m.blending, m.forceSinglePass, m.flatShading, m.envMapIntensity, mesh.receiveShadow, mesh.renderOrder, mesh.layers.mask].join("|");
};

/** The one shape of the walls: the resting glasses' see-through walls, drawn in the frame as one shape. */
export interface WallShape {
  /** Layer 0's shape. The layers after it are made as they are needed and stand beside it under its parent, by the same name. */
  readonly mesh: THREE.Mesh;
  /**
   * Puts these walls in the shape, each where its matrix (in the space of the shape's parent) stands it. `layers`:
   * the layer of each wall and the farthest wall of each layer (a `WallLayerer`'s reading); without it, or with one
   * layer, every wall is in layer 0. A layer stands at the middle of its walls; with more than one layer it is
   * sorted at its farthest wall (its geometry's bounding sphere).
   */
  set(parts: readonly { part: THREE.Mesh; matrix: THREE.Matrix4 }[], layers?: { count: number; of(i: number): number; farthest(layer: number): number }): void;
  /** Shows the layers that hold a wall, or hides them all. */
  show(on: boolean): void;
  /** The shapes of the layers that hold a wall, the farthest layer first. */
  layers(): readonly THREE.Mesh[];
  /** How many walls, corners and triangles are in it, over all its layers. */
  count(): { things: number; corners: number; triangles: number };
  /** How many times it was made anew. */
  made(): number;
  dispose(): void;
}

/**
 * The eye's reach beside the head, in metres: each wall's box, as the head sees it, is widened by this much at the
 * wall's own distance before two walls are asked whether one lies before the other, so that a wall seen through
 * another by ONE eye of the headset is layered too. A STARTING number (half of 0.07 m between two eyes).
 */
export const WALL_LAYER_EYE_M = 0.035;

/** The layers of the walls as a head sees them: which wall lies before which. Made once; a reading makes nothing. */
export interface WallLayerer {
  /** The walls to layer, in the shape's own order: each wall's box where it stands in the room (its matrixWorld up to date). */
  walls(parts: readonly THREE.Mesh[]): void;
  /**
   * Lays the walls in layers as this head sees them (`p` its place, `q` its turn; straight ahead is -z turned by
   * `q`). True when a wall's layer, the count of layers or a layer's farthest wall is not what the last reading gave.
   */
  read(p: readonly number[] | null | undefined, q: readonly number[] | null | undefined): boolean;
  /** How many layers the last reading gave: 1 with no wall before another (and with no wall at all). */
  readonly count: number;
  /** The layer of wall `i` by the last reading. */
  of(i: number): number;
  /** The wall of `layer` that is farthest from the head by the last reading, or -1. */
  farthest(layer: number): number;
}

export const makeWallLayerer = (): WallLayerer => {
  let n = 0;
  let corners = new Float32Array(0); // 24 a wall: the eight corners of its box in the room
  let places = new Float32Array(0); // 3 a wall: where its own shape stands in the room
  let seen = new Float32Array(0); // 5 a wall: depth of its place, then left, right, bottom, top as the head sees its box
  let before = new Uint8Array(0); // 1 a wall: 1 when its whole box is before the head
  let order = new Int16Array(0);
  let layer = new Int8Array(0);
  let was = new Int8Array(0);
  let far = new Int16Array(1);
  let farWas = new Int16Array(1);
  let count = 1;
  let countWas = -1;
  const box = new THREE.Box3();
  const v = new THREE.Vector3();
  const turn = new THREE.Quaternion();
  const ahead = new THREE.Vector3();
  const right = new THREE.Vector3();
  const up = new THREE.Vector3();
  const self: WallLayerer = {
    walls(parts): void {
      n = parts.length;
      if (corners.length < n * 24) {
        corners = new Float32Array(n * 24);
        places = new Float32Array(n * 3);
        seen = new Float32Array(n * 5);
        before = new Uint8Array(n);
        order = new Int16Array(n);
        layer = new Int8Array(n);
        was = new Int8Array(n);
        far = new Int16Array(n + 1);
        farWas = new Int16Array(n + 1);
      }
      for (let i = 0; i < n; i++) {
        const part = parts[i];
        if (!part.geometry.boundingBox) part.geometry.computeBoundingBox();
        box.copy(part.geometry.boundingBox as THREE.Box3);
        for (let c = 0; c < 8; c++) {
          v.set(c & 1 ? box.max.x : box.min.x, c & 2 ? box.max.y : box.min.y, c & 4 ? box.max.z : box.min.z).applyMatrix4(part.matrixWorld);
          corners[i * 24 + c * 3] = v.x;
          corners[i * 24 + c * 3 + 1] = v.y;
          corners[i * 24 + c * 3 + 2] = v.z;
        }
        v.setFromMatrixPosition(part.matrixWorld);
        places[i * 3] = v.x;
        places[i * 3 + 1] = v.y;
        places[i * 3 + 2] = v.z;
      }
      // a new set of walls is read anew whatever the last reading was
      countWas = -1;
    },
    read(p, q): boolean {
      const headRead = Array.isArray(p) && p.length >= 3 && Array.isArray(q) && q.length >= 4 && p.every((x) => Number.isFinite(x)) && q.every((x) => Number.isFinite(x));
      count = 1;
      for (let i = 0; i < n; i++) layer[i] = 0;
      far[0] = -1;
      if (headRead && n > 0) {
        const hp = p as readonly number[];
        const hq = q as readonly number[];
        turn.set(hq[0], hq[1], hq[2], hq[3]).normalize();
        ahead.set(0, 0, -1).applyQuaternion(turn);
        right.set(1, 0, 0).applyQuaternion(turn);
        up.set(0, 1, 0).applyQuaternion(turn);
        for (let i = 0; i < n; i++) {
          let x0 = Infinity;
          let x1 = -Infinity;
          let y0 = Infinity;
          let y1 = -Infinity;
          let near = Infinity;
          for (let c = 0; c < 8; c++) {
            const dx = corners[i * 24 + c * 3] - hp[0];
            const dy = corners[i * 24 + c * 3 + 1] - hp[1];
            const dz = corners[i * 24 + c * 3 + 2] - hp[2];
            const d = dx * ahead.x + dy * ahead.y + dz * ahead.z;
            if (d < near) near = d;
            if (d <= 0) continue;
            const x = (dx * right.x + dy * right.y + dz * right.z) / d;
            const y = (dx * up.x + dy * up.y + dz * up.z) / d;
            if (x < x0) x0 = x;
            if (x > x1) x1 = x;
            if (y < y0) y0 = y;
            if (y > y1) y1 = y;
          }
          // a wall with a corner at or behind the head's own plane is not seen through another, nor another through it
          before[i] = near > 0 ? 1 : 0;
          const wide = near > 0 ? WALL_LAYER_EYE_M / near : 0;
          seen[i * 5] = (places[i * 3] - hp[0]) * ahead.x + (places[i * 3 + 1] - hp[1]) * ahead.y + (places[i * 3 + 2] - hp[2]) * ahead.z;
          seen[i * 5 + 1] = x0 - wide;
          seen[i * 5 + 2] = x1 + wide;
          seen[i * 5 + 3] = y0;
          seen[i * 5 + 4] = y1;
          // the walls from the farthest to the nearest, as three.js sorts each wall by itself; walls as far as each other in the shape's own order
          let at = i;
          while (at > 0 && seen[order[at - 1] * 5] < seen[i * 5]) {
            order[at] = order[at - 1];
            at -= 1;
          }
          order[at] = i;
        }
        for (let a = 0; a < n; a++) {
          const i = order[a];
          let l = 0;
          if (before[i] === 1) {
            for (let b = 0; b < a; b++) {
              const j = order[b];
              if (before[j] !== 1 || layer[j] < l) continue;
              if (seen[i * 5 + 1] < seen[j * 5 + 2] && seen[j * 5 + 1] < seen[i * 5 + 2] && seen[i * 5 + 3] < seen[j * 5 + 4] && seen[j * 5 + 3] < seen[i * 5 + 4]) l = layer[j] + 1;
            }
          }
          layer[i] = l;
          if (l + 1 > count) {
            for (let k = count; k <= l; k++) far[k] = -1;
            count = l + 1;
          }
          if (far[l] < 0) far[l] = i;
        }
      }
      let changed = count !== countWas;
      for (let i = 0; i < n; i++) {
        if (layer[i] !== was[i]) changed = true;
        was[i] = layer[i];
      }
      for (let k = 0; k < count; k++) {
        if (far[k] !== farWas[k]) changed = true;
        farWas[k] = far[k];
      }
      countWas = count;
      return changed;
    },
    get count(): number {
      return count;
    },
    of: (i) => (i >= 0 && i < n ? layer[i] : 0),
    farthest: (k) => (k >= 0 && k < count ? far[k] : -1),
  };
  return self;
};

export const makeWallShape = (): WallShape => {
  const first = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial());
  first.name = WALL_SHAPE_NAME;
  first.castShadow = false;
  first.visible = false;
  first.userData.layer = 0;
  first.userData.layerThings = 0;
  const meshes: THREE.Mesh[] = [first];
  let used = 0;
  let things = 0;
  let corners = 0;
  let triangles = 0;
  let made = 0;
  let hasOwnMaterial = false;
  const say = (): void => {
    first.userData.things = things;
    first.userData.corners = corners;
    first.userData.triangles = triangles;
    first.userData.made = made;
    first.userData.layers = used;
  };
  say();
  const v = new THREE.Vector3();
  const box = new THREE.Box3();
  const turn = new THREE.Matrix3();
  const place = new THREE.Vector3();
  /** The shape of layer `k`: layer 0's own, or one made beside it with its material and its settings. */
  const meshOf = (k: number): THREE.Mesh => {
    while (meshes.length <= k) {
      const m = new THREE.Mesh(new THREE.BufferGeometry(), first.material);
      m.name = WALL_SHAPE_NAME;
      m.castShadow = false;
      m.visible = false;
      m.userData.layer = meshes.length;
      m.userData.layerThings = 0;
      meshes.push(m);
    }
    const m = meshes[k];
    if (k > 0) {
      m.material = first.material;
      m.receiveShadow = first.receiveShadow;
      m.renderOrder = first.renderOrder;
      m.layers.mask = first.layers.mask;
      if (first.parent && m.parent !== first.parent) first.parent.add(m);
    }
    return m;
  };
  return {
    mesh: first,
    set(parts, layers): void {
      things = parts.length;
      corners = parts.reduce((n, x) => n + x.part.geometry.attributes.position.count, 0);
      const cornersOfTriangles = parts.reduce((n, x) => n + (x.part.geometry.index ? x.part.geometry.index.count : x.part.geometry.attributes.position.count), 0);
      triangles = Math.floor(cornersOfTriangles / 3);
      made += 1;
      if (parts.length > 0 && !hasOwnMaterial) {
        // The one material: the first wall's own numbers (the drawer puts only walls of the same numbers here).
        const own = parts[0].part;
        (first.material as THREE.Material).dispose();
        first.material = (own.material as THREE.MeshStandardMaterial).clone();
        (first.material as THREE.Material).name = WALL_SHAPE_NAME;
        first.receiveShadow = own.receiveShadow;
        first.renderOrder = own.renderOrder;
        first.layers.mask = own.layers.mask;
        hasOwnMaterial = true;
      }
      const count = parts.length === 0 ? 0 : layers && layers.count > 1 ? layers.count : 1;
      for (let k = 0; k < Math.max(count, meshes.length); k++) {
        const mesh = k < count ? meshOf(k) : meshes[k];
        mesh.geometry.dispose();
        const g = new THREE.BufferGeometry();
        const inIt = (i: number): boolean => k < count && (count === 1 || (layers as NonNullable<typeof layers>).of(i) === k);
        let layerThings = 0;
        let layerCorners = 0;
        let layerCornersOfTriangles = 0;
        for (let i = 0; i < parts.length; i++) {
          if (!inIt(i)) continue;
          const pg = parts[i].part.geometry;
          layerThings += 1;
          layerCorners += pg.attributes.position.count;
          layerCornersOfTriangles += pg.index ? pg.index.count : pg.attributes.position.count;
        }
        if (layerThings > 0) {
          // Where the layer stands, and its corners are counted from: the middle of its walls.
          place.set(0, 0, 0);
          for (let i = 0; i < parts.length; i++) {
            if (!inIt(i)) continue;
            const { part, matrix } = parts[i];
            if (!part.geometry.boundingBox) part.geometry.computeBoundingBox();
            box.copy(part.geometry.boundingBox as THREE.Box3).applyMatrix4(matrix);
            place.add(box.getCenter(v));
          }
          place.divideScalar(layerThings);
          mesh.position.copy(place);
          const position = new Float32Array(layerCorners * 3);
          const normal = new Float32Array(layerCorners * 3);
          const index = layerCorners > 65535 ? new Uint32Array(layerCornersOfTriangles) : new Uint16Array(layerCornersOfTriangles);
          let c = 0;
          let at = 0;
          for (let w = 0; w < parts.length; w++) {
            if (!inIt(w)) continue;
            const { part, matrix } = parts[w];
            const pos = part.geometry.attributes.position;
            const nor = part.geometry.attributes.normal;
            turn.getNormalMatrix(matrix);
            for (let i = 0; i < pos.count; i++) {
              v.fromBufferAttribute(pos, i).applyMatrix4(matrix).sub(place);
              position[(c + i) * 3] = v.x;
              position[(c + i) * 3 + 1] = v.y;
              position[(c + i) * 3 + 2] = v.z;
              v.fromBufferAttribute(nor, i).applyMatrix3(turn).normalize();
              normal[(c + i) * 3] = v.x;
              normal[(c + i) * 3 + 1] = v.y;
              normal[(c + i) * 3 + 2] = v.z;
            }
            const own = part.geometry.index;
            const n = own ? own.count : pos.count;
            for (let i = 0; i < n; i++) index[at + i] = c + (own ? own.getX(i) : i);
            c += pos.count;
            at += n;
          }
          g.setAttribute("position", new THREE.BufferAttribute(position, 3));
          g.setAttribute("normal", new THREE.BufferAttribute(normal, 3));
          g.setIndex(new THREE.BufferAttribute(index, 1));
          g.computeBoundingSphere();
          g.computeBoundingBox();
          // Where the layer is SORTED (three.js: the middle of this sphere). More than one layer: the place of the
          // layer's farthest wall, the sphere grown about it to hold what it held, so that the layers are drawn
          // from the farthest on. One layer: the sphere as counted, as the one shape stood.
          const farthest = count > 1 ? (layers as NonNullable<typeof layers>).farthest(k) : -1;
          const sphere = g.boundingSphere;
          if (sphere && farthest >= 0 && farthest < parts.length && inIt(farthest)) {
            v.setFromMatrixPosition(parts[farthest].matrix).sub(place);
            sphere.radius += v.distanceTo(sphere.center);
            sphere.center.copy(v);
          }
          mesh.userData.sortAt = sphere ? [sphere.center.x + place.x, sphere.center.y + place.y, sphere.center.z + place.z] : null;
        }
        mesh.geometry = g;
        mesh.updateMatrix();
        mesh.userData.layerThings = layerThings;
        mesh.userData.layerTriangles = Math.floor(layerCornersOfTriangles / 3);
        if (layerThings === 0) mesh.visible = false;
      }
      used = count;
      say();
    },
    show(on): void {
      for (const m of meshes) m.visible = on && (m.userData.layerThings as number) > 0;
    },
    layers: () => meshes.filter((m) => (m.userData.layerThings as number) > 0),
    count: () => ({ things, corners, triangles }),
    made: () => made,
    dispose(): void {
      for (const m of meshes) {
        m.geometry.dispose();
        m.removeFromParent();
      }
      (first.material as THREE.Material).dispose();
    },
  };
};
