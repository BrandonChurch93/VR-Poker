// The visitor pass's plan (tools/lib/visitor-plan.mjs): what a visitor with mouse hands does next, from the
// page's own state. kit/09-QA-GAUNTLET.md, row 3: "One whole hand by mouse hands".
import { describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helper of the tools
import { planOf, looseStacks, pixelOf, moneyHeld, STACK_SPOTS, KNOCK_SPOT, SHOW_SPOT } from "../tools/lib/visitor-plan.mjs";
import { LINE } from "../src/scenes/table/layout";

const R = LINE.radius;
const thing = (id: string, x: number, z: number) => ({ id, p: [x, 0.74, z] });
const mine = [thing("stack.You.1", -0.1, 0.4), thing("stack.You.2", 0, 0.38), thing("stack.You.3", 0.1, 0.42), thing("roll.You.1", 0.2, 0.45), thing("stack.Sal.1", 0, -0.4), thing("fan.You", 0, 0.5)];
const view = (over: object = {}) => ({ handNumber: 1, nightOver: false, nightEndReason: null, stage: "ante", toCallStacks: 0, showdown: null, ...over });
const ask = (what: string, v: object = {}, things = mine) => planOf({ pending: { actor: "You", what }, view: view(v), things, anteStacks: 1, lineRadius: R, hand: 1 });

describe("the visitor's plan", () => {
  it("waits while the night has not started, while nobody is asked and while a man is asked", () => {
    expect(planOf({ pending: null, view: null, things: [], anteStacks: 1, lineRadius: R }).do).toBe("wait");
    expect(planOf({ pending: null, view: view(), things: mine, anteStacks: 1, lineRadius: R }).do).toBe("wait");
    expect(planOf({ pending: { actor: "Sal", what: "ante" }, view: view(), things: mine, anteStacks: 1, lineRadius: R })).toEqual({ do: "wait", why: "Sal: ante" });
  });
  it("antes with the ante's stacks, the player's own loose stacks nearest the line first, never a man's and never a roll", () => {
    expect(ask("ante")).toEqual({ do: "push", why: "ante", stacks: 1, ids: ["stack.You.2"] });
    expect(looseStacks(mine, R)).toEqual(["stack.You.2", "stack.You.1", "stack.You.3"]);
  });
  it("of stacks in a pile the top one is taken first, then the next one down", () => {
    const pile = [0, 1, 2].map((i) => ({ id: `stack.You.${i}`, p: [-0.3, 0.74 + i * 0.006, 0.3] }));
    expect(looseStacks(pile, R)).toEqual(["stack.You.2", "stack.You.1", "stack.You.0"]);
  });
  it("a stack already past the line is not loose", () => {
    expect(looseStacks([...mine, thing("stack.You.4", 0.03, 0.08)], R)).not.toContain("stack.You.4");
  });
  it("checks with a knock where nothing is bet, calls with the stacks it costs where something is", () => {
    expect(ask("turn", { stage: "bet", toCallStacks: 0 })).toEqual({ do: "knock", why: "check" });
    expect(ask("turn", { stage: "bet", toCallStacks: 2 })).toEqual({ do: "push", why: "call", stacks: 2, ids: ["stack.You.2", "stack.You.1"] });
  });
  it("stops by name where a call asks more loose stacks than lie on the player's side", () => {
    const got = ask("turn", { toCallStacks: 4 });
    expect(got.do).toBe("stop");
    expect(got.why).toContain("call asks 4 stacks and 3 lie loose");
  });
  it("keeps all five at the draw, shows at the show, and stops by name at a step it does not play", () => {
    expect(ask("draw").do).toBe("keep");
    expect(ask("show").do).toBe("show");
    expect(ask("stake_keys")).toEqual({ do: "stop", why: 'the player is asked for "stake_keys", which this pass does not play' });
  });
  it("is done when the next hand has started; a night that ends inside the hand before a showdown is a stop", () => {
    expect(ask("ante", { handNumber: 2 }).do).toBe("done");
    expect(ask("ante", { nightOver: true, showdown: { endedBy: "showdown" } }).do).toBe("done");
    expect(ask("ante", { nightOver: true, nightEndReason: "left" }).do).toBe("stop");
  });
  it("every spot for stacks is past the line; the knock and the shown cards are on the player's side of it", () => {
    for (const [x, z] of STACK_SPOTS) expect(Math.hypot(x, z)).toBeLessThan(R - 0.03);
    expect(Math.hypot(KNOCK_SPOT[0], KNOCK_SPOT[1])).toBeGreaterThan(R);
    expect(Math.hypot(SHOW_SPOT[0], SHOW_SPOT[1])).toBeGreaterThan(R);
  });
  it("a point of the picture is a point of the window; the money check is the same sum", () => {
    const box = { left: 10, top: 20, width: 1280, height: 720 };
    expect(pixelOf([-1, 1], box)).toEqual([10, 20]);
    expect(pixelOf([1, -1], box)).toEqual([1290, 740]);
    expect(pixelOf([0, 0], box)).toEqual([650, 380]);
    expect(moneyHeld(400, 400)).toBe(true);
    expect(moneyHeld(400, 399)).toBe(false);
    expect(moneyHeld(Number.NaN, Number.NaN)).toBe(false);
  });
});
