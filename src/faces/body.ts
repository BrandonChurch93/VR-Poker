// THE HEAD ON A MAN'S BODY (three.js). CONTRACT.md, section 11.
// A man's body is another builder's file. This folder finds five things in it BY NAME and keeps no
// number of a bone: the bones `neck` and `head`, which the live layer turns on top of whatever the
// body's action wrote this frame (kit/14, section 5: "Head, neck and eyes are aimed by the live layer
// on top, so any action can be done while looking at anyone"); the node the head file hangs from,
// `<man>_head_mount`; and the two nodes a held thing hangs from, `<man>_hold_L` and `<man>_hold_R`.
import * as THREE from "three";
import type { ShowcaseConfig } from "../core/config";
import type { ManName } from "../game/events";
import type { Head } from "./head";
import { liveOf } from "./live";
import type { Face } from "./types";

/** The names this folder looks for in a body. `man` in small letters stands before the mount and the holds. */
export const BODY_PARTS = { neck: "neck", head: "head", mount: "_head_mount", holdLeft: "_hold_L", holdRight: "_hold_R" } as const;

export interface Body {
  man: ManName;
  /** The whole body. The scene places it; its own turn is the man's "forward, up, left" for the look. */
  root: THREE.Object3D;
  neck: THREE.Object3D;
  head: THREE.Object3D;
  mount: THREE.Object3D;
  holds: { L: THREE.Object3D; R: THREE.Object3D };
  /** 0 to 1: how much of the head's turn the neck takes; the head bone takes what is left. */
  neckShare: number;
}

/**
 * Finds the five named things in a loaded body. Fails loudly, with the name, when one is not there,
 * when `head` does not hang under `neck`, or when the mount does not hang under `head`.
 * `neckShare` is `faces.live.neckShare` of the config (Decision B96): give `{ config }` and it is read
 * through `liveOf(config)`. A caller that gives `{ neckShare }` itself is taken at its word (a test, a
 * viewer with a slider). One of the two must be given: this folder holds no number of its own.
 */
export const bodyOf = (man: ManName, root: THREE.Object3D, options: { config?: ShowcaseConfig; neckShare?: number }): Body => {
  const low = man.toLowerCase();
  const find = (name: string): THREE.Object3D => {
    const o = root.getObjectByName(name);
    if (!o) throw new Error(`faces: the body of ${man} holds no node named ${name}`);
    return o;
  };
  const under = (o: THREE.Object3D, top: THREE.Object3D): boolean => {
    for (let p = o.parent; p; p = p.parent) if (p === top) return true;
    return false;
  };
  const neck = find(BODY_PARTS.neck);
  const head = find(BODY_PARTS.head);
  const mount = find(`${low}${BODY_PARTS.mount}`);
  const holds = { L: find(`${low}${BODY_PARTS.holdLeft}`), R: find(`${low}${BODY_PARTS.holdRight}`) };
  if (!under(head, neck)) throw new Error(`faces: in the body of ${man} the bone ${BODY_PARTS.head} does not hang under ${BODY_PARTS.neck}`);
  if (mount !== head && !under(mount, head)) throw new Error(`faces: in the body of ${man} the node ${low}${BODY_PARTS.mount} does not hang under the bone ${BODY_PARTS.head}`);
  if (options.neckShare === undefined && !options.config) throw new Error("faces: bodyOf needs { config } (it reads faces.live.neckShare) or { neckShare }");
  const neckShare = options.neckShare ?? liveOf(options.config!).neckShare;
  if (!(neckShare >= 0 && neckShare <= 1)) throw new Error(`faces: neckShare must be 0 to 1, got ${neckShare}`);
  return { man, root, neck, head, mount, holds, neckShare };
};

/** Hangs a loaded head from the body's mount, at the mount's own place: the body's builder puts the mount where the head file's origin goes. */
export const mountHead = (body: Body, head: Head): void => {
  body.mount.add(head.root);
  head.root.position.set(0, 0, 0);
  head.root.quaternion.identity();
  head.root.scale.set(1, 1, 1);
};

