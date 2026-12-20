import { Matrix4, Triangle, Vector3 } from "three";
import { expect, it } from "vitest";
import { facet, transverse, Tree } from "../../tools/face-contact/crossings";

const plane = () => new Triangle(new Vector3(-2, -1, 0), new Vector3(2, -1, 0), new Vector3(0, 1, 0));
const tooth = (x = 0) => new Triangle(new Vector3(x, -1, -1), new Vector3(x, 1, -1), new Vector3(x, 0, 1));

it("requires an actual crossing, not Z order, overlapping boxes, tangency or a shared edge", () => {
  const a = plane();
  const clear = plane();
  for (const v of [clear.a, clear.b, clear.c]) v.z += 0.001;
  expect(transverse(a, clear)).toBeUndefined();
  expect(transverse(a, tooth(1.9))).toBeUndefined(); // both planes straddled but intervals miss
  const touch = tooth();
  touch.c.z = 0;
  expect(transverse(a, touch)).toBeUndefined();
  touch.a.z = 0;
  expect(transverse(a, touch)).toBeUndefined();
  expect(transverse(a, a)).toBeUndefined();
  expect(transverse(new Triangle(), tooth())).toBeUndefined();
});

it("finds a deliberately protruding face with no vertex on either triangle, even after a rigid turn", () => {
  const a = plane(), b = tooth();
  const mat = new Matrix4().makeRotationY(0.77).setPosition(2, 3, 4);
  for (const v of [a.a, a.b, a.c, b.a, b.b, b.c]) v.applyMatrix4(mat);
  for (const hit of [transverse(a, b), transverse(b, a)]) {
    expect(hit!.segmentM).toBeCloseTo(1, 10);
    expect(new Vector3().fromArray(hit!.pointM).distanceTo(new Vector3(2, 3, 4))).toBeLessThan(1e-10);
  }
});

it("refits both hierarchies and preserves the primitive ordinals", () => {
  const moving = Array.from({ length: 20 }, (_, i) => facet(tooth(i + 10), 100 + i));
  const a = new Tree([...moving]);
  const b = new Tree(Array.from({ length: 12 }, (_, i) => facet(plane(), 20 + i)));
  const hits: number[][] = [];
  const collect = () => a.crosses(b, (u, v) => hits.push([u.id, v.id]));
  collect();
  expect(hits).toHaveLength(0);
  const tri = moving[17].tri;
  for (const v of [tri.a, tri.b, tri.c]) v.x = 0;
  a.refit();
  collect();
  expect(hits).toEqual(Array.from({ length: 12 }, (_, i) => [117, 20 + i]));
});
