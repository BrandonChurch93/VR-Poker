// Draw-only. The player has offered no movement to the shop by standing
// still. Donnie can lay his hand across the rim from the far side instead.
import { Object3D, Quaternion, SkinnedMesh, Vector3 } from "three";
import type { HandsSlice, Vec3, World } from "../../../core/world";
import { skinPoints } from "../../../hands/grips";
import { toRoom } from "../../../hands/math";
import { HAND, handPoints, shownCurls } from "../../../hands/skeleton";
import type { Place } from "../../men/lineplay";
import { solveArm } from "../../men/reach";
import { TABLE } from "../../table/layout";
import { halfOf, radiusOf } from "../../table/things";

export type GlassLane = "outside" | "reach" | "occupied" | "table" | "glass";
type Slice = { readonly things?: Readonly<World["things"]>; readonly hands?: HandsSlice };
type Ball = { c: Vector3; r: number };
const up = new Vector3(0, 1, 0);
const point = (v: Vec3) => new Vector3().fromArray(v);

// The same wrist, palm, knuckles, tips and watch that the clay hand uses.
// Also check between joints, including the thumb's wrap, not a wrist box.
function player(hands: HandsSlice, rim: Vector3) {
  const groups: { balls: Ball[]; min: Vector3; max: Vector3 }[] = [];
  for (const side of ["left", "right"] as const) {
    const h = hands[side], more = hands.more?.[side];
    if (!h?.tracked || !h.wrist || !h.curl) continue;
    const pose = more?.shown ?? h.wrist;
    if (point(pose.p).distanceToSquared(rim) > .6 ** 2) continue;
    const around = more?.around ?? 0, p = handPoints(side, pose, h.pinch, h.curl, around);
    const min = new Vector3(Infinity, Infinity, Infinity), max = min.clone().negate();
    const balls: Ball[] = [];
    const add = (v: Vec3, r: number) => {
      const c = point(v);
      min.min(c.clone().addScalar(-r));
      max.max(c.clone().addScalar(r));
      balls.push({ c, r });
    };
    add(pose.p, HAND.wristRadius);
    add(toRoom(pose, HAND.palmCollider), HAND.palmRadius);
    for (const tip of p.tips) add(tip, HAND.tipRadius);
    for (const knuckle of p.knuckles) add(knuckle, HAND.knuckleRadius);
    if (side === "left") for (const w of HAND.watchColliders) add(toRoom(pose, w.at), w.r);
    shownCurls(h.pinch, h.curl).forEach((curl, i) => {
      for (const s of skinPoints(side, i, curl, around)) add(toRoom(pose, s.at), s.skin);
    });
    groups.push({ balls, min, max });
  }
  return groups;
}

// Like tableguard, cache only geometry indices. A backwards seek does
// not depend on any previous hand, obstruction, or applied correction.
function patchesOf(root: Object3D) {
  const patches: { mesh: SkinnedMesh; indices: number[] }[] = [];
  root.traverse(o => {
    const mesh = o as SkinnedMesh;
    if (!mesh.isSkinnedMesh) return;
    const right = mesh.skeleton.bones.map(b => /^(hand|forearm|(?:thumb|index|middle|ring|little|pinky)_\d+)_R$/.test(b.name));
    if (!right.some(Boolean)) return;
    const { skinIndex: ix, skinWeight: wt } = mesh.geometry.attributes;
    const indices: number[] = [];
    for (let i = 0; i < ix.count; i++) {
      let j = 0;
      for (let k = 1; k < 4; k++) if (wt.getComponent(i,k) > wt.getComponent(i,j)) j = k;
      if (right[ix.getComponent(i,j)]) indices.push(i);
    }
    if (indices.length) patches.push({ mesh, indices });
  });
  return patches;
}

