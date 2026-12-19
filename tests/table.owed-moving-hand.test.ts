import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { oweOf, owedCash, owedStacksOf, supplyOwedReach } from "../src/scenes/table/owed";
import { makeThing } from "../src/scenes/table/things";

it("rechecks the collector's reach even if the stack and the registered reader stay put", () => {
  const things = createEngine({ seed: 5, systems: [] }).world.things;
  const stack = makeThing(things, "stack", [-0.25, config.seat.tableHeightM + 0.003, 0.36],
    { owner: "You", data: { spot: "pile", pile: 0 } });
  const position = [...stack.p];
  let inReach = true;
  supplyOwedReach(things, "Sal", () => inReach);
  oweOf(things, { to: "house", what: "order", stacks: 1 }, 1);

  const reservation = [true, false, true, false].map(reachable => {
    inReach = reachable;
    return owedCash(things, stack);
  });
  expect(reservation).toEqual([true, false, true, false]);
  expect(stack.p).toEqual(position);
  expect(owedStacksOf(things)).toBe(1);
});
