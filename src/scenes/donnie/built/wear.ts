// WHAT THE BUILT DONNIE WEARS IN THE GAME: the world's look materials (`config/look.json`) where a match
// exists (cream satin sleeves -> "satin", blue jeans -> "denim", clay hands & neck -> "clay"), while
// keeping his file's own materials for the black satin bomber body/stripes, ribbed knit trim, white tee,
// white high-top sneakers, gold chain, silver zipper, and clean clay stand-in head.
import * as THREE from "three";
import type { Tier } from "../../../core/config";
import { worldMaterial, type MaterialName } from "../../../world";

/** Body file material name -> world material name (`config/look.json`, materials). */
export const WORN: Readonly<Record<string, MaterialName>> = {
  donnie_cloth_satin_cream: "satin",
  donnie_cloth_denim: "denim",
  donnie_clay_skin: "clay",
};

/** Kept as the file has them: no dedicated look.json entry, stand-in clay head blank, or seat-side table props. */
export const KEPT: readonly string[] = [
  "donnie_cloth_satin_black",
  "donnie_cloth_rib_black",
  "donnie_cloth_tee",
  "donnie_thread_denim",
  "donnie_leather_sneaker",
  "donnie_metal_chain",
  "donnie_metal_zipper",
  "donnie_clay_standin_head",
  // His built head's own materials (public/assets/men/donnie-head.*.glb, its builder's): kept as the file has
  // them, with their colour pictures and normal maps.
  "donnie_clay_face",
  "donnie_clay_hair",
  "donnie_clay_mustache",
  "donnie_clay_eye",
  "donnie_clay_mouth",
  "donnie_clay_teeth",
  // The rough tier's second mesh (pipeline/blender/rough_pack.mjs): hands and neck, the bomber's black body,
  // stripes and ribbing, tee, zipper, chain, jeans, stitching and shoes as one draw, each part's colour painted
  // on its corners (COLOR_0). Kept as the file has it.
  "donnie_painted",
  "donnie.prop.cards",
  "donnie.prop.whiskey_base",
  "donnie.prop.whiskey_glass",
  "donnie.prop.whiskey_amber",
  "donnie.prop.whiskey_ice",
];

/** A file's material name without the ".001" Blender adds to a second copy. */
export const plainName = (name: string): string => name.replace(/\.\d+$/, "");

/** WORN, KEPT or NEITHER, for one material name of Donnie's file. */
export const wornAs = (name: string): { as: "WORN"; world: MaterialName } | { as: "KEPT" } | { as: "NEITHER" } => {
  const plain = plainName(name);
  const world = WORN[plain];
  if (world) return { as: "WORN", world };
  return KEPT.includes(plain) ? { as: "KEPT" } : { as: "NEITHER" };
};
/** Donnie's painted rough material: its sheen times `cloth` on cloth and `skin` on skin, told by the corner's stored colour. */
const sheenAsk = (globalThis as { donnieSheen?: { skin?: number; cloth?: number } }).donnieSheen;
export const PAINTED_SHEEN = { skin: sheenAsk?.skin ?? 1, cloth: sheenAsk?.cloth ?? 1 };
const sheenBySkin = (m: THREE.Material): void => {
  if (plainName(m.name) !== "donnie_painted" || m.userData.sheenBySkin) return;
  m.userData.sheenBySkin = true;
  const before = m.onBeforeCompile;
  const keyBefore = m.customProgramCacheKey.bind(m);
  m.customProgramCacheKey = () => `${keyBefore()}|donnie.sheenBySkin.1:${PAINTED_SHEEN.skin}:${PAINTED_SHEEN.cloth}`;
  m.onBeforeCompile = (shader, renderer) => {
    before.call(m, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <lights_physical_fragment>",
      `#include <lights_physical_fragment>
#if defined( USE_SHEEN ) && ( defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) )
  material.sheenColor *= mix(${PAINTED_SHEEN.cloth.toFixed(4)}, ${PAINTED_SHEEN.skin.toFixed(4)}, smoothstep(0.54, 0.60, vColor.r) * smoothstep(0.20, 0.25, vColor.r - vColor.g) * smoothstep(0.30, 0.36, vColor.r - vColor.b));
#endif`,
    );
  };
};

export interface Wear {
  worn: Record<string, MaterialName>;
  kept: string[];
  neither: string[];
}

/** Changes the materials under `root` by name. `make` defaults to `worldMaterial`; tests may supply their own. */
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
      sheenBySkin(m);
      return m;
    }
    if (how.as === "NEITHER") {
      if (!out.neither.includes(m.name)) out.neither.push(m.name);
      return m;
    }
    out.worn[m.name] = how.world;
    let world = made.get(how.world);
    if (!world) {
      world = make(how.world, tier, { name: `donnie.built.${how.world}` });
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
