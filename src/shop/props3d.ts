// 3D miniature clay-style shop props for live WebGL rendering under Join 37's world lights & G3 grade.
// Loaded only in the browser via src/shop/draw3d.ts (never imported in Node unit tests).
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { ShopItemId } from "./catalog";
import { PRINT_FILM } from "./printpicture";
import { shopFacesIn, TYPEWRITER, whenShopFacesIn } from "./typeface";

/**
 * The quarters' metal, in the roll's ends and in a loose coin: a worn nickel-clad coin. kit/13-SHOP.md gives the
 * coin no values (section 9: "made-up coins with no real face"), so these are the build's. Until Dec 15, 2026 it
 * was 0xa8a49c, roughness 0.34, metalness 0.72: nearly all of what was seen was the warm room mirrored in it, and
 * from the seat the loose coins read tan, like wood or copper (the lead's B8041 (4); MEASURED there 143, 117, 89
 * in the rough still, beside 216, 192, 179 for a white disc under the same lamp). A cooler grey with
 * less of the mirror in it reads as coin silver under the lamp (MEASURED after: 157, 141, 126).
 */
export const COIN_SILVER = { colour: 0x98a2ae, roughness: 0.4, metalness: 0.5 } as const;

const mat = (
  color: number,
  roughness = 0.78,
  metalness = 0.0,
): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });

/**
 * Merges static same-material sub-meshes within a prop group into one BufferGeometry per material,
 * baking local/nested transforms so silhouette, Box3 bounds, and PBR materials stay identical while
 * eliminating redundant per-part draw calls.
 */
const mergeByMaterial = (group: THREE.Group): THREE.Group => {
  group.updateMatrixWorld(true);
  const invRoot = new THREE.Matrix4().copy(group.matrixWorld).invert();
  const relMatrix = new THREE.Matrix4();

  const buckets = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const passthrough: THREE.Mesh[] = [];
  const originalGeos = new Set<THREE.BufferGeometry>();

  group.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;
    if (Array.isArray(mesh.material)) {
      passthrough.push(mesh);
      return;
    }
    originalGeos.add(mesh.geometry);
    const cloned = mesh.geometry.clone();
    cloned.clearGroups();
    relMatrix.multiplyMatrices(invRoot, mesh.matrixWorld);
    cloned.applyMatrix4(relMatrix);
    const list = buckets.get(mesh.material);
    if (list) list.push(cloned);
    else buckets.set(mesh.material, [cloned]);
  });

  // Clear old hierarchy and dispose unmerged source geometries
  while (group.children.length > 0) {
    group.remove(group.children[0]);
  }
  for (const g of originalGeos) g.dispose();

  for (const [material, geos] of buckets.entries()) {
    let finalGeo: THREE.BufferGeometry;
    if (geos.length === 1) {
      finalGeo = geos[0];
    } else {
      const allIndexed = geos.every((g) => g.index !== null);
      const anyIndexed = geos.some((g) => g.index !== null);
      const normalized = geos.map((g) => {
        const out = anyIndexed && !allIndexed && g.index !== null ? g.toNonIndexed() : g;
        if (out !== g) g.dispose();
        return out;
      });
      // Ensure identical attribute keys across all geometries in the bucket
      const commonKeys = new Set(Object.keys(normalized[0].attributes));
      for (let i = 1; i < normalized.length; i++) {
        for (const k of [...commonKeys]) {
          if (!(k in normalized[i].attributes)) commonKeys.delete(k);
        }
      }
      for (const g of normalized) {
        for (const k of Object.keys(g.attributes)) {
          if (!commonKeys.has(k)) g.deleteAttribute(k);
        }
      }
      const merged = mergeGeometries(normalized, false);
      for (const g of normalized) g.dispose();
      if (!merged) {
        throw new Error(`mergeByMaterial failed for ${group.name}`);
      }
      finalGeo = merged;
    }
    finalGeo.computeBoundingBox();
    finalGeo.computeBoundingSphere();
    const mergedMesh = new THREE.Mesh(finalGeo, material);
    mergedMesh.castShadow = true;
    mergedMesh.receiveShadow = true;
    group.add(mergedMesh);
  }

  for (const m of passthrough) {
    m.geometry.computeBoundingBox();
    m.geometry.computeBoundingSphere();
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
  }

  return group;
};

/**
 * The flat end of a round bar with the fewest triangles: the `sides` corners of a CylinderGeometry's end ring, at
 * height `y`, facing up (`up` 1) or down (-1), in `sides - 2` triangles where the cylinder's own end has `sides`
 * (it has a corner in the middle). The same corners, the same flat face, the same normal. For the rough tier's
 * models of the heavy kinds (the lead's B851, 2).
 */
const flatEnd = (radius: number, sides: number, y: number, up: 1 | -1): THREE.BufferGeometry => {
  const position = new Float32Array(sides * 3);
  const normal = new Float32Array(sides * 3);
  const uv = new Float32Array(sides * 2);
  for (let i = 0; i < sides; i++) {
    const theta = (i / sides) * Math.PI * 2;
    position.set([radius * Math.sin(theta), y, radius * Math.cos(theta)], i * 3);
    normal.set([0, up, 0], i * 3);
    uv.set([Math.cos(theta) * 0.5 + 0.5, Math.sin(theta) * 0.5 * up + 0.5], i * 2);
  }
  const index: number[] = [];
  for (let i = 1; i < sides - 1; i++) index.push(0, up === 1 ? i : i + 1, up === 1 ? i + 1 : i);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(position, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(normal, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geo.setIndex(index);
  return geo;
};

const withVertexColor = (geo: THREE.BufferGeometry, hex: number): THREE.BufferGeometry => {
  const count = geo.attributes.position.count;
  const c = new THREE.Color(hex);
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return geo;
};

const addMesh = (
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  material: THREE.Material,
  pos: [number, number, number] = [0, 0, 0],
  rot: [number, number, number] = [0, 0, 0],
): THREE.Mesh => {
  const m = new THREE.Mesh(geo, material);
  m.position.set(pos[0], pos[1], pos[2]);
  m.rotation.set(rot[0], rot[1], rot[2]);
  parent.add(m);
  return m;
};

/** What a label's picture is drawn from: kept on its texture (`userData.shopLabel`) so it can be drawn again. */
interface LabelSpec {
  readonly bg: string;
  readonly border: string;
  readonly lines: readonly string[];
  readonly textColor: string;
  readonly accent?: string;
}

/** The label's picture is this many texels across and high; its letters stay this far inside its edges. */
const LABEL_PICTURE = { width: 256, height: 160, lettersInsideWidth: 216 } as const;

/**
 * Draws a label's picture. `lettersWide` draws the letters that many times as wide as they are made, about the
 * label's middle, and as high as before: for a label on a face that was made narrower after it was modelled
 * (fitAcross), so the letters on the thing are as wide for their height as on the model as it was made. The
 * ground, the band and the border are not widened. Gives the width the letters were drawn at (1: as made).
 */
const drawLabel = (ctx: CanvasRenderingContext2D, spec: LabelSpec, lettersWide = 1): number => {
  const { width, height, lettersInsideWidth } = LABEL_PICTURE;
  ctx.fillStyle = spec.bg;
  ctx.fillRect(0, 0, width, height);
  if (spec.accent) {
    ctx.fillStyle = spec.accent;
    ctx.fillRect(10, 14, 236, 26);
  }
  ctx.strokeStyle = spec.border;
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, 244, 148);
  ctx.fillStyle = spec.textColor;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  // The bundled typewriter face (src/shop/type.ts), as on the card: no face of the device (the lead's B1871, 3).
  const fontOf = (i: number): string => `bold ${i === 0 ? 32 : 24}px ${TYPEWRITER}`;
  // Never wider than the label holds: the widest line stays inside the border.
  let wide = Number.isFinite(lettersWide) && lettersWide > 0 ? lettersWide : 1;
  if (wide !== 1 && typeof ctx.measureText === "function") {
    spec.lines.forEach((line, i) => {
      ctx.font = fontOf(i);
      const w = ctx.measureText(line)?.width;
      if (typeof w === "number" && Number.isFinite(w) && w > 0 && w * wide > lettersInsideWidth) wide = lettersInsideWidth / w;
    });
  }
  const startY = spec.accent ? 82 : 80 - ((spec.lines.length - 1) * 24) / 2;
  spec.lines.forEach((line, i) => {
    ctx.font = fontOf(i);
    if (wide === 1) {
      ctx.fillText(line, 128, startY + i * 32);
      return;
    }
    ctx.save();
    ctx.translate(128, startY + i * 32);
    ctx.scale(wide, 1);
    ctx.fillText(line, 0, 0);
    ctx.restore();
  });
  return wide;
};

const labelTexture = (
  bg: string,
  border: string,
  lines: string[],
  textColor = "#1f1510",
  accent?: string,
): THREE.CanvasTexture | null => {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = LABEL_PICTURE.width;
  canvas.height = LABEL_PICTURE.height;
  const ctx = canvas.getContext?.("2d");
  if (!ctx) return null;
  const spec: LabelSpec = { bg, border, lines: [...lines], textColor, accent };
  drawLabel(ctx, spec);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.userData.shopLabel = spec;
  tex.userData.lettersWide = 1;
  tex.userData.lettersAsked = 1;
  // A label made before the two faces are in carries the device's type till they are: it is drawn again then,
  // and till then it says so (`lettersAwaited`), so that no copy of it is taken (src/shop/roughthing.ts).
  tex.userData.lettersAwaited = !shopFacesIn();
  if (tex.userData.lettersAwaited) {
    void whenShopFacesIn().then(() => {
      tex.userData.lettersWide = drawLabel(ctx, spec, tex.userData.lettersAsked as number);
      tex.userData.lettersAwaited = false;
      tex.needsUpdate = true;
    });
  }
  return tex;
};

/**
 * The labels of a model whose sides were made narrower by `by` (fitAcross): each label's letters are drawn again,
 * wider by the share its face was narrowed along the side it is widest on, so they are as wide for their height
 * as on the model as it was made (the lead's B831, 2). The face, the bottle and its box are not touched.
 */
const widenLabelLetters = (g: THREE.Group, by: readonly number[]): void => {
  g.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      const map = (m as THREE.MeshStandardMaterial)?.map;
      const spec = map?.userData?.shopLabel as LabelSpec | undefined;
      if (!map || !spec) continue;
      mesh.geometry.computeBoundingBox();
      const size = mesh.geometry.boundingBox?.getSize(new THREE.Vector3()).applyMatrix4(new THREE.Matrix4().extractRotation(mesh.matrixWorld));
      if (!size) continue;
      // the side the label's face is widest along, of the two that lie flat
      const share = Math.abs(size.x) >= Math.abs(size.z) ? by[0] : by[2];
      if (!(share > 0) || Math.abs(share - 1) < 1e-6) continue;
      const ctx = (map.image as HTMLCanvasElement | undefined)?.getContext?.("2d");
      if (!ctx) continue;
      map.userData.lettersAsked = 1 / share;
      map.userData.lettersWide = drawLabel(ctx, spec, 1 / share);
      map.needsUpdate = true;
    }
  });
};

