// B9075. No head positions or named happenings supplied. C12.m01 must come
// from the same one-second hold the game reads from a tracked head.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { add, dist, sub } from "../src/hands/math";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { MOUSE_LEAN, mouseHands, mouseKeys, type MouseEvent } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });
const hz = config.clock.tickHz;
const eKey = mouseKeys.keys.find(k => k.do === "lean")!.codes[0]!;
const seat: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const start = () => {
  const night = startNight({ preset: "night.later", seed: 1987, byHands: true, mode: "live", autoplay: false });
  const { engine } = night, w = engine.world;
  const { aim, from } = gameViews["room.v1"];
  const mouse = () => mouseHands(config, tablePort, { ahead: sub(aim, from), fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9 });
  const m = mouse();
  night.setSource(m);
  engine.step(80);
  const pos = () => sub(w.hands.head.p, seat);
  const events: number[] = [], lines: string[] = [];
  let past = 0, threshold = -1, reach = 0, jump = 0, closest = Infinity;
  const step = (count: number) => {
    for (let i = 0; i < count; i++) {
      const before = w.hands.head.p, wrists = { left: w.hands.left.wrist.p, right: w.hands.right.wrist.p };
      engine.step(1);
      const p = pos();
      expect(dist(before, w.hands.head.p)).toBeLessThanOrEqual(MOUSE_LEAN.mPerSecond / hz + 1e-6);
      expect(Math.hypot(...p)).toBeLessThanOrEqual(MOUSE_LEAN.mostM + 1e-6);
      past = p[2] > 0.35 ? past + 1 : 0;
      if (past === hz) threshold = w.tick - 1;
      for (const h of w.game.happenings) if (h.kind === "thing_done" && h.name === "lean.back") events.push(h.happenedTick ?? -1);
      for (const h of w.talk.started) if (h.momentId === "C12.m01") lines.push(h.lineId);
      const { left, right } = w.hands;
      closest = Math.min(closest, dist(left.wrist.p, right.wrist.p));
      for (const side of ["left", "right"] as const) {
        const wrist = w.hands[side].wrist.p;
        reach = Math.max(reach, dist(wrist, add(shoulderOf(side), p)));
        jump = Math.max(jump, dist(wrist, wrists[side]));
      }
    }
  };
  const push = (event: MouseEvent) => m.push(w.tick, event);
  const e = (down: boolean, shift = false, focused = false) => push({ type: "key", code: eKey, down, shift, focused });
  const measured = () => ({ threshold, reach, jump, closest });
  return { w, m, mouse, e, push, events, lines, step, pos, measured };
};

it("Shift+E eases both empty hands back, tells Sal once at 60 consecutive ticks, then returns to ordinary E", () => {
  const { w, m, mouse, e, push, events, lines, step, pos, measured } = start();
  push({ type: "move", x: 0, y: 0 });
  step(35);
  e(true, true);
  step(45);
  expect(pos()[2]).toBeGreaterThan(0.35);
  expect(events).toEqual([]);
  const restored = mouse();
  restored.load(m.save());
  expect(restored.at(w.tick, w)).toEqual(m.at(w.tick, w));
  push({ type: "down" });
  push({ type: "up" });
  step(155);
  e(false); // Shift may be up when E is released
  step(140);
  expect(measured().threshold).toBeGreaterThan(0);
  expect(events).toEqual([measured().threshold]);
  expect(lines).toEqual(["C12.01"]);
  expect(measured().reach).toBeLessThanOrEqual(SLEEVE.upperArmM + SLEEVE.forearmM + 1e-6);
  expect(measured().jump).toBeLessThanOrEqual(2.2 / hz + 1e-6);
  expect(measured().closest).toBeGreaterThanOrEqual(0.2 - 1e-6);
  expect(Math.hypot(...pos())).toBeLessThan(1e-6);
  expect([w.hands.left.holds, w.hands.right.holds]).toEqual([null, null]);
  e(true);
  step(48);
  expect(pos()[2]).toBeLessThan(-0.1);
  e(false);
  step(48);
  expect(Math.hypot(...pos())).toBeLessThan(1e-6);
}, 30_000);

it("focus, a drag, and a brief hold do not set off C12.m01", () => {
  const { e, push, step, pos, events, lines } = start();
  e(true, true, true);
  step(100);
  expect(Math.hypot(...pos())).toBeLessThan(1e-6);
  e(false);
  push({ type: "move", x: -0.96, y: 0.23 });
  push({ type: "down" });
  e(true, true);
  step(120);
  expect(Math.hypot(...pos())).toBeLessThan(1e-6);
  e(false);
  push({ type: "up" });
  step(20);
  e(true, true);
  step(50);
  expect(pos()[2]).toBeGreaterThan(0.35);
  e(false);
  step(110);
  expect(Math.hypot(...pos())).toBeLessThan(1e-6);
  expect([events, lines]).toEqual([[], []]);
}, 30_000);

it("a glass still in one hand with the button released prevents a backward lean", () => {
  const { m, w, push, step, e, events, pos } = start();
  const glass = w.things.list.find(t => t.id === "glass.You")!;
  const [x, y] = m.screenOf(glass.p)!;
  expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThan(1);
  push({ type: "move", x, y });
  step(30);
  push({ type: "down" });
  step(80);
  expect(w.hands.right.holds).toBe(glass.id);
  push({ type: "key", code: "Tab", down: true });
  push({ type: "key", code: "Tab", down: false });
  push({ type: "up" });
  step(30);
  expect(m.active()).toBe("left");
  e(true, true);
  step(130);
  e(false);
  step(30);
  expect(Math.hypot(...pos())).toBeLessThan(1e-6);
  expect(w.hands.right.holds).toBe(glass.id);
  expect(events).toEqual([]);
}, 30_000);
