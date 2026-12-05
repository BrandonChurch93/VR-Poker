// LOADS THE BUILT SAL: the body's file, the head's file and the face files of his lines. Browser only
// (GLTFLoader fetches). It throws when anything is missing; built/index.ts catches that and draws the stand-in.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { ShowcaseConfig, Tier } from "../../../core/config";
import { headFile, headSetOf, loadHead } from "../../../faces/head";
import { loadFaceIndex, loadPerformances } from "../../../faces/store";
import { joinSal, type BuiltSal } from "./man";
import { wearWorld } from "./wear";

export interface BuiltFiles {
  /** The body's address without ".film.glb" or ".rough.glb" (as the head's: src/faces/head.ts, headFile). */
  body: string;
  head: string;
}
export interface LoadOptions {
  files: BuiltFiles;
  tier: Tier;
  config: ShowcaseConfig;
  /** The folder of the baked face files ("<site>faces"). Left out: no line's file is loaded and every line plays with a resting mouth. */
  facesUrl?: string;
  stepped?: boolean;
  /** True: the files' own materials, for a bench's reading. Left out: the look's materials by name (wear.ts, B202), as the game draws him. */
  fileMaterials?: boolean;
}

export const loadBuiltSal = async (o: LoadOptions): Promise<BuiltSal> => {
  // The rough tier loads the rough files; preview and film the film files (the face player's own rule, headSetOf).
  const [head, gltf] = await Promise.all([loadHead({ man: "Sal", tier: o.tier, url: o.files.head }), new GLTFLoader().loadAsync(headFile(o.files.body, o.tier))]);
  let lines;
  if (o.facesUrl) {
    const index = await loadFaceIndex(o.facesUrl);
    const ids = index ? Object.keys(index.rows).filter((id) => index.rows[id]!.man === "Sal") : [];
    lines = await loadPerformances({ url: o.facesUrl, ids });
  }
  const man = joinSal({ config: o.config, body: gltf.scene, animations: gltf.animations, head, lines, stepped: o.stepped });
  man.root.userData.set = headSetOf(o.tier);
  // He wears the look's materials (wear.ts): the body's suit and skin are changed for the world's wool and clay by name.
  man.root.userData.wear = o.fileMaterials ? null : wearWorld(man.root, o.tier);
  // Every mesh throws and takes shadow on film/preview. On rough tier (B373), only the cloth shell (`sal_jacket`)
  // throws shadow so Sal's rough body costs 1 draw in the shadow pass (2 in the main pass, <= 10,000 triangles).
  // A skinned mesh is never culled by its rest box: the bones move it out of it.
  man.root.traverse((x) => {
    const mesh = x as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = o.tier === "rough" && (mesh as THREE.SkinnedMesh).isSkinnedMesh ? mesh.name !== "sal_body" : true;
    mesh.receiveShadow = true;
    if ((mesh as THREE.SkinnedMesh).isSkinnedMesh) mesh.frustumCulled = false;
  });
  return man;
};