const turn = new THREE.Quaternion();
const part = new THREE.Quaternion();
const man = new THREE.Quaternion();
const manBack = new THREE.Quaternion();
const want = new THREE.Quaternion();
const parent = new THREE.Quaternion();
const now = new THREE.Quaternion();
const none = new THREE.Quaternion();
const euler = new THREE.Euler(0, 0, 0, "YXZ");

/** In the room: `about` (a turn in the man's own axes) laid on top of where `bone` stands now. */
const turnOnTop = (bone: THREE.Object3D, about: THREE.Quaternion, target: THREE.Quaternion): void => {
  bone.getWorldQuaternion(now);
  target.copy(man).multiply(about).multiply(manBack).multiply(now);
};
const setWorldTurn = (bone: THREE.Object3D, target: THREE.Quaternion): void => {
  if (bone.parent) bone.parent.getWorldQuaternion(parent);
  else parent.identity();
  bone.quaternion.copy(parent.invert()).multiply(target);
  bone.updateMatrixWorld(true);
};

/**
 * Turns the bones `neck` and `head` by `face.head`, ON TOP of the pose they hold now. Call it once
 * a drawn frame, AFTER the body's action wrote its pose for this frame (an action writes `neck` and
 * `head` every frame; called twice on the same pose, the turn is laid on twice).
 * The turn is in the man's own axes, those of `body.root`: he looks down +z, +y is up, +x is his
 * left; yaw to his left is about +y, pitch down about +x, roll about +z, in the order yaw, pitch,
 * roll (the same as the eyes and the viewer). So the bones' own axes may lie any way.
 * After it, the head bone stands, in the room, at `face.head` laid on the action's pose, whatever
 * the share; the neck takes `neckShare` of that turn along the shortest way.
 * It never touches the shoulders or the chest: `face.shoulders` and `face.breath` stay the scene's.
 */
export const applyBody = (body: Body, face: Face): void => {
  body.root.updateWorldMatrix(true, true);
  body.root.getWorldQuaternion(man);
  manBack.copy(man).invert();
  euler.set(face.head.pitch, face.head.yaw, face.head.roll, "YXZ");
  turn.setFromEuler(euler);
  // where the head is to stand, read before the neck moves
  turnOnTop(body.head, turn, want);
  const headWant = want.clone();
  part.copy(none).slerp(turn, body.neckShare);
  turnOnTop(body.neck, part, want);
  setWorldTurn(body.neck, want);
  setWorldTurn(body.head, headWant);
};

/**
 * Moves the man's own thing (Sal's cigar) between his head and a hand, for "takes the cigar out".
 * `to` is "L" or "R" (the node `<man>_hold_L` or `_R`) or "head" (back where the head file had it).
 * Into a hand: the thing keeps the place and the turn it has in the room at that moment and from then
 * rides the hold node, so nothing jumps; with `atTheHold` it sits at the hold node's own place and
 * turn instead. Back to the head: it takes its rest place under its first parent, and rides the lip
 * again. While it is in a hand `applyFace` leaves it alone.
 * Returns false when the head has no own thing.
 */
export const moveOwnThing = (body: Body, head: Head, to: "L" | "R" | "head", options: { atTheHold?: boolean } = {}): boolean => {
  const own = head.own;
  if (!own) return false;
  if (to === "head") {
    if (own.heldBy === null) return true;
    own.home.add(own.node);
    own.node.position.set(own.rest[0], own.rest[1], own.rest[2]);
    own.node.quaternion.copy(own.restTurn);
    own.node.scale.copy(own.restSize);
    own.heldBy = null;
    return true;
  }
  const hold = body.holds[to];
  if (options.atTheHold) {
    hold.add(own.node);
    own.node.position.set(0, 0, 0);
    own.node.quaternion.identity();
  } else {
    body.root.updateWorldMatrix(true, true);
    hold.attach(own.node);
  }
  own.heldBy = to;
  return true;
};
