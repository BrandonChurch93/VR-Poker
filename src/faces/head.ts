// THE HEAD IN THE BROWSER (three.js). Loads a man's head file, finds every shape by its NAME and
// every part by the name of its node, and puts a Face on it. It keeps no number of a point: the mesh
// may change under the names (pipeline/blender/look/ is another builder's).
import * as THREE from "three";
import { loadGlb } from "../core/prefetch";
import type { Tier } from "../core/config";
import type { ManName } from "../game/events";
import { roughHeadCastsNone } from "./headcast";
import { applyStrandTile } from "./strand-tile";
import { HEAD_NUMBERS_STATED } from "./live";
import { OWN_POSE, OWN_THING, PARTS, headNumbersOf, rideMOf, rideOf } from "./names";
import type { Face, HeadNumbers } from "./types";
import headsOwn from "./heads.own.json";

/** A head's numbers that its file does not carry (heads.own.json): each ball's own angle with no look laid. Undefined for a man with no entry. */
export const eyeOwnDegreesOf = (man: ManName, set: "film" | "rough"): HeadNumbers["eyeOwnDegrees"] => {
  const entry = (headsOwn as unknown as Record<string, Record<string, { eyeOwnDegrees?: HeadNumbers["eyeOwnDegrees"] }> | undefined>)[man]?.[set]?.eyeOwnDegrees;
  if (!entry) return undefined;
  const ok = (t: { yaw: number; pitch: number } | undefined) => !!t && Number.isFinite(t.yaw) && Number.isFinite(t.pitch);
  return ok(entry.left) && ok(entry.right) ? { left: { yaw: entry.left.yaw, pitch: entry.left.pitch }, right: { yaw: entry.right.yaw, pitch: entry.right.pitch } } : undefined;
};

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
  /** The man's own thing (Sal's cigar): its node, where it rests, and how it rides the lip when the file says (`extras.rideM`). */
  own: {
    node: THREE.Object3D;
    rest: [number, number, number];
    rideM: Record<string, number[]> | null;
    /** Where the head file had it: its parent, its turn and its size there. */
    home: THREE.Object3D;
    restTurn: THREE.Quaternion;
    restSize: THREE.Vector3;
    /** Unlifted hand-carry rest place and turn when OWN_POSE carries `mouthHoldOnly: true` (B5520 (2)). */
    handRest?: [number, number, number];
    handRestTurn?: THREE.Quaternion;
    /** B5539 (4): extra mouth-hold Z lift around `pivotLocalM` eased by laugh weight and clip hand-take ramp. */
    baseTurnZRad?: number;
    mouthExtraTurnZRad?: number;
    pivotLocalM?: readonly [number, number, number];
    seatOffsetM?: readonly [number, number, number];
    extraJawYM?: number;
    mouthExtraClipWeight?: number;
    /** null: in the mouth, riding the lip. "L" or "R": in that hand (`moveOwnThing` in body.ts); `applyFace` then leaves it alone. */
    heldBy: "L" | "R" | null;
  } | null;
}

