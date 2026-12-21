// A fresh, unnamed controller squeeze beside the standing bottle. No table
// writes, grip requests or synthetic hand states. Distances use the last
// solid wrist before closing, as the hands system does for a settled pose.
import { beforeAll, expect, it } from "vitest";
import { sessionInputs } from "../../src/capture/headset";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource, type HeadsetFrame } from "../../src/core/headset";
import { stillInputs, type Pose, type Vec3 } from "../../src/core/world";
import { add, dist, lerp3, qAxis, qSlerp, rot, sub, toLocal } from "../../src/hands/math";
import { handPoints, palmPointLocal } from "../../src/hands/skeleton";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { moreOf } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { handsTuning as T } from "../../src/hands/tuning";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

it.each([
  { name: "empty fist", radial: .15, axial: 0, tilt: 0, take: false },
  { name: "near wall", radial: .062, axial: 0, tilt: 0, take: true },
  { name: "neck", radial: .05, axial: .107, tilt: 0, take: true },
  { name: "tilted wrist", radial: .062, axial: 0, tilt: 15, take: true },
])("XR whiskey: $name", ({ name, radial, axial, tilt, take }) => {
  const night = startNight({ preset: "night.first", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const w = night.engine.world, rest = stillInputs(0, config);
  const grip = ({ p, q }: Pose, squeeze = 0) => ({
    grip: { p: sub(p, rot(q, GRIP_TO_WRIST)), q }, trigger: 0, squeeze, joints: null,
  });
  let wrist = rest.hands.right.wrist;
  const frame: HeadsetFrame = { head: rest.head, left: grip(rest.hands.left.wrist), right: grip(wrist) };
  night.setSource(sessionInputs(headsetSource(() => frame, rest), () => frame));
  const step = (n = 1) => { for (let i = 0; i < n; i++) night.engine.step(); };
  const id = "whiskey_bottle";
  const bottle = () => tablePort.shape(w, id)!;
  step(445);
  const home: Vec3 = [...bottle().p];
  const q = qAxis([0, 0, 1], (-90 + tilt) * Math.PI / 180);
  const target = sub(add(home, [radial, axial, 0]), rot(q, palmPointLocal("right")));
  const go = (p: Vec3, n: number, squeeze = 0) => {
    const from = wrist;
    for (let i = 1; i <= n; i++) {
      wrist = { p: lerp3(from.p, p, i / n), q: qSlerp(from.q, q, i / n) };
      frame.right = grip(wrist, squeeze);
      step();
    }
  };
  for (let i = 1; i <= 36; i++) {
    frame.head = { ...rest.head, p: lerp3(rest.head.p, add(rest.head.p, [.14, -.045, -.268]), i / 36) };
    step();
  }
  // Clear the other props first. The final approach and lift are vertical.
  go([.23, home[1] + .25, .42], 24);
  go([target[0], home[1] + .25, target[2]], 30);
  go(target, 30);
  step(12);
  const b = bottle(), h = w.hands.right;
  expect([b.where, b.radius, b.halfHeight, T.grabReachM]).toEqual(["table", .046, .14, .042]);
  expect(dist(b.p, home)).toBeLessThan(.001);
  expect(h.holds).toBeNull();
  const points = handPoints("right", h.wrist, h.pinch, h.curl, moreOf(w).right.around);
  const gap = (point: Vec3) => {
    const [x, y, z] = toLocal(b, point);
    const r = Math.hypot(x, z);
    return { radius: r, height: y, lateralGap: r - b.radius, endGap: Math.abs(y) - b.halfHeight };
  };
  const palm = gap(points.palmPoint);
  const tipGaps = points.tips.map(p => gap(p).lateralGap);
  const sphereGap = dist(points.palmPoint, b.p) - b.halfHeight;
  const held: (string | null)[] = [];
  frame.right = grip(wrist, 1);
  for (let i = 0; i < 24; i++) {
    step();
    const input = night.engine.lastInputs!.hands.right;
    expect([input.tracked, input.holds, input.pinch]).toEqual([true, undefined, 0]);
    held.push(w.hands.right.holds);
  }
  const drift = dist(home, bottle().p);
  go(add(target, [0, .12, 0]), 24, 1);
  step(6);
  const lift = bottle().p[1] - home[1], carried = w.hands.right.holds;
  frame.right = grip(wrist);
  step(6);
  console.log(JSON.stringify({ name, metres: { palm, tipGaps, sphereGap, drift, lift },
    first: held[0], ticksHeld: held.filter(Boolean).length, carried, released: w.hands.right.holds }));
  expect(palm.radius).toBeCloseTo(radial, 3);
  expect(palm.height).toBeCloseTo(axial, 3);
  expect(sphereGap).toBeLessThan(T.grabReachM);
  expect(palm.endGap).toBeLessThan(0);
  expect(palm.lateralGap <= T.grabReachM).toBe(take);
  expect(w.hands.right.holds).toBeNull();
  if (!take) {
    expect(Math.min(...tipGaps)).toBeGreaterThan(T.grabReachM);
    expect.soft(drift).toBeLessThan(.001);
    expect.soft(Math.abs(lift)).toBeLessThan(.001);
  } else {
    expect(lift).toBeGreaterThan(.08);
  }
  expect.soft(carried).toBe(take ? id : null);
  expect(new Set(held)).toEqual(new Set([take ? id : null]));
}, 30000);
