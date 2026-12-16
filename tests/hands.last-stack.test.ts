// B9074: live seed 5, A B B D B B S / A B B D B, latch the top stack, B.
// The call has to use both remaining stacks. A receipt in the other hand for
// a piece now in the pot used to last at least until the showdown.
import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { PlayerInput } from "../src/game/game";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";

it("an all-in must use the latched last stack once, without leaving the hand holding the pot", () => {
  const mouse = mouseHands(config, tablePort);
  let press: PlayerInput | null = null;
  const e = createEngine({ seed: 5, mode: "live", systems: makeSystems({ playerByHands: true }).systems,
    source: { name: "mouse", at(tick, world) {
      const input = mouse.at(tick, world);
      if (press) input.presses.push("move:" + JSON.stringify(press));
      press = null;
      return input;
    } } });
  const w = e.world;
  const turn = () => {
    for (let i = 0; i < 8000 && w.game.pending?.actor !== "You"; i++) e.step(1);
    expect(w.game.pending?.actor).toBe("You");
    expect(w.hands.autoplay).toBe(false);
  };
  const key = (k: string) => {
    const v = w.game.view!;
    // Same live actions as moveOf in src/main.ts, alongside the mouse.
    press = k === "d" ? { do: "knock" } : k === "s" ? { do: "show" } :
      { do: "push_stacks", stacks: k === "a" ? config.game.anteStacks : v.toCallStacks + v.betStacks };
    e.step(1);
  };
  for (const k of "abbdbbsabbdb") { turn(); key(k); }
  turn();
  const last = moneyOf(w.things, "You").sort((a, b) => b.p[1] - a.p[1]);
  expect(last.map(t => t.kind)).toEqual(["stack", "stack"]);
  expect(w.game.view!.toCallStacks).toBe(2);
  expect(w.game.view!.seats.You.dollars).toBe(20);
  const [x, y] = mouse.screenOf(last[0].p)!;
  mouse.push(w.tick, { type: "move", x, y });
  e.step(20);
  mouse.push(w.tick, { type: "down" });
  e.step(90);
  mouse.push(w.tick, { type: "key", code: "Tab", down: true });
  e.step(3);
  mouse.push(w.tick, { type: "key", code: "Tab", down: false });
  mouse.push(w.tick, { type: "up" });
  e.step(35);
  expect(last[0].heldBy).toBe("left");
  expect(w.hands.left.holds).toBe(last[0].id);
  expect(tablePort.pastTheLine(w).money).toEqual([]);
  key("b");
  expect(w.game.happenings.filter(h => h.kind === "move" && h.seat === "You"))
    .toMatchObject([{ move: "call", allIn: true, stacks: 2 }]);
  // Allow the table's payment tick and one subsequent hand step. A latched
  // mouse, controller or tracked grip must not need a second release.
  e.step(2);
  expect(w.hands.left.holds).toBeNull();
  expect(w.hands.left.grip).toBeNull();
  expect(w.hands.more.left.thing).toBeNull();
  expect(w.things.handWas.left.holds).toBeNull();
  e.step(118);
  expect(w.game.view!.seats.You.dollars).toBe(0);
  expect(moneyOf(w.things, "You")).toEqual([]);
  for (const t of last) {
    expect(potOf(w.things).filter(p => p.id === t.id)).toHaveLength(1);
    expect(t.heldBy).toBeNull();
  }
  expect(worthOf(potOf(w.things)) * config.game.stackValue).toBe(w.game.view!.potDollars);
  expect(w.hands.left.holds).toBeNull();
  expect(w.hands.right.holds).toBeNull();
  // This is a one-grip revocation, not a lock on the pot or a ban on
  // attempting to take the money. Both pieces can be aimed at again.
  for (const t of last) {
    expect(tablePort.shape(w, t.id)?.id).toBe(t.id);
    expect(tablePort.near(w, t.p, .1, "left").some(s => s.id === t.id)).toBe(true);
  }
}, 60000);
