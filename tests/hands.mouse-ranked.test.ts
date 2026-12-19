// kit/02: read the name under the fan, then check with the other hand.
// A real mouse ante, watch tap, fan, and knock. No named presses or supplied cards.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { dist, dot, norm, rot, sub, toRoom } from "../src/hands/math";
import { HAND, handPoints } from "../src/hands/skeleton";
import { CUFF, elbowFor } from "../src/hands/sleeve";
import { WATCH_SEAT, cuffRide, watchSeat } from "../src/hands/watch-seat";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { cardsAt } from "../src/scenes/table/cards";
import { kindOf } from "../src/scenes/table/kinds";
import { readTheList } from "../src/sound/testing/listread";
import { helpSheetAt } from "../src/ui/help";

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
  // The watch used to cover the faces even though the name remained visible.
  // Compare the outside edges in the player's actual view, not just the centres.
  const fan = cardsAt(w.things, "fan", "You");
  expect(fan).toHaveLength(5);
  const [width, , height] = kindOf("card").size;
  const sheet = helpSheetAt(w, config);
  if (!sheet) throw new Error("Help disappeared while reading the fan");
  const left = w.hands.left;
  const screenX = (p: Vec3) => {
    const [x, y] = m.screenOf(p)!;
    expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThan(1);
    return x;
  };
  const signs = [-1, 1];
  const nearEdge = Math.min(...fan.flatMap(card => signs.flatMap(x => signs.map(z =>
    screenX(toRoom(card, [x * width / 2, 0, z * height / 2]))))));
  const helpEdge = Math.max(...signs.flatMap(x => signs.map(y =>
    screenX(toRoom(sheet, [x * sheet.widthM / 2, y * sheet.heightM / 2, 0])))));
  const tips = handPoints("left", left.wrist, left.pinch, left.curl).tips;
  const fingerEdge = Math.max(...tips.map(([x, y, z]) => screenX([x + HAND.tipRadius, y, z])));
  expect(Math.max(helpEdge, fingerEdge), "Help and the watch hand left of the five cards").toBeLessThan(nearEdge);
  const seat = watchSeat(left.wrist, config);
  const dial = toRoom(seat, [0, WATCH_SEAT.dialAboveSeatMm / 1000, 0]);
  expect(cuffRide(left.wrist, config)).toBeCloseTo(CUFF.rideM, 5);
  expect(dist(dial, from)).toBeGreaterThanOrEqual(0.26);
  expect(dist(dial, from)).toBeLessThanOrEqual(0.28);
  expect(dot(norm(sub(from, dial)), rot(seat.q, [0, 1, 0]))).toBeGreaterThanOrEqual(Math.cos(15 * Math.PI / 180));
  expect(elbowFor("left", left.wrist).side).toBeLessThanOrEqual(20 * Math.PI / 180);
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
