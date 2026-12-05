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
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    if ((mesh as THREE.SkinnedMesh).isSkinnedMesh) mesh.frustumCulled = false;
  });
  return man;
};