const dieAtlasTexture = (): THREE.CanvasTexture | null => {
  if (typeof document === "undefined") return null;
  const cell = 128;
  const cols = 3;
  const rows = 2;
  const canvas = document.createElement("canvas");
  canvas.width = cell * cols;
  canvas.height = cell * rows;
  const ctx = canvas.getContext?.("2d");
  if (!ctx) return null;

  const coords: Record<number, readonly [number, number][]> = {
    1: [[0, 0]],
    2: [[-1, -1], [1, 1]],
    3: [[-1, -1], [0, 0], [1, 1]],
    4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
    5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
    6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
  };
  const step = 30;
  const radius = 11;

  for (let pips = 1; pips <= 6; pips++) {
    const col = (pips - 1) % cols;
    const row = Math.floor((pips - 1) / cols);
    const ox = col * cell;
    const oy = row * cell;

    ctx.fillStyle = "#9c1e1a";
    ctx.fillRect(ox, oy, cell, cell);
    ctx.strokeStyle = "#6e1310";
    ctx.lineWidth = 10;
    ctx.strokeRect(ox + 5, oy + 5, cell - 10, cell - 10);

    ctx.fillStyle = "#ece0c4";
    for (const [px, py] of coords[pips]) {
      ctx.beginPath();
      ctx.arc(ox + cell / 2 + px * step, oy + cell / 2 + py * step, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  // Every die's picture has the same texels: one place on the still shape's sheet for all (src/shop/roughthing.ts).
  tex.userData.shopDie = true;
  return tex;
};

/** Builds a BoxGeometry whose 6 faces map onto the 3x2 die pip atlas (1..3 top row, 4..6 bottom row). */
const makeDieGeometry = (
  size: number,
  faces: readonly [number, number, number, number, number, number],
): THREE.BoxGeometry => {
  const geo = new THREE.BoxGeometry(size, size, size);
  const uv = geo.attributes.uv;
  const epsU = 1 / 384;
  const epsV = 1 / 256;
  for (let f = 0; f < 6; f++) {
    const pips = faces[f];
    const col = (pips - 1) % 3;
    const row = Math.floor((pips - 1) / 3);
    const u0 = col / 3 + epsU;
    const u1 = (col + 1) / 3 - epsU;
    // CanvasTexture has flipY = true: row 0 (top of canvas) is v in [0.5, 1.0], row 1 is [0.0, 0.5]
    const v0 = (row === 0 ? 0.5 : 0.0) + epsV;
    const v1 = (row === 0 ? 1.0 : 0.5) - epsV;
    for (let k = 0; k < 4; k++) {
      const vi = f * 4 + k;
      const u = uv.getX(vi);
      const v = uv.getY(vi);
      uv.setXY(vi, u0 + u * (u1 - u0), v0 + v * (v1 - v0));
    }
  }
  uv.needsUpdate = true;
  geo.clearGroups();
  return geo;
};

/** Disposes every BufferGeometry, Material, and Texture owned by an Object3D subtree. */
export const disposeObject3D = (root: THREE.Object3D): void => {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  root.traverse((obj) => {
    const renderable = obj as THREE.Object3D & {
      geometry?: THREE.BufferGeometry;
      material?: THREE.Material | THREE.Material[];
    };
    if (renderable.geometry) geometries.add(renderable.geometry);
    if (!renderable.material) return;
    const mats = Array.isArray(renderable.material)
      ? renderable.material
      : [renderable.material];
    for (const m of mats) {
      if (!m) continue;
      materials.add(m);
      for (const value of Object.values(m)) {
        // The rough tier's small picture of roughness and metalness is the shop's, one for all its things
        // (src/shop/roughthing.ts): a thing put away leaves it; the shop's scene disposes of it.
        if (value && typeof value === "object" && (value as THREE.Texture).isTexture && !(value as THREE.Texture).userData?.shopKeeps) {
          textures.add(value as THREE.Texture);
        }
      }
    }
  });

  for (const t of textures) t.dispose();
  for (const m of materials) m.dispose();
  for (const g of geometries) g.dispose();
};

/** Hair tonic bottle (emerald glass, brass cap, cream label "CROWN TONIC"). Base at y = 0. */
const buildTonic = (): THREE.Group => {
  const g = new THREE.Group();
  g.name = "shop.prop.tonic";
  const greenGlass = mat(0x1f7a3e, 0.34, 0.04);
  const brass = mat(0xc89a38, 0.36, 0.55);
  const darkRim = mat(0x144e27, 0.45, 0.0);

  // Main flask body (slightly flattened rounded box-cylinder feel)
  const body = addMesh(g, new THREE.BoxGeometry(0.044, 0.072, 0.028), greenGlass, [0, 0.036, 0]);
  body.name = "tonic.body";
  // Shoulder + neck
  addMesh(g, new THREE.CylinderGeometry(0.011, 0.018, 0.014, 18), greenGlass, [0, 0.079, 0]);
  addMesh(g, new THREE.CylinderGeometry(0.0095, 0.010, 0.016, 18), darkRim, [0, 0.092, 0]);
  // Brass screw cap
  addMesh(g, new THREE.CylinderGeometry(0.0115, 0.0115, 0.013, 18), brass, [0, 0.104, 0]);

  // Front & back cream label
  const tonicTex = labelTexture("#e6d5b2", "#8e1b18", ["CROWN", "TONIC"], "#23170e", "#c98b2c");
  const lblMat = new THREE.MeshStandardMaterial({
    color: tonicTex ? 0xffffff : 0xe6d5b2,
    map: tonicTex,
    roughness: 0.82,
    metalness: 0,
  });
  addMesh(g, new THREE.PlaneGeometry(0.036, 0.048), lblMat, [0, 0.037, 0.0144]);
  addMesh(g, new THREE.PlaneGeometry(0.036, 0.048), lblMat, [0, 0.037, -0.0144], [0, Math.PI, 0]);
  return mergeByMaterial(g);
};

/** Boombox with Donnie's tape (charcoal body, dual speakers, yellow cassette deck, silver handle). Base at y = 0. */
/**
 * `rough`: the thing as the rough tier draws it (the lead's B851, 2), 716 triangles where the model has 960. Only
 * faces inside the solid are left out, and no corner that can be seen is moved: each chrome dome is its front half
 * (the back half is inside the speaker's cone), and each tape reel has no back end (it is inside the tape) and a
 * front end of 10 triangles where it had 12.
 */
const buildBoombox = (rough = false): THREE.Group => {
  const g = new THREE.Group();
  g.name = "shop.prop.boombox";
  const bodyMat = mat(0x4b4642, 0.72, 0.08);
  const darkTrim = mat(0x221f1d, 0.65, 0.1);
  const chrome = mat(0x9a968e, 0.35, 0.65);
  const speakerCone = mat(0x181615, 0.82, 0.05);
  const tapeYellow = mat(0xd8a832, 0.55, 0.0);

  // Main chassis
  addMesh(g, new THREE.BoxGeometry(0.148, 0.068, 0.046), bodyMat, [0, 0.034, 0]);
  // Top control bar
  addMesh(g, new THREE.BoxGeometry(0.136, 0.010, 0.032), darkTrim, [0, 0.072, 0]);
  // Carrying handle
  addMesh(g, new THREE.BoxGeometry(0.008, 0.022, 0.008), chrome, [-0.048, 0.084, 0]);
  addMesh(g, new THREE.BoxGeometry(0.008, 0.022, 0.008), chrome, [0.048, 0.084, 0]);
  addMesh(g, new THREE.BoxGeometry(0.104, 0.008, 0.009), chrome, [0, 0.094, 0]);
  // Dual speakers (left & right)
  for (const sx of [-0.044, 0.044]) {
    addMesh(g, new THREE.CylinderGeometry(0.023, 0.023, 0.005, 22), darkTrim, [sx, 0.032, 0.023], [Math.PI / 2, 0, 0]);
    addMesh(g, new THREE.CylinderGeometry(0.018, 0.018, 0.006, 20), speakerCone, [sx, 0.032, 0.024], [Math.PI / 2, 0, 0]);
    addMesh(g, rough ? new THREE.SphereGeometry(0.006, 6, 10, 0, Math.PI) : new THREE.SphereGeometry(0.006, 12, 10), chrome, [sx, 0.032, 0.025]);
  }
  // Center cassette deck with Donnie's yellow tape
  addMesh(g, new THREE.BoxGeometry(0.036, 0.028, 0.006), darkTrim, [0, 0.028, 0.022]);
  addMesh(g, new THREE.BoxGeometry(0.028, 0.018, 0.006), tapeYellow, [0, 0.028, 0.0235]);
  for (const rx of [-0.007, 0.007]) {
    if (rough) {
      addMesh(g, new THREE.CylinderGeometry(0.0032, 0.0032, 0.007, 12, 1, true), darkTrim, [rx, 0.028, 0.0245], [Math.PI / 2, 0, 0]);
      addMesh(g, flatEnd(0.0032, 12, 0.0035, 1), darkTrim, [rx, 0.028, 0.0245], [Math.PI / 2, 0, 0]);
    } else addMesh(g, new THREE.CylinderGeometry(0.0032, 0.0032, 0.007, 12), darkTrim, [rx, 0.028, 0.0245], [Math.PI / 2, 0, 0]);
  }
  // Tuning dial strip above deck
  addMesh(g, new THREE.BoxGeometry(0.084, 0.010, 0.005), darkTrim, [0, 0.056, 0.022]);
  return mergeByMaterial(g);
};

/**
 * The extinguisher as a thing in the room, in the model's units (0.13793 high, drawn 380 mm: 2.755 mm to the
 * thousandth). The tank is 87 mm across; the lever's end and the hose's side set the 125 mm of its width, the
 * tank's back and the horn's front the 90 mm of its depth (src/shop/SIZES.md).
 */
const EXTINGUISHER_THING = { tank: 0.0158, lever: 0.026, leverAt: 0.0099, hoseX: -0.0155, hoseZ: 0.0095, hoseLean: 0.1, horn: 0.0075, hornX: -0.0145, hornZ: 0.0092 } as const;

/**
 * Fire extinguisher (crimson cylinder, brass valve, black hose & horn, SAFE-CO label). Base at y = 0.
 *
 * `asThing`: the thing in the room, built to a real one's sides (a 2.5 lb ABC: 375 mm high, 124 wide with its
 * lever, its tank 86 across). Drawn 380 mm high it is 125 wide (the lever toward +x, the hose and horn toward
 * -x) and 90 deep (the tank 87 across, the horn hanging before it), with the triangles it had. The card's
 * picture (`asThing` false) is the model as it was made: a tank 48 units across, 133 mm at the room's scale,
 * which no box of the table's holds together with a lever and a hose.
 */
const buildExtinguisher = (asThing = false): THREE.Group => {
  const g = new THREE.Group();
  g.name = "shop.prop.extinguisher";
  const red = mat(0x961c18, 0.72, 0.04);
  const brass = mat(0xbe9034, 0.42, 0.55);
  const rubber = mat(0x1f1c1a, 0.85, 0.02);
  // The tank's half width, and how high its straight wall is: the slimmer tank is taller by what its dome is
  // lower, so the neck sits where it sat and the whole is as high as it was (0.13793 units).
  const r = asThing ? EXTINGUISHER_THING.tank : 0.024;
  const wall = 0.095 + (0.024 - r);

  // Cylinder tank + dome
  addMesh(g, new THREE.CylinderGeometry(r, r, wall, 22), red, [0, wall / 2, 0]);
  addMesh(g, new THREE.SphereGeometry(r, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), red, [0, wall, 0]);
  // Brass neck & squeeze lever
  addMesh(g, new THREE.CylinderGeometry(0.007, 0.009, 0.018, 14), brass, [0, 0.122, 0]);
  if (asThing) {
    const t = EXTINGUISHER_THING;
    addMesh(g, new THREE.BoxGeometry(t.lever, 0.005, 0.008), rubber, [t.leverAt, 0.132, 0], [0, 0, 0.22]);
    addMesh(g, new THREE.BoxGeometry(t.lever - 0.004, 0.005, 0.008), brass, [t.leverAt - 0.002, 0.123, 0], [0, 0, -0.08]);
    // Hose & horn on the left, before the tank's side
    addMesh(g, new THREE.CylinderGeometry(0.004, 0.004, 0.055, 10), rubber, [t.hoseX, 0.092, t.hoseZ], [0, 0, t.hoseLean]);
    addMesh(g, new THREE.ConeGeometry(t.horn, 0.024, 14), rubber, [t.hornX, 0.058, t.hornZ], [Math.PI, 0, 0.08]);
  } else {
    addMesh(g, new THREE.BoxGeometry(0.032, 0.005, 0.008), rubber, [0.012, 0.132, 0], [0, 0, 0.22]);
    addMesh(g, new THREE.BoxGeometry(0.028, 0.005, 0.008), brass, [0.010, 0.123, 0], [0, 0, -0.08]);
    // Hose & horn on left side
    addMesh(g, new THREE.CylinderGeometry(0.004, 0.004, 0.055, 10), rubber, [-0.028, 0.092, 0.004], [0, 0, 0.16]);
    addMesh(g, new THREE.ConeGeometry(0.010, 0.024, 14), rubber, [-0.034, 0.058, 0.006], [Math.PI, 0, 0.08]);
  }
  // Front label
  const extTex = labelTexture("#e8dcc2", "#1e1612", ["SAFE-CO", "B · C"], "#1e1612");
  const lbl = new THREE.MeshStandardMaterial({
    color: extTex ? 0xffffff : 0xe8dcc2,
    map: extTex,
    roughness: 0.78,
    metalness: 0,
  });
  // On the slimmer tank the label is as much narrower as the tank is, so it lies before the same share of it.
  addMesh(g, new THREE.PlaneGeometry(0.030 * (r / 0.024), 0.038), lbl, [0, 0.054, r + 0.0005]);
  return mergeByMaterial(g);
};

/** Road flare (red waxed tube, yellow band, striking cap, resting slightly angled). Base at y = 0. */
const buildFlare = (): THREE.Group => {
  const g = new THREE.Group();
  g.name = "shop.prop.flare";
  const redWax = mat(0xc4281c, 0.76, 0.0);
  const yellow = mat(0xdca936, 0.74, 0.0);
  const cap = mat(0x28211d, 0.8, 0.05);

  const body = new THREE.Group();
  body.position.set(0, 0.0112, 0);
  body.rotation.z = Math.PI / 2;
  addMesh(body, new THREE.CylinderGeometry(0.0105, 0.0105, 0.108, 18), redWax, [0, 0, 0]);
  addMesh(body, new THREE.CylinderGeometry(0.0108, 0.0108, 0.026, 18), yellow, [0, 0.008, 0]);
  addMesh(body, new THREE.CylinderGeometry(0.0112, 0.0112, 0.016, 18), cap, [0, -0.054, 0]);
  g.add(body);
  return mergeByMaterial(g);
};

/**
 * Pink rubber ball (matte rubber sphere). Base at y = 0.
 * `rough`: the thing as the rough tier draws it (the lead's B851, 2), 720 triangles where the model has 816: 24
 * sides round as before, 16 rings from pole to pole where the model has 18.
 */
const buildBall = (rough = false): THREE.Group => {
  const g = new THREE.Group();
  g.name = "shop.prop.ball";
  const pink = mat(0xb25a5e, 0.78, 0.0);
  addMesh(g, new THREE.SphereGeometry(0.022, 24, rough ? 16 : 18), pink, [0, 0.022, 0]);
  return mergeByMaterial(g);
};

/** Three darts (brass barrels, crimson flights, steel tips, fanned on table). Base at y = 0. */
const buildDarts = (): THREE.Group => {
  const g = new THREE.Group();
  g.name = "shop.prop.darts";
  const brass = mat(0xc59a3a, 0.36, 0.65);
  const steel = mat(0x9ea2a6, 0.3, 0.8);
  const red = mat(0xb52420, 0.74, 0.0);

  [-0.016, 0, 0.016].forEach((offsetX, idx) => {
    const dart = new THREE.Group();
    dart.position.set(offsetX, 0.007, 0);
    dart.rotation.y = (idx - 1) * 0.16;
    addMesh(dart, new THREE.CylinderGeometry(0.004, 0.003, 0.044, 12), brass, [0, 0, 0], [Math.PI / 2, 0, 0]);
    addMesh(dart, new THREE.ConeGeometry(0.0022, 0.022, 10), steel, [0, 0, 0.032], [Math.PI / 2, 0, 0]);
    addMesh(dart, new THREE.CylinderGeometry(0.002, 0.002, 0.028, 10), red, [0, 0, -0.034], [Math.PI / 2, 0, 0]);
    addMesh(dart, new THREE.BoxGeometry(0.016, 0.0014, 0.020), red, [0, 0, -0.044]);
    addMesh(dart, new THREE.BoxGeometry(0.0014, 0.014, 0.020), red, [0, 0, -0.044]);
    g.add(dart);
  });
  return mergeByMaterial(g);
};

/** Instant camera (retro 80s dark charcoal body, lens, flash, rainbow stripe, protruding print). Base at y = 0. */
const buildCamera = (): THREE.Group => {
  const g = new THREE.Group();
  g.name = "shop.prop.camera";
  const body = mat(0x282422, 0.66, 0.08);
  const chrome = mat(0x9a9892, 0.35, 0.55);
  const lensGlass = mat(0x16242c, 0.15, 0.3);
  const flashGlass = mat(0xb8ab94, 0.52, 0.08);
  const stripeMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.7,
    metalness: 0,
  });
  const printPaper = mat(0xb4a994, 0.80, 0);
  const printPhoto = mat(0x3a4d3f, 0.55, 0);

  // Lower base + upper housing
  addMesh(g, new THREE.BoxGeometry(0.078, 0.022, 0.058), body, [0, 0.011, 0]);
  addMesh(g, new THREE.BoxGeometry(0.074, 0.042, 0.042), body, [0, 0.041, -0.004]);
  // Lens barrel
  addMesh(g, new THREE.CylinderGeometry(0.015, 0.016, 0.016, 20), chrome, [0, 0.040, 0.022], [Math.PI / 2, 0, 0]);
  addMesh(g, new THREE.CylinderGeometry(0.011, 0.011, 0.018, 18), lensGlass, [0, 0.040, 0.023], [Math.PI / 2, 0, 0]);
  // Flash window
  addMesh(g, new THREE.BoxGeometry(0.020, 0.012, 0.008), flashGlass, [0.020, 0.052, 0.018]);
  // Retro color stripes (vertex-colored into one merged draw call)
  addMesh(g, withVertexColor(new THREE.BoxGeometry(0.004, 0.018, 0.003), 0xc42d24), stripeMat, [-0.004, 0.013, 0.029]);
  addMesh(g, withVertexColor(new THREE.BoxGeometry(0.004, 0.018, 0.003), 0xd89f2c), stripeMat, [0, 0.013, 0.029]);
  addMesh(g, withVertexColor(new THREE.BoxGeometry(0.004, 0.018, 0.003), 0x2a8676), stripeMat, [0.004, 0.013, 0.029]);
  // Protruding instant photo
  addMesh(g, new THREE.BoxGeometry(0.046, 0.002, 0.036), printPaper, [0, 0.006, 0.040]);
  addMesh(g, new THREE.BoxGeometry(0.038, 0.0024, 0.026), printPhoto, [0, 0.0065, 0.039]);
  return mergeByMaterial(g);
};

/** Can of hairspray (tall teal aerosol can, pink wrap band, cream cap). Base at y = 0. */
const buildHairspray = (): THREE.Group => {
  const g = new THREE.Group();
  g.name = "shop.prop.hairspray";
  const teal = mat(0x2b8a7d, 0.54, 0.10);
  const pinkBand = mat(0xc04f72, 0.64, 0.03);
  const cap = mat(0xa8977d, 0.78, 0.0);
  const nozzle = mat(0x26211e, 0.7, 0.0);

  addMesh(g, new THREE.CylinderGeometry(0.019, 0.019, 0.094, 22), teal, [0, 0.047, 0]);
  addMesh(g, new THREE.CylinderGeometry(0.0194, 0.0194, 0.024, 22), pinkBand, [0, 0.058, 0]);
  addMesh(g, new THREE.SphereGeometry(0.019, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), teal, [0, 0.094, 0]);
  addMesh(g, new THREE.CylinderGeometry(0.012, 0.013, 0.016, 16), cap, [0, 0.114, 0]);
  addMesh(g, new THREE.BoxGeometry(0.004, 0.004, 0.005), nozzle, [0, 0.116, 0.012]);
  return mergeByMaterial(g);
};

/** Electric clippers (cream tapered body, dark blade teeth, red side switch). Base at y = 0. */
const buildClippers = (): THREE.Group => {
  const g = new THREE.Group();
  g.name = "shop.prop.clippers";
  const cream = mat(0xaea086, 0.78, 0.02);
  const darkMetal = mat(0x3a3735, 0.38, 0.65);
  const redSwitch = mat(0xb82420, 0.55, 0.0);

  addMesh(g, new THREE.BoxGeometry(0.032, 0.020, 0.088), cream, [0, 0.010, 0]);
  addMesh(g, new THREE.BoxGeometry(0.036, 0.006, 0.018), darkMetal, [0, 0.009, 0.050]);
  addMesh(g, new THREE.BoxGeometry(0.008, 0.009, 0.014), redSwitch, [0.017, 0.013, 0.010]);
  return mergeByMaterial(g);
};

/** Roll of quarters (kraft-paper roll + two loose silver coins). Base at y = 0. */
const buildQuarters = (loose = true): THREE.Group => {
  const g = new THREE.Group();
  g.name = "shop.prop.quarters";
  const kraft = mat(0xc28a46, 0.84, 0.0);
  const silver = mat(COIN_SILVER.colour, COIN_SILVER.roughness, COIN_SILVER.metalness);

  addMesh(g, new THREE.CylinderGeometry(0.0125, 0.0125, 0.058, 20), kraft, [0, 0.0125, 0], [0, 0, Math.PI / 2]);
  addMesh(g, new THREE.CylinderGeometry(0.012, 0.012, 0.003, 18), silver, [-0.029, 0.0125, 0], [0, 0, Math.PI / 2]);
  addMesh(g, new THREE.CylinderGeometry(0.012, 0.012, 0.003, 18), silver, [0.029, 0.0125, 0], [0, 0, Math.PI / 2]);
  // Two loose quarters lying beside the roll: on the card's picture and the tray only. A roll that is a thing
  // in the room is the roll alone; a loose quarter in the room is a thing of its own (kind `quarter`).
  if (loose) {
    addMesh(g, new THREE.CylinderGeometry(0.012, 0.012, 0.0022, 18), silver, [-0.016, 0.0012, 0.022]);
    addMesh(g, new THREE.CylinderGeometry(0.012, 0.012, 0.0022, 18), silver, [0.014, 0.0012, 0.024]);
  }
  return mergeByMaterial(g);
};

/**
 * String of firecrackers (rows of red-and-gold firecrackers along a fuse). Base at y = 0.
 * `rough`: the thing as the rough tier draws it (the lead's B851, 2), 704 triangles where the model has 992. Each
 * red tube keeps its 10 sides and both its ends, each end in 8 triangles where it had 10; each gold band keeps its
 * 10 sides and has no ends (an end was a ring 0.0002 wide round the red tube, the rest of it inside the tube).
 */
const buildFirecrackers = (rough = false): THREE.Group => {
  const g = new THREE.Group();
  g.name = "shop.prop.firecrackers";
  const red = mat(0xbe241c, 0.78, 0.0);
  const gold = mat(0xd09e30, 0.65, 0.15);
  const fuse = mat(0x5a4c3a, 0.9, 0.0);

  addMesh(g, new THREE.CylinderGeometry(0.0018, 0.0018, 0.088, 8), fuse, [0, 0.005, 0], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 6; i++) {
    const z = -0.032 + i * 0.013;
    for (const side of [-1, 1]) {
      const at: [number, number, number] = [side * 0.014, 0.0045, z];
      const turn: [number, number, number] = [0, 0, Math.PI / 2];
      if (rough) {
        addMesh(g, new THREE.CylinderGeometry(0.0042, 0.0042, 0.024, 10, 1, true), red, at, turn);
        addMesh(g, flatEnd(0.0042, 10, 0.012, 1), red, at, turn);
        addMesh(g, flatEnd(0.0042, 10, -0.012, -1), red, at, turn);
        addMesh(g, new THREE.CylinderGeometry(0.0044, 0.0044, 0.006, 10, 1, true), gold, at, turn);
      } else {
        addMesh(g, new THREE.CylinderGeometry(0.0042, 0.0042, 0.024, 10), red, at, turn);
        addMesh(g, new THREE.CylinderGeometry(0.0044, 0.0044, 0.006, 10), gold, at, turn);
      }
    }
  }
  return mergeByMaterial(g);
};

/** Bottle rocket (bamboo stick, red-and-white striped tube, red nose cone). Base at y = 0. */
const buildBottleRocket = (): THREE.Group => {
  const g = new THREE.Group();
  g.name = "shop.prop.bottle_rocket";
  const stick = mat(0xb89660, 0.84, 0.0);
  const red = mat(0x9a1e18, 0.78, 0.0);
  const cream = mat(0xb2a58e, 0.80, 0.0);

  const body = new THREE.Group();
  body.position.set(0, 0.0092, 0);
  body.rotation.z = Math.PI / 2;
  addMesh(body, new THREE.CylinderGeometry(0.0018, 0.0018, 0.11, 8), stick, [0, -0.020, 0]);
  addMesh(body, new THREE.CylinderGeometry(0.0085, 0.0085, 0.044, 16), red, [0, 0.018, 0]);
  addMesh(body, new THREE.CylinderGeometry(0.0088, 0.0088, 0.014, 16), cream, [0, 0.018, 0]);
  addMesh(body, new THREE.ConeGeometry(0.0092, 0.022, 16), red, [0, 0.051, 0]);
  g.add(body);
  return mergeByMaterial(g);
};

/**
 * Flip-top brass & crimson pub lighter (hinged open lid, steel chimney, flint wheel, unlit wick). Base at y = 0.
 * `asThing`: the lighter that stands in the room has the sides of the table's kind `lighter`
 * (src/scenes/table/kinds.ts: 68.4 x 69.4 x 13 mm, a lighter standing with its lid open; the lead's B693). Its
 * case is 12 deep where the card's is 16, and its lid is swung open to 2.1345 where the card's is at 1.85,
 * which is what makes it as wide as it is tall. The card's picture is the model as it was made.
 */
const buildLighter = (asThing = false, shut = false): THREE.Group => {
  const g = new THREE.Group();
  g.name = "shop.prop.lighter";
  const brass = mat(0xc89a38, 0.36, 0.62);
  const crimson = mat(0x9a201a, 0.68, 0.06);
  const steel = mat(0xa2a09a, 0.32, 0.72);
  const darkRecess = mat(0x201c1a, 0.82, 0.08);
  const wick = mat(0xc4b598, 0.90, 0.0);
  const d = asThing ? 0.012 : 0.016;
  const lidTurn = asThing ? 2.1345 : 1.85;

  // Lower brass case + crimson enamel center stripe
  addMesh(g, new THREE.BoxGeometry(0.036, 0.038, d), brass, [0, 0.019, 0]);
  addMesh(g, new THREE.BoxGeometry(0.0368, 0.014, d + 0.0008), crimson, [0, 0.018, 0]);

  // Hinged flip-top lid swung open to the left
  const lidPivot = new THREE.Group();
  lidPivot.position.set(-0.018, 0.038, 0);
  lidPivot.rotation.z = shut ? 0 : lidTurn;
  addMesh(lidPivot, new THREE.BoxGeometry(0.036, 0.014, d), brass, [0.018, 0.007, 0]);
  g.add(lidPivot);

  // Chimney windguard, flint wheel, and unlit cotton wick (zero emissive)
  const insert = g.children.length;
  addMesh(g, new THREE.BoxGeometry(0.016, 0.017, d - 0.0036), steel, [0.003, 0.0465, 0]);
  addMesh(g, new THREE.BoxGeometry(0.012, 0.003, d - 0.006), darkRecess, [0.003, 0.054, 0]);
  addMesh(g, new THREE.CylinderGeometry(0.005, 0.005, 0.004, 12), steel, [-0.008, 0.047, 0], [Math.PI / 2, 0, 0]);
  addMesh(g, new THREE.CylinderGeometry(0.0018, 0.0018, 0.007, 8), wick, [0.004, 0.057, 0]);
  // Stow the insert inside the brass, not through the closed cap (52 mm top, 60.5 mm wick).
  if (shut) for (const part of g.children.slice(insert)) part.position.y -= 0.010;
  return mergeByMaterial(g);
};

/** Upright, like the bought model after its table turn is undone. Fit both poses from the open one. */
export const shutBoughtLighter = (): THREE.Group => buildLighter(true, true);

/** Square-shouldered amber whiskey bottle (dark cork cap, brass collar, cream "OLD SAL / BOURBON" label). Base at y = 0. */
const buildWhiskeyBottle = (): THREE.Group => {
  const g = new THREE.Group();
  g.name = "shop.prop.whiskey_bottle";
  const amberGlass = mat(0x7e3714, 0.32, 0.05);
  const brass = mat(0xc49436, 0.38, 0.55);
  const darkCap = mat(0x281c15, 0.72, 0.05);

  addMesh(g, new THREE.BoxGeometry(0.046, 0.068, 0.046), amberGlass, [0, 0.034, 0]);
  addMesh(g, new THREE.CylinderGeometry(0.012, 0.025, 0.018, 16), amberGlass, [0, 0.077, 0]);
  addMesh(g, new THREE.CylinderGeometry(0.0105, 0.0115, 0.020, 16), amberGlass, [0, 0.095, 0]);
  addMesh(g, new THREE.CylinderGeometry(0.0118, 0.0118, 0.005, 16), brass, [0, 0.104, 0]);
  addMesh(g, new THREE.CylinderGeometry(0.0116, 0.0116, 0.014, 16), darkCap, [0, 0.112, 0]);

  const whiskeyTex = labelTexture("#e6d5b2", "#5e2b14", ["OLD SAL", "BOURBON"], "#1f140d", "#9e3b18");
  const lblMat = new THREE.MeshStandardMaterial({
    color: whiskeyTex ? 0xffffff : 0xe6d5b2,
    map: whiskeyTex,
    roughness: 0.80,
    metalness: 0,
  });
  addMesh(g, new THREE.PlaneGeometry(0.036, 0.044), lblMat, [0, 0.036, 0.0234]);
  addMesh(g, new THREE.PlaneGeometry(0.036, 0.044), lblMat, [0, 0.036, -0.0234], [0, Math.PI, 0]);
  return mergeByMaterial(g);
};

/** Heavy-bottomed rocks whiskey tumbler with amber pour and two clay ice cubes. Base at y = 0. */
const buildGlass = (): THREE.Group => {
  const g = new THREE.Group();
  g.name = "shop.prop.glass";
  const glassBase = mat(0xcac0ae, 0.26, 0.06);
  const glassWall = new THREE.MeshStandardMaterial({
    color: 0xd6cab6,
    roughness: 0.24,
    metalness: 0.06,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
  });
  const amber = mat(0xc46c1c, 0.26, 0.04);
  const ice = mat(0xdcd4c4, 0.32, 0.02);

  addMesh(g, new THREE.CylinderGeometry(0.021, 0.020, 0.011, 20), glassBase, [0, 0.0055, 0]);
  addMesh(g, new THREE.CylinderGeometry(0.026, 0.021, 0.050, 20, 1, true), glassWall, [0, 0.036, 0]);
  addMesh(g, new THREE.TorusGeometry(0.0256, 0.0018, 10, 22), glassBase, [0, 0.061, 0], [Math.PI / 2, 0, 0]);
  addMesh(g, new THREE.CylinderGeometry(0.0226, 0.0196, 0.032, 20), amber, [0, 0.027, 0]);
  addMesh(g, new THREE.BoxGeometry(0.013, 0.013, 0.013), ice, [-0.006, 0.043, 0.003], [0.22, 0.45, -0.18]);
  addMesh(g, new THREE.BoxGeometry(0.012, 0.012, 0.012), ice, [0.007, 0.041, -0.005], [-0.18, -0.35, 0.25]);
  return mergeByMaterial(g);
};

/** The menu pictures a sealed beer. A beer served by the house arrives open. */
const buildBeer = (open = false): THREE.Group => {
  const g = new THREE.Group();
  g.name = "shop.prop.beer";
  const brownGlass = mat(0x5e2d12, 0.30, 0.06);
  const goldFoil = mat(0xc89a38, 0.36, 0.62);

  addMesh(g, new THREE.CylinderGeometry(0.019, 0.019, 0.062, 20), brownGlass, [0, 0.031, 0]);
  addMesh(g, new THREE.CylinderGeometry(0.0095, 0.019, 0.026, 20), brownGlass, [0, 0.075, 0]);
  if (open) {
    // No disc across the neck or foil. Looking in, the shoulder closes the
    // well 30 mm below the rim. Both pieces still batch by their material.
    const neck = [[0.0095, 0.088], [0.0082, 0.114], [0.009, 0.116],
      [0.0084, 0.118], [0.0058, 0.118], [0.0058, 0.088]].map(([r, y]) => new THREE.Vector2(r, y));
    addMesh(g, new THREE.LatheGeometry(neck, 16), brownGlass);
  } else {
    addMesh(g, new THREE.CylinderGeometry(0.0082, 0.0095, 0.030, 16), brownGlass, [0, 0.103, 0]);
    addMesh(g, new THREE.CylinderGeometry(0.0098, 0.0092, 0.006, 14), goldFoil, [0, 0.121, 0]);
  }
  // The narrow foil sits proud of the neck even between its twelve sides.
  // Spend those eight triangles on the well, keeping the served model's budget.
  addMesh(g, new THREE.CylinderGeometry(0.0090, 0.0096, 0.014, open ? 12 : 16, 1, open), goldFoil, [0, 0.106, 0]);

  const beerTex = labelTexture("#e8d8b8", "#8e1b18", ["HOUSE", "LAGER"], "#1f140d", "#c89632");
  const lblMat = new THREE.MeshStandardMaterial({
    color: beerTex ? 0xffffff : 0xe8d8b8,
    map: beerTex,
    roughness: 0.80,
    metalness: 0,
  });
  addMesh(g, new THREE.CylinderGeometry(0.0196, 0.0196, 0.034, 16, 1, true, -0.85, 1.7), lblMat, [0, 0.034, 0]);
  return mergeByMaterial(g);
};

/** Pair of casino-crimson clay dice with crisp cream pips (single 6-face atlas, 1 merged draw call). Base at y = 0. */
const buildDice = (): THREE.Group => {
  const g = new THREE.Group();
  g.name = "shop.prop.dice";

  const atlasTex = dieAtlasTexture();
  const dieMat = new THREE.MeshStandardMaterial({
    color: atlasTex ? 0xffffff : 0x9c1e1a,
    map: atlasTex,
    roughness: 0.62,
    metalness: 0.02,
  });

  addMesh(g, makeDieGeometry(0.022, [2, 5, 3, 4, 1, 6]), dieMat, [-0.016, 0.011, -0.005], [0, 0.28, 0]);
  addMesh(g, makeDieGeometry(0.022, [4, 3, 6, 1, 5, 2]), dieMat, [0.016, 0.011, 0.007], [0, -0.34, 0]);

  return mergeByMaterial(g);
};

/**
 * Warm pub snack bowl heaped with roasted tan peanut shells. Base at y = 0.
 * `asThing`: the bowl that stands in the room is as high as the table's kind `peanut_bowl`
 * (src/scenes/table/kinds.ts: 128 across, 50 high; the lead's B693), where the card's heap stands 20 mm over
 * that box. Its foot is 2 and its body 9 of the model's thousandths lower, and its shells lie in the mouth of
 * the bowl (the second number of each shell's height). The card's picture is the model as it was made.
 */
const buildPeanuts = (asThing = false): THREE.Group => {
  const g = new THREE.Group();
  g.name = "shop.prop.peanuts";
  const bowlWood = mat(0x7d3f1e, 0.76, 0.02);
  const moundBase = mat(0x9c7240, 0.86, 0.0);
  const shellLight = mat(0xcfa362, 0.88, 0.0);
  const shellWarm = mat(0xbd8e4e, 0.88, 0.0);
  const h = (card: number, thing: number): number => (asThing ? thing : card);

  // Bowl foot, flared body, rim lip, and roasted base mound
  // The bowl that stands in the room is cut with fewer sides (the lead's B813: 2,284 triangles to 804), and its
  // foot and body have no end faces: the foot stands on the cloth, the body's mouth is filled by the mound.
  if (asThing) {
    addMesh(g, new THREE.CylinderGeometry(0.022, 0.020, 0.004, 12, 1, true), bowlWood, [0, 0.002, 0]);
    addMesh(g, new THREE.CylinderGeometry(0.038, 0.022, 0.017, 16, 1, true), bowlWood, [0, 0.0125, 0]);
    addMesh(g, new THREE.TorusGeometry(0.037, 0.0028, 5, 16), bowlWood, [0, 0.0212, 0], [Math.PI / 2, 0, 0]);
    addMesh(g, new THREE.CylinderGeometry(0.033, 0.024, 0.008, 12), moundBase, [0, 0.0165, 0]);
  } else {
    addMesh(g, new THREE.CylinderGeometry(0.022, 0.020, 0.006, 20), bowlWood, [0, 0.003, 0]);
    addMesh(g, new THREE.CylinderGeometry(0.038, 0.022, 0.026, 20), bowlWood, [0, 0.019, 0]);
    addMesh(g, new THREE.TorusGeometry(0.037, 0.0028, 10, 22), bowlWood, [0, 0.032, 0], [Math.PI / 2, 0, 0]);
    addMesh(g, new THREE.CylinderGeometry(0.033, 0.024, 0.008, 16), moundBase, [0, 0.027, 0]);
  }

  // Heaped peanut shells across the top of the bowl
  const shells: readonly { pos: [number, number, number]; rot: [number, number, number]; warm: boolean }[] = [
    { pos: [0.0, h(0.038, 0.0252), 0.0], rot: [Math.PI / 2 - 0.15, 0.3, 0.4], warm: false },
    { pos: [-0.016, h(0.034, 0.0232), 0.008], rot: [Math.PI / 2 + 0.18, -0.4, 0.9], warm: true },
    { pos: [0.016, h(0.034, 0.0232), 0.006], rot: [Math.PI / 2 - 0.12, 0.5, -0.6], warm: false },
    { pos: [-0.012, h(0.035, 0.0237), -0.014], rot: [Math.PI / 2 + 0.10, 0.2, -0.8], warm: false },
    { pos: [0.014, h(0.035, 0.0237), -0.013], rot: [Math.PI / 2 - 0.20, -0.25, 0.7], warm: true },
    { pos: [0.0, h(0.033, 0.0227), 0.020], rot: [Math.PI / 2 + 0.25, 0.1, 1.2], warm: true },
    { pos: [0.0, h(0.033, 0.0227), -0.021], rot: [Math.PI / 2 - 0.22, -0.15, 0.2], warm: false },
    { pos: [-0.023, h(0.032, 0.0222), -0.004], rot: [Math.PI / 2 + 0.14, 0.35, 0.15], warm: true },
    { pos: [0.023, h(0.032, 0.0222), -0.002], rot: [Math.PI / 2 - 0.16, -0.30, -0.25], warm: false },
  ];
  for (const s of shells) {
    addMesh(g, new THREE.CapsuleGeometry(0.0056, 0.0095, asThing ? 2 : 4, asThing ? 6 : 10), s.warm ? shellWarm : shellLight, s.pos, s.rot);
  }
  return mergeByMaterial(g);
};

export const SHOWCASE_PROP_IDS: readonly ShopItemId[] = [
  "lighter",
  "whiskey_bottle",
  "glass",
  "beer",
  "dice",
  "peanuts",
  "tonic",
  "boombox",
  "extinguisher",
  "camera",
  "hairspray",
  "flare",
  "ball",
  "darts",
  "clippers",
  "quarters",
  "firecrackers",
  "bottle_rocket",
] as const;

export const buildShopPropMesh = (id: ShopItemId): THREE.Group => {
  switch (id) {
    case "lighter":
      return buildLighter();
    case "whiskey_bottle":
      return buildWhiskeyBottle();
    case "glass":
      return buildGlass();
    case "beer":
      return buildBeer();
    case "dice":
      return buildDice();
    case "peanuts":
      return buildPeanuts();
    case "tonic":
      return buildTonic();
    case "boombox":
      return buildBoombox();
    case "extinguisher":
      return buildExtinguisher();
    case "flare":
      return buildFlare();
    case "ball":
      return buildBall();
    case "darts":
      return buildDarts();
    case "camera":
      return buildCamera();
    case "hairspray":
      return buildHairspray();
    case "clippers":
      return buildClippers();
    case "quarters":
      return buildQuarters();
    case "firecrackers":
      return buildFirecrackers();
    case "bottle_rocket":
      return buildBottleRocket();
    default: {
      const empty = new THREE.Group();
      empty.name = "shop.prop.unknown";
      return empty;
    }
  }
};

/**
 * How far a model is turned about the upright to lie as its kind's row says (src/scenes/table/kinds.ts): "a
 * road flare lying, its striking end toward +x", "a bottle rocket lying on its stick, its head toward +x". Both
 * were modelled with that end toward -x. The other nine already agree with their rows (the camera's lens, the
 * boombox's speakers and the clippers' blade toward +z; the roll, the string and the standing things have no end
 * the row names).
 */
export const THING_TURN: Readonly<Partial<Record<ShopItemId, number>>> = {
  flare: Math.PI,
  bottle_rocket: Math.PI,
};

/**
 * One of the shop's models as a thing in the room: the model of buildShopPropMesh turned as THING_TURN says,
 * and for the roll of quarters the roll alone, without the two loose coins of the card's picture. Since the
 * lead's B693 the lighter and the bowl of peanuts are built here to the sides of their kinds (`asThing`).
 */
export const buildShopThingMesh = (id: ShopItemId, rough = false): THREE.Group => {
  // The rough tier's own models of the three heaviest kinds (the lead's B851, 2): 720 triangles or fewer each. The
  // film tier's thing and the card's picture are the models as they were.
  const cut = !rough ? null : id === "ball" ? buildBall(true) : id === "boombox" ? buildBoombox(true) : id === "firecrackers" ? buildFirecrackers(true) : null;
  const g = cut ?? (id === "beer" ? buildBeer(true) : id === "quarters" ? buildQuarters(false) : id === "lighter" ? buildLighter(true) : id === "peanuts" ? buildPeanuts(true) : id === "extinguisher" ? buildExtinguisher(true) : buildShopPropMesh(id));
  const turn = THING_TURN[id];
  if (turn) {
    const m = new THREE.Matrix4().makeRotationY(turn);
    for (const child of g.children) child.applyMatrix4(m);
    g.updateMatrixWorld(true);
  }
  return g;
};

/**
 * The kinds whose model is made as wide as its kind's box (the lead's B693). src/shop/draw3d.ts draws a model at
 * one scale, the one that makes its longest side the kind's; these models were modelled stouter or slimmer than
 * the box the table holds, knocks and sets down (the whiskey bottle 117.6 mm across against 92). Each is round
 * across its long side, or a bowl, so the two shorter sides are stretched to the box and the thing keeps its
 * outline: a bottle stays round. The bowl of peanuts is built to its box by hand first (buildPeanuts) and is
 * here for the last 0.3 mm. The model of the card's picture (buildShopPropMesh) is left as it was made.
 */
export const FITTED_ACROSS: readonly string[] = ["whiskey_bottle", "beer_bottle", "glass", "quarters", "bottle_rocket", "peanut_bowl"];

/**
 * Stretches a model's two shorter sides so that, drawn at the scale that makes its longest side the box's, all
 * three are the box's: about the middle of its own box across and along, and about its foot. The stretch is put
 * into the shapes' own corners (and their normals), so the model's scale stays one number.
 */
const fitAcross = (g: THREE.Group, size: readonly [number, number, number]): void => {
  g.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(g);
  if (box.isEmpty()) return;
  const have = box.getSize(new THREE.Vector3()).toArray();
  const axis = size[0] >= size[1] && size[0] >= size[2] ? 0 : size[1] >= size[2] ? 1 : 2;
  if (!(have[axis] > 1e-9)) return;
  const k = size[axis] / have[axis];
  const by = [0, 1, 2].map((a) => (a === axis || !(have[a] > 1e-9) ? 1 : size[a] / (have[a] * k)));
  const mid = box.getCenter(new THREE.Vector3());
  const about = new THREE.Vector3(mid.x, box.min.y, mid.z);
  const stretch = new THREE.Matrix4()
    .makeTranslation(about.x, about.y, about.z)
    .multiply(new THREE.Matrix4().makeScale(by[0], by[1], by[2]))
    .multiply(new THREE.Matrix4().makeTranslation(-about.x, -about.y, -about.z));
  const done = new Set<THREE.BufferGeometry>();
  g.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    // two shapes on one set of corners: each is stretched once, on corners of its own
    if (done.has(mesh.geometry)) mesh.geometry = mesh.geometry.clone();
    done.add(mesh.geometry);
    // out of the shape's own frame to where the box was measured, the stretch there, and back
    const own = new THREE.Matrix4().copy(mesh.matrixWorld).invert().multiply(stretch).multiply(mesh.matrixWorld);
    mesh.geometry.applyMatrix4(own);
    mesh.geometry.computeBoundingBox();
    mesh.geometry.computeBoundingSphere();
  });
  g.updateMatrixWorld(true);
  if (axis === 1) widenLabelLetters(g, by);
};

