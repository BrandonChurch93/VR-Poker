import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { add, dist, sub } from "../../src/hands/math";
import { carryPose } from "../../src/hands/poses";
import { shoulderOf } from "../../src/hands/sleeve";
import { MOUSE_LEAN } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { mouseNight } from "../table.mousepour.helpers";

it("refills his own glass and sits back; measures the other upright requests from the same shoulder", () => {
  const n = mouseNight(), w = n.world;
  expect(n.take("whiskey_bottle", true)).toBe(true);
  const bottle = tablePort.shape(w, "whiskey_bottle")!;
  const S = shoulderOf("right", config);
  const seat: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + .3];
  for (const id of ["glass.You", "glass.Vince", "glass.Donnie", "glass.Sal"]) {
    const g = tablePort.shape(w, id)!;
    const mid: Vec3 = [g.p[0], g.p[1] + g.halfHeight + .03 + bottle.halfHeight, g.p[2]];
    const p = carryPose("right", config, bottle, mid).p;
    console.log(JSON.stringify({ id, glass:g.p, mid, S, p, distance:dist(S,p), bestPossible:dist(S,p)-MOUSE_LEAN.mostM }));
  }
  const drink = n.thing("glass.You"), initial = Number(drink.data.fill);
  expect(n.to(drink.p, 24)).toBe(true);
  let arm = 0, stride = 0, lean = 0, chair = 0;
  const tick = () => {
    const old: Vec3 = [...w.hands.right.wrist.p], eye: Vec3 = [...w.hands.head.p];
    n.run(1);
    const here = w.hands.right.wrist.p, by = sub(w.hands.head.p, seat);
    expect(w.hands.right.holds).toBe("whiskey_bottle");
    arm = Math.max(arm, dist(here, add(S, by)));
    stride = Math.max(stride, dist(here, old));
    lean = Math.max(lean, dist(w.hands.head.p, seat));
    chair = Math.max(chair, dist(eye, w.hands.head.p));
  };
  for (let i=0; i<10; i++) tick();
  n.key("tip", true);
  for (let i=0; i<240 && Number(drink.data.fill)<.7; i++) tick();
  n.key("tip", false);
  for (let i=0; i<160; i++) tick();
  console.log(JSON.stringify({ arm, stride, lean, chair, initial, end:drink.data.fill, back:dist(w.hands.head.p, seat) }));
  expect(arm).toBeLessThanOrEqual(.560);
  expect(stride).toBeLessThanOrEqual(.055);
  expect(lean).toBeLessThanOrEqual(MOUSE_LEAN.mostM);
  expect(chair).toBeLessThanOrEqual(MOUSE_LEAN.mPerSecond/60);
  expect(dist(w.hands.head.p, seat)).toBeLessThan(1e-6);
  expect(Number(drink.data.fill)).toBeGreaterThan(initial);
  expect(n.wets()).toHaveLength(0);
}, 60000);
