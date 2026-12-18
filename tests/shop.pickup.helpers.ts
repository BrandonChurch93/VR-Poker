// Desktop pickup probes use the player's real input path. Only the initial orders
// are pressed by name. Nothing writes a position, a hand, a bet or a game stage.
import { expect } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { HandSide, InputSource, Thing, Vec3 } from "../src/core/world";
import { rot } from "../src/hands/math";
import { PUSH, mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { kindOf, plainRadius } from "../src/scenes/table/kinds";

export const delta = (p: Vec3, q: Vec3) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);

export function pickupNight(orders: [number, string][]) {
  const { aim, from } = gameViews["room.v1"];
  const ahead: Vec3 = [aim[0] - from[0], aim[1] - from[1], aim[2] - from[2]];
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
  const night = startNight({ preset: "night.later", seed: 1987, autoplay: false });
  const { world } = night.engine;
  let calls = 0;
  const source: InputSource & { gripBlend: number } = {
    name: mouse.name, gripBlend: 1,
    at(tick, w) {
      const inputs = mouse.at(tick, w);
      for (const [when, item] of orders) if (calls === when) inputs.presses.push("shop.buy:" + item);
      calls++;
      return inputs;
    },
  };
  night.setSource(source);
  const step = (k: number) => { for (let i = 0; i < k; i++) night.engine.step(1); };
  const button = (type: "down" | "up") => mouse.push(world.tick, { type });
  const key = (what: MouseDo, down: boolean) => {
    const code = mouseKeys.keys.find(k => k.do === what)!.codes[0]!;
    mouse.push(world.tick, { type: "key", code, down });
  };
  function activate(side: HandSide) {
    if (mouse.active() !== side) {
      key("switch", true); step(2);
      key("switch", false); step(10);
    }
    expect(mouse.active()).toBe(side);
  }
  let x = 0, y = -0.2;
  function go(tx: number, ty: number, ticks: number) {
    const x0 = x, y0 = y;
    for (let i = 1; i <= ticks; i++) {
      x = x0 + ((tx - x0) * i) / ticks;
      y = y0 + ((ty - y0) * i) / ticks;
      mouse.push(world.tick, { type: "move", x, y });
      step(1);
    }
  }
  function point(p: Vec3, ticks: number, edge = 1) {
    const screen = mouse.screenOf(p);
    if (!screen || !screen.every(n => Number.isFinite(n) && Math.abs(n) <= edge))
      throw new Error("Unreachable screen point at tick " + world.tick + ": " + p + " -> " + screen);
    go(screen[0], screen[1], ticks);
  }
  function holder(t: Thing) {
    return world.hands.right.holds === t.id ? "right" : world.hands.left.holds === t.id ? "left" : null;
  }
  function grip(side: HandSide): Vec3 {
    const { p, q } = world.hands[side].wrist;
    const off = rot(q, PUSH.grip);
    return [p[0] + off[0], p[1] + off[1], p[2] + off[2]];
  }

  // Apply the empty-palm test in table/queries.pushWith independently at every
  // tick. A momentary push counts even if the prop later returns to its mark.
  function take(t: Thing, label: string) {
    const shape = kindOf(t.kind);
    const halfY = shape.size[1] / 2, reach = PUSH.radiusM + plainRadius(shape);
    const start: Vec3 = [...t.p];
    const previous = { left: grip("left"), right: grip("right") };
    button("down");
    for (let tick = 1; tick <= 240; tick++) {
      const [x0, y0, z0] = t.p;
      step(1);
      for (const side of ["left", "right"] as const) {
        const now = grip(side), was = previous[side];
        const mx = now[0] - was[0], mz = now[2] - was[2];
        const dx = x0 - now[0], dz = z0 - now[2];
        if (world.hands[side].holds === null && Math.hypot(mx, mz) >= 1e-6 &&
            Math.abs(y0 - now[1]) <= halfY + PUSH.belowM &&
            Math.hypot(dx, dz) <= reach && dx * mx + dz * mz > 0)
          throw new Error(label + ": " + side + " palm pushes " + t.id + " at +" + tick);
        previous[side] = now;
      }
      const hand = holder(t);
      if (hand) {
        if (process.env.RAIL_ROWS) console.log(label, t.id, hand, tick);
        return { hand, tick };
      }
      if (delta(t.p, start) > 0.0001)
        throw new Error(label + ": unheld " + t.id + " moved over 0.1 mm at +" + tick);
    }
    return null;
  }
  function release(t: Thing, max: number, after: number) {
    button("up"); step(1);
    for (let i = 0; i < max && (holder(t) || !t.asleep); i++) step(1);
    step(after);
    expect([t.where, t.heldBy, holder(t)], t.id + " after release").toEqual(["table", null, null]);
  }
  return { world, mouse, step, button, key, activate, go, point, holder, take, release };
}
