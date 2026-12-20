import { expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { clearances, underFelt } from "../../src/hands/bench";
import { add, dist, sub } from "../../src/hands/math";
import { shoulderOf } from "../../src/hands/sleeve";
import { mouseHands, mouseKeys, type MouseDo } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";

// Same paid order and guide inputs as shop.seated-18. Check the entire empty
// approach, not just the grip, the seated return or a single historic peak.
for (const side of ["right", "left"] as const) {
  it(`keeps the empty ${side} wrist on the arm through the leaned extinguisher pickup`, () => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    const w = night.engine.world, view = gameViews["room.v1"];
    const mouse = mouseHands(config, tablePort, {
      aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9), ahead: sub(view.aim, view.from),
    });
    let calls = 0;
    night.setSource({
      name: mouse.name,
      at(tick, world) {
        const input = mouse.at(tick, world);
        if (calls++ === 30) input.presses.push("shop.buy:extinguisher");
        return input;
      },
    });
    const step = (n: number) => night.engine.step(n);
    const item = () => w.things.list.find(t => t.id === "bought.1")!;
    for (let i = 0; i < 2600 && !item()?.asleep; i++) step(1);
    expect(w.shop.bought.map(b => [b.uid, b.item])).toEqual([["bought.1", "extinguisher"]]);
    expect(item()).toMatchObject({ kind: "extinguisher", owner: "You", where: "table", asleep: true });
    const start: Vec3 = [...item().p];
    let x = 0, y = -0.2;
    const point = (ticks: number) => {
      const [tx, ty] = mouse.screenOf(item().p)!;
      expect(Math.max(Math.abs(tx), Math.abs(ty))).toBeLessThan(1);
      const a = x, b = y;
      for (let i = 1; i <= ticks; i++) {
        x = a + (tx - a) * i / ticks;
        y = b + (ty - b) * i / ticks;
        mouse.push(w.tick, { type: "move", x, y });
        step(1);
      }
      step(10);
    };
    const key = (what: MouseDo, down: boolean) =>
      mouse.push(w.tick, { type: "key", code: mouseKeys.keys.find(k => k.do === what)!.codes[0]!, down });
    if (side === "left") {
      key("switch", true); step(2); key("switch", false); step(10);
    }
    point(24);
    key("lean", true); step(60);
    point(18); point(6);
    const press = w.tick + 1;
    mouse.push(w.tick, { type: "down" });
    const seat: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
    const hand = w.hands[side];
    let previous: Vec3 = [...hand.wrist.p];
    let maxReach = 0, peak = 0, maxStep = 0, steps = 0, drift = 0;
    let wrists = Infinity, hands = Infinity, head = Infinity, under = -Infinity;
    const past: number[] = [];
    for (let i = 0; i < 150 && !hand.holds; i++) {
      step(1);
      const p = hand.wrist.p;
      const shoulder = add(shoulderOf(side, config), sub(w.hands.head.p, seat));
      const reach = dist(p, shoulder);
      if (reach > maxReach) { maxReach = reach; peak = w.tick; }
      if (reach > 0.562) past.push(w.tick);
      maxStep = Math.max(maxStep, dist(previous, p));
      previous = [...p];
      const gap = clearances(w);
      wrists = Math.min(wrists, dist(w.hands.left.wrist.p, w.hands.right.wrist.p));
      hands = Math.min(hands, gap.hands);
      head = Math.min(head, gap.head);
      under = Math.max(under, underFelt(w, { port: tablePort }));
      if (!hand.holds) {
        drift = Math.max(drift, dist(start, item().p));
        steps++;
      }
    }
    const hold = w.tick;
    console.log({ side, press, hold, steps, maxReach, peak, past, maxStep, wrists, hands, head, under, drift });
    expect(hand.holds).toBe(item().id);
    expect(item().heldBy).toBe(side);
    expect([press, hold, steps]).toEqual(side === "right" ? [967, 1027, 60] : [979, 1029, 50]);
    key("lean", false); step(90);
    expect(hand.holds).toBe(item().id);
    expect(hand.gripBlend).toBe(1);
    expect(dist(w.hands.head.p, seat)).toBeLessThan(1e-6);
    expect(drift).toBeLessThan(1e-6);
    expect(wrists).toBeGreaterThanOrEqual(0.2 - 1e-6);
    expect(Math.min(hands, head)).toBeGreaterThan(0);
    expect(under).toBeLessThanOrEqual(1e-6);
    expect(maxStep).toBeLessThanOrEqual(2.2 / 60 + 1e-6);
    expect(past, `peak ${maxReach} m on ${peak}`).toEqual([]);
  }, 60_000);
}