/**
 * One loose quarter out of a cracked roll (kind `quarter`, 24.3 mm across and 1.75 mm thick): a made-up coin
 * with no real face (kit/13-SHOP.md, section 9). A raised rim round both faces, a five-point star on the one
 * and a plain boss on the other, in the roll's own silver. Its foot at y = 0. `rough`: 16 steps round, not 28.
 */
const buildLooseQuarter = (rough = false): THREE.Group => {
  const g = new THREE.Group();
  g.name = "shop.thing.quarter";
  const silver = mat(COIN_SILVER.colour, COIN_SILVER.roughness, COIN_SILVER.metalness);
  const r = 0.01215;
  const h = 0.00175;
  const dip = 0.0002;
  // The coin's half outline, from the middle of the lower face round the edge to the middle of the upper.
  const outline = [
    [0, dip], [r - 0.0017, dip], [r - 0.0013, 0], [r, 0], [r, h], [r - 0.0013, h], [r - 0.0017, h - dip], [0, h - dip],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  addMesh(g, new THREE.LatheGeometry(outline, rough ? 16 : 28), silver);
  // The star: ten points round, a fan from its middle, standing as high as the rim.
  const points = 5;
  const star: number[] = [];
  for (let i = 0; i < points * 2; i++) {
    const a0 = (i / (points * 2)) * Math.PI * 2;
    const a1 = ((i + 1) / (points * 2)) * Math.PI * 2;
    const r0 = i % 2 === 0 ? 0.0062 : 0.0026;
    const r1 = i % 2 === 0 ? 0.0026 : 0.0062;
    // Wound so that it faces up (+y).
    star.push(0, h, 0, Math.sin(a0) * r0, h, Math.cos(a0) * r0, Math.sin(a1) * r1, h, Math.cos(a1) * r1);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(star), 3));
  starGeo.computeVertexNormals();
  starGeo.setAttribute("uv", new THREE.BufferAttribute(new Float32Array((star.length / 3) * 2), 2));
  addMesh(g, starGeo, silver);
  // The boss of the other face, facing down.
  const boss = new THREE.CircleGeometry(0.0048, rough ? 10 : 16);
  addMesh(g, boss, silver, [0, 0, 0], [Math.PI / 2, 0, 0]);
  return mergeByMaterial(g);
};

