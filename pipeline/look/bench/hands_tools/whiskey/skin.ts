import assert from "node:assert/strict";
import { Vector3 as V, type Object3D } from "three";
import { loadClay, type Group } from "../hold_fit";
import type { HandSide, FiveFingers } from "../../../../../src/core/world";
import { CLAY_FINGERS, poseClayHand } from "../../../../../src/hands/clay-pose";
import { gripFor, skinPoints } from "../../../../../src/hands/grips";
import { fingerChain, shownCurls, THUMB_SIDE, thumbChain } from "../../../../../src/hands/skeleton";
import type { WhiskeyKnot } from "../../../../../src/hands/whiskey-contact";
import type { ThingShape } from "../../../../../src/hands/port";
import type { Tier, Wall } from "./wall";

export const bottle: ThingShape = {
  id:"whiskey_bottle", kind:"whiskey_bottle", radius:.046, halfHeight:.14, flat:false,
  p:[0,0,0], q:[0,0,0,1], where:"table",
};
const digits: Group[] = ["thumb pad","index","middle","ring","little"];
export const stock = (deg: number): WhiskeyKnot => [deg,0,0,...gripFor("left",bottle).curl];
export type Hand = Awaited<ReturnType<typeof loadHand>>;
export type Frame = { k: WhiskeyKnot; xyz: Float64Array };

export async function loadHand(side: HandSide, tier: Tier, wall: Wall) {
  const { rig, mesh, index, group } = await loadClay(side,tier);
  const sign = THUMB_SIDE(side), base = gripFor(side,bottle);
  const seat = new V(...base.thumbSeat).multiplyScalar(1000);
  assert(base.around === 1 && base.pinch === 0 && index.length > 6000);
  assert(new V(...base.thingInHand.p).multiplyScalar(1000).distanceTo(new V(sign*73,-64,-82)) < 1e-6);
  assert.deepEqual(base.curl, stock(0).slice(3));
  const groups = group.map(g => digits.indexOf(g) >= 0 ? digits.indexOf(g) : g === "palm" ? 6 : 5);
  const radius = new Array<number>(index.length).fill(0);
  const count = index.length;
  const links = (curl: FiveFingers) => curl.flatMap((c,f) =>
    skinPoints(side,f,c,1).map(p => ({ f, p })));
  const start = links(base.curl);
  for (const {f,p} of start) { groups.push(f); radius.push(p.skin*1000); }
  const tip = count + start.findIndex(({f,p}) => f === 0 && p.tip);
  assert(tip >= count && radius[tip] === 9.5);
  const chains = ["thumb",...CLAY_FINGERS].map((name,f) =>
    (f ? ["phalanx-proximal","phalanx-intermediate","phalanx-distal","tip"] :
      ["metacarpal","phalanx-proximal","phalanx-distal","tip"]).map(j => rig.bones[name+"-"+j]));
  const point = new V();

  // For finite differences only the vertices of the current active set are
  // needed. Every nonlinear evaluation and every certificate uses all points.
  function pose(k: WhiskeyKnot, picks?: Set<number>): Frame {
    const curl = k.slice(3) as FiveFingers;
    assert.deepEqual(shownCurls(0,curl),curl);
    poseClayHand(rig,side,{p:[0,0,0],q:[0,0,0,1]},0,curl,1);
    rig.root.updateMatrixWorld(true);
    mesh.skeleton.update();
    const bones = [thumbChain(side,curl[0],1), ...[1,2,3,4].map(i => fingerChain(side,i,curl[i]))];
    for (const [f,chain] of chains.entries()) for (const [j,b] of chain.entries()) {
      const error = b.getWorldPosition(point).distanceTo(new V(...bones[f][j])) * 1000;
      assert(error < .01, "bone divergence: "+error);
    }
    const xyz = new Float64Array(groups.length*3);
    const read = (i: number) => {
      mesh.getVertexPosition(index[i],point).applyMatrix4(mesh.matrixWorld).multiplyScalar(1000);
      assert(Number.isFinite(point.x + point.y + point.z));
      point.toArray(xyz,3*i);
    };
    if (picks) { for (const i of picks) if (i < count) read(i); }
    else for (let i=0; i<count; i++) read(i);
    links(curl).forEach(({p},j) => {
      assert(p.at.every(Number.isFinite));
      xyz.set(p.at.map(v => v*1000),3*(count+j));
    });
    return { k, xyz };
  }

  const rest = pose(stock(0));
  // Bound the length whose rotations contribute to a skinned point: links
  // from the first pivot to the owning bone plus its actual bind offset.
  // All variable turns here are around wrist -X. There is no adduction.
  const pos = mesh.geometry.getAttribute("position");
  const si = mesh.geometry.getAttribute("skinIndex"), sw = mesh.geometry.getAttribute("skinWeight");
  const sk = mesh.skeleton;
  const roots = chains.map(chain => chain.map(b => b.getWorldPosition(new V()).multiplyScalar(1000)));
  const ancestor = sk.bones.map(b => {
    for (let node: Object3D | null = b; node; node = node.parent)
      for (let f=0; f<5; f++) {
        const j = chains[f].findIndex(x => x === node);
        if (j >= 0) return { f, j };
      }
    return null;
  });
  const length = new Float64Array(groups.length);
  for (let i=0; i<count; i++) {
    const v = index[i], bind = new V().fromBufferAttribute(pos,v).applyMatrix4(mesh.bindMatrix);
    const rebuilt = new V();
    for (let j=0; j<4; j++) {
      const weight = sw.getComponent(v,j);
      if (!weight) continue;
      assert(weight > 0);
      const b = si.getComponent(v,j);
      const q = bind.clone().applyMatrix4(sk.boneInverses[b]).applyMatrix4(sk.bones[b].matrixWorld).multiplyScalar(1000);
      rebuilt.addScaledVector(q,weight);
      const joint = ancestor[b];
      if (!joint) continue;
      const r = roots[joint.f];
      let l = r[joint.j].distanceTo(q);
      for (let a=1; a<=joint.j; a++) l += r[a-1].distanceTo(r[a]);
      length[i] += weight*l;
    }
    assert(rebuilt.distanceTo(point.fromArray(rest.xyz,3*i)) < .001);
  }
  length.fill(81,count); // longest skeletal chain is the 79.5 mm thumb
  // The alternate (free) thumb in shownCurls must not meet the index
  // during a seated interpolation. Its gap is checked by interval.ts.
  return { side, tier, sign, base, seat, groups, radius, index, count, tip, wall, length, pose, rest };
}
