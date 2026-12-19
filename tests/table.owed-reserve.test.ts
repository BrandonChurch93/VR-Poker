// A covered column can still be owed. It is neither a spare column for a
// different grip nor one Sal can take through a prop. Only test the table's
// booking here; the hand-step giver below supplies a touch, not an arm solve.
import { expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import type { ManState, Pose, Thing } from "../src/core/world";
import { registerHandSteps } from "../src/scenes/table/handsteps";
import { freeTopsOf, oweOf, owedCash, owedStacksOf, stepOwed, supplyOwedReach, takeNowOf } from "../src/scenes/table/owed";
import { grabNear, hold } from "../src/scenes/table/queries";
import { halfOf, makeThing } from "../src/scenes/table/things";

function table(height = 1) {
  const w = createEngine({ seed: 5, systems: [] }).world;
  const t = w.things;
  const stack = (x: number, n = 0) => makeThing(t, "stack", [x, config.seat.tableHeightM + 0.003 + 0.006 * n, 0.36],
    { owner: "You", data: { spot: "pile", pile: 0 } });
  const column = Array.from({ length: height }, (_, n) => stack(-0.25, n));
  const top = column[height - 1];
  const lighter = makeThing(t, "lighter", [...top.p], { owner: "You" });
  lighter.p[0] += 0.030;
  lighter.p[1] += halfOf(top) + halfOf(lighter);
  supplyOwedReach(t, "Sal", () => true);
  const pay = (stacks: number) => oweOf(t, { to: "house", what: "order", stacks }, 1)!;
  const reserved = (s: Thing) => owedCash(t, s);
  return { w, t, stack, column, top, lighter, pay, reserved };
}

it("reserves the entire covered column, accepts a fresh grip on the lighter and pays once at the next touch", () => {
  const { w, t, column, top, lighter, pay, reserved } = table(3);
  const grip: Pose = { p: [...lighter.p], q: [0, 0, 0, 1] };
  expect(column.map(reserved)).toEqual([false, false, false]);
  const row = pay(3);
  expect(column.map(reserved)).toEqual([true, true, true]);
  expect(freeTopsOf(t)).toEqual([]);
  expect(takeNowOf(t, "Sal")).toBe(0);
  expect(hold(t, top.id, "right", grip)).toBe(false);
  expect(grabNear(t, lighter.p)).toBe(lighter.id);
  const clock = clockNumbers();
  stepOwed(w, 1, clock);
  expect([row.aim, row.take, row.stacks]).toEqual([null, null, 3]);
  expect(hold(t, lighter.id, "right", grip)).toBe(true);
  expect(takeNowOf(t, "Sal")).toBe(3);
  expect(column.map(reserved)).toEqual([true, true, true]);
  const unregister = registerHandSteps("Sal", m => ({ touch: m.actionSince + 2, letGo: m.actionSince + 5, holdAt: () => m.from }));
  try {
    w.men.Sal = { ...w.men.Sal, action: "take the money", variant: 0, actionSince: 2, actionUntil: 12, args: [] } as ManState;
    stepOwed(w, 2, clock);
    stepOwed(w, 3, clock);
    expect([row.aim?.thing, row.stacks, row.takes]).toEqual([top.id, 3, 0]);
    stepOwed(w, 4, clock);
    stepOwed(w, 5, clock);
    expect([owedStacksOf(t), row.takes, lighter.heldBy]).toEqual([0, 1, "right"]);
    expect(t.owedTakes?.map(r => [r.n, r.tick, r.things])).toEqual([[row.n, 4, column.map(s => s.id).reverse()]]);
    expect(column.map(s => s.data.spot)).toEqual(["gone", "gone", "gone"]);
  } finally { unregister(); }
});

it("a covered pile cannot free the only exposed stack; a true surplus can be lifted", () => {
  const { stack, column, pay, reserved, lighter } = table(3);
  const exposed = stack(0.24);
  pay(1);
  expect(reserved(exposed)).toBe(true);
  expect(column.map(reserved)).toEqual([false, false, false]);
  lighter.p[2] += 0.14;
  expect(reserved(exposed)).toBe(false);
  lighter.p[2] -= 0.14;
  const spare = stack(0);
  expect([reserved(exposed), reserved(spare)]).toEqual([false, false]);
  spare.where = "hand";
  spare.heldBy = "left";
  expect([reserved(exposed), reserved(spare)]).toEqual([true, false]);
});

it("the covered stack is needed only if it improves what the particular creditors can collect", () => {
  const { t, top, stack, pay, reserved } = table();
  pay(1);
  oweOf(t, { to: "Vince", what: "fine", stacks: 1 }, 1);
  const shared = stack(0), salOnly = stack(0.22);
  supplyOwedReach(t, "Sal", ([x]) => x >= 0);
  supplyOwedReach(t, "Vince", ([x]) => x <= 0);
  // The shared stack can cover Vince, the right stack can cover Sal.
  expect([reserved(top), reserved(shared), reserved(salOnly)]).toEqual([false, true, true]);
  supplyOwedReach(t, "Vince", ([x]) => x < 0);
  expect([reserved(top), reserved(shared), reserved(salOnly)]).toEqual([true, false, false]);
  supplyOwedReach(t, "Vince", () => false);
  expect(reserved(top)).toBe(false);
});

it("an immovable cover, a prior hold, a travel path and the pot are not a payable column", () => {
  const { top, lighter, pay, reserved } = table();
  pay(1);
  for (const [key, value] of [["broken", true], ["takeSince", 1], ["path", true]] as const) {
    lighter.data[key] = value;
    expect(reserved(top), key).toBe(false);
    delete lighter.data[key];
  }
  lighter.owner = "Vince";
  expect(reserved(top)).toBe(false);
  lighter.owner = null;
  expect(reserved(top)).toBe(true);
  top.heldBy = "left";
  expect(reserved(top)).toBe(false);
  top.heldBy = null;
  top.data.path = true;
  expect(reserved(top)).toBe(false);
  top.data.path = false;
  top.data.spot = "pot";
  expect(reserved(top)).toBe(false);
  top.data.spot = "pile";
  top.p = [0, top.p[1], 0];
  expect(reserved(top)).toBe(false);
});
