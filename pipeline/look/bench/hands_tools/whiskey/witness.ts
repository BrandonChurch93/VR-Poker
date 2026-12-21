import assert from "node:assert/strict";
import { Vector3 as V } from "three";
import type { Pose, Vec3 } from "../../../../../src/core/world";
import { qAxis, qMul, toLocal } from "../../../../../src/hands/math";
import { rad, signedTriangle } from "./wall";
import type { Hand } from "./skin";
import { guard, type Sample } from "./fit";

export function transform(h: Hand, degrees: number, axial: number): Pose {
  const q = qMul(h.base.thingInHand.q,qAxis([0,1,0],h.sign*degrees*rad));
  return { p:[h.sign*axial,-.064,-.082], q };
}

// Unfold for a direct geometry audit: use the production quaternion,
// not the angle projection or folded wall, and scan all triangles.
export function witnesses(hands: Hand[], s: Sample, proposed: boolean) {
  const cells = hands.map((h,n) => {
    const { k, xyz } = s.frames[n];
    const rows = s.all[n];
    const worst = rows[0];
    const wall = rows.find(r => r.key.startsWith("skin-wall"))!;
    const link = rows.find(r => r.key.startsWith("link-wall"))!;
    const finger = rows.filter(r => r.key.startsWith("opposition"));
    const points = [...new Set([worst,wall,link,...finger])];
    assert(finger.length === 4 && wall && link);
    let closest = Infinity, controlling = {};
    const hits = points.map(r => {
      const i = r.i, j = i*3;
      const world: Vec3 = [xyz[j]*.001,xyz[j+1]*.001,xyz[j+2]*.001];
      const radius = h.radius[i];
      let value = Infinity, maxSigned = -Infinity, hit = {};
      for (let turn=0; turn<4; turn++) for (const axial of [3,73]) {
        const pose = transform(h,k[0]+90*turn,axial*.001);
        pose.p[1] += k[1]*.001;
        pose.p[2] += k[2]*.001;
        const p = new V(...toLocal(pose,world)).multiplyScalar(1000);
        const a = rad*(k[0]+90*turn), c = Math.cos(a), d = Math.sin(a);
        const y = xyz[j+1]+64-k[1], z = xyz[j+2]+82-k[2];
        assert(p.distanceTo(new V(-h.sign*(c*y+d*z),h.sign*xyz[j]-axial,c*z-d*y)) < 1e-8);
        const { distance, face } = signedTriangle(h.wall,p);
        const signed = distance-radius;
        if (r.key.includes("-wall")) assert(signed+4 >= r.gap-.0003);
        if (r.key.startsWith("opposition")) {
          assert(p.y >= -132 && p.y <= 38);
          if (proposed && s.min >= guard) assert(signed < 0);
        }
        if (proposed && s.min >= guard) assert(signed >= -4);
        maxSigned = Math.max(maxSigned,signed);
        if (signed < value) {
          value = signed;
          hit = {turn,axial,face,p:p.toArray(),signed};
        }
      }
      const record = { key:r.key, margin:r.gap, vertex:h.index[i], link:radius ? i-h.count : undefined,
        radius, ...hit, minSigned:value, maxSigned };
      if (value < closest) { closest = value; controlling = record; }
      return record;
    });
    return {side:h.side,tier:h.tier,limiting:hits[0],controlling,
      gaps:Object.fromEntries(rows.map(r => [r.key,r.gap]))};
  });
  return { k:s.k, margin:s.min, cells };
}
