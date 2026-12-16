// F1.44. The built man's drum-the-rail clip is absent. Keep his existing home
// clip and its exact clock. The RIGHT hand only: his cards (left), both
// wrist positions and all the gameplay marks stay put.
import { Euler, Object3D, Quaternion, Vector3 } from "three";
import { firstRowSince } from "../../../faces/acts";
import type { FaceWorld } from "../../../faces/types";
import { marksOf } from "../../sal/puppet/api";
import { TABLE } from "../../table/layout";

export function makeDrum(root: Object3D, k: number) {
  const fingers = [root.getObjectByName("index_1_R"), root.getObjectByName("middle_1_R")];
  const hand = root.getObjectByName("hand_R");
  // Points on the underside of each distal pad in its knuckle's home space,
  // measured on the shipped skins. Test the skin itself on BOTH tiers.
  const pads = [new Vector3(-.007, .073, .025), new Vector3(-.007, .077, .030)];
  const v = new Vector3(), p = new Vector3(), axis = new Vector3();
  const back = new Quaternion(), turn = new Quaternion();
  // A small outward turn puts the middle pad over the leather, not the seam.
  const out = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), .09);
  // Coming home from the swap the hand crosses his money roll. Turn the
  // palm out for the first tap and bank the little finger UP over the roll,
  // about the unchanged wrist. Three whole poses: prepare, tap, release.
  const bank = [
    new Quaternion().setFromEuler(new Euler(0, .30, -.25, "ZYX")),
    new Quaternion().setFromEuler(new Euler(-.05, .50, -.54, "ZYX")),
    new Quaternion().setFromEuler(new Euler(-.12, .25, -.35, "ZYX")),
  ];
  const lay = (joint: Object3D, distance: number) => {
    if (distance === 1) turn.slerp(identity, .58);
    joint.parent!.getWorldQuaternion(back);
    turn.multiply(back).premultiply(back.invert());
    joint.quaternion.premultiply(turn);
  };
  return (world: Readonly<FaceWorld>, tick: number, fromSwap: boolean) => {
    const s = world.men.Donnie;
    if (s.action !== "drum the rail" || tick < s.actionSince || tick >= s.actionUntil ||
        s.counter || s.catchMotion || s.dip || s.showdownLoss || s.carried?.some(c => c.hand === "R") ||
        s.lineId || s.faceLineId || (s.lineUntil > s.actionSince && s.lineSince <= tick) ||
        firstRowSince(world, "Donnie", s.actionSince, tick) !== null) return false;
    const step = (t: number) => Math.floor((t - s.actionSince) / k);
    const now = step(tick);
    let moved = false;
    const taps = marksOf(s, "Donnie").filter(m => m.mark === "knock");
    const palm = fromSwap && taps.length ? bank[now - step(taps[0].tick) + 1] : undefined;
    if (palm && hand?.parent) {
      hand.getWorldPosition(p);
      // A swap cut early can still be at home outside the table. Banking
      // there would put his index finger past the outer edge.
      if (Math.hypot(p.x, p.z) < TABLE.radius) {
        turn.copy(palm);
        lay(hand, 0);
        moved = true;
      }
    }
    for (let i = 0; i < taps.length; i++) {
      // Contact on the held frame containing the sound, one step either
      // side to approach and release. No elapsed-time oscillator to resume.
      const distance = Math.abs(now - step(taps[i].tick));
      if (distance > 1) continue;
      const f = i % 2, joint = fingers[f];
      if (!joint?.parent) continue;
      joint.getWorldPosition(p);
      v.copy(pads[f]).applyMatrix4(joint.matrixWorld).sub(p).applyQuaternion(out);
      const down = p.y - (TABLE.feltY + TABLE.railRise + .00135);
      if (down <= -v.y || down >= v.length()) continue;
      // Flex about the horizontal perpendicular to the pad. Solve anew:
      // even this quiet hand rises and falls several mm with his breathing.
      const angle = Math.asin(down / v.length()) - Math.asin(-v.y / v.length());
      axis.set(v.z, 0, -v.x).normalize();
      turn.setFromAxisAngle(axis, angle).multiply(out);
      lay(joint, distance);
      moved = true;
    }
    return moved;
  };
}

const identity = new Quaternion();