/**
 * One print out of the camera (kind `print`, 88 by 107 mm and half a millimetre thick): the white paper frame
 * of an instant print, its square window 79 mm across nearer the far edge and the wide border toward the hand,
 * and its black back. The window (`shop.print.picture`) is the film before it has come up: dark and glossy.
 * Its foot at y = 0.
 */
const buildLoosePrint = (): THREE.Group => {
  const g = new THREE.Group();
  g.name = "shop.thing.print";
  const back = mat(0x1c1b1a, 0.6, 0.0);
  const paper = mat(0xf1ede2, 0.62, 0.0);
  const film = mat(PRINT_FILM.colour, PRINT_FILM.roughness, 0.0);
  addMesh(g, new THREE.BoxGeometry(0.088, 0.00006, 0.107), back, [0, 0.00003, 0]);
  // The paper's top is 0.2 mm under the window's: at 0.06 mm the paper cut the window in a 320 by 180 film still
  // (MEASURED Dec 15, 2026: the bare window read 217,187,160 there against 75,74,49 at 1280 by 720).
  addMesh(g, new THREE.BoxGeometry(0.088, 0.00024, 0.107), paper, [0, 0.00018, 0]);
  const picture = addMesh(g, new THREE.BoxGeometry(0.079, 0.0002, 0.079), film, [0, 0.0004, -0.0535 + 0.0045 + 0.0395]);
  picture.name = "shop.print.picture";
  // The paper takes the lamp's shadow (a hand over it shades it, as it shades the picture's field laid on it) and
  // casts none of its own: half a millimetre lying flat. Taking the shadow is also what lets a resting print stand
  // in the rough tier's one still shape (src/shop/roughthing.ts, stillPartOf): six prints kept were six draws of
  // their own, and the lens's draw in parts ran to 6 and 7 frames late in a night (MEASURED Dec 15, 2026).
  for (const child of g.children) (child as THREE.Mesh).receiveShadow = true;
  return g;
};

