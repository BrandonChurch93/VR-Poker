import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { pathEnd } from "../../src/scenes/table/cards";
import { bringBackStrays, hold } from "../../src/scenes/table/queries";
import { sidePose } from "../../src/scenes/table/side-reach";
import { makeThing } from "../../src/scenes/table/things";

function setup() {
  const w = emptyWorld(config, 1987);
  const ten = (x: number) => makeThing(w.things, "stack", [x, .003, .41], {
    where: "floor", owner: "You", data: { spot: "pile", pile: 0, stackExit: 0 },
  });
  const t = ten(-.94);
  const step = (tick: number) => bringBackStrays(w.things, tick, clockNumbers(), "floor", w.men.Vince);
  return { w, t, ten, step };
}

it("the last floor sample still belongs to the player; the wrist withdraws without the ten", () => {
  const { w, t, step } = setup();
  for (let i = 45; i <= 87; i++) {
    expect(step(i)).toEqual([]);
    expect(t.where).toBe("floor");
    expect(t.p).toEqual([-.94, .003, .41]);
    expect(t.data.path).not.toBe(true);
  }
  expect(sidePose(w, 88)?.share).toBe(1);
  expect(hold(w.things, t.id, "left", { p: [-.88, .05, .4], q: [0, 0, 0, 1] })).toBe(true);
  for (let i = 88; i < 135; i++) expect(step(i)).toEqual([]);
  expect(sidePose(w, 135)).toBeUndefined();
  expect(t.data.sideSince).toBeUndefined();
  expect(t.heldBy).toBe("left");
  expect(w.things.happened.some(e => e.what === "came_back")).toBe(false);
});

it("an occupied right hand does not reserve or delay a normal return", () => {
  const { w, t, step } = setup();
  w.men.Vince.carried.push({ hand: "R", what: "glass", from: [0, 0, 0] });
  expect(step(45)).toEqual([t.id]);
  expect(sidePose(w, 50)).toBeUndefined();
  expect(pathEnd(t)).toBe(180);
});

it("only one stack can reserve the right hand", () => {
  const { t, ten, step } = setup();
  const other = ten(-.78);
  expect(step(45)).toEqual([other.id]);
  expect(t.data.sideSince).toBe(45);
  expect(other.data.sideSince).toBeUndefined();
  expect(pathEnd(other)).toBe(180);
});
