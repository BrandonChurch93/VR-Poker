// B11182, kit/13 §7. The player leans, takes and drops the whiskey with ordinary mouse input.
// Autoplay deals the cards. Never place the pieces, advance to an invented gap or move the eye by hand.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { mouseHands, mouseKeys } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { BROKEN } from "../src/scenes/table/acts";
import { wetSpotsOf } from "../src/scenes/table/pour";

const minAge = Math.round(BROKEN.cleanSeconds * config.clock.tickHz);
const play = (watch: boolean) => {
  const night = startNight({ preset: "night.later", seed: 1987, autoplay: true });
  const { engine } = night, { world } = engine;
  const { aim, from } = gameViews["room.v1"];
  const aspect = 16 / 9;
  const mouse = mouseHands(config, tablePort, {
    fovDegrees: eyesFovDegrees(config, aspect), aspect,
    ahead: [aim[0] - from[0], aim[1] - from[1], aim[2] - from[2]],
  });
  night.setSource(mouse);
  const lean = mouseKeys.keys.find((k) => k.do === "lean")!.codes[0]!;
  const bottle = world.things.list.find((t) => t.id === "whiskey_bottle")!;
  const smashes: number[] = [];
  const step = (ticks: number) => {
    for (let i = 0; i < ticks; i++) {
      engine.step(1);
      for (const e of world.things.happened) {
        if (e.id === bottle.id && e.cue === "bottle.smash") smashes.push(world.tick);
      }
    }
  };
  let x = -0.9, y = 0.95;
  const go = (toX: number, toY: number, ticks: number) => {
    const x0 = x, y0 = y;
    for (let i = 1; i <= ticks; i++) {
      x = x0 + ((toX - x0) * i) / ticks;
      y = y0 + ((toY - y0) * i) / ticks;
      mouse.push(world.tick, { type: "move", x, y });
      step(1);
    }
  };
  const point = (ticks: number) => {
    const p = mouse.screenOf(bottle.p);
    if (!p || Math.abs(p[0]) > 1 || Math.abs(p[1]) > 1) return false;
    go(p[0], p[1], ticks);
    return true;
  };
  step(60);
  expect(point(20)).toBe(true);
  step(10);
  mouse.push(world.tick, { type: "key", code: lean, down: true });
  step(60);
  point(6);
  step(20);
  mouse.push(world.tick, { type: "down" });
  const held = () => world.hands.right.holds === bottle.id || world.hands.left.holds === bottle.id;
  for (let i = 0; i < 240 && !held(); i++) step(1);
  expect(held()).toBe(true);
  step(60);
  go(0.98, 0.1, 10);
  mouse.push(world.tick, { type: "up" });
  step(31);
  mouse.push(world.tick, { type: "key", code: lean, down: false });
  for (let i = 0; i < 600 && !(bottle.asleep && bottle.heldBy === null); i++) step(1);
  step(240);
  expect(smashes).toHaveLength(1);
  expect(bottle.where).toBe("shards");
  expect(bottle.asleep).toBe(true);
  const floor: Vec3 = [...bottle.p];
  const screen = () => mouse.screenOf(floor)!;
  const start = screen();
  expect(start[1]).toBeLessThan(-1);
  const pours = () => {
    const spots: { at: Vec3; on: string; litres: number }[] = [];
    wetSpotsOf(world.things, (x, y, z, litres, _tick, on, from) => {
      if (from === bottle) spots.push({ at: [x, y, z], on, litres });
    });
    return spots;
  };
  const rail = pours().find(s => s.on === "rail")!;
  expect(rail).toBeDefined();
  expect(mouse.screenOf(rail.at)!.every(v => Math.abs(v) <= 1)).toBe(true);
  if (watch) {
    // Drag empty space, not the bottle. Try another start if a thing blocks the drag.
    const starts = [[-0.5, 0.5], [0.5, 0.5], [0, 0.5]] as const;
    for (const axis of [1, 0, 1, 0] as const) {
      const goal = axis === 0 ? 0.4 : -0.6;
      let gain = axis === 0 ? 0.8 : 1.3, tried = 0;
      for (let n = 0; n < 40 && tried < starts.length; n++) {
        const before = screen()[axis], error = before - goal;
        if (Math.abs(error) <= 0.02) break;
        const delta = Math.max(-0.4, Math.min(0.4, error * gain));
        const dx = axis === 0 ? delta : 0, dy = axis === 1 ? delta : 0;
        const [cx, cy] = starts[tried];
        go(cx - dx / 2, cy - dy / 2, 4);
        mouse.push(world.tick, { type: "down" });
        step(2);
        go(cx + dx / 2, cy + dy / 2, 10);
        mouse.push(world.tick, { type: "up" });
        step(4);
        const moved = screen()[axis] - before;
        if (Math.abs(moved) < 1e-4) {
          tried++;
          for (let i = 0; i < 240 && (world.hands.right.holds || world.hands.left.holds); i++) step(1);
        } else if (-delta / moved > 0) gain = Math.min(4, Math.max(0.2, -delta / moved));
      }
    }
    step(30);
  }
  const after = screen(), deals: number[] = [];
  let hand = Number(world.game.view?.handNumber ?? 0), gaps = 0, seen = 0, away = -1;
  for (let i = 0; i < 24_000 && deals.length < 2; i++) {
    const before = world.game.view;
    step(1);
    const view = world.game.view;
    if (view?.stage === "none" && view.handNumber > 0 && world.tick - smashes[0] >= minAge) {
      gaps++;
      const p = screen();
      if (p && Math.abs(p[0]) <= 1 && Math.abs(p[1]) <= 1) seen++;
    }
    if (away < 0 && bottle.where === "away") {
      away = world.tick;
      expect([before?.stage, view?.stage]).toContain("none");
      expect(away - smashes[0]).toBeGreaterThanOrEqual(minAge);
    }
    if (view && view.handNumber > hand) {
      const mine = world.things.list.filter((t) => t.kind === "card" && t.data.seat === "You" && t.where !== "away");
      if (mine.length === 5 && mine.every((t) => t.asleep || t.heldBy !== null)) {
        hand = view.handNumber;
        deals.push(world.tick);
      }
    }
  }
  console.log("B11182", { watch, smashes, start, after, deals, gaps, seen, away, where: bottle.where });
  expect(smashes).toHaveLength(1);
  expect(bottle.data.broken).toBe(true);
  expect(deals).toHaveLength(2);
  expect(world.game.over).toBe(false);
  expect(gaps).toBeGreaterThan(0);
  expect(seen).toBe(watch ? gaps : 0);
  if (watch) {
    expect(away).toBe(-1);
    expect(bottle.where).toBe("shards");
  } else {
    expect(away).toBeGreaterThan(0);
    expect(away).toBeLessThanOrEqual(deals[0]);
    expect(bottle.where).toBe("away");
    expect(pours(), "only the splash still visible on the rail stays, in place, across both deals").toEqual([rail]);
  }
};

describe("desktop whiskey on the floor, two more deals", () => {
  it("clears pieces below the picture between hands, before the next deal", () => play(false), 180_000);
  it("leaves the pieces in place when the player looks down", () => play(true), 180_000);
});
