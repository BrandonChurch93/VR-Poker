import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { makeSystems } from "../../src/core/systems";
import type { Vec3 } from "../../src/core/world";
import { add, dist } from "../../src/hands/math";
import { headLean, shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { mouseHands, MOUSE_LEAN } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";

const hz = config.clock.tickHz;
const arm = SLEEVE.upperArmM + SLEEVE.forearmM;
const sides = ["right", "left"] as const;

for (const active of sides) for (const swap of [false, true]) {
  it(`empty ${active} hover, E up${swap ? " with Tab" : ""}: follow both shoulders back`, () => {
    const { systems } = makeSystems({ playerByHands: true });
    const engine = createEngine({ seed: 2, systems });
    const { world } = engine;
    const mouse = mouseHands(config, tablePort);
    engine.setSource(mouse);
    for (let i = 0; i < 120 * hz && world.game.pending?.actor !== "You"; i++) engine.step(1);
    expect(world.game.pending?.actor).toBe("You");
    const key = (code: string, down: boolean) => mouse.push(world.tick, { type: "key", code, down });
    const tab = () => { key("Tab", true); key("Tab", false); };
    if (active === "left") tab();
    const aim: Vec3 = [active === "right" ? 0.12 : -0.12, config.seat.tableHeightM, -0.27];
    const [x, y] = mouse.screenOf(aim)!;
    expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThan(1);
    mouse.push(world.tick, { type: "move", x, y });
    const head = world.hands.head.p;
    const step = (phase: string) => {
      let source = 0, wrist = 0, stride = 0, travel = 0, gap = Infinity;
      for (let tick = 0; tick < hz; tick++) {
        const before = sides.map(side => world.hands[side].wrist.p);
        const eye = world.hands.head.p;
        engine.step(1);
        const hands = world.hands;
        const lean = headLean(world) ?? [0, 0, 0];
        travel = Math.max(travel, dist(eye, hands.head.p));
        gap = Math.min(gap, dist(hands.left.wrist.p, hands.right.wrist.p));
        for (const [i, side] of sides.entries()) {
          expect(hands[side].holds).toBeNull();
          const shoulder = add(shoulderOf(side), lean);
          source = Math.max(source, dist(shoulder, hands.more[side].real.p));
          wrist = Math.max(wrist, dist(shoulder, hands[side].wrist.p));
          stride = Math.max(stride, dist(before[i], hands[side].wrist.p));
        }
      }
      console.log(JSON.stringify({ active, swap, x, y, phase, arm, source, wrist, stride, gap, travel, lean: dist(head, world.hands.head.p) }));
      expect.soft(source).toBeLessThanOrEqual(arm);
      expect.soft(wrist).toBeLessThanOrEqual(arm);
      expect.soft(stride).toBeLessThanOrEqual(2.2 / hz);
      expect.soft(gap).toBeGreaterThanOrEqual(0.2);
      expect.soft(travel).toBeLessThanOrEqual(MOUSE_LEAN.mPerSecond / hz + 1e-7);
    };
    step("point");
    expect(mouse.active()).toBe(active);
    key("KeyE", true);
    step("lean");
    expect(dist(head, world.hands.head.p)).toBeCloseTo(MOUSE_LEAN.mostM, 6);
    key("KeyE", false);
    if (swap) tab();
    step("release");
    expect(mouse.active() === active).toBe(!swap);
    expect(world.hands.head.p).toEqual(head);
    expect(mouse.screenOf(aim)).toEqual([x, y]);
  });
}
