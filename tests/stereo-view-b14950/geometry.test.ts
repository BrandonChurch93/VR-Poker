import { Matrix4, Quaternion, Vector3, Vector4 } from "three";
import { expect, it } from "vitest";
import { stereoSample } from "../../src/core/stereo";
import type { EyePlanes, Vec3 } from "../../src/core/world";
import { pair, transform } from "./viewer";

const distances = (planes: EyePlanes, [x, y, z]: Vec3) =>
  planes.map(([a, b, c, d]) => a*x + b*y + c*z + d);

it("identity is level; a full sphere may clear the left view but not the right", () => {
  const sample = stereoSample(pair())!;
  const clears = (planes: EyePlanes, x: number, r = .01) =>
    distances(planes, [x, 0, -1]).some(d => d < -r);
  expect(clears(sample.left, 1)).toBe(true);
  expect(clears(sample.right, 1)).toBe(false);
  expect(clears(sample.left, -1)).toBe(false);
  expect(clears(sample.right, -1)).toBe(true);
  expect(clears(sample.right, 1.04)).toBe(false); // centre out, edge still in
  expect(clears(sample.right, 1.05)).toBe(true);
  expect(distances(sample.left, [-.03, 0, -100]).every(d => d > 0)).toBe(true);
  expect(distances(sample.left, [-.03, 0, 1]).every(d => d < 0)).toBe(true);
});

it("shifted, canted, rolled and reverse-ordered eyes match independent homogeneous clip inequalities", () => {
  const viewer = pair(1.5);
  viewer.transform = transform(1.5, 1.2, -.7, .5);
  const clips = viewer.views.map((v, i) => {
    const sign = i ? 1 : -1;
    const p = new Vector3(1.5 + sign * .027, 1.2, -.7 - sign * .015);
    const q = new Quaternion().setFromAxisAngle(new Vector3(.4, 1, -.2).normalize(), .5 + sign * .18);
    v.transform = { position: p, orientation: q };
    v.projectionMatrix = new Float32Array(new Matrix4().makePerspective(-.07, .11, .09, -.08, .08, 30).elements);
    v.projectionMatrix[8] *= sign;
    const inverse = new Matrix4().compose(p, q, new Vector3(1, 1, 1)).invert();
    const projector = new Matrix4().fromArray(v.projectionMatrix);
    return (x: number, y: number, z: number) => {
      const c = new Vector4(x, y, z, 1).applyMatrix4(inverse).applyMatrix4(projector);
      return [c.w + c.x, c.w - c.x, c.w + c.y, c.w - c.y];
    };
  });
  viewer.views.reverse();
  const frame = stereoSample(viewer)!;
  expect(frame).toBeTruthy();
  const saved = JSON.stringify(frame);
  viewer.views[0].projectionMatrix.fill(0);
  viewer.views[1].transform.position.x = 42;
  viewer.transform.position.z = 13;
  expect(JSON.parse(saved)).toEqual(frame);
  for (const [i, planes] of [frame.left, frame.right].entries()) {
    const clip = clips[i];
    const scale = clip(0,0,0).map((b, j) =>
      Math.hypot(clip(1,0,0)[j]-b, clip(0,1,0)[j]-b, clip(0,0,1)[j]-b));
    for (const plane of planes) expect(Math.hypot(...plane.slice(0, 3))).toBeCloseTo(1, 12);
    for (const x of [-1, .2, 2, 4]) for (const y of [-2, .3, 1, 2]) for (const z of [-3, -.7, 1]) {
      const actual = distances(planes, [x, y, z]);
      clip(x, y, z).forEach((d, j) => expect(actual[j]).toBeCloseTo(d / scale[j], 11));
    }
  }
});

it("missing, duplicate, mono, extra or invalid views never substitute a common field", () => {
  const v = pair();
  const [l, r] = v.views;
  for (const views of [[], [l], [r], [l, l], [r, r], [l,r,r], [l,{ ...r, eye:"none" }]])
    expect(stereoSample({ ...v, views })).toBeNull();
  expect(stereoSample(null)).toBeNull();
  expect(stereoSample(Object.assign(pair(), { emulatedPosition:true }))).toBeNull();
  for (const bad of [NaN, Infinity, -Infinity, 0, 3]) {
    const h = pair(), eye = pair();
    h.transform.orientation.w = bad;
    eye.views[1].transform.orientation.w = bad;
    expect(stereoSample(h)).toBeNull();
    expect(stereoSample(eye)).toBeNull();
  }
  for (const bad of [NaN, Infinity, -Infinity, 1e12]) {
    const v = pair();
    v.views[0].transform.position.z = bad;
    expect(stereoSample(v)).toBeNull();
  }
  for (let i = 0; i < 16; i++) {
    const v = pair();
    v.views[i%2].projectionMatrix[i] = NaN;
    expect(stereoSample(v)).toBeNull();
  }
  for (const [i, n] of [[0,0],[5,-1],[8,1],[9,-2],[10,0],[11,0],[14,0],[15,1],[2,1]]) {
    const v = pair();
    v.views[1].projectionMatrix[i] = n;
    expect(stereoSample(v)).toBeNull();
  }
  r.projectionMatrix = new Float32Array(15);
  expect(stereoSample(v)).toBeNull();
});
