// The last stack is still visible while the dealer reaches for it. A failed
// attempt to pick it up must not become another action when the stack moves.
import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { stillInputs, type Vec3 } from "../src/core/world";
import { handsSystem, tablePort } from "../src/hands";
import { add, sub } from "../src/hands/math";
import { pinchPointLocal } from "../src/hands/skeleton";
import { controllerHands, GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { mouseHands, type MouseEvent } from "../src/hands/sources/mouse";
import { oweOf, supplyOwedReach } from "../src/scenes/table/owed";
import { grabNear } from "../src/scenes/table/queries";
import { makeThing } from "../src/scenes/table/things";

function setup() {
  const engine = createEngine({ seed: 5, systems: [handsSystem(tablePort)], before: w => { w.ui.screen = "seated"; } });
  const w = engine.world;
  const y = config.seat.tableHeightM + 0.003;
  const stack = makeThing(w.things, "stack", [-0.26, y, 0.34], { owner: "You", data: { spot: "pile", pile: 0 } });
  const lighter = makeThing(w.things, "lighter", [-0.22, y + 0.01, 0.34], {});
  stack.asleep = lighter.asleep = true;
  supplyOwedReach(w.things, "Sal", () => true);
  const pay = () => oweOf(w.things, { to: "house", what: "lighter", stacks: 1 }, w.tick);
  return { engine, w, stack, lighter, pay };
}

it("a paid stack blocks a reach through it, not a fresh reach beside it", () => {
  const { w, stack, lighter, pay } = setup();
  expect(grabNear(w.things, stack.p)).toBe(stack.id);
  pay();
  expect(grabNear(w.things, stack.p)).toBeNull();
  expect(grabNear(w.things, lighter.p)).toBe(lighter.id);
  expect(tablePort.near(w, stack.p, 0.09, "left").map(s => s.id)).toEqual([lighter.id]);
  expect(tablePort.all(w).some(s => s.id === stack.id)).toBe(false);
});

for (const side of ["left", "right"] as const) {
  it(side + " controller: the refused squeeze cannot catch the lighter, even after collection", () => {
    const { engine, w, stack, lighter, pay } = setup();
    pay();
    const idle = stillInputs(w.tick, config);
    const rest = { grip: null, trigger: 0, squeeze: 0 };
    let at: Vec3 = add(stack.p, [0, 0.023, 0]);
    let trigger = 0;
    engine.setSource(controllerHands(() => {
      const p = sub(at, add(GRIP_TO_WRIST, pinchPointLocal(side)));
      const active = { grip: { p, q: [0, 0, 0, 1] as [number, number, number, number] }, trigger, squeeze: 0 };
      return { head: idle.head, left: side === "left" ? active : rest, right: side === "right" ? active : rest };
    }, idle));
    engine.step(60);
    trigger = 1;
    engine.step(1);
    expect(w.hands[side].holds).toBeNull();
    expect(stack.heldBy).toBeNull();
    // Reproduce collection one tick into the close window. The hand is
    // still squeezed and the lighter is now the nearest free thing.
    stack.where = "away";
    at = add(lighter.p, [0, 0.018, 0]);
    for (let i = 0; i < 24; i++) {
      engine.step(1);
      expect(w.hands[side].holds).toBeNull();
    }
    trigger = 0;
    engine.step(18);
    trigger = 1;
    engine.step(18);
    expect(w.hands[side].holds).toBe(lighter.id);
  });
}

for (const target of ["paid", "empty", "lighter", "unpaid", "lighter free"] as const) {
  it("mouse: press and drag on " + target, () => {
    const { engine, w, stack, lighter, pay } = setup();
    if (target !== "unpaid" && target !== "lighter free") pay();
    const mouse = mouseHands(config, tablePort);
    engine.setSource(mouse);
    const send = (event: MouseEvent, ticks: number) => { mouse.push(w.tick, event); engine.step(ticks); };
    engine.step(20);
    send({ type: "key", code: "Tab", down: true }, 2);
    send({ type: "key", code: "Tab", down: false }, 20);
    const aimLighter = target === "lighter" || target === "lighter free";
    const [x, y] = target === "empty" ? [0.68, 0.63] : mouse.screenOf(aimLighter ? lighter.p : stack.p)!;
    expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThan(1);
    send({ type: "move", x, y }, 30);
    const before = [...w.hands.head.q];
    send({ type: "down" }, 72);
    const holds = () => [w.hands.left.holds, w.hands.right.holds].filter(Boolean);
    if (target === "unpaid" || aimLighter) {
      expect(holds()).toEqual([aimLighter ? lighter.id : stack.id]);
      return;
    }
    expect(holds()).toEqual([]);
    send({ type: "move", x: x + 0.24, y: y - 0.15 }, 18);
    expect(holds()).toEqual([]);
    if (target === "empty") expect(w.hands.head.q).not.toEqual(before);
    else expect(w.hands.head.q).toEqual(before);
    send({ type: "up" }, 12);
    expect(holds()).toEqual([]);
  });
}
