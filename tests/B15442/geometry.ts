// Fixed seated clay only. Working units: mm in the wrist frame.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Box3, BufferGeometry, DoubleSide, Float32BufferAttribute, Quaternion, Ray, Triangle, Vector3 as V, type Object3D } from "three";
import { MeshBVH } from "three-mesh-bvh";
import { loadClay, type Group } from "../../pipeline/look/bench/hands_tools/hold_fit";
import { poseClayHand, CLAY_FINGERS } from "../../src/hands/clay-pose";
import { HAND, THUMB_SIDE, thumbChain, fingerChain, thumbJointAngles } from "../../src/hands/skeleton";
import { readGlb } from "../../src/faces/glb";
import type { FiveFingers, HandSide } from "../../src/core/world";

export const rad = Math.PI / 180;
export const stock: FiveFingers = [.1235, .2185, .2375, .2185, .19475];
export const units = [.06, .06, .06, .06, .15, .20, .26];
export const zero = () => units.map(() => 0);
export const axis = new V(-1, 0, 0), up = new V(0, 1, 0);
type Tier = "rough" | "film";
export type Point = { i: number; group: Group; p: V; jac: (V | undefined)[] };
export type Field = { s: number; n: V };
const turn = (v: V, x: number) => v.applyAxisAngle(axis, x);
export const thumbBase = thumbJointAngles(stock[0], 1);

export function surface(tier: Tier) {
  const file = readFileSync("public/models/table/table_props." + tier + ".glb");
  const part = readGlb(new Uint8Array(file)).parts.get("table.thing.whiskey-bottle")!;
  const positions: number[] = [], faces: Triangle[] = [], box = new Box3();
  let outer = 0;
  for (const g of part.primitives) {
    const at = (i: number) => new V().fromArray(g.positions, 3 * g.indices[i]!);
    for (let j = 0; j < g.indices.length; j += 3) {
      const f = new Triangle(at(j), at(j+1), at(j+2));
      assert(f.getArea() > 0);
      faces.push(f);
      for (const v of [f.a,f.b,f.c]) {
        positions.push(v.x,v.y,v.z);
        outer = Math.max(outer, 1000 * Math.hypot(v.x, v.z));
        box.expandByPoint(v);
      }
    }
  }
  // Preserve the native Float32 metre coordinates and original triangle order.
  const geometry = new BufferGeometry().setAttribute("position", new Float32BufferAttribute(positions, 3));
  const bvh = new MeshBVH(geometry, { indirect: true });
  const ray = new Ray(new V(), new V(1, Math.SQRT2, Math.sqrt(3)).normalize());
  const hit = { point: new V(), distance: 0, faceIndex: -1 };
  const p = new V();
  function query(mm: V) {
    p.copy(mm).multiplyScalar(.001);
    const near = bvh.closestPointToPoint(p, hit);
    assert(near);
    ray.origin.copy(p);
    const sign = box.containsPoint(p) && bvh.raycast(ray, DoubleSide).length % 2 ? -1 : 1;
    return { s: sign * 1000 * near.distance, n: p.clone().sub(near.point).normalize().multiplyScalar(sign) };
  }
  // Independently exhaust the original triangles and wind for recorded witnesses.
  function witness(mm: V, signed: number) {
    const pt = mm.clone().multiplyScalar(.001), a = new V(), b = new V(), c = new V(), near = new V(), tmp = new V();
    let sum = 0, best = Infinity, face = -1;
    faces.forEach((f, j) => {
      const d = f.closestPointToPoint(pt, tmp).distanceTo(pt);
      if (d < best) { face = j; best = d; near.copy(tmp); }
      a.subVectors(f.a,pt).normalize(); b.subVectors(f.b,pt).normalize(); c.subVectors(f.c,pt).normalize();
      sum += 2 * Math.atan2(a.dot(tmp.crossVectors(b,c)), 1 + a.dot(b) + b.dot(c) + c.dot(a));
    });
    const winding = Math.abs(sum / (4 * Math.PI));
    assert(Math.abs(winding - Math.round(winding)) < 1e-5);
    const s = (winding > .5 ? -1000 : 1000) * best;
    assert(Math.abs(signed - s) < 1e-6, "BVH/sign disagreement");
    return { face, signedMm: s, vertexMm: mm.toArray(), nearestMm: near.multiplyScalar(1000).toArray() };
  }
  return { query, witness, outer };
}

// Wrist-axis rotations: adduction is zero over the allowed finger domain.
// Derivative of the smoothstep index redistribution at the stock curl.
const u = (stock[1] - .15) / .3;
const indexTerm = u*u*(3 - 2*u) + stock[1] * 6*u*(1-u)/.3;
function velocity(f: number, j: number, q: V, pivots: V[][], jac: Point["jac"], w: number) {
  for (let a = 0; a <= j; a++) {
    const col = f ? f - 1 : 4 + a;
    const rate = f ? HAND.bend[a]! + (f === 1 ? indexTerm * HAND.indexPinchBendDelta[a]! : 0) : 1;
    (jac[col] ??= new V()).addScaledVector(axis.clone().cross(q.clone().sub(pivots[f]![a]!)), w * rate * units[col]!);
  }
}

