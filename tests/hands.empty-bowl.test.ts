// Empty means no new peanut, not "give me the next thing in reach".
import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { stillInputs, type Vec3 } from "../src/core/world";
import { controllerHands, GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { handsSystem, tablePort } from "../src/hands";
import { add, qAxis, rot, sub } from "../src/hands/math";
import { mouseHands, mouseKeys, type MouseDo, type MouseEvent } from "../src/hands/sources/mouse";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { HAND, makeThing, system } from "../src/scenes/table";

const delivered = (settings = config) => {
  const e = createEngine({ seed: 2, config: settings, systems: [handsSystem(tablePort), system], before: w => { w.ui.screen = "seated"; } });
  const w = e.world;
  e.step(2);
  w.shop.serve = { uid: "bought.1", item: "peanuts", phase: "sliding", since: w.tick - 1 };
  e.step(Math.ceil(settings.shop.slideAcrossSeconds * settings.clock.tickHz) + 3);
  w.shop.serve = null;
  return { e, w, bowl: w.things.list.find(t => t.id === "bought.1")! };
};

it("mouse: take and eat the last nut, then a second click in the empty opening takes neither bowl nor adjacent whiskey", () => {
  const one = { ...config, shop: { ...config.shop, peanutsPerBowl: 1 } };
  const { e, w, bowl: b } = delivered(one);
  const { aim, from } = gameViews["room.v1"];
  const m = mouseHands(one, tablePort, { ahead: sub(aim, from), aspect: 16 / 9, fovDegrees: eyesFovDegrees(one, 16 / 9) });
  e.setSource(m);
  const send = (event: MouseEvent, ticks: number) => { m.push(w.tick, event); e.step(ticks); };
  const key = (what: MouseDo, down: boolean, ticks: number) =>
    send({ type: "key", code: mouseKeys.keys.find(k => k.do === what)!.codes[0], down }, ticks);
  const aimAtBowl = () => {
    const [x, y] = m.screenOf(add(b.p, [0, 0.025, 0]))!;
    expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThan(1);
    send({ type: "move", x, y }, 24);
  };
  aimAtBowl();
  key("lean", true, 55);
  aimAtBowl();
  send({ type: "down" }, 72);
  expect(w.hands.right.holds).toBe("peanut.0");
  expect(b.data.peanutsLeft).toBe(0);
  key("turn", true, 2);
  key("turn", false, 50);
  send({ type: "up" }, 45);
  expect(w.things.made["peanut.eaten"]).toBe(1);
  aimAtBowl();
  m.push(w.tick, { type: "down" });
  for (let i = 0; i < 72; i++) {
    e.step(1);
    expect(w.hands.right.holds).toBeNull();
  }
  expect(w.things.made.peanut).toBe(1);
  expect(b.data.peanutsLeft).toBe(0);

  // Another one really is on the felt, just outside the wall. A center press
  // must not take it through the bowl, but a direct press on it still works.
  send({ type: "up" }, 45);
  const beside = makeThing(w.things, "peanut", add(b.p, [-0.054, -0.019, 0.054]), { where: "table" });
  aimAtBowl();
  send({ type: "down" }, 72);
  expect(w.hands.right.holds).toBeNull();
  expect(beside.where).toBe("table");
  send({ type: "up" }, 45);
  const [x, y] = m.screenOf(beside.p)!;
  send({ type: "move", x, y }, 24);
  send({ type: "down" }, 72);
  expect(w.hands.right.holds).toBe(beside.id);
  expect(w.things.made.peanut).toBe(2);
  expect(b.data.peanutsLeft).toBe(0);
});

for (const side of ["left", "right"] as const) {
  for (const target of ["center", "felt"] as const) it(`${side} controller: a nut outside the empty bowl, closing on ${target}`, () => {
    const { e, w, bowl } = delivered();
    bowl.data.peanutsLeft = 0;
    const q = qAxis([0, 1, 0], side === "left" ? -Math.PI / 2 : Math.PI / 2);
    const beside = makeThing(w.things, "peanut", add(bowl.p, [0, -0.019, 0.076]), { where: "table" });
    const at = target === "center" ? add(bowl.p, [0, 0.020, 0]) : add(beside.p, [0, 0.023, 0]);
    const begin = w.tick, idle = stillInputs(begin, config);
    const rest = { grip: null, trigger: 0, squeeze: 0 };
    e.setSource(controllerHands(tick => {
      const t = tick - begin;
      const point = add(at, [0, Math.max(0, (45 - t) * 0.005), 0]);
      const grip = { p: sub(point, rot(q, add(HAND.gripOffset, GRIP_TO_WRIST))), q };
      const active = { grip, trigger: t >= 55 ? 1 : 0, squeeze: 0 };
      return { head: idle.head, left: side === "left" ? active : rest, right: side === "right" ? active : rest };
    }, idle));
    e.step(55);
    expect(beside.where).toBe("table");
    expect(tablePort.emptyBowlAt!(w, w.hands[side].wrist, side)).toBe(target === "center" ? bowl.id : null);
    e.step(18);
    expect(w.hands[side].holds).toBe(target === "center" ? null : beside.id);
    expect(w.things.made.peanut).toBe(1);
    expect(bowl.data.peanutsLeft).toBe(0);
  });

  for (const action of ["empty", "loose", "named", "rim", "other"] as const) it(`${side} emulated controller, ${action}`, () => {
    const { e, w, bowl } = delivered();
    bowl.data.peanutsLeft = 0;
    const begin = w.tick;
    const idle = stillInputs(begin, config);
    const other = side === "left" ? "right" : "left";
    const origin: Vec3 = [...bowl.p];
    const controller = (point: Vec3, shut: boolean) => ({
      grip: { p: sub(sub(point, HAND.gripOffset), GRIP_TO_WRIST), q: [0, 0, 0, 1] as [number, number, number, number] },
      trigger: shut ? 1 : 0, squeeze: 0,
    });
    const move = controllerHands(tick => {
      const t = tick - begin;
      const active = controller(add(bowl.p, [0, 0.03 + Math.max(0, (45 - t) * 0.005), action === "rim" ? 0.08 : 0]), t >= 55);
      const rest = action === "other" ? controller(add(origin, [0, 0.03 + Math.max(0, (36 - t) * 0.005), 0.08]), t >= 43) : { grip: null, trigger: 0, squeeze: 0 };
      return { head: idle.head, left: side === "left" ? active : rest, right: side === "right" ? active : rest };
    }, idle);
    // A scripted source can also ask for an explicit id, even here.
    e.setSource({ name: move.name, at(tick, world) {
      const input = move.at(tick, world);
      if (action === "named" && tick >= begin + 55) input.hands[side].holds = "die.at.rim";
      if (action === "other" && tick >= begin + 43) input.hands[other].holds = bowl.id;
      return input;
    } });
    e.step(55);
    if (action === "other") expect(w.hands[other].holds).toBe(bowl.id);
    expect(tablePort.emptyBowlAt!(w, w.hands[side].wrist, side)).toBe(action === "rim" ? null : bowl.id);
    const loose = action === "loose" ? makeThing(w.things, "peanut", add(bowl.p, [0, 0.03, 0]), { where: "air" }) : null;
    if (action !== "loose" && action !== "rim") makeThing(w.things, "die", add(bowl.p, [0, 0.03, 0]), { where: "air", id: "die.at.rim" });
    const before = w.things.made.peanut ?? 0;
    e.step(20);
    expect(w.hands[side].holds).toBe(action === "named" ? "die.at.rim" : action === "rim" ? bowl.id : loose?.id ?? null);
    expect(w.hands[other].holds).toBe(action === "other" ? bowl.id : null);
    expect(w.things.made.peanut ?? 0).toBe(before);
    expect(bowl.data.peanutsLeft).toBe(0);
  });
}