/**
 * One cracker pulled off the string (kind `firecracker`, 8 mm across and 40 mm long, lying along z): the red
 * paper tube with a gold band at each end, as on the string, and its fuse out of the +z end. Its foot at y = 0.
 */
const buildLooseFirecracker = (rough = false): THREE.Group => {
  const g = new THREE.Group();
  g.name = "shop.thing.firecracker";
  const red = mat(0xbe241c, 0.78, 0.0);
  const gold = mat(0xd09e30, 0.65, 0.15);
  const fuse = mat(0x5a4c3a, 0.9, 0.0);
  const sides = rough ? 8 : 12;
  const along: [number, number, number] = [Math.PI / 2, 0, 0];
  addMesh(g, new THREE.CylinderGeometry(0.0038, 0.0038, 0.031, sides), red, [0, 0.004, -0.0045], along);
  addMesh(g, new THREE.CylinderGeometry(0.004, 0.004, 0.004, sides, 1, true), gold, [0, 0.004, -0.017], along);
  addMesh(g, new THREE.CylinderGeometry(0.004, 0.004, 0.004, sides, 1, true), gold, [0, 0.004, 0.008], along);
  addMesh(g, new THREE.CylinderGeometry(0.0006, 0.0006, 0.009, 6), fuse, [0, 0.004, 0.0155], along);
  return mergeByMaterial(g);
};

