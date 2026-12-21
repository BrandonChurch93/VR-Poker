// B15174. Static authored pose only, never a pickup. No body is fitted to the other.
import { readFileSync } from "node:fs";
import { Box3, Quaternion, Triangle, Vector3 } from "three";
import { expect, it } from "vitest";
import { loadClay } from "../../pipeline/look/bench/hands_tools/hold_fit";
import { config } from "../../src/core/config";
import { HAND_SIDES, type Vec3 } from "../../src/core/world";
import { readGlb } from "../../src/faces/glb";
import { poseClayHand } from "../../src/hands/clay-pose";
import { gripFor, PAD_FOUND } from "../../src/hands/grips";
import { KINDS, plainRadius } from "../../src/scenes/table/kinds";

const kind = "cigar_cutter", k = KINDS[kind]!;
const half = k.size.map(n => n / 2) as Vec3;
const { skinDeepMm, thumbSeatMm } = config.hands.checks;
const mm = (v: number) => Number((v * 1000).toFixed(5));

// Signed solid angle counts overlapping closed shells, not odd/even parity (which
// would erase intersecting solids). See build_props.py:build_cigar_cutter.
const a = new Vector3(), b = new Vector3(), c = new Vector3(), cross = new Vector3();
function winding(p: Vector3, triangles: Triangle[]) {
  let sum = 0;
  for (const t of triangles) {
    a.subVectors(t.a, p).normalize();
    b.subVectors(t.b, p).normalize();
    c.subVectors(t.c, p).normalize();
    sum += 2 * Math.atan2(a.dot(cross.crossVectors(b, c)), 1 + a.dot(b) + b.dot(c) + c.dot(a));
  }
  return sum / (4 * Math.PI);
}

for (const tier of ["rough", "film"] as const) for (const side of HAND_SIDES) {
  it(`${side} ${tier}: deformed clay against the authored plate and the cutter's own metal`, async () => {
    const grip = gripFor(side, {
      id: kind, kind, p: [0, 0, 0], q: [0, 0, 0, 1], where: "table",
      flat: false, radius: plainRadius(k), halfHeight: half[1], boxHalf: half,
    });
    expect(grip.core).toBe("cigar cutter");
    expect(half).toEqual(PAD_FOUND[kind]!.half);
    const clay = await loadClay(side, tier);
    poseClayHand(clay.rig, side, { p: [0, 0, 0], q: [0, 0, 0, 1] }, grip.pinch, grip.curl, grip.around ?? 0);
    clay.rig.root.updateMatrixWorld(true);
    clay.mesh.skeleton.update();
    const seat = new Vector3(...grip.thumbSeat);
    const origin = new Vector3(...grip.thingInHand.p);
    const into = new Quaternion(...grip.thingInHand.q).invert();
    // Both measurements use this same rigid change of coordinates from wrist to cutter.
    const part = readGlb(new Uint8Array(readFileSync(`public/models/table/table_props.${tier}.glb`)))
      .parts.get("table.thing.cigar-cutter")!;
    expect(part.translation).toEqual([0, 0, 0]);
    expect(part.rotation).toEqual([0, 0, 0, 1]);
    expect(part.scale).toEqual([1, 1, 1]);
    const triangles: Triangle[] = [], bounds = new Box3();
    for (const prim of part.primitives) {
      const v = (i: number) => new Vector3().fromArray(prim.positions, 3 * prim.indices[i]!);
      for (let i = 0; i < prim.indices.length; i += 3) {
        const t = new Triangle(v(i), v(i + 1), v(i + 2));
        triangles.push(t);
        bounds.expandByPoint(t.a).expandByPoint(t.b).expandByPoint(t.c);
      }
    }
    expect(triangles.length).toBeGreaterThan(0);
    const p = new Vector3(), near = new Vector3();
    let thumbSeat = Infinity, thumbMetal = Infinity, indexMetal = Infinity;
    let boxDepth = 0, metalDepth = 0, boxInside = 0, metalInside = 0, uncertain = 0;
    const groups: Record<string, number> = {};
    for (let i = 0; i < clay.index.length; i++) {
      const g = clay.group[i]!;
      clay.mesh.getVertexPosition(clay.index[i]!, p).applyMatrix4(clay.mesh.matrixWorld);
      if (g === "thumb pad") thumbSeat = Math.min(thumbSeat, p.distanceTo(seat));
      p.sub(origin).applyQuaternion(into);
      const depth = Math.min(half[0] - Math.abs(p.x), half[1] - Math.abs(p.y), half[2] - Math.abs(p.z));
      if (depth > 0) {
        boxInside++;
        boxDepth = Math.max(boxDepth, depth);
      }
      const inBounds = bounds.containsPoint(p);
      const current = g === "thumb pad" ? thumbMetal : g === "index" ? indexMetal : 0;
      if (!inBounds && bounds.distanceToPoint(p) >= current) continue;
      let gap = Infinity;
      for (const t of triangles) gap = Math.min(gap, p.distanceTo(t.closestPointToPoint(p, near)));
      if (g === "thumb pad") thumbMetal = Math.min(thumbMetal, gap);
      if (g === "index") indexMetal = Math.min(indexMetal, gap);
      if (!inBounds || gap === 0) continue;
      const w = winding(p, triangles);
      if (Math.abs(w - Math.round(w)) > 1e-5) uncertain++;
      if (Math.abs(w) > 0.5) {
        metalInside++;
        groups[g] = (groups[g] ?? 0) + 1;
        metalDepth = Math.max(metalDepth, gap);
      }
    }
    // Nearest triangle can be internal at overlapping shells. Half the full
    // y extent bounds depth into the union even there; independent of tessellation.
    const bound = (bounds.max.y - bounds.min.y) / 2;
    console.log("CUTTER", JSON.stringify({
      side, tier, pose: grip.thingInHand, curl: grip.curl, vertices: clay.index.length,
      triangles: triangles.length, mmExtent: bounds.getSize(new Vector3()).toArray().map(mm),
      boxInside, boxDepthMm: mm(boxDepth), metalInside, groups, uncertain,
      deepestNearestTriangleMm: mm(metalDepth), unionDepthBoundMm: mm(bound),
      thumbSeatMm: mm(thumbSeat), thumbMetalMm: mm(thumbMetal), indexMetalMm: mm(indexMetal),
    }));
    expect(uncertain).toBe(0);
    expect(Number.isFinite(indexMetal)).toBe(true);
    expect(boxDepth * 1000).toBeLessThanOrEqual(skinDeepMm);
    expect(metalDepth * 1000).toBeLessThanOrEqual(skinDeepMm);
    if (metalInside) expect(bound * 1000).toBeLessThanOrEqual(skinDeepMm);
    expect(thumbSeat * 1000).toBeLessThanOrEqual(thumbSeatMm);
  }, 20_000);
}
