import { Vector3, type Object3D } from "three";
import type { ManState } from "../../core/world";
import type { Head } from "../../faces/head";
import { arm } from "./lineplay";
import { pickStroke } from "./toothpick";

// Use the very same pick and the same right-index solver as the guard.
// Its origin is the inner end. The grip is 57 mm down the posed axis,
// 10 mm in from the free end, in the node parent's space on both tiers.
export function makePickPlay(root: Object3D, head: Head | null, k: number) {
  const own = head?.own, R = arm(root, "R"), finger = root.getObjectByName("index_3_R");
  const grip = new Vector3(0.03892, -0.02325, 0.03455), at = new Vector3();
  return (s: Readonly<ManState>, tick: number, free: boolean) => {
    if (!own) return false;
    const p = s.replacingPick;
    own.node.visible = !p || !!p.seated;
    if (!p || !free || !R || !finger) return false;
    const g = pickStroke(s, tick, k);
    if (!g || g.share <= 0) return false;
    own.home.localToWorld(at.copy(own.node.position).add(grip));
    R({ at: [at.x, at.y, at.z], along: [-0.38, 0.9, -0.45], share: g.share, lift: 0.048 });
    // While travelling up it rides his finger. At the mouth the face's
    // position takes over and the finger alone makes the return trip.
    if (!p.seated) {
      own.node.position.copy(own.home.worldToLocal(finger.getWorldPosition(at))).sub(grip);
      own.node.visible = true;
    }
    return true;
  };
}
