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
  "sal_cloth_waistcoat",
  "sal_cloth_shirt",
  "sal_cloth_tie",
  "sal_cloth_square",
  "sal_button",
  "sal_metal_ring",
  "sal_leather_shoe",
  "clay_head",
  "clay_eye",
  "clay_eye_atlas",
  "clay_iris",
  "clay_pupil",
  "clay_cigar",
  "clay_cigar_atlas",
  "clay_band",
  "clay_ember",
  "clay_ash",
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
/** Changes the materials under `root` by name. `make` is the world's `worldMaterial`; a test may give its own. */
export const wearWorld = (root: THREE.Object3D, tier: Tier, make: (name: MaterialName, tier: Tier, options: { name: string }) => THREE.Material = worldMaterial): Wear => {
  const made = new Map<MaterialName, THREE.Material>();
  const replaced = new Set<THREE.Material>();
  const out: Wear = { worn: {}, kept: [], neither: [] };
  const one = (m: THREE.Material): THREE.Material => {
    const how = wornAs(m.name);
    if (how.as === "KEPT") {
      if (!out.kept.includes(m.name)) out.kept.push(m.name);
      return m;
    }
    if (how.as === "NEITHER") {
      if (!out.neither.includes(m.name)) out.neither.push(m.name);
      return m;
    }
    out.worn[m.name] = how.world;
    let world = made.get(how.world);
    if (!world) {
      world = make(how.world, tier, { name: `sal.built.${how.world}` });
      made.set(how.world, world);
    }
    if (m !== world) replaced.add(m);
    return world;
  };
  const collectOwnedTextures = (m: THREE.Material, out: Set<THREE.Texture>): void => {
    for (const value of Object.values(m as unknown as Record<string, unknown>)) {
      if (value instanceof THREE.Texture && !value.name.startsWith("world.layer.")) out.add(value);
    }
    const uniforms = (m as unknown as { uniforms?: Record<string, { value?: unknown }> }).uniforms;
    if (uniforms && typeof uniforms === "object") {
      for (const u of Object.values(uniforms)) {
        if (u?.value instanceof THREE.Texture && !u.value.name.startsWith("world.layer.")) out.add(u.value);
      }
    }
  };
  const survivingTextures = new Set<THREE.Texture>();
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || !mesh.material) return;
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map(one) : one(mesh.material);
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of mats) collectOwnedTextures(m, survivingTextures);
  });
  const orphanTextures = new Set<THREE.Texture>();
  for (const oldMat of replaced) {
    collectOwnedTextures(oldMat, orphanTextures);
    oldMat.dispose();
  }
  for (const tex of orphanTextures) {
    if (!survivingTextures.has(tex)) tex.dispose();
  }
  return out;
};
