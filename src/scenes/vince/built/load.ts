// LOADS THE BUILT VINCE BODY (Phase 4: body, skeleton, actions, and clay stand-in head on vince_head_mount).
// Browser only (GLTFLoader fetches). Throws when missing; built/index.ts catches and falls back to stand-in.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { ShowcaseConfig, Tier } from "../../../core/config";
import { headFile, headSetOf } from "../../../faces/head";
import { joinVince, type BuiltVince } from "./man";
import { wearWorld } from "./wear";

export interface BuiltFiles {
  /** The body's address without ".film.glb" or ".rough.glb" (matches headFile convention). */
  body: string;
}

export interface LoadOptions {
  files: BuiltFiles;
  tier: Tier;
  config: ShowcaseConfig;
  /** True: keep the GLB's own materials (for bench reading). Default: swap to config/look.json materials (wear.ts). */
  fileMaterials?: boolean;
}

export const loadBuiltVince = async (o: LoadOptions): Promise<BuiltVince> => {
  const gltf = await new GLTFLoader().loadAsync(headFile(o.files.body, o.tier));
  const man = joinVince({ config: o.config, body: gltf.scene, animations: gltf.animations, tier: o.tier });
  man.root.userData.set = headSetOf(o.tier);
  man.root.userData.wear = o.fileMaterials ? null : wearWorld(man.root, o.tier);
  man.root.traverse((x) => {
    const mesh = x as THREE.Mesh;
    if (!mesh.isMesh) return;
    // A mesh casts unless its file says it casts none: `extras.castShadow: false` on its node, which the loader
    // puts in `userData` (the rough tier's share of the shadow pass, the lead's rulings B373 and B412). The
    // rough glass says so too (puppet/props.ts).
    mesh.castShadow = mesh.userData.castShadow !== false;
    // A mesh whose file carries a shadow set after its own triangles (`extras.shadowDraw`, in indices) draws its
    // own in the main pass and the set in the lamp's shadow pass: one draw in each, as the player's rough hand.
    const set = mesh.userData.shadowDraw as { start: number; count: number } | undefined;
    if (set && mesh.geometry.index && set.start + set.count <= mesh.geometry.index.count) {
      const geometry = mesh.geometry;
      geometry.setDrawRange(0, set.start);
      mesh.onBeforeShadow = () => geometry.setDrawRange(set.start, set.count);
      mesh.onAfterShadow = () => geometry.setDrawRange(0, set.start);
    }
    mesh.receiveShadow = true;
    if ((mesh as THREE.SkinnedMesh).isSkinnedMesh) mesh.frustumCulled = false;
  });
  return man;
};
