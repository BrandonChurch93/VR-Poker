// Check the actual clip planes of both cameras independently of the UI's
// rectangle test. No headset or browser is needed for the geometry.
import { Euler, Matrix4, Quaternion, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { commonField, CLOSEST_PLATE_M } from "../src/core/eyes";
import { headsetSource, readHeadsetFrame } from "../src/core/headset";
import { emptyWorld, stillInputs, type Pose, type Quat, type Vec3 } from "../src/core/world";
import { eyesView, eyesViewInto, placeCaption, rectOfPlacement, stillInView } from "../src/ui/placer";

const head: Pose = { p: [0.21, 1.41, -0.07], q: new Quaternion().setFromEuler(new Euler(-0.27, 0.58, -0.14)).toArray() as Quat };
const unit = new Vector3(1, 1, 1);
const rig = (p: Pose, canted = false) => {
  const origin = new Matrix4().compose(new Vector3(...p.p), new Quaternion(...p.q), unit);
  const cameras = [-1, 1].map(side => {
    const local = new Matrix4().compose(
      new Vector3(side * 0.0315, canted ? side * 0.001 : 0, canted ? 0.004 : 0),
      new Quaternion().setFromEuler(canted ? new Euler(0.02, side * -0.055, side * 0.04) : new Euler()),
      unit,
    );
    const world = origin.clone().multiply(local);
    const shift = canted ? side * 0.009 : 0;
    const projection = new Matrix4().makePerspective(-0.089 + shift, 0.089 + shift, 0.1, canted ? -0.082 : -0.1, 0.1, 100);
    return {
      view: { transform: { position: new Vector3().setFromMatrixPosition(world), orientation: new Quaternion().setFromRotationMatrix(world) }, projectionMatrix: projection.toArray() },
      clip: projection.clone().multiply(world.clone().invert()),
    };
  });
  return {
    origin, cameras,
    viewer: { transform: { position: new Vector3(...p.p), orientation: new Quaternion(...p.q) }, views: cameras.map(c => c.view) },
  };
};

describe("the part of the view available to both eyes", () => {
  it.each([false, true])("fits every corner, including the nearest pulled plate, canted=%s", canted => {
    const { origin, cameras, viewer } = rig(head, canted);
    const field = commonField(head, viewer.views)!;
    expect(field.fovXDegrees).toBeGreaterThan(40);
    expect(field.fovYDegrees).toBeGreaterThan(60);
    const tx = Math.tan(field.fovXDegrees * Math.PI / 360);
    const ty = Math.tan(field.fovYDegrees * Math.PI / 360);
    if (!canted) {
      expect(ty).toBeCloseTo(1, 9);
      expect(tx).toBeCloseTo(0.89 - 0.0315 / field.minDepthM, 9);
    }
    const inBoth = (world: Vector3) => {
      for (const { clip } of cameras) {
        const projected = world.clone().applyMatrix4(clip);
        expect(Math.max(...projected.toArray().map(Math.abs))).toBeLessThanOrEqual(1 + 1e-9);
      }
    };
    for (const x of [-tx, tx]) for (const y of [-ty, ty]) {
      for (const depth of [field.minDepthM, CLOSEST_PLATE_M, 0.85, 10]) {
        inBoth(new Vector3(depth * x, depth * y, -depth).applyMatrix4(origin));
      }
    }
    const view = eyesView(head, config, field);
    for (const side of [-1, 0, 1]) {
      const spot = new Vector3(2 * side, 0.09, -1.4).applyMatrix4(origin);
      const speaker = { min: spot.clone().addScalar(-0.13).toArray() as Vec3, max: spot.clone().addScalar(0.13).toArray() as Vec3 };
      const plate = placeCaption({ view, speaker, faces: [speaker], cards: null, widthCaps: 22, heightCaps: 5 });
      expect(stillInView(view, plate)).toBe(true);
      for (const x of [-0.5, 0.5]) for (const y of [-0.5, 0.5]) {
        inBoth(new Vector3(x * plate.widthM, y * plate.heightM, 0).applyQuaternion(new Quaternion(...plate.q)).add(new Vector3(...plate.p)));
      }
    }
  });

  it("reads one pose per input frame and keeps only the numbers through a missed frame", () => {
    let reads = 0;
    const { viewer } = rig(head, true);
    const read = readHeadsetFrame({ getViewerPose: () => { reads++; return viewer; } }, [], null);
    expect(reads).toBe(1);
    const world = emptyWorld(config, 1987, "live");
    const session = headsetSource(t => t === 0 ? read : null, stillInputs(0, config));
    const first = session.at(0, world), lost = session.at(1, world);
    expect(first.headsetField).toBeDefined();
    expect(lost.headsetField).toEqual(JSON.parse(JSON.stringify(first.headsetField)));
    expect(lost.head).toEqual(first.head);
    expect(commonField(head, [])).toBeUndefined();
    expect(commonField(head, [viewer.views[0], { ...viewer.views[1], projectionMatrix: [] }])).toBeUndefined();
    viewer.views[1].projectionMatrix[8] = NaN;
    expect(commonField(head, viewer.views)).toBeUndefined();
    expect(lost.headsetField).toEqual(read.headsetField);
  });

  it("uses the actual level head and drops a plate the player leans through, then restores the desktop view", () => {
    const level: Pose = { p: [0, 0, 0], q: [0, 0, 0, 1] };
    const field = commonField(level, rig(level).viewer.views)!;
    const xr = eyesViewInto(level, config, undefined, field);
    expect(xr).toEqual(eyesView(level, config, field));
    expect(xr.q).toEqual(level.q);
    const tooNear = { p: [0, 0, -field.minDepthM / 2] as Vec3, q: level.q, widthM: 0.015, heightM: 0.01 };
    expect(stillInView(xr, tooNear)).toBe(false);
    expect(rectOfPlacement(xr, tooNear)).toBeNull();
    const flat = eyesViewInto(level, config);
    expect(flat).not.toHaveProperty("minDepthM");
    expect(flat.q).not.toEqual(level.q);
    expect(flat).toEqual(eyesView(level, config));
  });
});
