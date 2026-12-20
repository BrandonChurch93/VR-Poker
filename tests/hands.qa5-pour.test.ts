// Desktop inputs only. No bought props, injected presses, scripted wrists or cue dispatch.
import { expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import { sub } from "../src/hands/math";
import { mouseHands, type MouseEvent } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { litresOf, POUR } from "../src/scenes/table";

it("desktop: pour whiskey for Donnie into his glass without taking the poker turn", () => {
  const night = startNight({ preset: "night.later", seed: 1987, byHands: true, autoplay: false });
  const w = night.engine.world;
  const { aim, from } = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, { ahead: sub(aim, from), aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9) });
  night.setSource(mouse);
  for (let i = 0; i < 14400 && w.game.pending?.actor !== "You"; i++) night.engine.step(1);
  expect(w.game.pending?.actor).toBe("You");
  const pending = JSON.stringify(w.game.pending);
  const bottle = w.things.list.find(t => t.id === "whiskey_bottle")!;
  const glass = w.things.list.find(t => t.id === "glass.Donnie")!;
  const fill = () => Number(glass.data.fill);
  const start = fill(), before = Number(bottle.data.fill);
  const cues: string[] = [], pours: string[] = [], lines: string[] = [], sent: unknown[] = [];
  const seen = new Set<unknown>();
  let changed = 0;
  const step = (count: number) => {
    for (let i = 0; i < count; i++) {
      night.engine.step(1);
      if (JSON.stringify(w.game.pending) !== pending) changed++;
      for (const h of w.things.happened) if (h.what === "activity" && h.id === bottle.id) cues.push(h.cue + ":" + h.on);
      for (const e of w.game.happenings) {
        if (seen.has(e)) continue;
        seen.add(e);
        if (e.kind === "drink_poured_for") pours.push(e.man);
      }
      for (const l of w.talk.started) lines.push(l.speaker + ":" + l.lineId);
    }
  };
  const send = (event: MouseEvent) => mouse.push(w.tick, event);
  const key = (code: string, down: boolean) => {
    sent.push([w.tick, code, down]);
    send({ type: "key", code, down });
  };
  let x = 0, y = -0.2;
  const point = (target: typeof glass, ticks: number) => {
    const s = mouse.screenOf(target.p);
    sent.push([w.tick, target.id, s, ticks]);
    expect(s, JSON.stringify(sent)).not.toBeNull();
    expect(Math.max(...s!.map(Math.abs)), JSON.stringify(sent)).toBeLessThanOrEqual(1);
    const [a, b] = [x, y];
    for (let i = 1; i <= ticks; i++) {
      x = a + (s![0] - a) * i / ticks;
      y = b + (s![1] - b) * i / ticks;
      send({ type: "move", x, y });
      step(1);
    }
  };
  point(bottle, 24); step(10);
  key("KeyE", true); step(config.clock.tickHz);
  point(bottle, 18); step(10);
  sent.push([w.tick, "down"]); send({ type: "down" });
  const held = () => [w.hands.right.holds, w.hands.left.holds].includes(bottle.id);
  for (let i = 0; i < 150 && !held(); i++) step(1);
  expect(held(), JSON.stringify(sent)).toBe(true);
  step(20); key("KeyE", false); step(90);
  point(glass, 24); step(10);
  key("KeyT", true);
  const gain = () => (fill() - start) * litresOf("glass");
  for (let i = 0; i < 160 && gain() < POUR.saidAtL; i++) step(1);
  key("KeyT", false); step(110);
  step(200);
  const shop = night.set.shop.dispatchedEvents().map(e => e.event);
  console.log("QA5", JSON.stringify({ sent, pending, changed, start, fill: fill(), before, after: bottle.data.fill,
    ml: gain() * 1000, cues, pours, lines, shop, held: held(), tick: w.tick }));
  expect(gain()).toBeGreaterThanOrEqual(POUR.saidAtL);
  expect(Number(bottle.data.fill)).toBeLessThan(before);
  expect(cues).toEqual(["bottle.pickup:You", "pour.for:Donnie"]);
  expect(pours).toEqual(["Donnie"]);
  expect(lines).toContain("Donnie:C2.12");
  expect(shop).not.toContain("hands.drink.donnie");
  expect(changed).toBe(0);
  expect(held()).toBe(true);
}, 90000);
