import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { Vec3 } from "../src/core/world";
import type { PlayerInput } from "../src/game/game";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";

it("a canceled ten can clear the pot on its next stroke, even after a mid-lift restore", () => {
  // Same live setup as hands.last-stack. Once only two tens remain, use
  // only the seated mouse; no more shortcuts or player actions.
  let mouse = mouseHands(config, tablePort), press: PlayerInput | null = null;
  const e = createEngine({ seed: 5, mode: "live", systems: makeSystems({ playerByHands: true }).systems,
    source: { name: "mouse", at(tick, world) {
      const input = mouse.at(tick, world);
      if (press) input.presses.push("move:" + JSON.stringify(press));
      press = null;
      return input;
    } } });
  const w = e.world;
  function wait() {
    for (let i = 0; i < 8000 && w.game.pending?.actor !== "You"; i++) e.step(1);
    expect(w.game.pending?.actor).toBe("You");
  }
  for (const k of "abbdbbsabbdb") {
    wait();
    const v = w.game.view!;
    press = k === "d" ? { do: "knock" } : k === "s" ? { do: "show" } :
      { do: "push_stacks", stacks: k === "a" ? config.game.anteStacks : v.toCallStacks + v.betStacks };
    e.step(1);
  }
  wait();
  const last = moneyOf(w.things, "You").sort((a, b) => b.p[1] - a.p[1]);
  expect(last.map(t => t.kind)).toEqual(["stack", "stack"]);
  expect(w.game.view!.toCallStacks).toBe(2);
  const [a, b] = last, moves: string[] = [];
  const count = () => {
    const seats = ["You", "Sal", "Vince", "Donnie"] as const;
    const actual = [...seats.map(s => worthOf(moneyOf(w.things, s))), worthOf(potOf(w.things))];
    expect(actual).toEqual([...seats.map(s => w.game.view!.seats[s].stacks), w.game.view!.potStacks]);
    expect(actual.reduce((x, y) => x + y) * config.game.stackValue).toBe(800);
    return actual;
  };
  function step(n: number) {
    for (let i = 0; i < n; i++) {
      e.step(1);
      for (const x of w.game.happenings) {
        if (x.kind === "move" && x.seat === "You") moves.push(x.move + ":" + x.dollars);
        if (x.kind === "move_refused") moves.push(x.reason);
        if (x.kind === "money_spent") moves.push(x.kind);
      }
    }
  }
  const { feltY: y, lineRadius: r } = tablePort.layout(w);
  function point(p: Vec3) {
    const [x, y] = mouse.screenOf(p)!;
    expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThanOrEqual(1);
    mouse.push(w.tick, { type: "move", x, y });
    return { x, y };
  }
  function drag(t: typeof a, target: Vec3, hold: number) {
    point(t.p); step(24); point(t.p); mouse.push(w.tick, { type: "down" });
    for (let i = 0; i < 180 && !w.hands.left.holds; i++) step(1);
    expect(w.hands.left.holds).toBe(t.id);
    step(68);
    const end = point(target);
    step(hold);
    mouse.push(w.tick, { type: "move", ...end });
    mouse.push(w.tick, { type: "up" });
  }
  step(150);
  const start = count();
  drag(a, [-.08, y, Math.sqrt((r + .017) ** 2 - .08 ** 2)], 60);
  step(216);
  expect(a).toMatchObject({ heldBy: null, asleep: true, owner: "You", where: "table" });
  expect(tablePort.pastTheLine(w).money).toEqual([]);
  expect(count()).toEqual(start);
  expect(moves).toEqual([]);
  drag(a, [-.04, y, .09], 90);
  step(12);
  const saved = mouse.save();
  mouse = mouseHands(config, tablePort);
  mouse.load(saved);
  expect(mouse.save()).toEqual(saved);
  step(204);
  expect(a.heldBy).toBeNull();
  expect(tablePort.pastTheLine(w).money.map(t => t.id)).toEqual([a.id]);
  expect(moves).toEqual(["too_few"]);
  expect(count()).toEqual(start);
  drag(b, [.025, y, .139], 90);
  step(190);
  expect(moves).toEqual(["too_few", "call:20"]);
  expect(count()).toEqual([0, ...start.slice(1, 4), start[4] + 2]);
  for (const t of last) {
    expect(t.heldBy).toBeNull();
    expect(potOf(w.things).filter(p => p.id === t.id)).toHaveLength(1);
  }
}, 120_000);
