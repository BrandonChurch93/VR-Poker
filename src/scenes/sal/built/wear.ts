// WHAT THE BUILT SAL WEARS IN THE GAME (the lead, Dec 2, 2026, B202): the look's materials, as the stand-in
// does (src/scenes/sal/puppet/draw.ts), and not the flat colours of the body's file. The body's file is not
// changed: its materials are changed for the world's by name when it is loaded. A material named in neither
// list is kept as the file has it and said so; tests/scene.sal.loading.test.ts holds that every material
// name of the body's and the head's file on the machine is in one of the two lists.
import * as THREE from "three";
import type { Tier } from "../../../core/config";
import { worldMaterial, type MaterialName } from "../../../world";

/** The body's material name -> the world's material (config/look.json, materials). */
export const WORN: Readonly<Record<string, MaterialName>> = {
  // the jacket, the waistcoat and the trousers: one material in the file, a flat colour with no stripe
  sal_cloth_pinstripe: "wool",
};
/**
 * Kept as the file has them: config/look.json has no entry for a shirt, a tie, a pocket square, a button,
 * a ring or a shoe (its cloths are wool, leather, satin, knit and denim, each another man's or Sal's suit),
 * the head's file is the head's own (its skin carries the painted points of the face; B202 names the body),
 * and sal_clay_skin carries the matching head P1 vertex-colour skin & shading for Sal's hands and neck (M127).
 */
export const KEPT: readonly string[] = [
  "sal_clay_skin",
  "sal_cloth_shirt",
  "sal_cloth_tie",
  "sal_cloth_waistcoat",
  "sal_cloth_square",
  "sal_button",
  "sal_metal_ring",
  "sal_leather_shoe",
  "clay_head",
  "clay_eye",
  "clay_iris",
  "clay_pupil",
  "clay_cigar",
  "clay_band",
  "clay_ember",
];
/** A file's material name without the ".001" Blender adds to a second copy. */
export const plainName = (name: string): string => name.replace(/\.\d+$/, "");
/** WORN, KEPT or neither, for one material name of a file. */
export const wornAs = (name: string): { as: "WORN"; world: MaterialName } | { as: "KEPT" } | { as: "NEITHER" } => {
  const plain = plainName(name);
  const world = WORN[plain];
  if (world) return { as: "WORN", world };
  return KEPT.includes(plain) ? { as: "KEPT" } : { as: "NEITHER" };
};

export interface Wear {
  /** file material name -> the world's material it was changed for. */
  worn: Record<string, MaterialName>;
  /** file material names left as the file has them, by the list. */
  kept: string[];
  /** file material names in neither list: left as the file has them. */
  neither: string[];
}
let cachedWaistcoatMap: THREE.CanvasTexture | null = null;
const waistcoatDotMap = (): THREE.CanvasTexture | null => {
  if (typeof document === "undefined") return null;
  if (cachedWaistcoatMap) return cachedWaistcoatMap;
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  // Dark plum-charcoal dot weave with faint vertical pinstripes (matching V1 waistcoat)
  ctx.fillStyle = "#2d202b";
  ctx.fillRect(0, 0, size, size);
  // Dense all-over dark micro-dot weave
  for (let y = 0; y < size; y += 6) {
    const shift = (y / 6) % 2 === 0 ? 0 : 3;
    for (let x = shift; x < size; x += 6) {
      ctx.fillStyle = "#1d131c";
      ctx.fillRect(x, y, 2, 2);
      ctx.fillStyle = "#463544";
      ctx.fillRect((x + 2) % size, (y + 2) % size, 2, 2);
    }
  }
  // Faint delicate vertical pinstripes over the dark dot weave
  const cols = 6;
  const stepX = size / cols;
  ctx.fillStyle = "rgba(156, 138, 158, 0.30)";
  for (let c = 0; c < cols; c++) {
    const cx = Math.round((c + 0.5) * stepX);
    ctx.fillRect(cx, 0, 1.5, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(11, 11);
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  cachedWaistcoatMap = tex;
  return tex;
};

const boostAnisotropy = (mat: THREE.Material, aniso: number): void => {
  const std = mat as THREE.MeshStandardMaterial & { uniforms?: { wLayer?: { value?: THREE.Texture } } };
  for (const tex of [std.map, std.normalMap, std.roughnessMap, std.bumpMap, std.uniforms?.wLayer?.value]) {
    if (tex && tex.anisotropy < aniso) {
      tex.anisotropy = aniso;
      tex.needsUpdate = true;
    }
  }
};

/** Changes the materials under `root` by name. `make` is the world's `worldMaterial`; a test may give its own. */
export const wearWorld = (
  root: THREE.Object3D,
  tier: Tier,
  make: (name: MaterialName, tier: Tier, options: { name: string; space?: "object" | "room" | "uv"; uvMetres?: number }) => THREE.Material = worldMaterial,
): Wear => {
  const made = new Map<MaterialName, THREE.Material>();
  const out: Wear = { worn: {}, kept: [], neither: [] };
  const one = (m: THREE.Material): THREE.Material => {
    const how = wornAs(m.name);
    if (how.as === "KEPT") {
      if (!out.kept.includes(m.name)) out.kept.push(m.name);
      if (plainName(m.name) === "sal_cloth_waistcoat") {
        const dotMap = waistcoatDotMap();
        const std = m as THREE.MeshStandardMaterial;
        if (dotMap && std.isMeshStandardMaterial && !std.map) {
          std.map = dotMap;
          std.color.setRGB(1, 1, 1);
          std.roughness = 0.88;
          std.metalness = 0.0;
          std.needsUpdate = true;
        }
      }
      return m;
    }
    if (how.as === "NEITHER") {
      if (!out.neither.includes(m.name)) out.neither.push(m.name);
      return m;
    }
    out.worn[m.name] = how.world;
    let world = made.get(how.world);
    if (!world) {
      world =
        how.world === "wool"
          ? make(how.world, tier, { name: `sal.built.${how.world}`, space: "uv", uvMetres: 1.32 })
          : make(how.world, tier, { name: `sal.built.${how.world}` });
      if (how.world === "wool") boostAnisotropy(world, 8);
      made.set(how.world, world);
    }
    return world;
  };
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || !mesh.material) return;
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map(one) : one(mesh.material);
  });
  return out;
};
