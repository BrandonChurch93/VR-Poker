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
  // A mesh casts unless its file says it casts none (`extras.castShadow: false` -> `userData.castShadow`), or
  // on Sal's rough body `sal_body` stays off the shadow pass until the file itself carries `extras.castShadow: false` (B373 / B453).
  // A mesh whose file carries a shadow set after its own triangles (`extras.shadowDraw`, in indices) draws its
  // own in the main pass and the set in the lamp's shadow pass (B419 / B453).
  // A skinned mesh is never culled by its rest box: the bones move it out of it.
  man.root.traverse((x) => {
    const mesh = x as THREE.Mesh;
    if (!mesh.isMesh) return;
    const fileCasts = mesh.userData.castShadow !== false;
    mesh.castShadow = o.tier === "rough" && (mesh as THREE.SkinnedMesh).isSkinnedMesh ? fileCasts && mesh.name !== "sal_body" : fileCasts;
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
