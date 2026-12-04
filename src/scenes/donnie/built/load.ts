// LOADS THE BUILT DONNIE: his body GLB (carrying skeleton, seated actions, and Phase 4 clean clay stand-in head).
// Optional Phase 5 finished head is loaded only if `files.head` is supplied.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { ShowcaseConfig, Tier } from "../../../core/config";
import { headFile, headSetOf, loadHead } from "../../../faces/head";
import { loadFaceIndex, loadPerformances } from "../../../faces/store";
import { joinDonnie, type BuiltDonnie } from "./man";
import { wearWorld } from "./wear";

export interface BuiltDonnieFiles {
  /** Body address without ".film.glb" or ".rough.glb" (matches headFile convention). */
  body: string;
  /** Optional Phase 5 head address without ".film.glb" or ".rough.glb". Omitted in Phase 4. */
  head?: string;
}

export interface LoadDonnieOptions {
  files: BuiltDonnieFiles;
  tier: Tier;
  config: ShowcaseConfig;
  facesUrl?: string;
  stepped?: boolean;
  fileMaterials?: boolean;
}

export const loadBuiltDonnie = async (o: LoadDonnieOptions): Promise<BuiltDonnie> => {
  const bodyUrl = headFile(o.files.body, o.tier);
  const [gltf, head] = await Promise.all([
    new GLTFLoader().loadAsync(bodyUrl),
    o.files.head ? loadHead({ man: "Donnie", tier: o.tier, url: o.files.head }) : Promise.resolve(undefined),
  ]);
  let lines;
  if (o.facesUrl) {
    const index = await loadFaceIndex(o.facesUrl);
    const ids = index ? Object.keys(index.rows).filter((id) => index.rows[id]!.man === "Donnie") : [];
    lines = await loadPerformances({ url: o.facesUrl, ids });
  }
  const man = joinDonnie({
    config: o.config,
    body: gltf.scene,
    animations: gltf.animations,
    head,
    lines,
    stepped: o.stepped,
  });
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