export async function hand(side: HandSide, tier: Tier, wall: ReturnType<typeof surface>) {
  const { rig, mesh, index, group } = await loadClay(side, tier);
  const centre = new V(THUMB_SIDE(side) * 73, -64, -82);
  const rot = new Quaternion().setFromAxisAngle(new V(0,0,1), -THUMB_SIDE(side) * Math.PI/2);
  const baseThumb = thumbChain(side, stock[0], 1).map(p => new V(...p).multiplyScalar(1000));
  const seat = baseThumb[3]!.clone().sub(centre).applyQuaternion(rot.clone().invert());
  const k = 46 / Math.hypot(seat.x, seat.z);
  seat.set(seat.x * k, Math.max(-140,Math.min(140,seat.y)), seat.z * k).applyQuaternion(rot).add(centre);
  const chains = ["thumb", ...CLAY_FINGERS].map((name,f) =>
    (f ? ["phalanx-proximal","phalanx-intermediate","phalanx-distal","tip"]
       : ["metacarpal","phalanx-proximal","phalanx-distal","tip"]).map(s => rig.bones[name + "-" + s]!));
  const sk = mesh.skeleton, pos = mesh.geometry.getAttribute("position");
  const si = mesh.geometry.getAttribute("skinIndex"), sw = mesh.geometry.getAttribute("skinWeight");
  const ancestry = sk.bones.map(b => {
    for (let node: Object3D | null = b; node; node = node.parent)
      for (let f = 0; f < chains.length; f++) {
        const j = chains[f]!.findIndex(x => x === node);
        if (j >= 0) return { f, j: Math.min(j,2) };
      }
  });
  function pose(x: number[], derivatives: boolean) {
    const delta = x.map((v,i) => v*units[i]!);
    const curls = stock.map((v,i) => i ? v + delta[i-1]! : v) as FiveFingers;
    poseClayHand(rig, side, { p:[0,0,0], q:[0,0,0,1] }, 0, curls, 1);
    // In-memory diagnostic rig only. Equivalent to additive world -X angles
    // because MCP-Y and IP-Y are zero; never translate a joint or vertex.
    const thumb = baseThumb.map(p => p.clone());
    for (let j = 0; j < 3; j++) {
      const angle = delta[4+j]!;
      if (!angle) continue;
      const bone = chains[0]![j]!, parent = bone.parent!.getWorldQuaternion(new Quaternion());
      const q = bone.getWorldQuaternion(new Quaternion()).premultiply(new Quaternion().setFromAxisAngle(axis,angle));
      bone.quaternion.copy(parent.invert().multiply(q));
      bone.updateMatrixWorld(true);
      for (let l = j+1; l < 4; l++) turn(thumb[l]!.sub(thumb[j]!), angle).add(thumb[j]!);
    }
    rig.root.updateMatrixWorld(true);
    sk.update();
    const pivots = chains.map(c => c.map(b => b.getWorldPosition(new V()).multiplyScalar(1000)));
    const bones = [thumb,...[1,2,3,4].map(f => fingerChain(side,f,curls[f]!).map(p => new V(...p).multiplyScalar(1000)))];
    const boneError = Math.max(...bones.flatMap((chain,f) => chain.map((v,i) => v.distanceTo(pivots[f]![i]!))));
    assert(boneError < .01, "rig/skeleton discrepancy: " + boneError);
    let residual = 0;
    const points: Point[] = index.map((i,h) => {
      const p = mesh.getVertexPosition(i,new V()).applyMatrix4(mesh.matrixWorld).multiplyScalar(1000);
      const jac: Point["jac"] = [];
      if (derivatives) {
        const bind = new V().fromBufferAttribute(pos,i).applyMatrix4(mesh.bindMatrix);
        const rebuilt = new V();
        for (let a = 0; a < 4; a++) {
          const w = sw.getComponent(i,a);
          if (!w) continue;
          const b = si.getComponent(i,a);
          const q = bind.clone().applyMatrix4(sk.boneInverses[b]!).applyMatrix4(sk.bones[b]!.matrixWorld).multiplyScalar(1000);
          rebuilt.addScaledVector(q,w);
          const joint = ancestry[b];
          if (joint) velocity(joint.f,joint.j,q,pivots,jac,w);
        }
        residual = Math.max(residual, p.distanceTo(rebuilt));
      }
      return { i, group:group[h]!, p, jac };
    });
    assert(residual < .001, "weighted source mismatch");
    const spheres: (Point & { radius: number })[] = [];
    const labels: Group[] = ["thumb pad","index","middle","ring","little"];
    for (let f=0; f<5; f++) for (let j=0; j<3; j++) {
      const start = j ? 0 : f ? 1 : 2;
      for (let a=start; a<=4; a++) {
        const v = bones[f]![j]!.clone().lerp(bones[f]![j+1]!,a/4);
        const radius = j===2 && a===4 ? 9.5 : f===0 && j===0 ? 13 : [11,11.3,11.6,10.9,9.5][f]!;
        const jac: Point["jac"] = [];
        if (derivatives) velocity(f,j,v,bones,jac,1);
        spheres.push({ p:v, group:labels[f]!, i:spheres.length, jac, radius });
      }
    }
    return { points, spheres, boneError, thumb:thumb[3]!, curls, delta };
  }
  return { side, tier, wall, centre, rot, seat, pose, stockPose:pose(zero(),true) };
}
export type Hand = Awaited<ReturnType<typeof hand>>;
export type Pose = Hand["stockPose"];
