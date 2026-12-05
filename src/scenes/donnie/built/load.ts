// LOADS THE BUILT DONNIE: his body GLB (skeleton, seated actions) and his built head with the face shapes.
// It throws, with the file's name, when the head's file is not named or does not load: his body is never drawn
// with the plain ball of the body's file in its place (the lead's ruling B480). built/index.ts catches it.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { ShowcaseConfig, Tier } from "../../../core/config";
import { headFile, headSetOf, loadHead } from "../../../faces/head";
import { loadFaceIndex, loadPerformances } from "../../../faces/store";
import { joinDonnie, type BuiltDonnie } from "./man";
import { packRoughGlass } from "./props";
import { wearWorld } from "./wear";

export interface BuiltDonnieFiles {
  /** Body address without ".film.glb" or ".rough.glb" (matches headFile convention). */
  body: string;
  /** Head address without ".film.glb" or ".rough.glb". Left out, the loader throws (no plain ball, B480). */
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
  const headUrl = o.files.head;
  if (!headUrl) throw new Error("built Donnie: no head file was named (files.head): he is not drawn with a plain ball for a head");
  const [gltf, head] = await Promise.all([
    new GLTFLoader().loadAsync(bodyUrl),
    loadHead({ man: "Donnie", tier: o.tier, url: headUrl }).catch((e: unknown) => {
      throw new Error(`built Donnie: his head file ${headFile(headUrl, o.tier)} was not found or did not load (${e instanceof Error ? e.message : String(e)}): he is not drawn with a plain ball for a head`);
    }),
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
  // His own glass is not built in the game (B510: the table's is the one). Were it asked for on a bench, the
  // rough tier's is one mesh with one material and no shadow (B373, B412): props.ts packs the five.
  if (o.tier === "rough" && man.props.glass) packRoughGlass(man.props.glass);
  man.root.userData.wear = o.fileMaterials ? null : wearWorld(man.root, o.tier);
  man.root.traverse((x) => {
    const mesh = x as THREE.Mesh;
    if (!mesh.isMesh) return;
    // A mesh casts unless its file says it casts none: `extras.castShadow: false` on its node, which the loader
    // puts in `userData` (the rough tier's share of the shadow pass, the lead's rulings B373 and B412). The
    // rough glass says so too (props.ts). The same mark as Vince's loader reads.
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
