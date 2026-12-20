// Only pointer moves, the button and the keys of mouse-keys.json are given. By ticks, never by seconds.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { HandSide, Thing, Vec3 } from "../src/core/world";
import { mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";
const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;
/** A night in which the mouse buys `item` by a press, leans (E) to take what Sal served, and sits back with it
 *  (the same steps as `served` of tests/hands.aim-served.test.ts). */
const served = (item: string, hand: HandSide, noReply: boolean) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const v1 = gameViews["room.v1"];
  const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
  const calls: { tick: number; id: string; argc: number; sameWorld: boolean; at: number[]; reply: number[] | null }[] = [];
  const named: number[][] = [];
  const mouse = mouseHands(config, {
    ...tablePort,
    freePlace(...args) {
      const [w, key, at] = args;
      const reply = noReply ? null : tablePort.freePlace!(...args);
      calls.push({ tick: w.tick, id: key, argc: args.length, sameWorld: w === world, at: [...at], reply });
      return reply;
    },
  }, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
  let n = 0;
  night.setSource({
    name: mouse.name,
    at(tick, w) {
      const i = mouse.at(tick, w);
      if (i.hands[hand].sentTo) named.push([...i.hands[hand].sentTo!]);
      if (n === 30) i.presses.push(`shop.buy:${item}`);
      n++;
      return i;
    },
  });
  const before = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null;
  for (let i = 0; i < 2400 && id === null; i++) {
    night.engine.step(1);
    const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
    if (t && t.asleep) id = t.id;
  }
  expect(id).not.toBeNull();
  const thing = (): Thing => world.things.list.find((t) => t.id === id)!;
  const step = (k: number) => night.engine.step(k);
  let x = 0;
  let y = -0.2;
  const go = (tx: number, ty: number, ticks: number) => {
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= ticks; i++) {
      x = x0 + ((tx - x0) * i) / ticks;
      y = y0 + ((ty - y0) * i) / ticks;
      mouse.push(world.tick, { type: "move", x, y });
      step(1);
    }
  };
  const point = (to: Readonly<Vec3>, ticks: number): boolean => {
    const s = mouse.screenOf([to[0], to[1], to[2]]);
    if (!s || Math.abs(s[0]) > 1 || Math.abs(s[1]) > 1) return false;
    go(s[0], s[1], ticks);
    return true;
  };
  const key = (what: MouseDo, down: boolean) => mouse.push(world.tick, { type: "key", code: code(what), down });
  step(120);
  if (hand === "left") {
    key("switch", true);
    step(2);
    key("switch", false);
    step(10);
  }
  expect(point(thing().p, 24)).toBe(true);
  step(10);
  key("lean", true);
  step(60);
  point(thing().p, 18);
  step(10);
  point(thing().p, 6);
  step(10);
  mouse.push(world.tick, { type: "down" });
  let side: HandSide | null = null;
  for (let i = 0; i < 120 && side === null; i++) {
    step(1);
    side = world.hands.right.holds === id ? "right" : world.hands.left.holds === id ? "left" : null;
  }
  expect(side).toBe(hand);
  key("lean", false);
  step(90);
  return { world, id: id!, step, go, calls, named, up: () => mouse.push(world.tick, { type: "up" }) };
};
beforeAll(async () => {
  await readTheList();
});

describe("one free-place query for a served release without a reachable clear lay", () => {
  for (const [item, outcome] of [["extinguisher", "named"], ["camera", "past bound"], ["extinguisher", "null"]] as const) {
    it(item + ": " + outcome, () => {
      const n = served(item, "right", outcome === "null");
      n.go(0, -0.1, 30);
      n.step(30);
      const tick = n.world.tick;
      n.up();
      n.step(1);
      const held = n.world.hands.right.holds;
      n.step(159);
      console.log("B13776", JSON.stringify({ item, outcome, tick, held, calls: n.calls, named: n.named, last: n.world.hands.right.holds }));
      expect(n.calls).toHaveLength(1);
      const call = n.calls[0]!;
      expect(call).toMatchObject({ tick, id: n.id, argc: 3, sameWorld: true });
      expect(call.at).toHaveLength(2);
      expect(call.at.every(Number.isFinite)).toBe(true);
      expect(call.reply === null).toBe(outcome === "null");
      expect(n.named).toEqual(outcome === "named" ? [call.reply] : []);
      expect(held).toBe(outcome === "named" ? null : n.id);
      expect(n.world.hands.right.holds).toBeNull();
    });
  }
});
