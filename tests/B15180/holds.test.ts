// Canonical, fully seated gripFor pose only. No world, input, search for a better
// turn, or live correction such as system.ts's distinct high-roll closure.
import { readFileSync } from "node:fs";
import { Box3, Line3, Quaternion, Triangle, Vector3 } from "three";
import { expect, it } from "vitest";
import { loadClay } from "../../pipeline/look/bench/hands_tools/hold_fit";
import { config } from "../../src/core/config";
import { HAND_SIDES, type Vec3 } from "../../src/core/world";
import { readGlb } from "../../src/faces/glb";
import { poseClayHand } from "../../src/hands/clay-pose";
import { flatBox, flatMidY, gripFor, PAD_GRIPS } from "../../src/hands/grips";
import type { ThingShape } from "../../src/hands/port";
import { KINDS, plainRadius } from "../../src/scenes/table/kinds";

const rows = [
  ["stack", "banded stack", "flat"], ["roll", "roll", "round"],
  ["glass", "whiskey glass", "round"], ["whiskey_bottle", "whiskey bottle", "round"],
  ["beer_bottle", "beer bottle", "round"], ["bottle_opener", "bottle opener", "boxes"],
  ["lighter", "lighter", "boxes"], ["peanut", "peanut", "round"],
  ["die", "dice", "cube"], ["keys", "car keys", "flat"],
] as const;
const { skinDeepMm, thumbSeatMm } = config.hands.checks;
const mm = (v: number) => Number((v * 1000).toFixed(5));
const zero: Vec3 = [0, 0, 0];
const box = (p: Vector3, at: Vec3, h: Vec3) => Math.min(
  h[0] - Math.abs(p.x - at[0]), h[1] - Math.abs(p.y - at[1]), h[2] - Math.abs(p.z - at[2]));

// Geometry in the object's local frame, not the raw nominal size for compound grips.
function outline(shape: ThingShape, type: typeof rows[number][2]) {
  const { radius: r, halfHeight: h } = shape;
  if (type === "round") return (p: Vector3) => Math.min(r - Math.hypot(p.x, p.z), h - Math.abs(p.y));
  if (type === "cube") return (p: Vector3) => box(p, zero, [r, h, r]);
  if (type === "flat") return (p: Vector3) => box(p, [0, flatMidY(shape), 0], flatBox(shape));
  const { boxes, frame } = PAD_GRIPS[shape.kind]!;
  const q = frame ? new Quaternion(...frame).invert() : new Quaternion();
  const point = new Vector3();
  return (p: Vector3) => {
    point.copy(p).applyQuaternion(q);
    let deepest = -Infinity;
    for (const [at, half] of boxes!) deepest = Math.max(deepest, box(point, at, half));
    return deepest;
  };
}

// As in B15174, integrate signed solid angles to avoid odd/even cancellation
// of overlapping solids. A nonintegral winding is marked unresolved rather
// than silently inferring a watertight boundary from an artist's mesh.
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

