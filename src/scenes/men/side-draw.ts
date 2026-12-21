import { Object3D, Quaternion, SkinnedMesh, Vector3 } from "three";
import type { World } from "../../core/world";
import { sidePose } from "../table/side-reach";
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

export function makeSideDraw(root: Object3D) {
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
    for (const { mesh, i } of pads) {
      mesh.getVertexPosition(i, v).applyMatrix4(mesh.matrixWorld).sub(right);
      if (v.lengthSq() > tip.lengthSq()) tip.copy(v);
    }
    if (!tip.lengthSq()) return false;

    // Bring the fingers outside the rail before descending. Tip-down puts
    // even the lowest vertex on the paper rather than under the boards.
    const u = p.share, across = u * (2 - u);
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
    solveArm(r.upper, r.fore, r.hand, right, rq);
    return true;
  };
}
