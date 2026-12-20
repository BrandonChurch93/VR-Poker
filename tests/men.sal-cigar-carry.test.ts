// CPU transform check, not a rendered hand-fit claim. No geometry, clips or assets.
import assert from "node:assert/strict";
import { Object3D, Vector3 } from "three";
import { it } from "vitest";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { carryCigar } from "../src/scenes/sal/built/cigarcarry";
import { CIGAR_RETURN } from "../src/scenes/sal/built/knock";
import { TABLE } from "../src/scenes/table/layout";

it("one cigar lands level, meets the right hold and returns to moving lips on a seek", () => {
  const k = config.clock.tickHz / config.clock.puppetStepHz;
  const parent = new Object3D(), cigar = new Object3D(), wrist = new Object3D(), hold = new Object3D();
  parent.add(cigar);
  wrist.add(hold);
  hold.position.set(0, -0.03, 0.02);
  const inner = new Vector3(-0.01, 0, 0), tip = new Vector3(0.128, 0, 0);
  const from: Vec3 = [0.014, 1.128, -0.55];
  const since = 40 * k;
  const pose = (step: number) => {
    // The authored pose has already been laid. Vary the lip and head turn
    // while the prop is elsewhere and keep the parent non-identity.
    parent.position.set(...from);
    parent.rotation.set(0, step / 80, 0.18);
    cigar.position.set(0.01, 0.02 * Math.sin(step), 0);
    cigar.quaternion.identity();
    wrist.position.set(-0.22, 0.93, -0.48);
    const mouth = cigar.localToWorld(inner.clone());
    carryCigar({ lost: 4, from, since, ...(step >= CIGAR_RETURN.seat ? { seated: true } : {}) },
      since + step * k, k, cigar, inner, tip, hold, wrist, at => { wrist.position.copy(at); });
    const p = cigar.localToWorld(inner.clone()), q = cigar.localToWorld(tip.clone());
    assert.deepEqual(parent.children, [cigar]);
    assert(Math.abs(p.distanceTo(q) - inner.distanceTo(tip)) < 1e-8);
    if (step <= CIGAR_RETURN.reach) {
      assert(Math.abs(q.y - p.y) < 1e-8);
      assert(p.y > TABLE.feltY + TABLE.railRise);
    }
    if (step >= CIGAR_RETURN.reach && step <= CIGAR_RETURN.seat)
      assert(hold.getWorldPosition(new Vector3()).distanceTo(p.clone().lerp(q, 0.42)) < 1e-8);
    if (step >= CIGAR_RETURN.seat) assert(mouth.distanceTo(p) < 1e-8);
    return p;
  };
  const middle = pose(14);
  let last = pose(0);
  for (let i = 1; i <= CIGAR_RETURN.end; i++) {
    const current = pose(i);
    assert(current.distanceTo(last) < 0.08);
    last = current;
  }
  assert(middle.distanceTo(pose(14)) < 1e-8);
});
