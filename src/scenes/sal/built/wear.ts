// WHAT THE BUILT SAL WEARS IN THE GAME (the lead, Dec 2, 2026, B202): the look's materials, as the stand-in
// does (src/scenes/sal/puppet/draw.ts), and not the flat colours of the body's file. The body's file is not
// changed: its materials are changed for the world's by name when it is loaded. A material named in neither
// list is kept as the file has it and said so; tests/scene.sal.loading.test.ts holds that every material
// name of the body's and the head's file on the machine is in one of the two lists. The head's skin wears the
// world's clay too, with the file's paint on its points (PAINTED).
import * as THREE from "three";
import { look, type Tier } from "../../../core/config";
import * as world from "../../../world";
import { worldMaterial, type MaterialName } from "../../../world";

/** The body's material name -> the world's material (config/look.json, materials). */
export const WORN: Readonly<Record<string, MaterialName>> = {
  // the jacket, the waistcoat and the trousers: one material in the file, a flat colour with no stripe
  sal_cloth_pinstripe: "wool",
  // the skin of the body: his hands and his neck
  sal_clay_skin: "clay",
  // the skin of the head (ONE CLAY, the lead, Dec 2, 2026): the look's config is the one home of the skin's colour
  clay_head: "clay",
};
/**
 * Worn with the file's own paint: the head's skin carries painted colours on its points (brows, lips). Its clay
 * is the world's with `vertexColors` on and `color` white, as src/world/bench.ts `addHead` does: the file's paint
 * stands where colourA would, and the clay's marks, roughness and sheen go over it. A mesh with no painted
 * points wears the plain clay.
 */
export const PAINTED: readonly string[] = ["clay_head"];
/**
 * Kept as the file has them: config/look.json has no entry for a shirt, a tie, a pocket square, a button,
 * a ring or a shoe (its cloths are wool, leather, satin, knit and denim, each another man's or Sal's suit),
 * nor for an eye or a cigar.
 */
export const KEPT: readonly string[] = [
  "sal_cloth_shirt",
  "sal_cloth_tie",
  "sal_cloth_square",
  "sal_button",
  "sal_metal_ring",
  "sal_leather_shoe",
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
  /** file material names worn with the file's own paint on the points (PAINTED). */
  painted: string[];
}
/** Changes the materials under `root` by name. `make` is the world's `worldMaterial`; a test may give its own. */
export const wearWorld = (root: THREE.Object3D, tier: Tier, make: (name: MaterialName, tier: Tier, options: { name: string }) => THREE.Material = worldMaterial): Wear => {
  const made = new Map<string, THREE.Material>();
  const out: Wear = { worn: {}, kept: [], neither: [], painted: [] };
  const one = (m: THREE.Material, mesh: THREE.Mesh): THREE.Material => {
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
    const paint = PAINTED.includes(plainName(m.name)) && mesh.geometry.getAttribute("color") !== undefined;
    const key = paint ? `${how.world}.painted` : how.world;
    let world = made.get(key);
    if (!world) {
      world = make(how.world, tier, { name: `sal.built.${key}` });
      if (paint) {
        world.vertexColors = true;
        (world as THREE.MeshStandardMaterial).color?.set(0xffffff);
      }
      made.set(key, world);
    }
    if (paint && !out.painted.includes(m.name)) out.painted.push(m.name);
    return world;
  };
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || !mesh.material) return;
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map((m) => one(m, mesh)) : one(mesh.material, mesh);
  });
  return out;
};

/** The eyeballs' materials of the head's file: kept as the file has them (KEPT), so the world's eye is not on them. */
export const EYES: readonly string[] = ["clay_eye", "clay_iris", "clay_pupil"];
/**
 * What a material says to take the wide light from the bulb's place: the world's own word (`EYE_FROM_BULB`,
 * src/world/lights.ts), read by its name. Undefined on a tree whose world has no such word: nothing is marked there.
 */
export const EYE_FROM_BULB: string | undefined = (world as { EYE_FROM_BULB?: string }).EYE_FROM_BULB;
/** True when the look's config asks it: `lightGroups.lamp.wide.eyesFromBulb` (config/look.json, the look's key). */
export const eyesFromBulbAsked = (): boolean => (look.lightGroups.lamp as { wide?: { eyesFromBulb?: boolean } }).wide?.eyesFromBulb === true;
/**
 * HIS EYES UNDER THE WIDE LIGHT (the manager's M51; the lead, B260). The world's eye material keeps the bulb's
 * point of light by one word in its `defines`; the built Sal's eyeballs keep the file's own materials, so the word
 * is laid on them here, under the same key and by the same name. The lines that read the word are the world's
 * (`buildLights` puts them into three.js's own lines for a spot light, for every material). It gives the names of
 * the materials it marked: none when the key is off, when the world has no such word, or when `on` is false.
 */
export const eyesTakeBulb = (root: THREE.Object3D, on: boolean = eyesFromBulbAsked()): string[] => {
  const marked: string[] = [];
  const word = EYE_FROM_BULB;
  if (!on || word === undefined) return marked;
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || !mesh.material) return;
    for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      if (!EYES.includes(plainName(m.name)) || m.defines?.[word] !== undefined) continue;
      m.defines = { ...m.defines, [word]: "" };
      m.needsUpdate = true;
      marked.push(m.name);
    }
  });
  return marked;
};
