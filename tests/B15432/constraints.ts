// Static constraint witnesses, not a pose search. Exactly one stock pose per GLB.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Box3, Quaternion, Triangle, Vector3 as V, type Object3D } from "three";
import { loadClay, type Clay } from "../../pipeline/look/bench/hands_tools/hold_fit";
import { readGlb } from "../../src/faces/glb";
import { poseClayHand } from "../../src/hands/clay-pose";
import { THUMB_SIDE, thumbChain } from "../../src/hands/skeleton";
import type { FiveFingers } from "../../src/core/world";

// B15223 measured settled pose. Do not invoke the acquisition or grip fitter.
const curls: FiveFingers = [.1235, .2185, .2375, .2185, .19475];
const deg = 180 / Math.PI, fixed = (v: number) => +v.toFixed(6);
const axis = new V(-1, 0, 0), up = new V(0, 1, 0);
const oblique = 2 * Math.atan2(.0637673, .7042256);
const emit = (o: object) => console.log(JSON.stringify(o));

function surface(tier: "rough" | "film") {
  const file = readFileSync("public/models/table/table_props." + tier + ".glb");
  const part = readGlb(new Uint8Array(file)).parts.get("table.thing.whiskey-bottle")!;
  const faces: Triangle[] = [], bounds = new Box3();
  for (const g of part.primitives) {
    const at = (k: number) => new V().fromArray(g.positions, 3 * g.indices[k]!);
    for (let i = 0; i < g.indices.length; i += 3) {
      const f = new Triangle(at(i), at(i + 1), at(i + 2));
      assert(f.getArea() > 0);
      faces.push(f);
      bounds.expandByPoint(f.a).expandByPoint(f.b).expandByPoint(f.c);
    }
  }
  const a = new V(), b = new V(), c = new V(), tmp = new V();
  // Generalised winding and closest point on the actual tier's rounded square.
  return (p: V) => {
    if (!bounds.containsPoint(p)) return;
    let sum = 0, d2 = Infinity;
    const near = new V();
    for (const f of faces) {
      const r = f.closestPointToPoint(p, tmp).distanceToSquared(p);
      if (r < d2) { near.copy(tmp); d2 = r; }
      a.subVectors(f.a, p).normalize();
      b.subVectors(f.b, p).normalize();
      c.subVectors(f.c, p).normalize();
      sum += 2 * Math.atan2(a.dot(tmp.crossVectors(b, c)), 1 + a.dot(b) + b.dot(c) + c.dot(a));
    }
    const winding = Math.abs(sum / (4 * Math.PI));
    assert(Number.isFinite(winding) && Math.abs(winding - Math.round(winding)) < 1e-5);
    if (winding < .5) return;
    return { depth: 1000 * Math.sqrt(d2), outward: near.sub(p).normalize() };
  };
}