/** One dart's flights across and up, in the model's units: 22 mm when the dart is drawn 140 long (0.097 units). */
const DART_THING_FLIGHT = (0.022 * 0.097) / 0.14;

/**
 * The shop's model of one thing of a kind, as it is in the room. An order of dice is two things and an order of
 * darts three, each with its own place: one die, one dart, lying along +z as the kind's row says, and not the
 * pair or the three of the card's picture. What a use makes has its own model too: a loose quarter, a print, one
 * cracker off the string. Every kind of the shop's own has a model here; a thing of some other kind that says it
 * was bought (none is made by the game) is still a plain piece of its kind's size, so that it is not left undrawn.
 */
export const buildShopKindMesh = (kind: string, item: ShopItemId | null, plain: { shape: "disc" | "box"; size: readonly [number, number, number]; colour: number }, rough = false): THREE.Group => {
  if (kind === "die") {
    const g = new THREE.Group();
    g.name = "shop.thing.die";
    const atlasTex = dieAtlasTexture();
    // The faces the table counts (src/scenes/table/dieface.ts): +x 5, -x 2, +y 6, -y 1, +z 3, -z 4, in the box's own order of faces.
    addMesh(g, makeDieGeometry(0.022, [5, 2, 6, 1, 3, 4]), new THREE.MeshStandardMaterial({ color: atlasTex ? 0xffffff : 0x9c1e1a, map: atlasTex, roughness: 0.62, metalness: 0.02 }), [0, 0.011, 0]);
    return mergeByMaterial(g);
  }
  if (kind === "dart") {
    const g = new THREE.Group();
    g.name = "shop.thing.dart";
    // Two materials a dart, so an order of three is six meshes (an item's bound is eight): the brass barrel and
    // the steel point are one metal, their two colours in the corners (the order's model of three had them apart,
    // roughness 0.36 and 0.30, metalness 0.65 and 0.80).
    const metal = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.34, metalness: 0.7 });
    const red = mat(0xb52420, 0.74, 0.0);
    // The flights are as wide as they are high, 22 mm drawn 140 long (src/shop/SIZES.md): the card's three have
    // them 16 by 14 units (23.1 by 20.2 mm). The dart lies on its flights' lower edge, its shaft half of them up.
    const f = DART_THING_FLIGHT;
    addMesh(g, withVertexColor(new THREE.CylinderGeometry(0.004, 0.003, 0.044, 12), 0xc59a3a), metal, [0, f / 2, 0], [Math.PI / 2, 0, 0]);
    addMesh(g, withVertexColor(new THREE.ConeGeometry(0.0022, 0.022, 10), 0x9ea2a6), metal, [0, f / 2, 0.032], [Math.PI / 2, 0, 0]);
    addMesh(g, new THREE.CylinderGeometry(0.002, 0.002, 0.028, 10), red, [0, f / 2, -0.034], [Math.PI / 2, 0, 0]);
    addMesh(g, new THREE.BoxGeometry(f, 0.0014, 0.020), red, [0, f / 2, -0.044]);
    addMesh(g, new THREE.BoxGeometry(0.0014, f, 0.020), red, [0, f / 2, -0.044]);
    return mergeByMaterial(g);
  }
  if (kind === "quarter") return buildLooseQuarter(rough);
  if (kind === "print") return buildLoosePrint();
  if (kind === "firecracker") return buildLooseFirecracker(rough);
  if (item) {
    const g = buildShopThingMesh(item, rough);
    // The table's lighter lies flat, 57 mm long along z and 13 mm high (src/scenes/table/kinds.ts); the model of
    // the card's picture stands. Laid on its back, its face up and its lid toward -z.
    if (kind === "lighter") {
      const m = new THREE.Matrix4().makeRotationX(-Math.PI / 2);
      for (const child of g.children) child.applyMatrix4(m);
      g.updateMatrixWorld(true);
    }
    if (FITTED_ACROSS.includes(kind)) fitAcross(g, plain.size);
    return g;
  }
  const g = new THREE.Group();
  g.name = `shop.thing.plain.${kind}`;
  const [x, y, z] = plain.size;
  const shape = plain.shape === "disc" ? new THREE.CylinderGeometry(x / 2, x / 2, y, 16) : new THREE.BoxGeometry(x, y, z);
  addMesh(g, shape, mat(plain.colour, 0.7, 0.0), [0, y / 2, 0]);
  return g;
};

/** A point of a model of buildShopPropMesh, in the model as buildShopThingMesh turns it. */
export const pointInThingMesh = (id: ShopItemId, p: readonly [number, number, number]): [number, number, number] => {
  const turn = THING_TURN[id];
  if (!turn) return [p[0], p[1], p[2]];
  const v = new THREE.Vector3(p[0], p[1], p[2]).applyMatrix4(new THREE.Matrix4().makeRotationY(turn));
  return [v.x, v.y, v.z];
};
