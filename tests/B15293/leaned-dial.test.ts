// B15273 029b547c, result.json dial milestone 3677 immediately before the
// stereo read. Reconstruct the physical rays, not a pixel or renderer test.
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { config } from "../../src/core/config";
import type { Pose, Vec3 } from "../../src/core/world";
import { captureClayHandRest, poseClayHand, type ClayHandRig } from "../../src/hands/clay-pose";
import { lerp3, qSlerp, sub, toRoom } from "../../src/hands/math";
import { restPose, watchPose } from "../../src/hands/poses";
import { CUFF, type ArmPose } from "../../src/hands/sleeve";
import { WATCH_SEAT, cuffRide, watchButton, watchSeat } from "../../src/hands/watch-seat";

const home: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + .3];
const head: Pose = { p: [.085, 1.155, .6849999], q: [-.2355399, -.1307327, -.0319925, .9625001] };
const wrist: ArmPose = {
  p: [.155, 1.0149999, .4529999], q: [.3518078, -.7215693, -.261324, .535984],
  withHead: true, lean: sub(head.p, home),
};
const rest = restPose("left", config);
const straight = watchPose(config, home);
beforeAll(() => {
  vi.stubGlobal("self", globalThis);
  vi.stubGlobal("window", globalThis);
  vi.stubGlobal("createImageBitmap", async () => ({ width: 1, height: 1, close() {} }));
});
afterAll(() => { vi.unstubAllGlobals(); });

// As in hands.cuff, separate the main cloth/button triangles from actual
// skin/nails. Exclude the watch itself and shadow-only geometry. Work in
// seat coordinates so a triangle behind the dial can be rejected outright.
type Triangle = [THREE.Vector3, THREE.Vector3, THREE.Vector3];
const surfaces = (rig: ClayHandRig, seat: Pose) => {
  const layers = { cloth: [] as Triangle[], skin: [] as Triangle[] };
  const inverse = new THREE.Matrix4().compose(new THREE.Vector3(...seat.p),
    new THREE.Quaternion(...seat.q), new THREE.Vector3(1, 1, 1)).invert();
  rig.root.updateMatrixWorld(true);
  rig.root.traverse(object => {
    const m = object as THREE.SkinnedMesh;
    if (!m.isMesh || /shadow/i.test(m.name)) return;
    if (m.isSkinnedMesh) m.skeleton.update();
    const index = m.geometry.getIndex()!;
    const part = m.geometry.getAttribute("_part");
    const matrix = inverse.clone().multiply(m.matrixWorld);
    const points: THREE.Vector3[] = [];
    const point = (i: number) => points[i] ??= m.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(matrix);
    const n = Math.min(index.count, m.geometry.userData.shadowHand?.main ?? index.count);
    for (let i = 0; i < n; i += 3) {
      const a = index.getX(i);
      const kind = part ? Math.round(part.getX(a)) : /watch/i.test(m.name) ? 4 : /cuff|button/i.test(m.name) ? 1 : 0;
      if (kind >= 4) continue;
      const tri: Triangle = [point(a), point(index.getX(i + 1)), point(index.getX(i + 2))];
      (kind === 1 || kind === 3 ? layers.cloth : layers.skin).push(tri);
    }
  });
  expect(layers.cloth.length).toBeGreaterThan(0);
  expect(layers.skin.length).toBeGreaterThan(0);
  return { inverse, ...layers };
};

const blocked = (eye: THREE.Vector3, tris: Triangle[]) => {
  const radius = WATCH_SEAT.dialDiameterMm / 2000, edge = radius + .002;
  const dial = WATCH_SEAT.dialAboveSeatMm / 1000, top = WATCH_SEAT.topAboveSeatMm / 1000;
  const bounds = new THREE.Box3(new THREE.Vector3(-edge, dial, -edge), new THREE.Vector3(edge, top, edge)).expandByPoint(eye);
  const box = new THREE.Box3();
  const possible = tris.filter(t => box.setFromPoints(t).intersectsBox(bounds));
  const ray = new THREE.Ray(), hit = new THREE.Vector3();
  let hidden = 0;
  for (let ring = 0; ring <= 6; ring++) for (let i = 0; i < 48; i++) {
    const angle = 2 * Math.PI * i / 48, r = ring === 6 ? edge : radius * ring / 5;
    ray.origin.set(r * Math.sin(angle), ring === 6 ? top : dial, r * Math.cos(angle));
    ray.direction.subVectors(eye, ray.origin).normalize();
    const far = eye.distanceToSquared(ray.origin);
    if (possible.some(([a,b,c]) => ray.intersectTriangle(a,b,c,false,hit) && hit.distanceToSquared(ray.origin) < far)) hidden++;
  }
  return hidden;
};

const pose = (rig: ClayHandRig, at: ArmPose) => {
  poseClayHand(rig, "left", at, 0, [.3, .25, .3, .3, .3]);
  return rig.cuff!.bone.position.length();
};

it.each(["rough", "film"])("%s: full face and 2 mm rim clear from both eyes, no change to touch target", async tier => {
  const bytes = readFileSync("public/models/hands/left-hand." + tier + ".glb");
  const model = await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer, "");
  const rig = captureClayHandRest(model.scene);
  for (const i of [0,1,2]) {
    expect(toRoom(wrist, watchButton(wrist).at)[i]).toBeCloseTo([.13443115, 1.02466503, .46685659][i], 6);
  }
  for (const [label, at, viewer] of [
    ["home", straight, { ...head, p: home }], ["lean", wrist, head],
  ] as const) {
    const ride = pose(rig, at);
    const s = surfaces(rig, watchSeat(at));
    // IWER 2.9.2's default 63 mm IPD, offsets in viewer space.
    for (const x of [-.0315, .0315]) {
      const eye = new THREE.Vector3(...toRoom(viewer, [x, 0, 0])).applyMatrix4(s.inverse);
      const cloth = blocked(eye, s.cloth), skin = blocked(eye, s.skin);
      console.log({ tier, label, eye: x < 0 ? "left" : "right", ride, cloth, skin, samples: 336 });
      expect.soft([cloth, skin]).toEqual([0, 0]);
    }
    expect.soft(ride).toBeCloseTo(CUFF.rideM, 7);
  }
  // Move both ways and end at rest. The band must follow the live wrist,
  // not a previous view or a hard-coded fully drawn state.
  for (const t of [0, .25, .5, .75, 1, .75, .5, .25, 0]) {
    const at = { ...wrist, p: lerp3(rest.p, wrist.p, t), q: qSlerp(rest.q, wrist.q, t) };
    const ride = pose(rig, at);
    expect(ride).toBeCloseTo(cuffRide(at), 7);
    expect(ride).toBeGreaterThanOrEqual(0);
    expect(ride).toBeLessThanOrEqual(CUFF.rideM + 1e-9);
    if (!t) expect(ride).toBe(0);
  }
}, 30000);

it("leaning away conceals the dial; unmarked or invalid lean retains seated behavior", () => {
  const away: ArmPose = { ...straight, withHead: true, lean: [0, 0, .35] };
  expect(cuffRide({ ...away, withHead: false })).toBe(cuffRide(straight));
  expect(cuffRide({ ...away, lean: [0, NaN, .35] })).toBe(cuffRide(straight));
  expect(cuffRide(away)).toBe(0);
});
