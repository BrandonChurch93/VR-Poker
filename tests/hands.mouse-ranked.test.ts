// kit/02: read the name under the fan, then check with the other hand.
// A real mouse ante, watch tap, fan, and knock. No named presses or supplied cards.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { sub } from "../src/hands/math";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { cardsAt } from "../src/scenes/table/cards";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

for (const interrupted of [false, true]) it(`W lowers the watch and frees a hand to check with a ${interrupted ? "latched" : "carried"} ranked fan`, () => {
  const night = startNight({ preset: "night.later", seed: 1987, byHands: true, autoplay: false });
  const { engine } = night;
  const w = engine.world;
  const { aim, from } = gameViews["room.v1"];
  const m = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead: sub(aim, from) });
  night.setSource(m);
  const events: GameEvent[] = [];
  const lines: string[] = [];
  const step = (ticks: number) => {
    for (let i = 0; i < ticks; i++) {
      engine.step(1);
      events.push(...w.game.happenings);
      lines.push(...w.talk.started.map(l => l.lineId));
    }
  };
  const key = (code: string, focused = false) => {
    for (const down of [true, false]) {
      m.push(w.tick, { type: "key", code, down, focused });
      step(1);
    }
  };
  const point = (p: Vec3) => {
    const [x, y] = m.screenOf(p)!;
    expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThanOrEqual(1);
    m.push(w.tick, { type: "move", x, y });
    step(50);
  };
  const until = (what: string) => {
    for (let i = 0; i < 4800 && !(w.game.pending?.actor === "You" && w.game.pending.what === what); i++) step(1);
    expect(w.game.pending).toMatchObject({ actor: "You", what });
  };
  until("ante");
  step(120);
  const stack = tablePort.playerMoney(w).filter(t => !t.pastLine && t.units === 1).sort((a, b) => b.p[1] - a.p[1])[0];
  point(stack.p);
  m.push(w.tick, { type: "down" });
  step(90);
  expect(w.hands[m.active()].holds).toBe(stack.id);
  point([-0.04, tablePort.layout(w).feltY, 0.09]);
  m.push(w.tick, { type: "up" });
  until("turn");
  expect(w.game.view!.toCallStacks).toBe(0);
  step(100);
  key("KeyW");
  key("KeyH");
  step(150);
  expect(w.ui.watchUp).toBe(true);
  expect(w.ui.helpOpen).toBe(true);
  expect(lines).toContain("B11.05");
  const row = cardsAt(w.things, "row", "You");
  expect(row).toHaveLength(5);
  point(row[0].p);
  m.push(w.tick, { type: "down" });
  step(90);
  key("KeyF");
  step(80);
  const name = w.game.view!.seats.You.handName;
  expect(name).toBeTruthy();
  expect(w.ui.handName).toBe(name);
  expect(w.hands.right.holds).toBe("fan.You");
  if (interrupted) {
    m.push(w.tick, { type: "cancel" });
    step(20);
    expect(w.hands.right.holds).toBe("fan.You");
  }
  key("KeyW", true);
  step(30);
  expect(w.ui.watchUp).toBe(true);
  key("KeyW");
  step(90);
  expect(w.ui.watchUp).toBe(false);
  expect(w.ui.helpOpen).toBe(true);
  expect(w.ui.handName).toBe(name);
  expect(w.hands.right.holds).toBe("fan.You");
  expect(w.game.pending).toMatchObject({ actor: "You", what: "turn" });
  key(interrupted ? "KeyK" : "Space");
  step(200);
  expect(events.filter(e => e.kind === "move" && e.seat === "You")).toMatchObject([{ move: "check", stacks: 0 }]);
  expect(events.filter(e => e.kind === "move_refused")).toEqual([]);
  expect(lines.filter(id => id === "B1.01" || id === "B1.03")).toHaveLength(1);
  expect(w.hands.right.holds).toBe("fan.You");
  expect(w.ui.handName).toBe(name);
}, 90_000);
