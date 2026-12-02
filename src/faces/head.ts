// THE HEAD IN THE BROWSER (three.js). Loads a man's head file, finds every shape by its NAME and
// every part by the name of its node, and puts a Face on it. It keeps no number of a point: the mesh
// may change under the names (pipeline/blender/look/ is another builder's).
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { Tier } from "../core/config";
import type { ManName } from "../game/events";
import { HEAD_NUMBERS_STATED } from "./live";
import { PARTS } from "./names";
import type { Face, HeadNumbers } from "./types";

export interface Head {
  man: ManName;
  /** Which file was loaded: the film head or the rough head. */
  set: "film" | "rough";
  /** The whole head. The scene places it, sizes it and turns it; this folder never moves it. */
  root: THREE.Object3D;
  /** Every mesh of the file that carries shapes, with the place of each shape name in it. */
  skins: { mesh: THREE.Mesh; at: Record<string, number> }[];
  /** The shape names the file carries. */
  names: string[];
  /** Shape names a Face has asked for that the file does not carry. Filled as faces are put on. */
  missing: string[];
  eyes: { left: THREE.Object3D | null; right: THREE.Object3D | null };
  /** How each eyeball sits before any look. */
  eyeRest: { left: THREE.Quaternion; right: THREE.Quaternion };
  /** From the file's own extras when it has them; else the STATED numbers (CONTRACT, section 8). */
  numbers: HeadNumbers;
  numbersFrom: "file" | "stated";
}

/** The rough tier loads the rough head; preview and film load the film head. */
export const headSetOf = (tier: Tier): "film" | "rough" => (tier === "rough" ? "rough" : "film");
export const headFile = (url: string, tier: Tier): string => `${url}.${headSetOf(tier)}.glb`;

/** The numbers a head file carries about itself, from the extras of its node `head`. */
const numbersOf = (node: THREE.Object3D | undefined): HeadNumbers | null => {
  const e = node?.userData as Record<string, any> | undefined;
  const turn = e?.eyeTurnDegrees;
  if (!turn || !(turn.in > 0 && turn.out > 0 && turn.up > 0 && turn.down > 0)) return null;
  const shut = e?.blinkShutAt;
  return {
    eyeTurnDegrees: { in: turn.in, out: turn.out, up: turn.up, down: turn.down },
    blinkShutAt: shut && shut.left > 0 && shut.right > 0 ? { left: shut.left, right: shut.right } : HEAD_NUMBERS_STATED.blinkShutAt,
  };
};

/** Makes a Head of a loaded file's scene. Fails loudly when a named part is not there. */
export const headOf = (man: ManName, set: "film" | "rough", root: THREE.Object3D): Head => {
  const skins: Head["skins"] = [];
  const names: string[] = [];
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || !mesh.morphTargetDictionary || !mesh.morphTargetInfluences) return;
    skins.push({ mesh, at: mesh.morphTargetDictionary });
    for (const name of Object.keys(mesh.morphTargetDictionary)) if (!names.includes(name)) names.push(name);
  });
  const headNode = root.getObjectByName(PARTS.head);
  if (!headNode) throw new Error(`faces: the head file of ${man} holds no node named ${PARTS.head}`);
  if (skins.length === 0) throw new Error(`faces: the head file of ${man} carries no named shapes`);
  const left = root.getObjectByName(PARTS.eyeLeft) ?? null;
  const right = root.getObjectByName(PARTS.eyeRight) ?? null;
  if (!left || !right) console.warn(`faces: the head file of ${man} has no ${PARTS.eyeLeft} or ${PARTS.eyeRight}: the eyes will not turn`);
  const own = numbersOf(headNode);
  return {
    man,
    set,
    root,
    skins,
    names,
    missing: [],
    eyes: { left, right },
    eyeRest: { left: left ? left.quaternion.clone() : new THREE.Quaternion(), right: right ? right.quaternion.clone() : new THREE.Quaternion() },
    numbers: own ?? HEAD_NUMBERS_STATED,
    numbersFrom: own ? "file" : "stated",
  };
};

/** Loads a man's head: `url` with ".film.glb" or ".rough.glb" added by the tier. */
export const loadHead = async (options: { man: ManName; tier: Tier; url: string }): Promise<Head> => {
  const gltf = await new GLTFLoader().loadAsync(headFile(options.url, options.tier));
  return headOf(options.man, headSetOf(options.tier), gltf.scene);
};

const turn = new THREE.Quaternion();
const euler = new THREE.Euler(0, 0, 0, "YXZ");

/** Puts a Face on a Head: sets every shape the head carries and turns the two eyeballs. Changes nothing else. */
export const applyFace = (head: Head, face: Face): void => {
  for (const { mesh, at } of head.skins) {
    const values = mesh.morphTargetInfluences!;
    for (const name in at) values[at[name]!] = face.shapes[name] ?? 0;
  }
  if (head.missing.length === 0) {
    for (const name in face.shapes) if (face.shapes[name]! > 0 && !head.names.includes(name) && !head.missing.includes(name)) head.missing.push(name);
  }
  // The head looks down its own +z; +x is his left. Yaw to his left is a turn about +y; pitch down is a turn about +x.
  for (const side of ["left", "right"] as const) {
    const eye = head.eyes[side];
    if (!eye) continue;
    euler.set(face.eyes[side].pitch, face.eyes[side].yaw, 0, "YXZ");
    eye.quaternion.copy(head.eyeRest[side]).multiply(turn.setFromEuler(euler));
  }
};
