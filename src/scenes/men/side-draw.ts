import { Object3D, Quaternion, SkinnedMesh, Vector3 } from "three";
import type { World } from "../../core/world";
import { sidePose } from "../table/side-reach";
import { fanCardPose } from "../table/cards";
import { kindOf } from "../table/kinds";
import { fanHoldOf } from "./holds";
import { solveArm } from "./reach";

// Read the actual posed distal skin, not the origin of the last phalanx.
// Cache only topology: both a seek and a new tier measure their own pose.
function fingertips(root: Object3D) {
  const pads: { mesh: SkinnedMesh; i: number }[] = [];
  root.traverseVisible(mesh => {
    if (!(mesh instanceof SkinnedMesh)) return;
    const { skinIndex, skinWeight } = mesh.geometry.attributes;
    for (let i = 0; i < skinIndex.count; i++) {
      let j = 0;
      for (let k = 1; k < 4; k++)
        if (skinWeight.getComponent(i, k) > skinWeight.getComponent(i, j)) j = k;
      const bone = mesh.skeleton.bones[skinIndex.getComponent(i, j)];
      if (/^(thumb|index|middle|ring|little|pinky)_3_R$/.test(bone?.name ?? "")) pads.push({ mesh, i });
    }
  });
  return pads;
}

export function makeSideDraw(root: Object3D, hold: Object3D) {
  const trunk = root.getObjectByName("spine_1");
  const limb = (side: string) => ({
    upper: root.getObjectByName("upper_arm_" + side),
    fore: root.getObjectByName("forearm_" + side),
    hand: root.getObjectByName("hand_" + side),
  });
  const l = limb("L"), r = limb("R");
  let pads: ReturnType<typeof fingertips> | undefined;
  const down = new Vector3(0, -1, 0);
  return (world: Readonly<World>, tick: number) => {
    const p = sidePose(world, tick);
    if (!p || !trunk?.parent || !l.hand || !l.upper || !l.fore || !r.hand || !r.upper || !r.fore) return false;
    root.updateMatrixWorld(true);
    pads ??= fingertips(root);
    const left = l.hand.getWorldPosition(new Vector3()), lq = l.hand.getWorldQuaternion(new Quaternion());
    const right = r.hand.getWorldPosition(new Vector3()), rq = r.hand.getWorldQuaternion(new Quaternion());
    const v = new Vector3(), tip = new Vector3();
    const offsets = p.knock?.row ? [] as Vector3[] : undefined;
    for (const { mesh, i } of pads) {
      mesh.getVertexPosition(i, v).applyMatrix4(mesh.matrixWorld).sub(right);
      offsets?.push(v.clone());
      if (v.lengthSq() > tip.lengthSq()) tip.copy(v);
    }
    if (!tip.lengthSq()) return false;

    // Bring the fingers outside the rail before descending. Tip-down puts
    // even the lowest vertex on the paper rather than under the boards.
    const u = p.knock ? 1 : p.share, across = u * (2 - u);
    const home = p.knock && right.clone(), turnHome = p.knock && rq.clone();
    right.x += (p.at[0] - right.x) * across;
    right.z += (p.at[2] - right.z) * across;
    right.y += (p.at[1] + tip.length() - right.y) * u * u;
    const swing = new Quaternion().setFromUnitVectors(tip.normalize(), down);
    rq.premultiply(new Quaternion().slerp(swing, across));
    const pivot = p.move(trunk.getWorldPosition(v).toArray());
    const turn = trunk.getWorldQuaternion(new Quaternion());
    trunk.quaternion.copy(trunk.parent.getWorldQuaternion(new Quaternion()).invert())
      .multiply(new Quaternion(...p.q)).multiply(turn);
    trunk.position.copy(trunk.parent.worldToLocal(v.fromArray(pivot)));
    trunk.updateMatrixWorld(true);
    solveArm(l.upper, l.fore, l.hand, left, lq);
    if (p.knock && home && turnHome) {
      // Keep the ask's left hand, face and body performance. Once the ten
      // leaves, tap the near card with the same tip. In a laid row the
      // neighbour overlaps the centre, so knock on the exposed short end.
      const fan = fanHoldOf("Vince", {
        p: hold.getWorldPosition(v).toArray(), q: hold.getWorldQuaternion(new Quaternion()).toArray(),
      });
      const shoulder = r.upper.getWorldPosition(v);
      const ends = [0, 4].map(i => new Vector3(...fanCardPose(fan, i, 5).p));
      const card = p.knock.row ? new Vector3(...p.knock.row).add(new Vector3(-.028, 0, .019)) :
        ends[0].distanceTo(shoulder) < ends[1].distanceTo(shoulder) ? ends[0] : ends[1];
      const aim = card.clone().sub(shoulder).normalize();
      const tap = new Quaternion().setFromUnitVectors(down, aim).multiply(rq);
      const offset = aim.multiplyScalar(right.y - p.at[1]);
      if (offsets) {
        // The longest finger is lowest for a vertical pickup, but not when
        // the wrist turns across the felt. Seat the supporting pad, not the
        // farthest vertex, on the same point of the card's upper surface.
        const turnPad = tap.clone().multiply(turnHome.clone().invert());
        offset.y = Infinity;
        for (const local of offsets) {
          v.copy(local).applyQuaternion(turnPad);
          if (v.y < offset.y) offset.copy(v);
        }
        card.y += kindOf("card").size[1] / 2;
      }
      right.lerp(card.sub(offset), p.knock.out).lerp(home, p.knock.back);
      rq.slerp(tap, p.knock.out).slerp(turnHome, p.knock.back);
    }
    solveArm(r.upper, r.fore, r.hand, right, rq);
    if (p.knock?.row) {
      // While turning in and out another pad can become the support.
      // Check the solved skin too, so that chord never dips into the felt.
      let low = Infinity;
      for (const { mesh, i } of pads) {
        mesh.getVertexPosition(i, v).applyMatrix4(mesh.matrixWorld);
        low = Math.min(low, v.y);
      }
      const lift = p.knock.row[1] + kindOf("card").size[1] / 2 - low;
      if (lift > 0) {
        right.y += lift;
        solveArm(r.upper, r.fore, r.hand, right, rq);
      }
    }
    return true;
  };
}
