// WHAT THE BUILT VINCE WEARS IN THE GAME (mirroring Sal's wear.ts, B202):
// the look's materials from config/look.json by name when loaded, and not the flat preview colours of the GLB.
// A material named in neither list is kept as the file has it and reported in `neither`;
// tests/scene.vince.body.test.ts verifies that every material in vince-body.{film,rough}.glb is in WORN or KEPT.
import * as THREE from "three";
import type { Tier } from "../../../core/config";
import { worldMaterial, type MaterialName } from "../../../world";

/** The body's material name -> the world's material (config/look.json, materials). */
export const WORN: Readonly<Record<string, MaterialName>> = {
  // black leather sport coat / blazer
  vince_leather_jacket: "leather",
  // camel tan ribbed knit turtleneck sweater
  vince_knit_turtleneck: "knit",
  // clay skin of hands, wrists, and neck
  vince_clay_skin: "clay",
  // clean clay stand-in head on vince_head_mount (awaits stop 1 for finished head)
  vince_clay_standin_head: "clay",
};

/**
 * Kept as the file has them: config/look.json's wool is Sal's purple pinstripe suit rather than Vince's
 * charcoal tailored trousers, and look.json has no dedicated belt, buckle, button, or loafer entry.
 */
export const KEPT: readonly string[] = [
  "vince_cloth_trousers",
  "vince_leather_belt",
  "vince_metal_buckle",
  "vince_button",
  "vince_leather_shoe",
  // The rough tier's second mesh (pipeline/blender/rough_pack.mjs): skin, turtleneck, trousers, belt, buckle,
  // buttons and shoes as one draw, each part's colour painted on its corners (COLOR_0). Kept as the file has it.
  "vince_painted",
  // His built head's own materials (public/assets/men/vince-head.*.glb, its builder's): kept as the file has them.
  "clay_head",
  "clay_hair",
  "clay_eye",
  "clay_iris",
  "clay_pupil",
  "clay_toothpick",
  "clay_brow",
  // Seat-side procedural props (src/scenes/vince/puppet/props.ts)
  "vince.prop.cards",
  "vince.prop.glassWall",
  "vince.prop.whiskeyLiquid",
];

/** A file's material name without the ".001" Blender adds to a second copy. */
export const plainName = (name: string): string => name.replace(/\.\d+$/, "");

/** WORN, KEPT or NEITHER, for one material name of a file. */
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

/** Changes the materials under `root` by name. `make` defaults to the world's `worldMaterial`. */
export const wearWorld = (
  root: THREE.Object3D,
  tier: Tier,
  make: (name: MaterialName, tier: Tier, options: { name: string }) => THREE.Material = worldMaterial,
): Wear => {
  const made = new Map<MaterialName, THREE.Material>();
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
      world = make(how.world, tier, { name: `vince.built.${how.world}` });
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
