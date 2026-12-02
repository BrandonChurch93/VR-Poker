// LOADS THE BUILT SAL: the body's file, the head's file and the face files of his lines. Browser only
// (GLTFLoader fetches). It throws when anything is missing; built/index.ts catches that and draws the stand-in.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { ShowcaseConfig, Tier } from "../../../core/config";
import { headFile, headSetOf, loadHead } from "../../../faces/head";
import { loadFaceIndex, loadPerformances } from "../../../faces/store";
import { cullByBounds, type Bounds } from "./bounds";
import BOUNDS from "./bounds.json";
import { joinSal, type BeatAcross, type BuiltSal } from "./man";
import { eyesTakeBulb, wearWorld } from "./wear";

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
  /** True: his eyeballs take the wide light from the bulb's place, as the world's eye does, when the look's key asks it (wear.ts, eyesTakeBulb). Left out: they are left as the file has them. */
  eyesFromBulb?: boolean;
  /** For a bench's reading: true lays no shoulder beat on (man.ts, JoinOptions.beat null). Left out: beat.json. */
  noBeat?: boolean;
  /** For a bench's reading: how the beat is laid across the face's step. Left out: BEAT_ACROSS (man.ts). */
  beatAcross?: BeatAcross;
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
  const man = joinSal({ config: o.config, body: gltf.scene, animations: gltf.animations, head, lines, stepped: o.stepped, ...(o.noBeat ? { beat: null } : {}), ...(o.beatAcross ? { beatAcross: o.beatAcross } : {}) });
  man.root.userData.set = headSetOf(o.tier);
  // He wears the look's materials (wear.ts): the body's suit and skin are changed for the world's wool and clay by name.
  man.root.userData.wear = o.fileMaterials ? null : wearWorld(man.root, o.tier);
  // His eyeballs keep the file's materials, and the wide light as three.js gives it. MEASURED Dec 2, 2026 on a close
  // still (head 1755c4ee, lamp on): no pixel at 255 in either eye's box with or without the world's word; with it the
  // white reaches L* 91.8 and no point of light is drawn either way. So nothing is changed until the lead rules:
  // `eyesFromBulb: true` lays the word on them where the look's key asks it (wear.ts, eyesTakeBulb; M51, B260).
  man.root.userData.eyesFromBulb = o.eyesFromBulb === true ? eyesTakeBulb(man.root) : [];
  // Every mesh throws and takes shadow as the
  // stand-in's shapes do. A skinned mesh is never culled by its rest box: the bones move it out of it.
  man.root.traverse((x) => {
    const mesh = x as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
  });
  // Culling: a skinned mesh that no bone at or under the chest moves, and that bounds.json holds a ball for
  // (every point of it in every step of every performance), is culled by that ball; every other skinned mesh is
  // never culled, as before (bounds.ts).
  cullByBounds(man, BOUNDS as unknown as Bounds);
  return man;
};