/** The rough tier loads the rough head; preview and film load the film head. */
export const headSetOf = (tier: Tier): "film" | "rough" => (tier === "rough" ? "rough" : "film");
export const headFile = (url: string, tier: Tier): string => `${url}.${headSetOf(tier)}.glb`;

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
  // Donnie's rough hair strand tile (kind T15s8, B2200 (3)): wired only onto meshes carrying `_flow`.
  applyStrandTile(root);
  const headNode = root.getObjectByName(PARTS.head);
  if (!headNode) throw new Error(`faces: the head file of ${man} holds no node named ${PARTS.head}`);
  if (skins.length === 0) throw new Error(`faces: the head file of ${man} carries no named shapes`);
  const left = root.getObjectByName(PARTS.eyeLeft) ?? null;
  const right = root.getObjectByName(PARTS.eyeRight) ?? null;
  if (!left || !right) console.warn(`faces: the head file of ${man} has no ${PARTS.eyeLeft} or ${PARTS.eyeRight}: the eyes will not turn`);
  const eyeRest = {
    left: left ? left.quaternion.clone() : new THREE.Quaternion(),
    right: right ? right.quaternion.clone() : new THREE.Quaternion(),
  };
  const own = headNumbersOf(headNode.userData);
  const eyeOwn = eyeOwnDegreesOf(man, set);
  // The own thing, by the name of its node. Its ride comes from the file (`extras.rideM` of that node) or not at all.
  const thing = OWN_THING[man] ? root.getObjectByName(OWN_THING[man]!) ?? null : null;
  let handRest: [number, number, number] | undefined;
  let handRestTurn: THREE.Quaternion | undefined;
  if (thing && OWN_POSE[man] && ((thing as THREE.Mesh).isMesh || thing.children.length > 0)) {
    const pose = OWN_POSE[man]!;
    if (pose.mouthHoldOnly) {
      handRest = [thing.position.x, thing.position.y, thing.position.z];
      handRestTurn = thing.quaternion.clone();
    }
    thing.position.set(
      thing.position.x + pose.offsetM[0],
      thing.position.y + pose.offsetM[1],
      thing.position.z + pose.offsetM[2]
    );
    thing.rotateZ(pose.turnZRad);
    if (pose.taperInner && (thing as THREE.Mesh).isMesh) {
      const mesh = thing as THREE.Mesh;
      const posAttr = mesh.geometry?.attributes?.position;
      if (posAttr && posAttr.count > 0) {
        const { axis, tipScale, ring1SlideM } = pose.taperInner;
        const [ax, ay, az] = axis;
        const arr = posAttr.array as Float32Array;
        const n = posAttr.count;
        const projs = new Float32Array(n);
        let sMin = Infinity;
        for (let i = 0; i < n; i++) {
          const p = arr[i * 3] * ax + arr[i * 3 + 1] * ay + arr[i * 3 + 2] * az;
          projs[i] = p;
          if (p < sMin) sMin = p;
        }
        let cx = 0, cy = 0, cz = 0, cnt = 0;
        for (let i = 0; i < n; i++) {
          const s = projs[i] - sMin;
          if (s >= -0.001 && s < 0.0005) {
            cx += arr[i * 3];
            cy += arr[i * 3 + 1];
            cz += arr[i * 3 + 2];
            cnt++;
          }
        }
        if (cnt > 0) {
          cx /= cnt;
          cy /= cnt;
          cz /= cnt;
          for (let i = 0; i < n; i++) {
            const s = projs[i] - sMin;
            if (s < 0.0005) {
              arr[i * 3] = cx + (arr[i * 3] - cx) * tipScale;
              arr[i * 3 + 1] = cy + (arr[i * 3 + 1] - cy) * tipScale;
              arr[i * 3 + 2] = cz + (arr[i * 3 + 2] - cz) * tipScale;
            } else if (s < 0.005) {
              arr[i * 3] += ax * ring1SlideM;
              arr[i * 3 + 1] += ay * ring1SlideM;
              arr[i * 3 + 2] += az * ring1SlideM;
            }
          }
          posAttr.needsUpdate = true;
          mesh.geometry.computeVertexNormals();
        }
      }
    }
  }
  return {
    man,
    set,
    root,
    skins,
    names,
    missing: [],
    eyes: { left, right },
    eyeRest,
    numbers: eyeOwn ? { ...(own ?? HEAD_NUMBERS_STATED), eyeOwnDegrees: eyeOwn } : own ?? HEAD_NUMBERS_STATED,
    numbersFrom: own ? "file" : "stated",
    own: thing
      ? {
          node: thing,
          rest: [thing.position.x, thing.position.y, thing.position.z],
          rideM: rideMOf(thing.userData),
          home: thing.parent ?? root,
          restTurn: thing.quaternion.clone(),
          restSize: thing.scale.clone(),
          ...(handRest && handRestTurn ? { handRest, handRestTurn } : {}),
          ...(OWN_POSE[man]?.mouthExtraTurnZRad && OWN_POSE[man]?.pivotLocalM
            ? {
                baseTurnZRad: OWN_POSE[man]!.turnZRad,
                mouthExtraTurnZRad: OWN_POSE[man]!.mouthExtraTurnZRad,
                pivotLocalM: OWN_POSE[man]!.pivotLocalM,
                ...(OWN_POSE[man]!.seatOffsetM ? { seatOffsetM: OWN_POSE[man]!.seatOffsetM } : {}),
                ...(OWN_POSE[man]!.extraJawYM ? { extraJawYM: OWN_POSE[man]!.extraJawYM } : {}),
                mouthExtraClipWeight: 1,
              }
            : {}),
          heldBy: null,
        }
      : null,
  };
};

