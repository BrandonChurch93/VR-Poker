// Product 5, C8. Both sources go through hands -> room -> activity -> talk.
// ScriptStep.pull is for a card. Author the chain reach in input space, not in world.hands.
import { beforeAll, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { SpokenLine, Vec3 } from "../src/core/world";
import { chainGripFor } from "../src/hands/grips";
import { add, lerp3, qConj, qSlerp, rot, sub } from "../src/hands/math";
import { CURLS } from "../src/hands/poses";
import { leanFor } from "../src/hands/reach";
import { jointsOf } from "../src/hands/skeleton";
import { shoulderOf } from "../src/hands/sleeve";
import { mouseHands, mouseKeys } from "../src/hands/sources/mouse";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { lampPlaces } from "../src/scenes/room/room";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });
const hz = config.clock.tickHz;

it.each(["scripted", "mouse", "mouse seated"] as const)("C8: %s right hand, first asking, seed 2", (mode) => {
  const engine = createEngine({ seed: 2, systems: makeSystems({ playerByHands: true }).systems });
  const w = engine.world;
  const mouse = mouseHands(config, tablePort);
  const base = scriptedHands(config, tablePort, engine.ctx.random);
  let stroke: { start: number; target: Vec3 } | undefined;
  engine.setSource(mode !== "scripted" ? mouse : {
    name: "scripted",
    at(tick, world) {
      const frame = base.at(tick, world);
      if (!stroke) return frame;
      const t = tick - stroke.start;
      const hand = frame.hands.right;
      const grip = chainGripFor("right").thingInHand;
      const q = qConj(grip.q);
      const reach = Math.min(1, t / 42, (108 - t) / 42);
      const down = Math.min(1, Math.max(0, (t - 50) / 10)) * 0.06;
      const at = sub(stroke.target, rot(q, grip.p));
      const wrist = { p: lerp3(hand.wrist.p, sub(at, [0, down, 0]), reach), q: qSlerp(hand.wrist.q, q, reach) };
      const pinch = t >= 44 && t < 65 ? 1 : 0;
      const curl = pinch ? CURLS.pinchRest : CURLS.open;
      frame.head.p = add(frame.head.p, leanFor(shoulderOf("right"), wrist.p));
      frame.hands.right = { ...hand, wrist, pinch, curl, joints: jointsOf("right", wrist, pinch, curl) };
      return frame;
    },
  });
  while (w.tick < 120 * hz && w.game.pending?.actor !== "You") engine.step(1);
  expect(w.game.pending?.actor).toBe("You");
  const pending = JSON.stringify(w.game.pending);
  const changes: number[] = [], grips: number[] = [];
  const lines: SpokenLine[] = [];
  const step = (count = 1) => {
    for (let i = 0; i < count; i++) {
      const tick = w.tick, held = w.room.lamp.chainHeldBy;
      engine.step(1);
      if (JSON.stringify(w.game.pending) !== pending) throw new Error("pending changed at " + tick);
      const lamp = w.room.lamp;
      if (!held && lamp.chainHeldBy) {
        expect(lamp.chainHeldBy).toBe("right");
        grips.push(tick);
      }
      if (lamp.pulls !== changes.length) {
        expect(held).toBe("right");
        expect(lamp.changedAt).toBe(tick);
        changes.push(tick);
        expect(lamp.pulls).toBe(changes.length);
        expect(lamp.on).toBe(changes.length === 2);
      }
      for (const l of w.talk.started) if (l.lineId.startsWith("C8.") && l.what === "line") {
        console.log(mode, l.lineId, l.speaker, "pull", l.setOffTick, "start", l.startTick, "on", lamp.on, "actor", w.game.pending?.actor);
        expect(l.setOffTick).toBe(lamp.changedAt);
        expect(l.startTick).toBeGreaterThanOrEqual(lamp.changedAt);
        expect(l.momentId).toBe(lamp.on ? "C8.m02" : "C8.m01");
        lines.push(l);
      }
    }
  };
  let x = 0, y = -0.2;
  const move = (a: number, b: number, n: number) => {
    const x0 = x, y0 = y;
    for (let i = 1; i <= n; i++) {
      x = x0 + (a - x0) * i / n;
      y = y0 + (b - y0) * i / n;
      mouse.push(w.tick, { type: "move", x, y });
      step();
    }
  };
  const aim = (n: number) => {
    const p = mouse.screenOf(lampPlaces(w.room).handle)!;
    move(p[0], p[1], n);
  };
  if (mode !== "scripted") {
    move(0.6, 0.5, 6);
    mouse.push(w.tick, { type: "down" }); step();
    move(0.6, 0.95, 20);
    mouse.push(w.tick, { type: "up" }); step(6);
    aim(20);
    if (mode === "mouse") {
      mouse.push(w.tick, { type: "key", code: mouseKeys.keys.find(k => k.do === "lean")!.codes[0], down: true });
      step(61);
    }
  }
  const pull = () => {
    if (mode === "scripted") {
      stroke = { start: w.tick, target: lampPlaces(w.room).handle };
      step(109);
      stroke = undefined;
    } else {
      if (mode === "mouse") aim(10);
      step(10);
      mouse.push(w.tick, { type: "down" }); step(20);
      mouse.push(w.tick, { type: "up" }); step(221);
    }
    expect(w.room.lamp.chainHeldBy).toBeNull();
    console.log(mode, "grips", grips, "switches", changes);
  };
  const finish = (id: string) => {
    const until = w.tick + 24 * hz;
    while (w.tick < until && !lines.some(l => l.lineId === id && w.tick > l.endTick)) step();
    expect(lines.some(l => l.lineId === id && w.tick > l.endTick), id + " finished").toBe(true);
  };
  expect(w.room.lamp.on).toBe(true);
  pull();
  if (mode === "mouse seated") {
    expect(grips).toEqual([]);
    expect(changes).toEqual([]);
    expect(w.room.lamp.pulls).toBe(0);
    expect(w.room.lamp.on).toBe(true);
    expect(lines).toEqual([]);
    return;
  }
  expect(changes).toHaveLength(1);
  finish("C8.03");
  expect(w.room.lamp.level).toBe(0);
  expect(lines.map(l => [l.lineId, l.speaker, l.setOffTick])).toEqual([
    ["C8.01", "Donnie", changes[0]], ["C8.02", "Sal", changes[0]], ["C8.03", "Vince", changes[0]],
  ]);
  pull();
  expect(changes).toHaveLength(2);
  finish("C8.05");
  expect(w.room.lamp.level).toBe(1);
  expect(grips).toHaveLength(2);
  expect(changes).toHaveLength(2);
  expect(lines.slice(3).map(l => [l.lineId, l.speaker, l.setOffTick])).toEqual([
    ["C8.04", "Sal", changes[1]], ["C8.05", "Donnie", changes[1]],
  ]);
}, 60_000);
