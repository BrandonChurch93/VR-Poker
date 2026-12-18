// Real night, paid order, no reach key or injected moves. In contrast to
// hands.mouse-bought-glass this is the FIRST night and a right-hand pickup.
import { expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { add, dist, sub } from "../src/hands/math";
import { graspPose } from "../src/hands/poses";
import { BOUND } from "../src/hands/reach";
import { shoulderOf } from "../src/hands/sleeve";
import { mouseHands, MOUSE_LEAN } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { halfOf, radiusOf } from "../src/scenes/table";
import { getHouseCardLayout } from "../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../src/shop/touch";

it("leans to a paid glass only on a sustained press, leaving the other drink in place", { timeout: 160000 }, () => {
  const n = startNight({ preset: "night.first", seed: 1987, autoplay: false, byHands: true });
  const w = n.engine.world, v = gameViews["room.v1"], aspect = 16 / 9;
  const mouse = mouseHands(config, tablePort, { ahead: sub(v.aim, v.from), aspect, fovDegrees: eyesFovDegrees(config, aspect) });
  n.setSource(mouse);
  const item = (id: string) => w.things.list.find(t => t.id === id)!;
  let spends = 0, maxStep = 0, steps = 0;
  let measure = false, far = 0, headStep = 0, wristStep = 0, most = 0;
  const seated: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
  const lean = () => sub(w.hands.head.p, seated);
  let last: Vec3 | undefined, prior: Vec3 | undefined;
  const step = (count = 1) => {
    for (let i = 0; i < count; i++) {
      const before = measure ? { left: [...w.hands.left.wrist.p] as Vec3, right: [...w.hands.right.wrist.p] as Vec3 } : undefined;
      const head = measure ? lean() : undefined;
      n.engine.step();
      spends += w.shop.spends.length;
      if (before && head) {
        headStep = Math.max(headStep, dist(head, lean()));
        most = Math.max(most, Math.hypot(...lean()));
        for (const side of ["left", "right"] as const) {
          wristStep = Math.max(wristStep, dist(before[side], w.hands[side].wrist.p));
          const arm = dist(w.hands[side].wrist.p, add(shoulderOf(side, config), lean()));
          far = Math.max(far, arm);
        }
        // Both tumblers stay upright. Intersect this step with the interval
        // below the first rim, then check the nearest point on that segment.
        // A collision between simulation ticks matters to the drawn frame too.
        const g = item("bought.1"), first = item("glass.You");
        expect(first.p).toEqual(original);
        const a = prior ?? g.p, b = g.p;
        const rim = first.p[1] + halfOf(first) + halfOf(g) - 1e-6;
        if (Math.min(a[1], b[1]) < rim) {
          const lo = a[1] > rim ? (rim - a[1]) / (b[1] - a[1]) : 0;
          const hi = b[1] > rim ? (rim - a[1]) / (b[1] - a[1]) : 1;
          const x = a[0] - first.p[0], z = a[2] - first.p[2], dx = b[0] - a[0], dz = b[2] - a[2];
          const t = Math.max(lo, Math.min(hi, -(x * dx + z * dz) / (dx * dx + dz * dz || 1)));
          expect(Math.hypot(x + t * dx, z + t * dz), "glass crossover at " + w.tick)
            .toBeGreaterThanOrEqual(radiusOf(g) + radiusOf(first) - 1e-6);
        }
        prior = [...g.p];
      }
      const g = item("bought.1");
      if (!g || (!g.data.path && !last)) continue;
      const down = Number(g.data.pathT0) + Number(g.data.pathFly);
      if (w.tick - 1 < down) continue;
      if (last) {
        const d = dist(last, g.p);
        expect(d).toBeGreaterThan(0);
        maxStep = Math.max(maxStep, d);
        steps++;
      }
      // layAt clears path on the final tick. Include that step exactly once.
      last = g.data.path ? [...g.p] : undefined;
    }
  };
  let prev = [0, 1 - 1000 / 720];
  const move = (p: Vec3) => {
    const xy = mouse.screenOf(p);
    if (!xy || !xy.every(x => Math.abs(x) <= 1)) throw Error("Off screen at " + w.tick);
    for (let i = 1; i <= 4; i++) {
      const toward = (j: number) => prev[j] + (xy[j] - prev[j]) * i / 4;
      mouse.push(w.tick, { type: "move", x: toward(0), y: toward(1) });
      step(5);
    }
    prev = xy;
  };
  const key = (code: "Tab" | "KeyF") => {
    for (const down of [true, false]) { mouse.push(w.tick, { type: "key", code, down }); step(); }
  };
  const press = (type: "down" | "up", ticks: number) => { mouse.push(w.tick, { type }); step(ticks); };
  const tap = (name: string) => {
    const { regions } = getHouseCardLayout(cardStateOfWorld(w), config);
    const [l, t, r, b] = regions.find(x => x.press === name)!.uv;
    move(cardPointOfUv(cardPoseOfWorld(w)!, (l + r) / 2, (t + b) / 2));
    step(10); press("down", 8); press("up", 90);
  };
  while (w.game.pending?.actor !== "You" && w.tick < 7200) step();
  expect(w.game.pending?.actor).toBe("You");
  expect(w.game.view?.stage).toBe("ante");
  expect(w.game.view?.seats.You.cards).toHaveLength(0);
  const dollars = w.game.view!.seats.You.dollars;
  const original: Vec3 = [...item("glass.You").p];
  move(item("house_card").p); step(20);
  press("down", 60); key("KeyF"); step(60); key("Tab"); step(10); press("up", 30);
  tap("shop.tile:glass"); tap("shop.buy");
  while (!w.shop.bought.length && w.tick < 7800) step();
  step(2);
  expect(w.shop.bought).toHaveLength(1);
  const id = w.shop.bought[0].uid;
  expect(id).toBe("bought.1");
  const g = item(id), at: Vec3 = [...g.p];
  key("Tab"); move(item("house_card").p); press("down", 10); key("KeyF"); step(60);
  move([.005, .74, .286]); step(60); press("up", 100); move([.30, .74, .32]); step(60);
  expect(item("house_card").heldBy).toBeNull();
  expect(item(id).p).toEqual(at);
  const grasp = graspPose("right", config, tablePort.shape(w, id)!);
  const reach = dist(grasp.p, shoulderOf("right", config));
  expect(spends).toBe(1);
  expect(w.game.view!.seats.You.dollars).toBe(dollars - 10);
  expect(reach).toBeGreaterThan(BOUND.armM);
  expect(reach).toBeLessThan(BOUND.armM + MOUSE_LEAN.mostM);
  expect(steps).toBe(Math.round(config.table.serve.pushSeconds * clockNumbers().tickHz));
  expect(maxStep).toBeLessThan(.03);
  move(at); step(30);
  expect(mouse.active()).toBe("right");
  expect(Math.hypot(...lean())).toBeLessThan(1e-6);
  measure = true;
  press("down", 2);
  press("up", 15);
  expect(most).toBeLessThan(1e-6);
  expect(w.hands.right.holds).toBeNull();
  press("down", 12);
  expect(Math.hypot(...lean())).toBeGreaterThan(.01);
  press("up", 100);
  expect(w.hands.right.holds).toBeNull();
  expect(item(id).p).toEqual(at);
  expect(Math.hypot(...lean())).toBeLessThan(1e-6);
  press("down", 17);
  mouse.push(w.tick, { type: "cancel" });
  step(100);
  expect(w.hands.right.holds).toBeNull();
  expect(item(id).p).toEqual(at);
  expect(Math.hypot(...lean())).toBeLessThan(1e-6);
  press("down", 160);
  expect(w.hands.right.holds).toBe(id);
  expect(w.hands.left.holds).toBeNull();
  expect(Math.hypot(...lean())).toBeLessThan(1e-6);
  expect(item(id).heldBy).toBe("right");
  expect(item(id).data.broken).not.toBe(true);
  expect(item("glass.You").p).toEqual(original);
  press("up", 140);
  expect(far).toBeLessThanOrEqual(BOUND.armM + 1e-6);
  expect(headStep).toBeLessThanOrEqual(MOUSE_LEAN.mPerSecond / clockNumbers().tickHz + 1e-6);
  expect(most).toBeLessThanOrEqual(MOUSE_LEAN.mostM);
  expect(wristStep).toBeLessThan(.035);
  expect(w.hands.right.holds).toBeNull();
  expect(w.hands.left.holds).toBeNull();
  expect(item(id).heldBy).toBeNull();
  expect(item(id).where).toBe("table");
  expect(item(id).data.broken).not.toBe(true);
  expect(item("glass.You").p).toEqual(original);
  expect(w.game.view!.seats.You.dollars).toBe(dollars - 10);
  expect(spends).toBe(1);
});