/** Loads a man's head: `url` with ".film.glb" or ".rough.glb" added by the tier. */
export const loadHead = async (options: { man: ManName; tier: Tier; url: string }): Promise<Head> => {
  const gltf = await loadGlb(headFile(options.url, options.tier));
  roughHeadCastsNone(gltf.scene, options.tier);
  return headOf(options.man, headSetOf(options.tier), gltf.scene);
};

const turn = new THREE.Quaternion();
const euler = new THREE.Euler(0, 0, 0, "YXZ");
const ownTurn = new THREE.Quaternion();
const ownZQuat = new THREE.Quaternion();
const Z_AXIS = new THREE.Vector3(0, 0, 1);

/** Puts a Face on a Head: sets every shape the head carries and turns the two eyeballs. Changes nothing else. */
export const applyFace = (head: Head, face: Face): void => {
  for (const { mesh, at } of head.skins) {
    const values = mesh.morphTargetInfluences!;
    for (const name in at) values[at[name]!] = face.shapes[name] ?? 0;
  }
  if (head.missing.length === 0) {
    for (const name in face.shapes) if (face.shapes[name]! > 0 && !head.names.includes(name) && !head.missing.includes(name)) head.missing.push(name);
  }
  // The own thing rides the lip by the head's own numbers. With none in the file it keeps its place.
  if (head.own && head.own.heldBy === null) {
    let basePos: readonly [number, number, number] = head.own.rest;
    if (head.own.mouthExtraTurnZRad && head.own.pivotLocalM && head.own.handRest && head.own.handRestTurn) {
      const lw = Math.max(0, Math.min(1, face.laughWeight ?? 0));
      const cw = Math.max(0, Math.min(1, head.own.mouthExtraClipWeight ?? 1));
      const extraW = (1 - lw) * cw;
      const theta = (head.own.baseTurnZRad ?? 0) + head.own.mouthExtraTurnZRad * extraW;
      const [px, py] = head.own.pivotLocalM;
      const c = Math.cos(theta);
      const s = Math.sin(theta);
      const dx = px - (px * c - py * s);
      const dy = py - (px * s + py * c);
      const so = head.own.seatOffsetM;
      const jw = face.shapes.jawOpen ?? 0;
      const jy = (head.own.extraJawYM ?? 0) * jw * cw;
      basePos = [
        head.own.handRest[0] + dx + (so ? so[0] * extraW : 0),
        head.own.handRest[1] + dy + (so ? so[1] * extraW : 0) + jy,
        head.own.handRest[2] + (so ? so[2] * extraW : 0),
      ];
      ownZQuat.setFromAxisAngle(Z_AXIS, theta);
      head.own.node.quaternion.copy(head.own.handRestTurn).multiply(ownZQuat);
      if (!head.own.rideM) head.own.node.position.set(basePos[0], basePos[1], basePos[2]);
    }
    if (head.own.rideM) {
      const at = rideOf(basePos, head.own.rideM, face.shapes);
      head.own.node.position.set(at[0], at[1], at[2]);
    }
  }
  // The head looks down its own +z; +x is his left. Yaw to his left is a turn about +y; pitch down is a turn about +x.
  for (const side of ["left", "right"] as const) {
    const eye = head.eyes[side];
    if (!eye) continue;
    euler.set(face.eyes[side].pitch, face.eyes[side].yaw, 0, "YXZ");
    eye.quaternion.copy(turn.setFromEuler(euler));
    // B2174 (1): a look is laid and this ball stands turned in its file: its own angle is taken off first, so that
    // the look turns the ball's own forward. With no look laid (`eyesOwn` not there) the ball stands as the file has it.
    const ownAngle = face.eyesOwn?.[side];
    if (ownAngle) {
      euler.set(ownAngle.pitch, ownAngle.yaw, 0, "YXZ");
      eye.quaternion.multiply(ownTurn.setFromEuler(euler).invert());
    }
    eye.quaternion.multiply(head.eyeRest[side]);
  }
};