function constraints({ side, rig, mesh, index, group }: Clay, tier: string, wall: ReturnType<typeof surface>) {
  const t = THUMB_SIDE(side), centre = new V(t * .073, -.064, -.082);
  const rotation = new Quaternion().setFromAxisAngle(new V(0, 0, 1), -t * Math.PI / 2);
  poseClayHand(rig, side, { p: [0, 0, 0], q: [0, 0, 0, 1] }, 0, curls, 1);
  rig.root.updateMatrixWorld(true);
  mesh.skeleton.update();
  const chain = ["thumb-metacarpal", "thumb-phalanx-proximal", "thumb-phalanx-distal", "thumb-tip"]
    .map(name => rig.bones[name]!);
  const pivots = chain.map(b => b.getWorldPosition(new V()));
  const tip = pivots[3]!;
  const skeletonTip = new V(...thumbChain(side, curls[0], 1)[3]!);
  const seat = skeletonTip.clone().sub(centre).applyQuaternion(rotation.clone().invert());
  const scale = .046 / Math.hypot(seat.x, seat.z);
  seat.set(seat.x * scale, Math.min(.14, Math.max(-.14, seat.y)), seat.z * scale).applyQuaternion(rotation).add(centre);

  // At full opposition MCP-Y = IP-Y = 0. Only CMC-Y can change tip x.
  // For three parallel wrist -X axes, tip velocities in yz give a 2x3 matrix.
  // Its row cross-product is the only tip-preserving direction up to scale.
  const cols = pivots.slice(0, 3).map(p => axis.clone().cross(tip.clone().sub(p)));
  const row = (k: "y" | "z") => new V().fromArray(cols.map(v => v[k]));
  const n = row("y").cross(row("z"));
  assert(Math.abs(n.x) > 1e-12);
  n.divideScalar(n.x);
  const rate = n.toArray(); // per radian CMC-X, no pose change
  const tipResidual = cols.reduce((v, col, j) => v.addScaledVector(col, rate[j]!), new V());
  assert(tipResidual.length() < 1e-10);
  // If CMC-Y stays stock and MCP/IP rotate freely about wrist -X, the
  // projected MCP must still be within the sum of the last two projected
  // links of the fixed tip. This is necessary even without joint stops.
  const yz = (a: number, b: number) => pivots[b]!.clone().sub(pivots[a]!).setX(0);
  const r = yz(0, 1), g = yz(0, 3), reach = yz(1, 2).length() + yz(2, 3).length();
  const centreAngle = Math.atan2(g.y * r.z - g.z * r.y, g.dot(r));
  const halfAngle = Math.acos((g.lengthSq() + r.lengthSq() - reach ** 2) / (2 * g.length() * r.length()));
  const interval = [deg * (centreAngle - halfAngle), deg * (centreAngle + halfAngle)];
  assert(interval[0]! <= 0 && interval[1]! >= 0);
  const si = mesh.geometry.getAttribute("skinIndex"), sw = mesh.geometry.getAttribute("skinWeight");
  const pos = mesh.geometry.getAttribute("position"), sk = mesh.skeleton;
  function depthOf(o: Object3D | null): number {
    for (let parent = o; parent; parent = parent.parent) {
      const j = chain.findIndex(b => b === parent);
      if (j >= 0) return Math.min(j, 2);
    }
    return -1;
  }
  const boneDepth = sk.bones.map(depthOf);
  let seatMm = Infinity, seatSpeed = 0, residual = 0;
  const samples = index.map((i, k) => {
    const p = mesh.getVertexPosition(i, new V()).applyMatrix4(mesh.matrixWorld);
    const bind = new V().fromBufferAttribute(pos, i).applyMatrix4(mesh.bindMatrix);
    const sum = new V(), velocity = new V();
    let distal = false, base = false, arm = 0;
    for (let h = 0; h < 4; h++) {
      const w = sw.getComponent(i, h);
      if (!w) continue;
      const b = si.getComponent(i, h), depth = boneDepth[b]!;
      const q = bind.clone().applyMatrix4(sk.boneInverses[b]!).applyMatrix4(sk.bones[b]!.matrixWorld);
      sum.addScaledVector(q, w);
      if (depth < 0) continue;
      if (depth > 0) distal = true;
      else { base = true; arm += w * q.distanceTo(pivots[0]!) * 1000; }
      for (let j = 0; j <= depth; j++)
        velocity.addScaledVector(axis.clone().cross(q.clone().sub(pivots[j]!)), w * rate[j]!);
    }
    residual = Math.max(residual, p.distanceTo(sum) * 1000);
    const label = group[k]!;
    if (label === "thumb pad" && seat.distanceTo(p) * 1000 < seatMm) {
      seatMm = seat.distanceTo(p) * 1000;
      seatSpeed = 1000 * velocity.length() / deg;
    }
    return { i, p, label, distal, base, arm, velocity };
  });
  emit({ side, tier, points: index.length, fixedTipRates: rate.map(fixed),
    cmcXNecessaryDeg: interval.map(fixed),
    tipDeltaMm: fixed(tip.distanceTo(skeletonTip) * 1000), skinResidualMm: fixed(residual),
    seatMm: fixed(seatMm), nearestSeatVertexSpeedMmPerDeg: fixed(seatSpeed) });
  assert(residual < .001 && Number.isFinite(seatMm));

  // Witnesses only. The zero-weight cases are exact for arbitrary thumb turns.
  // Signed slopes describe ONE tangent at today's pose, not a finite rotation bound.
  for (const spin of [0, -t * oblique, t * oblique, t * Math.PI / 8, -t * Math.PI / 8]) {
    const undo = rotation.clone().multiply(new Quaternion().setFromAxisAngle(up, spin)).invert();
    const bins = ["noThumb", "cmcOnly", "distalRoot", "pad", "other"] as const;
    const worst = bins.map(() => ({ depth: 0, i: -1, group: "-", slope: 0, red: 0 }));
    let minTurn = 0, witness = -1, lo = -Infinity, hi = Infinity;
    for (const { i, p, label, distal, base, arm, velocity } of samples) {
      const hit = wall(p.clone().sub(centre).applyQuaternion(undo));
      if (!hit) continue;
      const b = !distal ? (base ? 1 : 0) : label === "thumb root" ? 2 : label === "thumb pad" ? 3 : 4;
      const bucket = worst[b]!;
      const slope = 1000 * hit.outward.dot(velocity.clone().applyQuaternion(undo)) / deg;
      if (hit.depth > bucket.depth) Object.assign(bucket, { depth: hit.depth, i, group: label, slope });
      const excess = hit.depth - 4;
      if (excess <= 0) continue;
      bucket.red++;
      if (b === 1) {
        // A vertex receiving only metacarpal and non-thumb influences can travel
        // at most 2*arm*sin(theta/2) under ANY thumb-only joint edits.
        const turn = excess > 2 * arm ? Infinity : 2 * deg * Math.asin(excess / (2 * arm));
        if (turn > minTurn) { minTurn = turn; witness = i; }
      }
      if (b === 0) continue;
      if (slope > 0) lo = Math.max(lo, excess / slope);
      else if (slope < 0) hi = Math.min(hi, excess / slope);
      else lo = Infinity;
    }
    const shown = (v: number) => Number.isFinite(v) ? fixed(v) : String(v);
    emit({ side, tier, deg: fixed(spin * deg), minCmcRotationDeg: shown(minTurn), witness,
      redThumbLinearOnlyDeg: [shown(lo), shown(hi)],
      inside: Object.fromEntries(worst.map(({ depth, i, group, slope, red }, b) =>
        [bins[b], [fixed(depth), i, group, fixed(slope), red]])) });
  }
}

for (const tier of ["rough", "film"] as const) {
  const wall = surface(tier);
  for (const side of ["left", "right"] as const) constraints(await loadClay(side, tier), tier, wall);
}
