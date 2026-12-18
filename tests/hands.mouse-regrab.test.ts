// B11515. Reproduce the real 1024 x 576 desktop visit with only mouse inputs.
// The image of the raised thing and the felt behind it are NOT the same target.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { dist, sub } from "../src/hands/math";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { handOf } from "../src/scenes/table/cards";
import { FAN_ID } from "../src/scenes/table/queries";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

function firstAnte() {
  const n = startNight({ preset: "night.first", mode: "live", seed: 2, byHands: true, autoplay: false });
  const w = n.engine.world, v = gameViews["room.v1"], aspect = 16 / 9;
  const mouse = mouseHands(config, tablePort, { ahead: sub(v.aim, v.from), aspect, fovDegrees: eyesFovDegrees(config, aspect) });
  n.setSource(mouse);
  const events: GameEvent[] = [];
  const step = (ticks: number, after?: () => void) => {
    for (let k = 0; k < ticks; k++) {
      n.engine.step(1);
      events.push(...w.game.happenings);
      after?.();
    }
  };
  const button = (type: "down" | "up" | "cancel") => mouse.push(w.tick, { type });
  const key = (code: string, shift = false) => {
    for (const down of [true, false]) mouse.push(w.tick, { type: "key", code, down, shift });
  };
  const pixel = (x: number, y: number) => mouse.push(w.tick, { type: "move", x: x / 512 - 1, y: 1 - y / 288 });
  const play = () => pixel(512, 433.573669);
  const pickAgain = (p: Vec3) => {
    const [x, y] = mouse.screenOf(p)!;
    expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThan(1);
    mouse.push(w.tick, { type: "move", x, y });
    button("down");
  };
  const cash = () => [w.game.view!.seats.You.dollars, w.game.view!.potStacks * config.game.stackValue];
  const held = () => w.hands[mouse.active()].holds;
  step(4235);
  expect(w.game.pending).toMatchObject({ actor: "You", what: "ante" });
  expect(cash()).toEqual([200, 30]);
  pixel(311.414642, 470.723511); button("down"); step(135);
  expect(held()).toBe("stack.You.14");
  play(); step(153);
  events.length = 0;
  return { w, mouse, events, cash, held, button, step, play, pixel, pickAgain, key };
}

it("a stationary press on the held fan after cancel cannot fold; dragging it forward folds once", () => {
  const { w, mouse, events, cash, held, button, step, play, pixel, pickAgain, key } = firstAnte();
  button("up"); step(1600);
  const cards = () => handOf(w.things, "You");
  const ids = cards().map(c => c.id);
  expect(ids).toHaveLength(5);
  expect(ids[0]).toBe("card.15");
  expect(cash()).toEqual([190, 40]);
  expect(w.tick).toBe(6123);
  pixel(402.354828, 560.76355); button("down"); step(135);
  expect(held()).toBe(FAN_ID);
  button("cancel"); step(120); button("up"); step(145);
  expect(held()).toBe(FAN_ID);
  events.length = 0;
  const side = mouse.active();
  const at = [...w.hands[side].wrist.p] as Vec3;
  let drift = 0;
  const read = () => { drift = Math.max(drift, dist(at, w.hands[side].wrist.p)); };
  pickAgain(cards()[0].p); step(12, read);
  const [x, y] = mouse.screenOf(cards()[0].p)!;
  // Three physical pixels in the original 1024px wide picture.
  mouse.push(w.tick, { type: "move", x: x + 3 / 512, y });
  step(12, read);
  mouse.load(mouse.save());
  step(56, read);
  button("up"); step(170, read);
  // Switch away and back before the old button-up. Movement in between
  // belongs to the other hand and is not the start of a fold.
  pickAgain(cards()[4].p); step(10, read);
  key("Tab"); step(2, read);
  expect(mouse.active()).not.toBe(side);
  play(); step(30, read);
  key("Tab"); step(2, read);
  expect(mouse.active()).toBe(side);
  button("up"); step(90, read);
  const moves = () => events.filter(e => e.kind === "move" && e.seat === "You");
  expect(moves()).toEqual([]);
  expect(drift).toBeLessThan(.001);
  expect(held()).toBe(FAN_ID);
  expect(cards().filter(c => c.heldBy === side).map(c => c.id)).toEqual(ids);
  expect(w.game.pending).toMatchObject({ actor: "You", what: "turn" });
  expect(cash()).toEqual([190, 40]);
  pickAgain(cards()[0].p); step(8);
  mouse.load(mouse.save());
  play(); step(153); button("up"); step(360);
  expect(moves()).toMatchObject([{ move: "fold" }]);
  expect(w.things.cardThrows).toBeUndefined();
}, 120_000);

it("a stationary press on the held stack after cancel does not reach through it or pay the ante", () => {
  const { w, mouse, events, cash, held, button, step, play, pickAgain } = firstAnte();
  button("cancel"); step(150); button("up"); step(180);
  const stack = () => w.things.list.find(t => t.id === "stack.You.14")!;
  expect(held()).toBe(stack().id);
  const side = mouse.active();
  const at = [...w.hands[side].wrist.p] as Vec3;
  let drift = 0;
  const read = () => { drift = Math.max(drift, dist(at, w.hands[side].wrist.p)); };
  pickAgain(stack().p); step(132, read);
  button("up"); step(180, read);
  expect(cash()).toEqual([200, 30]);
  expect(drift).toBeLessThan(.001);
  expect(held()).toBe(stack().id);
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  pickAgain(stack().p); step(8); play(); step(153); button("up"); step(240);
  expect(events.filter(e => e.kind === "ante_paid")).toHaveLength(1);
  expect(cash()).toEqual([190, 40]);
}, 120_000);

it("a new grip can turn the stack or throw at a man, but a missed throw is not an ante", () => {
  const { w, mouse, events, cash, held, button, step, key, pickAgain } = firstAnte();
  button("cancel"); step(90); button("up"); step(60);
  const stack = w.things.list.find(t => t.id === "stack.You.14")!;
  pickAgain(stack.p); step(6);
  key("KeyT", true); step(30);
  expect(held()).toBe(stack.id);
  const before = [...stack.q];
  key("KeyF"); step(90);
  expect(stack.q).not.toEqual(before);
  button("up"); step(150);
  expect(held()).toBe(stack.id);
  expect(cash()).toEqual([200, 30]);
  expect(events.filter(e => e.kind === "ante_paid")).toEqual([]);
  pickAgain(stack.p); step(6);
  const [x, y] = mouse.screenOf(w.men.Vince.headDrawn!.p)!;
  mouse.push(w.tick, { type: "move", x, y }); step(45);
  key("KeyT", true);
  let speed = 0;
  step(150, () => { if (held() !== stack.id) speed = Math.max(speed, Math.hypot(...stack.v)); });
  expect(speed).toBeGreaterThan(1);
  expect(held()).not.toBe(stack.id);
  expect(events.filter(e => e.kind === "ante_paid")).toEqual([]);
}, 120_000);