for (const [kind, core, type] of rows) for (const tier of ["rough", "film"] as const) for (const side of HAND_SIDES) {
  it(`${kind} ${tier} ${side}: grip outline and deformed skin against table model`, async () => {
    const k = KINDS[kind]!, half = k.size.map(n => n / 2) as Vec3;
    const shape: ThingShape = {
      id: kind, kind, p: [0, 0, 0], q: [0, 0, 0, 1], where: "table", flat: k.flat,
      radius: plainRadius(k), halfHeight: half[1],
      ...(k.flat ? {flatHalf: [half[0], half[2]] as [number, number]} : {}),
      ...(kind === "roll" ? {rollHalf: [half[0], half[2]] as [number, number]} : {}),
      ...(!k.flat && k.shape === "box" && half[0] !== half[2] ? {boxHalf: half} : {}),
    };
    const grip = gripFor(side, shape), depth = outline(shape, type);
    expect(grip.core).toBe(core);
    expect(config.hands.coreGrips).toContain(core);
    const clay = await loadClay(side, tier);
    poseClayHand(clay.rig, side, { p: [0, 0, 0], q: [0, 0, 0, 1] }, grip.pinch, grip.curl, grip.around ?? 0);
    clay.rig.root.updateMatrixWorld(true);
    clay.mesh.skeleton.update();
    const seat = new Vector3(...grip.thumbSeat);
    const origin = new Vector3(...grip.thingInHand.p);
    const into = new Quaternion(...grip.thingInHand.q).invert();
    const part = readGlb(new Uint8Array(readFileSync(`public/models/table/table_props.${tier}.glb`)))
      .parts.get(k.part)!;
    expect(part.translation).toEqual([0, 0, 0]);
    expect(part.rotation).toEqual([0, 0, 0, 1]);
    expect(part.scale).toEqual([1, 1, 1]);
    const triangles: Triangle[] = [], bounds = new Box3();
    // An exported zero-area face has zero solid angle and exactly the
    // support of its longest edge (or a single point if all corners agree).
    const segments: Line3[] = [], points: Vector3[] = [];
    for (const prim of part.primitives) {
      const v = (i: number) => new Vector3().fromArray(prim.positions, 3 * prim.indices[i]!);
      for (let i = 0; i < prim.indices.length; i += 3) {
        const t = new Triangle(v(i), v(i + 1), v(i + 2));
        if (t.getArea() > 0) triangles.push(t);
        else {
          const edges = [new Line3(t.a, t.b), new Line3(t.b, t.c), new Line3(t.c, t.a)];
          const longest = edges.sort((u, v) => v.distanceSq() - u.distanceSq())[0]!;
          if (longest.distanceSq() > 0) segments.push(longest);
          else points.push(t.a);
        }
        bounds.expandByPoint(t.a).expandByPoint(t.b).expandByPoint(t.c);
      }
    }
    expect(triangles.length).toBeGreaterThan(0);
    const p = new Vector3(), near = new Vector3();
    let thumbSeat = Infinity, thumbMesh = Infinity, indexMesh = Infinity, uncertain = 0;
    let proxyDepth = 0, meshDepth = 0, proxyInside = 0, meshInside = 0;
    let proxyGroup = "-", meshGroup = "-", meshVertex = -1, proxyVertex = -1;
    let meshPoint: number[] = [], proxyPoint: number[] = [];
    for (let i = 0; i < clay.index.length; i++) {
      const g = clay.group[i]!, vertex = clay.index[i]!;
      clay.mesh.getVertexPosition(vertex, p).applyMatrix4(clay.mesh.matrixWorld);
      if (g === "thumb pad") thumbSeat = Math.min(thumbSeat, p.distanceTo(seat));
      p.sub(origin).applyQuaternion(into);
      const d = depth(p);
      if (d > 0) proxyInside++;
      if (d > proxyDepth) {
        proxyGroup = g; proxyDepth = d; proxyVertex = vertex; proxyPoint = p.toArray().map(mm);
      }
      const inBounds = bounds.containsPoint(p);
      const current = g === "thumb pad" ? thumbMesh : g === "index" ? indexMesh : 0;
      if (!inBounds && bounds.distanceToPoint(p) >= current) continue;
      let gap = Infinity;
      for (const t of triangles) gap = Math.min(gap, p.distanceTo(t.closestPointToPoint(p, near)));
      for (const line of segments) gap = Math.min(gap, p.distanceTo(line.closestPointToPoint(p, true, near)));
      for (const point of points) gap = Math.min(gap, p.distanceTo(point));
      if (g === "thumb pad") thumbMesh = Math.min(thumbMesh, gap);
      if (g === "index") indexMesh = Math.min(indexMesh, gap);
      if (!inBounds || gap === 0) continue;
      const w = winding(p, triangles);
      if (!Number.isFinite(w) || Math.abs(w - Math.round(w)) > 1e-5) { uncertain++; continue; }
      if (Math.abs(w) <= 0.5) continue;
      meshInside++;
      if (gap > meshDepth) {
        meshGroup = g; meshDepth = gap; meshVertex = vertex; meshPoint = p.toArray().map(mm);
      }
    }
    // Nearest rendered triangle, not an assertion about hidden internal shells.
    const flags = [
      ...(proxyDepth * 1000 > skinDeepMm ? ["proxy"] : []),
      ...(meshDepth * 1000 > skinDeepMm ? ["mesh"] : []),
      ...(thumbSeat * 1000 > thumbSeatMm ? ["seat"] : []),
      ...(uncertain ? ["unresolved"] : []),
    ];
    console.log("HOLD", JSON.stringify({
      kind, side, tier, type, vertices: clay.index.length, triangles: triangles.length,
      segments: segments.length, points: points.length,
      extent: bounds.getSize(new Vector3()).toArray().map(mm), proxyInside, proxyDepth: mm(proxyDepth),
      proxyGroup, proxyVertex, proxyPoint, meshInside, meshDepth: mm(meshDepth), meshGroup, meshVertex,
      meshPoint, uncertain, thumbSeat: mm(thumbSeat), thumbMesh: mm(thumbMesh), indexMesh: mm(indexMesh), flags,
    }));
    expect([proxyDepth, meshDepth, thumbSeat, thumbMesh, indexMesh].every(Number.isFinite)).toBe(true);
    expect(flags).toEqual([]);
  }, 20_000);
}
