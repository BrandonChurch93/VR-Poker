// LOADS THE BUILT VINCE: his body's file (skeleton, actions), his built head's file (the face shapes) and the
// face files of his lines. Browser only (GLTFLoader fetches). It throws, with the file's name, when a file is
// missing: his body is never drawn with the plain ball of the body's file for a head (the lead's ruling B480).
// built/index.ts catches it, prints it and draws the stand-in whole.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { ShowcaseConfig, Tier } from "../../../core/config";
import { headFile, headSetOf, loadHead } from "../../../faces/head";
import { loadFaceIndex, loadPerformances } from "../../../faces/store";
import { joinVince, type BuiltVince } from "./man";
import { wearWorld } from "./wear";

export interface BuiltFiles {
  /** The body's address without ".film.glb" or ".rough.glb" (matches headFile convention). */
  body: string;
  /** The head's address, the same way. Left out, the loader throws (no plain ball, B480). */
  head?: string;
}

export interface LoadOptions {
  files: BuiltFiles;
  tier: Tier;
  config: ShowcaseConfig;
  /** The folder of the baked face files ("<site>faces"). Left out: no line's file is loaded and every line plays with a resting mouth. */
  facesUrl?: string;
  /** False: the face moves smoothly; left out or true, in steps of faces.stepHz. */
  stepped?: boolean;
  /** True: keep the GLB's own materials (for bench reading). Default: swap to config/look.json materials (wear.ts). */
  fileMaterials?: boolean;
}

export const loadBuiltVince = async (o: LoadOptions): Promise<BuiltVince> => {
  const headUrl = o.files.head;
  if (!headUrl) throw new Error("built Vince: no head file was named (files.head): he is not drawn with a plain ball for a head");
  const [gltf, head] = await Promise.all([
    new GLTFLoader().loadAsync(headFile(o.files.body, o.tier)),
    loadHead({ man: "Vince", tier: o.tier, url: headUrl }).catch((e: unknown) => {
      throw new Error(`built Vince: his head file ${headFile(headUrl, o.tier)} was not found or did not load (${e instanceof Error ? e.message : String(e)}): he is not drawn with a plain ball for a head`);
    }),
  ]);
  let lines;
  if (o.facesUrl) {
    const index = await loadFaceIndex(o.facesUrl);
    const ids = index ? Object.keys(index.rows).filter((id) => index.rows[id]!.man === "Vince") : [];
    lines = await loadPerformances({ url: o.facesUrl, ids });
  }
  const man = joinVince({ config: o.config, body: gltf.scene, animations: gltf.animations, tier: o.tier, head, lines, stepped: o.stepped });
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