export function makeGlassLane(root: Object3D) {
  let patches: ReturnType<typeof patchesOf> | undefined;
  const bone = (id: string) => root.getObjectByName(id + "_R");
  const upper = bone("upper_arm"), fore = bone("forearm"), hand = bone("hand"), index = bone("index_3");
  return (world: Slice, p: Place): GlassLane | undefined => {
    const glass = world.things?.list?.find(t => t.id === "glass.Donnie");
    if (!glass || glass.where !== "table" || glass.heldBy || glass.data?.path ||
        !upper || !fore || !hand || !index || !world.hands || !(p.share > 0)) return;
    const rim = point(p.at), groups = player(world.hands, rim);
    if (!groups.length) return;
    const wrist = hand.getWorldPosition(new Vector3()), pad = index.getWorldPosition(new Vector3());
    const span = wrist.distanceTo(pad);
    if (!(span > 0)) return;

    // Check the swept corridor, not just this instant of the stroke. The
    // palm spans the index-to-little knuckle width; keep a narrow feather
    // at its edge. No change for hands clear of the route.
    const back = point(p.along).normalize().multiplyScalar(-span);
    const end = rim.clone().add(back), at = new Vector3(), line = new Vector3();
    let gap = Infinity;
    const segment = (a: Vector3, b: Vector3) => {
      line.subVectors(b, a);
      const d = line.lengthSq();
      for (const { balls } of groups) for (const { c, r } of balls) {
        const t = d ? Math.min(1, Math.max(0, at.subVectors(c, a).dot(line) / d)) : 0;
        gap = Math.min(gap, at.copy(a).addScaledVector(line, t).distanceTo(c) - r);
      }
    };
    segment(rim, end);
    segment(pad, wrist);
    segment(pad, rim);
    segment(wrist, end);
    const ease = (x: number) => x <= 0 ? 0 : x >= 1 ? 1 : x*x*(3-2*x);
    const occupied = ease((.055 - gap) / .025);
    if (!occupied) return;
    patches ??= patchesOf(root);
    if (!patches.length) return;

    // One outside bow in Donnie's seated frame (+X toward his chair,
    // -Z past the drink). Fold the elbow on the way in rather than cutting
    // through the intervening fingers. At full share the pivot is his own
    // posed index, preserving contact even for a different finger length.
    const u = p.share, bow = 4*u*(1-u);
    const swing = new Quaternion().setFromAxisAngle(up, Math.PI/2 * occupied * u);
    // Raise the little-finger edge as it passes the far lip. Finish with
    // the index still planted; the tilt isn't an offset to the target.
    swing.premultiply(new Quaternion().setFromAxisAngle(new Vector3(0,0,1),
      -Math.PI/4 * occupied * ease((u-.42)/.58)));
    const pivot = wrist.clone().sub(pad);
    const goal = wrist.clone().addScaledVector(new Vector3(.087, -.034, -.078 - .051*bow), occupied*bow);
    goal.addScaledVector(pivot.clone().applyQuaternion(swing).sub(pivot), ease((u-.27)/.73));
    const turn = hand.getWorldQuaternion(new Quaternion()).premultiply(swing);
    const saved = [upper.quaternion.clone(), fore.quaternion.clone(), hand.quaternion.clone()];
    const restore = (why: GlassLane) => {
      upper.quaternion.copy(saved[0]); fore.quaternion.copy(saved[1]); hand.quaternion.copy(saved[2]);
      upper.updateMatrixWorld(true);
      return why;
    };

    // No new dip into the table or deeper entry into the original glass
    // contact. A single offer only; a blocked rim cannot always be covered.
    const centre = point(glass.p), radius = radiusOf(glass), half = halfOf(glass);
    const inv = new Quaternion().fromArray(glass.q).invert(), local = new Vector3();
    const inside = () => {
      local.subVectors(at, centre).applyQuaternion(inv);
      return Math.min(half - Math.abs(local.y), radius - Math.hypot(local.x, local.z));
    };
    const under = () => {
      const r = Math.hypot(at.x, at.z);
      return r > TABLE.radius ? 0 : TABLE.feltY + (r > TABLE.feltRadius ? TABLE.railRise : 0) - at.y;
    };
    let tableDepth = 0, glassDepth = 0, lift = 0;
    root.updateMatrixWorld(true);
    for (const { mesh, indices } of patches) for (const i of indices) {
      mesh.getVertexPosition(i, at).applyMatrix4(mesh.matrixWorld);
      tableDepth = Math.max(tableDepth, under());
      glassDepth = Math.max(glassDepth, inside());
      // Predict room for the rigid portion of the hand, not another IK
      // attempt. The actual bent sleeve and blended skin are checked below.
      at.sub(wrist).applyQuaternion(swing).add(goal);
      if (inside() > 0) lift = Math.max(lift, half - local.y);
    }
    goal.y += Math.min(.025*bow, lift);
    const miss = solveArm(upper, fore, hand, goal, turn);
    if (!(miss < 1e-5) || (u === 1 && index.getWorldPosition(at).distanceTo(rim) >= .003)) return restore("reach");
    root.updateMatrixWorld(true);
    for (const { mesh, indices } of patches) for (const i of indices) {
      mesh.getVertexPosition(i, at).applyMatrix4(mesh.matrixWorld);
      if (under() > tableDepth + 1e-6) return restore("table");
      if (inside() > glassDepth + 1e-6) return restore("glass");
      for (const { balls, min, max } of groups) {
        if (at.x < min.x || at.y < min.y || at.z < min.z || at.x > max.x || at.y > max.y || at.z > max.z) continue;
        for (const b of balls) if (at.distanceToSquared(b.c) < b.r*b.r) return restore("occupied");
      }
    }
    return "outside";
  };
}
